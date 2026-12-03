import { describe, expect, it } from 'vitest';
import { registryMap } from '../generated/registry-map';
import { FIXTURES, fixturesFor } from './fixtures';

/** Fixture là dữ liệu của test + lab (#126, data-needs §3). */
describe('fixtures', () => {
  it('mọi key registryMap có ≥1 fixture, có ca default', () => {
    for (const key of Object.keys(registryMap)) {
      const set = fixturesFor(key);
      expect(set, key).toBeDefined();
      expect(set?.default, key).toBeDefined();
    }
  });

  it('type lạ ⇒ undefined (không rơi vào prototype)', () => {
    expect(fixturesFor('Nope/Nope01')).toBeUndefined();
    expect(fixturesFor('constructor/x')).toBeUndefined();
    expect(fixturesFor('__proto__/x')).toBeUndefined();
  });

  // Thí điểm làm đẹp (A10): Hero + FeatureGrid đủ ca biên — chữ rất dài, chuỗi dài không dấu cách, dấu tiếng Việt chồng,
  // thiếu ảnh; FeatureGrid thêm 0/1/nhiều item.
  const EDGE = ['default', 'longText', 'noSpaces', 'diacritics', 'noImage'];

  it('Hero có đủ ca biên', () => {
    expect(Object.keys(FIXTURES.Hero)).toEqual(expect.arrayContaining(EDGE));
  });

  it('FeatureGrid có đủ ca biên + 0/1/nhiều item', () => {
    expect(Object.keys(FIXTURES.FeatureGrid)).toEqual(expect.arrayContaining([...EDGE, 'empty', 'one', 'many']));
    expect(FIXTURES.FeatureGrid.empty?.items).toEqual([]);
    expect(FIXTURES.FeatureGrid.one?.items).toHaveLength(1);
    expect((FIXTURES.FeatureGrid.many?.items as unknown[]).length).toBeGreaterThanOrEqual(6);
  });

  it('ca diacritics thật sự có dấu chồng (Ở Ặ Ỷ)', () => {
    expect(JSON.stringify(FIXTURES.Hero.diacritics)).toMatch(/[ỞẶỶ]/);
    expect(JSON.stringify(FIXTURES.FeatureGrid.diacritics)).toMatch(/[ỞẶỶ]/);
  });

  it('ca noSpaces có chuỗi ≥ 60 ký tự liền không dấu cách', () => {
    for (const set of [FIXTURES.Hero, FIXTURES.FeatureGrid]) {
      expect(JSON.stringify(set.noSpaces)).toMatch(/[^\s"]{60,}/);
    }
  });
});
