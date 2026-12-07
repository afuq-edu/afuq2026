/* =====================================================================
   الأيقونات والشعار والرسوم البيانية (SVG خالص، تُطبع وتُصدَّر PDF كما هي)
   ===================================================================== */
'use strict';
var ICONS = {
  home:'<path d="M3 11l9-7 9 7M5 10v10h14V10"/>',
  table:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 4v16"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  report:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  log:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  users:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c2.8 0 5 2.2 5 5"/>',
  cog:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  close:'<path d="M6 6l12 12M18 6L6 18"/>',
  print:'<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
  xls:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M9.5 12l4 5M13.5 12l-4 5"/>',
  pdf:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M9.5 17v-4h1.5a1.2 1.2 0 0 1 0 2.4H9.5"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  access:'<circle cx="12" cy="4.5" r="1.8"/><path d="M5 8.5l7 1.5 7-1.5M12 10v5l-3 6M12 15l3 6"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
  shield:'<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  out:'<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
  install:'<rect x="5" y="2" width="14" height="20" rx="2.5"/><path d="M12 7v7M9 11l3 3 3-3"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  up:'<path d="M12 19V5M5 12l7-7 7 7"/>',
  down:'<path d="M12 5v14M5 12l7 7 7-7"/>',
  upload:'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  download:'<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
  eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff:'<path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.6 6.6C3.8 8.3 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 4.4-1"/>',
  alert:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  cloud:'<path d="M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.5 3.5 0 0 0 7 18z"/>',
  play:'<path d="M7 4v16l13-8z"/>',
  book:'<path d="M4 5c3-1.5 6-1.5 8 .5 2-2 5-2 8-.5v14c-3-1.5-6-1.5-8 .5-2-2-5-2-8-.5z"/><path d="M12 5.5v14"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3"/>',
  db:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'
};
function I(n, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[n] || '') + '</svg>'; }

/* شعار المنصة: نجمة ثمانية (إطار حضاري) فيها كتاب مفتوح تعلوه أعمدة بيانات صاعدة */
function emblem(c) {
  c = c || 'var(--gold)';
  return '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="' + c + '" stroke-linejoin="round" stroke-linecap="round">' +
    '<rect x="13" y="13" width="38" height="38" rx="4" stroke-width="1.8"/><rect x="13" y="13" width="38" height="38" rx="4" transform="rotate(45 32 32)" stroke-width="1.8"/>' +
    '<circle cx="32" cy="32" r="16" stroke-width="1.1" opacity=".75"/>' +
    '<path d="M20.5 42c3.6-1.8 7.6-1.8 11.5.6 3.9-2.4 7.9-2.4 11.5-.6V35c-3.6-1.8-7.6-1.8-11.5.6-3.9-2.4-7.9-2.4-11.5-.6z" stroke-width="2"/>' +
    '<path d="M32 35.6v7" stroke-width="1.5"/>' +
    '<path d="M25 31v-4M30 31v-8M35 31v-6M40 31v-11" stroke-width="2.6"/>' +
    '</g></svg>';
}

