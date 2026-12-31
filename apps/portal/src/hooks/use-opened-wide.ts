import { useEffect, useState } from 'react';

/** Màn dựng web cần bề ngang này trở lên (Q3 — WEBSITE-016). */
export const EDITOR_MIN_WIDTH = 1024;

const queryWide = () =>
  // jsdom không có matchMedia ⇒ coi như màn rộng.
  typeof window.matchMedia === 'function' ? window.matchMedia(`(min-width: ${String(EDITOR_MIN_WIDTH)}px)`) : null;

/**
 * `true` từ lúc cửa sổ đủ rộng lần đầu, và **giữ `true`** kể cả khi sau đó thu hẹp cửa sổ: gỡ editor giữa chừng sẽ mất
 * phần chưa kịp lưu.
 */
export function useOpenedWide(): boolean {
  const [opened, setOpened] = useState(() => queryWide()?.matches ?? true);

  useEffect(() => {
    if (opened) return;
    const query = queryWide();
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setOpened(true);
    };
    query?.addEventListener('change', onChange);
    return () => {
      query?.removeEventListener('change', onChange);
    };
  }, [opened]);

  return opened;
}
