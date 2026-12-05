import { colorVar, headingFontVar } from '@vsite/theme-engine';
import type { StatsProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { BlockShell } from '../primitives';
import { EditorOnlyShell, shellOf } from '../shared/block-frame';
import { EmptyBlockHint } from '../shared/empty-block-hint';

type StatItem = NonNullable<StatsProps['items']>[number];

/** Nhãn khối ở palette (`manifest.label`) — test so với manifest. */
const BLOCK_LABEL = 'Chỉ số';

const hasValue = (item: StatItem) => Boolean(item.value?.trim());

/**
 * Stats01 — hàng chỉ số. `value` là text (vd. "10+", plan G4), in nguyên văn.
 * R2: site bỏ item thiếu `value`, còn 0 item ⇒ không render; editor vẫn hiện item với chữ gợi ý.
 */
export default function Stats01({ heading, items, ...props }: StatsProps) {
  const ctx = useRenderContext();
  const shell = shellOf(props);
  const visible = (items ?? []).filter((item) => ctx.editing || hasValue(item));
  // Site: 0 item ⇒ không render (R2). Editor: giữ tiêu đề đã gõ, khung gợi ý thay chỗ danh sách (S1, như FeatureGrid).
  if (visible.length === 0 && !ctx.editing) return null;
  if (visible.length === 0 && !heading) {
    return (
      <EditorOnlyShell shell={shell}>
        <EmptyBlockHint label={BLOCK_LABEL} />
      </EditorOnlyShell>
    );
  }

  return (
    <BlockShell {...shell}>
      <div className="text-center" style={{ color: colorVar('text') }}>
        {heading ? (
          <h2 className="mb-6 text-2xl font-semibold" style={{ fontFamily: headingFontVar }}>
            {heading}
          </h2>
        ) : null}
        {visible.length === 0 ? (
          <EmptyBlockHint label={BLOCK_LABEL} />
        ) : (
          <div className="flex flex-wrap justify-center gap-8">
            {visible.map((item, i) => (
              <div key={i} data-stat className="min-w-[8rem] flex-1">
                <div className="text-4xl font-bold" style={{ fontFamily: headingFontVar, color: colorVar('primary') }}>
                  {hasValue(item) ? (
                    item.value
                  ) : (
                    <span className="text-base font-normal italic" style={{ color: colorVar('textMuted') }}>
                      Chưa có con số
                    </span>
                  )}
                </div>
                {item.label ? (
                  <div className="mt-1 text-sm" style={{ color: colorVar('textMuted') }}>
                    {item.label}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </BlockShell>
  );
}
