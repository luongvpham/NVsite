/**
 * Định dạng giá dịch vụ (data-needs #8): số nguyên VND. Thuần, không phụ thuộc Intl/locale của máy
 * (SSR ↔ CSR phải ra cùng chuỗi): dấu chấm phân cách hàng nghìn.
 */
export function formatVnd(amount: number): string {
  return `${String(Math.trunc(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}đ`;
}

/** `null` khi không có giá nào. `priceNote` không đưa vào đây (component hiển thị riêng). */
export function formatServicePrice(priceFrom: number | null, priceTo: number | null): string | null {
  if (priceFrom === null && priceTo === null) return null;
  if (priceFrom !== null && priceTo !== null) {
    return priceFrom === priceTo ? formatVnd(priceFrom) : `${formatVnd(priceFrom)} – ${formatVnd(priceTo)}`;
  }
  if (priceFrom !== null) return `Từ ${formatVnd(priceFrom)}`;
  return `Đến ${formatVnd(priceTo as number)}`;
}
