import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { importImages } from './import-images.mjs';

const SCRIPT = path.join(import.meta.dirname, 'import-images.mjs');

let tmp;
let input;
let out;
let manifest;
let library;

const LIB = [
  { kit: 'spa', slot: 'hero-01', ratio: '16:9', priority: 'P1', labFile: 'spa/hero-01.webp' },
  { kit: 'spa', slot: 'cta-01', ratio: '21:9', priority: 'P1', labFile: 'spa/cta-01.webp' },
  { kit: 'spa', slot: 'gallery-01', ratio: '1:1', priority: 'P2', labFile: 'spa/gallery-01.webp' },
  { kit: 'spa', slot: 'person-01', ratio: '4:5', priority: 'P1', labFile: 'spa/person-01.webp' },
  { kit: 'spa', slot: 'item-01', ratio: '4:3', priority: 'P2', labFile: 'spa/item-01.webp' },
  { kit: 'other', slot: 'x', ratio: '1:1', priority: 'P1', labFile: 'other/x.webp' },
];

async function png(name, w, h) {
  const file = path.join(input, 'spa', `${name}.png`);
  mkdirSync(path.dirname(file), { recursive: true });
  await sharp({ create: { width: w, height: h, channels: 3, background: { r: 200, g: 120, b: 60 } } })
    .png()
    .toFile(file);
}

const run = (extra = {}) => importImages({ input, out, manifest, library, kit: 'spa', log: () => {}, ...extra });

beforeEach(() => {
  tmp = mkdtempSync(path.join(tmpdir(), 'vsite-import-'));
  input = path.join(tmp, 'in');
  out = path.join(tmp, 'out');
  manifest = path.join(tmp, 'sample-images.json');
  library = path.join(tmp, 'image-library.json');
  writeFileSync(library, JSON.stringify(LIB));
});
afterEach(() => rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));

