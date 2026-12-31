import {
  Children,
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { cx } from './cx';
import { useShellDepth } from './shell-context';
import { SURFACE_FRAME } from './surface-frame';

/**
 * Bề rộng ô theo bề rộng KHỐI (container query, invariant 13). Phần lẻ để cột cuối lộ một phần, báo còn nữa.
 * `tile`: ô nhỏ sát nhau (logo). `half`: 2 ô vừa khít, có khe (banner); khối hẹp ⇒ 1 ô và lộ ô kế.
 */
const SLIDE = {
  full: 'auto-cols-[100%]',
  tile: 'auto-cols-[calc(100%/2.3)] @xl:auto-cols-[calc(100%/4.3)] @3xl:auto-cols-[calc(100%/5.3)] @5xl:auto-cols-[calc(100%/6.5)]',
  half: 'gap-(--vs-stack-sm) auto-cols-[calc(100%/1.12)] @3xl:auto-cols-[calc((100%-var(--vs-stack-sm))/2)]',
} as const;

const AUTOPLAY_MS = 4000;

export interface CarouselProps {
  /** Tên vùng cho trình đọc màn hình. */
  label: string;
  /** Mỗi phần tử con là một ô. */
  children?: ReactNode;
  slide?: keyof typeof SLIDE;
  /** 2 hàng: ô xếp theo cột (trên, dưới, rồi cột kế). Chỉ có 1 ô ⇒ 1 hàng. */
  rows?: 1 | 2;
  autoplay?: boolean;
  /** Một chấm cho mỗi màn. */
  dots?: boolean;
}

interface Nav {
  prev: boolean;
  next: boolean;
  /** Số màn và màn đang xem (cho chấm). */
  pages: number;
  current: number;
}

/** Quãng cuộn tối đa và quãng của một màn (số cột nhìn thấy trọn vẹn). */
function metrics(track: HTMLElement): { max: number; page: number } {
  const view = track.clientWidth;
  const first = track.firstElementChild as HTMLElement | null;
  const width = first?.offsetWidth || view || 1;
  // Đầu cột kế: bước = bề rộng ô + khe. 2 hàng thì ô thứ hai cùng cột nên phải tìm.
  const nextColumn = Array.from(track.children, (el) => (el as HTMLElement).offsetLeft).find(
    (left) => left > (first?.offsetLeft ?? 0),
  );
  const step = nextColumn === undefined ? width : nextColumn - (first?.offsetLeft ?? 0);
  // Cột cuối trong khung không cần khe theo sau.
  const columns = Math.max(1, Math.floor((view + step - width) / step));
  return { max: track.scrollWidth - view, page: columns * step };
}

/** `null` = mọi ô đã nằm trong khung (dung sai 2px cho viền). */
function readNav(track: HTMLElement): Nav | null {
  const { max, page } = metrics(track);
  if (max <= 2) return null;
  const left = track.scrollLeft;
  const pages = Math.ceil(max / page) + 1;
  const atEnd = left >= max - 2;
  return {
    prev: left > 2,
    next: !atEnd,
    pages,
    current: atEnd ? pages - 1 : Math.min(pages - 2, Math.round(left / page)),
  };
}

const sameNav = (a: Nav | null, b: Nav | null) =>
  a === b ||
  (!!a && !!b && a.prev === b.prev && a.next === b.next && a.pages === b.pages && a.current === b.current);

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line no-restricted-globals -- chỉ trong effect sau hydrate (#23), không phải logic render
    const win = window;
    if (typeof win.matchMedia !== 'function') return; // jsdom
    const query = win.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => { setReduced(query.matches); };
    update();
    query.addEventListener('change', update);
    return () => { query.removeEventListener('change', update); };
  }, []);
  return reduced;
}

function useTabHidden(): boolean {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line no-restricted-globals -- chỉ trong effect sau hydrate (#23), không phải logic render
    const doc = document;
    const update = () => { setHidden(doc.hidden); };
    update();
    doc.addEventListener('visibilitychange', update);
    return () => { doc.removeEventListener('visibilitychange', update); };
  }, []);
  return hidden;
}

/**
 * Dải trượt dùng chung (#133, WEBSITE-012 T6). HTML server = dải cuộn ngang có scroll-snap, xem và bấm được khi chưa có JS;
 * nút, chấm, tự chạy chỉ hiện sau hydrate và chỉ khi dải dài hơn khung (R2, R4). Khối KHÔNG tự viết hook cuộn — dùng primitive này.
 *
 * Tự chạy dừng khi: người bấm tạm dừng, chuột ở trong, ngón tay đang chạm, focus bằng bàn phím, tab ẩn, hoặc máy bật giảm
 * chuyển động (R3). Focus do bấm chuột không tính, nếu không bấm mũi tên một lần là dải dừng mãi.
 */
