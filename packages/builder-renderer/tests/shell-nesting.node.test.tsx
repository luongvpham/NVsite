// @vitest-environment node
import type { ComponentNode } from '@vsite/builder-components';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RenderTree, type PageRoot } from '../src/renderTree';

/**
 * R2 (#124, plan §7) qua `RenderTree` thật: khối nằm trong Section không cộng padding dọc / gutter lần hai; khối ở gốc
 * trang có khung đầy đủ. `ShellContext` truyền độ lồng qua cây React, không qua props của node.
 */
const page = (children: ComponentNode[]): PageRoot => ({ id: 'root', type: 'Page', children });

const html = (tree: PageRoot) => renderToStaticMarkup(<RenderTree tree={tree} />);

/** Các thẻ mở có `data-vs-shell`, theo thứ tự trong HTML. */
const shells = (markup: string) => markup.match(/<[^>]*data-vs-shell=""[^>]*>/g) ?? [];

describe('R2 — khung lồng qua RenderTree', () => {
  it('Section01 > RichText01: RichText depth 1, không padding dọc, không gutter', () => {
    const markup = html(
      page([
        {
          id: 's1',
          type: 'Section',
          variant: 'Section01',
          props: {},
          children: [
            {
              id: 'r1',
              type: 'RichText',
              variant: 'RichText01',
              props: { content: '<p>Xin chào</p>' },
            },
          ],
        },
      ]),
    );
    const [section, richText] = shells(markup);
    expect(section).toContain('data-vs-depth="0"');
    expect(section).toContain('padding-block:var(--vs-section-gap');
    expect(richText).toContain('data-vs-depth="1"');
    expect(richText).not.toContain('padding-block');
    // Chỉ một lớp gutter: của Section.
    expect(markup.match(/px-\(--vs-gutter\)/g)).toHaveLength(1);
  });

  it('Hero01 ở gốc trang: depth 0, có padding dọc và gutter', () => {
    const markup = html(
      page([{ id: 'h1', type: 'Hero', variant: 'Hero01', props: { title: 'Chào' } }]),
    );
    const [hero] = shells(markup);
    expect(hero).toContain('data-vs-depth="0"');
    expect(hero).toContain('padding-block:var(--vs-section-gap');
    expect(markup).toContain('px-(--vs-gutter)');
  });

  it('RichText01 ở gốc trang có khung đầy đủ (padding lg, gutter, bề rộng xl)', () => {
    const markup = html(
      page([{ id: 'r1', type: 'RichText', variant: 'RichText01', props: { content: '<p>A</p>' } }]),
    );
    expect(shells(markup)[0]).toContain('padding-block:var(--vs-section-gap');
    expect(markup).toContain('max-w-(--vs-content-xl)');
    expect(markup).toContain('px-(--vs-gutter)');
  });
});
