import { describe, expect, it } from 'vitest';
import { formatServicePrice, formatVnd } from './service-price';

describe('service-price', () => {
  it('phân cách hàng nghìn bằng dấu chấm', () => {
    expect(formatVnd(0)).toBe('0đ');
    expect(formatVnd(999)).toBe('999đ');
    expect(formatVnd(1500000)).toBe('1.500.000đ');
  });

  it('các dạng giá', () => {
    expect(formatServicePrice(null, null)).toBeNull();
    expect(formatServicePrice(200000, 200000)).toBe('200.000đ');
    expect(formatServicePrice(200000, 500000)).toBe('200.000đ – 500.000đ');
    expect(formatServicePrice(200000, null)).toBe('Từ 200.000đ');
    expect(formatServicePrice(null, 500000)).toBe('Đến 500.000đ');
    expect(formatServicePrice(0, null)).toBe('Từ 0đ');
  });
});
