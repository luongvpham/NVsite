import { componentManifests } from '@vsite/builder-components';
import type { PublishBlockedError } from '@vsite/shared';
import type { TreeEnvelope, TreeNode } from '@vsite/builder-core';
import { mapTreeErrors } from '../../lib/autosave/map-tree-errors';

/** Chỗ mà `PublishErrors` hỏi để biết lỗi trỏ vào khối nào của trang ĐANG MỞ trong editor. */
export interface PublishBlockTarget {
  /** Cây hiện tại (đọc lúc render lỗi); `null` khi chưa nạp. */
  getTree: () => TreeEnvelope | null;
  /** Chọn node trên canvas. */
  onSelect: (nodeId: string) => void;
}

export interface ErrorTarget {
  nodeId: string;
  /** Thứ tự tài liệu (tiền thứ tự, tính từ 1) của khối trong cả cây — khối lồng cũng được đếm. */
  position: number;
  /** Nhãn manifest của type; không có manifest thì rơi về `type`. */
  blockLabel: string;
  /** Nhãn prop người dùng thấy ở Inspector; `null` khi lỗi ở chính khối (không có prop). */
  propLabel: string | null;
}

interface PropDefLike {
  label?: string;
  kind?: string;
  itemLabel?: string;
  itemProps?: Record<string, PropDefLike>;
  props?: Record<string, PropDefLike>;
}

function positionOf(tree: TreeEnvelope, nodeId: string): number | null {
  let position = 0;
  const stack: TreeNode[] = [...tree.children].reverse();
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node) break;
    position += 1;
    if (node.id === nodeId) return position;
    const children = node.children ?? [];
    for (let i = children.length - 1; i >= 0; i--) {
      const child = children[i];
      if (child) stack.push(child);
    }
  }
  return null;
}

function findNodeById(tree: TreeEnvelope, nodeId: string): TreeNode | null {
  const stack: TreeNode[] = [...tree.children];
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node) break;
    if (node.id === nodeId) return node;
    stack.push(...(node.children ?? []));
  }
  return null;
}

/** `heading` → "Tiêu đề"; `items/2/question` → "Danh sách câu hỏi › Câu hỏi 3 › Câu hỏi". Không biết thì dùng tên thô. */
function describeProp(propDefs: Record<string, PropDefLike>, propPath: (string | number)[]): string | null {
  const parts: string[] = [];
  let defs: Record<string, PropDefLike> | undefined = propDefs;
  let list: PropDefLike | undefined;
  for (const segment of propPath) {
    if (typeof segment === 'number') {
      if (list) parts.push(`${list.itemLabel ?? 'Mục'} ${String(segment + 1)}`);
      defs = list?.itemProps;
      list = undefined;
      continue;
    }
    const def: PropDefLike | undefined = defs?.[segment];
    parts.push(def?.label ?? segment);
    list = def?.kind === 'list' ? def : undefined;
    defs = def?.kind === 'group' ? def.props : undefined;
  }
  return parts.length > 0 ? parts.join(' › ') : null;
}

/**
 * Dò `error.path` (pointer vào cây ĐÃ GỬI) sang khối của cây hiện tại, dùng lại `mapTreeErrors` (cùng logic với 422
 * của autosave). Lỗi của trang khác, path mồ côi (khối đã xoá/dời — R7) hay lỗi ở vỏ ⇒ `null`; không bao giờ ném.
 */
export function locateErrorTarget(
  tree: TreeEnvelope | null,
  error: PublishBlockedError,
  currentPageId: string | undefined,
): ErrorTarget | null {
  if (!tree || error.pageId === null || error.pageId !== currentPageId) return null;
  const mapped = mapTreeErrors(tree, { errors: [error], truncated: false });
  const [entry] = mapped.byNode;
  if (!entry) return null;
  const [nodeId, nodeErrors] = entry;
  const node = findNodeById(tree, nodeId);
  const position = positionOf(tree, nodeId);
  if (!node || position === null) return null;
  const manifest = componentManifests.find((m) => m.type === node.type);
  const propPath = nodeErrors.propPaths[0] ?? [];
  return {
    nodeId,
    position,
    blockLabel: manifest?.label ?? node.type,
    propLabel: describeProp(manifest?.props ?? {}, propPath),
  };
}
