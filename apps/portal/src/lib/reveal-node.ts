const nodeElement = (nodeId: string): HTMLElement | null =>
  document.querySelector(`[data-testid="editor-canvas"] [data-node-id="${CSS.escape(nodeId)}"]`);

/** Cuộn canvas tới một khối. Chờ một khung hình để React vẽ xong khối vừa thêm. */
export function revealNode(nodeId: string): void {
  requestAnimationFrame(() => {
    nodeElement(nodeId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

/** Đưa focus về khung của khối (không cuộn trang). */
export function focusNode(nodeId: string): void {
  nodeElement(nodeId)?.focus({ preventScroll: true });
}
