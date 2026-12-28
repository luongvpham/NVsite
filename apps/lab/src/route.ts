/**
 * Hash route của lab (#126) — trạng thái nằm hết trên URL để `shoot.mjs` và người dùng chung một đường dẫn:
 *
 *   #/        — mục lục component (mặc định)
 *   #/t/{Type}/{fixture}?…  — MỌI variant của một component, cùng một fixture (người review so variant)
 *   #/c/{Type}/{Variant}/{fixture}?theme=a|b&frame=375|768|1440|narrow&editing=0|1&nested=0|1&shot=0|1
 *   #/all?…   — mọi variant × ca `default`
 *   #/p/{page}?style=none|elegant|modern  — trang mẫu nhiều khối (`src/pages/`)
 *   #/site?…  — SiteLayout + vài khối (xem mép header/footer thẳng với khối, T7)
 *
 * Giá trị lạ ⇒ mặc định, không ném lỗi (lab là công cụ dev, URL gõ tay hay sai).
 */

import { STYLE_IDS } from '@vsite/theme-engine';

export const THEMES = ['a', 'b'] as const;
export type ThemeId = (typeof THEMES)[number];

/** `narrow` = cột 360px giữa trang 1440px (khối trong cột hẹp / canvas editor hẹp). */
export const FRAMES = ['375', '768', '1440', 'narrow'] as const;
export type Frame = (typeof FRAMES)[number];

export type LabView = 'index' | 'type' | 'all' | 'site' | 'component' | 'page';

/** Phong cách (WEBSITE-011): `none` = không phong cách, chỉ theme a/b như trước (R7). Giá trị lạ ⇒ `none`. */
export const STYLE_CHOICES = ['none', ...STYLE_IDS] as const;
export type StyleChoice = (typeof STYLE_CHOICES)[number];

export interface LabRoute {
  view: LabView;
  type?: string;
  variant?: string;
  /** Tên trang mẫu của `#/p/{page}` (`src/pages/`). */
  page?: string;
  fixture?: string;
  theme: ThemeId;
  frame: Frame;
  /** Phong cách áp ở gốc trang (mọi view); `none` = giữ hành vi theme a/b. */
  style: StyleChoice;
  /** Render như trong editor (`ctx.editing`): khung gợi ý cho khối rỗng, ô giữ chỗ ảnh. */
  editing: boolean;
  /** Bọc khối trong `Section01` (khung lồng, R2). */
  nested: boolean;
  /** Chế độ chụp: ẩn thanh công cụ. */
  shot: boolean;
}

export const DEFAULT_ROUTE: LabRoute = {
  view: 'index',
  theme: 'a',
  frame: '1440',
  style: 'none',
  editing: false,
  nested: false,
  shot: false,
};

const oneOf = <T extends string>(list: readonly T[], value: string | null, fallback: T): T =>
  value !== null && (list as readonly string[]).includes(value) ? (value as T) : fallback;

const flag = (value: string | null) => value === '1';

function decode(segment: string): string | null {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}

export function parseHash(hash: string): LabRoute {
  const raw = hash.replace(/^#/, '');
  const [path = '', query = ''] = raw.split('?', 2);
  const params = new URLSearchParams(query);
  const common = {
    theme: oneOf(THEMES, params.get('theme'), DEFAULT_ROUTE.theme),
    frame: oneOf(FRAMES, params.get('frame'), DEFAULT_ROUTE.frame),
    style: oneOf(STYLE_CHOICES, params.get('style'), DEFAULT_ROUTE.style),
    editing: flag(params.get('editing')),
    nested: flag(params.get('nested')),
    shot: flag(params.get('shot')),
  };

  const parts = path.split('/').filter(Boolean);
  if (parts[0] === 'site' && parts.length === 1) return { view: 'site', ...common };
  if (parts[0] === 'all' && parts.length === 1) return { view: 'all', ...common };
  if (parts[0] === 'p' && parts.length === 2) {
    const page = decode(parts[1] ?? '');
    if (page) return { view: 'page', page, ...common };
  }
  if (parts[0] === 't' && (parts.length === 2 || parts.length === 3)) {
    const [type, fixture] = parts.slice(1).map(decode);
    if (type && fixture !== null) return { view: 'type', type, fixture: fixture ?? 'default', ...common };
  }
  if (parts[0] === 'c' && (parts.length === 3 || parts.length === 4)) {
    const [type, variant, fixture] = parts.slice(1).map(decode);
    if (type && variant && fixture !== null) {
      return { view: 'component', type, variant, fixture: fixture ?? 'default', ...common };
    }
  }
  if (parts.length === 0) return { view: 'index', ...common };
  return DEFAULT_ROUTE;
}

export function toHash(route: LabRoute): string {
  const params = new URLSearchParams();
  if (route.theme !== DEFAULT_ROUTE.theme) params.set('theme', route.theme);
  if (route.frame !== DEFAULT_ROUTE.frame) params.set('frame', route.frame);
  if (route.style !== DEFAULT_ROUTE.style) params.set('style', route.style);
  if (route.editing) params.set('editing', '1');
  if (route.nested) params.set('nested', '1');
  if (route.shot) params.set('shot', '1');
  const query = params.size > 0 ? `?${params.toString()}` : '';

  if (route.view === 'component') {
    const segments = [route.type ?? '', route.variant ?? '', route.fixture ?? 'default'].map(
      encodeURIComponent,
    );
    return `#/c/${segments.join('/')}${query}`;
  }
  if (route.view === 'page') return `#/p/${encodeURIComponent(route.page ?? '')}${query}`;
  if (route.view === 'type') {
    const segments = [route.type ?? '', route.fixture ?? 'default'].map(encodeURIComponent);
    return `#/t/${segments.join('/')}${query}`;
  }
  return route.view === 'index' ? `#/${query}` : `#/${route.view}${query}`;
}
