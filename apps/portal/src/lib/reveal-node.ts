/** Cuộn canvas tới một khối. Chờ một khung hình để React vẽ xong khối vừa thêm. */
export function revealNode(nodeId: string): void {
  requestAnimationFrame(() => {
    document
      .querySelector(`[data-testid="editor-canvas"] [data-node-id="${CSS.escape(nodeId)}"]`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}
