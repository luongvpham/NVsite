import { readFileSync } from 'node:fs';
import path from 'node:path';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { FaqProps } from '../../generated/component-types';
import manifest from '../../registry/faq.manifest';
import { RenderContextProvider, type RenderContextValue } from '../context';
import Faq01 from './Faq01';

const HINT = `${manifest.label} — thêm nội dung ở bảng bên phải`;

function renderWith(props: FaqProps, ctx: Partial<RenderContextValue> = {}) {
  return render(
    <RenderContextProvider value={ctx}>
      <Faq01 {...props} />
    </RenderContextProvider>,
  );
}

describe('Faq01', () => {
  it('không JS (#23): mã nguồn không có hook state/effect hay onClick, mở đóng bằng <details>/<summary>', () => {
    const source = readFileSync(path.join(import.meta.dirname, 'Faq01.tsx'), 'utf8');
    expect(source).not.toMatch(/\buse(State|Reducer|Effect|LayoutEffect|Ref)\b/);
    expect(source).not.toMatch(/\bon[A-Z]\w*=/);
    const { container } = renderWith({ items: [{ question: 'Có cần đặt trước?', answer: '<p>Nên đặt</p>' }] });
    const details = container.querySelector('details');
    expect(details?.querySelector('summary')?.textContent).toBe('Có cần đặt trước?');
    expect(details?.hasAttribute('open')).toBe(false);
  });

  it('props rỗng: site không render gì (R1)', () => {
    expect(renderWith({}).container.innerHTML).toBe('');
    expect(renderWith({ heading: 'Hỏi đáp', intro: 'Mô tả', items: [] }).container.innerHTML).toBe('');
  });

  it('props rỗng: editor hiện khung gợi ý theo nhãn khối (R1)', () => {
    const { getByRole } = renderWith({}, { editing: true });
    expect(getByRole('note').textContent).toBe(HINT);
  });

  it('0 item: editor vẫn hiện tiêu đề + giới thiệu đã gõ phía trên khung gợi ý (S1, như FeatureGrid)', () => {
    const { getByRole, container } = renderWith({ heading: 'Hỏi đáp', intro: 'Câu hỏi thường gặp', items: [] }, { editing: true });
    expect(getByRole('heading', { name: 'Hỏi đáp' })).toBeInTheDocument();
    expect(container.textContent).toContain('Câu hỏi thường gặp');
    expect(getByRole('note').textContent).toBe(HINT);
    expect(container.querySelector('details')).toBeNull();
  });

  it('item thiếu question: site bỏ item; còn 0 item ⇒ không render khối (R2)', () => {
    const { container } = renderWith({
      heading: 'Hỏi đáp',
      items: [
        { question: 'Có chỗ gửi xe?', answer: '<p>Có</p>' },
        { answer: '<p>Trả lời mồ côi</p>' },
        { question: '  ', answer: '<p>Câu trắng</p>' },
      ],
    });
    expect(container.querySelectorAll('details')).toHaveLength(1);
    expect(container.textContent).not.toContain('Trả lời mồ côi');
    expect(container.textContent).not.toContain('Câu trắng');

    const none = renderWith({ heading: 'Hỏi đáp', items: [{ answer: '<p>Trả lời mồ côi</p>' }] });
    expect(none.container.innerHTML).toBe('');
  });

  it('item thiếu question: editor vẫn hiện item với chữ gợi ý (R2)', () => {
    const { container } = renderWith(
      { items: [{ question: 'Có chỗ gửi xe?' }, { answer: '<p>Trả lời mồ côi</p>' }] },
      { editing: true },
    );
    expect(container.querySelectorAll('details')).toHaveLength(2);
    expect(container.textContent).toContain('Chưa có câu hỏi');
    expect(container.querySelector('[role="note"]')).toBeNull();
  });

  it('answer sanitize theo profile manifest (basic): giữ <h3>/<p>/<li>, lọc <script>/<img>/thuộc tính on*', () => {
    expect(manifest.props.items.itemProps.answer.profile).toBe('basic');
    const { container } = renderWith({
      items: [
        {
          question: 'Giá?',
          answer: '<h3>Bảng giá</h3><p onclick="x()">Từ 100k</p><ul><li>Gội</li></ul><script>alert(1)</script><img src="x">',
        },
      ],
    });
    const answer = container.querySelector('details [data-answer]');
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(answer?.querySelector('h3')?.textContent).toBe('Bảng giá');
    expect(answer?.querySelector('p')?.textContent).toBe('Từ 100k');
    expect(answer?.querySelector('p')?.hasAttribute('onclick')).toBe(false);
    expect(answer?.querySelector('li')?.textContent).toBe('Gội');
  });

  it('intro sanitize theo profile manifest (inline): lọc thẻ khối và <script>', () => {
    expect(manifest.props.intro.profile).toBe('inline');
    const { container } = renderWith({
      intro: '<h2>Lớn</h2><strong>Đậm</strong><script>alert(1)</script>',
      items: [{ question: 'A' }],
    });
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('h2')).toBeNull();
    expect(container.querySelector('strong')?.textContent).toBe('Đậm');
    expect(container.textContent).toContain('Lớn');
  });

  it('answer rỗng sau sanitize ⇒ không có khung câu trả lời', () => {
    const { container } = renderWith({ items: [{ question: 'A', answer: '<script>x</script>' }] });
    expect(container.querySelector('[data-answer]')).toBeNull();
  });
});
