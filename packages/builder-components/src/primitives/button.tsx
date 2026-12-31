import { cva, type VariantProps } from 'class-variance-authority';
import type { LinkValue } from '../../meta/value-shapes';
import { useRenderContext } from '../context';
import { useEditAttrs } from '../shared/editable';
import { cx } from './cx';

/**
 * Mỗi tổ hợp ra chuỗi class đầy đủ, không hai class cùng thuộc tính (R7). Cao ≥ 44px (`min-h-11`) để chạm được.
 * Recipe `button` (WEBSITE-011 T4) qua biến `--vs-btn-*`: bo góc (mọi variant); nền/chữ/viền trong (`ring`)/đệm/gạch chân (nút
 * chính `solid`); màu viền nút phụ `outline`. Fallback = đúng class cũ ngay tại chỗ dùng (R1). Nút `inverse` (trên ảnh) chỉ theo
 * bo góc. Đệm ngang = đệm cũ × `--vs-btn-pad` (underline ⇒ 0).
 */
const button = cva(
  'inline-flex items-center justify-center gap-2 rounded-[var(--vs-btn-radius,var(--vs-radius,0.5rem))] text-center font-medium wrap-anywhere transition-opacity duration-[var(--vs-motion-duration,150ms)] hover:opacity-90',
  {
    variants: {
      variant: {
        // #129: khung có nền đặt `--vs-accent`/`--vs-on-accent` (BlockShell); không khung nào đặt ⇒ fallback = đúng giá trị
        // cũ (`bg-vs-primary text-vs-background`, kể cả mặc định của config) ngay tại chỗ dùng (R1).
        solid:
          'bg-[var(--vs-btn-bg,var(--vs-accent,var(--vs-color-primary,#7c3aed)))] text-[var(--vs-btn-fg,var(--vs-on-accent,var(--vs-color-background,#ffffff)))] [box-shadow:var(--vs-btn-ring,none)] [text-decoration-line:var(--vs-btn-decoration,none)] underline-offset-4',
        outline:
          'border border-[color:var(--vs-btn-line,currentColor)] [text-decoration-line:var(--vs-btn-decoration,none)] underline-offset-4',
        // Nền `background` ⇒ chữ `on-background` (không `--vs-color-text`: trong khung nền primary biến đó đã là màu sáng).
        inverse: 'bg-vs-background text-[var(--vs-color-on-background,#111827)]',
      },
      size: {
        md: 'min-h-11 text-vs-body',
        lg: 'min-h-12 text-vs-body',
      },
    },
    compoundVariants: [
      { variant: ['solid', 'outline'], size: 'md', class: 'px-[calc(1.25rem*var(--vs-btn-pad,1))]' },
      { variant: ['solid', 'outline'], size: 'lg', class: 'px-[calc(1.5rem*var(--vs-btn-pad,1))]' },
      { variant: 'inverse', size: 'md', class: 'px-5' },
      { variant: 'inverse', size: 'lg', class: 'px-6' },
    ],
    defaultVariants: { variant: 'solid', size: 'md' },
  },
);

export interface ButtonProps extends VariantProps<typeof button> {
  label?: string;
  target?: LinkValue;
  /** #136 — tên prop nhóm nút (`cta`), không phải `cta.label`. */
  edit?: string;
}

/** Nút-liên kết: `href` chỉ qua `ctx.resolveUrl` (#11), thiếu target ⇒ `#`. Không có `label` ⇒ không render. */
export function Button({ label, target, variant, size, edit }: ButtonProps) {
  const ctx = useRenderContext();
  const editAttrs = useEditAttrs();
  if (!label?.trim()) return null;
  return (
    <a {...editAttrs(edit)} href={target ? ctx.resolveUrl(target) : '#'} className={button({ variant, size })}>
      {label}
    </a>
  );
}

type ButtonValue = Pick<ButtonProps, 'label' | 'target'>;

export interface ButtonGroupProps {
  /** Nút đầu tiên CÓ label là nút chính, các nút sau `outline`. */
  buttons: ReadonlyArray<ButtonValue | undefined>;
  size?: ButtonProps['size'];
  /** Nút chính trên nền tối/ảnh (`inverse`). */
  inverse?: boolean;
  /** `center`: hàng nút căn giữa, kể cả các dòng sau khi xuống dòng (khối chữ căn giữa). */
  align?: 'start' | 'center';
  /** #136 — đường dẫn theo từng phần tử của `buttons`, ghép TRƯỚC khi lọc nút trống. */
  edit?: ReadonlyArray<string>;
}

export function ButtonGroup({ buttons, size, inverse = false, align = 'start', edit }: ButtonGroupProps) {
  const visible = buttons.flatMap((b, i) => (b?.label?.trim() ? [{ ...b, edit: edit?.[i] }] : []));
  if (visible.length === 0) return null;
  return (
    <div className={cx('flex flex-wrap items-center gap-3', align === 'center' && 'justify-center')}>
      {visible.map((b, i) => (
        <Button
          key={i}
          label={b.label}
          target={b.target}
          edit={b.edit}
          size={size}
          variant={i === 0 ? (inverse ? 'inverse' : 'solid') : 'outline'}
        />
      ))}
    </div>
  );
}
