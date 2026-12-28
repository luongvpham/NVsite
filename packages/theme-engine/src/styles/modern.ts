import type { StyleProfile } from './profile';

/** Gọn, sans, tiêu đề đậm và khít, nút đặc, thẻ viền phẳng, tương phản rõ. */
export const modern: StyleProfile = {
  id: 'modern',
  name: 'Hiện đại',
  version: 1,
  status: { state: 'draft' },
  tokens: {
    schemaVersion: 1,
    colors: {
      primary: '#1d4ed8',
      secondary: '#0f172a',
      background: '#ffffff',
      surface: '#f1f5f9',
      text: '#0f172a',
      textMuted: '#475569',
      border: '#cbd5e1',
    },
    typography: { headingFont: 'Montserrat', bodyFont: 'Inter', scale: 'comfortable' },
    shape: { radius: 'sm', shadow: 'none' },
    spacing: { sectionGap: 'md' },
  },
  recipe: {
    headingWeight: 'bold',
    headingCase: 'normal',
    tracking: 'tight',
    heading: 'plain',
    button: 'solid',
    card: 'bordered',
    media: 'plain',
    density: 'normal',
    ornament: 'none',
    motion: 'none',
    contrast: 'high',
  },
};
