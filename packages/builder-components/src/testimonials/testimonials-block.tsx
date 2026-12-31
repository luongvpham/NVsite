import { colorVar, headingFontVar, radiusVar, shadowVar } from '@vsite/theme-engine';
import type { TestimonialsProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { BlockShell } from '../primitives';
import { EditorOnlyShell, shellOf } from '../shared/block-frame';
import { EmptyBlockHint } from '../shared/empty-block-hint';
import { EditableText, useEditAttrs, useInlineEdit, useItemAttrs } from '../shared/editable';

type TestimonialItem = NonNullable<TestimonialsProps['items']>[number];

/** Nhãn khối ở palette (`manifest.label`) — test so với manifest. */
const BLOCK_LABEL = 'Lời chứng thực';

/** Khớp manifest `items[].avatar.preset` (CLAUDE.md package, invariant 7) — test so với manifest. */
const AVATAR_PRESET = '96x96,cover';

const hasQuote = (item: TestimonialItem) => Boolean(item.quote?.trim());

/**
 * Khung chung của Testimonials01/02; `large`: trích dẫn lớn xếp dọc (02), không thì lưới thẻ (01).
 * Lời chứng thực do shop TỰ NHẬP — KHÔNG phải `Review`: không đọc dữ liệu đánh giá, không có số sao (CLAUDE.md gốc).
 * `quote` là text thường nhiều dòng (plan G4): in nguyên văn, giữ xuống dòng bằng `whitespace-pre-line`.
 * R2: site bỏ item thiếu `quote`, còn 0 item ⇒ không render; editor vẫn hiện item với chữ gợi ý.
 */
export function TestimonialsBlock({ heading, items, large, ...props }: TestimonialsProps & { large: boolean }) {
  const ctx = useRenderContext();
  const shell = shellOf(props);
  const visible = (items ?? [])
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => ctx.editing || hasQuote(item));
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
      <div style={{ color: colorVar('text') }}>
        {heading ? (
          <h2 className={`mb-6 text-2xl font-semibold ${large ? 'text-center' : ''}`.trim()} style={{ fontFamily: headingFontVar }}>
            <EditableText path="heading" value={heading} />
          </h2>
        ) : null}
        {visible.length === 0 ? (
          <EmptyBlockHint label={BLOCK_LABEL} />
        ) : (
          <div
            data-testimonials
            className={large ? 'mx-auto flex max-w-3xl flex-col gap-10' : 'grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'}
          >
            {visible.map(({ item, index }, i) => (
              <TestimonialCard key={i} item={item} index={index} large={large} />
            ))}
          </div>
        )}
      </div>
    </BlockShell>
  );
}

function TestimonialCard({ item, index, large }: { item: TestimonialItem; index: number; large: boolean }) {
  const itemAttrs = useItemAttrs();
  const inline = useInlineEdit();
  const path = `items.${String(index)}`;
  const name = item.name?.trim();
  const cardStyle = large
    ? undefined
    : {
        borderColor: colorVar('border'),
        backgroundColor: colorVar('surface'),
        borderRadius: radiusVar,
        boxShadow: shadowVar,
      };

  return (
    <figure {...itemAttrs(index)} className={large ? 'text-center' : 'flex flex-col gap-4 border p-5'} style={cardStyle}>
      <blockquote className={`whitespace-pre-line ${large ? 'text-xl italic md:text-2xl' : ''}`.trim()}>
        {hasQuote(item) ? (
          <EditableText path={`${path}.quote`} value={item.quote} />
        ) : (
          <span className="italic" style={{ color: colorVar('textMuted') }}>
            {inline ? (
              <EditableText path={`${path}.quote`} value={item.quote} placeholder="Chưa có lời trích" />
            ) : (
              'Chưa có lời trích'
            )}
          </span>
        )}
      </blockquote>
      {name || item.avatar ? (
        <figcaption className={`flex items-center gap-3 ${large ? 'mt-6 justify-center' : ''}`.trim()}>
          <Avatar avatar={item.avatar} name={name} edit={`${path}.avatar`} />
          {name ? (
            <span className="text-left">
              <span className="block font-semibold" style={{ fontFamily: headingFontVar }}>
                {inline ? <EditableText path={`${path}.name`} value={item.name} /> : name}
              </span>
              {item.role ? (
                <span className="block text-sm" style={{ color: colorVar('textMuted') }}>
                  <EditableText path={`${path}.role`} value={item.role} />
                </span>
              ) : null}
            </span>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

/** Ảnh đại diện qua `ctx.resolveImage` đúng preset; không có ảnh ⇒ chữ cái đầu của `name` (NFC trước để tên gõ dạng NFD không
 * mất dấu, S7); không có cả hai ⇒ không vẽ. */
function Avatar({
  avatar,
  name,
  edit,
}: {
  avatar: TestimonialItem['avatar'];
  name: string | undefined;
  edit: string;
}) {
  const ctx = useRenderContext();
  const editAttrs = useEditAttrs();
  if (avatar) {
    return (
      <img
        {...editAttrs(edit)}
        src={ctx.resolveImage(avatar.imageId, AVATAR_PRESET)}
        alt={avatar.alt ?? ''}
        className="h-12 w-12 shrink-0 rounded-full object-cover"
        loading="lazy"
      />
    );
  }
  const initial = name ? Array.from(name.normalize('NFC'))[0]?.toLocaleUpperCase('vi') : undefined;
  if (!initial) return null;
  return (
    <span
      {...editAttrs(edit)}
      data-avatar-initial
      aria-hidden
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-semibold"
      style={{ backgroundColor: colorVar('primary'), color: colorVar('background'), fontFamily: headingFontVar }}
    >
      {initial}
    </span>
  );
}
