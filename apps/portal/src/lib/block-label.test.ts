import { componentManifests } from '@vsite/builder-components';
import { describe, expect, it } from 'vitest';
import { friendlyDescription } from './block-label';

describe('friendlyDescription', () => {
  it('cùng khối ⇒ tên kiểu, khối khác ⇒ tên khối', () => {
    expect(friendlyDescription('Hero', 'Chọn Hero01 hoặc RichText01.')).toBe('Chọn “Ảnh nền toàn khối” hoặc “Đoạn văn bản”.');
  });

  it('không mô tả nào trong manifest còn để lộ mã kiểu', () => {
    for (const { type, variants } of componentManifests) {
      for (const { key, description } of variants) {
        expect(friendlyDescription(type, description), key).not.toMatch(/[A-Z][A-Za-z]+\d\d/);
      }
    }
  });
});
