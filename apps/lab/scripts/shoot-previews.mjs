// Chụp ảnh xem trước cho mọi kiểu khối (#137) ⇒ packages/builder-components/previews/{variant.preview} (commit vào repo).
//
//   pnpm lab:previews [--only Hero,FeatureGrid]
//
// Mỗi ảnh: fixture `default`, theme `a`, khung 1440 (ngoại lệ ở VIEWPORTS), `editing` tắt, chỉ chụp phần tử gốc của khối ⇒
// thu về rộng 480px, cao quá 360px thì lấy phần trên, WebP hạ chất lượng đến khi ≤ 40 KB (`previews.test.ts` giữ).
// Chụp xong HẾT mới ghi: tên lạ ở --only hoặc một khối lỗi ⇒ thoát mã 1, không ghi file nào.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { LAB_DIR, startLab, waitForAssets } from './lab-browser.mjs';

const COMPONENTS_DIR = path.resolve(LAB_DIR, '../../packages/builder-components');
const PREVIEWS_DIR = path.join(COMPONENTS_DIR, 'previews');

const WIDTH = 480;
const MAX_HEIGHT = 360;
const MAX_BYTES = 40 * 1024;
const START_QUALITY = 90;
const MIN_QUALITY = 30;
const QUALITY_STEP = 6;

/** Bề rộng cửa sổ khi chụp; khối nhiều lề trống hoặc chữ quá nhỏ ở 1440 thì khai riêng theo `Type/Variant` hoặc `Type`. */
const DEFAULT_VIEWPORT = 1440;
const VIEWPORTS = {
  // Khối nhiều chữ: 1024 (vẫn bố cục desktop, container ≥ @3xl) để chữ to hơn khi thu về 480px.
  CtaBand: 1024,
  Faq: 1024,
  FeatureGrid: 1024,
  ImageText: 1024,
  RichText: 1024,
  ServiceHighlight: 1024,
  Stats: 1024,
  Steps: 1024,
  Testimonials: 1024,
  'Gallery/Gallery02': 1024,
};

/**
 * CSS chỉ tiêm lúc chụp, không đụng component. Khối chứa tự nó không vẽ gì (chỉ nền + một đoạn văn của lab) nên ở cỡ nhỏ
 * là một dải màu trống và hai variant giống nhau ⇒ vẽ viền đứt quanh khối con để thấy vùng chứa và bề rộng của nó.
 */
const CAPTURE_CSS = {
  Section: `
    [data-vs-shell] [data-vs-shell] {
      outline: 6px dashed rgb(255 255 255 / 0.9);
      background: rgb(255 255 255 / 0.18) !important;
      padding-block: 96px !important;
      padding-inline: 40px !important;
      zoom: 1.6;
    }`,
};

/** `--only` ⇒ danh sách variant cần chụp; không có ⇒ tất cả. Tên type lạ hoặc danh sách rỗng ⇒ ném lỗi. */
export function selectVariants(manifests, only) {
  const types = manifests.map((m) => m.type);
  let picked = types;
  if (only !== undefined) {
    picked = only
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (picked.length === 0) throw new Error(`--only rỗng (chỉ nhận ${types.join(', ')})`);
    const unknown = picked.filter((t) => !types.includes(t));
    if (unknown.length)
      throw new Error(`--only: tên lạ ${unknown.join(', ')} (chỉ nhận ${types.join(', ')})`);
  }
  return manifests
    .filter((m) => picked.includes(m.type))
    .flatMap((m) => m.variants.map((v) => ({ type: m.type, variant: v.key, preview: v.preview })));
}

/** PNG của khối ⇒ WebP rộng 480, cắt phần trên cao ≤ 360, ≤ 40 KB. */
async function toPreview(png) {
  const resized = await sharp(png).resize({ width: WIDTH }).png().toBuffer();
  const { height } = await sharp(resized).metadata();
  const cut = { left: 0, top: 0, width: WIDTH, height: Math.min(height, MAX_HEIGHT) };
  for (let quality = START_QUALITY; quality >= MIN_QUALITY; quality -= QUALITY_STEP) {
    const buf = await sharp(resized).extract(cut).webp({ quality }).toBuffer();
    if (buf.length <= MAX_BYTES) return { buf, quality, height: cut.height, fullHeight: height };
  }
  throw new Error(`không nén được xuống ≤ ${MAX_BYTES / 1024} KB ở chất lượng ${MIN_QUALITY}`);
}

async function shootOne(browser, base, { type, variant }) {
  const width = VIEWPORTS[`${type}/${variant}`] ?? VIEWPORTS[type] ?? DEFAULT_VIEWPORT;
  // reducedMotion: carousel không tự chạy (`useReducedMotion`) ⇒ ảnh ổn định giữa các lần chụp.
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  try {
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    const hash = `#/c/${type}/${variant}/default`;
    await page.goto(`${base}${hash}?shot=1`);
    await page.waitForSelector(`[data-lab-route="${hash}"]`, { state: 'attached' });
    if (!(await waitForAssets(page))) throw new Error('font Be Vietnam Pro chưa nạp được');
    const broken = await page.evaluate(() =>
      [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src),
    );
    if (broken.length) throw new Error(`ảnh không tải được: ${broken.join(', ')}`);
    if (CAPTURE_CSS[type]) await page.addStyleTag({ content: CAPTURE_CSS[type] });
    const block = page.locator('[data-lab-frame] [data-vs-shell]').first();
    if ((await block.count()) === 0) throw new Error('không thấy khối (fixture default rỗng?)');
    const png = await block.screenshot({ animations: 'disabled' });
    if (errors.length) throw new Error(errors.join(' | '));
    return { ...(await toPreview(png)), viewport: width };
  } finally {
    await page.close();
  }
}

async function main(argv) {
  const { values } = parseArgs({ args: argv, options: { only: { type: 'string' } } });
  const { server, base } = await startLab();
  let browser;
  try {
    // Manifest là TS ⇒ nạp qua Vite, cùng danh sách mà lab và portal dùng.
    const { componentManifests } = await server.ssrLoadModule(path.join(COMPONENTS_DIR, 'src/manifests.ts'));
    const variants = selectVariants(componentManifests, values.only);
    browser = await chromium.launch();
    const shots = [];
    for (const v of variants) {
      try {
        shots.push({ ...v, ...(await shootOne(browser, base, v)) });
      } catch (err) {
        throw new Error(`${v.type}/${v.variant}: ${err.message}`, { cause: err });
      }
    }
    for (const s of shots) {
      const file = path.join(PREVIEWS_DIR, s.preview);
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, s.buf);
      const cut = s.fullHeight > s.height ? `, cắt từ ${s.fullHeight}` : '';
      console.log(
        `${s.preview}: ${WIDTH}x${s.height}${cut}, ${(s.buf.length / 1024).toFixed(1)} KB (q${s.quality}, khung ${s.viewport})`,
      );
    }
    console.log(`${shots.length} ảnh ⇒ ${PREVIEWS_DIR}`);
  } finally {
    await browser?.close();
    await server.close();
  }
}

// Chỉ chạy khi gọi trực tiếp (test import `selectVariants` thì không).
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    await main(process.argv.slice(2));
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
