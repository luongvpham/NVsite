import tailwindcss from '@tailwindcss/vite';
import viteReact from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * Lab dựng/xem/chụp UI component (#126). Không proxy API, không router — hash route (`src/route.ts`), ảnh mẫu ở
 * `public/samples/`. `scripts/shoot.mjs` dựng server bằng chính file này qua API của Vite.
 */
export default defineConfig({
  plugins: [viteReact(), tailwindcss()],
  server: { port: 5180 },
});
