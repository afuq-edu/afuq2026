/* منصة واحة العلم · الرسوم البيانية (SVG/HTML بلا مكتبات). كلها تُرسم من البيانات المدخلة فقط. */
'use strict';
var PAL = ['#6B7A2E', '#C9A227', '#234A86', '#B07A3B', '#8A9A5B', '#D9BE6A', '#56708A', '#A8746B'];
function noData(msg) { return '<div class="nodata">' + I('info') + (msg || 'لا توجد بيانات كافية لهذا الرسم بعد.') + '</div>'; }
/* أعمدة أفقية: items [{l, v, n, sub}] */
function hbars(items, o) {
  o = o || {}; items = items.filter(function (x) { return x.v != null && isFinite(x.v); });
  if (!items.length) return noData();
  var mx = o.max || Math.max.apply(null, items.map(function (x) { return x.v; })) || 1;
  return '<div class="hb">' + items.map(function (x, i) {
    var w = Math.max(2, Math.min(100, x.v / mx * 100)), c = o.tone ? (x.v >= (o.good || 80) ? 'ok' : x.v >= (o.mid || 60) ? 'mid' : 'low') : '';
    return '<div class="hbr"><span class="hl" title="' + esc(x.l) + '">' + esc(x.l) + '</span><i><em class="' + c + '" style="width:' + w + '%;' + (c ? '' : 'background:' + (o.color || PAL[i % PAL.length])) + '"></em>' + (o.target ? '<u style="inset-inline-start:' + Math.min(100, o.target / mx * 100) + '%"></u>' : '') + '</i><b>' + (o.unit === '%' ? pc(x.v) : r1(x.v)) + (x.n != null ? '<small> ن=' + x.n + '</small>' : '') + '</b></div>';
  }).join('') + '</div>';
}
/* أعمدة رأسية لسلسلة زمنية */
function vcols(items, o) {
  o = o || {}; if (!items.length || items.every(function (x) { return !x.v; })) return noData();
  var W = 560, H = 200, pb = 34, pt = 14, mx = Math.max.apply(null, items.map(function (x) { return x.v || 0; })) || 1, bw = (W - 20) / items.length;
  var g = items.map(function (x, i) {
    var h = (x.v || 0) / mx * (H - pb - pt), xx = 10 + (items.length - 1 - i) * bw + bw * .18, y = H - pb - h;
    return '<rect x="' + xx + '" y="' + y + '" width="' + bw * .64 + '" height="' + Math.max(h, 0) + '" rx="5" fill="' + (o.color || PAL[0]) + '"/><text x="' + (xx + bw * .32) + '" y="' + (y - 4) + '" class="tv">' + (x.v ? (o.unit === '%' ? r1(x.v) + '٪' : x.v) : '') + '</text><text x="' + (xx + bw * .32) + '" y="' + (H - 12) + '" class="tl">' + esc(x.l) + '</text>';
  }).join('');
  return '<svg class="ch" viewBox="0 0 ' + W + ' ' + H + '"><line x1="0" x2="' + W + '" y1="' + (H - pb) + '" y2="' + (H - pb) + '" class="ax"/>' + g + '</svg>';
}
/* خطوط: series [{name, pts:[{l, v}]}] بنفس تسميات المحور */
function lines(series, labels, o) {
  o = o || {}; if (!labels.length || series.every(function (s) { return s.pts.every(function (p) { return p == null; }); })) return noData();
  var W = 560, H = 220, pl = 30, pr = 10, pb = 34, pt = 14, mx = o.max || 100;
  var x = function (i) { return pl + (labels.length === 1 ? (W - pl - pr) / 2 : (labels.length - 1 - i) * (W - pl - pr) / (labels.length - 1)); }, y = function (v) { return H - pb - v / mx * (H - pb - pt); };
  var grid = [0, 25, 50, 75, 100].map(function (v) { return '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(v / 100 * mx) + '" y2="' + y(v / 100 * mx) + '" class="gr"/><text x="' + (pl - 4) + '" y="' + (y(v / 100 * mx) + 4) + '" class="ty">' + Math.round(v / 100 * mx) + '</text>'; }).join('');
  var g = series.map(function (s, si) {
    var pts = s.pts.map(function (v, i) { return v == null ? null : [x(i), y(v), v]; }).filter(Boolean), c = PAL[si % PAL.length];
    return '<polyline fill="none" stroke="' + c + '" stroke-width="2.6" points="' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '"/>' + pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="' + c + '"><title>' + esc(s.name) + ': ' + r1(p[2]) + '</title></circle>'; }).join('');
  }).join('');
  var lab = labels.map(function (l, i) { return '<text x="' + x(i) + '" y="' + (H - 12) + '" class="tl">' + esc(l) + '</text>'; }).join('');
  return '<svg class="ch" viewBox="0 0 ' + W + ' ' + H + '">' + grid + g + lab + '</svg>' + legend(series.map(function (s) { return s.name; }));
}
function legend(names) { return names.length > 1 ? '<div class="lg">' + names.map(function (n, i) { return '<span><i style="background:' + PAL[i % PAL.length] + '"></i>' + esc(n) + '</span>'; }).join('') + '</div>' : ''; }
/* باريتو: items [{l, v}] تُرتب تنازليًا مع خط التراكم */
function pareto(items) {
  items = items.filter(function (x) { return x.v > 0; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 12);
  if (!items.length) return noData();
  var tot = sum(items.map(function (x) { return x.v; })), W = 560, H = 240, pl = 26, pr = 34, pb = 78, pt = 14, mx = items[0].v, bw = (W - pl - pr) / items.length, acc = 0, pts = [];
  var g = items.map(function (x, i) {
    var h = x.v / mx * (H - pb - pt), xx = pl + (items.length - 1 - i) * bw; acc += x.v; var cy = H - pb - acc / tot * (H - pb - pt); pts.push([xx + bw / 2, cy, acc / tot * 100]);
    return '<rect x="' + (xx + bw * .12) + '" y="' + (H - pb - h) + '" width="' + bw * .76 + '" height="' + h + '" rx="4" fill="' + (acc / tot <= .8 || i === 0 ? PAL[0] : PAL[2]) + '"/><text x="' + (xx + bw / 2) + '" y="' + (H - pb - h - 4) + '" class="tv">' + x.v + '</text>' +
      '<text class="tl rot" transform="translate(' + (xx + bw / 2) + ',' + (H - pb + 10) + ') rotate(-35)">' + esc(String(x.l).length > 16 ? String(x.l).slice(0, 15) + '…' : x.l) + '</text>';
  }).join('');
  var y80 = H - pb - .8 * (H - pb - pt);
  return '<svg class="ch" viewBox="0 0 ' + W + ' ' + H + '">' + g + '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y80 + '" y2="' + y80 + '" class="p80"/><text x="' + (W - pr + 4) + '" y="' + (y80 + 4) + '" class="ty s">٨٠٪</text>' +
    '<polyline fill="none" stroke="' + PAL[1] + '" stroke-width="2.4" points="' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '"/>' + pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="' + PAL[1] + '"><title>' + r1(p[2]) + '٪ تراكمي</title></circle>'; }).join('') + '</svg>' +
    '<p class="cap">الأعمدة: التكرار · الخط الذهبي: النسبة التراكمية · العناصر قبل خط ٨٠٪ هي «القلة الحيوية» التي يُبدأ بها.</p>';
}
/* انتشار: pts [{x, y, l}] */
function scatter(pts, xl, yl) {
  pts = pts.filter(function (p) { return p.x != null && p.y != null; }); if (pts.length < 2) return noData('يلزم سجلان على الأقل فيهما القيمتان.');
  var W = 520, H = 260, pl = 36, pb = 36, pt = 10, pr = 10, x = function (v) { return pl + v / 100 * (W - pl - pr); }, y = function (v) { return H - pb - v / 100 * (H - pb - pt); };
  var grid = [0, 50, 100].map(function (v) { return '<line x1="' + x(v) + '" x2="' + x(v) + '" y1="' + pt + '" y2="' + (H - pb) + '" class="gr"/><line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '" class="gr"/><text x="' + x(v) + '" y="' + (H - pb + 14) + '" class="tl">' + v + '</text><text x="' + (pl - 4) + '" y="' + (y(v) + 4) + '" class="ty">' + v + '</text>'; }).join('');
  return '<svg class="ch" viewBox="0 0 ' + W + ' ' + H + '">' + grid + '<line x1="' + x(0) + '" y1="' + y(0) + '" x2="' + x(100) + '" y2="' + y(100) + '" class="p80"/>' +
    pts.map(function (p) { return '<circle cx="' + x(Math.min(100, p.x)) + '" cy="' + y(Math.min(100, p.y)) + '" r="6" fill="' + (p.y >= p.x ? PAL[0] : PAL[3]) + '" opacity=".85"><title>' + esc(p.l) + ': ' + r1(p.x) + ' ← ' + r1(p.y) + '</title></circle>'; }).join('') +
    '<text x="' + (W / 2) + '" y="' + (H - 4) + '" class="tl">' + esc(xl) + '</text></svg><p class="cap">المحور الأفقي: ' + esc(xl) + ' · الرأسي: ' + esc(yl) + ' · النقاط فوق القطر تحسّنت.</p>';
}
/* خريطة حرارية: rows × cols بقيمة نسبة */
function heat(rowL, colL, val) {
  var any = false, h = '<div class="tw"><table class="heat"><thead><tr><th></th>' + colL.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
    rowL.map(function (r) { return '<tr><th>' + esc(r) + '</th>' + colL.map(function (c) { var v = val(r, c); if (v && v.v != null) any = true; return v && v.v != null ? '<td style="background:' + heatC(v.v) + '">' + pc(v.v) + (v.n ? '<small>ن=' + v.n + '</small>' : '') + '</td>' : '<td class="na">—</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  return any ? h : noData();
}
function heatC(v) { var t = Math.max(0, Math.min(1, (v - 40) / 55)); var a = [181, 101, 74], b = [212, 166, 58], c = [14, 124, 123], m = t < .5 ? [a, b, t * 2] : [b, c, (t - .5) * 2]; return 'rgba(' + m[0].map(function (x, i) { return Math.round(x + (m[1][i] - x) * m[2]); }).join(',') + ',.85)'; }
/* حلقة */
function donut(parts, label) {
  var tot = sum(parts.map(function (p) { return p.v; })); if (!tot) return noData();
  var r = 54, c = 2 * Math.PI * r, off = 0;
  var g = parts.map(function (p, i) { var l = p.v / tot * c, s = '<circle r="' + r + '" cx="70" cy="70" fill="none" stroke="' + (p.c || PAL[i % PAL.length]) + '" stroke-width="20" stroke-dasharray="' + l + ' ' + (c - l) + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 70 70)"><title>' + esc(p.l) + ': ' + p.v + '</title></circle>'; off += l; return s; }).join('');
  return '<div class="dn"><svg viewBox="0 0 140 140" width="140" height="140">' + g + '<text x="70" y="68" class="dv">' + tot + '</text><text x="70" y="86" class="dl2">' + esc(label || '') + '</text></svg><div class="lg col">' + parts.map(function (p, i) { return '<span><i style="background:' + (p.c || PAL[i % PAL.length]) + '"></i>' + esc(p.l) + ' <b>' + p.v + '</b> (' + Math.round(p.v / tot * 100) + '٪)</span>'; }).join('') + '</div></div>';
}
function ring(v, lbl) { var r = 30, c = 2 * Math.PI * r, l = Math.max(0, Math.min(100, v || 0)) / 100 * c; return '<svg class="ring" viewBox="0 0 76 76"><circle r="' + r + '" cx="38" cy="38" class="rb"/>' + (v == null ? '' : '<circle r="' + r + '" cx="38" cy="38" class="rf ' + (v >= 80 ? 'ok' : v >= 60 ? 'mid' : 'low') + '" stroke-dasharray="' + l + ' ' + c + '" transform="rotate(-90 38 38)"/>') + '<text x="38" y="43">' + (v == null ? '—' : Math.round(v) + '٪') + '</text></svg>'; }
