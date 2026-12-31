import { useState } from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  faqPropertyPanel,
  featureGridPropertyPanel,
  heroPropertyPanel,
  sectionPropertyPanel,
  statsPropertyPanel,
} from '../../generated/property-panel';
import iconSet from '../../../../config/icon-set.json';
import { Inspector } from './Inspector';
import type { PropertyPanelField } from './types';

describe('Inspector (§10 — property-panel.ts đủ metadata để sinh form dùng được)', () => {
  it('renders a control for every Hero field, grouped by field.group', () => {
    render(<Inspector fields={heroPropertyPanel} values={{ title: 'Chào mừng' }} onChange={vi.fn()} />);

    expect(screen.getByDisplayValue('Chào mừng')).toBeInTheDocument();
    expect(screen.getByText('Tiêu đề')).toBeInTheDocument();
    expect(screen.getByText('Nút hành động')).toBeInTheDocument(); // group fieldset (cta)
  });

  it('color-token liệt kê KEY màu của theme per-shop (config/theme-tokens.json), không còn key của theme tĩnh', () => {
    const onChange = vi.fn();
    render(<Inspector fields={sectionPropertyPanel} values={{ background: 'primary' }} onChange={onChange} />);

    const select = screen.getByDisplayValue('primary');
    const options = within(select).getAllByRole('option').map((option) => option.textContent);
    expect(options).toEqual(['Theo nền trang', 'primary', 'secondary', 'background', 'surface', 'text', 'textMuted', 'border']);
    expect(options).not.toContain('foreground');
    expect(options).not.toContain('muted');

    fireEvent.change(select, { target: { value: 'surface' } });
    expect(onChange).toHaveBeenCalledWith(['background'], 'surface');
  });

  it('color-token: chọn "Theo nền trang" ⇒ xoá prop (undefined) — khung trong suốt (#124, Q1)', () => {
    const onChange = vi.fn();
    render(<Inspector fields={sectionPropertyPanel} values={{ background: 'primary' }} onChange={onChange} />);

    fireEvent.change(screen.getByDisplayValue('primary'), { target: { value: '' } });
    expect(onChange).toHaveBeenCalledWith(['background'], undefined);
  });

  it('color-token trống ⇒ ô chọn hiện "Theo nền trang"', () => {
    render(<Inspector fields={heroPropertyPanel} values={{}} onChange={vi.fn()} />);
    expect(screen.getByDisplayValue('Theo nền trang')).toBeInTheDocument();
  });

  it('isFieldDisabled khoá đúng field được chỉ định, field khác vẫn sửa được', async () => {
    render(
      <Inspector
        fields={heroPropertyPanel}
        values={{ title: 'khoá', subtitle: 'mở' }}
        onChange={vi.fn()}
        isFieldDisabled={(field) => field.name === 'title'}
      />,
    );

    expect(screen.getByDisplayValue('khoá')).toBeDisabled();
    // `subtitle` là control Lexical (tải lười): contenteditable còn sửa được.
    expect(await screen.findByRole('textbox', { name: 'Mô tả ngắn' })).toHaveAttribute('contenteditable', 'true');
  });

  it('field Lexical bị khoá → contenteditable tắt (fieldset disabled không khoá được nó)', async () => {
    render(
      <Inspector
        fields={heroPropertyPanel}
        values={{ title: 't', subtitle: 'đang khoá' }}
        onChange={vi.fn()}
        isFieldDisabled={(field) => field.name === 'subtitle'}
      />,
    );
    const editable = await screen.findByRole('textbox', { name: 'Mô tả ngắn' });
    await waitFor(() => { expect(editable).toHaveAttribute('contenteditable', 'false'); });
    expect(editable).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByDisplayValue('t')).toBeEnabled();
  });

  it('field Lexical hiện editor thật theo profile của field (subtitle = inline: không có chọn khối)', async () => {
    render(<Inspector fields={heroPropertyPanel} values={{ subtitle: 'xin chào' }} onChange={vi.fn()} />);
    expect(await screen.findByRole('textbox', { name: 'Mô tả ngắn' })).toHaveTextContent('xin chào');
    expect(screen.getByRole('button', { name: 'In đậm' })).toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: 'Kiểu khối' })).not.toBeInTheDocument();
  });

  it('calls onChange with the correct path when editing the title field', () => {
    const onChange = vi.fn();
    render(<Inspector fields={heroPropertyPanel} values={{ title: 'x' }} onChange={onChange} />);

    fireEvent.change(screen.getByDisplayValue('x'), { target: { value: 'Tiêu đề mới' } });

    expect(onChange).toHaveBeenCalledWith(['title'], 'Tiêu đề mới');
  });

  it('editing a field inside a group (cta.label) reports the merged group value at the group path', () => {
    const onChange = vi.fn();
    render(<Inspector fields={heroPropertyPanel} values={{ cta: { label: 'Đặt lịch' } }} onChange={onChange} />);

    fireEvent.change(screen.getByDisplayValue('Đặt lịch'), { target: { value: 'Liên hệ ngay' } });

    // fieldset (group) tự merge nội bộ bằng setAtPath rồi báo lên giá trị TOÀN BỘ group tại path
    // của chính nó — path không lồng sâu hơn, tránh Inspector cha phải biết cấu trúc con.
    expect(onChange).toHaveBeenCalledWith(['cta'], { label: 'Liên hệ ngay' });
  });
  it('invalidPaths tô đỏ đúng field (cả khi đường dẫn đi sâu hơn field), field khác không bị tô', async () => {
    render(
      <Inspector
        fields={heroPropertyPanel}
        values={{ title: 'a', subtitle: 'b', cta: { label: 'c' } }}
        onChange={vi.fn()}
        invalidPaths={[['title'], ['cta', 'label']]}
      />,
    );
    expect(screen.getByDisplayValue('a').closest('fieldset[disabled], fieldset')?.getAttribute('data-invalid')).toBe('true');
    // `subtitle` (Lexical) không nằm trong invalidPaths → wrapper của nó không bị tô.
    const subtitle = await screen.findByRole('textbox', { name: 'Mô tả ngắn' });
    expect(subtitle.closest('fieldset')?.getAttribute('data-invalid')).toBeNull();
    // `cta.label` nằm trong field `cta` → field `cta` bị tô.
    expect(document.querySelectorAll('[data-invalid="true"]').length).toBe(2);
  });

  it('không có invalidPaths → không field nào bị tô', () => {
    render(<Inspector fields={heroPropertyPanel} values={{ title: 'a' }} onChange={vi.fn()} />);
    expect(document.querySelectorAll('[data-invalid]').length).toBe(0);
  });
});

