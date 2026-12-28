// Chụp UI component của lab (#126): variant × fixture × khung × theme ⇒ apps/lab/.shots/ (gitignore).
//
//   node apps/lab/scripts/shoot.mjs [--only Hero,FeatureGrid] [--frames 375,768,1440,narrow] [--themes a,b]
//                                   [--editing] [--nested] [--site]
//                                   [--pages spa [--styles elegant,modern]] [--out <tên>]
//   --out ghi vào .shots/{tên}/ và chỉ dọn thư mục đó. Không có --out ⇒ ghi thẳng .shots/, dọn các FILE ở đó, giữ thư mục con
//   ⇒ chụp nhiều lượt (theme, rồi phong cách) mà không mất ảnh lượt trước thì mỗi lượt một --out.
//   --pages chụp trang mẫu nhiều khối (`#/p/{page}`, WEBSITE-011) và CHỈ trang (trừ khi kèm --only/--site); mỗi trang × mỗi
//   phong cách (mặc định: phong cách mặc định của bộ = elegant) × khung — theme a/b không có tác dụng khi có phong cách.
//   --styles chỉ đi cùng --pages. Không truyền --pages/--styles ⇒ chạy y như trước (R7).
//   --only nhận tên type của Registry, hoặc `SiteLayout` (= chỉ chụp #/site). Tên lạ ⇒ lỗi, không chụp.
//
// Mỗi ảnh: đo tràn ngang (`scrollWidth > clientWidth` ở <html> và mọi [data-vs-shell]), gom console error/warning +
// lỗi trang. Ghi report.json + contact-sheet.html. Thoát mã 1 khi có tràn ngang hoặc console error/warning.
// Dựng Vite dev server bằng API (cùng vite.config.ts của lab) — không cần chạy `pnpm dev` trước.
import { mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { problemsOf, writeContactSheet } from './contact-sheet.mjs';

// realpath.native: dạng chữ hoa/thường chuẩn của ổ đĩa (xem chú thích ở process.chdir bên dưới).
const LAB_DIR = realpathSync.native(path.resolve(import.meta.dirname, '..'));
const SHOTS_DIR = path.join(LAB_DIR, '.shots');
const ALL_FRAMES = ['375', '768', '1440', 'narrow'];
const ALL_THEMES = ['a', 'b'];
/** Khớp `STYLE_IDS` của theme-engine (+ `none` = không phong cách) và các file `src/pages/*.ts` (trừ test). */
const ALL_STYLES = ['none', 'elegant', 'modern'];
const ALL_PAGES = readdirSync(path.join(LAB_DIR, 'src/pages'))
  .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))
  .map((f) => f.slice(0, -3));

const { values: args } = parseArgs({
  options: {
    only: { type: 'string' },
    frames: { type: 'string' },
    themes: { type: 'string' },
    editing: { type: 'boolean', default: false },
    nested: { type: 'boolean', default: false },
    site: { type: 'boolean', default: false },
    pages: { type: 'string' },
    styles: { type: 'string' },
    out: { type: 'string' },
  },
});

// Slug, không phải đường dẫn: thư mục này bị xoá trước khi chụp nên không được trỏ ra ngoài .shots/.
if (args.out !== undefined && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(args.out))
  throw new Error(`--out "${args.out}" không phải tên hợp lệ (chữ thường a-z, số, gạch ngang)`);
const OUT_DIR = args.out ? path.join(SHOTS_DIR, args.out) : SHOTS_DIR;

const list = (value, all) => {
  if (!value) return all;
  const picked = value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const unknown = picked.filter((p) => !all.includes(p));
  if (unknown.length)
    throw new Error(`Giá trị lạ: ${unknown.join(', ')} (chỉ nhận ${all.join(', ')})`);
  return picked;
};
const frames = list(args.frames, ALL_FRAMES);
const themes = list(args.themes, ALL_THEMES);
/** Tên type đọc thẳng từ manifest — `--only` gõ sai phải lỗi ngay, không ra 0 ảnh rồi thoát 0 (xanh giả). */
const REGISTRY_DIR = path.resolve(LAB_DIR, '../../packages/builder-components/registry');
const ALL_TYPES = readdirSync(REGISTRY_DIR)
  .filter((f) => f.endsWith('.manifest.ts'))
  .map((f) => /^\s*type: '(\w+)'/m.exec(readFileSync(path.join(REGISTRY_DIR, f), 'utf8'))?.[1])
  .filter(Boolean);
