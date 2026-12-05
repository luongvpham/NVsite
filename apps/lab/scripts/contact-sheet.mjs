// Contact sheet của `shoot.mjs` (#126): một trang HTML tĩnh, mỗi hàng một (khối · fixture), mỗi cột một (khung · theme).
// Ô có tràn ngang / console error viền đỏ kèm lý do. Ảnh tham chiếu tương đối nên mở thẳng file là xem được.
import { writeFileSync } from 'node:fs';
import path from 'node:path';

const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

/** Lỗi của một ảnh chụp (rỗng nếu sạch). */
export function problemsOf(shot) {
  const out = [];
  for (const o of shot.overflow)
    out.push(`tràn ngang ${o.el}: ${o.scrollWidth} > ${o.clientWidth}`);
  for (const c of shot.console) out.push(`console.${c.type}: ${c.text}`);
  return out;
}

/**
 * @param {string} dir thư mục `.shots/`
 * @param {{ generatedAt: string, shots: Array<{ row: string, column: string, file: string | null, overflow: any[], console: any[], empty: boolean }> }} report
 */
export function writeContactSheet(dir, report) {
  const rows = [...new Set(report.shots.map((s) => s.row))];
  const columns = [...new Set(report.shots.map((s) => s.column))];
  const byKey = new Map(report.shots.map((s) => [`${s.row}|${s.column}`, s]));
  const bad = report.shots.filter((s) => problemsOf(s).length > 0).length;
  const load = report.load ?? [];
  const loadUnknown = load.reduce((n, l) => n + l.unknown.length, 0);
  const loadKnown = load.reduce((n, l) => n + l.console.length - l.unknown.length, 0);

  const cell = (shot) => {
    if (!shot) return '<td class="none">—</td>';
    const problems = problemsOf(shot);
    const img = shot.file
      ? `<a href="${esc(shot.file)}"><img loading="lazy" src="${esc(shot.file)}" alt=""></a>`
      : '<div class="empty">(không render gì)</div>';
    const list = problems.length
      ? `<ul>${problems.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>`
      : '';
    return `<td class="${problems.length ? 'bad' : 'ok'}">${img}${list}</td>`;
  };

  const html = `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><title>Contact sheet — vsite lab</title>
<style>
  body { font: 13px/1.4 system-ui, sans-serif; margin: 16px; color: #0f172a; background: #f8fafc; }
  h1 { font-size: 18px; margin: 0 0 4px; }
  .meta { color: #475569; margin-bottom: 12px; }
  table { border-collapse: separate; border-spacing: 8px; }
  th { position: sticky; top: 0; background: #f8fafc; text-align: left; font-weight: 600; padding: 4px; z-index: 1; }
  th.row { position: sticky; left: 0; vertical-align: top; max-width: 160px; word-break: break-word; }
  td { vertical-align: top; background: #fff; border: 2px solid #e2e8f0; padding: 4px; }
  td.bad { border-color: #dc2626; background: #fef2f2; }
  td img { display: block; width: 260px; height: auto; max-height: 520px; object-fit: contain; object-position: top; }
  td ul { margin: 4px 0 0; padding-left: 16px; color: #b91c1c; max-width: 260px; }
  .empty, .none { color: #94a3b8; width: 260px; padding: 8px 0; text-align: center; }
</style></head><body>
<h1>Contact sheet — vsite lab</h1>
<div class="meta">${esc(report.generatedAt)} · ${report.shots.length} ảnh · <strong>${bad}</strong> ô có lỗi (viền đỏ)
 · lúc nạp trang: ${loadUnknown} lỗi lạ, ${loadKnown} cảnh báo đã biết (xem report.json)</div>
<table>
<thead><tr><th></th>${columns.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead>
<tbody>
${rows.map((r) => `<tr><th class="row">${esc(r)}</th>${columns.map((c) => cell(byKey.get(`${r}|${c}`))).join('')}</tr>`).join('\n')}
</tbody></table></body></html>
`;
  const file = path.join(dir, 'contact-sheet.html');
  writeFileSync(file, html);
  return file;
}
