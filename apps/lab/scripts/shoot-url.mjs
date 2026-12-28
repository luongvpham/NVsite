// Chụp trang tham chiếu bên ngoài (WEBSITE-012 T3, #135): URL ⇒ ảnh full page ở 1440 và 375 để đọc rồi viết phiếu component.
//
//   node apps/lab/scripts/shoot-url.mjs <url> --name <slug> [--out C:/WorkSpace/MyProject/References] [--hide <selector>]…
//
// --hide (lặp lại được): ẩn phần tử khớp CSS selector trước khi chụp — banner cookie, quảng cáo dính che khối cần xem.
// Ra {out}/{tên}/{tên}__1440.png và {out}/{tên}/{tên}__375.png (quy ước Docs/component-refs/README.md: References\{tên}\).
// Chỉ nhận http(s)://. --name là slug (chữ thường, số, gạch ngang) vì nó thành tên thư mục/file. Ảnh ở NGOÀI repo, không commit.
// Lỗi (scheme lạ, tên sai, không mở được URL) ⇒ báo tiếng Việt, thoát mã 1; kiểm tra xong mới mở trình duyệt.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const REPO_DIR = path.resolve(import.meta.dirname, '../../..');
const DEFAULT_OUT = 'C:/WorkSpace/MyProject/References';
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FRAMES = [
  { width: 1440, height: 900 },
  { width: 375, height: 812 },
];
const TIMEOUT_MS = 30000;
/** Trần cuộn để kích hoạt ảnh lazy: trang cuộn vô hạn không được chạy mãi. */
const MAX_SCROLL_PX = 20000;
/** Trần chờ mạng yên, rồi chờ ảnh tải xong, sau khi cuộn: một ảnh treo không được giữ cả lần chụp. */
const SETTLE_TIMEOUT_MS = 5000;

export async function shootUrl({ url, name, out = DEFAULT_OUT, hide = [], loadTimeoutMs = TIMEOUT_MS, settleTimeoutMs = SETTLE_TIMEOUT_MS, log = console.log }) {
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
  if (!out.trim()) return fail('--out rỗng.');
  const rel = path.relative(REPO_DIR, path.resolve(out));
  if (!path.isAbsolute(rel) && rel.split(path.sep)[0] !== '..')
    return fail(`--out "${out}" nằm trong repo — ảnh của bên thứ ba phải để ngoài repo (#135).`);

  const dir = path.join(out, name);
  /** Giữ trong bộ nhớ, đủ mọi khung mới ghi: lỗi giữa chừng không để lại bộ ảnh nửa cũ nửa mới. */
  const shots = [];
  let browser;
  try {
    browser = await chromium.launch();
    for (const { width, height } of FRAMES) {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
      let resp;
      try {
        resp = await page.goto(parsed.href, { waitUntil: 'domcontentloaded', timeout: TIMEOUT_MS });
      } catch (err) {
        return fail(`Không mở được ${parsed.href}: ${String(err.message).split('\n')[0]}`);
      }
      if (!resp || !resp.ok())
        return fail(`Trang trả lỗi HTTP ${resp ? resp.status() : '(không có phản hồi)'}: ${parsed.href}`);
      // Một tài nguyên treo (quảng cáo, tracker) không được làm hỏng lần chụp khi nội dung đã hiện.
      await page.waitForLoadState('load', { timeout: loadTimeoutMs }).catch((err) => {
        if (err.name !== 'TimeoutError') throw err;
        console.warn(`CẢNH BÁO: trang chưa tải xong sau ${loadTimeoutMs / 1000} s ở khung ${width}, vẫn chụp — mở ảnh ra kiểm.`);
      });
      // Ảnh lazy ngoài màn hình: cuộn qua trang để kích hoạt rồi về đầu. `instant`: trang có `scroll-behavior: smooth` mà cuộn
      // mượt thì lúc chụp vẫn đang trôi, header fixed nằm giữa ảnh.
      await page.evaluate(async (maxPx) => {
        for (let y = 0; y < Math.min(document.documentElement.scrollHeight, maxPx); y += 600) {
          window.scrollTo({ top: y, behavior: 'instant' });
          await new Promise((r) => setTimeout(r, 50));
        }
        window.scrollTo({ top: 0, behavior: 'instant' });
      }, MAX_SCROLL_PX);
      await page.waitForLoadState('networkidle', { timeout: settleTimeoutMs }).catch(() => {});
      // networkidle trả về NGAY nếu trang đã từng yên mạng trong lúc cuộn ⇒ phải chờ từng ảnh.
      await page.evaluate(async (maxMs) => {
        document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
          img.loading = 'eager';
        });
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
        await Promise.race([loaded, new Promise((resolve) => setTimeout(resolve, maxMs))]);
      }, settleTimeoutMs);
      for (const selector of hide) {
        // Ẩn sát lúc chụp (banner hay hiện muộn); đặt style qua CSSOM nên không bị CSP của trang chặn. -1 = selector sai cú pháp.
        const count = await page.evaluate((sel) => {
          let els;
          try {
            els = document.querySelectorAll(sel);
          } catch {
            return -1;
          }
          els.forEach((el) => el.style.setProperty('display', 'none', 'important'));
          return els.length;
        }, selector);
        if (count < 0) return fail(`--hide "${selector}" không phải CSS selector hợp lệ.`);
        if (count === 0) console.warn(`CẢNH BÁO: --hide "${selector}" không khớp phần tử nào ở khung ${width}.`);
      }
      shots.push({ file: path.join(dir, `${name}__${width}.png`), png: await page.screenshot({ fullPage: true }) });
      await page.close();
    }
  } catch (err) {
    // Trang tự chuyển hướng lúc cuộn, trình duyệt chưa cài, tab sập…
    return fail(`Không chụp được ${parsed.href}: ${String(err.message).split('\n')[0]}`);
  } finally {
    await browser?.close();
  }
  mkdirSync(dir, { recursive: true });
  for (const { file, png } of shots) {
    if (existsSync(file)) console.warn(`CẢNH BÁO: ghi đè ${file}`);
    writeFileSync(file, png);
  }
  const files = shots.map((s) => s.file);
  for (const f of files) log(f);
  return { exitCode: 0, files };

  function fail(message) {
    console.error(message);
    return { exitCode: 1, files: [] };
  }
}

function parseArgs(argv) {
  const opts = { hide: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--name' || a === '--out' || a === '--hide') {
      const v = argv[++i];
      if (v === undefined) throw new Error(`Thiếu giá trị cho ${a}`);
      if (a === '--hide') opts.hide.push(v);
      else opts[a.slice(2)] = v;
    } else if (a.startsWith('--')) {
      throw new Error(`Tuỳ chọn lạ: ${a}`);
    } else if (opts.url === undefined) {
      opts.url = a;
    } else {
      throw new Error(`Thừa đối số: ${a}`);
    }
  }
  if (!opts.url) throw new Error('Cách dùng: shoot-url <url> --name <slug> [--out dir] [--hide <selector>]…');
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
