import type { CSSProperties, ReactNode } from 'react';
import { Container } from './container';

export interface ChromeShellProps {
  as: 'header' | 'footer';
  /** Màu nền/viền của header/footer (biến theme, inline) — không phải class đè lên Container. */
  style?: CSSProperties;
  children?: ReactNode;
}

/**
 * Header/footer của Shop Site (nằm ngoài Component Tree): dùng cùng `Container` mặc định (`xl` + gutter) với khối để mép
 * logo/menu/footer thẳng với mép nội dung (#124).
 */
export function ChromeShell({ as: Tag, style, children }: ChromeShellProps) {
  return (
    <Tag data-vs-chrome="" style={style}>
      <Container>{children}</Container>
    </Tag>
  );
}
