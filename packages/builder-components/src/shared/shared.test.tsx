import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import iconSet from '../../../../config/icon-set.json';
import { RenderContextProvider } from '../context';
import { EmptyBlockHint } from './empty-block-hint';
import { ICONS, Icon } from './icon';

describe('Icon — bộ đóng (#123)', () => {
  it('map phủ đúng các tên trong config/icon-set.json, không hơn không kém', () => {
    expect(Object.keys(ICONS).sort()).toEqual([...iconSet.icons].sort());
  });

  it('tên trong bộ ⇒ svg', () => {
    const { container } = render(<Icon name="Sparkles" />);
    expect(container.querySelector('svg')).not.toBeNull();
  });

  it.each(['NotARealIcon', 'constructor', 'toString', '', undefined])('tên lạ %j ⇒ null, không ném lỗi (R4)', (name) => {
    expect(render(<Icon name={name} />).container.innerHTML).toBe('');
  });
});

describe('EmptyBlockHint', () => {
  it('site (editing=false) ⇒ null', () => {
    expect(render(<EmptyBlockHint label="Khối" />).container.innerHTML).toBe('');
  });

  it('editor ⇒ khung gợi ý "{nhãn} — thêm nội dung ở bảng bên phải"', () => {
    const { getByRole } = render(
      <RenderContextProvider value={{ editing: true }}>
        <EmptyBlockHint label="Ảnh và chữ" />
      </RenderContextProvider>,
    );
    expect(getByRole('note').textContent).toBe('Ảnh và chữ — thêm nội dung ở bảng bên phải');
  });
});
