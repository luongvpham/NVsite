/**
 * Lớp phủ tối trên ảnh, dưới chữ. `opacity` 0–80 (%); không phải số hữu hạn ⇒ 35. Luôn kèm gradient tối thiểu phủ cả khối
 * (đáy 70% → giữa 50% → đỉnh 45% đen) để chữ sáng vẫn đọc được khi `opacity` = 0 trên ảnh rất sáng (R8; số đo ở changelog WEBSITE-010
 * T6, `apps/lab/scripts/contrast.mjs`).
 */
export function Overlay({ opacity }: { opacity?: number }) {
  const pct =
    typeof opacity === 'number' && Number.isFinite(opacity)
      ? Math.min(80, Math.max(0, opacity))
      : 35;
  return (
    <>
      <div className="absolute inset-0 bg-black" style={{ opacity: pct / 100 }} />
      <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/50 to-black/45" />
    </>
  );
}
