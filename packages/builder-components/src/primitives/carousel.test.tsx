import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BlockShell } from './block-shell';
import { Carousel, type CarouselProps } from './carousel';

/**
 * jsdom không có layout: giả một dải 10 ô rộng 100px trong khung 350px (cuộn tối đa 650, một màn = 3 ô = 300px).
 * `scrollTo` giả đặt thẳng `scrollLeft` rồi bắn `scroll` như trình duyệt.
 */
let scrollWidth = 1000;
let reduced = false;
const scrollTo = vi.fn();
const VIEW = 350;

beforeEach(() => {
  scrollWidth = 1000;
  reduced = false;
  scrollTo.mockReset();
  vi.useFakeTimers();
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(() => scrollWidth);
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(VIEW);
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
  HTMLElement.prototype.scrollTo = function (this: HTMLElement, opts: ScrollToOptions) {
    scrollTo(opts);
    this.scrollLeft = opts.left ?? 0;
    fireEvent.scroll(this);
  } as typeof HTMLElement.prototype.scrollTo;
  vi.stubGlobal('matchMedia', () => ({
    matches: reduced,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(HTMLElement.prototype, 'scrollTo');
});

const show = (props: Partial<CarouselProps> = {}) =>
  render(
    <Carousel label="Đối tác" {...props}>
      {Array.from({ length: 10 }, (_, i) => (
        <a key={i} href="#x">{`Logo ${String(i + 1)}`}</a>
      ))}
    </Carousel>,
  );
const btn = (name: string) => screen.queryByRole('button', { name });
const left = () => screen.getByRole('region').querySelector('[data-vs-track]')?.scrollLeft;
const tick = (ms: number) => { act(() => void vi.advanceTimersByTime(ms)); };

describe('Carousel sau hydrate', () => {
  it('có nút trước/sau; đầu dải khoá nút trước, cuối dải khoá nút sau; mỗi lần một màn', () => {
    show();
    expect(btn('Xem trước đó')).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(btn('Xem trước đó') as HTMLElement);
    expect(scrollTo).not.toHaveBeenCalled();
    fireEvent.click(btn('Xem tiếp') as HTMLElement);
    expect(left()).toBe(300);
    expect(btn('Xem trước đó')).toHaveAttribute('aria-disabled', 'false');
    fireEvent.click(btn('Xem tiếp') as HTMLElement);
    fireEvent.click(btn('Xem tiếp') as HTMLElement);
    expect(left()).toBe(650);
    expect(btn('Xem tiếp')).toHaveAttribute('aria-disabled', 'true');
  });

  it('không tràn bề ngang ⇒ không nút, không tự chạy (R4)', () => {
    scrollWidth = VIEW;
    show({ autoplay: true, dots: true });
    expect(screen.queryAllByRole('button')).toEqual([]);
    tick(20_000);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('phím ←/→ trượt dải', () => {
    show();
    const link = screen.getByText('Logo 1');
    fireEvent.keyDown(link, { key: 'ArrowRight' });
    expect(left()).toBe(300);
    fireEvent.keyDown(link, { key: 'ArrowLeft' });
    expect(left()).toBe(0);
  });

  it('phím có Ctrl/Alt/Meta để nguyên cho trình duyệt', () => {
    show();
    fireEvent.keyDown(screen.getByText('Logo 1'), { key: 'ArrowRight', altKey: true });
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('chấm: một chấm mỗi màn, bấm thì tới màn đó; mặc định không có chấm', () => {
    const { unmount } = show({ dots: true });
    expect(screen.getAllByRole('button', { name: /^Tới màn/ })).toHaveLength(4);
    expect(btn('Tới màn 1')).toHaveAttribute('aria-current', 'true');
    fireEvent.click(btn('Tới màn 4') as HTMLElement);
    expect(left()).toBe(650);
    expect(btn('Tới màn 4')).toHaveAttribute('aria-current', 'true');
    unmount();
    show();
    expect(screen.queryByRole('button', { name: /^Tới màn/ })).toBeNull();
  });
});

it('mũi tên nhô ra mép ngoài; khối lồng (không có lề bên) thì nằm trong mép để không tràn ngang', () => {
  const strip = (
    <BlockShell>
      <Carousel label="Đối tác">{[<p key="a">Một</p>, <p key="b">Hai</p>]}</Carousel>
    </BlockShell>
  );
  const { rerender } = render(strip);
  expect(btn('Xem tiếp')).toHaveClass('-right-3');
  rerender(<BlockShell>{strip}</BlockShell>);
  expect(btn('Xem tiếp')).toHaveClass('right-1');
});

it('ô có khe: một màn = số ô trọn vẹn, tính cả khe', () => {
  // Khung 350 = 2 ô 169 + khe 12 ⇒ bước 181, một màn 362.
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(169);
  vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (this: HTMLElement) {
    return Array.from(this.parentElement?.children ?? []).indexOf(this) * 181;
  });
  show({ slide: 'half' });
  fireEvent.click(btn('Xem tiếp') as HTMLElement);
  expect(left()).toBe(362);
});

describe('Carousel tự chạy', () => {
  it('mặc định tắt', () => {
    show();
    tick(20_000);
    expect(scrollTo).not.toHaveBeenCalled();
    expect(btn('Tạm dừng')).toBeNull();
  });

  it('4 giây một màn, tới cuối thì quay về đầu', () => {
    show({ autoplay: true });
    tick(4000);
    expect(left()).toBe(300);
    tick(8000);
    expect(left()).toBe(650);
    tick(4000);
    expect(left()).toBe(0);
  });

  it('nút tạm dừng / chạy tiếp', () => {
    show({ autoplay: true });
    fireEvent.click(btn('Tạm dừng') as HTMLElement);
    tick(12_000);
    expect(left()).toBe(0);
    fireEvent.click(btn('Chạy tiếp') as HTMLElement);
    tick(4000);
    expect(left()).toBe(300);
  });

  it('dừng khi di chuột vào, chạy lại khi rời', () => {
    show({ autoplay: true });
    const region = screen.getByRole('region');
    fireEvent.pointerEnter(region);
    tick(12_000);
    expect(left()).toBe(0);
    fireEvent.pointerLeave(region);
    tick(4000);
    expect(left()).toBe(300);
  });

  it('dừng khi focus bằng bàn phím ở trong dải, chạy lại khi focus rời đi', () => {
    show({ autoplay: true });
    const link = screen.getByText('Logo 1');
    act(() => { link.focus(); });
    tick(12_000);
    expect(left()).toBe(0);
    act(() => { link.blur(); });
    tick(4000);
    expect(left()).toBe(300);
  });

  it('dừng khi tab ẩn', () => {
    show({ autoplay: true });
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    act(() => void document.dispatchEvent(new Event('visibilitychange')));
    tick(12_000);
    expect(left()).toBe(0);
    hidden.mockReturnValue(false);
    act(() => void document.dispatchEvent(new Event('visibilitychange')));
    tick(4000);
    expect(left()).toBe(300);
  });

  it('giảm chuyển động ⇒ không tự chạy, không nút tạm dừng, bấm nút thì nhảy ngay', () => {
    reduced = true;
    show({ autoplay: true });
    tick(12_000);
    expect(scrollTo).not.toHaveBeenCalled();
    expect(btn('Tạm dừng')).toBeNull();
    fireEvent.click(btn('Xem tiếp') as HTMLElement);
    expect(scrollTo).toHaveBeenCalledWith({ left: 300, behavior: 'instant' });
  });
});
