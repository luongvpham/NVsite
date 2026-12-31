// Nạp sẵn cả cây module của editor lúc file test được import, không để test đầu tiên tự nạp. `autoCodeSplitting` biến
// component route thành `import()` lười. Nếu không nạp sẵn, transform + evaluate editor-shell, builder-components,
// renderer và dnd-kit rơi vào thân test đầu tiên của mỗi file. Chạy riêng mất khoảng 2,7 s, chạy `pnpm test` song song
// thì vượt timeout 5 s. Pha import của file không bị timeout từng test, và chunk route sau đó dùng lại đúng module này.
import '../components/website/editor-shell';
import { fireEvent, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ShopSummaryDto } from '@vsite/api-sdk';
import { useSessionStore } from '../stores/session-store';
import { renderApp } from './render-app';
import { server } from './msw-server';
import themeConfig from '../../../../config/theme-tokens.json';
// Fixture dùng chung với BE — nạp trực tiếp, không chép (plan §6).
import validHomeJson from '../../../../packages/builder-components/tests/fixtures/tree/valid-home.json';
import validEmptyHomeJson from '../../../../packages/builder-components/tests/fixtures/tree/valid-empty-home.json';
import validSystemContactJson from '../../../../packages/builder-components/tests/fixtures/tree/valid-system-contact.json';

export interface Fixture {
  pageKind: string;
  systemType?: string;
  tree: unknown;
}

export const validHome: Fixture = validHomeJson;
export const validEmptyHome: Fixture = validEmptyHomeJson;
export const validSystemContact: Fixture = validSystemContactJson;

/** Theme mặc định của config — dùng chung với BE (cùng file). */
export const defaultTheme = themeConfig.defaults;

export function themeBody(tokens: unknown = defaultTheme, presetKey: string | null = 'classic') {
  return { presetKey, tokens, updatedAt: '2026-11-08T00:00:00Z' };
}

const notFound = () => HttpResponse.json({ status: 404, error_code: 'WEBSITE_NOT_FOUND', title: 'x' }, { status: 404 });

export const EDITOR_PATH = '/shops/shop-1/website/pages/p-1';

export function shop(roleCode: string): ShopSummaryDto {
  return { id: 'shop-1', name: 'Spa ABC', slug: 'spa-abc', kind: 'Hosted', status: 'Active', roleCode, logoUrl: null };
}

export function draftBody(fixture: Fixture) {
  return {
    tree: fixture.tree,
    version: 1,
    isDirty: false,
    updatedAt: '2026-11-08T00:00:00Z',
    page: { id: 'p-1', kind: fixture.pageKind, systemType: fixture.systemType ?? null },
  };
}

export function openEditor(
  draft: () => Response | Promise<Response>,
  role = 'Owner',
  theme: () => Response | Promise<Response> = () => HttpResponse.json(themeBody()),
) {
  useSessionStore.getState().setSession({ accessToken: 't' });
  server.use(
    http.get('*/api/shops', () => HttpResponse.json([shop(role)])),
    http.get('*/api/shops/:shopId/website/pages/:pageId/draft', draft),
    // Editor luôn GET theme lúc mở phiên; test không quan tâm thì trả theme mặc định (test theme tự `server.use` đè).
    http.get('*/api/shops/:shopId/website/theme', theme),
    // Ảnh trong fixture: không có asset thật → rỗng (canvas rơi về placeholder).
    http.get('*/api/shops/:shopId/media/assets', () => HttpResponse.json([])),
    // Khung website (header/footer) quanh canvas: mặc định không có ⇒ canvas chỉ có nội dung trang. Test khung tự `server.use` đè.
    http.get('*/api/shops/:shopId/website', notFound),
    http.get('*/api/shops/:shopId/website/pages', notFound),
    http.get('*/api/shops/:shopId/website/navigation', notFound),
  );
  return renderApp(EDITOR_PATH);
}

export const openFixture = (fixture: Fixture, role?: string, theme?: () => Response | Promise<Response>) =>
  openEditor(() => HttpResponse.json(draftBody(fixture)), role, theme);

export function nodeEl(id: string): HTMLElement {
  const el = document.querySelector<HTMLElement>(`[data-node-id="${id}"]`);
  if (!el) throw new Error(`Không thấy node ${id} trên canvas`);
  return el;
}

/** Id các node là con trực tiếp của gốc Page (không nằm trong node nào khác) theo thứ tự DOM. */
export function topLevelIds(): string[] {
  return Array.from(document.querySelectorAll('[data-testid="editor-canvas"] [data-node-id]'))
    .filter((el) => el.parentElement?.closest('[data-node-id]') == null)
    .map((el) => el.getAttribute('data-node-id') ?? '');
}

/** Id mọi node đang trên canvas theo thứ tự DOM — dùng kiểm thứ tự sau add/move. */
export function canvasNodeIds(): string[] {
  return Array.from(document.querySelectorAll('[data-testid="editor-canvas"] [data-node-id]')).map(
    (el) => el.getAttribute('data-node-id') ?? '',
  );
}

/**
 * WEBSITE-009 F5 (R5): cùng dữ liệu, khác variant. Hero02 không có `overlayOpacity` trong `usesProps`; item của
 * FeatureGrid02 vẫn giữ `icon` (G5: chỉ lọc prop cấp đầu).
 */
export const variantFilterFixture: Fixture = {
  pageKind: 'Composable',
  tree: {
    schemaVersion: 1,
    id: 'root',
    type: 'Page',
    children: [
      { id: 'c_hero1', type: 'Hero', variant: 'Hero01', props: { title: 'Hero một', overlayOpacity: 40 } },
      { id: 'c_hero2', type: 'Hero', variant: 'Hero02', props: { title: 'Hero hai', overlayOpacity: 40 } },
      {
        id: 'c_feat2',
        type: 'FeatureGrid',
        variant: 'FeatureGrid02',
        props: { heading: 'Lưới', items: [{ icon: 'Leaf', title: 'Thẻ A' }] },
      },
    ],
  },
};

/**
 * Mở bảng bên phải (đóng mặc định từ WEBSITE-016) ở tab "Thuộc tính", không cần chọn khối trước. `hidden: true` vì vài ca
 * thao tác phần nền lúc một dialog đang mở.
 */
export function openPanel() {
  if (screen.queryByRole('complementary', { name: 'Thuộc tính khối', hidden: true }) === null) {
    fireEvent.click(screen.getByRole('button', { name: /Giao diện/, hidden: true }));
  }
  fireEvent.click(screen.getByRole('tab', { name: 'Thuộc tính', hidden: true }));
}

/** Mở bảng ở tab "Giao diện" từ thanh trên. */
export function openThemePanel() {
  fireEvent.click(screen.getByRole('button', { name: /Giao diện/ }));
}

/** Mở thư viện khối từ thanh trên. */
export function openLibrary() {
  fireEvent.click(screen.getByRole('button', { name: 'Thêm khối' }));
}
