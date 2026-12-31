// Phần chung của các lệnh chụp lab (`shoot.mjs`, `shoot-previews.mjs`): dựng Vite dev server bằng API, chờ font + ảnh.
import { realpathSync } from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';

// realpath.native: dạng chữ hoa/thường chuẩn của ổ đĩa (xem chú thích ở process.chdir bên dưới).
export const LAB_DIR = realpathSync.native(path.resolve(import.meta.dirname, '..'));

/** Dựng server của lab (cùng vite.config.ts) ở cổng trống — không cần chạy `pnpm dev` trước. */
export async function startLab() {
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
  return { server, base };
}

/** Chờ font và ảnh của trang tải xong. Trả `false` khi font tiếng Việt chưa nạp được (ảnh chụp sẽ ra font dự phòng). */
export function waitForAssets(page) {
  return page.evaluate(async () => {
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
}
