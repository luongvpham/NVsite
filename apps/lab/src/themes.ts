import { themeTokensSchema } from '@vsite/builder-components';
import type { ThemeTokens } from '@vsite/theme-engine';
import type { ThemeId } from './route';

/**
 * Hai theme mẫu (data-needs §3): A = sáng / sans / bo góc `md`; B = tối / serif / không bo góc. Cả hai là `ThemeTokens`
 * hợp lệ (parse qua `themeTokensSchema` khi nạp module — sai là lab đỏ ngay, không lặng lẽ rơi về mặc định).
 */
const RAW: Record<ThemeId, ThemeTokens> = {
  a: {
    schemaVersion: 1,
    colors: {
      primary: '#7c3aed',
      secondary: '#a78bfa',
      background: '#ffffff',
      surface: '#f9fafb',
      text: '#111827',
      textMuted: '#6b7280',
      border: '#e5e7eb',
    },
    typography: { headingFont: 'Be Vietnam Pro', bodyFont: 'Inter', scale: 'comfortable' },
    shape: { radius: 'md', shadow: 'soft' },
    spacing: { sectionGap: 'lg' },
  },
  b: {
    schemaVersion: 1,
    colors: {
      primary: '#f59e0b',
      secondary: '#fbbf24',
      background: '#0f172a',
      surface: '#1e293b',
      text: '#f1f5f9',
      textMuted: '#94a3b8',
      border: '#334155',
    },
    typography: { headingFont: 'Playfair Display', bodyFont: 'Lora', scale: 'spacious' },
    shape: { radius: 'none', shadow: 'none' },
    spacing: { sectionGap: 'md' },
  },
};

export const LAB_THEMES: Record<ThemeId, ThemeTokens> = {
  a: themeTokensSchema.parse(RAW.a),
  b: themeTokensSchema.parse(RAW.b),
};
