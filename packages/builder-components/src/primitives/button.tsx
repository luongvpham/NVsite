import { cva, type VariantProps } from 'class-variance-authority';
import type { LinkValue } from '../../meta/value-shapes';
import { useRenderContext } from '../context';

/** Mỗi tổ hợp ra chuỗi class đầy đủ, không hai class cùng thuộc tính (R7). Cao ≥ 44px (`min-h-11`) để chạm được. */
const button = cva(
  'inline-flex items-center justify-center gap-2 rounded-vs text-center font-medium wrap-anywhere transition-opacity hover:opacity-90',
  {
    variants: {
      variant: {
        solid: 'bg-vs-primary text-vs-background',
        outline: 'border border-current',
        inverse: 'bg-vs-background text-vs-text',
      },
      size: {
        md: 'min-h-11 px-5 text-vs-body',
        lg: 'min-h-12 px-6 text-vs-body',
      },
    },
    defaultVariants: { variant: 'solid', size: 'md' },
  },
);

export interface ButtonProps extends VariantProps<typeof button> {
  label?: string;
  target?: LinkValue;
}

/** Nút-liên kết: `href` chỉ qua `ctx.resolveUrl` (#11), thiếu target ⇒ `#`. Không có `label` ⇒ không render. */
export function Button({ label, target, variant, size }: ButtonProps) {
  const ctx = useRenderContext();
  if (!label?.trim()) return null;
  return (
    <a href={target ? ctx.resolveUrl(target) : '#'} className={button({ variant, size })}>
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
}

export function ButtonGroup({ buttons, size, inverse = false }: ButtonGroupProps) {
  const visible = buttons.filter((b): b is ButtonValue => Boolean(b?.label?.trim()));
  if (visible.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-3">
      {visible.map((b, i) => (
        <Button
          key={i}
          label={b.label}
          target={b.target}
          size={size}
          variant={i === 0 ? (inverse ? 'inverse' : 'solid') : 'outline'}
        />
      ))}
    </div>
  );
}
