/* منصة واحة العلم · عرض الاختبارات بنمط «طوق الياسمين»:
   تبويب الصفوف والمواد والاختبارات، مصفوفة المهارات (البنود) × الشعب، أعمدة مجمّعة بخط ٥٠٪،
   ترتيب البنود بألوان المستويات، حلقة مستويات التمكن، متوسط كل شعبة، خريطة حرارية،
   الأخطاء الشائعة، قبلي/بعدي، وحصر المجيدين ومن هم دون المستوى. كل الأرقام من السجلات المدخلة فقط. */
'use strict';
var BANDS = [['متقن (٨٥٪ فأكثر)', 'var(--b1)'], ['جيد (٦٥–٨٤٪)', 'var(--b2)'], ['يقترب (٥٠–٦٤٪)', 'var(--b3)'], ['يحتاج دعمًا (أقل من ٥٠٪)', 'var(--b4)']];
var SERC = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)', 'var(--s5)', 'var(--s6)'];
var GSH = {'الأول':'أول', 'الثاني':'ثاني', 'الثالث':'ثالث', 'الرابع':'رابع'};
function band(v) { return v >= 85 ? 0 : v >= 65 ? 1 : v >= 50 ? 2 : 3; }
function parseSk(r) { var o = {}, ord = []; String(r.d.skills || '').split('\n').forEach(function (l) { var m = l.split(/[=:]/); if (m.length < 2) return; var v = num(m[1].replace(/[%٪]/g, '')); var k = m[0].trim(); if (v == null || !k) return; if (!(k in o)) ord.push(k); o[k] = v; }); return {v:o, ord:ord}; }
function testKey(s, r) { var d = r.d; if (s.k === 'diag') return 'التشخيصي ' + (d.phase || 'قبلي'); if (s.k === 'achieve') return 'التحصيلي · الفصل ' + (d.sem || C('sem')); var m = String(d.date || '').slice(5, 7); return 'أسئلة ' + (m ? MONTHS[+m - 1] : 'بلا تاريخ'); }

VIEWS.tests = function (s) {
  var q = S.q[s.k] = S.q[s.k] || {};
  var all = vrecs(s.k); if (S.role === 't') all = all.filter(function (r) { return r.vis === 'all' || r.tid === S.tid; });
  var seg = '<div class="seg big">' + [['an', 'chart', 'التحليل والرسوم'], ['tb', 'table', 'كل السجلات']].map(function (x) { return '<button data-a="tset" data-s="' + s.k + '" data-k="view" data-v="' + x[0] + '" class="' + ((q.view || 'an') === x[0] ? 'on' : '') + '">' + I(x[1]) + x[2] + '</button>'; }).join('') + '</div>';
  if (q.view === 'tb') return secView(s).replace('<div class="kpis', seg + '<div class="kpis');
  var tools = (canEdit() ? '<button class="btn gold" data-a="add" data-s="' + s.k + '">' + I('plus') + 'إضافة نتيجة شعبة</button><button class="btn" data-a="imp" data-s="' + s.k + '">' + I('upload') + 'استيراد Excel</button>' : '') +
    '<button class="btn" data-a="xls" data-s="' + s.k + '">' + I('xls') + 'Excel</button><button class="btn" data-a="rep" data-s="' + s.k + '">' + I('print') + 'تقرير</button>';
  var h = head(s, tools, 'نتائج كل شعبة تُجمع هنا تلقائيًا في تحليل واحد لكل اختبار، مثل طوق الياسمين') + seg;
  if (!all.length) return h + emptyBox(s);
  // تبويب الصفوف
  var gs = LISTS.g.filter(function (g) { return all.some(function (r) { return r.d.g === g; }); });
  if (gs.indexOf(q.g) < 0) q.g = gs[0];
  h += '<div class="ttabs">' + gs.map(function (g) { var n = all.filter(function (r) { return r.d.g === g; }).length; return '<button class="tt' + (g === q.g ? ' on' : '') + '" data-a="tset" data-s="' + s.k + '" data-k="g" data-v="' + g + '">الصف ' + g + '<small>' + n + '</small></button>'; }).join('') + '</div>';
  var G = all.filter(function (r) { return r.d.g === q.g; });
  var sbs = LISTS.sb.filter(function (b) { return G.some(function (r) { return r.d.sb === b; }); });
  if (sbs.indexOf(q.sb) < 0) q.sb = sbs[0];
  var B = G.filter(function (r) { return r.d.sb === q.sb; });
  var keys = []; B.slice().sort(by(function (r) { return r.d.date || ''; })).forEach(function (r) { var k = testKey(s, r); if (keys.indexOf(k) < 0) keys.push(k); });
  if (keys.indexOf(q.t) < 0) q.t = keys[keys.length - 1];
  h += '<div class="ttabs sub">' + sbs.map(function (b) { return '<button class="chip2' + (b === q.sb ? ' on' : '') + '" data-a="tset" data-s="' + s.k + '" data-k="sb" data-v="' + b + '">' + I(b === 'العلوم' ? 'flask' : 'calc') + b + '</button>'; }).join('') +
    '<span class="tsep"></span>' + keys.map(function (k) { return '<button class="chip2' + (k === q.t ? ' on' : '') + '" data-a="tset" data-s="' + s.k + '" data-k="t" data-v="' + esc(k) + '">' + I('file') + esc(k) + '</button>'; }).join('') + '</div>';
  var rows = B.filter(function (r) { return testKey(s, r) === q.t; }).sort(by(function (r) { return (r.d.cl || '') + tname(r.tid); }));
  return h + testAnalysis(s, rows, q);
};

