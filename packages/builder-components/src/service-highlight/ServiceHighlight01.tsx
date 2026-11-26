import { colorVar, radiusVar, shadowVar } from '@vsite/theme-engine';
import type { ServiceHighlightProps } from '../../generated/component-types';

// Khối giữ chỗ (skeleton) dùng màu viền của theme để nổi lên trên nền thẻ.
const placeholder = { backgroundColor: colorVar('border'), borderRadius: radiusVar };

/**
 * ServiceHighlight01 — CHỈ render skeleton (CATALOG-001 S0/R2: manifest cần file component để codegen chạy).
 * Nối dữ liệu thật qua Binding Resolver là F4 (S2). `source` chỉ mô tả cách lấy (`serviceId`), không chứa dữ liệu.
 */
export default function ServiceHighlight01(_props: ServiceHighlightProps) {
  return (
    <div
      className="grid gap-6 border p-6 md:grid-cols-2"
      style={{
        borderColor: colorVar('border'),
        backgroundColor: colorVar('surface'),
        borderRadius: radiusVar,
        boxShadow: shadowVar,
      }}
    >
      <div className="aspect-[4/3] w-full" style={placeholder} aria-hidden />
      <div>
        <div className="h-6 w-2/3" style={placeholder} aria-hidden />
        <div className="mt-3 h-4 w-1/3" style={placeholder} aria-hidden />
        <div className="mt-4 h-4 w-full" style={placeholder} aria-hidden />
        <div className="mt-2 h-4 w-5/6" style={placeholder} aria-hidden />
      </div>
    </div>
  );
}
