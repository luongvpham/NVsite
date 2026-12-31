import { lazy, Suspense, useState, type ReactNode } from 'react';
import { themeColorKeys } from '@vsite/theme-engine';
import { isSafeLinkUrl } from '../link-url';
import { setAtPath, type PathSegment } from './path-utils';
import { BindingBuilder, type BindingOptions } from './BindingBuilder';
import { IconPicker } from './IconPicker';
import type { PropertyPanelField } from './types';

export type { BindingOptions } from './BindingBuilder';

/**
 * Bản tải lười dùng chung với chỗ sửa trực tiếp trên trang (apps/portal) — cách DUY NHẤT để lấy trình soạn Lexical.
 * `@__PURE__`: `apps/web` import package này mà không dùng Inspector; thiếu nó bundler giữ lại lời gọi ⇒ chunk Lexical lọt vào bản build cho khách.
 */
export const RichTextEditor = /* @__PURE__ */ lazy(() => import('../rich-text-editor/RichTextEditor'));

/**
 * Bước 2 (§10): chứng minh property-panel.ts đủ metadata để sinh form dùng được. Control cho
 * `richText`/`image`/`link`/`binding` là STUB đơn giản (Lexical thật, media picker thật, v.v.
 * là việc của module Website ở Bước 5+) — mục tiêu ở đây là group/order/kind đủ để không phải
 * sửa meta-schema sau này.
 */
/** Ảnh chọn qua `media-picker` — hình dạng tree value cho prop `kind: 'image'` (#71, MEDIA-001). */
export interface ImagePickerValue {
  imageId?: string;
  alt?: string;
}

/**
 * Cắm control media picker thật (upload/thư viện) từ nơi gọi (apps/portal, F5), thay cho STUB
 * text-input mặc định bên dưới. `Inspector` (package này) chỉ render ReactNode được truyền vào —
 * không tự import dialog/API nào, giữ đúng isomorphic (#23): việc gọi API/mở dialog nằm ở
 * apps/portal, không ở builder-components.
 */
export type RenderMediaPicker = (ctx: {
  field: PropertyPanelField;
  value: ImagePickerValue;
  onChange: (value: ImagePickerValue) => void;
}) => ReactNode;

export interface InspectorProps {
  fields: PropertyPanelField[];
  values: Record<string, unknown>;
  onChange: (path: PathSegment[], value: unknown) => void;
  pathPrefix?: PathSegment[];
  renderMediaPicker?: RenderMediaPicker;
  /** Danh sách nhóm/dịch vụ cho control `binding-builder` (CATALOG-001). Không có ⇒ chỉ chọn được nguồn/sắp xếp/số lượng. */
  bindingOptions?: BindingOptions;
  /** Nội dung của mục vừa thêm vào danh sách; không có ⇒ mục trống. */
  newItem?: (field: PropertyPanelField) => Record<string, unknown>;
  /** Khoá field (vd. prop không thuộc `editableInSystemPageProps` ở trang System). Chỉ là UI — Engine vẫn từ chối op. */
  isFieldDisabled?: (field: PropertyPanelField) => boolean;
  /**
   * Các đường dẫn prop (tính từ gốc `props` của node, như `update.path`) mà BE báo sai (422) — field chứa chúng được tô đỏ.
   * Mức chi tiết là field của Inspector này: `['items', 2, 'label']` tô cả field `items`. Chỉ là UI.
   */
  invalidPaths?: readonly (readonly PathSegment[])[];
}

