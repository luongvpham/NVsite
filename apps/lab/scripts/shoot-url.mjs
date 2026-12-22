// Chụp trang tham chiếu bên ngoài (WEBSITE-012 T3, #135): URL ⇒ ảnh full page ở 1440 và 375 để đọc rồi viết phiếu component.
//
//   node apps/lab/scripts/shoot-url.mjs <url> --name <slug> [--out C:/WorkSpace/MyProject/References]
//
// Ra {out}/{tên}/{tên}__1440.png và {out}/{tên}/{tên}__375.png (quy ước Docs/component-refs/README.md: References\{tên}\).
// Chỉ nhận http(s)://. --name là slug (chữ thường, số, gạch ngang) vì nó thành tên thư mục/file. Ảnh ở NGOÀI repo, không commit.
// Lỗi (scheme lạ, tên sai, không mở được URL) ⇒ báo tiếng Việt, thoát mã 1; kiểm tra xong mới mở trình duyệt.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const DEFAULT_OUT = 'C:/WorkSpace/MyProject/References';
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FRAMES = [
  { width: 1440, height: 900 },
  { width: 375, height: 812 },
];
const TIMEOUT_MS = 30000;
/** Trần cuộn để kích hoạt ảnh lazy: trang cuộn vô hạn không được chạy mãi. */
const MAX_SCROLL_PX = 20000;

export async function shootUrl({ url, name, out = DEFAULT_OUT, log = console.log }) {
  if (!name) return fail('Thiếu --name <slug> (chữ thường, số, gạch ngang).');
  if (!SLUG.test(name)) return fail(`--name "${name}" không phải slug (chỉ chữ thường a-z, số, gạch ngang).`);
  let parsed;
  try {
    parsed = new URL(url ?? '');
  } catch {
    return fail(`URL không hợp lệ: "${url ?? ''}". Chỉ nhận http:// hoặc https://.`);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:')
    return fail(`Chỉ nhận URL http:// hoặc https://, không nhận "${parsed.protocol}".`);

  const dir = path.join(out, name);
  const files = [];
  const browser = await chromium.launch();
  try {
    for (const { width, height } of FRAMES) {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
      let resp;
      try {
        resp = await page.goto(parsed.href, { waitUntil: 'load', timeout: TIMEOUT_MS });
      } catch (err) {
        return fail(`Không mở được ${parsed.href}: ${String(err.message).split('\n')[0]}`);
      }
      if (!resp || !resp.ok())
        return fail(`Trang trả lỗi HTTP ${resp ? resp.status() : '(không có phản hồi)'}: ${parsed.href}`);
      // Ảnh lazy ngoài màn hình: cuộn qua trang để kích hoạt rồi về đầu, chờ mạng yên (tối đa 5 s) trước khi chụp.
      await page.evaluate(async (maxPx) => {
        for (let y = 0; y < Math.min(document.documentElement.scrollHeight, maxPx); y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 50));
        }
        window.scrollTo(0, 0);
      }, MAX_SCROLL_PX);
      await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
      mkdirSync(dir, { recursive: true });
      const file = path.join(dir, `${name}__${width}.png`);
      await page.screenshot({ path: file, fullPage: true });
      files.push(file);
      await page.close();
    }
  } finally {
    await browser.close();
  }
  for (const f of files) log(f);
  return { exitCode: 0, files };

  function fail(message) {
    console.error(message);
    return { exitCode: 1, files: [] };
  }
}

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--name' || a === '--out') {
      const v = argv[++i];
      if (v === undefined) throw new Error(`Thiếu giá trị cho ${a}`);
      opts[a.slice(2)] = v;
    } else if (a.startsWith('--')) {
      throw new Error(`Tuỳ chọn lạ: ${a}`);
    } else if (opts.url === undefined) {
      opts.url = a;
    } else {
      throw new Error(`Thừa đối số: ${a}`);
    }
  }
  if (!opts.url) throw new Error('Cách dùng: shoot-url <url> --name <slug> [--out dir]');
  return opts;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { exitCode } = await shootUrl(parseArgs(process.argv.slice(2)));
    process.exit(exitCode);
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  }
}
