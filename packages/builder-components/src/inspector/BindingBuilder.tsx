import {
  applicableFilters,
  DEFAULT_NEW_BLOCK_TAKE,
  sortsForSource,
  TAKE_MAX,
  TAKE_MIN,
  type BindingFilterName,
} from '../binding/filters';
import type { ServiceBindingValue } from '../binding/types';
import type { PropertyPanelField } from './types';

/** Danh sách lựa chọn cho Inspector — nạp từ endpoint dữ liệu bind của Owner (apps/portal). Package này không gọi API. */
export interface BindingOptions {
  groups: readonly { id: number; name: string }[];
  services: readonly { id: string; name: string; status?: string }[];
}

const INPUT = 'mt-1 w-full rounded border border-border px-2 py-1';

/**
 * Control `binding-builder` (CATALOG-001 F3): chọn `source` + filter theo `allowFilters` của prop VÀ bảng nguồn × filter
 * (filter không áp dụng cho nguồn đang chọn thì ẩn). Phát ra giá trị PHẲNG `{ source, groupId?, sort?, take?, serviceId? }`
 * (không có key `undefined`). Lần đầu chọn nguồn cho khối mới, `take` được đặt sẵn = 6 (thiếu `take` nghĩa là lấy tất cả).
 */
export function BindingBuilder({
  field,
  value,
  onChange,
  options,
  label,
}: {
  field: PropertyPanelField;
  value: unknown;
  onChange: (value: unknown) => void;
  options?: BindingOptions;
  label: React.ReactNode;
}) {
  const sources = field.sources ?? [];
  const current = (value as ServiceBindingValue | undefined) ?? undefined;
  const source = current?.source ?? (sources.length === 1 ? sources[0] : undefined);
  const filters: BindingFilterName[] = source ? applicableFilters(source, field.allowFilters) : [];
  const has = (f: BindingFilterName) => filters.includes(f);

  /** Dựng giá trị mới: chỉ giữ filter áp dụng cho `nextSource`, bỏ key rỗng. */
  const emit = (nextSource: string, patch: Partial<ServiceBindingValue>) => {
    const allowed = applicableFilters(nextSource, field.allowFilters);
    const merged: Record<string, unknown> = { ...(current ?? {}), ...patch, source: nextSource };
    const next: Record<string, unknown> = { source: nextSource };
    for (const f of allowed) {
      const v = merged[f];
      if (v !== undefined && v !== null && v !== '') next[f] = v;
    }
    // Sort không hợp lệ cho nguồn (vd. PriceAsc ở ServiceGroup) → bỏ.
    if (typeof next.sort === 'string' && !sortsForSource(nextSource).some((s) => s.value === next.sort)) delete next.sort;
    onChange(next);
  };

  const chooseSource = (nextSource: string) => {
    const fresh = !current;
    emit(nextSource, fresh && applicableFilters(nextSource, field.allowFilters).includes('take') ? { take: DEFAULT_NEW_BLOCK_TAKE } : {});
  };

  const groups = options?.groups ?? [];
  const services = options?.services ?? [];
  const groupMissing = current?.groupId != null && !groups.some((g) => g.id === current.groupId);
  const serviceMissing = current?.serviceId !== undefined && !services.some((s) => s.id === current.serviceId);

  return (
    <div>
      {label}
      <div className="mt-1 space-y-2">
        {sources.length > 1 ? (
          <label className="block text-sm">
            Nguồn
            <select
              className={INPUT}
              value={current?.source ?? ''}
              onChange={(e) => {
                chooseSource(e.target.value);
              }}
            >
              <option value="" disabled>
                — chọn nguồn —
              </option>
              {sources.map((s) => (
                <option key={s} value={s}>
                  {s === 'ServiceGroup' ? 'Nhóm dịch vụ' : s === 'Service' ? 'Dịch vụ' : s}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        {source && has('groupId') ? (
          <label className="block text-sm">
            Nhóm
            <select
              className={INPUT}
              value={current?.groupId ?? ''}
              onChange={(e) => {
                emit(source, { groupId: e.target.value === '' ? null : Number(e.target.value) });
              }}
            >
              <option value="">Tất cả dịch vụ</option>
              {groupMissing && current.groupId != null ? <option value={current.groupId}>{`Nhóm #${String(current.groupId)} (đã ẩn hoặc xoá)`}</option> : null}
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        {source && has('sort') ? (
          <label className="block text-sm">
            Sắp xếp
            <select
              className={INPUT}
              value={current?.sort ?? 'SortOrder'}
              onChange={(e) => {
                emit(source, { sort: e.target.value as ServiceBindingValue['sort'] });
              }}
            >
              {sortsForSource(source).map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        {source && has('take') ? (
          <label className="block text-sm">
            Số lượng tối đa
            <input
              type="number"
              className={INPUT}
              min={TAKE_MIN}
              max={TAKE_MAX}
              step={1}
              placeholder="Tất cả"
              value={current?.take ?? ''}
              onChange={(e) => {
                const n = e.target.value === '' ? undefined : Math.min(TAKE_MAX, Math.max(TAKE_MIN, Math.trunc(Number(e.target.value))));
                emit(source, { take: n });
              }}
            />
          </label>
        ) : null}

        {source && has('serviceId') && field.allowFilters?.includes('serviceId') && sources.length === 1 ? (
          <label className="block text-sm">
            Dịch vụ
            <select
              className={INPUT}
              value={current?.serviceId ?? ''}
              onChange={(e) => {
                emit(source, { serviceId: e.target.value === '' ? undefined : e.target.value });
              }}
            >
              <option value="">— chọn dịch vụ —</option>
              {serviceMissing && current.serviceId !== undefined ? <option value={current.serviceId}>(dịch vụ không còn)</option> : null}
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                  {s.status === 'Draft' ? ' (Nháp)' : ''}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>
    </div>
  );
}
