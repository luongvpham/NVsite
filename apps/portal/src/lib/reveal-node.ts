const nodeElement = (nodeId: string): HTMLElement | null =>
  document.querySelector(`[data-testid="editor-canvas"] [data-node-id="${CSS.escape(nodeId)}"]`);

/** Cuộn canvas tới một khối. Chờ một khung hình để React vẽ xong khối vừa thêm. */
export function revealNode(nodeId: string): void {
  requestAnimationFrame(() => {
    nodeElement(nodeId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

/** Cuộn tới một mục trong khối (`data-vs-item`), kể cả khi nó khuất trong dải trượt ngang, và nháy viền để thấy ngay mục nào vừa thêm. */
export function revealItem(nodeId: string, item: string): void {
  requestAnimationFrame(() => {
    const el = nodeElement(nodeId)?.querySelector(`[data-vs-item="${CSS.escape(item)}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    // `outlineOffset` âm: dải trượt cắt phần thò ra ngoài ô. jsdom không có `animate`.
    if (el && 'animate' in el) {
      const outline = (color: string) => ({ outline: `3px solid ${color}`, outlineOffset: '-3px' });
      el.animate([outline('var(--color-primary)'), outline('var(--color-primary)'), outline('transparent')], 1800);
    }
  });
}

/** Đưa focus về khung của khối (không cuộn trang). */
export function focusNode(nodeId: string): void {
  nodeElement(nodeId)?.focus({ preventScroll: true });
}