/* ---------- الرسوم ---------- */
/* أعمدة رأسية: items=[{l, v, c, t (مستهدف)}] */
function barChart(items, o) {
  o = o || {}; var W = o.w || 640, H = o.h || 240, pb = 46, pt = 18, pl = 34, pr = 12, max = o.max || 100;
  var n = Math.max(1, items.length), cw = (W - pl - pr) / n, bw = Math.min(54, cw * .56), s = '';
  for (var k = 0; k <= 4; k++) { var y = pt + (H - pt - pb) * (1 - k / 4); s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '" class="gl"/><text x="' + (pl - 6) + '" y="' + (y + 4) + '" class="ax" text-anchor="end">' + (max * k / 4) + '</text>'; }
  items.forEach(function (it, i) {
    var x = W - pr - cw * (i + .5), v = it.v == null ? 0 : it.v, h = (H - pt - pb) * Math.min(v, max) / max, y = H - pb - h;
    s += '<rect x="' + (x - bw / 2) + '" y="' + y + '" width="' + bw + '" height="' + Math.max(h, 0) + '" rx="6" fill="' + (it.c || 'var(--gold)') + '" class="bar"><title>' + esc(it.l) + ': ' + fx(it.v) + '</title></rect>';
    s += '<text x="' + x + '" y="' + (y - 6) + '" class="vl" text-anchor="middle">' + (it.v == null ? '—' : fx(it.v)) + '</text>';
    if (it.t != null) { var ty = H - pb - (H - pt - pb) * it.t / max; s += '<line x1="' + (x - bw / 2 - 6) + '" x2="' + (x + bw / 2 + 6) + '" y1="' + ty + '" y2="' + ty + '" class="tg"><title>المستهدف ' + it.t + '</title></line>'; }
    s += lbl(x, H - pb + 18, it.l, cw);
  });
  return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" role="img">' + s + '</svg>';
}
function lbl(x, y, t, cw) {
  t = String(t); var words = t.split(' ');
  if (t.length * 7 > cw && words.length > 1) { var h = Math.ceil(words.length / 2); return '<text x="' + x + '" y="' + y + '" class="ax" text-anchor="middle">' + esc(words.slice(0, h).join(' ')) + '</text><text x="' + x + '" y="' + (y + 14) + '" class="ax" text-anchor="middle">' + esc(words.slice(h).join(' ')) + '</text>'; }
  return '<text x="' + x + '" y="' + y + '" class="ax" text-anchor="middle">' + esc(t) + '</text>';
}
/* أعمدة مجمّعة: cats=[label], series=[{n, c, v:[...]}] */
function groupChart(cats, series, o) {
  o = o || {}; var W = o.w || 640, H = o.h || 250, pb = 46, pt = 18, pl = 34, pr = 12, max = o.max || 100;
  var n = Math.max(1, cats.length), cw = (W - pl - pr) / n, gw = cw * .74, bw = gw / Math.max(1, series.length), s = '';
  for (var k = 0; k <= 4; k++) { var y = pt + (H - pt - pb) * (1 - k / 4); s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '" class="gl"/><text x="' + (pl - 6) + '" y="' + (y + 4) + '" class="ax" text-anchor="end">' + (max * k / 4) + '</text>'; }
  cats.forEach(function (c, i) {
    var cx = W - pr - cw * (i + .5);
    series.forEach(function (se, j) {
      var v = se.v[i]; if (v == null) return; var h = (H - pt - pb) * Math.min(v, max) / max, x = cx + gw / 2 - bw * (j + 1);
      s += '<rect x="' + (x + 1) + '" y="' + (H - pb - h) + '" width="' + Math.max(bw - 2, 2) + '" height="' + h + '" rx="3" fill="' + se.c + '" class="bar"><title>' + esc(se.n + ' · ' + c) + ': ' + fx(v) + '</title></rect>';
    });
    s += lbl(cx, H - pb + 18, c, cw);
  });
  return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img">' + s + '</svg>' + legend(series);
}
/* خطوط: labels=[...], series=[{n,c,v:[...]}] */
function lineChart(labels, series, o) {
  o = o || {}; var W = o.w || 640, H = o.h || 240, pb = 34, pt = 16, pl = 34, pr = 18, min = o.min == null ? 0 : o.min, max = o.max || 100, s = '';
  var n = labels.length, step = n > 1 ? (W - pl - pr - 20) / (n - 1) : 0;
  function X(i) { return n > 1 ? W - pr - 10 - step * i : (W + pl) / 2; }
  function Y(v) { return pt + (H - pt - pb) * (1 - (v - min) / (max - min)); }
  for (var k = 0; k <= 4; k++) { var vv = min + (max - min) * k / 4, y = Y(vv); s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '" class="gl"/><text x="' + (pl - 6) + '" y="' + (y + 4) + '" class="ax" text-anchor="end">' + fx(vv, 0) + '</text>'; }
  labels.forEach(function (l, i) { s += '<text x="' + X(i) + '" y="' + (H - 10) + '" class="ax" text-anchor="middle">' + esc(l) + '</text>'; });
  series.forEach(function (se) {
    var pts = []; se.v.forEach(function (v, i) { if (v != null) pts.push([X(i), Y(Math.max(min, Math.min(max, v))), v]); });
    if (pts.length > 1) s += '<polyline points="' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '" fill="none" stroke="' + se.c + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" class="ln"/>';
    pts.forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="' + se.c + '" class="pt"><title>' + esc(se.n) + ': ' + fx(p[2]) + '</title></circle>'; });
  });
  return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img">' + s + '</svg>' + (series.length > 1 || o.leg ? legend(series) : '');
}
function legend(series) { return '<div class="legend">' + series.map(function (s) { return '<span><i style="background:' + s.c + '"></i>' + esc(s.n) + '</span>'; }).join('') + '</div>'; }
/* أشرطة مكدّسة 100% لتوزيع المستويات: rows=[{l, d:{a..e}}] */
function stackRows(rows) {
  return '<div class="stack">' + rows.map(function (r) {
    var t = 0; LV.forEach(function (l) { t += num(r.d[l.k]); });
    return '<div class="st-row"><b>' + esc(r.l) + '</b><div class="st-bar">' + (t ? LV.map(function (l) { var p = num(r.d[l.k]) / t * 100; return p ? '<i style="width:' + p + '%;background:' + l.c + '" title="' + l.n + ': ' + fx(p) + '%">' + (p >= 7 ? fx(p, 0) + '%' : '') + '</i>' : ''; }).join('') : '<em>لا بيانات</em>') + '</div></div>';
  }).join('') + '<div class="legend">' + LV.map(function (l) { return '<span><i style="background:' + l.c + '"></i>' + l.n + ' (' + l.r + ')</span>'; }).join('') + '</div></div>';
}
/* حلقة نسبة */
function ring(v, c, sz, lbl2) {
  sz = sz || 92; var r = sz / 2 - 7, C = 2 * Math.PI * r, p = v == null ? 0 : Math.max(0, Math.min(100, v));
  return '<svg class="ring" viewBox="0 0 ' + sz + ' ' + sz + '" width="' + sz + '" height="' + sz + '"><circle cx="' + sz / 2 + '" cy="' + sz / 2 + '" r="' + r + '" class="rg-bg" stroke-width="8" fill="none"/>' +
    '<circle cx="' + sz / 2 + '" cy="' + sz / 2 + '" r="' + r + '" stroke="' + c + '" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="' + (C * p / 100) + ' ' + C + '" transform="rotate(-90 ' + sz / 2 + ' ' + sz / 2 + ')"/>' +
    '<text x="50%" y="' + (lbl2 ? '46%' : '54%') + '" text-anchor="middle" class="rg-v">' + (v == null ? '—' : fx(v, 0) + '%') + '</text>' + (lbl2 ? '<text x="50%" y="66%" text-anchor="middle" class="rg-l">' + lbl2 + '</text>' : '') + '</svg>';
}
/* خط صغير */
function spark(vals, c) {
  var v = vals.filter(function (x) { return x != null; }); if (v.length < 2) return '';
  var W = 120, H = 34, mn = Math.min.apply(0, v) - 2, mx = Math.max.apply(0, v) + 2, n = vals.length, s = [];
  vals.forEach(function (x, i) { if (x != null) s.push((W - 4 - (W - 8) * i / (n - 1)) + ',' + (H - 4 - (H - 8) * (x - mn) / (mx - mn || 1))); });
  return '<svg class="spark" viewBox="0 0 ' + W + ' ' + H + '"><polyline points="' + s.join(' ') + '" fill="none" stroke="' + c + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}
/* لون الخلية حسب القيمة والمستهدف */
function heat(v, t) { if (v == null) return ''; var s = stat(v, t); return ' class="h-' + s + '"'; }
