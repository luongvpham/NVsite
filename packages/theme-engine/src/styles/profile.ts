import type { ThemeTokens } from '../css-vars';
import type { Recipe } from './dimensions';

export const STYLE_IDS = ['elegant', 'modern'] as const;
export type StyleId = (typeof STYLE_IDS)[number];

export type StyleStatus = { state: 'draft' } | { state: 'approved'; by: string; date: string; note?: string };

export interface StyleProfile {
  id: StyleId;
  name: string;
  version: number;
  status: StyleStatus;
  /** Font, scale, radius, shadow, sectionGap, bảng màu mặc định. */
  tokens: ThemeTokens;
  recipe: Recipe;
}
