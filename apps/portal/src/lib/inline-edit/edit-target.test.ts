import { describe, expect, it } from 'vitest';
import { PageKind, type TreeEnvelope } from '@vsite/builder-core';
import { propFields } from '../prop-fields';
import { fieldAt, findEditTarget, parseSpot } from './edit-target';

const tree = {
  schemaVersion: 1,
  id: 'root',
  type: 'Page',
  children: [
    { id: 'c_faq01', type: 'Faq', variant: 'Faq01', props: {} },
    { id: 'c_rich1', type: 'RichText', variant: 'RichText01', props: {} },
  ],
} as unknown as TreeEnvelope;

function spotEl(nodeId: string, spot: string): Element {
  const node = document.createElement('div');
  node.innerHTML = `<div data-node-id="${nodeId}"><span data-vs-edit="${spot}"></span></div>`;
  return node.querySelector('span') as Element;
}

describe('edit-target', () => {
  it('đường dẫn chấm → segment, số là chỉ số mảng', () => {
    expect(parseSpot('items.2.title')).toEqual(['items', 2, 'title']);
  });

  it('tìm field ở cấp đầu, trong danh sách và trong nhóm; đường dẫn lạ ⇒ undefined', () => {
    expect(fieldAt(propFields('Hero'), ['title'])?.control).toBe('text');
    expect(fieldAt(propFields('Hero'), ['cta'])?.control).toBe('fieldset');
    expect(fieldAt(propFields('Hero'), ['cta', 'label'])?.control).toBe('text');
    expect(fieldAt(propFields('Faq'), ['items', 3, 'answer'])?.profile).toBe('basic');
    expect(fieldAt(propFields('Faq'), ['items', 3, 'nope'])).toBeUndefined();
    expect(fieldAt(propFields('constructor'), ['title'])).toBeUndefined();
  });

  it('phần tử → đích sửa; khối hoặc prop không có thật ⇒ null', () => {
    expect(findEditTarget(tree, PageKind.Composable, spotEl('c_faq01', 'items.1.question'))).toMatchObject({
      nodeId: 'c_faq01',
      path: ['items', 1, 'question'],
      field: { name: 'question' },
    });
    expect(findEditTarget(tree, PageKind.Composable, spotEl('c_nope1', 'heading'))).toBeNull();
    expect(findEditTarget(tree, PageKind.Composable, spotEl('c_faq01', 'nope'))).toBeNull();
  });

  it('trang hệ thống: chỉ prop được phép mới sửa được', () => {
    expect(findEditTarget(tree, PageKind.System, spotEl('c_rich1', 'content'))).toMatchObject({ path: ['content'] });
    expect(findEditTarget(tree, PageKind.System, spotEl('c_faq01', 'heading'))).toBe('locked');
  });
});
