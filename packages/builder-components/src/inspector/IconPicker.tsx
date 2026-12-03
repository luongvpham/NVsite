import { useState, type ReactNode } from 'react';
import { ICONS, Icon } from '../shared/icon';

/** Tên icon trong bộ đóng (#123). Lấy từ map của `shared/icon.tsx`, vốn được test giữ khớp `config/icon-set.json`. */
const ICON_NAMES = Object.keys(ICONS);

/**
 * Chọn icon cho prop `kind: 'icon'` (WEBSITE-009 F5). Chỉ chọn được icon trong bộ, không gõ tay tên lucide tuỳ ý.
 * Tên lạ trong dữ liệu cũ (R4) thì không ô nào được chọn. "Bỏ icon" trả về `undefined`.
 */
export function IconPicker({
  label,
  labelNode,
  value,
  onChange,
}: {
  /** Tên nhóm cho trình đọc màn hình (`radiogroup`). */
  label: string;
  labelNode: ReactNode;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
}) {
  const [filter, setFilter] = useState('');
  const query = filter.trim().toLowerCase();
  const names = query === '' ? ICON_NAMES : ICON_NAMES.filter((name) => name.toLowerCase().includes(query));

  return (
    <div>
      {labelNode}
      <div className="mt-1 flex items-center gap-2">
        <input
          type="search"
          aria-label="Lọc biểu tượng"
          placeholder="Lọc theo tên..."
          className="min-w-0 flex-1 rounded border border-border px-2 py-1 text-sm"
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
          }}
        />
        <button
          type="button"
          className="rounded border border-border px-2 py-1 text-xs"
          disabled={value === undefined || value === ''}
          onClick={() => {
            onChange(undefined);
          }}
        >
          Bỏ icon
        </button>
      </div>
      <div role="radiogroup" aria-label={label} className="mt-2 grid max-h-48 grid-cols-6 gap-1 overflow-y-auto">
        {names.map((name) => {
          const checked = name === value;
          return (
            <button
              key={name}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={name}
              title={name}
              className={`flex h-9 items-center justify-center rounded border ${checked ? 'border-primary bg-primary/10' : 'border-border'}`}
              onClick={() => {
                onChange(name);
              }}
            >
              <Icon name={name} className="h-5 w-5" />
            </button>
          );
        })}
      </div>
      {names.length === 0 ? <p className="mt-1 text-xs text-muted-foreground">Không có biểu tượng nào khớp.</p> : null}
    </div>
  );
}
