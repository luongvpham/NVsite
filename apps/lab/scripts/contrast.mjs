// Đo tương phản chữ SÁNG trên ảnh nền (R8, WEBSITE-010 T6): với mỗi route, ẩn chữ (color/text-shadow trong suốt), chụp,
// rồi lấy độ sáng nền ở vùng của từng phần tử chữ (h1, p, li — bỏ nút vì nút có nền riêng). Báo tỉ lệ tương phản của chữ
// trắng với điểm nền SÁNG NHẤT (p100) và p95 trong vùng đó. WCAG: chữ lớn ≥ 3, chữ thường ≥ 4.5.
//
//   node apps/lab/scripts/contrast.mjs "#/c/Hero/Hero01/lightImage" "#/c/Hero/Hero01/default?frame=375"
import path from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const LAB_DIR = path.resolve(import.meta.dirname, '..');
const hashes = process.argv.slice(2);
if (hashes.length === 0) {
  console.error('Cần ít nhất một hash route, vd. "#/c/Hero/Hero01/lightImage"');
  process.exit(2);
}

const server = await createServer({
  root: LAB_DIR,
  configFile: path.join(LAB_DIR, 'vite.config.ts'),
  server: { port: 0 },
  logLevel: 'error',
});
await server.listen();
const base = server.resolvedUrls?.local[0];
const browser = await chromium.launch();
let worst = Infinity;
try {
  for (const hash of hashes) {
    const frame = /frame=(\w+)/.exec(hash)?.[1] ?? '1440';
    const page = await browser.newPage({
      viewport: { width: frame === 'narrow' ? 1440 : Number(frame), height: 900 },
    });
    await page.goto(`${base}${hash}${hash.includes('?') ? '&' : '?'}shot=1`);
    await page.waitForSelector('[data-lab-frame] [data-vs-shell]');
    await page.evaluate(async () => {
      await Promise.all(
        [...document.images].map((i) =>
          i.complete ? null : new Promise((r) => (i.onload = i.onerror = r)),
        ),
      );
    });
    const boxes = await page.evaluate(() =>
      [...document.querySelectorAll('[data-vs-container] :is(h1, h2, p)')]
        .filter((el) => !el.closest('a') && el.textContent.trim())
        .map((el) => {
          const r = el.getBoundingClientRect();
          return {
            tag: el.tagName.toLowerCase(),
            text: el.textContent.trim().slice(0, 30),
            x: r.x,
            y: r.y + window.scrollY,
            w: r.width,
            h: r.height,
          };
        }),
    );
    await page.addStyleTag({
      content:
        '[data-vs-container] * { color: transparent !important; text-shadow: none !important; }',
    });
    const png = (await page.screenshot({ fullPage: true })).toString('base64');
    const results = await page.evaluate(
      async ({ png, boxes }) => {
        const img = new Image();
        img.src = `data:image/png;base64,${png}`;
        await img.decode();
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        const g = c.getContext('2d');
        g.drawImage(img, 0, 0);
        const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        return boxes.map((b) => {
          const d = g.getImageData(
            Math.round(b.x),
            Math.round(b.y),
            Math.max(1, Math.round(b.w)),
            Math.max(1, Math.round(b.h)),
          ).data;
          const lum = [];
          for (let i = 0; i < d.length; i += 4)
            lum.push(0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]));
          lum.sort((a, z) => a - z);
          const ratio = (l) => +(1.05 / (l + 0.05)).toFixed(2);
          return {
            ...b,
            p95: ratio(lum[Math.floor(lum.length * 0.95)]),
            p100: ratio(lum[lum.length - 1]),
          };
        });
      },
      { png, boxes },
    );
    console.log(`\n${hash}`);
    for (const r of results) {
      worst = Math.min(worst, r.p100);
      console.log(
        `  ${r.tag.padEnd(3)} "${r.text}" — trắng/nền sáng nhất ${r.p100}:1, p95 ${r.p95}:1`,
      );
    }
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
console.log(`\nThấp nhất (p100): ${worst}:1`);
