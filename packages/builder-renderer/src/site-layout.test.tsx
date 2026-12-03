import { render, screen } from '@testing-library/react';
import { BlockShell } from '@vsite/builder-components';
import { describe, expect, it } from 'vitest';
import { SiteLayout } from './site-layout';

const base = { shop: { name: 'Spa ABC', logoUrl: null }, homeHref: '/', year: 2026 };

describe('SiteLayout — Header/Footer ngoài Component Tree (WEBSITE-003 T2)', () => {
  it('không logo → chỉ hiện tên shop, link về homeHref', () => {
    const { container } = render(<SiteLayout {...base}>nội dung</SiteLayout>);
    const header = container.querySelector('header');
    expect(header?.querySelector('img')).toBeNull();
    expect(header?.querySelector('a')).toHaveAttribute('href', '/');
    expect(header).toHaveTextContent('Spa ABC');
    expect(screen.getByText('nội dung')).toBeInTheDocument();
  });

  it('có logo → <img src> dùng nguyên văn logoUrl', () => {
    const { container } = render(
      <SiteLayout {...base} shop={{ name: 'Spa ABC', logoUrl: '/media/s/logo.png' }}>x</SiteLayout>,
    );
    expect(container.querySelector('header img')).toHaveAttribute('src', '/media/s/logo.png');
  });

  it('menuItems rỗng/không có → không có <nav>; có → href đúng', () => {
    const none = render(<SiteLayout {...base}>x</SiteLayout>);
    expect(none.container.querySelector('nav')).toBeNull();
    none.unmount();
    const empty = render(<SiteLayout {...base} menuItems={[]}>x</SiteLayout>);
    expect(empty.container.querySelector('nav')).toBeNull();
    empty.unmount();
    render(<SiteLayout {...base} menuItems={[{ label: 'Liên hệ', href: '/lien-he' }]}>x</SiteLayout>);
    for (const el of screen.getAllByText('Liên hệ')) expect(el.closest('a')).toHaveAttribute('href', '/lien-he');
  });

  it('Footer: tên + © năm lấy từ props; contact trống → không có vùng liên hệ', () => {
    const { container } = render(<SiteLayout {...base} year={2031}>x</SiteLayout>);
    const footer = container.querySelector('footer');
    expect(footer).toHaveTextContent('© 2031 Spa ABC');
    expect(footer?.querySelector('address')).toBeNull();
  });

  it('contact có dữ liệu → hiện vùng liên hệ', () => {
    const { container } = render(
      <SiteLayout {...base} contact={{ address: '1 Lê Lợi', phone: '0900000000' }}>x</SiteLayout>,
    );
    const addr = container.querySelector('footer address');
    expect(addr).toHaveTextContent('1 Lê Lợi');
    expect(addr).toHaveTextContent('0900000000');
  });

  describe('thẳng mép với khối — ChromeShell (WEBSITE-010 T7, #124)', () => {
    /** Class của lớp nội dung (`[data-vs-container]`) mà `BlockShell` mặc định dựng — mép nội dung của mọi khối ở gốc. */
    const blockContainerClass = () => {
      const { container, unmount } = render(<BlockShell>khối</BlockShell>);
      const cls = container.querySelector('[data-vs-container]')?.className;
      unmount();
      return cls;
    };

    it('header và footer có lớp nội dung cùng max-width + gutter với BlockShell mặc định', () => {
      const expected = blockContainerClass();
      expect(expected).toMatch(/max-w-\(--vs-content-xl\)/);
      expect(expected).toMatch(/px-\(--vs-gutter\)/);
      const { container } = render(
        <SiteLayout {...base} menuItems={[{ label: 'Liên hệ', href: '/lien-he' }]}>
          x
        </SiteLayout>,
      );
      for (const tag of ['header', 'footer']) {
        const inner = container.querySelector(`${tag} > [data-vs-container]`);
        expect(inner, tag).not.toBeNull();
        expect(inner?.className, tag).toBe(expected);
      }
      expect(container.querySelector('header > [data-vs-container] a')).toHaveAttribute('href', '/');
      expect(container.querySelector('header > [data-vs-container] nav details > summary')).not.toBeNull();
      expect(container.querySelector('footer > [data-vs-container]')).toHaveTextContent('© 2026 Spa ABC');
    });

    it('header/footer không tự đặt lề ngang riêng (px-*) — lề chỉ đến từ gutter', () => {
      const { container } = render(<SiteLayout {...base}>x</SiteLayout>);
      for (const el of container.querySelectorAll('header, header *, footer, footer *')) {
        const cls = typeof el.className === 'string' ? el.className : '';
        expect(cls.split(/\s+/).filter((c) => /^px-/.test(c) && c !== 'px-(--vs-gutter)')).toEqual([]);
      }
    });

    // Isomorphic (#23): `tests/ssr-hydrate.node.test.tsx` render SiteLayout (kèm menu 3 cấp) ở Node không window/document.
  });

  describe('menu con + mobile (WEBSITE-007 F2)', () => {
    const nested = [
      {
        label: 'Dịch vụ',
        href: '/dich-vu',
        external: false,
        children: [
          {
            label: 'Massage',
            href: '/massage',
            external: false,
            children: [{ label: 'Massage đá nóng', href: '/da-nong', external: false, children: [] }],
          },
        ],
      },
      { label: 'Facebook', href: 'https://fb.com/spa', external: true, children: [] },
    ];

    it('render con và cấp thứ 3 (desktop + mobile)', () => {
      render(<SiteLayout {...base} menuItems={nested}>x</SiteLayout>);
      expect(screen.getAllByText('Massage').length).toBeGreaterThan(0);
      const deep = screen.getAllByText('Massage đá nóng');
      expect(deep.length).toBeGreaterThan(0);
      expect(deep[0]?.closest('a')).toHaveAttribute('href', '/da-nong');
    });

    it('nav có aria-label; mobile dùng <details><summary>', () => {
      const { container } = render(<SiteLayout {...base} menuItems={nested}>x</SiteLayout>);
      expect(container.querySelector('nav')).toHaveAttribute('aria-label');
      expect(container.querySelector('nav details > summary')).not.toBeNull();
    });

    it('link ngoài có target + rel; link nội bộ không', () => {
      render(<SiteLayout {...base} menuItems={nested}>x</SiteLayout>);
      for (const a of screen.getAllByText('Facebook').map((e) => e.closest('a'))) {
        expect(a).toHaveAttribute('target', '_blank');
        expect(a).toHaveAttribute('rel', 'noopener noreferrer');
      }
      for (const a of screen.getAllByText('Massage').map((e) => e.closest('a'))) {
        expect(a).not.toHaveAttribute('target');
        expect(a).not.toHaveAttribute('rel');
      }
    });

    it('mobile: summary con là nút bật riêng (không chứa <a>, có tên truy cập); link cha vẫn có', () => {
      const { container } = render(<SiteLayout {...base} menuItems={nested}>x</SiteLayout>);
      const subs = container.querySelectorAll('.vs-nav-mobile li details > summary');
      expect(subs.length).toBe(2);
      for (const sm of subs) {
        expect(sm.querySelector('a')).toBeNull();
        expect(sm.getAttribute('aria-label')).toMatch(/^Mở menu con /);
        expect(sm.textContent).toBe('▸');
      }
      const parent = container.querySelector('.vs-nav-mobile li.vs-has-sub > a');
      expect(parent).toHaveAttribute('href', '/dich-vu');
    });

    it('nhãn HTML hiện dạng text (R4)', () => {
      const { container } = render(
        <SiteLayout {...base} menuItems={[{ label: '<b>in đậm</b>', href: '/x' }]}>x</SiteLayout>,
      );
      expect(container.querySelector('nav b')).toBeNull();
      expect(screen.getAllByText('<b>in đậm</b>').length).toBeGreaterThan(0);
    });

    it('menu rỗng → không có nav/list', () => {
      const { container } = render(<SiteLayout {...base} menuItems={[]}>x</SiteLayout>);
      expect(container.querySelector('nav')).toBeNull();
      expect(container.querySelector('header ul')).toBeNull();
    });
  });
});
