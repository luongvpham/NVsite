import { useEffect, useState } from 'react';
import { useStore } from 'zustand';
import {
  Inspector,
  componentManifests,
  opRules,
  propertyPanel,
  type BindingOptions,
  type ImagePickerValue,
  type PropertyPanelField,
} from '@vsite/builder-components';
import { PageKind, findNode, type EditorStore, type PropPathSegment } from '@vsite/builder-core';
import type { NodeErrors } from '../../lib/autosave/map-tree-errors';
import { blockLabel } from '../../lib/block-label';
import { ImagePickerControl } from '../media/image-picker-control';

const propertyPanels = propertyPanel as Record<string, PropertyPanelField[]>;
/** `usesProps` theo `type` → `variant` (manifest). Inspector chỉ hiện prop cấp đầu của variant đang chọn (R5, G5). */
const usesPropsByVariant = new Map(
  componentManifests.map((m) => [m.type, new Map(m.variants.map((v) => [v.key, new Set<string>(v.usesProps)]))]),
);

/**
 * Lọc field cấp đầu theo `usesProps` của variant (WEBSITE-009 F5). Chỉ ẩn ở Inspector, không xoá prop khỏi dữ liệu:
 * đổi lại variant cũ thì giá trị còn nguyên. Field của item trong list không lọc (G5: `usesProps` chỉ khai ở cấp đầu).
 * Variant lạ (không có trong manifest) ⇒ hiện đủ, để vẫn sửa được. Field bị ẩn nhưng đang có lỗi (`invalidPaths` của 422)
 * vẫn hiện — dữ liệu ẩn sai thì phải có chỗ sửa, không thì không lưu được mà cũng không thấy ô nào đỏ (review S2).
 */
function fieldsForVariant(
  type: string,
  variant: string | undefined,
  fields: PropertyPanelField[],
  invalidPaths: readonly (readonly PropPathSegment[])[] = [],
): PropertyPanelField[] {
  const uses = variant === undefined ? undefined : usesPropsByVariant.get(type)?.get(variant);
  if (!uses) return fields;
  const invalidTopLevel = new Set(invalidPaths.map((path) => path[0]));
  return fields.filter((field) => uses.has(field.name) || invalidTopLevel.has(field.name));
}

const placementRules = opRules as unknown as Record<
  string,
  { editableInSystemPageProps: readonly string[] }
>;

/** Tab "Thuộc tính": mọi prop của khối đang chọn. Lên/Xuống/Xoá nằm ở thanh nổi trên canvas (`canvas-overlay.tsx`). */
export function InspectorPanel({
  store,
  shopId,
  mediaMap,
  bindingOptions,
  onAssetResolved,
  nodeErrors,
}: {
  store: EditorStore;
  shopId: string;
  bindingOptions: BindingOptions;
  mediaMap: Parameters<typeof ImagePickerControl>[0]['mediaMap'];
  onAssetResolved: Parameters<typeof ImagePickerControl>[0]['onAssetResolved'];
  /** Lỗi 422 theo node (R5: có thể trỏ node không còn — lúc đó không có mục ở đây). */
  nodeErrors: ReadonlyMap<string, NodeErrors> | undefined;
}) {
  const tree = useStore(store, (s) => s.tree);
  const selectedId = useStore(store, (s) => s.selectedId);
  const pageKind = useStore(store, (s) => s.pageKind);
  const [opError, setOpError] = useState<string | null>(null);

  // Đổi node chọn thì lỗi của lần sửa trước hết liên quan.
  useEffect(() => {
    setOpError(null);
  }, [selectedId]);

  const node = tree && selectedId ? findNode(tree, selectedId)?.node : undefined;
  if (!node) {
    return (
      <p className="text-sm text-muted-foreground">Chọn một khối trên trang để sửa thuộc tính.</p>
    );
  }

  const label = blockLabel(node.type, node.variant);
  const thisNodeErrors = nodeErrors?.get(node.id);
  const fields = fieldsForVariant(node.type, node.variant, propertyPanels[node.type] ?? [], thisNodeErrors?.propPaths);
  const editableOnSystem = Object.hasOwn(placementRules, node.type)
    ? (placementRules[node.type]?.editableInSystemPageProps ?? [])
    : [];

  const handleChange = (path: PropPathSegment[], value: unknown) => {
    const result = store.getState().dispatch({ type: 'update', nodeId: node.id, path, value });
    setOpError(result.ok ? null : result.message);
  };

  return (
    <div className="space-y-3">
      <div>
        <h2 className="text-sm font-semibold text-foreground">{label.block}</h2>
        <p className="text-xs text-muted-foreground">{label.variant}</p>
      </div>
      {pageKind === PageKind.System && (
        <p className="text-xs text-muted-foreground">Trang hệ thống: chỉ sửa được phần nội dung.</p>
      )}
      {opError && (
        <p role="alert" className="text-sm text-destructive">
          {opError}
        </p>
      )}
      {thisNodeErrors && (
        <ul aria-label="Lỗi của khối này" className="list-disc space-y-1 pl-5 text-sm text-destructive">
          {thisNodeErrors.errors.map((error, i) => (
            <li key={`${error.path}:${error.code}:${String(i)}`}>
              {error.message} <span className="text-xs opacity-70">({error.code})</span>
            </li>
          ))}
        </ul>
      )}
      {fields.length === 0 ? (
        <p className="text-sm text-muted-foreground">Khối này không có thuộc tính nào để sửa.</p>
      ) : (
        <Inspector
          key={node.id}
          fields={fields}
          values={node.props ?? {}}
          onChange={handleChange}
          bindingOptions={bindingOptions}
          invalidPaths={thisNodeErrors?.propPaths}
          isFieldDisabled={(field) =>
            pageKind === PageKind.System && !editableOnSystem.includes(field.name)
          }
          renderMediaPicker={({
            field,
            value,
            onChange,
          }: {
            field: PropertyPanelField;
            value: ImagePickerValue;
            onChange: (value: ImagePickerValue) => void;
          }) => (
            <ImagePickerControl
              shopId={shopId}
              preset={field.preset ?? ''}
              value={value}
              onChange={onChange}
              mediaMap={mediaMap}
              onAssetResolved={onAssetResolved}
            />
          )}
        />
      )}
    </div>
  );
}
