import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildPrompt, parseAnswer, updateIndex } from './index-images.mjs';

let root;
const log = () => {};
const read = (p) => readFileSync(path.join(root, p), 'utf8');
const image = (rel, background = '#336699') =>
  sharp({ create: { width: 40, height: 20, channels: 3, background } }).png().toFile(path.join(root, rel));
const index = (rel) => `# Index\n\nChú giải\n\n## Các nhóm\n\n- cũ\n\n## Nhóm A\n\n_phẳng_\n\n- \`${rel}\` — mô tả tay\n`;

beforeEach(async () => {
  root = mkdtempSync(path.join(tmpdir(), 'index-images-'));
  for (const kind of ['icon', 'background-repeat', 'background-full']) {
    mkdirSync(path.join(root, kind));
    await image(`${kind}/1.png`);
    writeFileSync(path.join(root, kind, 'INDEX.md'), index(`${kind}/1.png`));
  }
  writeFileSync(path.join(root, 'INDEX.md'), '| Icon | [`icon/INDEX.md`](icon/INDEX.md) | 9 |\n');
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('updateIndex', () => {
  it('điền số đo, giữ mô tả tay, chạy lần hai không đổi gì', async () => {
    expect((await updateIndex({ root, log })).ok).toBe(true);
    const first = read('icon/INDEX.md');
    expect(first).toContain('- `icon/1.png` — mô tả tay · 40×20px (2:1) · 1KB · nền đặc · màu #336699');
    expect(read('INDEX.md')).toContain('| 1 |');
    expect((await updateIndex({ root, log, check: true })).ok).toBe(true);
    await updateIndex({ root, log });
    expect(read('icon/INDEX.md')).toBe(first);
  });

  it('số dòng ghi ở danh sách nhóm trỏ đúng tiêu đề và ảnh cuối của nhóm', async () => {
    await image('icon/2.png');
    await updateIndex({ root, log, describe: async () => [{ desc: 'hình hai', group: 'Nhóm B', style: 'nét', seam: false }] });
    const lines = read('icon/INDEX.md').split('\n');
    const [, from, to] = /\*\*Nhóm B\*\* \(1, dòng (\d+)–(\d+)\)/.exec(lines.join('\n'));
    expect(lines[from - 1]).toBe('## Nhóm B');
    expect(lines[to - 1]).toContain('icon/2.png');
  });

  it('chỉ hỏi model về ảnh mới, xếp vào nhóm có sẵn', async () => {
    await image('icon/2.png');
    const asked = [];
    const r = await updateIndex({ root, log, describe: async ({ rels }) => { asked.push(...rels); return [{ desc: 'hình hai', group: 1, style: '', seam: false }]; } });
    expect(asked).toEqual(['icon/2.png']);
    expect(r).toMatchObject({ ok: true, added: ['icon/2.png'] });
    expect(read('icon/INDEX.md')).toMatch(/icon\/2\.png` — hình hai · .* · bộ: Nhóm A/);
  });

  it('model lỗi thì báo, không thêm dòng, phần khác vẫn cập nhật', async () => {
    await image('icon/2.png');
    const r = await updateIndex({ root, log, describe: async () => { throw new Error('hết hạn mức'); } });
    expect(r.ok).toBe(false);
    expect(read('icon/INDEX.md')).not.toContain('icon/2.png');
    expect(read('background-full/INDEX.md')).toContain('40×20px');
  });

  it('file đã xoá thì bỏ dòng; --check chỉ báo, không ghi', async () => {
    rmSync(path.join(root, 'icon/1.png'));
    await image('icon/2.png');
    const before = read('icon/INDEX.md');
    expect((await updateIndex({ root, log, check: true })).ok).toBe(false);
    expect(read('icon/INDEX.md')).toBe(before);
    const r = await updateIndex({ root, log, describe: async () => [{ desc: 'x', group: 'Nhóm A', style: '', seam: false }] });
    expect(r.removed).toEqual(['icon/1.png']);
    expect(read('icon/INDEX.md')).not.toContain('icon/1.png');
  });

  it('file hỏng không được gửi cho model', async () => {
    writeFileSync(path.join(root, 'icon/2.png'), 'không phải ảnh');
    const r = await updateIndex({ root, log, describe: async () => { throw new Error('không được gọi'); } });
    expect(r).toMatchObject({ ok: false, added: [] });
  });
});

describe('parseAnswer', () => {
  it('bỏ rào ```json, xếp theo n, làm sạch ký tự phá định dạng', () => {
    const t = '```json\n[{"n":2,"desc":"b","group":"G"},{"n":1,"desc":"a · `x`\\nc.","group":"G","seam":true}]\n```';
    expect(parseAnswer(t, 2)).toEqual([{ desc: 'a, x c', group: 'G', style: '', seam: true }, { desc: 'b', group: 'G', style: '', seam: false }]);
  });
  it('nhóm theo số phải nằm trong danh sách', () => {
    const t = '[{"n":1,"desc":"a","group":3}]';
    expect(parseAnswer(t, 1, 3)[0].group).toBe(3);
    expect(() => parseAnswer(t, 1, 2)).toThrow('ảnh 1');
  });
  it('thiếu ảnh thì ném lỗi', () => expect(() => parseAnswer('[{"n":1,"desc":"a","group":"G"}]', 2)).toThrow('ảnh 2'));
  it('prompt có nhóm sẵn có', () => expect(buildPrompt('icon', [{ title: 'Nhóm A', style: 'phẳng', items: [] }], ['x'])).toContain('1. Nhóm A — phẳng'));
});