describe('Inspector — repeater (WEBSITE-009 F5, R6)', () => {
  const stats = (n: number) => Array.from({ length: n }, (_, i) => ({ value: `v${String(i)}`, label: `l${String(i)}` }));

  it('nút thêm mang itemLabel của manifest; bấm ⇒ một update mảng có thêm item rỗng ở cuối', () => {
    const onChange = vi.fn();
    render(<Inspector fields={statsPropertyPanel} values={{ items: stats(2) }} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: '+ Thêm Chỉ số' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(['items'], [...stats(2), {}]);
  });

  it('đủ maxItems ⇒ nút thêm tắt; dưới max ⇒ bật', () => {
    const { unmount } = render(<Inspector fields={statsPropertyPanel} values={{ items: stats(6) }} onChange={vi.fn()} />);
    expect(screen.getByRole('button', { name: '+ Thêm Chỉ số' })).toBeDisabled();
    unmount();
    render(<Inspector fields={statsPropertyPanel} values={{ items: stats(5) }} onChange={vi.fn()} />);
    expect(screen.getByRole('button', { name: '+ Thêm Chỉ số' })).toBeEnabled();
  });

  it('xoá xuống dưới minItems vẫn cho (không chặn cứng, publish mới báo thiếu)', () => {
    const onChange = vi.fn();
    render(<Inspector fields={statsPropertyPanel} values={{ items: stats(1) }} onChange={onChange} />);
    const remove = screen.getByRole('button', { name: 'Xoá Chỉ số 1' });
    expect(remove).toBeEnabled();
    fireEvent.click(remove);
    expect(onChange).toHaveBeenCalledWith(['items'], []);
  });

  it('đưa item lên/xuống ⇒ MỘT op update cả mảng theo thứ tự mới', () => {
    const onChange = vi.fn();
    render(<Inspector fields={statsPropertyPanel} values={{ items: stats(3) }} onChange={onChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'Đưa Chỉ số 3 lên' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith(['items'], [stats(3)[0], stats(3)[2], stats(3)[1]]);

    fireEvent.click(screen.getByRole('button', { name: 'Đưa Chỉ số 1 xuống' }));
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith(['items'], [stats(3)[1], stats(3)[0], stats(3)[2]]);
  });

  it('item đầu không lên được, item cuối không xuống được', () => {
    render(<Inspector fields={statsPropertyPanel} values={{ items: stats(2) }} onChange={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Đưa Chỉ số 1 lên' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Đưa Chỉ số 2 xuống' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Đưa Chỉ số 1 xuống' })).toBeEnabled();
  });

  it('invalidPaths ["items", 2, "question"] tô đúng ô question của item thứ 3, item khác không bị tô', () => {
    const items = [{ question: 'q0' }, { question: 'q1' }, { question: 'q2' }];
    render(
      <Inspector
        fields={faqPropertyPanel.filter((f) => f.name === 'items')}
        values={{ items }}
        onChange={vi.fn()}
        invalidPaths={[['items', 2, 'question']]}
      />,
    );
    // Ô `question` trong item 3 bị tô; cùng ô ở item 1, 2 thì không.
    expect(screen.getByDisplayValue('q2').closest('fieldset')?.getAttribute('data-invalid')).toBe('true');
    expect(screen.getByDisplayValue('q0').closest('fieldset')?.getAttribute('data-invalid')).toBeNull();
    expect(screen.getByDisplayValue('q1').closest('fieldset')?.getAttribute('data-invalid')).toBeNull();
    // Khung item 3 cũng được đánh dấu để thấy ngay khi danh sách dài.
    expect(screen.getByRole('group', { name: 'Câu hỏi 3' })).toHaveAttribute('data-invalid', 'true');
    expect(screen.getByRole('group', { name: 'Câu hỏi 1' })).not.toHaveAttribute('data-invalid');
  });

  it('đổi chỗ item Faq có answer richText (Lexical) ⇒ câu trả lời đi theo câu hỏi, dữ liệu không bị ghi lẫn (S3)', async () => {
    const initial = [
      { question: 'Hỏi A', answer: '<p>Đáp A</p>' },
      { question: 'Hỏi B', answer: '<p>Đáp B</p>' },
      { question: 'Hỏi C', answer: '<p>Đáp C</p>' },
    ];
    const emitted: unknown[] = [];
    /** Giữ state như editor thật: mỗi onChange ghi lại vào values rồi render lại. */
    function Harness() {
      const [values, setValues] = useState<Record<string, unknown>>({ items: initial });
      return (
        <Inspector
          fields={faqPropertyPanel.filter((f) => f.name === 'items')}
          values={values}
          onChange={(path, v) => {
            emitted.push(v);
            expect(path).toEqual(['items']);
            setValues({ items: v });
          }}
        />
      );
    }
    render(<Harness />);
    const answerOf = (n: number) =>
      within(screen.getByRole('group', { name: `Câu hỏi ${String(n)}` })).findByRole('textbox', { name: 'Câu trả lời' });
    expect(await answerOf(1)).toHaveTextContent('Đáp A');
    expect(await answerOf(3)).toHaveTextContent('Đáp C');

    fireEvent.click(screen.getByRole('button', { name: 'Đưa Câu hỏi 3 lên' }));
    fireEvent.click(screen.getByRole('button', { name: 'Đưa Câu hỏi 2 lên' }));

    const expectedOrder = [
      ['Hỏi C', 'Đáp C'],
      ['Hỏi A', 'Đáp A'],
      ['Hỏi B', 'Đáp B'],
    ];
    for (const [i, [question, answer]] of expectedOrder.entries()) {
      const group = screen.getByRole('group', { name: `Câu hỏi ${String(i + 1)}` });
      expect(within(group).getByDisplayValue(question as string)).toBeInTheDocument();
      await waitFor(async () => {
        expect(await answerOf(i + 1)).toHaveTextContent(answer as string);
      });
    }
    // Đúng hai lần đổi chỗ, không có onChange thừa từ Lexical (SyncValuePlugin không được phát ngược giá trị cũ vào slot mới).
    expect(emitted).toEqual([
      [initial[0], initial[2], initial[1]],
      [initial[2], initial[0], initial[1]],
    ]);
  });
});

describe('IconPicker (WEBSITE-009 F5, #123)', () => {
  const featureItems = [{ icon: 'Leaf', title: 'a' }];

  it('thay ô gõ tay: lưới chỉ gồm đúng các icon trong config/icon-set.json', () => {
    render(<Inspector fields={featureGridPropertyPanel} values={{ items: featureItems }} onChange={vi.fn()} />);
    expect(screen.queryByPlaceholderText('tên icon lucide-react')).not.toBeInTheDocument();
    const grid = screen.getByRole('radiogroup', { name: 'Biểu tượng' });
    const names = within(grid).getAllByRole('radio').map((b) => b.getAttribute('aria-label'));
    expect(names.sort()).toEqual([...iconSet.icons].sort());
    expect(within(grid).getByRole('radio', { name: 'Leaf' })).toHaveAttribute('aria-checked', 'true');
  });

  it('chọn icon ⇒ update item với tên icon; "Bỏ icon" ⇒ icon undefined', () => {
    const onChange = vi.fn();
    render(<Inspector fields={featureGridPropertyPanel} values={{ items: featureItems }} onChange={onChange} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Sparkles' }));
    expect(onChange).toHaveBeenLastCalledWith(['items'], [{ icon: 'Sparkles', title: 'a' }]);
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ icon' }));
    expect(onChange).toHaveBeenLastCalledWith(['items'], [{ icon: undefined, title: 'a' }]);
  });

  it('ô lọc theo tên (không phân biệt hoa thường) thu hẹp lưới', () => {
    render(<Inspector fields={featureGridPropertyPanel} values={{ items: featureItems }} onChange={vi.fn()} />);
    fireEvent.change(screen.getByRole('searchbox', { name: 'Lọc biểu tượng' }), { target: { value: 'heart' } });
    const names = within(screen.getByRole('radiogroup', { name: 'Biểu tượng' }))
      .getAllByRole('radio')
      .map((b) => b.getAttribute('aria-label'));
    expect(names.sort()).toEqual(['Heart', 'HeartPulse']);
  });

  it('tên icon lạ trong dữ liệu cũ (R4) ⇒ không chọn ô nào, không ném lỗi', () => {
    render(<Inspector fields={featureGridPropertyPanel} values={{ items: [{ icon: 'NotARealIcon' }] }} onChange={vi.fn()} />);
    const grid = screen.getByRole('radiogroup', { name: 'Biểu tượng' });
    expect(within(grid).queryAllByRole('radio', { checked: true })).toHaveLength(0);
  });
});

describe('Ô liên kết (WEBSITE-016)', () => {
  const cta = (heroPropertyPanel as unknown as PropertyPanelField[]).filter((f) => f.name === 'cta');
  const linkBox = () => screen.getByRole('textbox', { name: 'Liên kết tới' });
  /** Như Engine: từ chối link không an toàn ⇒ giá trị không đổi. */
  function Host({ initial, onSend }: { initial: unknown; onSend: (v: unknown) => void }) {
    const [value, setValue] = useState<unknown>(initial);
    return <Inspector fields={cta} values={{ cta: value }} onChange={(_path, v) => { onSend(v); setValue(v); }} />;
  }

  it('gõ từng ký tự được; chỉ gửi khi link dùng được, còn dở thì báo cách sửa', () => {
    const onSend = vi.fn();
    render(<Host initial={{ label: 'Đặt' }} onSend={onSend} />);
    for (const text of ['h', 'https', 'https:']) fireEvent.change(linkBox(), { target: { value: text } });
    expect(linkBox()).toHaveValue('https:');
    fireEvent.change(linkBox(), { target: { value: 'a.vn' } });
    expect(screen.getByText(/Chưa dùng được/)).toBeInTheDocument();
    onSend.mockClear();

    fireEvent.change(linkBox(), { target: { value: 'https://a.vn' } });
    expect(onSend).toHaveBeenLastCalledWith({ label: 'Đặt', target: { kind: 'external', url: 'https://a.vn' } });
    expect(linkBox()).toHaveValue('https://a.vn');

    fireEvent.change(linkBox(), { target: { value: '' } });
    expect(onSend).toHaveBeenLastCalledWith({ label: 'Đặt', target: undefined });
  });

  it('đang trỏ tới trang trong website ⇒ nói rõ, không hiện như chưa có liên kết', () => {
    render(<Host initial={{ target: { kind: 'systemPage', systemType: 'Booking' } }} onSend={vi.fn()} />);
    expect(screen.getByText(/Đang trỏ tới một trang/)).toBeInTheDocument();
  });

  it('link nội bộ: gõ thử rồi xoá không làm mất; chỉ nút "bỏ liên kết" mới bỏ', () => {
    const onSend = vi.fn();
    render(<Host initial={{ label: 'Đặt', target: { kind: 'systemPage', systemType: 'Booking' } }} onSend={onSend} />);
    for (const text of ['h', '', ' ', '']) fireEvent.change(linkBox(), { target: { value: text } });
    expect(onSend).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'bỏ liên kết' }));
    expect(onSend).toHaveBeenLastCalledWith({ label: 'Đặt', target: undefined });
  });

  it('mới gõ tới scheme (`https:`, `https://`, `tel:`) ⇒ chưa gửi', () => {
    const onSend = vi.fn();
    render(<Host initial={{}} onSend={onSend} />);
    for (const text of ['https:', 'https://', 'tel:', 'mailto:', '#']) fireEvent.change(linkBox(), { target: { value: text } });
    expect(onSend).not.toHaveBeenCalled();
    expect(screen.getByText(/Chưa dùng được/)).toBeInTheDocument();
  });

  it('giá trị đổi từ bên ngoài (hoàn tác) ⇒ ô nhận giá trị mới', () => {
    const link = (url: string) => ({ cta: { target: { kind: 'external', url } } });
    const { rerender } = render(<Inspector fields={cta} values={link('https://a.vn')} onChange={vi.fn()} />);
    fireEvent.change(linkBox(), { target: { value: 'dở' } });
    rerender(<Inspector fields={cta} values={link('https://b.vn')} onChange={vi.fn()} />);
    expect(linkBox()).toHaveValue('https://b.vn');
  });
});
