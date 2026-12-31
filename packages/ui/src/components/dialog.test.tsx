import { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Dialog } from './dialog';
import { Popover } from './popover';

function Harness({ dismissible, onClose }: { dismissible?: boolean; onClose?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
        }}
      >
        Mở
      </button>
      <button type="button">Nút ở nền</button>
      <Dialog
        open={open}
        onClose={() => {
          onClose?.();
          setOpen(false);
        }}
        title="Tiêu đề"
        dismissible={dismissible}
      >
        <input aria-label="Ô đầu" />
        <Popover trigger={<button type="button">Mở popover</button>}>
          <p>Nội dung popover</p>
        </Popover>
      </Dialog>
    </>
  );
}

function openDialog() {
  const opener = screen.getByRole('button', { name: 'Mở' });
  opener.focus();
  fireEvent.click(opener);
  return opener;
}

const pressEscape = () => {
  fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
};

/** Bấm nền: Radix gắn listener `pointerdown` ở document sau một nhịp timer. */
async function pressBackdrop() {
  await new Promise((resolve) => setTimeout(resolve, 0));
  const overlay = document.querySelector('[data-slot="dialog-overlay"]');
  if (!overlay) throw new Error('thiếu lớp nền');
  fireEvent.pointerDown(overlay, { button: 0 });
  fireEvent.click(overlay);
}

describe('Dialog', () => {
  it('mở: có tên theo title, focus vào ô đầu tiên của nội dung chứ không vào nút Đóng', async () => {
    render(<Harness />);
    openDialog();
    expect(screen.getByRole('dialog', { name: 'Tiêu đề' })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByLabelText('Ô đầu')).toHaveFocus();
    });
  });

  it('Tab ở phần tử cuối quay về đầu, Shift+Tab ở đầu xuống cuối — không ra khỏi dialog', async () => {
    render(<Harness />);
    openDialog();
    const first = screen.getByLabelText('Ô đầu');
    const last = screen.getByRole('button', { name: 'Đóng' });
    await waitFor(() => {
      expect(first).toHaveFocus();
    });

    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
    expect(last).toHaveFocus();
    fireEvent.keyDown(last, { key: 'Tab' });
    expect(first).toHaveFocus();
  });

  it('đóng thì focus về nút đã mở', async () => {
    render(<Harness />);
    const opener = openDialog();
    fireEvent.click(screen.getByRole('button', { name: 'Đóng' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => {
      expect(opener).toHaveFocus();
    });
  });

  it('Escape và bấm nền đều đóng', async () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    openDialog();
    pressEscape();
    expect(onClose).toHaveBeenCalledTimes(1);

    openDialog();
    await pressBackdrop();
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('dismissible={false}: không có nút Đóng, Escape và bấm nền không đóng', async () => {
    const onClose = vi.fn();
    render(<Harness dismissible={false} onClose={onClose} />);
    openDialog();
    expect(screen.queryByRole('button', { name: 'Đóng' })).not.toBeInTheDocument();
    pressEscape();
    await pressBackdrop();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('popover trong dialog: Escape chỉ đóng popover, dialog còn nguyên', async () => {
    render(<Harness />);
    openDialog();
    fireEvent.click(screen.getByRole('button', { name: 'Mở popover' }));
    expect(await screen.findByText('Nội dung popover')).toBeInTheDocument();

    pressEscape();
    await waitFor(() => {
      expect(screen.queryByText('Nội dung popover')).not.toBeInTheDocument();
    });
    expect(screen.getByRole('dialog', { name: 'Tiêu đề' })).toBeInTheDocument();
  });
});