const only = args.only ? new Set(list(args.only, [...ALL_TYPES, 'SiteLayout'])) : null;
const pages = args.pages ? list(args.pages, ALL_PAGES) : [];
if (args.styles && !args.pages) throw new Error('--styles chỉ dùng cùng --pages');
const styles = args.styles ? list(args.styles, ALL_STYLES) : ['elegant'];
const shootComponents = pages.length === 0 || Boolean(args.only || args.site);
const shootSite = args.site || Boolean(only?.has('SiteLayout'));

/** Cùng quy tắc với `toHash` của `src/route.ts` (bỏ tham số bằng mặc định) — App ghi chuỗi này vào `data-lab-route`. */
function routeHash(view, { type, variant, fixture, page } = {}, { theme, frame, style = 'none' }) {
  const params = new URLSearchParams();
  if (theme !== 'a') params.set('theme', theme);
  if (frame !== '1440') params.set('frame', frame);
  if (style !== 'none') params.set('style', style);
  if (args.editing) params.set('editing', '1');
  if (args.nested) params.set('nested', '1');
  const query = params.size ? `?${params}` : '';
  if (view === 'component')
    return `#/c/${[type, variant, fixture].map(encodeURIComponent).join('/')}${query}`;
  if (view === 'page') return `#/p/${encodeURIComponent(page)}${query}`;
  return `#/${view}${query}`;
}
const withShot = (hash) => `${hash}${hash.includes('?') ? '&' : '?'}shot=1`;
const safeName = (s) => s.replace(/[^\w.-]+/g, '_');

if (args.out) rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(OUT_DIR, { recursive: true });
for (const entry of readdirSync(OUT_DIR, { withFileTypes: true }))
  if (!entry.isDirectory()) rmSync(path.join(OUT_DIR, entry.name), { force: true });

// Windows: chạy từ shell có cwd `c:...` (chữ thường) thì `import.meta.dirname` cũng chữ thường, còn đường dẫn qua symlink pnpm lại là
// `C:...`. Root Vite lệch chữ hoa/thường ổ đĩa với file font ⇒ Tailwind rebase url() thành `../../C:/...` (dev trả index.html, font
// không giải mã được — WEBSITE-011 T1). LAB_DIR dùng dạng chuẩn (realpath.native) và cwd khớp nó trước khi dựng server.
process.chdir(LAB_DIR);

const server = await createServer({
  root: LAB_DIR,
  configFile: path.join(LAB_DIR, 'vite.config.ts'),
  server: { port: 0, strictPort: false },
  logLevel: 'warn',
});
await server.listen();
const base = server.resolvedUrls?.local[0];
if (!base) throw new Error('Vite không trả URL');

/**
 * Cảnh báo lúc NẠP trang (trước ảnh đầu tiên) đã biết là có sẵn, không do khối gây ra: `sanitize-html` kéo `postcss` (dùng
 * `path`/`fs`/`url`/`source-map-js`) vào bundle trình duyệt — portal/web cũng có (WEBSITE-010 T5, ghi ở changelog).
 * Vẫn ghi vào report (`load`), chỉ không làm ô đỏ. Cảnh báo lúc nạp KHÁC ⇒ tính là lỗi.
 */
const KNOWN_LOAD_WARNING = /has been externalized for browser compatibility/;

