import type { ReactNode } from 'react';
import { ChromeShell } from '@vsite/builder-components';
import { bodyFontVar, colorVar, headingFontVar, radiusVar, shadowVar } from '@vsite/theme-engine';

/** Mục menu (đệ quy, tới 3 cấp) — tương thích đầu ra `resolveNavigation` (builder-components). */
export interface SiteMenuItem {
  label: string;
  href: string;
  external?: boolean;
  children?: readonly SiteMenuItem[];
}

export interface SiteLayoutProps {
  shop: { name: string; logoUrl?: string | null };
  /** href trang chủ — người gọi dựng bằng `createResolveUrl` (không hardcode, #11). */
  homeHref: string;
  /** Bước 7 (`NavigationConfig`) đổ dữ liệu; rỗng → không render `<nav>`. */
  menuItems?: readonly SiteMenuItem[];
  /** Bước 6 để trống (Shop chưa có field, #93). */
  contact?: { address?: string; phone?: string };
  year: number;
  children: ReactNode;
}

/**
 * Khung trang Header/Footer của renderer — NẰM NGOÀI Component Tree (05 §8), không có manifest trong Registry.
 * Style chỉ qua `var(--vs-*)` (theme bọc ở người gọi). Isomorphic (#23): không window/document, không đọc đồng hồ —
 * năm © do người gọi truyền (tránh lệch SSR↔CSR).
 * Header/footer qua `ChromeShell` (WEBSITE-010 T7, #124): cùng `Container` mặc định (`xl` + `--vs-gutter`) với `BlockShell`
 * ⇒ mép logo/menu/footer thẳng mép nội dung khối. Đừng thêm `px-*` riêng ở đây — lề ngang chỉ đến từ gutter.
 */
export function SiteLayout({ shop, homeHref, menuItems, contact, year, children }: SiteLayoutProps) {
  const hasContact = Boolean(contact?.address || contact?.phone);
  return (
    <div style={{ backgroundColor: colorVar('background'), color: colorVar('text'), fontFamily: bodyFontVar }}>
      <ChromeShell
        as="header"
        style={{ borderBottom: `1px solid ${colorVar('border')}`, backgroundColor: colorVar('surface') }}
      >
        <div className="flex items-center justify-between gap-4 py-4">
          <a href={homeHref} className="flex items-center gap-3" style={{ fontFamily: headingFontVar }}>
            {shop.logoUrl ? <img src={shop.logoUrl} alt="" className="h-10 w-auto" /> : null}
            <span className="text-xl font-bold">{shop.name}</span>
          </a>
          {menuItems && menuItems.length > 0 ? (
            <nav aria-label="Menu chính" className="vs-nav">
              <style>{NAV_CSS}</style>
              <ul className="vs-nav-desktop">
                {menuItems.map((item, i) => (
                  <DesktopItem key={`${item.href}|${item.label}|${i}`} item={item} />
                ))}
              </ul>
              <details className="vs-nav-mobile">
                <summary aria-label="Mở menu">☰</summary>
                <ul>
                  {menuItems.map((item, i) => (
                    <MobileItem key={`${item.href}|${item.label}|${i}`} item={item} />
                  ))}
                </ul>
              </details>
            </nav>
          ) : null}
        </div>
      </ChromeShell>
      <main>{children}</main>
      <ChromeShell
        as="footer"
        style={{ borderTop: `1px solid ${colorVar('border')}`, color: colorVar('textMuted'), backgroundColor: colorVar('surface') }}
      >
        <div className="py-8">
          {hasContact ? (
            <address className="mb-2 not-italic">
              {contact?.address ? <div>{contact.address}</div> : null}
              {contact?.phone ? <div>{contact.phone}</div> : null}
            </address>
          ) : null}
          <p>{`© ${year} ${shop.name}`}</p>
        </div>
      </ChromeShell>
    </div>
  );
}

/**
 * Menu thuần CSS/HTML, không JS (#23, R7): desktop mở con bằng `:hover`/`:focus-within`, mobile dùng `<details>`.
 * Nhãn render dạng text (React escape) — không dangerouslySetInnerHTML (R4).
 */