describe('import-images', () => {
  it('tên đúng ⇒ WebP ở {out}/{bộ}/{vị-trí}.webp, CẮT đúng tỉ lệ đích rồi mới resize, cạnh dài ≤ 1600 / 1000', async () => {
    await png('hero-01', 2400, 1350); // 16:9 → ≤1600
    await png('cta-01', 2400, 1350); // 16:9 nguồn, đích 21:9 ⇒ cắt
    await png('gallery-01', 1500, 1500); // ≤1000
    await png('person-01', 1500, 2000); // 3:4 → 4:5
    const res = await run();
    expect(res.exitCode).toBe(0);
    const dims = async (n) => {
      const m = await sharp(path.join(out, 'spa', `${n}.webp`)).metadata();
      expect(m.format).toBe('webp');
      return [m.width, m.height];
    };
    expect(await dims('hero-01')).toEqual([1600, 900]);
    const [cw, ch] = await dims('cta-01');
    expect(cw).toBe(1600);
    expect(Math.abs(ch - 1600 / (21 / 9))).toBeLessThanOrEqual(1);
    expect(await dims('gallery-01')).toEqual([1000, 1000]);
    const [pw, ph] = await dims('person-01');
    expect(ph).toBe(1000);
    expect(Math.abs(pw - 800)).toBeLessThanOrEqual(1);
  });

  it('không phóng to ảnh nhỏ hơn giới hạn, vẫn cắt đúng tỉ lệ', async () => {
    await png('item-01', 400, 400); // 1:1 → 4:3
    await run();
    const m = await sharp(path.join(out, 'spa', 'item-01.webp')).metadata();
    expect(m.width).toBe(400);
    expect(Math.abs(m.height - 300)).toBeLessThanOrEqual(1);
  });

  it('tên không có trong image-library.json ⇒ báo, KHÔNG chép gì (cả lần chạy), mã 1 (R6)', async () => {
    await png('hero-01', 800, 450);
    await png('la-hoac-sai-ten', 800, 450);
    const lines = [];
    const res = await run({ log: (l) => lines.push(l) });
    expect(res.exitCode).toBe(1);
    expect(res.unknown).toEqual(['la-hoac-sai-ten']);
    expect(lines.join('\n')).toContain('la-hoac-sai-ten');
    expect(existsSync(out)).toBe(false);
    expect(existsSync(manifest)).toBe(false);
  });

  it('CLI: tên lạ ⇒ thoát mã 1; tên đúng ⇒ mã 0', async () => {
    await png('hero-01', 800, 450);
    const args = [SCRIPT, input, '--out', out, '--manifest', manifest, '--library', library];
    expect(spawnSync(process.execPath, args).status).toBe(0);
    await png('sai', 100, 100);
    expect(spawnSync(process.execPath, args).status).toBe(1);
  });

  it('in danh sách P1 còn thiếu + tổng dung lượng', async () => {
    await png('hero-01', 800, 450);
    await png('gallery-01', 500, 500);
    const lines = [];
    const res = await run({ log: (l) => lines.push(l) });
    expect(res.missingP1).toEqual(['cta-01', 'person-01']); // item-01 là P2
    expect(res.totalBytes).toBeGreaterThan(0);
    const text = lines.join('\n');
    expect(text).toMatch(/P1 còn thiếu[^\n]*2/);
    expect(text).toContain('cta-01');
    expect(text).toContain('person-01');
    expect(text).not.toContain('item-01');
    expect(text).toMatch(/Tổng dung lượng[^\n]*(KB|MB|B)/);
  });

  it('ghi sample-images.json: id đã sắp xếp', async () => {
    await png('person-01', 600, 750);
    await png('gallery-01', 500, 500);
    await png('hero-01', 800, 450);
    await run();
    expect(JSON.parse(readFileSync(manifest, 'utf8'))).toEqual(['spa/gallery-01', 'spa/hero-01', 'spa/person-01']);
  });

  it('ảnh lệch tỉ lệ > 3% được liệt kê, > 20% có cảnh báo riêng', async () => {
    await png('hero-01', 1600, 900); // đúng
    await png('item-01', 1000, 760); // 4:3 đích, nguồn 1.316 ⇒ lệch ~1.3%: không liệt kê
    await png('gallery-01', 1000, 930); // lệch ~7.5%: liệt kê, không cảnh báo
    await png('cta-01', 1600, 900); // 16:9 vs 21:9 ⇒ ~24%: cảnh báo
    const lines = [];
    const res = await run({ log: (l) => lines.push(l) });
    expect(res.deviations.map((d) => d.slot).sort()).toEqual(['cta-01', 'gallery-01']);
    expect(res.severe.map((d) => d.slot)).toEqual(['cta-01']);
    const text = lines.join('\n');
    expect(text).toMatch(/lệch tỉ lệ > 3%/);
    expect(text).toMatch(/CẢNH BÁO[^\n]*20%/);
    expect(text).toMatch(/cta-01[^\n]*1600x900[^\n]*21:9[^\n]*%/);
  });

  it('mỗi file ≤ 250 KB: hạ chất lượng đến khi vừa', async () => {
    const w = 1600;
    const h = 900;
    const raw = Buffer.alloc(w * h * 3);
    let s = 12345;
    for (let i = 0; i < raw.length; i++) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      raw[i] = (i % 1600) / 8 + ((s >> 16) % 40);
    }
    mkdirSync(path.join(input, 'spa'), { recursive: true });
    await sharp(raw, { raw: { width: w, height: h, channels: 3 } })
      .png()
      .toFile(path.join(input, 'spa', 'hero-01.png'));
    const res = await run();
    expect(res.exitCode).toBe(0);
    const sizes = readdirSync(path.join(out, 'spa')).map((f) => readFileSync(path.join(out, 'spa', f)).length);
    expect(Math.max(...sizes)).toBeLessThanOrEqual(250 * 1024);
  });
});