function secLbl(r, rows) {
  var l = (GSH[r.d.g] || r.d.g || '') + '/' + (r.d.cl || '؟');
  var dup = rows.filter(function (x) { return x.d.cl === r.d.cl; }).length > 1;
  return dup ? l + ' · ' + String(tname(r.tid)).split(' ')[0] : l;
}
function testAnalysis(s, rows, q) {
  if (!rows.length) return '<div class="empty">' + I('info') + '<b>لا نتائج لهذا الاختبار</b></div>';
  var labs = rows.map(function (r) { return secLbl(r, rows); }), P = rows.map(parseSk), items = [];
  P.forEach(function (p) { p.ord.forEach(function (k) { if (items.indexOf(k) < 0) items.push(k); }); });
  var val = function (i, k) { var v = P[i].v[k]; return v == null ? null : v; };
  var N = sum(rows.map(function (r) { return num(r.d.n) || 0; })), A = wavg(rows, 'avg'), M = wavg(rows, 'mast');
  var cnt4 = [0, 0, 0, 0]; rows.forEach(function (r, i) { items.forEach(function (k) { var v = val(i, k); if (v != null) cnt4[band(v)]++; }); });
  var avgI = items.map(function (k) { return avg(rows.map(function (_, i) { return val(i, k); })); });
  var avgS = rows.map(function (r, i) { var a = num(r.d.avg); return a != null ? a : avg(items.map(function (k) { return val(i, k); })); });
  var h = '<div class="kpis tk">' +
    tstat('gauge', A, 'متوسط التمكن العام', 1) + tstat('award', M, 'متوسط نسبة الإتقان', 1) +
    tstat('users', N, 'عدد الطلبة') + tstat('grid', items.length ? items.length + ' × ' + rows.length : rows.length, items.length ? 'مهارة × شعبة' : 'شعبة') +
    (items.length ? tstat('check', cnt4[0] + cnt4[1], 'خانة جيد فأعلى') + tstat('alert', cnt4[3], 'خانة تحتاج دعمًا') : '') + '</div>';
  if (items.length) {
    var weak = items.map(function (k, j) { return {k:k, v:avgI[j]}; }).filter(function (x) { return x.v != null && x.v < 50; }).sort(by(function (x) { return x.v; }));
    h += '<div class="card tc"><h3>' + I('chart') + 'نسبة التمكن من كل مهارة لكل شعبة <small>الخط المتقطع عند ٥٠٪</small></h3>' + gcols(items, labs, val) +
      '<div class="lg tl2">' + labs.map(function (l, i) { return '<span><i style="background:' + SERC[i % SERC.length] + '"></i>' + esc(l) + '</span>'; }).join('') + '</div>' +
      (weak.length ? '<div class="prio"><b>' + I('flag') + 'أولويات الدعم (أقل من ٥٠٪):</b>' + weak.map(function (w) { return '<span class="pchip">' + esc(w.k) + ' · ' + pc(w.v) + '</span>'; }).join('') + '</div>' : '<div class="prio ok"><b>' + I('check') + 'كل المهارات فوق ٥٠٪</b></div>') + '</div>';
    h += '<div class="g2"><div class="card tc"><h3>' + I('list') + 'ترتيب المهارات حسب متوسط التمكن</h3>' + bandBars(items.map(function (k, j) { return {l:k, v:avgI[j]}; }).filter(function (x) { return x.v != null; }).sort(by(function (x) { return x.v; }, true))) + '</div>' +
      '<div class="card tc"><h3>' + I('target') + 'مخطط مستويات التمكن</h3><div class="dwrap">' + bandDonut(cnt4) + '<div class="lg col">' + BANDS.map(function (b, i) { return '<span><i style="background:' + b[1] + '"></i>' + b[0] + ': <b>' + cnt4[i] + '</b></span>'; }).join('') + '</div></div>' +
      '<h4 class="sh">' + I('users') + 'متوسط كل شعبة</h4>' + bandBars(rows.map(function (r, i) { return {l:labs[i], v:avgS[i], id:r.id}; })) + '</div></div>';
    h += '<div class="tw tht"><table class="tb theat"><thead><tr><th>الشعبة</th><th>المعلمة</th>' + items.map(function (k) { return '<th>' + esc(k) + '</th>'; }).join('') + '<th>المتوسط</th><th>الإتقان</th><th>ن</th></tr></thead><tbody>' +
      rows.map(function (r, i) { return '<tr data-a="open" data-id="' + r.id + '"><td><b>' + esc(labs[i]) + '</b></td><td>' + esc(tname(r.tid)) + '</td>' + items.map(function (k) { var v = val(i, k); return v == null ? '<td class="na">—</td>' : '<td class="hv b' + band(v) + '">' + Math.round(v) + '</td>'; }).join('') + '<td class="hv"><b>' + pc(avgS[i]) + '</b></td><td>' + pc(num(r.d.mast)) + '</td><td>' + (r.d.n || '—') + '</td></tr>'; }).join('') +
      '<tr class="tot"><td><b>المتوسط</b></td><td></td>' + avgI.map(function (v) { return '<td class="hv"><b>' + (v == null ? '—' : Math.round(v)) + '</b></td>'; }).join('') + '<td class="hv"><b>' + pc(A) + '</b></td><td>' + pc(M) + '</td><td>' + N + '</td></tr></tbody></table></div>';
  } else {
    h += '<div class="card tc"><h3>' + I('users') + 'متوسط كل شعبة</h3>' + bandBars(rows.map(function (r, i) { return {l:labs[i] + ' · ' + tname(r.tid), v:avgS[i], id:r.id}; })) +
      '<p class="note">' + I('info') + '<span>لتظهر مصفوفة المهارات والرسوم المجمّعة والخريطة الحرارية، اكتبي في حقل «إتقان المهارات» لكل شعبة سطرًا لكل مهارة بالشكل: <b>اسم المهارة = النسبة</b>.</span></p></div>';
  }
  // قبلي / بعدي
  if (s.k === 'diag') {
    var other = vrecs('diag').filter(function (r) { return r.d.g === q.g && r.d.sb === q.sb; }), pre = {}, post = {};
    other.forEach(function (r) { var k = r.d.cl + '|' + r.tid; if (r.d.phase === 'بعدي') post[k] = r; else if (r.d.phase !== 'مرحلي') pre[k] = r; });
    var pairs = Object.keys(pre).filter(function (k) { return post[k]; });
    if (pairs.length) h += '<div class="card tc"><h3>' + I('trend') + 'من القبلي إلى البعدي</h3><div class="pp">' + pairs.map(function (k) { var a = num(pre[k].d.avg), b = num(post[k].d.avg), d = a != null && b != null ? b - a : null; return '<div class="ppr"><b>' + esc(secLbl(pre[k], [pre[k]])) + '<small>' + esc(tname(pre[k].tid)) + '</small></b><span class="ppb"><i class="pa" style="width:' + (a || 0) + '%"></i><i class="pb" style="width:' + (b || 0) + '%"></i></span><em>' + pc(a) + ' ← ' + pc(b) + '</em>' + (d == null ? '' : '<span class="dchip ' + (d >= 0 ? 'up' : 'dn') + '">' + (d >= 0 ? '▲ ' : '▼ ') + r1(Math.abs(d)) + '</span>') + '</div>'; }).join('') + '</div><div class="lg"><span><i class="pa"></i>قبلي</span><span><i class="pb"></i>بعدي</span></div></div>';
  }
  // الأخطاء الشائعة
  var errs = cnt(rows, function (r) { return String(r.d.err || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); });
  var ek = Object.keys(errs);
  if (ek.length) h += '<div class="card tc"><h3>' + I('alert') + 'الأخطاء الشائعة في هذا الاختبار</h3><div class="errs">' + ek.sort(function (a, b) { return errs[b] - errs[a]; }).map(function (k) { return '<span class="ech"><b>' + errs[k] + '</b>' + esc(k) + '</span>'; }).join('') + '</div></div>';
  // المجيدون ودون المستوى
  var EX = vrecs('excel').filter(function (r) { return r.d.g === q.g && (!r.d.sb || r.d.sb === q.sb); }), LO = vrecs('low').filter(function (r) { return r.d.g === q.g && (!r.d.sb || r.d.sb === q.sb); });
  var cls = {}; rows.concat(EX, LO).forEach(function (r) { cls[r.d.cl || '؟'] = 1; });
  var cl = Object.keys(cls).sort();
  var ex = function (c) { return sum(EX.filter(function (r) { return (r.d.cl || '؟') === c; }).map(function (r) { return r.d.count; })); }, lo = function (c) { return sum(LO.filter(function (r) { return (r.d.cl || '؟') === c; }).map(function (r) { return r.d.count; })); };
  h += '<div class="card tc"><h3>' + I('star') + 'حصر الطلبة المجيدين ومن هم دون المستوى · الصف ' + esc(q.g) + ' · ' + esc(q.sb) + '</h3><p class="muted small">الأعداد من قسمي «الطلبة المجيدون» و«الطلبة منخفضو التحصيل». الأسماء لا تظهر هنا.</p>' +
    '<div class="exlo">' + cl.map(function (c) { var e = ex(c), l = lo(c); return '<div class="exc"><b>' + esc((GSH[q.g] || q.g) + '/' + c) + '</b><span class="ex">' + I('star') + 'المجيدون <em>' + e + '</em></span><span class="lo">' + I('lift') + 'دون المستوى <em>' + l + '</em></span></div>'; }).join('') + '</div>' +
    '<div class="qa"><span class="pchip ok">المجيدون: ' + sum(EX.map(function (r) { return r.d.count; })) + '</span><span class="pchip">دون المستوى: ' + sum(LO.map(function (r) { return r.d.count; })) + '</span>' + (canEdit() ? '<a class="btn sm" href="#/excel">' + I('star') + 'الطلبة المجيدون</a><a class="btn sm" href="#/low">' + I('lift') + 'منخفضو التحصيل</a>' : '') + '</div></div>';
  // أوراق الاختبار والشواهد
  var ev = []; rows.forEach(function (r) { evOf(r).forEach(function (id) { if (ev.indexOf(id) < 0) ev.push(id); }); });
  h += '<div class="card tc"><h3>' + I('archive') + 'أوراق الاختبار والشواهد</h3>' + (ev.length ? ev.map(evRow).join('') : '<p class="muted">لم تُرفق أوراق بعد. افتحي نتيجة أي شعبة ← «تعديل» ← أرفقي صور الاختبار أو اربطيها من بنك الشواهد.</p>') + '</div>';
  return h;
}
function tstat(ic, v, l, pct) { var x = typeof v === 'number' ? v : null, b = x == null || !pct ? '' : ' b' + band(x); return '<div class="kpi' + b + '">' + I(ic) + '<b' + (x != null ? ' data-count="' + r1(x) + '"' + (pct ? ' data-suf="٪"' : '') : '') + '>' + (pct ? pc(x) : (v == null ? '—' : v)) + '</b><small>' + l + '</small>' + (pct && x != null ? '<span class="kbar"><i style="width:' + Math.min(100, x) + '%"></i></span>' : '') + '</div>'; }
function bandBars(items) {
  if (!items.length) return noData();
  return '<div class="bb">' + items.map(function (x, i) { var v = Math.max(0, Math.min(100, x.v || 0)); return '<div class="bbr"' + (x.id ? ' data-a="open" data-id="' + x.id + '"' : '') + '><span title="' + esc(x.l) + '">' + esc(x.l) + '</span><i><em style="width:' + v + '%;background:' + BANDS[band(v)][1] + ';animation-delay:' + i * 60 + 'ms"></em><u></u></i><b>' + pc(x.v) + '</b></div>'; }).join('') + '</div>';
}
function bandDonut(c) {
  var tot = sum(c) || 1, R = 62, Cc = 2 * Math.PI * R, off = 0, s = '<svg class="bdn" viewBox="0 0 170 170"><circle cx="85" cy="85" r="' + R + '" fill="none" style="stroke:var(--line)" stroke-width="18"/>';
  c.forEach(function (n, i) { if (!n) return; var L = Cc * n / tot; s += '<circle class="seg' + i + '" cx="85" cy="85" r="' + R + '" fill="none" style="stroke:' + BANDS[i][1] + '" stroke-width="18" stroke-dasharray="' + L + ' ' + (Cc - L) + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 85 85)"><title>' + BANDS[i][0] + ': ' + n + '</title></circle>'; off += L; });
  return s + '<text x="85" y="84" class="dv">' + Math.round((c[0] + c[1]) * 100 / tot) + '٪</text><text x="85" y="104" class="dl2">جيد فأعلى</text></svg>';
}
/* أعمدة مجمّعة: لكل مهارة عمود لكل شعبة (من اليمين لليسار) */
function gcols(items, labs, val) {
  var n = labs.length, W = Math.max(980, items.length * Math.max(90, n * 22 + 30)), H = 330, L = 30, Bt = 40, T = 12, cw = (W - L) / items.length, bw = Math.min(26, (cw - 24) / n);
  var y = function (v) { return T + (H - Bt - T) * (1 - v / 100); };
  var s = '<svg class="ch gc" viewBox="0 0 ' + W + ' ' + H + '">';
  [0, 25, 50, 75, 100].forEach(function (v) { s += '<line class="gr" x1="' + L + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" class="ty">' + v + '</text>'; });
  items.forEach(function (k, j) {
    var cx = W - (j + .5) * cw, x0 = cx + bw * n / 2;
    labs.forEach(function (_, i) { var v = val(i, k); if (v == null) return; var hh = (H - Bt - T) * Math.min(100, v) / 100; s += '<rect class="gb" style="fill:' + SERC[i % SERC.length] + ';animation-delay:' + (j * 70 + i * 30) + 'ms" x="' + (x0 - (i + 1) * bw + 1) + '" y="' + (H - Bt - hh) + '" width="' + (bw - 2) + '" height="' + hh + '" rx="3"><title>' + esc(k) + ' · ' + esc(labs[i]) + ': ' + Math.round(v) + '٪</title></rect>'; });
    var t = String(k); s += '<text x="' + cx + '" y="' + (H - Bt + 16) + '" class="tl">' + esc(t.length > 14 ? t.slice(0, 13) + '…' : t) + '</text>';
  });
  s += '<line class="tg" x1="' + L + '" x2="' + W + '" y1="' + y(50) + '" y2="' + y(50) + '"/>';
  return '<div class="gcw">' + s + '</svg></div>';
}
