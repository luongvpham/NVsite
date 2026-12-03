import { colorVar, radiusVar } from '@vsite/theme-engine';
import type { CSSProperties } from 'react';
import type { HeroProps } from '../../generated/component-types';
import { useRenderContext } from '../context';
import { sanitizeRichText } from '../sanitize-html';

type HeroButton = NonNullable<HeroProps['cta']>;

/** Dòng chữ nhỏ trên tiêu đề; trống hoặc chỉ khoảng trắng ⇒ không có thẻ (S4). */
export function HeroEyebrow({ eyebrow }: { eyebrow: HeroProps['eyebrow'] }) {
  return eyebrow?.trim() ? <p className="mb-2 text-sm font-medium uppercase tracking-wide">{eyebrow}</p> : null;
}

/**
 * `subtitle` là richText (profile `inline`, khớp manifest): sanitize rồi mới chèn HTML. Chuỗi thường (dữ liệu cũ, R8) đi
 * qua nguyên chữ. Rỗng sau sanitize ⇒ không có thẻ.
 */
export function HeroSubtitle({ subtitle }: { subtitle: HeroProps['subtitle'] }) {
  const safe = subtitle ? sanitizeRichText(subtitle, 'inline').trim() : '';
  // HTML đã sanitize theo profile 'inline'.
  return safe ? <p className="mt-2 text-lg" dangerouslySetInnerHTML={{ __html: safe }} /> : null;
}

/**
 * Nút `cta` rồi `cta2`. Nút không có `label` bị ẩn; nút hiện đầu tiên là nút chính (nền primary), nút còn lại chỉ có viền —
 * nên chỉ có `cta2` thì nó vẫn là nút chính. Liên kết qua `ctx.resolveUrl`, thiếu target ⇒ '#'.
 */
export function HeroButtons({ cta, cta2 }: Pick<HeroProps, 'cta' | 'cta2'>) {
  const ctx = useRenderContext();
  const buttons = [cta, cta2].filter((b): b is HeroButton => Boolean(b?.label));
  const anchors = buttons.map((button, i) => (
    <a
      key={i}
      href={button.target ? ctx.resolveUrl(button.target) : '#'}
      className="mt-4 inline-block px-4 py-2"
      style={buttonStyle(i === 0)}
    >
      {button.label}
    </a>
  ));
  // Một nút: giữ nguyên markup cũ. Hai nút: gói lại để đứng cạnh nhau (cả trong cột flex của Hero02).
  return anchors.length > 1 ? <div className="flex flex-wrap items-start gap-3">{anchors}</div> : <>{anchors}</>;
}

function buttonStyle(primary: boolean): CSSProperties {
  return primary
    ? { backgroundColor: colorVar('primary'), color: colorVar('background'), borderRadius: radiusVar }
    : { border: '1px solid currentColor', borderRadius: radiusVar };
}
