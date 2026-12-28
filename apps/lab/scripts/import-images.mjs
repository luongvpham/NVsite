// Nhập ảnh mẫu theo bộ ngành (WEBSITE-011 T7, #132): PNG gốc ngoài repo ⇒ WebP cỡ-lab ở public/samples/{bộ}/{vị-trí}.webp.
//
//   pnpm lab:import-images <thư-mục-gốc> [--kit spa] [--quality 82] [--out dir] [--manifest file] [--library file]
//
// <thư-mục-gốc>/{bộ}/{vị-trí}.png. Mỗi ảnh được CẮT giữa (cover) về đúng tỉ lệ đích trong image-library.json, rồi mới thu
// nhỏ về cạnh dài ≤ 1600 (16:9, 21:9) / ≤ 1000 (còn lại), không phóng to. Chất lượng hạ dần cho đến khi file ≤ 250 KB.
// R6: có tên file không nằm trong image-library.json ⇒ báo, KHÔNG chép gì (cả lần chạy dừng trước khi ghi), thoát mã 1.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

sharp.cache(false); // Windows: không giữ handle file, để xoá thư mục tạm được
const HERE = path.dirname(fileURLToPath(import.meta.url));
const LAB = path.resolve(HERE, '..');
const DEFAULTS = {
  library: path.resolve(LAB, '../../Docs/tasks/WEBSITE-011/image-library.json'),
  out: path.join(LAB, 'public/samples'),
  manifest: path.join(LAB, 'src/sample-images.json'),
};

const MAX_BYTES = 250 * 1024;
const MIN_QUALITY = 40;
const QUALITY_STEP = 6;
const DEVIATION = 0.03;
const SEVERE = 0.2;
const WIDE = new Set(['16:9', '21:9']);

