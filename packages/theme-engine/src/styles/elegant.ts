import type { StyleProfile } from './profile';

/** Spa tinh tế: serif, thoáng, viền mảnh, nút outline, tông hồng phấn/champagne. */
export const elegant: StyleProfile = {
  id: 'elegant',
  name: 'Thanh lịch',
  version: 1,
  status: { state: 'draft' },
  tokens: {
    schemaVersion: 1,
    colors: {
      primary: '#9d5c63',
      secondary: '#e8d5b7',
      background: '#fffaf5',
      surface: '#f7efe6',
      text: '#3b2f2f',
      textMuted: '#6e5f5f',
      border: '#e6d8c8',
    },
    typography: { headingFont: 'Playfair Display', bodyFont: 'Be Vietnam Pro', scale: 'comfortable' },
    shape: { radius: 'lg', shadow: 'soft' },
    spacing: { sectionGap: 'xl' },
  },
  recipe: {
    headingWeight: 'regular',
    headingCase: 'normal',
    tracking: 'normal',
    heading: 'eyebrow',
    button: 'outline',
    card: 'filled',
    media: 'rounded',
    density: 'airy',
    ornament: 'line',
    motion: 'subtle',
    contrast: 'soft',
  },
};