const browser = await chromium.launch();
const shots = [];
const load = [];
try {
  for (const frame of frames) {
    const page = await browser.newPage({
      viewport: { width: frame === 'narrow' ? 1440 : Number(frame), height: 900 },
    });
    let fontWarned = false;
    let messages = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error' || msg.type() === 'warning')
        messages.push({ type: msg.type(), text: msg.text() });
    });
    page.on('pageerror', (err) => messages.push({ type: 'pageerror', text: String(err) }));

    await page.goto(`${base}${withShot('#/all')}`);
    await page.waitForFunction(() => Boolean(window.__LAB__));
    load.push({
      frame,
      console: messages,
      unknown: messages.filter((m) => !KNOWN_LOAD_WARNING.test(m.text)),
    });
    /** @type {{type: string, variant: string, fixture: string}[]} */
    const targets = shootComponents
      ? (await page.evaluate(() => window.__LAB__.targets)).filter((t) => !only || only.has(t.type))
      : [];
    const jobs = targets.map((t) => ({
      view: 'component',
      target: t,
      row: `${t.type}/${t.variant} · ${t.fixture}`,
    }));
    if (shootSite) jobs.push({ view: 'site', target: {}, row: 'SiteLayout · site' });
    for (const name of pages)
      jobs.push({ view: 'page', target: { page: name }, row: `Page/${name}`, styles });

    for (const job of jobs) {
      // Job trang: mỗi phong cách một cột (theme cố định 'a', không có tác dụng); job khác: mỗi theme một cột như trước.
      const variants = job.styles
        ? job.styles.map((style) => ({ theme: 'a', style, label: style }))
        : themes.map((theme) => ({ theme, style: 'none', label: `theme ${theme}` }));
      for (const { theme, style, label } of variants) {
        const hash = routeHash(job.view, job.target, { theme, frame, style });
        messages = [];
        await page.evaluate((h) => {
          window.location.hash = h;
        }, withShot(hash));
        await page.waitForSelector(`[data-lab-route="${hash.replace(/"/g, '\\"')}"]`, {
          state: 'attached',
        });
        const fontOk = await page.evaluate(async () => {
          // Ảnh `loading="lazy"` ngoài màn hình không bao giờ tải ⇒ ép tải hết trước khi chụp; chờ tối đa 5 s.
          document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
            img.loading = 'eager';
          });
          await document.fonts.ready;
          const loaded = Promise.all(
            [...document.images].map((img) =>
              img.complete
                ? null
                : new Promise((resolve) => {
                    img.addEventListener('load', resolve);
                    img.addEventListener('error', resolve);
                  }),
            ),
          );
          await Promise.race([loaded, new Promise((resolve) => setTimeout(resolve, 5000))]);
          // Font tự host (#130): 'Ặ' chỉ có ở subset vietnamese ⇒ false nghĩa là font chưa nạp được, ảnh chụp sẽ ra font dự phòng.
          // check() chỉ true khi face đã tải; trang không chứa 'Ặ' thì subset vietnamese chưa ai yêu cầu ⇒ ép tải rồi mới kiểm.
          await document.fonts.load('16px "Be Vietnam Pro"', 'Ặ');
          return document.fonts.check('16px "Be Vietnam Pro"', 'Ặ');
        });
        if (!fontOk && !fontWarned) {
          fontWarned = true;
          console.warn(`CẢNH BÁO: document.fonts.check('16px "Be Vietnam Pro"', 'Ặ') = false — font chưa nạp, ảnh chụp dùng font dự phòng.`);
        }

        const overflow = await page.evaluate(() => {
          const out = [];
          const html = document.documentElement;
          if (html.scrollWidth > html.clientWidth)
            out.push({ el: 'html', scrollWidth: html.scrollWidth, clientWidth: html.clientWidth });
          document.querySelectorAll('[data-vs-shell]').forEach((el, i) => {
            if (el.scrollWidth > el.clientWidth)
              out.push({
                el: `shell#${i}[depth=${el.getAttribute('data-vs-depth')}]`,
                scrollWidth: el.scrollWidth,
                clientWidth: el.clientWidth,
              });
          });
          return out;
        });

        const frameEl = page.locator('[data-lab-frame]');
        const box = await frameEl.boundingBox();
        const empty = !box || box.height < 1;
        const file = empty ? null : `${safeName(`${job.row}__${frame}__${job.styles ? style : theme}`)}.png`;
        if (file) await frameEl.screenshot({ path: path.join(OUT_DIR, file) });

        const shot = {
          row: job.row,
          column: `${frame} · ${label}`,
          hash,
          url: `${base}${hash}`,
          frame,
          theme,
          style,
          file,
          empty,
          overflow,
          console: messages,
        };
        shots.push(shot);
        const problems = problemsOf(shot);
        process.stdout.write(
          problems.length ? `✗ ${job.row} [${shot.column}] ${problems.join(' | ')}\n` : '.',
        );
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}

const report = { generatedAt: new Date().toISOString(), load, shots };
writeFileSync(path.join(OUT_DIR, 'report.json'), JSON.stringify(report, null, 2));
const sheet = writeContactSheet(OUT_DIR, report);
const bad = shots.filter((s) => problemsOf(s).length > 0);
const loadUnknown = load.flatMap((l) =>
  l.unknown.map((m) => `[${l.frame}] console.${m.type}: ${m.text}`),
);
const loadKnown = load.reduce((n, l) => n + l.console.length - l.unknown.length, 0);
for (const line of loadUnknown) console.log(`✗ lúc nạp trang ${line}`);
console.log(
  `\n${shots.length} ảnh, ${bad.length} có lỗi; lúc nạp trang: ${loadUnknown.length} lỗi lạ, ${loadKnown} cảnh báo đã biết. Contact sheet: ${sheet}`,
);
process.exit(bad.length || loadUnknown.length ? 1 : 0);