const parseRatio = (r) => {
  const [a, b] = r.split(':').map(Number);
  return a / b;
};
const pct = (x) => `${(x * 100).toFixed(1)}%`;
const fmtBytes = (n) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(2)} MB` : `${(n / 1024).toFixed(1)} KB`);

/** Cắt giữa về tỉ lệ đích rồi thu nhỏ; trả buffer WebP + chất lượng đã dùng. */
async function convert(file, ratioText, quality) {
  const target = parseRatio(ratioText);
  const { width: sw, height: sh } = await sharp(file).metadata();
  let cw = sw;
  let ch = sh;
  if (sw / sh > target) cw = Math.round(sh * target);
  else ch = Math.round(sw / target);
  const left = Math.floor((sw - cw) / 2);
  const top = Math.floor((sh - ch) / 2);
  const cap = WIDE.has(ratioText) ? 1600 : 1000;
  const scale = Math.min(1, cap / Math.max(cw, ch));
  const w = Math.max(1, Math.round(cw * scale));
  const h = Math.max(1, Math.round(ch * scale));
  for (let q = quality; ; q -= QUALITY_STEP) {
    const q2 = Math.max(q, MIN_QUALITY);
    const buf = await sharp(file)
      .extract({ left, top, width: cw, height: ch })
      .resize(w, h)
      .webp({ quality: q2 })
      .toBuffer();
    if (buf.length <= MAX_BYTES || q2 === MIN_QUALITY) return { buf, quality: q2, width: w, height: h, srcW: sw, srcH: sh };
  }
}

function listWebp(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? listWebp(p).map((x) => `${e.name}/${x}`) : e.name.endsWith('.webp') ? [e.name] : [];
  });
}

export async function importImages(opts) {
  const {
    input,
    kit = 'spa',
    quality = 82,
    library = DEFAULTS.library,
    out = DEFAULTS.out,
    manifest = DEFAULTS.manifest,
    log = console.log,
  } = opts;
  const entries = JSON.parse(readFileSync(library, 'utf8')).filter((e) => e.kit === kit);
  const bySlot = new Map(entries.map((e) => [e.slot, e]));
  const dir = path.join(input, kit);
  if (!existsSync(dir)) {
    log(`Không thấy thư mục bộ "${kit}": ${dir}`);
    return { exitCode: 1, unknown: [], missingP1: [], deviations: [], severe: [], totalBytes: 0 };
  }
  const slots = readdirSync(dir)
    .filter((f) => f.toLowerCase().endsWith('.png'))
    .map((f) => f.slice(0, -4))
    .sort();
  const unknown = slots.filter((s) => !bySlot.has(s));
  if (unknown.length > 0) {
    log(`Tên file không có trong image-library.json (bộ ${kit}) — KHÔNG chép gì, thoát mã 1:`);
    for (const s of unknown) log(`  ${s}.png`);
    return { exitCode: 1, unknown, missingP1: [], deviations: [], severe: [], totalBytes: 0 };
  }

  const deviations = [];
  const qualities = [];
  let converted = 0;
  for (const slot of slots) {
    const e = bySlot.get(slot);
    const r = await convert(path.join(dir, `${slot}.png`), e.ratio, quality);
    const dest = path.join(out, e.labFile);
    mkdirSync(path.dirname(dest), { recursive: true });
    writeFileSync(dest, r.buf);
    qualities.push(r.quality);
    converted++;
    const dev = Math.abs(r.srcW / r.srcH / parseRatio(e.ratio) - 1);
    if (dev > DEVIATION) {
      deviations.push({ slot, from: `${(r.srcW / r.srcH).toFixed(3)}`, ratio: e.ratio, deviation: dev, srcW: r.srcW, srcH: r.srcH });
    }
  }
  const severe = deviations.filter((d) => d.deviation > SEVERE);

  const present = new Set(listWebp(out));
  const ids = [...present].map((f) => f.slice(0, -5)).sort();
  mkdirSync(path.dirname(manifest), { recursive: true });
  writeFileSync(manifest, `${JSON.stringify(ids, null, 2)}\n`);

  const missingP1 = entries.filter((e) => e.priority === 'P1' && !present.has(e.labFile)).map((e) => e.slot);
  const totalBytes = [...present].reduce((sum, f) => sum + readFileSync(path.join(out, f)).length, 0);

  log(`Đã nhập ${converted} ảnh bộ "${kit}" ⇒ ${out}`);
  if (deviations.length > 0) {
    log(`Ảnh gốc lệch tỉ lệ > ${DEVIATION * 100}% so với tỉ lệ đích (đã cắt giữa):`);
    for (const d of deviations) {
      log(`  ${d.slot}: gốc ${d.srcW}x${d.srcH} (${d.from}) → đích ${d.ratio}, lệch ${pct(d.deviation)}`);
    }
  }
  if (severe.length > 0) {
    log(`CẢNH BÁO: ${severe.length} ảnh lệch tỉ lệ > ${SEVERE * 100}% — cắt giữa có thể mất chủ thể, hãy xem tay:`);
    for (const d of severe) log(`  ${d.slot} (${d.ratio}, lệch ${pct(d.deviation)})`);
  }
  log(`P1 còn thiếu: ${missingP1.length}${missingP1.length ? ` — ${missingP1.join(', ')}` : ''}`);
  log(`Chất lượng WebP: ${Math.min(...qualities, quality)}–${Math.max(...qualities, 0)} (khởi điểm ${quality}, hạ đến khi ≤ 250 KB/file)`);
  log(`Tổng dung lượng WebP trong ${out}: ${fmtBytes(totalBytes)} (${present.size} file)`);
  return { exitCode: 0, unknown, missingP1, deviations, severe, totalBytes };
}

function parseArgs(argv) {
  const opts = {};
  const flags = { '--kit': 'kit', '--quality': 'quality', '--out': 'out', '--manifest': 'manifest', '--library': 'library' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (flags[a]) {
      const v = argv[++i];
      if (v === undefined) throw new Error(`Thiếu giá trị cho ${a}`);
      opts[flags[a]] = a === '--quality' ? Number(v) : v;
    } else if (a.startsWith('--')) {
      throw new Error(`Tuỳ chọn lạ: ${a}`);
    } else if (opts.input === undefined) {
      opts.input = a;
    } else {
      throw new Error(`Thừa đối số: ${a}`);
    }
  }
  if (!opts.input) throw new Error('Cách dùng: import-images <thư-mục-gốc> [--kit spa] [--quality 82] [--out dir] [--manifest file] [--library file]');
  return opts;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { exitCode } = await importImages(parseArgs(process.argv.slice(2)));
    process.exit(exitCode);
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  }
}
