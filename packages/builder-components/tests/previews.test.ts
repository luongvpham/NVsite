// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { componentManifests } from '../src/manifests';

/**
 * Ảnh xem trước (#137): WebP tĩnh chụp từ lab, commit ở `previews/`. Sinh lại bằng `pnpm lab:previews [--only <Type>]`.
 */
const PREVIEWS_DIR = path.resolve(import.meta.dirname, '../previews');
const MAX_BYTES = 40 * 1024;
const WIDTH = 480;
const MAX_HEIGHT = 360;

const PREVIEWS = componentManifests.flatMap((m) => m.variants.map((v) => v.preview));

/** Cỡ ảnh đọc từ header WebP (VP8, VP8L, VP8X); không phải WebP ⇒ `null`. */
function webpSize(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 30 || buf.toString('latin1', 0, 4) !== 'RIFF' || buf.toString('latin1', 8, 12) !== 'WEBP') return null;
  const chunk = buf.toString('latin1', 12, 16);
  if (chunk === 'VP8 ') return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  if (chunk === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
  }
  if (chunk === 'VP8X') return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
  return null;
}

const listFiles = (dir: string): string[] =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((e) => e.isFile())
        .map((e) => path.relative(dir, path.join(e.parentPath, e.name)).replaceAll('\\', '/'))
    : [];

describe('ảnh xem trước (#137)', () => {
  it.each(PREVIEWS)('%s: có file WebP ≤ 40 KB, rộng 480, cao ≤ 360', (preview) => {
    const file = path.join(PREVIEWS_DIR, preview);
    expect(existsSync(file), `thiếu previews/${preview} — chạy pnpm lab:previews`).toBe(true);
    const buf = readFileSync(file);
    expect(buf.length).toBeLessThanOrEqual(MAX_BYTES);
    const size = webpSize(buf);
    expect(size, 'không phải WebP').not.toBeNull();
    expect(size?.width).toBe(WIDTH);
    expect(size?.height).toBeGreaterThan(0);
    expect(size?.height).toBeLessThanOrEqual(MAX_HEIGHT);
  });

  it('không có file thừa trong previews/', () => {
    expect(listFiles(PREVIEWS_DIR).filter((f) => !PREVIEWS.includes(f))).toEqual([]);
  });
});
