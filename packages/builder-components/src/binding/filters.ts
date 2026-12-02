/**
 * Bảng nguồn × filter (CATALOG-001 plan §4) — MỘT hằng cho resolver và Inspector.
 * Filter không áp dụng cho nguồn đang chọn thì resolver bỏ qua, Inspector ẩn.
 */
export type BindingFilterName = 'groupId' | 'sort' | 'take' | 'serviceId';
export type BindingSort = 'SortOrder' | 'PriceAsc' | 'Newest';

export const BINDING_SORTS: readonly { value: BindingSort; label: string }[] = [
  { value: 'SortOrder', label: 'Thứ tự sắp xếp' },
  { value: 'PriceAsc', label: 'Giá tăng dần' },
  { value: 'Newest', label: 'Mới nhất' },
];

/** `take` mặc định cho khối MỚI THẢ (giá trị được lưu vào tree; thiếu `take` nghĩa là lấy tất cả). */
export const DEFAULT_NEW_BLOCK_TAKE = 6;
export const TAKE_MIN = 1;
export const TAKE_MAX = 12;

/** Nguồn → filter áp dụng. `serviceId` chỉ có ý nghĩa với ServiceHighlight (qua `allowFilters` của prop). */
export const SOURCE_FILTERS: Readonly<Record<string, readonly BindingFilterName[]>> = {
  Service: ['groupId', 'sort', 'take', 'serviceId'],
  ServiceGroup: ['sort', 'take'],
};

/** Filter nào hiển thị/áp dụng cho `source`, đã giao với `allowFilters` của prop (manifest). */
export function applicableFilters(source: string, allowFilters: readonly string[] | undefined): BindingFilterName[] {
  const byTable = SOURCE_FILTERS[source] ?? [];
  return byTable.filter((f) => allowFilters?.includes(f) ?? false);
}

/** Sort cho phép theo nguồn: `ServiceGroup` chỉ có `SortOrder`. */
export function sortsForSource(source: string): readonly { value: BindingSort; label: string }[] {
  return source === 'ServiceGroup' ? BINDING_SORTS.filter((s) => s.value === 'SortOrder') : BINDING_SORTS;
}
