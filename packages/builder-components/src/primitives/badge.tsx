import { frameColorVars } from '@vsite/theme-engine';
import type { CSSProperties, ReactNode } from 'react';

const TONE = {
  default: 'border border-vs-border bg-vs-surface text-vs-text',
  primary: 'bg-vs-primary text-vs-background',
} as const;

/** Badge mặc định nền `surface` ⇒ đọc `text-vs-text` theo `on-surface` (#129), không theo khung nền primary bao ngoài. */
const SURFACE_FRAME = frameColorVars('surface') as CSSProperties;

export function Badge({
  tone = 'default',
  children,
}: {
  tone?: keyof typeof TONE;
  children?: ReactNode;
}) {
  const key = Object.hasOwn(TONE, tone) ? tone : 'default';
  const cls = TONE[key];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-vs-small font-medium ${cls}`}
      style={key === 'default' ? SURFACE_FRAME : undefined}
    >
      {children}
    </span>
  );
}
