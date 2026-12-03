/**
 * Lớp phủ tối trên ảnh, dưới chữ. `opacity` 0–80 (%); không phải số hữu hạn ⇒ 35. Luôn kèm gradient tối thiểu ở đáy để chữ
 * sáng vẫn đọc được khi `opacity` = 0 (R8).
 */
export function Overlay({ opacity }: { opacity?: number }) {
  const pct =
    typeof opacity === 'number' && Number.isFinite(opacity)
      ? Math.min(80, Math.max(0, opacity))
      : 35;
  return (
    <>
      <div className="absolute inset-0 bg-black" style={{ opacity: pct / 100 }} />
      <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent to-60%" />
    </>
  );
}
