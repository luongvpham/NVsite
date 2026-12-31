/**
 * Vá jsdom để test được component Radix (popover, menu, tooltip…). Chỉ nạp từ file setup của vitest;
 * không export ở `src/index.ts` nên không vào bundle.
 */

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
window.ResizeObserver = ResizeObserverStub;

// Radix gọi khi mở menu/điều hướng bằng phím; jsdom không hiện thực.
Element.prototype.scrollIntoView = () => {};
Element.prototype.hasPointerCapture = () => false;

// floating-ui hỏi `matches(':modal')`… để biết phần tử có ở top layer không. nwsapi (bộ selector của jsdom) không biết
// các pseudo-class này và tự gọi lại chính `matches` ⇒ đệ quy, mỗi lần mở popover mất ~30 giây. jsdom không có top layer
// nên câu trả lời đúng luôn là `false`.
const TOP_LAYER_SELECTORS = new Set([':popover-open', ':modal', ':fullscreen']);
// eslint-disable-next-line @typescript-eslint/unbound-method -- gọi lại bằng .call(this) ngay dưới
const nativeMatches = Element.prototype.matches;
Element.prototype.matches = function matches(this: Element, selector: string) {
  return TOP_LAYER_SELECTORS.has(selector) ? false : nativeMatches.call(this, selector);
};
