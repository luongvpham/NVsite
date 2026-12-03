import type { RichTextProps } from '../../generated/component-types';
import type { Fixtures } from '../fixtures';

/** Dữ liệu mẫu (#126) — test + `apps/lab` cùng đọc qua `src/fixtures.ts`. */
export const richTextFixtures = {
  default: { content: '<p>Xin chào</p>' },
} satisfies Fixtures<RichTextProps>;
