import { headingFontVar } from '@vsite/theme-engine';
import type { ServiceGridProps } from '../../generated/component-types';
import { isResolvedEmpty, resolveBinding } from '../binding/resolve-binding';
import { useRenderContext } from '../context';
import { BlockShell } from '../primitives';
import { EditorOnlyShell, shellOf } from '../shared/block-frame';
import { HintFrame } from '../shared/empty-block-hint';
import { EditableText } from '../shared/editable';
import { GroupCard, ServiceCard } from './service-card';

const GRID_COLS_CLASS: Record<number, string> = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' };

/**
 * ServiceGrid01 — dữ liệu bind sống (CATALOG-001, #119): `ctx.bindingData` + `resolveBinding`.
 * Rỗng ⇒ site công khai trả `null` (#121); editor/preview (`ctx.editing`) hiện khung gợi ý.
 */
export default function ServiceGrid01({ heading, source, showPrice, columns, ...props }: ServiceGridProps) {
  const ctx = useRenderContext();
  const shell = shellOf(props);
  const resolved = resolveBinding(source, ctx.bindingData, { shopId: '', locale: ctx.locale });

  if (isResolvedEmpty(resolved)) {
    return (
      <EditorOnlyShell shell={shell}>
        <HintFrame>
          {source ? 'Chưa có dịch vụ nào khớp với nguồn dữ liệu của khối này.' : 'Chọn nguồn dữ liệu cho khối dịch vụ.'}
        </HintFrame>
      </EditorOnlyShell>
    );
  }

  return (
    <BlockShell {...shell}>
      <div>
        {heading ? (
          <h2 className="mb-4 text-2xl font-semibold" style={{ fontFamily: headingFontVar }}>
            <EditableText path="heading" value={heading} />
          </h2>
        ) : null}
        <div className={`grid gap-4 ${GRID_COLS_CLASS[columns ?? 3]}`}>
          {resolved.source === 'Service'
            ? resolved.services.map((s) => <ServiceCard key={s.id} service={s} showPrice={showPrice ?? true} />)
            : resolved.groups.map((g) => <GroupCard key={g.id} group={g} />)}
        </div>
      </div>
    </BlockShell>
  );
}
