// Hand-drawn SVG charts for HearthLedger: no chart library, no network.
// donutChart(entries, size) and barsChart(months) return SVG strings.

(function () {
  'use strict';

  var PALETTE = ['#234434', '#c96f4a', '#e8a13c', '#7a9b76', '#5b7fa6',
    '#a86a92', '#8a7d4b', '#4f7d7a', '#b08954', '#6b6b8d', '#9c6644'];

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // Donut of category shares. entries: [{label, value, color}]
  function donutChart(entries, size) {
    size = size || 220;
    var total = 0, i;
    for (i = 0; i < entries.length; i++) total += entries[i].value;
    if (total <= 0) return '<p class="muted">No spending in this month yet.</p>';
    var cx = size / 2, cy = size / 2, r = size / 2 - 14, inner = r - 34;
    var start = -Math.PI / 2, parts = [];
    for (i = 0; i < entries.length; i++) {
      var frac = entries[i].value / total;
      var end = start + frac * Math.PI * 2;
      var large = frac > 0.5 ? 1 : 0;
      var x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start);
      var x2 = cx + r * Math.cos(end), y2 = cy + r * Math.sin(end);
      var xi1 = cx + inner * Math.cos(end), yi1 = cy + inner * Math.sin(end);
      var xi2 = cx + inner * Math.cos(start), yi2 = cy + inner * Math.sin(start);
      var color = entries[i].color || PALETTE[i % PALETTE.length];
      parts.push('<path d="M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
        ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) +
        ' L ' + xi1.toFixed(1) + ' ' + yi1.toFixed(1) +
        ' A ' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + xi2.toFixed(1) + ' ' + yi2.toFixed(1) +
        ' Z" fill="' + color + '"><title>' + esc(entries[i].label) + ': $' +
        entries[i].value.toFixed(2) + '</title></path>');
      start = end;
    }
    var legend = entries.map(function (e, idx) {
      return '<li><span class="swatch" style="background:' + (e.color || PALETTE[idx % PALETTE.length]) +
        '"></span>' + esc(e.label) + ' <b>$' + e.value.toFixed(0) + '</b> (' +
        Math.round(e.value / total * 100) + '%)</li>';
    }).join('');
    return '<div class="donut-wrap"><svg viewBox="0 0 ' + size + ' ' + size +
      '" width="' + size + '" height="' + size + '" role="img" aria-label="Spending by category donut chart">' +
      parts.join('') +
      '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" class="donut-total">$' +
      total.toLocaleString('en-US', { maximumFractionDigits: 0 }) + '</text>' +
      '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" class="donut-label">spent</text>' +
      '</svg><ul class="legend">' + legend + '</ul></div>';
  }

  // Grouped bars: months: [{label, income, spending}], values in dollars.
  function barsChart(months) {
    var W = 640, H = 260, padL = 52, padB = 30, padT = 14;
    var max = 0, i;
    for (i = 0; i < months.length; i++) max = Math.max(max, months[i].income, months[i].spending);
    max = Math.ceil(max / 2000) * 2000;
    var innerW = W - padL - 16, innerH = H - padT - padB;
    var groupW = innerW / months.length, barW = Math.min(34, groupW / 3);
    var out = ['<svg viewBox="0 0 ' + W + ' ' + H + '" class="bars" role="img" aria-label="Monthly income versus spending bar chart">'];
    for (var g = 0; g <= 4; g++) {
      var y = padT + innerH - innerH * g / 4;
      out.push('<line x1="' + padL + '" y1="' + y + '" x2="' + (W - 16) + '" y2="' + y + '" class="gridline"/>');
      out.push('<text x="' + (padL - 8) + '" y="' + (y + 4) + '" text-anchor="end" class="axis">$' + (max * g / 4 / 1000) + 'k</text>');
    }
    months.forEach(function (m, idx) {
      var gx = padL + idx * groupW + groupW / 2;
      var ih = innerH * m.income / max, sh = innerH * m.spending / max;
      out.push('<rect x="' + (gx - barW - 3) + '" y="' + (padT + innerH - ih) + '" width="' + barW + '" height="' + ih.toFixed(1) + '" rx="3" fill="#234434"><title>' + esc(m.label) + ' income $' + m.income.toLocaleString() + '</title></rect>');
      out.push('<rect x="' + (gx + 3) + '" y="' + (padT + innerH - sh) + '" width="' + barW + '" height="' + sh.toFixed(1) + '" rx="3" fill="#c96f4a"><title>' + esc(m.label) + ' spending $' + m.spending.toLocaleString() + '</title></rect>');
      out.push('<text x="' + gx + '" y="' + (H - 10) + '" text-anchor="middle" class="axis">' + esc(m.label) + '</text>');
    });
    out.push('</svg>');
    out.push('<p class="chart-key"><span class="swatch" style="background:#234434"></span> Income &nbsp; <span class="swatch" style="background:#c96f4a"></span> Spending</p>');
    return out.join('');
  }

  // Ring showing a goal's progress: pct 0..1.
  function progressRing(pct, size) {
    size = size || 96;
    var r = (size / 2) - 7, c = 2 * Math.PI * r;
    var off = c * (1 - Math.max(0, Math.min(1, pct)));
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" class="ring" role="img" aria-label="' + Math.round(pct * 100) + ' percent saved">' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" class="ring-bg"/>' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" class="ring-fg" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/>' +
      '<text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" class="ring-text">' + Math.round(pct * 100) + '%</text></svg>';
  }

  window.HearthCharts = { donutChart: donutChart, barsChart: barsChart, progressRing: progressRing, PALETTE: PALETTE };
})();
