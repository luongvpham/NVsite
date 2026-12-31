import { afterEach, describe, expect, it } from 'vitest';
import { PageKind, createEditorStore, type TreeEnvelope } from '@vsite/builder-core';
import { InlineEdit } from './inline-edit';

const NOWHERE = { x: 0, y: 0 };

/** Một khối trên "trang": DOM tối thiểu mà `activate` đọc. */
function setup(type: string, variant: string, props: Record<string, unknown>, html: string, kind: PageKind = PageKind.Composable) {
  const store = createEditorStore();
  store.getState().loadDraft(
    { schemaVersion: 1, id: 'root', type: 'Page', children: [{ id: 'c_node1', type, variant, props }] } as unknown as TreeEnvelope,
    kind,
  );
  document.body.innerHTML = `<div data-node-id="c_node1">${html}</div>`;
  const inlineEdit = new InlineEdit(store);
  const click = (selector: string) => {
    inlineEdit.activate(document.querySelector(selector) as Element, NOWHERE);
    return inlineEdit.state.getState();
  };
  return { store, inlineEdit, click, props: () => store.getState().tree?.children[0]?.props };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('InlineEdit', () => {
  it('tên, giá dịch vụ ⇒ lời dẫn sang màn Dịch vụ; tiêu đề của chính khối đó vẫn sửa được (P7)', () => {
    const { click, inlineEdit, props } = setup(
      'ServiceGrid',
      'ServiceGrid01',
      { heading: 'Dịch vụ' },
      '<h2 data-vs-edit="heading">Dịch vụ</h2><article data-service-id="s1"><b>Gội đầu</b></article>',
    );
    expect(click('b').notice).toMatchObject({ kind: 'service' });

    expect(click('h2').notice).toBeNull();
    (document.querySelector('h2') as Element).textContent = 'Bảng giá';
    inlineEdit.commit();
    expect(props()).toMatchObject({ heading: 'Bảng giá' });
  });

  it('chữ có định dạng: ghi ngay khi gõ, nhưng xoá hết thì đợi tới lúc đóng mới ghi (khối bỏ phần tử trống)', () => {
    const { click, inlineEdit, props } = setup('RichText', 'RichText01', { content: '<p>a</p>' }, '<div data-vs-edit="content">a</div>');
    const target = click('[data-vs-edit]').open?.target;
    if (!target) throw new Error('chưa mở trình soạn');

    inlineEdit.updateRichText(target, '<p>ab</p>');
    expect(props()).toEqual({ content: '<p>ab</p>' });
    inlineEdit.updateRichText(target, '');
    expect(props()).toEqual({ content: '<p>ab</p>' });
    inlineEdit.commit();
    expect(props()).toEqual({ content: '' });
    expect(inlineEdit.state.getState().open).toBeNull();
  });

  it('gõ lại sau khi xoá hết ⇒ đóng không ghi đè thành trống', () => {
    const { click, inlineEdit, props } = setup('RichText', 'RichText01', { content: '<p>a</p>' }, '<div data-vs-edit="content">a</div>');
    const target = click('[data-vs-edit]').open?.target;
    if (!target) throw new Error('chưa mở trình soạn');
    inlineEdit.updateRichText(target, '');
    inlineEdit.updateRichText(target, '<p>mới</p>');
    inlineEdit.commit();
    expect(props()).toEqual({ content: '<p>mới</p>' });
  });

  it('trang hệ thống: prop bị khoá ⇒ nói rõ, không mở gì', () => {
    const { click } = setup('Hero', 'Hero01', { title: 'A' }, '<b data-vs-edit="title">A</b>', PageKind.System);
    expect(click('b')).toMatchObject({ open: null, notice: { kind: 'error' } });
    expect(document.querySelector('b')).not.toHaveAttribute('contenteditable');
  });
});
