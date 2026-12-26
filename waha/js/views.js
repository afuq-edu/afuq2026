/* منصة واحة العلم · العروض الخاصة: لوحة التحكم، ملف المعلمة، التقويم، الدعم والتوصيات، المقارنات،
   الاحتياجات، النشرات، المهام، بنك الشواهد، التقارير، المساعد، التخصيص، الإعدادات */
'use strict';
var VIEWS = {};
var DONE_RX = /^(منجز|منجزة|منفذة|منفذ|تم قياس الأثر|مكتمل|مغلقة|نُفذ)/;

/* ---------- عناصر بمواعيد (للوحة والتقويم والتنبيهات) ---------- */
function dueItems() {
  var out = [];
  recs().filter(inPeriod).forEach(function (r) {
    var s = sec(r.sec); if (!s) return; var d = r.d, t = recTitle(r);
    if (r.sec === 'tasks') out.push({id:r.id, t:'مهمة: ' + t, due:d.due, st:r.t_st || 'جديدة', sec:r.sec});
    if (d.rec) out.push({id:r.id, t:'توصية: ' + String(d.rec).slice(0, 60) + (r.tid ? ' · ' + tname(r.tid) : ''), due:d.rdue, st:d.rst || 'جديدة', sec:r.sec});
    ['fdate', 'refol'].forEach(function (k) { if (d[k]) out.push({id:r.id, t:'متابعة ' + s.t + ': ' + t, due:d[k], st:d.st && /وفق|مكتمل/.test(d.st) ? 'منجز' : '', sec:r.sec}); });
    if (r.sec === 'devfollow') ['f1d', 'f2d', 'f3d'].forEach(function (k, i) { if (d[k]) out.push({id:r.id, t:'المتابعة التطويرية ' + (i + 1) + ': ' + tname(r.tid), due:d[k], st:d['f' + (i + 1)] ? 'منجز' : '', sec:r.sec}); });
    if (/raise|supplan|improve|init/.test(r.sec) && (d.to || d.due)) out.push({id:r.id, t:s.t + ': ' + t, due:d.to || d.due, st:d.st || '', sec:r.sec});
  });
  return out.filter(function (x) { return x.due; });
}
function itemRow(x) { var lt = isLate(x.due, x.st), dn = DONE_RX.test(x.st || ''); return '<div class="evr link it ' + (lt ? 'late' : dn ? 'done' : '') + '" data-a="open" data-id="' + x.id + '"><span><b>' + esc(x.t) + '</b><small>' + fdate(x.due) + (x.st ? ' · ' + esc(x.st) : '') + (lt ? ' · <em>متأخر</em>' : '') + '</small></span></div>'; }
function prepPct(rows) { var a = rows.filter(function (r) { return r.d.st; }); return a.length ? a.filter(function (r) { return r.d.st === 'مكتمل'; }).length / a.length * 100 : null; }
function pacePct(rows) { var a = rows.filter(function (r) { return r.d.st; }); return a.length ? a.filter(function (r) { return r.d.st !== 'متأخرة'; }).length / a.length * 100 : null; }
function visitLv(r) { var f = fieldsOf(sec('visits')).filter(function (x) { return x.t === 'lv'; }); return avg(f.map(function (x) { return lvNum(r.d[x.k]); })); }
function resRows() { return recs().filter(function (r) { var s = sec(r.sec); return s && s.res && inPeriod(r); }); }
function clsCount(t) { return String(t.d.cls || '').split(/[،,\s\-]+/).filter(Boolean).length; }

