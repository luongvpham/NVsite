import { placeCaret, type Point } from './caret';

export interface TextSessionOptions {
  label: string;
  multiline: boolean;
  maxLength: number | undefined;
  point: Point | null;
  /** Chữ React đang nghĩ là có trên phần tử (giá trị trong cây LÚC ĐÓNG: bản nháp có thể vừa được nạp lại khi đang gõ). */
  currentText: () => string;
  /** Gọi sau khi phiên đã đóng và DOM đã về nguyên trạng, chỉ khi chữ thật sự đổi. */
  onCommit: (value: string) => void;
  onEnd: (byKeyboard: boolean) => void;
}

export interface TextSession {
  element: HTMLElement;
  commit: () => void;
  cancel: () => void;
}

const NBSP = /\u00a0/g;

/** Chữ trong vùng soạn: `<br>` (Shift+Enter ở trình duyệt không có `plaintext-only`) tính là xuống dòng. */
function readText(root: Node): string {
  let text = '';
  for (const child of root.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) text += child.nodeValue ?? '';
    else text += child.nodeName === 'BR' ? '\n' : readText(child);
  }
  return text;
}

function normalize(text: string, multiline: boolean): string {
  const plain = text.replace(NBSP, ' ').replace(/\r\n?/g, '\n');
  return (multiline ? plain : plain.replace(/\s+/g, ' ')).trim();
}

function selectedLength(root: HTMLElement): number {
  const selection = window.getSelection();
  return selection && root.contains(selection.anchorNode) ? selection.toString().length : 0;
}

/** Chèn chữ tại con trỏ. `execCommand` giữ được Ctrl+Z của trình duyệt; không có (jsdom) thì sửa thẳng vùng chọn. */
function insertText(text: string): void {
  const doc = document as Partial<Pick<Document, 'execCommand'>>;
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- cách duy nhất chèn chữ mà vẫn vào lịch sử hoàn tác của trình duyệt
  if (doc.execCommand?.call(document, 'insertText', false, text)) return;
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return;
  const range = selection.getRangeAt(0);
  range.deleteContents();
  range.insertNode(document.createTextNode(text));
  range.collapse(false);
}

/**
 * Sửa chữ thường ngay trên phần tử của trang. KHÔNG gửi gì khi đang gõ: React vẽ lại giữa chừng sẽ làm nhảy con trỏ.
 * Đóng phiên thì trả DOM về đúng chữ trong cây TRƯỚC rồi mới báo giá trị mới — DOM do React giữ, để React tự vẽ chữ mới.
 */
export function startTextSession(element: HTMLElement, options: TextSessionOptions): TextSession {
  const { label, multiline, maxLength, point, currentText, onCommit, onEnd } = options;
  const before = normalize(element.textContent, multiline);
  const listeners = new AbortController();
  const { signal } = listeners;
  let ended = false;

  const roomLeft = () =>
    maxLength === undefined ? Infinity : maxLength - (readText(element).length - selectedLength(element));

  const finish = (save: boolean, byKeyboard = false) => {
    if (ended) return;
    ended = true;
    const after = normalize(readText(element), multiline).slice(0, maxLength);
    listeners.abort();
    for (const name of ['contenteditable', 'role', 'aria-label', 'aria-multiline']) element.removeAttribute(name);
    element.style.removeProperty('white-space');
    element.textContent = currentText();
    onEnd(byKeyboard);
    if (save && after !== before) onCommit(after);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    // Phím ở đây chỉ thuộc về ô đang gõ: không để phím tắt của editor (Delete, Ctrl+Z) hay khung khối nhận.
    e.stopPropagation();
    // Bộ gõ đang ghép chữ: Enter/Escape là của bộ gõ (keyCode 229 cho trình duyệt báo `isComposing` trễ).
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- không có cách khác để nhận ra phím của bộ gõ ở Safari
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      finish(false, true);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (!(multiline && e.shiftKey)) finish(true, true);
      else if (roomLeft() > 0) insertText('\n');
    } else if (e.key === ' ' && element.closest('summary')) {
      // Trong `<summary>` phím cách là lệnh đóng/mở của trình duyệt.
      e.preventDefault();
      if (roomLeft() > 0) insertText(' ');
    }
  };

  const onBeforeInput = (e: InputEvent) => {
    // Kéo chữ gồm HAI bước (xoá chỗ cũ, chèn chỗ mới); chặn một nửa là mất chữ.
    if (['insertFromDrop', 'deleteByDrag'].includes(e.inputType)) e.preventDefault();
    if (!e.isComposing && e.data && e.data.length > roomLeft()) e.preventDefault();
  };

  const onPaste = (e: ClipboardEvent) => {
    e.preventDefault();
    const raw = (e.clipboardData?.getData('text/plain') ?? '').replace(/\r\n?/g, '\n');
    const text = (multiline ? raw : raw.replace(/\s+/g, ' ')).slice(0, Math.max(0, roomLeft()));
    if (text) insertText(text);
  };

  const onBlur = () => {
    // Chuyển sang cửa sổ khác cũng phát blur nhưng ô vẫn là phần tử đang focus: quay lại gõ tiếp được.
    if (document.activeElement !== element) finish(true);
  };

  // `plaintext-only` chặn dán định dạng và Ctrl+B ngay từ trình duyệt; bản cũ không hiểu thì ném lỗi hoặc bỏ qua.
  element.setAttribute('contenteditable', 'plaintext-only');
  if (!element.isContentEditable) element.setAttribute('contenteditable', 'true');
  element.setAttribute('role', 'textbox');
  element.setAttribute('aria-label', label);
  if (multiline) element.setAttribute('aria-multiline', 'true');
  // Không có dòng này trình duyệt chèn `&nbsp;` cho dấu cách ở cuối.
  element.style.setProperty('white-space', 'pre-wrap');

  element.addEventListener('keydown', onKeyDown, { signal });
  element.addEventListener('keyup', (e) => { if (e.key === ' ') e.preventDefault(); }, { signal });
  element.addEventListener('beforeinput', onBeforeInput, { signal });
  element.addEventListener('dragstart', (e) => { e.preventDefault(); }, { signal });
  element.addEventListener('paste', onPaste, { signal });
  element.addEventListener('blur', onBlur, { signal });

  placeCaret(element, point);
  return {
    element,
    commit: () => { finish(true); },
    cancel: () => { finish(false); },
  };
}
