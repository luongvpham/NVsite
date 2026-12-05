// Sinh ảnh mẫu SVG của lab (A9): gradient + hình khối, không ảnh chụp thật (không cần license). Chạy lại khi đổi mẫu:
//   node apps/lab/scripts/gen-samples.mjs
// Mỗi tỉ lệ hai bản: `{ratio}.svg` (tối, tông trung bình) và `{ratio}-light.svg` (rất sáng — ca xấu nhất cho chữ trắng, R8).
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const OUT = path.resolve(import.meta.dirname, '..', 'public', 'samples');

/** Tỉ lệ phủ các preset của `config/image-presets.json` (lab chọn tỉ lệ gần nhất, xem `src/lab-context.tsx`). */
export const RATIOS = {
  '16x9': [1600, 900],
  '8x3': [1600, 600],
  '4x3': [800, 600],
  '1x1': [800, 800],
  '10x3': [320, 96],
};

const PALETTE = {
  dark: { from: '#0f3d3e', to: '#6b3fa0', shape: '#f6c177', shape2: '#9ccfd8', ground: '#1f2937' },
  light: { from: '#fffdf7', to: '#fde68a', shape: '#ffffff', shape2: '#fef3c7', ground: '#fcd34d' },
};

function svg([w, h], tone) {
  const c = PALETTE[tone];
  const r = Math.min(w, h);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.from}"/><stop offset="1" stop-color="${c.to}"/></linearGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/>
  <circle cx="${w * 0.78}" cy="${h * 0.3}" r="${r * 0.18}" fill="${c.shape}" opacity="0.9"/>
  <circle cx="${w * 0.15}" cy="${h * 0.2}" r="${r * 0.08}" fill="${c.shape2}" opacity="0.7"/>
  <path d="M0 ${h * 0.75} L${w * 0.25} ${h * 0.5} L${w * 0.45} ${h * 0.7} L${w * 0.7} ${h * 0.45} L${w} ${h * 0.72} L${w} ${h} L0 ${h} Z" fill="${c.ground}" opacity="0.85"/>
</svg>
`;
}

mkdirSync(OUT, { recursive: true });
for (const [name, size] of Object.entries(RATIOS)) {
  writeFileSync(path.join(OUT, `${name}.svg`), svg(size, 'dark'));
  writeFileSync(path.join(OUT, `${name}-light.svg`), svg(size, 'light'));
}
console.log(`Đã ghi ${Object.keys(RATIOS).length * 2} ảnh vào ${OUT}`);