VIEWS.dash = function (s) {
  var T = teachers(), V = vrecs('visits'), PR = vrecs('prep'), PA = vrecs('pace'), R = allRecs(), TK = vrecs('tasks'), RES = resRows();
  var gr = {}; T.forEach(function (t) { (t.d.gr || []).forEach(function (g) { gr[g] = 1; }); });
  var kp = [['المعلمات', T.length, 'users'], ['الطلبة', sum(T.map(function (t) { return t.d.students; })), 'user'], ['الصفوف', Object.keys(gr).length, 'grid'], ['الشعب', sum(T.map(clsCount)), 'table'], ['الزيارات', V.length, 'eye'], ['التوصيات المفتوحة', R.filter(function (x) { return !DONE_RX.test(x.st); }).length, 'hand']];
  var vl = avg(V.map(visitLv)), recDone = R.length ? R.filter(function (x) { return DONE_RX.test(x.st); }).length / R.length * 100 : null;
  var tkDone = TK.length ? TK.filter(function (t) { return t.t_st === 'منجزة'; }).length / TK.length * 100 : null;
  var rings = [['اكتمال التحضير', prepPct(PR), PR.length], ['السير وفق الخطة', pacePct(PA), PA.length], ['مستوى الأداء في الزيارات', vl == null ? null : vl / 4 * 100, V.length], ['متوسط النتائج', wavg(RES, 'avg'), sum(RES.map(function (r) { return num(r.d.n) || 0; }))], ['تنفيذ التوصيات', recDone, R.length], ['إنجاز المهام', tkDone, TK.length]];
  var items = dueItems(), late = items.filter(function (x) { return isLate(x.due, x.st); }), done = items.filter(function (x) { return DONE_RX.test(x.st); }), up = items.filter(function (x) { return !DONE_RX.test(x.st) && x.due >= td() && x.due <= td(14); }).sort(by(function (x) { return x.due; }));
  var al = alerts();
  var months = []; for (var i = 0; i < 12; i++) { var m = (8 + i) % 12; months.push({l:MONTHS[m].slice(0, 3), mm:pad(m + 1)}); }
  var vByM = months.map(function (m) { return {l:m.l, v:V.filter(function (r) { return (r.d.date || '').slice(5, 7) === m.mm; }).length}; }).filter(function (x, i, a) { return true; });
  var prT = T.map(function (t) { var a = PR.filter(function (r) { return r.tid === t.id; }); return {l:t.d.name, v:prepPct(a), n:a.length}; }).filter(function (x) { return x.v != null; }).sort(by(function (x) { return x.v; }, true));
  var byG = LISTS.g.map(function (g) { var a = RES.filter(function (r) { return r.d.g === g; }); return {l:'الصف ' + g, v:wavg(a, 'avg'), n:sum(a.map(function (r) { return num(r.d.n) || 0; }))}; });
  var rst = cnt(R, function (x) { return x.st; });
  var greet = new Date().getHours() < 12 ? 'صباح الخير' : 'مساء الخير';
  var ov = avg(rings.map(function (x) { return x[1]; }).filter(function (v) { return v != null; }));
  return heroHTML(greet + '، ' + (S.me ? S.me.name : ''), 'لوحة التحكم', C('ownerTitle') + ' ' + C('owner') + ' · ' + C('role2'), C('school') + ' · ' + C('field') + ' · ' + fdate(td()) + ' · العام ' + C('year') + ' · الفصل ' + C('sem'), ov, 'مؤشر الإنجاز العام') +
    (isAdm() && window.MEV ? mevTile() : '') +
    '<div class="kpis">' + kp.map(function (k) { return '<div class="kpi">' + I(k[2]) + '<b>' + k[1] + '</b><small>' + k[0] + '</small></div>'; }).join('') + '</div>' +
    (al.length ? '<div class="card alerts"><h3>' + I('bell') + 'تنبيهات تحتاج انتباهك</h3>' + al.map(function (a) { return '<a class="al ' + a[2] + '" href="' + a[1] + '">' + I(a[2] === 'low' ? 'alert' : 'info') + '<span>' + a[0] + '</span>' + I('back') + '</a>'; }).join('') + '</div>' : '') +
    '<div class="card"><h3>' + I('gauge') + 'مؤشرات الإنجاز <small>(من البيانات المدخلة فعليًا؛ ن = عدد السجلات)</small></h3><div class="rings">' + rings.map(function (x) { return '<div class="rg">' + ring(x[1]) + '<b>' + x[0] + '</b><small>ن=' + x[2] + '</small></div>'; }).join('') + '</div></div>' +
    '<div class="g3"><div class="card"><h3>' + I('check') + 'منجز <small>(' + done.length + ')</small></h3>' + (done.slice(0, 6).map(itemRow).join('') || '<p class="muted">لا شيء بعد</p>') + '</div>' +
    '<div class="card"><h3>' + I('alert') + 'متأخر <small>(' + late.length + ')</small></h3>' + (late.slice(0, 6).map(itemRow).join('') || '<p class="muted">لا متأخرات 👏</p>') + '</div>' +
    '<div class="card"><h3>' + I('cal') + 'قادم خلال أسبوعين <small>(' + up.length + ')</small></h3>' + (up.slice(0, 6).map(itemRow).join('') || '<p class="muted">لا مواعيد قريبة</p>') + '</div></div>' +
    '<div class="g2"><div class="card"><h3>' + I('eye') + 'الزيارات الإشرافية حسب الشهر</h3>' + vcols(vByM) + '</div>' +
      '<div class="card"><h3>' + I('pen') + 'نسبة اكتمال التحضير لكل معلمة</h3>' + hbars(prT, {max:100, unit:'%', tone:1}) + '</div>' +
      '<div class="card"><h3>' + I('award') + 'متوسط النتائج حسب الصف <small>(موزون بعدد الطلبة)</small></h3>' + hbars(byG, {max:100, unit:'%', tone:1, target:C('target')}) + '</div>' +
      '<div class="card"><h3>' + I('hand') + 'حالة التوصيات</h3>' + donut(Object.keys(rst).map(function (k) { return {l:k, v:rst[k], c:tone(k) === 'ok' ? '#5B7F2E' : tone(k) === 'low' ? '#B4572E' : tone(k) === 'mid' ? '#C9A227' : null}; }), 'توصية') + '</div></div>';
};
function heroHTML(hi, h1, p1, p2, v, lbl) {
  var r = 66, c = 2 * Math.PI * r, off = v == null ? c : c * (1 - Math.max(0, Math.min(100, v)) / 100);
  return '<div class="hero"><div><div class="hi">' + I('sparkle') + esc(hi) + '</div><h1>' + esc(h1) + '</h1><p>' + esc(p1) + '</p>' + (p2 ? '<p class="p2">' + esc(p2) + '</p>' : '') + '</div>' +
    (lbl ? '<div class="hring"><svg viewBox="0 0 150 150"><defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--gold)"/><stop offset=".6" style="stop-color:var(--gold-2)"/><stop offset="1" style="stop-color:var(--s2)"/></linearGradient></defs><circle class="bg" cx="75" cy="75" r="' + r + '"/><circle class="fg" cx="75" cy="75" r="' + r + '" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '"/></svg><div class="rv"><b>' + (v == null ? '—' : Math.round(v) + '٪') + '</b><small>' + esc(lbl) + '</small></div></div>' : '<div class="hemb">' + logoHTML(1) + '</div>') + '</div>';
}
function alerts() {
  var a = [], R = allRecs(), lateR = R.filter(function (x) { return isLate(x.due, x.st); }).length;
  if (lateR) a.push([lateR + ' توصية تجاوزت موعد التنفيذ', '#/support', 'low']);
  var lt = recs('tasks').filter(function (r) { return isLate(r.d.due, r.t_st); }).length; if (lt) a.push([lt + ' مهمة متأخرة عن موعدها', '#/tasks', 'low']);
  var fu = dueItems().filter(function (x) { return /^متابعة|التطويرية/.test(x.t) && isLate(x.due, x.st); }).length; if (fu) a.push([fu + ' موعد متابعة فات ولم يُغلق', '#/cal', 'low']);
  if (isAdm()) {
    var pe = recs('evidence').filter(function (r) { return r.st === 'pending'; }).length; if (pe) a.push([pe + ' شاهد مرفوع من المعلمات بانتظار اعتمادك', '#/evidence', 'mid']);
    var pn = recs('needs').filter(function (r) { return r.st === 'pending'; }).length; if (pn) a.push([pn + ' احتياج تدريبي جديد من المعلمات', '#/needs', 'mid']);
    var ps = recs('suggest').filter(function (r) { return r.st === 'pending'; }).length; if (ps) a.push([ps + ' مقترح/تحدٍّ جديد', '#/suggest', 'mid']);
  }
  var cur = C('sem'), nov = teachers().filter(function (t) { return !recs('visits').some(function (v) { return v.tid === t.id && (v.s || cur) === cur && (v.y || C('year')) === C('year'); }); });
  if (nov.length && teachers().length) a.push([nov.length + ' معلمة بلا زيارة إشرافية هذا الفصل: ' + esc(nov.slice(0, 4).map(function (t) { return t.d.name; }).join('، ')) + (nov.length > 4 ? '…' : ''), '#/visits', 'mid']);
  var os = Object.keys(D.srv).filter(function (k) { return D.srv[k].st === 'open'; }).length; if (os && isAdm()) a.push([os + ' استبانة مفتوحة تستقبل الردود', '#/surveys', 'mid']);
  return a.filter(Boolean);
}

/* ---------- بيانات المعلمات والملف الإشرافي ---------- */
VIEWS.teachers = function (s) {
  var T = teachers().filter(function (t) { return S.role !== 't' || t.id === S.tid; });
  var q = (S.q.teachers || {}).q || '';
  if (q) T = T.filter(function (t) { return norm(JSON.stringify(t.d)).indexOf(norm(q)) >= 0; });
  return head(s, (canEdit() ? '<button class="btn gold" data-a="add" data-s="teachers">' + I('plus') + 'إضافة معلمة</button><button class="btn" data-a="imp" data-s="teachers">' + I('upload') + 'استيراد Excel</button>' : '') + '<button class="btn" data-a="xls" data-s="teachers">' + I('xls') + 'Excel</button>', T.length + ' معلمة · الملف الإشرافي يُجمع تلقائيًا من كل الأقسام') +
    '<div class="fbar"><div class="fq">' + I('search') + '<input data-q="q" data-s="teachers" value="' + esc(q) + '" placeholder="بحث بالاسم أو التخصص…"></div></div>' +
    (T.length ? '<div class="tcards">' + T.map(function (t) {
      var st = tStats(t.id);
      return '<a class="tcard" href="#/teacher/' + t.id + '"><div class="av">' + esc((t.d.name || '؟').trim().charAt(0)) + '</div><div class="ti"><b>' + esc(t.d.name) + '</b><small>' + esc([].concat(t.d.sb || []).join(' و') || t.d.major || '') + (t.d.gr ? ' · الصفوف ' + esc([].concat(t.d.gr).join('، ')) : '') + '</small></div>' +
        '<div class="ts"><span>' + I('eye') + st.visits + '</span><span>' + I('pen') + pc(st.prep) + '</span><span class="' + (st.late ? 'low' : '') + '">' + I('hand') + st.open + '</span></div></a>';
    }).join('') + '</div>' : emptyBox(s));
};
function tStats(id) {
  var mine = function (k) { return vrecs(k).filter(function (r) { return r.tid === id || (r.d.tcs || []).indexOf(id) >= 0 || (r.d.att || []).indexOf(id) >= 0; }); };
  var V = mine('visits'), R = allRecs().filter(function (x) { return x.tid === id; });
  return {visits:V.length, vl:avg(V.map(visitLv)), prep:prepPct(mine('prep')), pace:pacePct(mine('pace')), init:mine('init').length, pdH:sum(mine('pd').map(function (r) { return r.d.hours; })), pd:mine('pd').length,
    leave:sum(mine('leave').map(function (r) { return r.d.days || 1; })), open:R.filter(function (x) { return !DONE_RX.test(x.st); }).length, late:R.filter(function (x) { return isLate(x.due, x.st); }).length,
    ev:recs('evidence').filter(function (e) { return e.tid === id || e.d.tc === id; }).length, res:wavg(resRows().filter(function (r) { return r.tid === id; }), 'avg'), mine:mine};
}
VIEWS.teacherFile = function (id, noHead) {
  var t = D.rec[id]; if (!t) return '<div class="empty">' + I('user') + 'الملف غير متاح.</div>';
  var st = tStats(id), d = t.d, V = st.mine('visits').sort(by(function (r) { return r.d.date || ''; }));
  var lvF = fieldsOf(sec('visits')).filter(function (x) { return x.t === 'lv'; });
  var kp = [['الزيارات', st.visits], ['متوسط الأداء', st.vl == null ? '—' : r1(st.vl) + ' / ٤'], ['اكتمال التحضير', pc(st.prep)], ['السير وفق الخطة', pc(st.pace)], ['متوسط نتائج طلبتها', pc(st.res)], ['المبادرات', st.init], ['الإنماء المهني', st.pd + ' (' + st.pdH + ' ساعة)'], ['أيام الإجازة/الغياب', st.leave], ['توصيات مفتوحة', st.open], ['الشواهد', st.ev]];
  var tl = recs().filter(function (r) { return r.sec !== 'teachers' && (r.tid === id || (r.d.tcs || []).indexOf(id) >= 0 || (r.d.att || []).indexOf(id) >= 0) && inPeriod(r) && (isAdm() || r.sec !== 'devfollow'); }).sort(by(function (r) { return recDate(r) || ''; }, true));
  var g = {}; tl.forEach(function (r) { (g[r.sec] = g[r.sec] || []).push(r); });
  return (noHead ? '<h2 class="sec2">' + I('user') + 'ملفي الإشرافي</h2>' : '<div class="vh"><div class="vt"><div class="av big">' + esc((d.name || '؟').charAt(0)) + '</div><div><h1>' + esc(d.name) + '</h1><p>' + esc([d.qual, d.major, d.exp ? d.exp + ' سنة خبرة' : '', d.load ? 'النصاب ' + d.load : ''].filter(Boolean).join(' · ')) + '</p></div></div><div class="va">' +
    (canEdit() ? '<button class="btn" data-a="edit" data-id="' + id + '">' + I('edit') + 'تعديل البيانات</button>' : '') + '<button class="btn gold" data-a="trep" data-id="' + id + '">' + I('print') + 'تقرير الملف</button>' + (isAdm() ? '<button class="btn" data-a="assist" data-id="' + id + '">' + I('sparkle') + 'مسودة بالمساعد</button>' : '') + '</div></div>') +
    '<div class="kpis sm">' + kp.map(function (k) { return '<div class="kpi"><b>' + k[1] + '</b><small>' + k[0] + '</small></div>'; }).join('') + '</div>' +
    '<div class="g2"><div class="card"><h3>' + I('eye') + 'متوسط مؤشرات الزيارات</h3>' + hbars(lvF.map(function (x) { return {l:x.l, v:avg(V.map(function (r) { return lvNum(r.d[x.k]); }))}; }), {max:4}) + '</div>' +
    '<div class="card"><h3>' + I('chart') + 'مقارنة الزيارات</h3>' + (V.length ? lines([{name:'متوسط الأداء', pts:V.map(visitLv)}], V.map(function (r) { return fdate(r.d.date).split(' ').slice(0, 2).join(' '); }), {max:4}) : noData('لا توجد زيارات بعد.')) + '</div></div>' +
    '<div class="card"><h3>' + I('archive') + 'السجل التراكمي (يتجمع تلقائيًا من كل الأقسام)</h3>' + (tl.length ? Object.keys(g).map(function (k) { var s = sec(k); return '<details' + (g[k].length < 4 ? ' open' : '') + '><summary>' + I(s ? s.i : 'file') + esc(s ? s.t : k) + ' <b>' + g[k].length + '</b></summary>' + g[k].map(function (r) { return '<div class="evr link" data-a="open" data-id="' + r.id + '"><span><b>' + esc(recTitle(r)) + '</b><small>' + fdate(recDate(r)) + (r.d.rec ? ' · توصية: ' + esc(r.d.rst || 'جديدة') : '') + '</small></span></div>'; }).join('') + '</details>'; }).join('') : '<p class="muted">لا سجلات في الفترة المختارة.</p>') + '</div>';
};
/* صفحة المعلمة (حساب معلمة) */
VIEWS.me = function () {
  if (S.role !== 't') return VIEWS.dash(sec('dash'));
  var t = D.rec[S.tid], tasks = recs('tasks').filter(function (r) { return r.tid === S.tid && r.t_st !== 'منجزة'; }), bl = recs('bulletin').filter(function (b) { return !D.ack[b.id + '_' + S.uid]; });
  var sv = Object.keys(D.srv).map(function (k) { return Object.assign({id:k}, D.srv[k]); }).filter(function (x) { return x.st === 'open' && /المعلمات|الجميع/.test(x.aud || ''); });
  return heroHTML(new Date().getHours() < 12 ? 'صباح الخير' : 'مساء الخير', S.me.name, C('school') + ' · ' + C('field'), fdate(td()) + ' · ملفي وأعمالي', null, '') +
    '<div class="qa"><button class="btn gold" data-a="add" data-s="evidence">' + I('upload') + 'رفع شاهد</button><button class="btn" data-a="add" data-s="needs">' + I('compass') + 'احتياج تدريبي</button><button class="btn" data-a="add" data-s="suggest">' + I('inbox') + 'مقترح أو تحدٍّ</button></div>' +
    '<div class="g3"><div class="card"><h3>' + I('tasks') + 'مهامي <small>(' + tasks.length + ')</small></h3>' + (tasks.map(function (r) { return '<div class="evr link" data-a="open" data-id="' + r.id + '"><span><b>' + esc(r.d.title) + '</b><small>الموعد ' + fdate(r.d.due) + ' · ' + esc(r.t_st || 'جديدة') + '</small></span>' + (isLate(r.d.due, r.t_st) ? chip('متأخرة') : '') + '</div>'; }).join('') || '<p class="muted">لا مهام مفتوحة</p>') + '</div>' +
    '<div class="card"><h3>' + I('paper') + 'نشرات لم أقرأها <small>(' + bl.length + ')</small></h3>' + (bl.map(function (b) { return '<a class="evr link" href="#/bulletin"><span><b>' + esc(b.d.title) + '</b><small>' + fdate(b.d.date) + '</small></span></a>'; }).join('') || '<p class="muted">قرأتِ كل النشرات</p>') + '</div>' +
    '<div class="card"><h3>' + I('form') + 'استبانات مطلوبة</h3>' + (sv.map(function (x) { return '<a class="evr link nod" target="_blank" href="' + esc(survUrl(x.id)) + '"><span><b>' + esc(x.title) + '</b><small>اضغطي للإجابة</small></span></a>'; }).join('') || '<p class="muted">لا استبانات مفتوحة</p>') + '</div></div>' +
    (t ? VIEWS.teacherFile(S.tid, 1) : '<div class="empty">' + I('info') + 'لم يُربط حسابك بملف معلمة بعد.</div>');
};

/* ---------- التقويم الإشرافي ---------- */
VIEWS.cal = function (s) {
  var q = S.q.cal || {}, mode = q.mode || 'month', base = q.m || td().slice(0, 7);
  var ev = calEvents();
  if (S.role === 't') ev = ev.filter(function (e) { var r = D.rec[e.id]; return r && (r.tid === S.tid || r.vis === 'all'); });
  var y = +base.slice(0, 4), m = +base.slice(5, 7), body = '';
  var nav = '<div class="seg">' + [['day', 'يومي'], ['week', 'أسبوعي'], ['month', 'شهري'], ['year', 'سنوي']].map(function (x) { return '<button class="' + (mode === x[0] ? 'on' : '') + '" data-a="calmode" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
    '<button class="btn sm" data-a="calnav" data-v="-1">' + I('back') + '</button><b class="calt">' + (mode === 'year' ? y : MONTHS[m - 1] + ' ' + y) + '</b><button class="btn sm" data-a="calnav" data-v="1">' + I('next') + '</button><button class="btn sm" data-a="calnav" data-v="0">اليوم</button>';
  if (mode === 'month') {
    var first = new Date(y, m - 1, 1), start = (first.getDay() + 1) % 7, days = new Date(y, m, 0).getDate(), cells = '';
    for (var i = 0; i < start; i++) cells += '<div class="cd x"></div>';
    for (var dd = 1; dd <= days; dd++) {
      var ds = y + '-' + pad(m) + '-' + pad(dd), es = ev.filter(function (e) { return e.date === ds; });
      cells += '<div class="cd' + (ds === td() ? ' today' : '') + '"><span class="dn2">' + dd + '</span>' + es.slice(0, 3).map(function (e) { return '<i class="ce ' + (e.late ? 'low' : e.done ? 'ok' : '') + '" data-a="open" data-id="' + e.id + '" title="' + esc(e.t) + '">' + esc(e.t) + '</i>'; }).join('') + (es.length > 3 ? '<i class="more" data-a="calday" data-v="' + ds + '">+' + (es.length - 3) + '</i>' : '') + '</div>';
    }
    body = '<div class="calg">' + ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'].map(function (d) { return '<div class="cw">' + d + '</div>'; }).join('') + cells + '</div>';
  } else if (mode === 'year') {
    body = vcols(MONTHS.map(function (mn, i) { return {l:mn.slice(0, 3), v:ev.filter(function (e) { return e.date.slice(0, 7) === y + '-' + pad(i + 1); }).length}; }));
  } else {
    var from = q.d || td(), to = from;
    if (mode === 'week') { var dt0 = new Date(from); dt0.setDate(dt0.getDate() - (dt0.getDay() + 1) % 7); from = dt0.toISOString().slice(0, 10); dt0.setDate(dt0.getDate() + 6); to = dt0.toISOString().slice(0, 10); }
    var es2 = ev.filter(function (e) { return e.date >= from && e.date <= to; }).sort(by(function (e) { return e.date; }));
    body = '<p class="muted">' + fdate(from) + (to !== from ? ' — ' + fdate(to) : '') + '</p>' + (es2.map(function (e) { return itemRow({id:e.id, t:e.t, due:e.date, st:e.done ? 'منجز' : ''}); }).join('') || '<p class="muted">لا مواعيد.</p>');
  }
  var late = ev.filter(function (e) { return e.late; }).sort(by(function (e) { return e.date; }));
  return head(s, '', 'كل تاريخ يُدخل في أي قسم يظهر هنا تلقائيًا') + '<div class="card"><div class="calbar">' + nav + '</div>' + body + '</div>' +
    '<div class="card"><h3>' + I('alert') + 'متأخرات تحتاج متابعة <small>(' + late.length + ')</small></h3>' + (late.slice(0, 20).map(function (e) { return itemRow({id:e.id, t:e.t, due:e.date, st:''}); }).join('') || '<p class="muted">لا متأخرات.</p>') + '</div>';
};
function calEvents() {
  var out = [];
  recs().forEach(function (r) {
    var s = sec(r.sec); if (!s) return;
    fieldsOf(s).filter(function (x) { return x.t === 'd'; }).forEach(function (x) {
      var v = r.d[x.k]; if (!v) return;
      var done = x.k === 'rdue' ? DONE_RX.test(r.d.rst || '') : x.k === 'due' ? r.t_st === 'منجزة' : true;
      var fut = /rdue|due|fdate|refol|f\dd|to/.test(x.k);
      out.push({id:r.id, date:v, t:(fut ? x.l + ': ' : s.t.split(' ').slice(0, 2).join(' ') + ': ') + recTitle(r), done:fut ? done : true, late:fut && !done && v < td()});
    });
  });
  return out;
}

/* ---------- سجل الدعم والتوصيات المركزي ---------- */
VIEWS.support = function (s) {
  var q = S.q.support || {}, R = allRecs();
  if (S.role === 't') R = R.filter(function (x) { return x.tid === S.tid; });
  R = R.filter(function (x) { return (!q.t || x.tid === q.t) && (!q.src || x.sec === q.src) && (!q.pri || x.pri === q.pri) && (!q.st || (q.st === 'late' ? isLate(x.due, x.st) : x.st === q.st)); }).sort(by(function (x) { return x.due || x.date || ''; }));
  var srcs = {}; allRecs().forEach(function (x) { srcs[x.sec] = 1; });
  var c = cnt(R, function (x) { return x.st; }), late = R.filter(function (x) { return isLate(x.due, x.st); }).length;
  var tools = canEdit() ? '<button class="btn gold" data-a="add" data-s="support">' + I('plus') + 'توصية مباشرة</button>' : '';
  return head(s, tools + '<button class="btn" data-a="supxls">' + I('xls') + 'Excel</button>', 'سجل مركزي يجمع كل توصية تُكتب في أي قسم، مرتبطة بالمعلمة ومصدرها وموعدها') +
    '<div class="kpis sm"><div class="kpi"><b>' + R.length + '</b><small>توصية</small></div>' + LISTS.rst.map(function (k) { return '<div class="kpi ' + tone(k) + '"><b>' + (c[k] || 0) + '</b><small>' + k + '</small></div>'; }).join('') + '<div class="kpi low"><b>' + late + '</b><small>تجاوزت الموعد</small></div></div>' +
    '<div class="fbar">' + (S.role !== 't' ? selF('t', 'كل المعلمات', optsOf('tc'), q.t, 'support') : '') + selF('src', 'كل المصادر', Object.keys(srcs).map(function (k) { return {v:k, l:sec(k) ? sec(k).t : k}; }), q.src, 'support') + selF('pri', 'كل الأولويات', optsOf('pri'), q.pri, 'support') + selF('st', 'كل الحالات', optsOf('rst').concat([{v:'late', l:'المتأخرة فقط'}]), q.st, 'support') + '</div>' +
    (R.length ? '<div class="tw"><table class="tb"><thead><tr><th>المعلمة</th><th>التوصية</th><th>المصدر</th><th>الأولوية</th><th>التاريخ</th><th>الموعد</th><th>الحالة</th><th>الشواهد</th><th>الأثر</th></tr></thead><tbody>' + R.map(function (x) {
      return '<tr class="' + (isLate(x.due, x.st) ? 'late' : '') + '"><td>' + esc(tname(x.tid) || 'عام') + '</td><td class="wide" data-a="open" data-id="' + x.id + '">' + esc(x.rec) + '</td><td>' + esc(sec(x.sec) ? sec(x.sec).t : '') + '</td><td>' + chip(x.pri) + '</td><td>' + fdate(x.date) + '</td><td>' + fdate(x.due) + (isLate(x.due, x.st) ? ' ' + chip('متأخرة') : '') + '</td><td>' +
        (canEdit() ? '<select class="ist" data-a="rst" data-id="' + x.id + '">' + LISTS.rst.map(function (o) { return '<option' + (o === x.st ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select>' : chip(x.st)) + '</td><td>' + (x.ev || '—') + '</td><td>' + esc(x.imp || '—') + '</td></tr>';
    }).join('') + '</tbody></table></div>' : '<div class="empty">' + I('hand') + '<b>لا توصيات</b><span>كل توصية تُكتب في زيارة أو متابعة أو اختبار تظهر هنا تلقائيًا.</span></div>');
};

/* ---------- الزيارات: الجدول العام + المقارنة ---------- */
VIEWS.visits = function (s) {
  var V = vrecs('visits'), lvF = fieldsOf(s).filter(function (x) { return x.t === 'lv'; });
  var cmp = V.length ? '<div class="g2"><div class="card"><h3>' + I('eye') + 'متوسط كل مؤشر في كل الزيارات</h3>' + hbars(lvF.map(function (x) { return {l:x.l, v:avg(V.map(function (r) { return lvNum(r.d[x.k]); }))}; }), {max:4}) + '</div>' +
    '<div class="card"><h3>' + I('users') + 'متوسط الأداء لكل معلمة</h3>' + hbars(teachers().map(function (t) { var a = V.filter(function (r) { return r.tid === t.id; }); return {l:t.d.name, v:avg(a.map(visitLv)), n:a.length}; }).filter(function (x) { return x.v != null; }), {max:4}) + '</div></div>' : '';
  var note = '<p class="note">' + I('info') + 'مؤشرات النموذج قابلة للتعديل لتطابق القالب الرسمي: من «إضافة أقسام وأعمال جديدة» غيّري أسماء المؤشرات أو أضيفي مؤشرات جديدة، وارفعي القالب الرسمي في بنك الشواهد.</p>';
  return secView(s).replace('<div class="fbar">', note + cmp + '<div class="fbar">');
};

/* ---------- مقارنة النتائج والتحليل ---------- */
var DIMS = {tc:'المعلمة', g:'الصف', cl:'الشعبة', sb:'المادة', sec:'نوع الاختبار', phase:'المرحلة', sem:'الفصل', y:'العام الدراسي', m:'الشهر'};
function dimVal(r, k) { if (k === 'tc') return tname(r.tid); if (k === 'sec') return sec(r.sec) ? sec(r.sec).t : r.sec; if (k === 'y') return r.y || C('year'); if (k === 'sem') return r.d.sem || r.s || ''; if (k === 'm') { var d = recDate(r); return d ? MONTHS[+d.slice(5, 7) - 1] : ''; } if (k === 'cl') return r.d.g && r.d.cl ? r.d.g + '/' + r.d.cl : ''; return r.d[k] || ''; }
function groupRes(rows, dim, meas) {
  var g = {};
  rows.forEach(function (r) { var k = dimVal(r, dim), v = num(r.d[meas]); if (!k || v == null) return; var n = num(r.d.n) || 1; g[k] = g[k] || {s:0, n:0, c:0}; g[k].s += v * n; g[k].n += n; g[k].c++; });
  return Object.keys(g).map(function (k) { return {l:k, v:g[k].s / g[k].n, n:g[k].n, c:g[k].c}; });
}
VIEWS.compare = function (s) {
  var q = S.q.compare || {}, src = q.src || 'all', meas = q.meas || 'avg', dim = q.dim || 'g', typ = q.typ || 'bar';
  var rows = resRows().filter(function (r) { return src === 'all' || r.sec === src; }).filter(function (r) { return S.role !== 't' || r.tid === S.tid; });
  if (q.fsb) rows = rows.filter(function (r) { return r.d.sb === q.fsb; });
  var G = groupRes(rows, dim, meas).sort(by(function (x) { var i = LISTS.g.indexOf(x.l), j = MONTHS.indexOf(x.l); return i >= 0 ? 'a' + i : j >= 0 ? 'b' + pad((j + 4) % 12) : x.l; })), tot = sum(G.map(function (x) { return x.n; })), tgt = +C('target');
  var ml = {avg:'المتوسط', mast:'نسبة الإتقان', pass:'نسبة النجاح'}[meas];
  var ctl = '<div class="fbar">' + selF('src', 'كل الاختبارات', [{v:'diag', l:'التشخيصية'}, {v:'short', l:'الأسئلة القصيرة'}, {v:'achieve', l:'التحصيلية'}], src === 'all' ? '' : src, 'compare') +
    '<select data-q="meas" data-s="compare">' + [['avg', 'المتوسط'], ['mast', 'نسبة الإتقان'], ['pass', 'نسبة النجاح']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === meas ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' +
    '<select data-q="dim" data-s="compare">' + Object.keys(DIMS).map(function (k) { return '<option value="' + k + '"' + (k === dim ? ' selected' : '') + '>مقارنة حسب ' + DIMS[k] + '</option>'; }).join('') + '</select>' +
    selF('fsb', 'كل المواد', optsOf('sb'), q.fsb, 'compare') +
    '<div class="seg">' + [['bar', 'أعمدة'], ['line', 'خطي'], ['heat', 'حرارية'], ['gap', 'الفجوات'], ['scatter', 'انتشار'], ['prepost', 'قبلي/بعدي']].map(function (x) { return '<button class="' + (typ === x[0] ? 'on' : '') + '" data-a="cmptyp" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
  var ch;
  if (typ === 'bar') ch = hbars(G, {max:100, unit:'%', tone:1, target:tgt});
  else if (typ === 'line') { var dims2 = Object.keys(cnt(rows, function (r) { return dimVal(r, 'm'); })); var mOrd = MONTHS.filter(function (m) { return dims2.indexOf(m) >= 0; }); var ser = Object.keys(cnt(rows, function (r) { return dimVal(r, dim); })).slice(0, 6).map(function (k) { var rr = rows.filter(function (r) { return dimVal(r, dim) === k; }); return {name:k, pts:mOrd.map(function (mm) { var gg = groupRes(rr.filter(function (r) { return dimVal(r, 'm') === mm; }), 'y', meas)[0]; return gg ? gg.v : null; })}; }); ch = lines(ser, mOrd) + '<p class="cap">تطور ' + ml + ' عبر الأشهر لكل ' + DIMS[dim] + '.</p>'; }
  else if (typ === 'heat') { var rl = Object.keys(cnt(rows, function (r) { return dimVal(r, dim); })).sort(), cl = LISTS.sb; ch = heat(rl, cl, function (a, b) { var gg = groupRes(rows.filter(function (r) { return dimVal(r, dim) === a && r.d.sb === b; }), 'y', meas)[0]; return gg ? {v:gg.v, n:gg.n} : null; }); }
  else if (typ === 'gap') ch = hbars(G.map(function (x) { return {l:x.l, v:Math.max(0, tgt - x.v), n:x.n}; }).sort(by(function (x) { return x.v; }, true)), {color:'#FF8787'}) + '<p class="cap">الفجوة = المستهدف (' + tgt + '٪) − ' + ml + ' الفعلي. الصفر يعني تحقق المستهدف.</p>';
  else if (typ === 'scatter') ch = scatter(rows.map(function (r) { return {x:num(r.d.avg), y:num(r.d.mast), l:recTitle(r)}; }), 'المتوسط', 'نسبة الإتقان');
  else ch = prePost(dim);
  var tbl = G.length ? '<div class="tw"><table class="tb"><thead><tr><th>' + DIMS[dim] + '</th><th>' + ml + '</th><th>عدد الطلبة (العينة)</th><th>عدد الاختبارات</th><th>مقابل المستهدف</th></tr></thead><tbody>' + G.map(function (x) { return '<tr><td>' + esc(x.l) + '</td><td>' + pc(x.v) + '</td><td>' + x.n + '</td><td>' + x.c + '</td><td>' + chip(x.v >= tgt ? 'متحقق' : 'دون المستهدف بـ ' + r1(tgt - x.v)) + '</td></tr>'; }).join('') + '<tr class="tot"><td>الإجمالي</td><td>' + pc(wavg(rows, meas)) + '</td><td>' + tot + '</td><td>' + rows.length + '</td><td></td></tr></tbody></table></div>' : '';
  /* باريتو الأخطاء الشائعة وإتقان المهارات */
  var errs = {}; rows.forEach(function (r) { String(r.d.err || '').split(/\n|،|؛/).map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (e) { errs[e] = (errs[e] || 0) + 1; }); });
  var sk = {}; rows.forEach(function (r) { String(r.d.skills || '').split('\n').forEach(function (l) { var m = l.split(/[=:]/); if (m.length < 2) return; var v = num(m[1].replace('%', '').replace('٪', '')); if (v == null) return; var k = m[0].trim(); sk[k] = sk[k] || []; sk[k].push(v); }); });
  var anl = recs('anl').filter(function (r) { return S.role !== 't'; });
  return head(s, '<button class="btn" data-a="cmpxls">' + I('xls') + 'Excel</button>', 'كل الأرقام محسوبة من السجلات المدخلة فقط، موزونة بعدد الطلبة، مع حجم العينة') + ctl +
    '<div class="card"><h3>' + I('chart') + ml + ' حسب ' + DIMS[dim] + '</h3>' + ch + '</div>' + tbl +
    '<div class="g2"><div class="card"><h3>' + I('alert') + 'باريتو الأخطاء الشائعة</h3>' + pareto(Object.keys(errs).map(function (k) { return {l:k, v:errs[k]}; })) + '</div>' +
    '<div class="card"><h3>' + I('target') + 'إتقان المهارات</h3>' + hbars(Object.keys(sk).map(function (k) { return {l:k, v:avg(sk[k]), n:sk[k].length}; }).sort(by(function (x) { return x.v; })).slice(0, 12), {max:100, unit:'%', tone:1, target:tgt}) + '</div></div>' +
    (S.role !== 't' ? '<div class="card"><h3>' + I('grid') + 'أدوات التحليل: SWOT، عظم السمكة (السبب والنتيجة)، شجرة المشكلة، دورة التحسين</h3><div class="qa">' + [['swot', 'تحليل SWOT'], ['fish', 'عظم السمكة'], ['tree', 'شجرة المشكلة'], ['pdca', 'دورة التحسين PDCA']].map(function (x) { return '<button class="btn" data-a="anl" data-v="' + x[0] + '">' + I('plus') + x[1] + '</button>'; }).join('') + '</div>' +
      (anl.length ? anl.map(anlHTML).join('') : '<p class="muted">لم يُنشأ تحليل بعد. تُبنى هذه الأدوات بما تكتبينه أنتِ من واقع البيانات.</p>') + '</div>' : '');
};
function prePost(dim) {
  var pairs = [];
  recs('init').concat(recs('low')).concat(recs('improve')).filter(inPeriod).forEach(function (r) { var a = num(r.d.pre != null ? r.d.pre : r.d.before), b = num(r.d.post != null ? r.d.post : r.d.after); if (a != null && b != null) pairs.push({l:recTitle(r), a:a, b:b}); });
  var G = {}; resRows().forEach(function (r) { if (!r.d.phase || r.d.phase === 'مرحلي') return; var k = dimVal(r, dim) + ' · ' + (r.d.sb || ''); G[k] = G[k] || {}; var v = num(r.d.avg); if (v == null) return; var n = num(r.d.n) || 1; var p = r.d.phase === 'قبلي' ? 'a' : 'b'; G[k][p] = G[k][p] || {s:0, n:0}; G[k][p].s += v * n; G[k][p].n += n; });
  Object.keys(G).forEach(function (k) { if (G[k].a && G[k].b) pairs.push({l:k, a:G[k].a.s / G[k].a.n, b:G[k].b.s / G[k].b.n}); });
  if (!pairs.length) return noData('لا توجد أزواج قبلي/بعدي بعد (من المبادرات، أو منخفضي التحصيل، أو الاختبارات التشخيصية بمرحلتي قبلي وبعدي).');
  return '<div class="tw"><table class="tb"><thead><tr><th>البند</th><th>قبلي</th><th>بعدي</th><th>نسبة التحسن</th></tr></thead><tbody>' + pairs.map(function (p) { var imp = p.a ? (p.b - p.a) / p.a * 100 : null; return '<tr><td>' + esc(p.l) + '</td><td>' + pc(p.a) + '</td><td>' + pc(p.b) + '</td><td>' + chip((imp >= 0 ? 'تحسن ' : 'تراجع ') + pc(Math.abs(imp))) + '</td></tr>'; }).join('') + '</tbody></table></div>' + scatter(pairs.map(function (p) { return {x:p.a, y:p.b, l:p.l}; }), 'القبلي', 'البعدي');
}
var ANL = {swot:['تحليل SWOT', [['s', 'نقاط القوة'], ['w', 'نقاط الضعف'], ['o', 'الفرص'], ['t', 'التهديدات']]], fish:['عظم السمكة', [['p', 'المشكلة (رأس السمكة)'], ['c1', 'الطالب'], ['c2', 'المعلمة'], ['c3', 'المنهج'], ['c4', 'البيئة'], ['c5', 'الأسرة'], ['c6', 'التقويم']]],
  tree:['شجرة المشكلة', [['p', 'المشكلة الأساسية (الجذع)'], ['c', 'الأسباب (الجذور)'], ['e', 'الآثار (الفروع)'], ['s', 'الحلول المقترحة']]], pdca:['دورة التحسين PDCA', [['p', 'خطّط'], ['d', 'نفّذ'], ['c', 'افحص'], ['a', 'حسّن/اعتمد']]]};
function anlHTML(r) {
  var a = ANL[r.d.kind] || ANL.swot, cls = r.d.kind === 'fish' ? 'fish' : r.d.kind === 'tree' ? 'tree' : 'quad';
  return '<div class="anl ' + cls + '"><div class="anlh"><b>' + I('grid') + esc(a[0]) + ': ' + esc(r.d.title || '') + '</b><span>' + fdate(r.d.date) + ' <button class="btn sm" data-a="anledit" data-id="' + r.id + '">' + I('edit') + 'تعديل</button></span></div><div class="anlb">' +
    a[1].map(function (x) { return '<div class="ab ab-' + x[0] + '"><h5>' + esc(x[1]) + '</h5><p>' + esc(r.d[x[0]] || '—').replace(/\n/g, '<br>') + '</p></div>'; }).join('') + '</div></div>';
}
function anlForm(kind, id) {
  var r = id ? D.rec[id] : null, d = r ? r.d : {kind:kind, date:td()}; kind = d.kind;
  var a = ANL[kind];
  var m = modal('<h3>' + esc(a[0]) + '</h3>', '<form id="af" class="fg"><div class="fi w"><label>العنوان/الموضوع</label><input name="title" value="' + esc(d.title || '') + '"></div>' + a[1].map(function (x) { return '<div class="fi w"><label>' + esc(x[1]) + '</label><textarea name="' + x[0] + '" rows="3">' + esc(d[x[0]] || '') + '</textarea></div>'; }).join('') + '</form>',
    '<button class="btn gold" data-ok>' + I('check') + 'حفظ</button>' + (id ? '<button class="btn danger" data-a="del" data-id="' + id + '">' + I('trash') + 'حذف</button>' : '') + '<button class="btn" data-a="close">إلغاء</button>', 'form');
  $('[data-ok]', m).onclick = function () { var o = {kind:kind, date:d.date}; $$('#af [name]', m).forEach(function (el) { if (el.value.trim()) o[el.name] = el.value.trim(); }); saveRec({id:id, sec:'anl', d:o, vis:'admin', at:r && r.at}).then(function () { closeModal(); }); };
}

/* ---------- رصد الاحتياجات التدريبية ---------- */
VIEWS.needs = function (s) {
  var N = vrecs('needs'); if (S.role === 't') N = N.filter(function (r) { return r.tid === S.tid; });
  var top = {}; N.forEach(function (r) { var k = (r.d.topic || '').trim(); if (!k) return; top[k] = top[k] || {c:0, t:{}}; top[k].c++; if (r.tid) top[k].t[r.tid] = 1; });
  var area = cnt(N, function (r) { return r.d.area; }), pri = cnt(N, function (r) { return r.d.pri; }), st = cnt(N, function (r) { return r.d.st || 'جديد'; });
  var tot = N.length, nsv = Object.keys(D.srv).filter(function (k) { return D.srv[k].kind === 'needs'; })[0];
  var newResp = nsv ? Object.keys(D.resp).filter(function (k) { return D.resp[k].sid === nsv && !recs('needs').some(function (r) { return r.d.from === k; }); }).length : 0;
  var tools = isAdm() ? '<button class="btn" data-a="needlink">' + I('link') + (nsv ? 'رابط الرصد الآمن' : 'إنشاء رابط رصد آمن') + '</button>' + (newResp ? '<button class="btn gold" data-a="needimp">' + I('download') + 'استيراد ' + newResp + ' رد من الرابط</button>' : '') : '';
  var anal = tot && S.role !== 't' ? '<div class="g2"><div class="card"><h3>' + I('chart') + 'باريتو الاحتياجات الأكثر تكرارًا</h3>' + pareto(Object.keys(top).map(function (k) { return {l:k, v:top[k].c}; })) + '</div>' +
    '<div class="card"><h3>' + I('grid') + 'التوزيع حسب المجال <small>(نسبة من ' + tot + ')</small></h3>' + hbars(Object.keys(area).map(function (k) { return {l:k, v:area[k] / tot * 100, n:area[k]}; }).sort(by(function (x) { return x.v; }, true)), {max:100, unit:'%'}) + '</div>' +
    '<div class="card"><h3>' + I('flag') + 'الأولوية</h3>' + donut(Object.keys(pri).map(function (k) { return {l:k, v:pri[k]}; }), 'احتياج') + '</div>' +
    '<div class="card"><h3>' + I('cycle') + 'مسار المعالجة</h3>' + hbars(LISTS.need.map(function (k) { return {l:k, v:st[k] || 0}; }), {}) + '</div></div>' +
    '<div class="card"><h3>' + I('rocket') + 'الاحتياجات المشتركة: اعتمادها وتحويلها إلى خطة إنماء مهني</h3><div class="tw"><table class="tb"><thead><tr><th>الاحتياج</th><th>التكرار</th><th>النسبة</th><th>المعلمات</th><th></th></tr></thead><tbody>' + Object.keys(top).sort(function (a, b) { return top[b].c - top[a].c; }).slice(0, 10).map(function (k) { return '<tr><td>' + esc(k) + '</td><td>' + top[k].c + '</td><td>' + pc(top[k].c / tot * 100) + '</td><td>' + esc(Object.keys(top[k].t).map(tname).join('، ')) + '</td><td>' + (isAdm() ? '<button class="btn sm gold" data-a="need2pd" data-v="' + esc(k) + '">' + I('check') + 'اعتماد وإنشاء برنامج</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div></div>' : '';
  return secView(s).replace('<div class="va">', '<div class="va">' + tools).replace('<div class="fbar">', anal + '<div class="fbar">');
};

/* ---------- النشرات مع إقرار القراءة ---------- */
VIEWS.bulletin = function (s) {
  var B = vrecs('bulletin').sort(by(function (r) { return r.d.date || ''; }, true)), T = teachers();
  var acks = function (id) { return Object.keys(D.ack).map(function (k) { return D.ack[k]; }).filter(function (a) { return a.rid === id; }); };
  return head(s, canEdit() ? '<button class="btn gold" data-a="add" data-s="bulletin">' + I('plus') + 'نشرة جديدة</button>' : '', 'تصل النشرة لكل المعلمات، وتؤكد كل معلمة قراءتها') +
    (B.length ? B.map(function (b) {
      var a = acks(b.id), mine = D.ack[b.id + '_' + S.uid];
      return '<div class="card bl"><div class="anlh"><b>' + I('paper') + esc(b.d.title) + '</b><span>' + fdate(b.d.date) + '</span></div><p>' + esc(b.d.body || '').replace(/\n/g, '<br>') + '</p>' + (b.d.link ? '<p><a class="nod" target="_blank" rel="noopener" href="' + esc(b.d.link) + '">' + I('link') + 'الرابط المرفق</a></p>' : '') + evOf(b).map(evRow).join('') +
        '<div class="blf">' + (S.role === 't' ? (mine ? chip('مقروءة ✓ ' + fts(mine.at)) : '<button class="btn gold" data-a="ack" data-id="' + b.id + '">' + I('check') + 'قرأتُ النشرة</button>') : '<span class="muted">قرأتها ' + a.length + ' من ' + T.length + (a.length ? ': ' + esc(a.map(function (x) { return x.name; }).join('، ')) : '') + '</span>' + (canEdit() ? ' <button class="btn sm" data-a="open" data-id="' + b.id + '">' + I('edit') + 'إدارة</button>' : '')) + '</div></div>';
    }).join('') : emptyBox(s));
};

/* ---------- توزيع الأعمال ---------- */
var TST = ['جديدة', 'قيد التنفيذ', 'منجزة'];
VIEWS.tasks = function (s) {
  var K = vrecs('tasks'); if (S.role === 't') K = K.filter(function (r) { return r.tid === S.tid; });
  var q = S.q.tasks || {}; if (q.t) K = K.filter(function (r) { return r.tid === q.t; });
  var col2 = TST.map(function (st) {
    var it = K.filter(function (r) { return (r.t_st || 'جديدة') === st; }).sort(by(function (r) { return r.d.due || ''; }));
    return '<div class="kcol"><h4>' + chip(st) + ' <b>' + it.length + '</b></h4>' + it.map(function (r) { var late = isLate(r.d.due, r.t_st === 'منجزة' ? 'منجز' : ''); return '<div class="kc' + (late ? ' late' : '') + '" data-a="open" data-id="' + r.id + '"><b>' + esc(r.d.title) + '</b><small>' + esc(tname(r.tid)) + ' · ' + fdate(r.d.due) + '</small>' + (late ? chip('متأخرة') : '') + ((r.t_ev || []).length ? '<span class="evc">' + I('archive') + r.t_ev.length + '</span>' : '') + (r.t_note ? '<p>' + esc(r.t_note) + '</p>' : '') + '</div>'; }).join('') + '</div>';
  }).join('');
  return head(s, (canEdit() ? '<button class="btn gold" data-a="add" data-s="tasks">' + I('plus') + 'تكليف جديد</button>' : '') + '<button class="btn" data-a="xls" data-s="tasks">' + I('xls') + 'Excel</button>', 'تكليف، موعد، متابعة الحالة والشواهد، وتنبيه بالتأخر') +
    (S.role !== 't' ? '<div class="fbar">' + selF('t', 'كل المعلمات', optsOf('tc'), q.t, 'tasks') + '</div>' : '') + '<div class="kanban">' + col2 + '</div>';
};
function teacherReply(id) {
  var r = D.rec[id], mine = recs('evidence').filter(function (e) { return e.tid === S.tid || e.by === S.uid; });
  var sts = r.sec === 'tasks' ? TST : ['اطلعتُ عليها', 'قيد التنفيذ', 'منفذة'];
  var m = modal('<h3>' + esc(recTitle(r)) + '</h3>', '<form id="trf" class="fg"><div class="fi"><label>الحالة</label><select name="st">' + sts.map(function (o) { return '<option' + (o === r.t_st ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></div><div class="fi w"><label>ملاحظتي</label><textarea name="note" rows="3">' + esc(r.t_note || '') + '</textarea></div></form>' +
    '<h4 class="sh">' + I('archive') + 'إرفاق شواهد</h4><div class="evp"><div class="evl">' + mine.map(function (e) { return '<label><input type="checkbox" value="' + e.id + '"' + ((r.t_ev || []).indexOf(e.id) >= 0 ? ' checked' : '') + '>' + I(evIcon(e.d.ft)) + '<span>' + esc(e.d.title) + '</span></label>'; }).join('') + '</div><div class="evnew"><input type="file" data-evfile><input data-evlink type="url" dir="ltr" placeholder="أو رابط"><button type="button" class="btn sm" data-a="evadd">' + I('upload') + 'رفع وربط</button></div></div>',
    '<button class="btn gold" data-ok>' + I('send') + 'إرسال</button><button class="btn" data-a="close">إلغاء</button>', 'form');
  $('[data-ok]', m).onclick = function () {
    var o = {t_st:$('[name=st]', m).value, t_note:$('[name=note]', m).value.trim(), t_ev:$$('.evp input:checked', m).map(function (i) { return i.value; }), t_at:Date.now()};
    patchRec(id, o).then(function () { toast('أُرسل إلى المعلم الأول'); closeModal(); logA('رد المعلمة', r.sec, id, recTitle(r)); });
  };
}

/* ---------- بنك الشواهد ---------- */
VIEWS.evidence = function (s) {
  var q = S.q.evidence || {}, E = recs('evidence');
  if (S.role === 't') E = E.filter(function (e) { return e.tid === S.tid || e.vis === 'all'; });
  var pend = E.filter(function (e) { return e.st === 'pending'; });
  E = E.filter(function (e) { return (!q.ft || e.d.ft === q.ft) && (!q.sk || (e.d.secs || []).indexOf(q.sk) >= 0) && (!q.t || e.tid === q.t) && (!q.p || e.st === 'pending') && (!q.q || norm(e.d.title + ' ' + (e.d.tags || '')).indexOf(norm(q.q)) >= 0); }).sort(by(function (e) { return e.ut || 0; }, true));
  var up = '<div class="card up"><h3>' + I('upload') + 'رفع شاهد جديد</h3><div class="upr"><input id="evT" placeholder="عنوان الشاهد"><input id="evF" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,image/*,video/*"><input id="evL" type="url" dir="ltr" placeholder="أو رابط نور/Drive"><select id="evS"><option value="">ربط بقسم…</option>' + optsOf('secs').map(function (o) { return '<option value="' + o.v + '">' + esc(o.l) + '</option>'; }).join('') + '</select><button class="btn gold" data-a="evup">' + I('upload') + 'رفع</button></div><small class="muted">حتى ٥ م.ب للملف الواحد يُحفظ في المنصة نفسها؛ الملفات الأكبر (الفيديو الطويل مثلًا) تُضاف برابط Drive. ' + (S.role === 't' ? 'تظهر شواهدك بعد اعتماد المعلم الأول.' : '') + '</small></div>';
  return head(s, '', E.length + ' شاهد · الشاهد يُرفع مرة واحدة ويُربط بأي عدد من الأقسام والسجلات') + up +
    (isAdm() && pend.length ? '<p class="note">' + I('bell') + pend.length + ' شاهد بانتظار الاعتماد. <button class="lnk" data-a="qset" data-s="evidence" data-k="p" data-v="' + (q.p ? '' : '1') + '">' + (q.p ? 'عرض الكل' : 'عرضها فقط') + '</button></p>' : '') +
    '<div class="fbar"><div class="fq">' + I('search') + '<input data-q="q" data-s="evidence" value="' + esc(q.q || '') + '" placeholder="بحث بالعنوان أو الكلمات المفتاحية…"></div>' + selF('ft', 'كل الأنواع', optsOf('ftype'), q.ft, 'evidence') + selF('sk', 'كل الأقسام', optsOf('secs'), q.sk, 'evidence') + (S.role !== 't' ? selF('t', 'كل المعلمات', optsOf('tc'), q.t, 'evidence') : '') + '</div>' +
    (E.length ? '<div class="evg">' + E.map(function (e) { return '<div class="evcard' + (e.st === 'pending' ? ' pend' : '') + '" data-a="open" data-id="' + e.id + '"><div class="ei">' + I(evIcon(e.d.ft)) + '</div><b>' + esc(e.d.title) + '</b><small>' + esc(e.d.ft || '') + (e.tid ? ' · ' + esc(tname(e.tid)) : '') + ' · ' + fdate(e.d.date) + '</small><div>' + (e.d.secs || []).slice(0, 3).map(function (k) { return '<span class="chip">' + esc(sec(k) ? sec(k).t.split(' ').slice(0, 2).join(' ') : k) + '</span>'; }).join('') + (e.st === 'pending' ? chip('بانتظار الاعتماد') : '') + '</div></div>'; }).join('') + '</div>' : emptyBox(s));
};

/* ---------- التخصيص بلا مبرمج (قسم ٣٥) ---------- */
VIEWS.custom = function (s) {
  if (!isAdm()) return '<div class="empty">' + I('lock') + 'للمعلم الأول فقط.</div>';
  var L = secs(), icons = ['grid', 'star', 'flag', 'book', 'target', 'rocket', 'gem', 'folder', 'chart', 'users', 'cal', 'bell', 'paper', 'map', 'award', 'compass', 'hand', 'grow'];
  return head(s, '<button class="btn gold" data-a="newsec">' + I('plus') + 'قسم جديد</button>', 'أعيدي التسمية والترتيب والإخفاء، وأضيفي أقسامًا وحقولًا ونماذج جديدة؛ يُطبَّق فورًا على كل الأجهزة') +
    '<div class="tw"><table class="tb cust"><thead><tr><th>#</th><th>اسم القسم</th><th>المجموعة</th><th>الترتيب</th><th>الظهور</th><th>الحقول</th></tr></thead><tbody>' + L.map(function (x, i) {
      return '<tr><td>' + I(x.i || 'grid') + '</td><td><input class="cin" data-a="secname" data-k="' + x.k + '" value="' + esc(x.t) + '"></td><td><select data-a="secgrp" data-k="' + x.k + '">' + GROUPS.map(function (g) { return '<option value="' + g[0] + '"' + (g[0] === x.g ? ' selected' : '') + '>' + g[1] + '</option>'; }).join('') + '</select></td>' +
        '<td><button class="ib" data-a="secmv" data-k="' + x.k + '" data-v="-1" title="أعلى">' + I('up') + '</button><button class="ib" data-a="secmv" data-k="' + x.k + '" data-v="1" title="أسفل">' + I('down') + '</button></td>' +
        '<td><button class="btn sm" data-a="sechide" data-k="' + x.k + '">' + I(x.hide ? 'eyeoff' : 'eye') + (x.hide ? 'مخفي' : 'ظاهر') + '</button></td><td>' + (x.f || x.custom ? '<button class="btn sm" data-a="secfields" data-k="' + x.k + '">' + I('edit') + 'الحقول (' + fieldsOf(x).length + ')</button>' : '<small class="muted">عرض خاص</small>') + (x.custom ? ' <button class="ib" data-a="secdel" data-k="' + x.k + '" title="حذف القسم">' + I('trash') + '</button>' : '') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
};
var FT = [['t', 'نص قصير'], ['ta', 'نص طويل'], ['n', 'رقم'], ['p', 'نسبة ٪'], ['d', 'تاريخ'], ['s', 'اختيار من قائمة'], ['m', 'اختيار متعدد'], ['tc', 'معلمة'], ['y', 'نعم/لا'], ['lv', 'مستوى أداء (٤ مستويات)'], ['u', 'رابط']];
function fieldsEditor(k) {
  var x = sec(k), o = (D.cfg.secs || {})[k] || {}, base = (x.f || []).concat(x.rec ? REC_F : []), add = o.add || [], lbl = o.lbl || {}, hf = o.hf || {};
  var row = function (f, isAdd, i) { return '<tr><td><input class="cin" data-fk="' + f[0] + '" data-add="' + (isAdd ? i : '') + '" value="' + esc(lbl[f[0]] || f[1]) + '"></td><td>' + esc((FT.filter(function (t) { return t[0] === f[2]; })[0] || [0, f[2]])[1]) + (f[3] && Array.isArray(f[3]) ? '<small>: ' + esc(f[3].join('، ')) + '</small>' : '') + '</td><td>' + (isAdd ? '<button class="ib" data-a="fdel" data-i="' + i + '">' + I('trash') + '</button>' : '<label class="sw"><input type="checkbox" data-hf="' + f[0] + '"' + (hf[f[0]] ? '' : ' checked') + '>ظاهر</label>') + '</td></tr>'; };
  var m = modal('<span class="mt">' + I('edit') + 'حقول القسم</span><h3>' + esc(x.t) + '</h3>', '<div class="tw"><table class="tb"><thead><tr><th>التسمية</th><th>النوع</th><th></th></tr></thead><tbody>' + base.map(function (f) { return row(f); }).join('') + add.map(function (f, i) { return row(f, 1, i); }).join('') + '</tbody></table></div>' +
    '<h4 class="sh">' + I('plus') + 'حقل جديد</h4><div class="fg"><div class="fi"><label>التسمية</label><input id="nfl"></div><div class="fi"><label>النوع</label><select id="nft">' + FT.map(function (t) { return '<option value="' + t[0] + '">' + t[1] + '</option>'; }).join('') + '</select></div><div class="fi w"><label>الخيارات (للقوائم، مفصولة بفاصلة)</label><input id="nfo" placeholder="مثال: ممتاز، جيد، مقبول"></div></div><button class="btn" data-a="fadd">' + I('plus') + 'إضافة الحقل</button>',
    '<button class="btn gold" data-ok>' + I('check') + 'حفظ</button><button class="btn" data-a="close">إغلاق</button>', 'form');
  m._k = k; m._add = add.slice();
  $('[data-ok]', m).onclick = function () {
    var cs = Object.assign({}, D.cfg.secs || {}), oo = Object.assign({}, cs[k] || {}), L2 = {}, H2 = {};
    $$('[data-fk]', m).forEach(function (el) { var orig = base.concat(m._add).filter(function (f) { return f[0] === el.dataset.fk; })[0]; if (orig && el.value.trim() && el.value.trim() !== orig[1]) L2[el.dataset.fk] = el.value.trim(); });
    $$('[data-hf]', m).forEach(function (el) { if (!el.checked) H2[el.dataset.hf] = 1; });
    oo.lbl = L2; oo.hf = H2; oo.add = m._add; cs[k] = oo; saveCfg({secs:cs}); closeModal();
  };
}

/* ---------- الإعدادات: الهوية، الحسابات، سجل العمليات، النسخ الاحتياطي ---------- */
VIEWS.settings = function (s) {
  if (!isAdm()) return '<div class="empty">' + I('lock') + 'للمعلم الأول فقط.</div>';
  var U = Object.keys(D.users).map(function (k) { return Object.assign({uid:k}, D.users[k]); });
  var idf = [['platform', 'اسم المنصة'], ['short', 'الاسم المختصر'], ['school', 'المدرسة'], ['field', 'المجال'], ['owner', 'اسم المعلم الأول'], ['ownerTitle', 'المسمى'], ['role2', 'السطر التعريفي'], ['year', 'العام الدراسي الحالي'], ['sem', 'الفصل الحالي'], ['target', 'المستهدف العام للنتائج ٪']];
  return head(s, '', 'هوية المنصة، حسابات المعلمات والإدارة، سجل العمليات، النسخ الاحتياطي والاستعادة') +
    '<div class="g2"><div class="card"><h3>' + I('cog') + 'الهوية والعام الدراسي</h3><form id="idf" class="fg">' + idf.map(function (f) { return '<div class="fi"><label>' + f[1] + '</label>' + (f[0] === 'sem' ? '<select name="sem"><option' + (C('sem') === 'الأول' ? ' selected' : '') + '>الأول</option><option' + (C('sem') === 'الثاني' ? ' selected' : '') + '>الثاني</option></select>' : '<input name="' + f[0] + '" value="' + esc(C(f[0])) + '"' + (f[0] === 'year' || f[0] === 'target' ? ' dir="ltr"' : '') + (f[0] === 'year' ? ' readonly title="يتغير من «الأعوام الدراسية والأرشفة»"' : '') + '>') + '</div>'; }).join('') +
      '<div class="fi w"><label>شعار المدرسة (صورة صغيرة)</label><div class="logo-row">' + logoHTML() + '<input type="file" accept="image/*" id="logoF"><button type="button" class="btn sm" data-a="logodel">إزالة</button></div></div><div class="fi w"><label>شعار رؤية عُمان ٢٠٤٠ (صورة)</label><div class="logo-row">' + visionHTML() + '<input type="file" accept="image/*" id="logo2F"><button type="button" class="btn sm" data-a="logo2del">إزالة</button></div></div></form>' +
      '<button class="btn gold" data-a="idsave">' + I('check') + 'حفظ</button><p class="muted">العام الدراسي يُغلق ويُؤرشف من <a href="#/archive">«الأعوام الدراسية والأرشفة»</a>؛ تبقى سجلاته محفوظة وتظهر باختيار العام من شريط التصفية.</p></div>' +
    '<div class="card"><h3>' + I('users') + 'الحسابات والصلاحيات</h3><p class="muted">المعلم الأول: صلاحية كاملة. المعلمة: ترى ملف إنجازها وما يخصها وما يُنشر للجميع، وتضيف مشاركاتها وشواهدها بانتظار اعتمادك. المديرة: اطلاع على كل شيء عدا السري. الزائرة المعتمدة: اطلاع على ما يُنشر للجميع فقط. الحسابات الجديدة تصل عبر «طلب انضمام» في صفحة الدخول، والقواعد في الخادم تمنع أي حساب غير معتمد أو موقوف.</p>' +
      (U.length ? '<div class="tw"><table class="tb"><thead><tr><th>الاسم</th><th>رقم الهاتف</th><th>الصلاحية</th><th>ملف المعلمة</th><th>الحالة</th></tr></thead><tbody>' + U.map(function (u) { return '<tr><td>' + esc(u.name) + '</td><td class="nod" dir="ltr">' + esc(u.phone || u.u) + '</td><td><select class="ist" data-a="urole" data-id="' + u.uid + '">' + ['t', 'm', 'v'].map(function (k) { return '<option value="' + k + '"' + (u.role === k ? ' selected' : '') + '>' + ROLE_N[k] + '</option>'; }).join('') + '</select></td><td>' + esc(tname(u.tid) || '—') + '</td><td><button class="btn sm" data-a="utog" data-id="' + u.uid + '">' + (u.on === false ? chip('موقوف') : chip('مفعّل')) + '</button></td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted">لا حسابات بعد.</p>') +
      '<button class="btn gold" data-a="newuser">' + I('plus') + 'حساب جديد</button></div></div>' +
    '<div class="g2"><div class="card"><h3>' + I('db') + 'النسخ الاحتياطي والتصدير</h3><div class="qa"><button class="btn gold" data-a="backup">' + I('download') + 'نسخة احتياطية كاملة (JSON)</button><button class="btn" data-a="restore">' + I('upload') + 'استعادة من نسخة</button><button class="btn" data-a="xlsall">' + I('xls') + 'تصدير كل الأقسام Excel</button></div><p class="muted">الاستعادة تضيف السجلات وتحدّثها ولا تحذف شيئًا موجودًا (آمنة). البيانات محفوظة دائمًا في السحابة وتعمل بلا اتصال ثم تُزامن.</p>' + (DEMO ? '<button class="btn danger" data-a="demoreset">' + I('redo') + 'إعادة البيانات التجريبية</button>' : '') + '</div>' +
    '<div class="card"><h3>' + I('log') + 'سجل العمليات <small>(آخر ٣٠٠)</small></h3><div class="logl">' + (D.log.length ? D.log.slice(0, 120).map(function (l) { return '<div><b>' + esc(l.a) + '</b> ' + esc(sec(l.sec) ? sec(l.sec).t : l.sec) + ': ' + esc(l.t) + '<small>' + esc(l.who || '') + ' · ' + fts(l.at) + '</small></div>'; }).join('') : '<p class="muted">لا عمليات بعد.</p>') + '</div></div></div>';
};
function newUserForm() {
  var m = modal('<h3>حساب جديد</h3>', '<form id="uf" class="fg"><div class="fi"><label>الاسم الظاهر</label><input name="name"></div><div class="fi"><label>رقم الهاتف</label><input name="u" dir="ltr" inputmode="tel" placeholder="9xxxxxxx"></div><div class="fi"><label>الرقم السري (٦ فأكثر)</label><input name="p" dir="ltr"></div><div class="fi"><label>الصلاحية</label><select name="role"><option value="t">معلمة</option><option value="m">المديرة / الإدارة</option><option value="v">زائرة معتمدة</option></select></div><div class="fi w"><label>ملف المعلمة المرتبط</label><select name="tid"><option value=""></option>' + optsOf('tc').map(function (o) { return '<option value="' + o.v + '">' + esc(o.l) + '</option>'; }).join('') + '</select></div></form>',
    '<button class="btn gold" data-ok>' + I('check') + 'إنشاء</button><button class="btn" data-a="close">إلغاء</button>', 'form');
  $('[name=tid]', m).onchange = function () { var n = $('[name=name]', m); if (!n.value) n.value = tname(this.value); };
  $('[data-ok]', m).onclick = function () {
    var v = {}; $$('#uf [name]', m).forEach(function (e) { v[e.name] = e.value.trim(); });
    var ph = normPhone(v.u); if (!ph && !(DEMO && /^[a-z]{3,}$/.test(v.u))) return toast('رقم هاتف صحيح', 1); if (ph) v.u = ph;
    if (v.p.length < 6 || !v.name) return toast('رقم سري ٦ فأكثر، واسم ظاهر', 1);
    if (v.role === 't' && !v.tid) return toast('اختاري ملف المعلمة المرتبط', 1);
    createAccount(v.u, v.p).then(function (uid) { return col('users').doc(uid).set({u:v.u.toLowerCase(), phone:ph || '', name:v.name, role:v.role, tid:v.role === 't' ? v.tid : '', on:true, at:Date.now()}); })
      .then(function () { logA('حساب جديد', 'settings', '', v.name + ' (' + v.u + ')'); closeModal(); modal('<h3>تم إنشاء الحساب</h3>', '<p>أرسليه لصاحبة الحساب:</p><div class="cred nod" dir="ltr">' + esc(location.origin + location.pathname + (DEMO ? '?demo=1' : '')) + '<br>رقم الهاتف: <b>' + esc(v.u) + '</b><br>الرقم السري: <b>' + esc(v.p) + '</b></div>'); })
      .catch(function (e) { toast(/already/.test(e.code || '') ? 'اسم المستخدم مستعمل' : 'تعذّر الإنشاء: ' + (e.code || e.message), 1); });
  };
}
function createAccount(un, pass) {
  var sec2 = firebase.apps.filter(function (a) { return a.name === 'sec'; })[0] || firebase.initializeApp(FB, 'sec'), sa = sec2.auth();
  if (EMU && !sa._emu) { sa.useEmulator('http://127.0.0.1:9099'); sa._emu = 1; }
  return sa.createUserWithEmailAndPassword(emailOf(un), pass).then(function (c) { var id = c.user.uid; return sa.signOut().then(function () { return id; }); })
    .catch(function (e) { if (DEMO && /already/.test(e.code || '')) return sa.signInWithEmailAndPassword(emailOf(un), pass).then(function (c) { var id = c.user.uid; return sa.signOut().then(function () { return id; }); }); throw e; });
}
function backup() {
  var out = {app:'waha', v:1, at:Date.now(), demo:DEMO}, cols = ['rec', 'users', 'srv', 'resp', 'ack', 'log'];
  toast('جارٍ تجهيز النسخة…');
  Promise.all(cols.map(function (c) { return col(c).get().then(function (q) { out[c] = q.docs.map(function (d) { return Object.assign({_id:d.id}, d.data()); }); }); }))
    .then(function () { return col('cfg').doc('main').get().then(function (d) { out.cfg = d.exists ? d.data() : {}; }); })
    .then(function () { return col('file').get(); }).then(function (q) { out.file = []; return Promise.all(q.docs.map(function (d) { return d.ref.collection('c').get().then(function (cq) { out.file.push(Object.assign({_id:d.id, _c:cq.docs.map(function (c) { return {i:c.id, d:c.data().d}; })}, d.data())); }); })); })
    .then(function () { var b = new Blob([JSON.stringify(out)], {type:'application/json'}), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'waha-backup-' + td() + '.json'; a.click(); logA('نسخة احتياطية', 'settings', '', ''); })
    .catch(function (e) { toast('تعذّرت النسخة: ' + e.code, 1); });
}
function restore() {
  var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json';
  inp.onchange = function () {
    var rd = new FileReader(); rd.onload = function () {
      try { var o = JSON.parse(rd.result); if (o.app !== 'waha') throw new Error('ليست نسخة من منصة واحة العلم'); } catch (e) { return toast(e.message, 1); }
      restoreObj(o);
    }; rd.readAsText(inp.files[0]);
  };
  inp.click();
}
function restoreObj(o) {
      confirmBox('ستُضاف ' + (o.rec || []).length + ' سجلًا وتُحدَّث الموجودة بنفس المعرّف، ولن يُحذف شيء. متابعة؟', function () {
        var jobs = [];
        ['rec', 'srv', 'resp', 'ack'].forEach(function (c) { (o[c] || []).forEach(function (x) { var id = x._id, d = Object.assign({}, x); delete d._id; jobs.push(col(c).doc(id).set(d)); }); });
        (o.users || []).forEach(function (x) { var d = Object.assign({}, x); delete d._id; jobs.push(col('users').doc(x._id).set(d)); });
        if (o.cfg) jobs.push(col('cfg').doc('main').set(o.cfg, {merge:true}));
        (o.file || []).forEach(function (x) { var d = Object.assign({}, x), cs = d._c || []; delete d._id; delete d._c; jobs.push(col('file').doc(x._id).set(d).then(function () { return Promise.all(cs.map(function (c) { return col('file').doc(x._id).collection('c').doc(c.i).set({d:c.d, by:d.by}); })); })); });
        Promise.all(jobs).then(function () { toast('اكتملت الاستعادة'); logA('استعادة', 'settings', '', (o.rec || []).length + ' سجل'); }).catch(function (e) { toast('تعذّر جزء من الاستعادة: ' + e.code, 1); });
      });
}
