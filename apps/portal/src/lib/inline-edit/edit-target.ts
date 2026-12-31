import type { PropertyPanelField } from '@vsite/builder-components';
import { findNode, type PageKind, type PropPathSegment, type TreeEnvelope } from '@vsite/builder-core';
import { isPropEditable, propFields } from '../prop-fields';

/** Một chỗ sửa được trên trang: phần tử mang `data-vs-edit` (#136) ↔ một prop của khối. */
export interface EditTarget {
  nodeId: string;
  /** Giá trị nguyên văn của `data-vs-edit`, vd. `items.2.title`. */
  spot: string;
  path: PropPathSegment[];
  field: PropertyPanelField;
}

export const parseSpot = (spot: string): PropPathSegment[] =>
  spot.split('.').map((segment) => (/^\d+$/.test(segment) ? Number(segment) : segment));

/** Field của property panel ứng với một đường dẫn; đường dẫn không khớp manifest ⇒ `undefined`. */
export function fieldAt(
  fields: readonly PropertyPanelField[],
  path: readonly PropPathSegment[],
): PropertyPanelField | undefined {
  const [name, ...rest] = path;
  const field = fields.find((f) => f.name === name);
  if (!field || rest.length === 0) return field;
  // Danh sách: bỏ qua số thứ tự; nhóm: đi tiếp vào field con.
  return typeof rest[0] === 'number' ? fieldAt(field.itemFields ?? [], rest.slice(1)) : fieldAt(field.fields ?? [], rest);
}

/** `locked` = có chỗ sửa nhưng loại trang này không cho sửa prop đó. */
export function findEditTarget(tree: TreeEnvelope, pageKind: PageKind, spotEl: Element): EditTarget | 'locked' | null {
  const spot = spotEl.getAttribute('data-vs-edit');
  const nodeId = spotEl.closest('[data-node-id]')?.getAttribute('data-node-id');
  const node = nodeId ? findNode(tree, nodeId)?.node : undefined;
  if (!spot || !nodeId || !node) return null;
  const path = parseSpot(spot);
  const field = fieldAt(propFields(node.type), path);
  if (!field) return null;
  return isPropEditable(node.type, String(path[0]), pageKind) ? { nodeId, spot, path, field } : 'locked';
}

export const spotSelector = ({ nodeId, spot }: Pick<EditTarget, 'nodeId' | 'spot'>): string =>
  `[data-node-id="${CSS.escape(nodeId)}"] [data-vs-edit="${CSS.escape(spot)}"]`;
