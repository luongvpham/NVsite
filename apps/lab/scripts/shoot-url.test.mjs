import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

const SCRIPT = path.join(import.meta.dirname, 'shoot-url.mjs');
const cli = (args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });

// Server của test chạy cùng tiến trình ⇒ ca cần server phải spawn bất đồng bộ (spawnSync chặn event loop).
const cliAsync = (args) =>
  new Promise((resolve) => {
    const p = spawn(process.execPath, [SCRIPT, ...args]);
    let stderr = '';
    p.stderr.on('data', (d) => (stderr += d));
    p.stdout.resume();
    p.on('close', (status) => resolve({ status, stderr }));
  });

let tmp;
let server;
let base;

beforeAll(async () => {
  server = createServer((req, res) => {
    if (req.url === '/404') {
      res.statusCode = 404;
      res.end('<h1>Not found</h1>');
      return;
    }
    res.setHeader('content-type', 'text/html; charset=utf-8');
    res.end('<!doctype html><title>t</title><body style="margin:0"><h1>Xin chào</h1><div style="height:1500px"></div>');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}/`;
});
afterAll(() => new Promise((r) => server.close(r)));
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
