import { describe, expect, it } from 'vitest';
import { MAX_WIDTH_VALUES, PADDING_Y_VALUES } from '../src/primitives/shell-values';
import { componentManifests } from '../src/manifests';
import { SHELL_GROUP, SHELL_PROP_NAMES, shellProps } from './shell-props';

/**
 * 3 prop khung (#124): cùng tên, cùng kind, cùng tập giá trị ở MỌI khối kể cả Section. `shell-props.ts` là nguồn duy nhất;
 * test này buộc 13 manifest dùng nó và buộc tập giá trị khớp bảng ánh xạ của `BlockShell` (`shell-values.ts`).
 */
const FULL_BY_DEFAULT = new Set(['Hero', 'CtaBand']);

/** Bỏ `default` (chỉ là tài liệu — codegen không đọc; `maxWidth` khác nhau xl/full theo khối). */
const withoutDefault = (def: object): object =>
  Object.fromEntries(Object.entries(def).filter(([key]) => key !== 'default'));

describe('shellProps()', () => {
  it('đúng 3 tên, theo thứ tự', () => {
    expect(SHELL_PROP_NAMES).toEqual(['background', 'paddingY', 'maxWidth']);
    expect(Object.keys(shellProps({ maxWidthDefault: 'xl' }))).toEqual([...SHELL_PROP_NAMES]);
  });

  it('background: color, allowCustom false, KHÔNG default (trống = trong suốt, Q1)', () => {
    const { background } = shellProps({ maxWidthDefault: 'xl' });
    expect(background.kind).toBe('color');
    expect(background.allowCustom).toBe(false);
    expect('default' in background).toBe(false);
  });

  it('paddingY none|sm|md|lg, maxWidth md|lg|xl|full — khớp bảng của BlockShell', () => {
    const { paddingY, maxWidth } = shellProps({ maxWidthDefault: 'xl' });
    expect(paddingY.options.map((o) => o.value)).toEqual(PADDING_Y_VALUES);
    expect(maxWidth.options.map((o) => o.value)).toEqual(MAX_WIDTH_VALUES);
    expect(PADDING_Y_VALUES).toEqual(['none', 'sm', 'md', 'lg']);
    expect(MAX_WIDTH_VALUES).toEqual(['md', 'lg', 'xl', 'full']);
  });

  it(`group "${SHELL_GROUP}", order 1–3, editableInSystemPage false, since 1.0.0`, () => {
    const props = shellProps({ maxWidthDefault: 'full' });
    SHELL_PROP_NAMES.forEach((name, i) => {
      expect(props[name].group).toBe('Khung');
      expect(props[name].order).toBe(i + 1);
      expect(props[name].editableInSystemPage).toBe(false);
      expect(props[name].since).toBe('1.0.0');
    });
  });

  it('maxWidthDefault đi vào default của maxWidth', () => {
    expect(shellProps({ maxWidthDefault: 'full' }).maxWidth.default).toBe('full');
    expect(shellProps({ maxWidthDefault: 'xl' }).maxWidth.default).toBe('xl');
  });
});

describe('13 manifest dùng chung 3 prop khung', () => {
  const reference = shellProps({ maxWidthDefault: 'xl' });

  it('đủ 13 type', () => {
    expect(componentManifests).toHaveLength(13);
  });

  it.each(componentManifests.map((m) => [m.type, m] as const))('%s: 3 prop giống hệt (so sâu, trừ default)', (_type, m) => {
    for (const name of SHELL_PROP_NAMES) {
      const def = (m.props as Record<string, object | undefined>)[name];
      expect(def, `${m.type}.${name}`).toBeDefined();
      expect(withoutDefault(def ?? {}), `${m.type}.${name}`).toEqual(withoutDefault(reference[name]));
    }
  });

  it.each(componentManifests.map((m) => [m.type, m] as const))('%s: maxWidth mặc định đúng khối (Hero/CtaBand full)', (_type, m) => {
    const def = (m.props as Record<string, { default?: unknown }>).maxWidth;
    expect(def?.default).toBe(FULL_BY_DEFAULT.has(m.type) ? 'full' : 'xl');
  });

  const variants = componentManifests.flatMap((m) => m.variants.map((v) => [`${m.type}/${v.key}`, v] as const));

  it.each(variants)('%s: usesProps có prop khung, requiresProps không có', (key, v) => {
    const expected = key === 'Section/Section02' ? ['background', 'paddingY'] : [...SHELL_PROP_NAMES];
    for (const name of expected) expect(v.usesProps, `${key} usesProps`).toContain(name);
    if (key === 'Section/Section02') expect(v.usesProps).not.toContain('maxWidth');
    for (const name of SHELL_PROP_NAMES) expect(v.requiresProps, `${key} requiresProps`).not.toContain(name);
  });
});
