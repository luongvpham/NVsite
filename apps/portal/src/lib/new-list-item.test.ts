import { componentManifests, getPropsSchema } from '@vsite/builder-components';
import { describe, expect, it } from 'vitest';
import { propFields } from './prop-fields';
import { hasNewListItem, newListItem } from './new-list-item';

const withList = componentManifests
  .map((m) => m.type)
  .filter((type) => propFields(type).some((field) => field.control === 'repeater'));

describe('newListItem', () => {
  it.each(withList)('%s: có nội dung mẫu, đúng field và hợp lệ', (type) => {
    expect(hasNewListItem(type), 'khối có danh sách phải khai nội dung mẫu').toBe(true);
    const list = propFields(type).find((field) => field.control === 'repeater');
    const names = (list?.itemFields ?? []).map((field) => field.name);
    expect(names).toEqual(expect.arrayContaining(Object.keys(newListItem(type))));
    expect(getPropsSchema(type)?.safeParse({ items: [newListItem(type)] }).success).toBe(true);
  });

  it('mỗi lần một object riêng; type lạ ⇒ mục trống', () => {
    expect(newListItem('Faq')).not.toBe(newListItem('Faq'));
    expect(newListItem('toString')).toEqual({});
  });
});