export function Inspector({
  fields,
  values,
  onChange,
  pathPrefix = [],
  renderMediaPicker,
  bindingOptions,
  newItem,
  isFieldDisabled,
  invalidPaths,
}: InspectorProps) {
  const groups = new Map<string, PropertyPanelField[]>();
  for (const field of fields) {
    const list = groups.get(field.group) ?? [];
    list.push(field);
    groups.set(field.group, list);
  }

  return (
    <div className="space-y-4">
      {Array.from(groups.entries()).map(([group, groupFields]) => (
        <fieldset key={group} className={group === '_' ? 'min-w-0' : 'min-w-0 rounded border border-border p-3'}>
          {group !== '_' ? <legend className="px-1 text-sm font-medium">{group}</legend> : null}
          <div className="flex flex-col gap-4">
            {groupFields
              .slice()
              .sort((a, b) => a.order - b.order)
              .map((field) => (
                <fieldset
                  key={field.name}
                  disabled={isFieldDisabled?.(field) ?? false}
                  data-invalid={isFieldInvalid(invalidPaths, pathPrefix, field.name) ? 'true' : undefined}
                  className="m-0 min-w-0 border-0 p-0 disabled:opacity-60 data-[invalid=true]:rounded data-[invalid=true]:ring-2 data-[invalid=true]:ring-destructive data-[invalid=true]:ring-offset-2"
                >
                  <FieldControl
                    field={field}
                    value={values[field.name]}
                    onChange={(v) => {
                      onChange([...pathPrefix, field.name], v);
                    }}
                    renderMediaPicker={renderMediaPicker}
                    bindingOptions={bindingOptions}
                    newItem={newItem}
                    disabled={isFieldDisabled?.(field) ?? false}
                    invalidPaths={invalidPathsUnder(invalidPaths, [...pathPrefix, field.name])}
                  />
                </fieldset>
              ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

/** Field `name` có nằm trên (hoặc là tổ tiên của) một đường dẫn lỗi không — tính sau `pathPrefix`. */
function isFieldInvalid(
  invalidPaths: InspectorProps['invalidPaths'],
  pathPrefix: readonly PathSegment[],
  name: string,
): boolean {
  if (!invalidPaths) return false;
  return invalidPaths.some(
    (path) => path.length > pathPrefix.length && pathPrefix.every((seg, i) => path[i] === seg) && path[pathPrefix.length] === name,
  );
}

/** Các đường dẫn lỗi nằm dưới `prefix`, cắt bỏ `prefix` (so chỉ số mảng theo chuỗi: pointer có thể cho `'2'` hay `2`). */
function invalidPathsUnder(
  invalidPaths: InspectorProps['invalidPaths'],
  prefix: readonly PathSegment[],
): PathSegment[][] {
  if (!invalidPaths) return [];
  return invalidPaths
    .filter((path) => path.length > prefix.length && prefix.every((seg, i) => String(path[i]) === String(seg)))
    .map((path) => path.slice(prefix.length));
}

function FieldControl({
  field,
  value,
  onChange,
  renderMediaPicker,
  bindingOptions,
  newItem,
  disabled,
  invalidPaths,
}: {
  field: PropertyPanelField;
  value: unknown;
  onChange: (value: unknown) => void;
  renderMediaPicker?: RenderMediaPicker;
  bindingOptions?: BindingOptions;
  newItem?: InspectorProps['newItem'];
  /** `<fieldset disabled>` khoá được input/button nhưng KHÔNG khoá `contenteditable` — control Lexical phải tự tắt. */
  disabled?: boolean;
  /** Đường dẫn lỗi tính từ giá trị của chính field này (`[2, 'question']` với field `items`). Hiện chỉ repeater dùng. */
  invalidPaths: PathSegment[][];
}) {
  const label = (
    <label className="block text-sm font-medium">
      {field.label}
      {field.help ? <span className="ml-1 text-xs text-muted-foreground">({field.help})</span> : null}
    </label>
  );

  const stringValue = (value as string | undefined) ?? '';

  switch (field.control) {
    case 'text':
      return (
        <div>
          {label}
          {field.multiline ? (
            <textarea
              className="mt-1 w-full rounded border border-border px-2 py-1"
              value={stringValue}
              maxLength={field.maxLength}
              onChange={(e) => {
                onChange(e.target.value);
              }}
            />
          ) : (
            <input
              className="mt-1 w-full rounded border border-border px-2 py-1"
              value={stringValue}
              maxLength={field.maxLength}
              onChange={(e) => {
                onChange(e.target.value);
              }}
            />
          )}
        </div>
      );

    case 'lexical':
      // Lexical tải lười: không vào bundle chính, càng không vào `apps/web` (renderer không import Inspector).
      return (
        <div>
          {label}
          <Suspense fallback={<p className="mt-1 text-xs text-muted-foreground">Đang tải trình soạn thảo...</p>}>
            <RichTextEditor
              value={stringValue}
              onChange={onChange}
              profile={field.profile ?? 'inline'}
              label={field.label}
              maxLength={field.maxLength}
              disabled={disabled}
            />
          </Suspense>
        </div>
      );

    case 'number':
      return (
        <div>
          {label}
          <input
            type="number"
            className="mt-1 w-full rounded border border-border px-2 py-1"
            value={(value as number | undefined) ?? ''}
            min={field.min}
            max={field.max}
            step={field.step}
            onChange={(e) => {
              onChange(e.target.value === '' ? undefined : Number(e.target.value));
            }}
          />
        </div>
      );

    case 'switch':
      return (
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => {
              onChange(e.target.checked);
            }}
          />
          {field.label}
        </label>
      );

    case 'select':
      return (
        <div>
          {label}
          <select
            className="mt-1 w-full rounded border border-border px-2 py-1"
            value={stringValue}
            onChange={(e) => {
              onChange(e.target.value);
            }}
          >
            <option value="" disabled>
              — chọn —
            </option>
            {field.options?.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      );

    case 'color-token':
      return (
        <div>
          {label}
          <select
            className="mt-1 w-full rounded border border-border px-2 py-1"
            value={stringValue}
            onChange={(e) => {
              // "Theo nền trang" (value '') ⇒ xoá prop: khung trong suốt (#124, Q1), như ô số để trống.
              onChange(e.target.value === '' ? undefined : e.target.value);
            }}
          >
            <option value="">Theo nền trang</option>
            {themeColorKeys.map((token) => (
              <option key={token} value={token}>
                {token}
              </option>
            ))}
          </select>
        </div>
      );

    case 'media-picker': {
      const imageValue = (value as ImagePickerValue | undefined) ?? {};
      if (renderMediaPicker) {
        return (
          <div>
            {label}
            {renderMediaPicker({ field, value: imageValue, onChange })}
          </div>
        );
      }
      // Fallback STUB (không có caller cắm media picker thật) — nhập imageId trực tiếp.
      return (
        <div>
          {label}
          <input
            className="mt-1 w-full rounded border border-border px-2 py-1"
            placeholder={`imageId (preset: ${field.preset ?? ''})`}
            value={imageValue.imageId ?? ''}
            onChange={(e) => {
              onChange({ ...imageValue, imageId: e.target.value });
            }}
          />
        </div>
      );
    }

    case 'icon-picker':
      return (
        <IconPicker
          label={field.label}
          labelNode={label}
          value={typeof value === 'string' ? value : undefined}
          onChange={onChange}
        />
      );

    case 'link-picker':
      return <LinkInput label={field.label} labelNode={label} value={value} onChange={onChange} />;

    case 'repeater': {
      const items: unknown[] = Array.isArray(value) ? value : [];
      const itemLabel = field.itemLabel ?? field.label;
      const atMax = field.maxItems !== undefined && items.length >= field.maxItems;
      /** Đổi chỗ item `from` với `to` — MỘT lần onChange với cả mảng theo thứ tự mới (một op `update`). */
      const swap = (from: number, to: number) => {
        const next: unknown[] = [...items];
        [next[from], next[to]] = [next[to], next[from]];
        onChange(next);
      };
      return (
        <div>
          {label}
          <div className="space-y-2">
            {items.map((item, i) => {
              const itemInvalid = invalidPathsUnder(invalidPaths, [i]);
              const position = `${itemLabel} ${String(i + 1)}`;
              return (
                // Key theo vị trí: item không có id. Đổi thứ tự thì control nhận value mới (Lexical có SyncValuePlugin).
                <div
                  key={i}
                  role="group"
                  aria-label={position}
                  data-invalid={itemInvalid.length > 0 ? 'true' : undefined}
                  className="rounded border border-border p-2 data-[invalid=true]:border-destructive"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-muted-foreground">{position}</span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        aria-label={`Đưa ${position} lên`}
                        className="rounded border border-border px-1.5 text-xs disabled:opacity-40"
                        disabled={i === 0}
                        onClick={() => {
                          swap(i, i - 1);
                        }}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        aria-label={`Đưa ${position} xuống`}
                        className="rounded border border-border px-1.5 text-xs disabled:opacity-40"
                        disabled={i === items.length - 1}
                        onClick={() => {
                          swap(i, i + 1);
                        }}
                      >
                        ↓
                      </button>
                    </div>
                  </div>
                  <Inspector
                    fields={field.itemFields ?? []}
                    values={item as Record<string, unknown>}
                    onChange={(path, v) => {
                      const next: unknown[] = [...items];
                      next[i] = setAtPath(item as Record<string, unknown>, path, v);
                      onChange(next);
                    }}
                    renderMediaPicker={renderMediaPicker}
                    bindingOptions={bindingOptions}
                    invalidPaths={itemInvalid}
                  />
                  {/* R6: xoá xuống dưới minItems vẫn cho — publish sẽ báo thiếu, không chặn cứng ở UI. */}
                  <button
                    type="button"
                    aria-label={`Xoá ${position}`}
                    className="mt-2 text-xs text-destructive"
                    onClick={() => {
                      onChange(items.filter((_, idx) => idx !== i));
                    }}
                  >
                    Xoá
                  </button>
                </div>
              );
            })}
          </div>
          <button
            type="button"
            className="mt-2 rounded border border-border px-2 py-1 text-sm disabled:opacity-50"
            disabled={atMax}
            title={atMax ? `Tối đa ${String(field.maxItems)} ${itemLabel.toLowerCase()}` : undefined}
            onClick={() => {
              onChange([...items, newItem?.(field) ?? {}]);
            }}
          >
            + Thêm {itemLabel}
          </button>
        </div>
      );
    }

    case 'fieldset':
      return (
        <div>
          {label}
          <Inspector
            fields={field.fields ?? []}
            values={(value as Record<string, unknown> | undefined) ?? {}}
            onChange={(path, v) => {
              onChange(setAtPath((value as Record<string, unknown> | undefined) ?? {}, path, v));
            }}
            renderMediaPicker={renderMediaPicker}
            bindingOptions={bindingOptions}
          />
        </div>
      );

    case 'binding-builder':
      return <BindingBuilder field={field} value={value} onChange={onChange} options={bindingOptions} label={label} />;

    default:
      return null;
  }
}

/** An toàn VÀ đã gõ xong phần sau scheme — `https:` hay `tel:` đứng một mình cũng "an toàn" nhưng bấm vào không đi đâu. */
const isCompleteLink = (url: string): boolean => isSafeLinkUrl(url) && !/^(?:https?:\/{0,2}|tel:|mailto:|#)$/i.test(url);

/**
 * Ô đường dẫn. Mới hỗ trợ `external`; `page`/`systemPage`/`anchor` chỉ báo là đang có, gõ đường dẫn thì thay.
 * Giữ chữ đang gõ ở đây chứ không đọc thẳng từ cây: Engine từ chối link chưa đủ (`h`, `https`), đọc từ cây thì không gõ
 * tay được chữ nào. Chỉ gửi khi link dùng được hoặc ô trống (= bỏ liên kết).
 */
function LinkInput({
  label,
  labelNode,
  value,
  onChange,
}: {
  label: string;
  labelNode: ReactNode;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const link = (value as { kind?: string; url?: string } | undefined) ?? {};
  const saved = link.kind === 'external' ? (link.url ?? '') : '';
  const [draft, setDraft] = useState({ text: saved, saved });
  // Giá trị đổi từ bên ngoài (hoàn tác, đổi chỗ item) ⇒ bỏ chữ đang gõ.
  if (draft.saved !== saved) setDraft({ text: saved, saved });

  const text = draft.text.trim();
  const unusable = text !== '' && !isCompleteLink(text);
  const internal = link.kind !== undefined && link.kind !== 'external';

  return (
    <div>
      {labelNode}
      <input
        aria-label={label}
        aria-invalid={unusable || undefined}
        className="mt-1 w-full rounded border border-border px-2 py-1"
        placeholder="https://..."
        value={draft.text}
        onChange={(e) => {
          const next = e.target.value.trim();
          const usable = isCompleteLink(next);
          // `saved` mới = giá trị sắp gửi, để lần render sau không coi là "đổi từ bên ngoài".
          setDraft({ text: e.target.value, saved: usable ? next : next === '' ? '' : saved });
          if (usable) onChange({ kind: 'external', url: next });
          // Ô trống = bỏ liên kết, nhưng chỉ khi liên kết đó hiện ở ô này: link nội bộ không hiện ở đây nên gõ thử rồi xoá không
          // được làm mất nó.
          else if (next === '' && link.kind === 'external') onChange(undefined);
        }}
      />
      {unusable && (
        <p className="mt-1 text-xs text-muted-foreground">
          Chưa dùng được: cần địa chỉ đầy đủ, vd. https://zalo.me/09…, tel:09…, mailto:…, /gia hoặc #lien-he.
        </p>
      )}
      {internal && (
        <p className="mt-1 text-xs text-muted-foreground">
          Đang trỏ tới một trang hoặc mục trong website. Nhập đường dẫn để thay, hoặc{' '}
          <button
            type="button"
            className="underline"
            onClick={() => {
              onChange(undefined);
            }}
          >
            bỏ liên kết
          </button>
          .
        </p>
      )}
    </div>
  );
}
