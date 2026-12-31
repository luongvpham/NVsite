import { describe, expect, it } from 'vitest';
import { selectVariants } from './shoot-previews.mjs';

const MANIFESTS = [
  { type: 'Hero', variants: [{ key: 'Hero01', preview: 'hero/hero01.webp' }, { key: 'Hero02', preview: 'hero/hero02.webp' }] },
  { type: 'Faq', variants: [{ key: 'Faq01', preview: 'faq/f01.webp' }] },
];
const keys = (only) => selectVariants(MANIFESTS, only).map((v) => `${v.type}/${v.variant} ${v.preview}`);

describe('selectVariants (--only)', () => {
  it('không có --only ⇒ mọi variant', () => {
    expect(keys(undefined)).toEqual([
      'Hero/Hero01 hero/hero01.webp',
      'Hero/Hero02 hero/hero02.webp',
      'Faq/Faq01 faq/f01.webp',
    ]);
  });

  it('--only chỉ lấy type đó, bỏ khoảng trắng', () => {
    expect(keys(' Faq ')).toEqual(['Faq/Faq01 faq/f01.webp']);
    expect(keys('Hero,Faq')).toHaveLength(3);
  });

  it('tên lạ ⇒ lỗi nêu tên lạ và danh sách hợp lệ, kể cả khi có tên đúng đi kèm', () => {
    expect(() => selectVariants(MANIFESTS, 'Hero,Nope')).toThrow(/Nope.*Hero, Faq/);
  });

  it('--only rỗng ⇒ lỗi, không lặng lẽ chụp 0 hay chụp hết', () => {
    expect(() => selectVariants(MANIFESTS, '')).toThrow(/--only/);
    expect(() => selectVariants(MANIFESTS, ' , ')).toThrow(/--only/);
  });
});
