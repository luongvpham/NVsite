import { fireEvent } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { startTextSession, type TextSessionOptions } from './text-session';

function setup(text = 'Cũ', options: Partial<TextSessionOptions> = {}, parent = document.createElement('h2')) {
  const el = document.createElement('span');
  el.textContent = text;
  parent.append(el);
  document.body.append(parent);
  const onCommit = vi.fn();
  const onEnd = vi.fn();
  const session = startTextSession(el, {
    label: 'Tiêu đề',
    multiline: false,
    maxLength: undefined,
    point: null,
    currentText: () => text,
    onCommit,
    onEnd,
    ...options,
  });
  return { el, session, onCommit, onEnd };
}

const paste = (el: Element, text: string) =>
  fireEvent.paste(el, { clipboardData: { getData: (type: string) => (type === 'text/plain' ? text : `<b>${text}</b>`) } });
const typeInto = (el: Element, data: string) =>
  fireEvent(el, new InputEvent('beforeinput', { data, inputType: 'insertText', cancelable: true, bubbles: true }));

afterEach(() => {
  document.body.replaceChildren();
});

describe('startTextSession', () => {
  it('mở: gõ được, có focus và tên ô; Enter chốt chữ mới một lần, phần tử về nguyên trạng', () => {
    const { el, onCommit, onEnd } = setup();
    expect(el).toHaveAttribute('contenteditable');
    expect(el).toHaveAccessibleName('Tiêu đề');
    expect(document.activeElement).toBe(el);

    el.textContent = 'Mới';
    fireEvent.keyDown(el, { key: 'Enter' });
    fireEvent.blur(el);

    expect(onCommit.mock.calls).toEqual([['Mới']]);
    expect(onEnd).toHaveBeenCalledTimes(1);
    // Chữ mới do React vẽ lại từ cây, không để lại chữ gõ tay trong DOM.
    expect(el.outerHTML.replace(' style=""', '')).toBe('<span>Cũ</span>');
  });

  it('rời ô ⇒ chốt; Escape ⇒ bỏ; không đổi chữ ⇒ không báo gì', () => {
    const a = setup();
    a.el.textContent = 'Mới';
    a.el.blur();
    expect(a.onCommit).toHaveBeenCalledWith('Mới');

    const b = setup();
    b.el.textContent = 'Mới';
    fireEvent.keyDown(b.el, { key: 'Escape' });
    expect(b.onCommit).not.toHaveBeenCalled();
    expect(b.el.textContent).toBe('Cũ');

    const c = setup('Hai  khoảng ');
    c.session.commit();
    expect(c.onCommit).not.toHaveBeenCalled();
  });

  it('blur vì đổi cửa sổ (ô vẫn là phần tử đang focus) ⇒ chưa đóng', () => {
    const { el, onEnd } = setup();
    fireEvent.blur(el);
    expect(onEnd).not.toHaveBeenCalled();
  });

  it('bộ gõ đang ghép chữ: Enter không chốt (R1)', () => {
    const { el, onEnd } = setup();
    fireEvent.keyDown(el, { key: 'Enter', isComposing: true });
    fireEvent.keyDown(el, { key: 'Enter', keyCode: 229 });
    expect(onEnd).not.toHaveBeenCalled();
  });

  it('phím trong ô không ra tới document (Delete, Ctrl+Z của editor — R3)', () => {
    const onKeyDown = vi.fn();
    document.addEventListener('keydown', onKeyDown);
    const { el } = setup();
    fireEvent.keyDown(el, { key: 'Delete' });
    fireEvent.keyDown(el, { key: 'z', ctrlKey: true });
    document.removeEventListener('keydown', onKeyDown);
    expect(onKeyDown).not.toHaveBeenCalled();
  });

  it('dán: chỉ lấy chữ, xuống dòng thành dấu cách, cắt theo chỗ còn lại (R5)', () => {
    const { el, session, onCommit } = setup('Cũ', { maxLength: 12 });
    paste(el, ' một\r\nhai ba bốn');
    expect(el.innerHTML).toBe('Cũ một hai b');
    session.commit();
    expect(onCommit).toHaveBeenCalledWith('Cũ một hai b');
  });

  it('gõ: đủ maxLength thì chặn, còn chỗ thì cho', () => {
    const { el } = setup('1234', { maxLength: 5 });
    expect(typeInto(el, 'a')).toBe(true);
    el.textContent = '12345';
    expect(typeInto(el, 'a')).toBe(false);
  });

  it('ô nhiều dòng: Shift+Enter xuống dòng, Enter chốt; ô một dòng thì cả hai đều chốt', () => {
    const many = setup('A', { multiline: true });
    fireEvent.keyDown(many.el, { key: 'Enter', shiftKey: true });
    many.el.append('B');
    fireEvent.keyDown(many.el, { key: 'Enter' });
    expect(many.onCommit).toHaveBeenCalledWith('A\nB');

    const one = setup('A');
    fireEvent.keyDown(one.el, { key: 'Enter', shiftKey: true });
    expect(one.onEnd).toHaveBeenCalled();
  });

  it('kéo-thả chữ: chặn cả nửa xoá lẫn nửa chèn, không thì mất chữ', () => {
    const { el } = setup();
    expect(fireEvent.dragStart(el)).toBe(false);
    for (const inputType of ['deleteByDrag', 'insertFromDrop']) {
      expect(fireEvent(el, new InputEvent('beforeinput', { inputType, cancelable: true })), inputType).toBe(false);
    }
  });

  it('trong <summary>: phím cách gõ ra dấu cách, không để trình duyệt đóng/mở (P3)', () => {
    const { el } = setup('A', {}, document.createElement('summary') as unknown as HTMLHeadingElement);
    expect(fireEvent.keyDown(el, { key: ' ' })).toBe(false);
    expect(el.textContent).toBe('A ');
    expect(fireEvent.keyUp(el, { key: ' ' })).toBe(false);
  });
});
