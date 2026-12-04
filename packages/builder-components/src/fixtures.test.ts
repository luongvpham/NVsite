import { describe, expect, it } from 'vitest';
import { registryMap } from '../generated/registry-map';
import { FIXTURE_BINDING_DATA, FIXTURES, fixturesFor } from './fixtures';
import { componentManifests } from './manifests';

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

/**
 * Lab là nơi người review "khối đã đủ thành phần, đủ đẹp chưa" (#126) ⇒ ca `default` phải lấp MỌI thành phần mà từng variant
 * dùng (`usesProps`, trừ 3 prop khung), và mọi trường của item trong list phải có ở ít nhất một item. Thiếu ⇒ variant hiện ra
 * thiếu phần, người review tưởng component thiếu.
 */
describe('ca default lấp đủ thành phần của mọi variant', () => {
  const SHELL = new Set(['background', 'paddingY', 'maxWidth']);
  const filled = (v: unknown) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0);
  const cases = componentManifests.flatMap((m) =>
    m.variants.map((v) => [`${m.type}/${v.key}`, m, v.usesProps.filter((p) => !SHELL.has(p))] as const),
  );

  it.each(cases)('%s', (_key, manifest, uses) => {
    const def = FIXTURES[manifest.type as keyof typeof FIXTURES].default;
    const missing = uses.filter((p) => !filled(def[p]));
    expect(missing, 'prop thiếu ở ca default').toEqual([]);
    for (const p of uses) {
      const decl = manifest.props[p] as { kind: string; itemProps?: Record<string, unknown> };
      if (decl.kind !== 'list' || !decl.itemProps) continue;
      const items = def[p] as Record<string, unknown>[];
      const lacking = Object.keys(decl.itemProps).filter((f) => !items.some((it) => filled(it[f])));
      expect(lacking, `${p}[]: trường không item nào có`).toEqual([]);
    }
  });

  it('dữ liệu bind mẫu đủ để lưới dịch vụ trông như thật (≥ 4 dịch vụ Active, có ảnh, có nhóm)', () => {
    const active = FIXTURE_BINDING_DATA.services.filter((s) => s.status === 'Active');
    expect(active.length).toBeGreaterThanOrEqual(4);
    expect(active.filter((s) => s.image).length).toBeGreaterThanOrEqual(3);
    expect(FIXTURE_BINDING_DATA.groups.length).toBeGreaterThanOrEqual(2);
  });
});
