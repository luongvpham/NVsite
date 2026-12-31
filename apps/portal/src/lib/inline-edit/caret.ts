/** Toạ độ trong cửa sổ (`clientX`/`clientY`). */
export interface Point {
  x: number;
  y: number;
}

function caretFromPoint({ x, y }: Point): { node: Node; offset: number } | null {
  // jsdom và Safari cũ không có `caretPositionFromPoint`; Safari cũ có `caretRangeFromPoint`.
  const doc = document as Partial<Pick<Document, 'caretPositionFromPoint' | 'caretRangeFromPoint'>>;
  const position = doc.caretPositionFromPoint?.call(document, x, y);
  if (position) return { node: position.offsetNode, offset: position.offset };
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- dự phòng cho Safari chưa có hàm chuẩn ở trên
  const range = doc.caretRangeFromPoint?.call(document, x, y);
  return range ? { node: range.startContainer, offset: range.startOffset } : null;
}

/** Focus `root` rồi đặt con trỏ đúng chỗ vừa bấm; bấm trượt chữ ⇒ cuối nội dung. Đang bôi đen sẵn trong `root` thì giữ. */
export function placeCaret(root: HTMLElement, point: Point | null): void {
  const selection = window.getSelection();
  const kept =
    selection && selection.rangeCount > 0 && !selection.isCollapsed && root.contains(selection.anchorNode)
      ? selection.getRangeAt(0).cloneRange()
      : null;
  root.focus({ preventScroll: true });
  if (!selection) return;

  const range = document.createRange();
  const hit = point && caretFromPoint(point);
  if (hit && root.contains(hit.node)) {
    range.setStart(hit.node, hit.offset);
    range.collapse(true);
  } else {
    range.selectNodeContents(root);
    range.collapse(false);
  }
  selection.removeAllRanges();
  selection.addRange(kept ?? range);
}
