import { useLayoutEffect, useState, type RefObject } from 'react';

export interface ElementBox {
  top: number;
  left: number;
  width: number;
  height: number;
  surfaceWidth: number;
}

/**
 * Vị trí phần tử khớp `selector` so với `surface`. Đo lại khi `version` đổi (cây vừa sửa) hoặc khi bất cứ thứ gì trong trang đổi
 * cỡ (ảnh tải xong, đổi phông…) hay một dải trong trang trượt ngang. `keepLast`: phần tử biến mất thì giữ chỗ cũ thay vì trả `null`.
 */
export function useElementBox(
  surface: RefObject<HTMLElement | null>,
  selector: string | null,
  version: unknown,
  { keepLast = false }: { keepLast?: boolean } = {},
): ElementBox | null {
  const [box, setBox] = useState<ElementBox | null>(null);

  useLayoutEffect(() => {
    const root = surface.current;
    const el = selector ? root?.querySelector(selector) : null;
    if (!root || !el) {
      if (!keepLast) setBox(null);
      return;
    }
    const measure = () => {
      const a = el.getBoundingClientRect();
      const b = root.getBoundingClientRect();
      setBox({ top: a.top - b.top, left: a.left - b.left, width: a.width, height: a.height, surfaceWidth: b.width });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(el);
    root.addEventListener('scroll', measure, true);
    return () => {
      observer.disconnect();
      root.removeEventListener('scroll', measure, true);
    };
  }, [surface, selector, version, keepLast]);

  return box;
}
