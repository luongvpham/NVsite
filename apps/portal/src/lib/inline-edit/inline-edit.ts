import { createStore, type StoreApi } from 'zustand/vanilla';
import { getAtPath } from '@vsite/builder-components';
import { findNode, type EditorStore, type PropPathSegment } from '@vsite/builder-core';
import type { Point } from './caret';
import { findEditTarget, type EditTarget } from './edit-target';
import { focusNode } from '../reveal-node';
import { startTextSession, type TextSession } from './text-session';

export interface OpenEditor {
  target: EditTarget;
  /** Chỗ bấm, theo cửa sổ (đặt con trỏ) và theo khung trang (neo khung nổi). */
  point: Point;
  at: Point;
}

export type InlineNotice = { at: Point } & ({ kind: 'service' } | { kind: 'error'; message: string });

interface InlineEditState {
  /** Trình soạn định dạng hoặc khung nổi đang mở. Chữ thường không ở đây (`typing`): nó sửa thẳng trên phần tử. */
  open: OpenEditor | null;
  /** Đang gõ chữ thường: chữ đó CHƯA nằm trong cây. */
  typing: boolean;
  notice: InlineNotice | null;
}

/** Dữ liệu dịch vụ lấy từ màn Dịch vụ (bind) nên không sửa trên trang. */
const SERVICE_SELECTOR = '[data-service-id], [data-group-id]';

/**
 * Sửa trực tiếp trên trang (WEBSITE-016 S3), một phiên editor một đối tượng. Quyết định cú bấm mở gì, và là nơi DUY NHẤT biết
 * còn chữ chưa ghi vào cây hay không — ai cần cây mới nhất (Xuất bản, Xem trước, rời trang) gọi `commit()` trước.
 */
export class InlineEdit {
  readonly state: StoreApi<InlineEditState> = createStore<InlineEditState>(() => ({ open: null, typing: false, notice: null }));
  private readonly editor: EditorStore;
  private text: TextSession | null = null;
  /** Trình soạn định dạng đang trống: chưa ghi `''` vì khối bỏ phần tử trống ⇒ trình soạn mất giữa chừng. */
  private emptied = false;

  constructor(editor: EditorStore) {
    this.editor = editor;
  }

  /** `node` nằm trong ô chữ hoặc trình soạn đang mở. */
  owns(node: EventTarget | null): boolean {
    if (!(node instanceof Node)) return false;
    if (this.text?.element.contains(node)) return true;
    const element = node instanceof Element ? node : node.parentElement;
    return element?.closest('[data-inline-host]') != null;
  }

  /** Cú bấm trên trang. Chốt phần đang sửa dở trước, rồi mở đúng cách sửa của chỗ vừa bấm. */
  activate(element: Element, point: Point): void {
    if (this.owns(element)) return;
    this.commit();

    const { tree, pageKind } = this.editor.getState();
    const node = element.closest('[data-node-id]');
    const spot = element.closest('[data-vs-edit]');
    if (!tree || !node) return;
    const at = toSurface(element, point);
    if (!spot || !node.contains(spot)) {
      if (element.closest(SERVICE_SELECTOR)) this.state.setState({ notice: { kind: 'service', at } });
      return;
    }

    const target = findEditTarget(tree, pageKind, spot);
    if (target === 'locked') {
      this.state.setState({ notice: { kind: 'error', at, message: 'Phần này cố định ở trang hệ thống, không sửa được.' } });
    } else if (target?.field.control === 'text' && spot instanceof HTMLElement) {
      this.editText(spot, target, point, at);
    } else if (target) {
      this.state.setState({ open: { target, point, at } });
    }
  }

  /** Ghi một giá trị vào cây. Trả lời từ chối của Engine, `null` nếu nhận. */
  update(target: Pick<EditTarget, 'nodeId'>, path: readonly PropPathSegment[], value: unknown): string | null {
    const result = this.editor.getState().dispatch({ type: 'update', nodeId: target.nodeId, path, value });
    return result.ok ? null : result.message;
  }

  /** Trình soạn định dạng đổi nội dung — ghi ngay, trừ khi vừa xoá hết (đợi tới lúc đóng). */
  updateRichText(target: EditTarget, html: string): string | null {
    this.emptied = html === '';
    return this.emptied ? null : this.update(target, target.path, html);
  }

  /** Thêm một mục vào cuối danh sách `name` của khối. Trả vị trí mục mới, hoặc lời từ chối của Engine. */
  addItem(nodeId: string, name: string, item: unknown): number | string {
    this.commit();
    const index = this.items(nodeId, name).length;
    return this.update({ nodeId }, [name, index], item) ?? index;
  }

  /** Bỏ một mục. `undefined` ở vị trí mảng = gỡ phần tử (`setIn` của Engine). */
  removeItem(nodeId: string, name: string, index: number): string | null {
    this.commit();
    return this.update({ nodeId }, [name, index], undefined);
  }

  private items(nodeId: string, name: string): unknown[] {
    const { tree } = this.editor.getState();
    const value = tree && findNode(tree, nodeId)?.node.props?.[name];
    return Array.isArray(value) ? value : [];
  }

  /** Ghi nốt phần đang sửa và đóng mọi thứ. Gọi thừa không sao. */
  commit(): void {
    const { open } = this.state.getState();
    this.state.setState({ open: null, notice: null });
    this.text?.commit();
    if (open && this.emptied) this.update(open.target, open.target.path, '');
    this.emptied = false;
  }

  private editText(element: HTMLElement, target: EditTarget, point: Point, at: Point): void {
    this.state.setState({ typing: true });
    this.text = startTextSession(element, {
      label: target.field.label,
      multiline: target.field.multiline ?? false,
      maxLength: target.field.maxLength,
      point,
      currentText: () => {
        const { tree } = this.editor.getState();
        const value = tree && getAtPath(findNode(tree, target.nodeId)?.node.props, target.path);
        return typeof value === 'string' ? value : '';
      },
      onEnd: (byKeyboard) => {
        this.text = null;
        this.state.setState({ typing: false });
        // Đóng bằng phím thì focus về khung khối, không thì người dùng bàn phím mất chỗ đứng.
        if (byKeyboard) focusNode(target.nodeId);
      },
      onCommit: (value) => {
        const message = this.update(target, target.path, value);
        if (message) this.state.setState({ notice: { kind: 'error', at, message } });
      },
    });
  }
}

/** Toạ độ cửa sổ → toạ độ trong khung trang (`data-canvas-surface`), để lớp công cụ cuộn theo trang. */
function toSurface(element: Element, point: Point): Point {
  const box = element.closest('[data-canvas-surface]')?.getBoundingClientRect();
  return { x: point.x - (box?.left ?? 0), y: point.y - (box?.top ?? 0) };
}
