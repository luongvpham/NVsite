import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

const SCRIPT = path.join(import.meta.dirname, 'shoot-url.mjs');
const cli = (args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });

// Server của test chạy cùng tiến trình ⇒ ca cần server phải spawn bất đồng bộ (spawnSync chặn event loop).
const cliAsync = (args) => run([SCRIPT, ...args]);
const run = (nodeArgs) =>
  new Promise((resolve) => {
    const p = spawn(process.execPath, nodeArgs);
    let stderr = '';
    p.stderr.on('data', (d) => (stderr += d));
    p.stdout.resume();
    p.on('close', (status) => resolve({ status, stderr }));
  });

/** Màu một điểm ảnh, dạng 'r,g,b'. */
const pixel = async (file, left, top) => {
  const buf = await sharp(file).extract({ left, top, width: 1, height: 1 }).removeAlpha().raw().toBuffer();
  return [...buf].join(',');
};

let tmp;
let server;
let flakyHits = 0;
let base;

beforeAll(async () => {
  server = createServer((req, res) => {
    if (req.url === '/404') {
      res.statusCode = 404;
      res.end('<h1>Not found</h1>');
      return;
    }
    if (req.url === '/slow.svg') {
      setTimeout(() => {
        res.setHeader('content-type', 'image/svg+xml');
        res.end('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="red"/></svg>');
      }, 1500);
      return;
    }
    res.setHeader('content-type', 'text/html; charset=utf-8');
    if (req.url === '/lazy') {
      res.end('<!doctype html><body style="margin:0"><div style="height:9000px"></div><img loading="lazy" src="/slow.svg" width="300" height="300" style="display:block">');
      return;
    }
    if (req.url === '/never.png') return; // treo mãi
    if (req.url === '/hang') {
      res.end('<!doctype html><h1>Đã hiện</h1><img src="/never.png">');
      return;
    }
    if (req.url === '/flaky') {
      if (++flakyHits > 1) res.statusCode = 500;
      res.end('<!doctype html><h1>Lần đầu tốt, lần sau lỗi</h1>');
      return;
    }
    if (req.url === '/endless') {
      res.end(
        '<!doctype html><body style="margin:0"><div style="height:3000px"></div><script>addEventListener("scroll",()=>{' +
          'const d=document.createElement("div");d.style.height="1200px";document.body.append(d)})</script>',
      );
      return;
    }
    if (req.url === '/redirect-on-scroll') {
      res.end('<!doctype html><div style="height:9000px"></div><script>addEventListener("scroll",()=>{location.href="/"},{once:true})</script>');
      return;
    }
    if (req.url === '/smooth') {
      res.end(
        '<!doctype html><style>html{scroll-behavior:smooth}body{margin:0}</style>' +
          '<div id="bar" style="position:fixed;top:0;left:0;width:100%;height:60px;background:blue"></div><div style="height:9000px;background:lime"></div>',
      );
      return;
    }
    res.end('<!doctype html><title>t</title><body style="margin:0"><h1>Xin chào</h1><div style="height:1500px"></div>');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}/`;
});
afterAll(() => {
  server.closeAllConnections(); // /never.png còn treo
  return new Promise((r) => server.close(r));
});
beforeEach(() => {
  tmp = mkdtempSync(path.join(tmpdir(), 'vsite-shoot-url-'));
});
afterEach(() => rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));

describe('shoot-url', () => {
  it('URL http hợp lệ ⇒ {out}/{tên}/{tên}__1440.png và __375.png đúng chiều rộng, full page', async () => {
    const res = await cliAsync([base, '--name', 'trang-mau', '--out', tmp]);
    expect(res.status, res.stderr).toBe(0);
    for (const w of [1440, 375]) {
      const file = path.join(tmp, 'trang-mau', `trang-mau__${w}.png`);
      expect(existsSync(file)).toBe(true);
      const m = await sharp(file).metadata();
      expect(m.width).toBe(w);
      expect(m.height).toBeGreaterThan(900); // full page, không cắt ở viewport
    }
  }, 60000);

  it.each(['file:///C:/x', 'javascript:alert(1)', 'ftp://example.com/'])('scheme không phải http(s) (%s) ⇒ mã 1, báo rõ', (url) => {
    const res = cli([url, '--name', 'x', '--out', tmp]);
    expect(res.status).toBe(1);
    expect(res.stderr).toMatch(/http/);
    expect(existsSync(path.join(tmp, 'x'))).toBe(false);
  });

  it('URL không tới được ⇒ mã 1, báo rõ', async () => {
    const closed = createServer();
    await new Promise((r) => closed.listen(0, '127.0.0.1', r));
    const { port } = closed.address();
    await new Promise((r) => closed.close(r));
    const res = cli([`http://127.0.0.1:${port}/`, '--name', 'x', '--out', tmp]);
    expect(res.status).toBe(1);
    expect(res.stderr).toMatch(/Không mở được/);
  }, 60000);

  it('trang trả HTTP 404 ⇒ mã 1, báo mã trạng thái, KHÔNG chụp ảnh lỗi', async () => {
    const res = await cliAsync([base + '404', '--name', 'x', '--out', tmp]);
    expect(res.status).toBe(1);
    expect(res.stderr).toMatch(/404/);
    expect(existsSync(path.join(tmp, 'x'))).toBe(false);
  }, 60000);

  it('ảnh lazy về chậm (sau khi trang đã yên mạng) ⇒ vẫn có trong ảnh chụp', async () => {
    const res = await cliAsync([base + 'lazy', '--name', 'x', '--out', tmp]);
    expect(res.status, res.stderr).toBe(0);
    for (const w of [1440, 375]) expect(await pixel(path.join(tmp, 'x', `x__${w}.png`), 100, 9100)).toBe('255,0,0');
  }, 60000);

  it('trang scroll-behavior: smooth ⇒ chụp khi đã về đầu, thanh fixed nằm trên cùng', async () => {
    const res = await cliAsync([base + 'smooth', '--name', 'x', '--out', tmp]);
    expect(res.status, res.stderr).toBe(0);
    for (const w of [1440, 375]) expect(await pixel(path.join(tmp, 'x', `x__${w}.png`), 10, 10)).toBe('0,0,255');
  }, 60000);

  it('--hide ẩn phần tử che; selector không khớp ⇒ cảnh báo, vẫn chụp', async () => {
    const res = await cliAsync([base + 'smooth', '--name', 'x', '--out', tmp, '--hide', '#bar', '--hide', '.khong-co']);
    expect(res.status, res.stderr).toBe(0);
    expect(res.stderr).toMatch(/khong-co/);
    expect(res.stderr).not.toMatch(/#bar/);
    for (const w of [1440, 375]) expect(await pixel(path.join(tmp, 'x', `x__${w}.png`), 10, 10)).toBe('0,255,0');
  }, 60000);

  it('--hide sai cú pháp ⇒ mã 1, báo rõ, không chụp', async () => {
    const res = await cliAsync([base, '--name', 'x', '--out', tmp, '--hide', '##']);
    expect(res.status).toBe(1);
    expect(res.stderr).toMatch(/--hide/);
    expect(existsSync(path.join(tmp, 'x'))).toBe(false);
  }, 60000);

  it('một tài nguyên treo ⇒ cảnh báo, vẫn chụp nội dung đã hiện', async () => {
    // Gọi hàm trong tiến trình con để rút ngắn các trần chờ (CLI không có cờ cho chúng).
    const opts = { url: base + 'hang', name: 'x', out: tmp, loadTimeoutMs: 500, settleTimeoutMs: 500 };
    const code = `import { shootUrl } from ${JSON.stringify(pathToFileURL(SCRIPT).href)};
      process.exit((await shootUrl(${JSON.stringify(opts)})).exitCode);`;
    const res = await run(['--input-type=module', '-e', code]);
    expect(res.status, res.stderr).toBe(0);
    expect(res.stderr).toMatch(/chưa tải xong/);
    for (const w of [1440, 375]) expect(existsSync(path.join(tmp, 'x', `x__${w}.png`))).toBe(true);
  }, 60000);

  it('khung sau lỗi ⇒ mã 1, không ghi ảnh nào của khung trước', async () => {
    const res = await cliAsync([base + 'flaky', '--name', 'x', '--out', tmp]);
    expect(res.status).toBe(1);
    expect(res.stderr).toMatch(/500/);
    expect(existsSync(path.join(tmp, 'x'))).toBe(false);
  }, 60000);

  it('trang cuộn vô hạn ⇒ dừng ở trần cuộn, vẫn chụp', async () => {
    const res = await cliAsync([base + 'endless', '--name', 'x', '--out', tmp]);
    expect(res.status, res.stderr).toBe(0);
    expect(existsSync(path.join(tmp, 'x', 'x__375.png'))).toBe(true);
  }, 60000);

  it('trang tự chuyển hướng lúc cuộn ⇒ mã 1, báo tiếng Việt', async () => {
    const res = await cliAsync([base + 'redirect-on-scroll', '--name', 'x', '--out', tmp]);
    expect(res.status).toBe(1);
    expect(res.stderr).toMatch(/Không chụp được/);
  }, 60000);

  it.each([
    ['rỗng', ''],
    ['trong repo', path.join(import.meta.dirname, '..', 'public')],
    ['gốc repo', path.join(import.meta.dirname, '../../..')],
  ])('--out %s ⇒ mã 1, không ghi', (_ten, out) => {
    const res = cli([base, '--name', 'khong-duoc-ghi', '--out', out]);
    expect(res.status).toBe(1);
    expect(res.stderr).toMatch(/--out/);
    if (out) expect(existsSync(path.join(out, 'khong-duoc-ghi'))).toBe(false);
  });

  it('thiếu --name ⇒ mã 1', () => {
    const res = cli([base, '--out', tmp]);
    expect(res.status).toBe(1);
    expect(res.stderr).toMatch(/--name/);
  });

  it.each(['../evil', 'Có Dấu', 'a/b', 'UPPER'])('--name không phải slug (%s) ⇒ mã 1', (name) => {
    const res = cli([base, '--name', name, '--out', tmp]);
    expect(res.status).toBe(1);
    expect(res.stderr).toMatch(/slug/);
  });
});