const NAV_CSS = `
.vs-nav ul{list-style:none;margin:0;padding:0}
.vs-nav a{color:inherit;text-decoration:none;font-family:${bodyFontVar}}
.vs-nav a:focus-visible,.vs-nav summary:focus-visible{outline:2px solid ${colorVar('primary')};outline-offset:2px;border-radius:${radiusVar}}
.vs-nav-desktop{display:flex;align-items:center;gap:.25rem}
.vs-nav-desktop li{position:relative}
.vs-nav-desktop a{display:block;padding:.5rem .75rem;font-weight:500;border-radius:${radiusVar}}
.vs-nav-desktop a:hover{color:${colorVar('primary')};background-color:color-mix(in srgb,${colorVar('primary')} 10%,transparent)}
.vs-nav-desktop li>ul{display:none;position:absolute;top:100%;left:0;min-width:12rem;z-index:10;padding:.5rem;background-color:${colorVar('surface')};border:1px solid ${colorVar('border')};border-radius:${radiusVar};box-shadow:${shadowVar}}
.vs-nav-desktop li>ul li>ul{top:-.5rem;left:100%;margin-left:.25rem}
.vs-nav-desktop li>ul li>ul::before{content:"";position:absolute;top:0;bottom:0;left:-.5rem;width:.5rem}
.vs-nav-desktop li:hover>ul,.vs-nav-desktop li:focus-within>ul{display:block}
.vs-nav-desktop li>ul a{white-space:nowrap;font-weight:400}
.vs-nav-mobile{display:none}
.vs-nav-mobile summary{cursor:pointer;list-style:none;display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;font-size:1.5rem;line-height:1;color:${colorVar('text')};border-radius:${radiusVar}}
.vs-nav-mobile summary::-webkit-details-marker{display:none}
.vs-nav-mobile>ul{position:absolute;left:0;right:0;z-index:10;max-height:80vh;overflow-y:auto;padding:.5rem 1.5rem 1rem;background-color:${colorVar('surface')};border-bottom:1px solid ${colorVar('border')};box-shadow:${shadowVar}}
.vs-nav-mobile li>a{display:flex;align-items:center;min-height:44px;font-weight:500}
.vs-nav-mobile li li>a{font-weight:400;color:${colorVar('textMuted')}}
.vs-nav-mobile li+li{border-top:1px solid ${colorVar('border')}}
.vs-nav-mobile li ul{padding-left:1rem}
.vs-nav-mobile li.vs-has-sub{position:relative}
.vs-nav-mobile li.vs-has-sub>a{padding-right:3rem}
.vs-nav-mobile li.vs-has-sub>details>summary{position:absolute;right:0;top:0;font-size:1.125rem}
.vs-nav-mobile li.vs-has-sub>details[open]>summary{transform:rotate(90deg);color:${colorVar('primary')}}
.vs-nav-mobile>summary{font-size:0}
.vs-nav-mobile>summary::before{content:"\\2630";font-size:1.5rem}
.vs-nav-mobile[open]>summary::before{content:"\\2715"}
.vs-nav-mobile[open]>summary{color:${colorVar('primary')}}
@media (hover:hover){.vs-nav-mobile>summary:hover{color:${colorVar('primary')}}}
@media (prefers-reduced-motion:no-preference){.vs-nav-desktop a{transition:color .15s,background-color .15s}.vs-nav-mobile li.vs-has-sub>details>summary{transition:transform .15s}}
@media (max-width:767px){.vs-nav-desktop{display:none}.vs-nav-mobile{display:block}}
`;

function ItemLink({ item }: { item: SiteMenuItem }) {
  return item.external ? (
    <a href={item.href} target="_blank" rel="noopener noreferrer">
      {item.label}
    </a>
  ) : (
    <a href={item.href}>{item.label}</a>
  );
}

function DesktopItem({ item }: { item: SiteMenuItem }) {
  const kids = item.children ?? [];
  return (
    <li>
      <ItemLink item={item} />
      {kids.length > 0 ? (
        <ul>
          {kids.map((c, i) => (
            <DesktopItem key={`${c.href}|${c.label}|${i}`} item={c} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function MobileItem({ item }: { item: SiteMenuItem }) {
  const kids = item.children ?? [];
  if (kids.length === 0) {
    return (
      <li>
        <ItemLink item={item} />
      </li>
    );
  }
  return (
    <li className="vs-has-sub">
      <ItemLink item={item} />
      <details>
        <summary aria-label={`Mở menu con ${item.label}`}>▸</summary>
        <ul>
          {kids.map((c, i) => (
            <MobileItem key={`${c.href}|${c.label}|${i}`} item={c} />
          ))}
        </ul>
      </details>
    </li>
  );
}
