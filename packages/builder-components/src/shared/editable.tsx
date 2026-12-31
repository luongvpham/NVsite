import { useRenderContext } from '../context';

/**
 * #136 — chỗ sửa trực tiếp: `data-vs-edit="<đường dẫn prop>"` trên phần tử hiển thị prop (`title`, `cta`, `items.2.image`;
 * số là vị trí GỐC trong `items`). Tắt (mặc định) ⇒ HTML không đổi một ký tự.
 */
export function useInlineEdit(): boolean {
  const { editing, inlineEdit } = useRenderContext();
  return editing && inlineEdit;
}

/** Thuộc tính cho phần tử có sẵn: `{...editAttrs('title')}`; không path hoặc đang tắt ⇒ `{}`. */
export function useEditAttrs(): (path?: string) => { 'data-vs-edit'?: string } {
  const on = useInlineEdit();
  return (path) => (on && path ? { 'data-vs-edit': path } : {});
}

/**
 * Gốc của MỘT mục trong danh sách: `{...itemAttrs(index)}` ⇒ `data-vs-item="items.2"` (vị trí gốc). Portal dựa vào đây để
 * khoanh và xoá từng mục ngay trên trang.
 */
export function useItemAttrs(): (index: number) => { 'data-vs-item'?: string } {
  const on = useInlineEdit();
  return (index) => (on ? { 'data-vs-item': `items.${String(index)}` } : {});
}

export interface EditableTextProps {
  path?: string;
  value: string | undefined;
  /** Chữ gợi ý khi trống: span rỗng, gợi ý vẽ bằng CSS nên không lẫn vào giá trị. Không có ⇒ trống thì không vẽ gì. */
  placeholder?: string;
}

/** Chữ thường: bật ⇒ `<span data-vs-edit>` có đúng một con là chuỗi; tắt ⇒ đúng chuỗi như cũ. */
export function EditableText({ path, value, placeholder }: EditableTextProps) {
  const on = useInlineEdit();
  if (!on || !path) return value ?? null;
  if (!value?.trim()) {
    return placeholder ? (
      <span
        data-vs-edit={path}
        data-vs-placeholder={placeholder}
        className="empty:before:content-[attr(data-vs-placeholder)] empty:before:opacity-50"
      />
    ) : (
      (value ?? null)
    );
  }
  return <span data-vs-edit={path}>{value}</span>;
}
