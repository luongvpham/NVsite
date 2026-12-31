import type { HTMLAttributes } from 'react';
import { cn } from '../lib/cn';

/** Vẻ ngoài của một tấm nền trắng — dùng cho phần tử không phải `<div>` (vd. `<ul>`). */
export const cardClass = 'rounded-xl border border-border bg-background';

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(cardClass, className)} {...props} />;
}
