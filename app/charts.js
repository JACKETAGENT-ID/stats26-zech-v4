// MENA in Numbers — hand-drawn SVG bar charts. No libraries, no network.
// Every chart is pure SVG built from the data, so it renders identically on
// desktop and on a phone and needs no JavaScript framework to draw.

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Horizontal bars: rows of {label, value, display}. The biggest bar is amber.
export function hbars(rows, { width = 520, rowH = 30, labelW = 152, format = (v) => String(v) } = {}) {
  const max = Math.max(...rows.map((r) => Math.abs(r.value)));
  const height = rows.length * rowH + 8;
  const barMax = width - labelW - 86;
  const parts = [`<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Bar chart">`];
  rows.forEach((r, i) => {
    const y = 8 + i * rowH;
    const w = max === 0 ? 0 : (Math.abs(r.value) / max) * barMax;
    const cls = i === 0 ? 'bar top' : 'bar';
    parts.push(
      `<text class="barlab" x="0" y="${y + 15}">${esc(r.label)}</text>`,
      `<rect class="${cls}" x="${labelW}" y="${y + 3}" width="${Math.max(w, 2).toFixed(1)}" height="16" rx="3"/>`,
      `<text class="barval" x="${labelW + w + 8}" y="${y + 15}">${esc(r.display ?? format(r.value))}</text>`,
    );
  });
  parts.push('</svg>');
  return parts.join('\n');
}

// Small "value vs region average" paired bars used on country pages.
export function vsBars(items) {
  // items: [{label, value, max, display, isAvg}]
  return items
    .map((it) => {
      const pct = it.max === 0 ? 0 : Math.max(0, Math.min(100, (it.value / it.max) * 100));
      return `<div class="vsbar"><span>${esc(it.label)}</span>` +
        `<span class="track"><span class="fill${it.isAvg ? ' avg' : ''}" style="display:block;width:${pct.toFixed(1)}%"></span></span>` +
        `<strong>${esc(it.display)}</strong></div>`;
    })
    .join('\n');
}
