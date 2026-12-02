import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { serviceGridPropertyPanel, serviceHighlightPropertyPanel } from '../../generated/property-panel';
import { Inspector } from './Inspector';

const options = {
  groups: [
    { id: 1, name: 'Massage' },
    { id: 2, name: 'Facial' },
  ],
  services: [
    { id: 's1', name: 'Massage đá nóng' },
    { id: 's2', name: 'Gội đầu', status: 'Draft' },
  ],
};

const grid = (values: Record<string, unknown>, onChange = vi.fn()) => {
  render(<Inspector fields={serviceGridPropertyPanel} values={values} onChange={onChange} bindingOptions={options} />);
  return onChange;
};

describe('Inspector — binding-builder (CATALOG-001 F3)', () => {
  it('chọn nguồn lần đầu ⇒ op update shape phẳng, đặt sẵn take: 6', () => {
    const onChange = grid({});
    fireEvent.change(screen.getByLabelText('Nguồn'), { target: { value: 'Service' } });
    expect(onChange).toHaveBeenCalledWith(['source'], { source: 'Service', take: 6 });
  });

  it('nguồn Service: có nhóm/sắp xếp/số lượng; chọn nhóm giữ filter khác', () => {
    const onChange = grid({ source: { source: 'Service', take: 4 } });
    expect(screen.getByLabelText('Nhóm')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Nhóm'), { target: { value: '2' } });
    expect(onChange).toHaveBeenCalledWith(['source'], { source: 'Service', take: 4, groupId: 2 });
  });

  it('nguồn ServiceGroup: ẩn nhóm, sắp xếp chỉ còn SortOrder', () => {
    grid({ source: { source: 'ServiceGroup', take: 6 } });
    expect(screen.queryByLabelText('Nhóm')).toBeNull();
    const sortOptions = screen.getByLabelText('Sắp xếp').querySelectorAll('option');
    expect(sortOptions).toHaveLength(1);
  });

  it('đổi Service → ServiceGroup bỏ groupId và sort không hợp lệ', () => {
    const onChange = grid({ source: { source: 'Service', groupId: 1, sort: 'PriceAsc', take: 3 } });
    fireEvent.change(screen.getByLabelText('Nguồn'), { target: { value: 'ServiceGroup' } });
    expect(onChange).toHaveBeenCalledWith(['source'], { source: 'ServiceGroup', take: 3 });
  });

  it('xoá số lượng ⇒ không còn key take (lấy tất cả); nhóm "Tất cả" ⇒ không còn groupId', () => {
    const onChange = grid({ source: { source: 'Service', groupId: 1, take: 6 } });
    fireEvent.change(screen.getByLabelText('Số lượng tối đa'), { target: { value: '' } });
    expect(onChange).toHaveBeenLastCalledWith(['source'], { source: 'Service', groupId: 1 });
    fireEvent.change(screen.getByLabelText('Nhóm'), { target: { value: '' } });
    expect(onChange).toHaveBeenLastCalledWith(['source'], { source: 'Service', take: 6 });
  });

  it('take bị kẹp vào 1..12', () => {
    const onChange = grid({ source: { source: 'Service' } });
    fireEvent.change(screen.getByLabelText('Số lượng tối đa'), { target: { value: '99' } });
    expect(onChange).toHaveBeenCalledWith(['source'], { source: 'Service', take: 12 });
  });

  it('nhóm đã xoá/ẩn vẫn hiện để người dùng thấy và đổi được', () => {
    grid({ source: { source: 'Service', groupId: 77 } });
    expect(screen.getByText(/Nhóm #77/)).toBeInTheDocument();
  });

  it('ServiceHighlight: chọn dịch vụ ⇒ { source, serviceId }, không có take', () => {
    const onChange = vi.fn();
    render(
      <Inspector fields={serviceHighlightPropertyPanel} values={{}} onChange={onChange} bindingOptions={options} />,
    );
    expect(screen.queryByLabelText('Nguồn')).toBeNull();
    expect(screen.getByText('Gội đầu (Nháp)')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Dịch vụ'), { target: { value: 's1' } });
    expect(onChange).toHaveBeenCalledWith(['source'], { source: 'Service', serviceId: 's1' });
  });
});