export function Carousel({
  label,
  children,
  slide = 'full',
  rows = 1,
  autoplay = false,
  dots = false,
}: CarouselProps) {
  /** Khối lồng trong Section không có lề bên (`BlockShell`): mũi tên nhô ra ngoài sẽ làm tràn ngang. */
  const inset = useShellDepth() > 1;
  const slides = Children.toArray(children);
  const count = slides.length;
  const track = useRef<HTMLDivElement>(null);
  /** `null` = chưa đo (HTML server) hoặc không cần điều hướng. */
  const [nav, setNav] = useState<Nav | null>(null);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reduced = useReducedMotion();
  const hidden = useTabHidden();

  const measure = useCallback(() => {
    if (!track.current) return;
    const next = readNav(track.current);
    setNav((prev) => (sameNav(prev, next) ? prev : next));
  }, []);

  useEffect(() => {
    measure();
    if (!track.current || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(track.current);
    return () => { observer.disconnect(); };
  }, [measure, count, rows, slide]);

  const scrollToLeft = useCallback(
    (left: number) => {
      track.current?.scrollTo({ left, behavior: reduced ? 'instant' : 'smooth' });
    },
    [reduced],
  );

  /** Trượt `by` màn; `wrap` = ở cuối thì quay về đầu (tự chạy). */
  const move = useCallback(
    (by: 1 | -1, wrap = false) => {
      if (!track.current) return;
      const { max, page } = metrics(track.current);
      const left = track.current.scrollLeft;
      if (by === 1 && left >= max - 2) {
        if (wrap) scrollToLeft(0);
        return;
      }
      if (by === -1 && left <= 2) return;
      scrollToLeft(Math.min(max, Math.max(0, left + by * page)));
    },
    [scrollToLeft],
  );

  const canPlay = autoplay && !!nav && !reduced;
  const running = canPlay && !paused && !hovered && !focused && !hidden;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => { move(1, true); }, AUTOPLAY_MS);
    return () => { clearInterval(timer); };
  }, [running, move]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (!nav || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    move(e.key === 'ArrowRight' ? 1 : -1);
  };
  const onFocus = (e: FocusEvent) => {
    // Nút tạm dừng không tính: đang đứng ở nút mà bấm "Chạy tiếp" thì dải phải chạy.
    setFocused(e.target.matches(':focus-visible') && !e.target.closest('[data-vs-toggle]'));
  };
  const onPointerEnter = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') setHovered(true);
  };

  const twoRows = rows === 2 && count > 1;
  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onBlur={() => { setFocused(false); }}
      onPointerEnter={onPointerEnter}
      onPointerLeave={() => { setHovered(false); }}
      onTouchStart={() => { setHovered(true); }}
      onTouchEnd={() => { setHovered(false); }}
      onTouchCancel={() => { setHovered(false); }}
    >
      <div className="relative">
        <div
          ref={track}
          data-vs-track=""
          tabIndex={nav ? 0 : undefined}
          onScroll={measure}
          className={cx(
            'grid grid-flow-col overflow-x-auto overscroll-x-contain snap-x snap-mandatory scroll-px-px p-px [scrollbar-width:none]',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current',
            twoRows ? 'grid-rows-2' : 'grid-rows-1',
            Object.hasOwn(SLIDE, slide) ? SLIDE[slide] : SLIDE.full,
          )}
        >
          {slides.map((child, i) => (
            <div
              key={i}
              role="group"
              aria-label={`${String(i + 1)} / ${String(count)}`}
              className="min-w-0 snap-start"
            >
              {child}
            </div>
          ))}
        </div>
        {nav ? (
          <>
            <Arrow side="prev" inset={inset} enabled={nav.prev} onClick={() => { move(-1); }} />
            <Arrow side="next" inset={inset} enabled={nav.next} onClick={() => { move(1); }} />
          </>
        ) : null}
      </div>
      {/* Giữ chỗ từ HTML server để trang không nhảy khi nút hiện ra. */}
      {dots || autoplay ? (
        <div className="flex min-h-11 items-center justify-center gap-1">
          {nav && dots
            ? Array.from({ length: nav.pages }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Tới màn ${String(i + 1)}`}
                  aria-current={i === nav.current ? 'true' : undefined}
                  onClick={() => {
                    if (!track.current) return;
                    const { max, page } = metrics(track.current);
                    scrollToLeft(Math.min(max, i * page));
                  }}
                  className="grid size-6 cursor-pointer place-items-center"
                >
                  <span
                    className={cx(
                      'size-2 rounded-full bg-current',
                      i === nav.current ? 'opacity-100' : 'opacity-40',
                    )}
                  />
                </button>
              ))
            : null}
          {canPlay ? (
            <button
              type="button"
              data-vs-toggle=""
              aria-label={paused ? 'Chạy tiếp' : 'Tạm dừng'}
              onClick={() => { setPaused((p) => !p); }}
              className="grid size-11 cursor-pointer place-items-center"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-current">
                {paused ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />}
              </svg>
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

interface ArrowProps {
  side: 'prev' | 'next';
  inset: boolean;
  enabled: boolean;
  onClick: () => void;
}

/**
 * Vùng chạm 44px, hình tròn nhìn thấy 32px, nhô 12px ra ngoài mép dải (nhỏ hơn `--vs-gutter` ≥ 16px) để không đè lên ô đầu/cuối.
 * `aria-disabled` thay cho `disabled`: nút đang được focus mà thành `disabled` thì
 * phím ←/→ mất tác dụng.
 */
function Arrow({ side, inset, enabled, onClick }: ArrowProps) {
  return (
    <button
      type="button"
      aria-label={side === 'prev' ? 'Xem trước đó' : 'Xem tiếp'}
      aria-disabled={!enabled}
      onClick={onClick}
      className={cx(
        'group absolute top-1/2 z-10 grid size-11 -translate-y-1/2 items-center focus-visible:outline-none',
        side === 'prev' ? 'justify-items-start' : 'justify-items-end',
        side === 'prev' ? (inset ? 'left-1' : '-left-3') : inset ? 'right-1' : '-right-3',
        enabled ? 'cursor-pointer' : 'cursor-default',
      )}
    >
      <span
        style={SURFACE_FRAME}
        className={cx(
          'grid size-8 place-items-center rounded-full border border-vs-border bg-vs-surface shadow-vs',
          'group-focus-visible:outline-2 group-focus-visible:outline-current',
          !enabled && '*:opacity-30',
        )}
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="size-5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
        >
          <path d={side === 'prev' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
        </svg>
      </span>
    </button>
  );
}
