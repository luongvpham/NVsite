import type { ReactNode } from 'react';

const TONE = {
  default: 'border border-vs-border bg-vs-surface text-vs-text',
  primary: 'bg-vs-primary text-vs-background',
} as const;

export function Badge({
  tone = 'default',
  children,
}: {
  tone?: keyof typeof TONE;
  children?: ReactNode;
}) {
  const cls = Object.hasOwn(TONE, tone) ? TONE[tone] : TONE.default;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-vs-small font-medium ${cls}`}
    >
      {children}
    </span>
  );
}
