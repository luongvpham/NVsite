import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { RichTextProps } from '../../generated/component-types';
import manifest from '../../registry/rich-text.manifest';
import { RenderContextProvider, type RenderContextValue } from '../context';
import RichText01 from './RichText01';

const HINT = `${manifest.label} — thêm nội dung ở bảng bên phải`;

function renderWith(props: RichTextProps, ctx: Partial<RenderContextValue> = {}) {
  return render(
    <RenderContextProvider value={ctx}>
      <RichText01 {...props} />
    </RenderContextProvider>,
  );
}

describe('RichText01 — khối rỗng (WEBSITE-007 #2, R1)', () => {
  it.each([{}, { content: '' }, { content: '<p></p>' }, { content: '<p><br></p>' }, { content: '<p>&nbsp; </p>' }, { content: '<script>x</script>' }])(
    'nội dung rỗng %j: site không render gì',
    (props) => {
      expect(renderWith(props).container.innerHTML).toBe('');
    },
  );

  it('nội dung rỗng: editor hiện khung gợi ý theo nhãn khối', () => {
    const { getByRole } = renderWith({ content: '<p><br></p>' }, { editing: true });
    expect(getByRole('note').textContent).toBe(HINT);
  });

  it('có chữ: render nội dung đã sanitize, không có khung gợi ý (cả editor)', () => {
    const { container } = renderWith({ content: '<p>Xin <strong>chào</strong></p>' }, { editing: true });
    expect(container.querySelector('strong')?.textContent).toBe('chào');
    expect(container.querySelector('[role="note"]')).toBeNull();
  });
});
