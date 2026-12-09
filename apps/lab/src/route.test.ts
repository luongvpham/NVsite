import { describe, expect, it } from 'vitest';
import { DEFAULT_ROUTE, parseHash, toHash, type LabRoute } from './route';

describe('route — hash của lab (#126)', () => {
  it('hash trống ⇒ mặc định (mục lục component, theme a, khung 1440)', () => {
    expect(DEFAULT_ROUTE.view).toBe('index');
    expect(parseHash('')).toEqual(DEFAULT_ROUTE);
    expect(parseHash('#')).toEqual(DEFAULT_ROUTE);
    expect(parseHash('#/')).toEqual(DEFAULT_ROUTE);
  });

  it('đọc route một component đủ tham số', () => {
    expect(
      parseHash('#/c/Hero/Hero01/longText?theme=b&frame=375&editing=1&nested=1&shot=1'),
    ).toEqual({
      view: 'component',
      type: 'Hero',
      variant: 'Hero01',
      fixture: 'longText',
      theme: 'b',
      frame: '375',
      editing: true,
      nested: true,
      shot: true,
      style: 'none',
    } satisfies LabRoute);
  });

  it('thiếu fixture ⇒ default; thiếu query ⇒ mặc định', () => {
    expect(parseHash('#/c/FeatureGrid/FeatureGrid02')).toMatchObject({
      view: 'component',
      type: 'FeatureGrid',
      variant: 'FeatureGrid02',
      fixture: 'default',
      theme: 'a',
      frame: '1440',
      editing: false,
      nested: false,
      shot: false,
    });
  });

  it('#/all và #/site giữ tham số chung', () => {
    expect(parseHash('#/all?frame=narrow&theme=b')).toMatchObject({
      view: 'all',
      frame: 'narrow',
      theme: 'b',
    });
    expect(parseHash('#/site?frame=375')).toMatchObject({ view: 'site', frame: '375' });
  });

  it('#/t/{Type}/{fixture}: mọi variant của một component; thiếu fixture ⇒ default', () => {
    expect(parseHash('#/t/CtaBand/longText?frame=375')).toMatchObject({
      view: 'type',
      type: 'CtaBand',
      fixture: 'longText',
      frame: '375',
    });
    expect(parseHash('#/t/Faq')).toMatchObject({ view: 'type', type: 'Faq', fixture: 'default' });
    expect(parseHash('#/t/')).toEqual(DEFAULT_ROUTE);
  });

  it('giá trị lạ ⇒ mặc định, không ném lỗi', () => {
    expect(
      parseHash('#/c/Hero/Hero01/default?theme=z&frame=999&editing=yes&nested=2'),
    ).toMatchObject({
      theme: 'a',
      frame: '1440',
      editing: false,
      nested: false,
    });
    expect(parseHash('#/khong-co')).toEqual(DEFAULT_ROUTE);
    expect(parseHash('#/c/')).toEqual(DEFAULT_ROUTE);
    expect(parseHash('#/c/Hero')).toEqual(DEFAULT_ROUTE);
  });

  it('giải mã phần đường dẫn (tên fixture có ký tự đặc biệt)', () => {
    expect(parseHash('#/c/Hero/Hero01/ch%E1%BB%AF%20d%C3%A0i')).toMatchObject({
      fixture: 'chữ dài',
    });
    expect(parseHash('#/c/Hero/Hero01/%E0%A4%A')).toEqual(DEFAULT_ROUTE); // mã hoá hỏng
  });

  it('toHash ∘ parseHash = đồng nhất (khứ hồi)', () => {
    const routes: LabRoute[] = [
      DEFAULT_ROUTE,
      { ...DEFAULT_ROUTE, view: 'site', frame: '375' },
      { ...DEFAULT_ROUTE, view: 'all' },
      { ...DEFAULT_ROUTE, view: 'type', type: 'Gallery', fixture: 'many', theme: 'b' },
      {
        view: 'component',
        type: 'Hero',
        variant: 'Hero02',
        fixture: 'chữ dài',
        theme: 'b',
        frame: 'narrow',
        editing: true,
        nested: true,
        shot: true,
        style: 'modern',
      },
      { ...DEFAULT_ROUTE, view: 'page', page: 'spa', style: 'elegant' },
      { ...DEFAULT_ROUTE, view: 'type', type: 'Hero', fixture: 'default', style: 'modern' },
    ];
    for (const route of routes) expect(parseHash(toHash(route))).toEqual(route);
  });

  it('toHash bỏ tham số bằng mặc định cho gọn', () => {
    expect(
      toHash({
        ...DEFAULT_ROUTE,
        view: 'component',
        type: 'Hero',
        variant: 'Hero01',
        fixture: 'default',
      }),
    ).toBe('#/c/Hero/Hero01/default');
    expect(toHash({ ...DEFAULT_ROUTE, frame: '375' })).toBe('#/?frame=375');
    expect(toHash({ ...DEFAULT_ROUTE, view: 'type', type: 'Faq', fixture: 'default' })).toBe('#/t/Faq/default');
  });

  it('#/p/{page}?style=… ⇒ view page (WEBSITE-011 T6)', () => {
    expect(parseHash('#/p/spa?style=modern')).toEqual({
      ...DEFAULT_ROUTE,
      view: 'page',
      page: 'spa',
      style: 'modern',
    });
    expect(parseHash('#/p/spa?style=elegant&frame=375')).toMatchObject({ page: 'spa', style: 'elegant', frame: '375' });
  });

  it('style lạ hoặc thiếu ⇒ none (R7); trang lạ vẫn parse được, không ném', () => {
    expect(parseHash('#/p/spa').style).toBe('none');
    expect(parseHash('#/p/spa?style=khong-co').style).toBe('none');
    expect(parseHash('#/p/spa?style=__proto__').style).toBe('none');
    expect(parseHash('#/c/Hero/Hero01/default').style).toBe('none');
    expect(parseHash('#/p/khong-co')).toMatchObject({ view: 'page', page: 'khong-co', style: 'none' });
    expect(parseHash('#/p/')).toEqual(DEFAULT_ROUTE);
    expect(parseHash('#/p/a/b')).toEqual(DEFAULT_ROUTE);
  });

  it('style áp cho mọi view, toHash bỏ style=none', () => {
    expect(parseHash('#/all?style=modern')).toMatchObject({ view: 'all', style: 'modern' });
    expect(parseHash('#/site?style=elegant')).toMatchObject({ view: 'site', style: 'elegant' });
    expect(parseHash('#/t/Hero/default?style=modern')).toMatchObject({ view: 'type', style: 'modern' });
    expect(toHash({ ...DEFAULT_ROUTE, view: 'page', page: 'spa' })).toBe('#/p/spa');
    expect(toHash({ ...DEFAULT_ROUTE, view: 'page', page: 'spa', style: 'modern' })).toBe('#/p/spa?style=modern');
  });
});
