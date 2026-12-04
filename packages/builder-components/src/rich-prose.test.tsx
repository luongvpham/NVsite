import type { ComponentType, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { registryMap } from '../generated/registry-map';
import { RenderContextProvider } from './context';
import { FIXTURE_BINDING_DATA, fixturesFor } from './fixtures';
import { RichText } from './primitives';

/**
 * HTML profile `basic` (h2–h4, ul/ol, blockquote, a) do chủ shop nhập. Preflight của Tailwind xoá kiểu mặc định của các
 * thẻ đó ⇒ nếu khối chèn thẳng HTML mà không bọc `[data-vs-prose]` thì danh sách mất dấu chấm, tiêu đề phụ trông như
 * đoạn thường (phát hiện ở lab, WEBSITE-010). Thẻ do khối tự render luôn có `class`; thẻ từ HTML người dùng thì không
 * (sanitize bỏ `class`) ⇒ chọn `:not([class])`.
 */
const USER_TAGS = ['h2', 'h3', 'h4', 'ul', 'ol', 'blockquote'].map((t) => `${t}:not([class])`).join(',');

function render(key: string, props: Record<string, unknown>): Document {
  const Component = registryMap[key] as ComponentType<Record<string, unknown> & { children?: ReactNode }>;
  const html = renderToStaticMarkup(
    <RenderContextProvider value={{ bindingData: FIXTURE_BINDING_DATA }}>
      <Component {...props} />
    </RenderContextProvider>,
  );
  return new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
}

describe('HTML basic do người nhập luôn nằm trong [data-vs-prose]', () => {
  const cases = Object.keys(registryMap).flatMap((key) =>
    Object.entries(fixturesFor(key) ?? {}).map(([name, props]) => [`${key}/${name}`, key, props] as const),
  );

  it.each(cases)('%s', (_label, key, props) => {
    const doc = render(key, props);
    for (const el of doc.querySelectorAll(USER_TAGS)) {
      expect(el.closest('[data-vs-prose]'), `<${el.tagName.toLowerCase()}> ${el.textContent}`).not.toBeNull();
    }
  });

  it('không rỗng: fixture có phủ danh sách + tiêu đề phụ trong HTML người nhập', () => {
    const found = new Set<string>();
    for (const [, key, props] of cases) {
      for (const el of render(key, props).querySelectorAll(USER_TAGS)) {
        found.add(el.tagName.toLowerCase());
      }
    }
    expect([...found].sort()).toEqual(expect.arrayContaining(['h2', 'ul', 'ol', 'blockquote']));
  });
});

describe('primitive RichText', () => {
  const doc = (profile: 'inline' | 'basic') =>
    new DOMParser().parseFromString(renderToStaticMarkup(<RichText html="<p>a</p>" profile={profile} />), 'text/html');

  it('basic ⇒ có data-vs-prose; inline (chỉ chữ trong dòng) ⇒ không', () => {
    expect(doc('basic').querySelector('[data-vs-prose]')).not.toBeNull();
    expect(doc('inline').querySelector('[data-vs-prose]')).toBeNull();
  });
});
