import { colorVar, headingFontVar, radiusVar } from '@vsite/theme-engine';

// Khối giữ chỗ dùng màu viền của theme để nổi lên trên nền.
const placeholder = { backgroundColor: colorVar('border'), borderRadius: radiusVar };

interface BlockStubProps {
  /** Variant key — chỉ để đánh dấu khung trong editor/test. */
  variant: string;
  heading?: string;
  /** Số ô giữ chỗ; thiếu/0 thì vẫn vẽ 1 ô để khối mới thả (props rỗng) có chiều cao. */
  count?: number;
  layout: 'grid' | 'row' | 'stack' | 'split' | 'band';
}

const LAYOUT_CLASS: Record<BlockStubProps['layout'], string> = {
  grid: 'grid gap-4 md:grid-cols-3',
  row: 'flex flex-wrap gap-4',
  stack: 'flex flex-col gap-4',
  split: 'grid gap-6 md:grid-cols-2',
  band: 'flex flex-col items-center gap-4',
};

/**
 * Khung tạm cho các khối C1 (WEBSITE-009 R3): manifest cần file component để codegen chạy. Render thật ở S1 (F1–F3).
 * Chỉ in `heading` (text thường) — KHÔNG in richText (phải qua sanitizeRichText đúng profile) hay ảnh (phải qua
 * ctx.resolveImage đúng preset); không window/document, không state (#23).
 */
export function BlockStub({ variant, heading, count, layout }: BlockStubProps) {
  const cells = Math.max(1, Math.min(count ?? 0, 6));
  return (
    <section data-stub={variant} className="px-6 py-8" style={{ color: colorVar('text') }}>
      {heading ? (
        <h2 className="mb-4 text-2xl font-semibold" style={{ fontFamily: headingFontVar }}>
          {heading}
        </h2>
      ) : null}
      <div className={LAYOUT_CLASS[layout]}>
        {Array.from({ length: cells }, (_, i) => (
          <div key={i} className="h-24 min-w-[8rem] flex-1" style={placeholder} aria-hidden />
        ))}
      </div>
    </section>
  );
}
