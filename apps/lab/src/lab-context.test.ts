import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FIXTURE_BINDING_DATA, FIXTURES } from '@vsite/builder-components/src/fixtures';
import { labBindingData, labResolveImage, labResolveUrl } from './lab-context';

const ROOT = path.resolve(import.meta.dirname, '..');
const presets = Object.keys(
  (
    JSON.parse(readFileSync(path.resolve(ROOT, '../../config/image-presets.json'), 'utf8')) as {
      presets: object;
    }
  ).presets,
);

describe('RenderContext của lab', () => {
  it.each(presets)(
    'preset %s ⇒ ảnh mẫu có thật trong public/samples (bản tối và sáng)',
    (preset) => {
      for (const id of ['img-1', 'sample-light']) {
        const url = labResolveImage(id, preset);
        expect(url).toMatch(/^\/samples\/[\w-]+\.svg$/);
        expect(existsSync(path.join(ROOT, 'public', url)), url).toBe(true);
      }
    },
  );

  it('imageId chứa "light" ⇒ bản sáng (đo tương phản chữ trắng, R8)', () => {
    expect(labResolveImage('sample-light', '1600x900,cover')).toBe('/samples/16x9-light.svg');
    expect(labResolveImage('sample-hero', '1600x900,cover')).toBe('/samples/16x9.svg');
  });

  it('preset lạ ⇒ 4x3, không ném lỗi', () => {
    expect(labResolveImage('x', 'khong-hop-le')).toBe('/samples/4x3.svg');
  });

  it('dữ liệu bind như thật (#121): site chỉ dịch vụ Active; editor thêm Draft (nhãn "Nháp")', () => {
    const site = labBindingData(false).services;
    const editor = labBindingData(true).services;
    expect(site.length).toBeGreaterThan(0);
    expect(site.every((s) => s.status === 'Active')).toBe(true);
    expect(editor.some((s) => s.status === 'Draft')).toBe(true);
    expect(editor.filter((s) => s.status !== 'Hidden')).toEqual(editor);
  });

  it('resolveUrl luôn "#" (lab không điều hướng)', () => {
    expect(labResolveUrl({ kind: 'external', url: 'https://vsite.vn' })).toBe('#');
  });
});

describe('ảnh mẫu thật (WEBSITE-011 T7, #132)', () => {
  const ids = JSON.parse(readFileSync(path.resolve(ROOT, 'src/sample-images.json'), 'utf8')) as string[];

  it('id có trong sample-images.json ⇒ /samples/{id}.webp, bất kể preset', () => {
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      expect(labResolveImage(id, '1600x900,cover')).toBe(`/samples/${id}.webp`);
      expect(existsSync(path.join(ROOT, 'public', 'samples', `${id}.webp`)), id).toBe(true);
    }
  });

  it('fixture chỉ dùng ảnh có thật; ảnh giữ chỗ chỉ còn `sample-light` của Hero (đo tương phản, R8)', () => {
    const used = new Set<string>();
    JSON.stringify(FIXTURES, (key, value: unknown) => {
      if (key === 'imageId') used.add(String(value));
      return value;
    });
    for (const { image } of [...FIXTURE_BINDING_DATA.services, ...FIXTURE_BINDING_DATA.groups])
      image?.derivatives.forEach((d) => used.add(d.id));
    expect(used.size).toBeGreaterThan(20);
    expect([...used].filter((id) => !ids.includes(id))).toEqual(['sample-light']);
  });

  it('id không có trong danh sách ⇒ SVG theo tỉ lệ (R6)', () => {
    expect(labResolveImage('spa/khong-co', '1600x900,cover')).toBe('/samples/16x9.svg');
    expect(labResolveImage('spa/khong-co-light', '1600x900,cover')).toBe('/samples/16x9-light.svg');
  });

  it('mọi file public/samples/**/*.webp ≤ 250 KB', () => {
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.webp') ? [path.join(dir, e.name)] : [],
      );
    const files = walk(path.join(ROOT, 'public', 'samples'));
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) expect(statSync(f).size, f).toBeLessThanOrEqual(250 * 1024);
  });
});
