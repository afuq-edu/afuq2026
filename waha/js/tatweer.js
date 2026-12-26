/* =====================================================================
   منصة أعمال المعلم الأول · طبقة التطوير (٢٦ ديسمبر ٢٠٢٦)
   ---------------------------------------------------------------------
   كل ما هنا يقرأ ويكتب في قاعدة السجلات نفسها (سجل واحد لكل عمل):
   ١ أدوات مشتركة ومنع الاحتساب المكرر   ٢ النماذج المختصرة والقوائم الجاهزة
   ٣ زر «إضافة سجل جديد»                 ٤ هوية المدرسة والشعارات
   ٥ خطة المجالات وخطط المواد والتحصيل   ٦ المتابعة بالمعايير
   ٧ حلقات النقاش                        ٨ مجتمعات الممارسة والتخصص
   ٩ إنجازات المعلم الأول                ١٠ نبض المجال وحسابات المدرسة
   ١١ المهام ← الإنجاز والتوصية ← المهمة ١٢ التنبيهات
   ١٣ التقارير الذكية                    ١٤ سجل التعديلات والنسخ الدوري والصلاحيات
   ===================================================================== */
'use strict';

/* ========================= ١) أدوات مشتركة ========================= */
/* سجلات العمل الفعلية: بلا المرفقات والبيانات الأساسية وما ينتظر الاعتماد، والمهمة التي تحولت إلى إنجاز تُحسب مرة واحدة */
var NOT_WORK = /^(teachers|evidence|myeval|npf|tdone|suggest|leave)$/;
function isWork(r) { return !!(r && r.d && r.st !== 'pending' && !NOT_WORK.test(r.sec) && sec(r.sec) && !(r.sec === 'tasks' && D.rec['ach-' + r.id])); }
function workOf(y) { return recs().filter(function (r) { return isWork(r) && inY(r, y); }); }
function ar(s) { return String(s).replace(/[0-9]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'[c]; }); }
/* العدد مع معدوده بصيغته الصحيحة: واحد، مثنى، جمع، مفرد منصوب */
var PLW = {'معلمة':['معلمة واحدة', 'معلمتان', 'معلمات', 'معلمة'], 'سجل':['سجل واحد', 'سجلان', 'سجلات', 'سجلًا'], 'متابعة':['متابعة واحدة', 'متابعتان', 'متابعات', 'متابعة'], 'يوم':['يوم واحد', 'يومين', 'أيام', 'يومًا'], 'هدف':['هدف واحد', 'هدفان', 'أهداف', 'هدفًا'], 'إنجاز':['إنجاز واحد', 'إنجازان', 'إنجازات', 'إنجازًا'], 'حاضرة':['حاضرة واحدة', 'حاضرتان', 'حاضرات', 'حاضرة'], 'مشاركة':['مشاركة واحدة', 'مشاركتان', 'مشاركات', 'مشاركة'], 'مرفق':['مرفق واحد', 'مرفقان', 'مرفقات', 'مرفقًا'], 'توصية':['توصية مفتوحة', 'توصيتان مفتوحتان', 'توصيات مفتوحة', 'توصية مفتوحة']};
function pl(n, w) { var a = PLW[w], m = n % 100; return n === 1 ? a[0] : n === 2 ? a[1] : n + ' ' + (m >= 3 && m <= 10 ? a[2] : a[3]); }
function yOf(r) { return r.y || C('year'); }
function pctBar(v, c) { v = v == null ? 0 : Math.max(0, Math.min(100, v)); return '<i class="tbar"><em style="width:' + v + '%' + (c ? ';background:' + c : '') + '"></em></i>'; }
/* إنشاء سجل بمعرّف ثابت: تكراره من جهازين ينتج السجل نفسه لا سجلين */
function putRec(id, r, act) {
  var s = sec(r.sec), d = r.d, tid = d.tc || '', now = Date.now(), vis = r.vis || (s && s.vis) || 'admin';
  if (vis === 'teacher' && !tid) vis = 'admin';
  var o = {sec:r.sec, d:d, tid:tid, vis:vis, st:'ok', by:S.uid, at:now, ut:now, y:r.y || C('year'), s:r.s || C('sem'), tids:tidsOf(r.sec, d, tid)};
  D.rec[id] = Object.assign({id:id}, o); scheduleRender();
  return col('rec').doc(id).set(o).then(function () { if (act) logA(act, r.sec, id, recTitle(D.rec[id] || {sec:r.sec, d:d})); return id; });
}
function tcChip(id) { var n = tname(id); return '<span class="tcx"><i>' + esc((n || '؟').charAt(0)) + '</i>' + esc(n) + '</span>'; }

var _pf0 = pfData;
pfData = function (tid, y) {
  var P = _pf0(tid, y), w = P.mine.filter(isWork), of = function (re) { return w.filter(function (r) { return re.test(r.sec); }).sort(by(function (r) { return recDate(r) || ''; }, true)); };
  P.mine = w; P.learn = P.res.concat(of(/^(low|excel|swork|nbook|parents|prep|pace|noor|tquality|subjplan)$/)); P.meet = of(/^(meet|plc|circle)$/); P.init = of(/^(init|tach)$/); P.pd = of(/^(pd|needs)$/);
  return P;
};
yearMetrics = function (y) {
  var R = workOf(y), of = function (k) { return R.filter(function (r) { return r.sec === k; }); }, RES = R.filter(function (r) { return sec(r.sec).res; }), sb = function (n) { return wavg(RES.filter(function (r) { return r.d.sb === n; }), 'avg'); };
  return {y:y, all:R.length, visits:of('visits').length, vl:avg(of('visits').map(visitLv)), res:wavg(RES, 'avg'), mast:wavg(RES, 'mast'), math:sb('الرياضيات'), sci:sb('العلوم'),
    pd:of('pd').length, pdh:sum(of('pd').map(function (r) { return r.d.hours; })), meet:of('meet').length, circle:of('circle').length, plc:of('plc').length, init:of('init').length, pulse:of('pulse').length, tach:of('tach').length, prep:prepPct(of('prep')), checks:of('swork').length + of('noor').length + of('nbook').length};
};

/* ========================= ٢) النماذج المختصرة ========================= */
var READY = {
  rec:['تنويع استراتيجيات التعلم النشط', 'إعداد أنشطة متمايزة لثلاثة مستويات', 'تفعيل بطاقات الخروج في نهاية الحصة', 'تقديم تغذية راجعة مكتوبة للطلبة', 'تنفيذ خطة علاجية قصيرة ومتابعتها', 'حضور حصة مشاهدة لدى زميلة متمكنة'],
  str:['تهيئة محفزة مرتبطة بحياة الطلبة', 'إدارة صفية متميزة', 'تنويع أدوات التقويم', 'توظيف المحسوسات والتقنية', 'مشاركة واسعة من الطلبة'],
  dev:['إعطاء وقت للتفكير بعد السؤال', 'غلق الحصة بتقويم ختامي', 'مراعاة الفروق الفردية', 'توزيع زمن الحصة', 'ربط المفهوم بالمحسوسات'],
  dec:['اعتماد ما نوقش وتنفيذه من الأسبوع القادم', 'توزيع المهام على المعلمات', 'خطة علاجية لكل صف خلال أسبوع', 'متابعة التنفيذ في الاجتماع القادم'],
  agenda:['متابعة قرارات الاجتماع السابق', 'تحليل نتائج الطلبة', 'سير الخطة', 'المبادرات والفعاليات', 'ما يستجد من أعمال'],
  points:['تعميم من إدارة المدرسة', 'مواعيد الاختبارات والتقويم', 'مستجدات المناهج', 'تنظيم العمل المدرسي'],
  out:['اتفاق على التطبيق وقياس الأثر', 'نموذج موحد للمعلمات', 'تبادل زيارات بين المعلمات', 'إطلاع جميع المعلمات والعمل بموجبه'],
  notes:['ملتزمة ومنتظمة', 'تحسن ملحوظ عن المتابعة السابقة', 'تحتاج إلى متابعة قريبة'],
  acts:['ورشة تدريبية', 'زيارات صفية ومتابعة', 'خطة علاجية وإثرائية', 'لقاء مجتمع ممارسة', 'اختبار قصير وقياس الأثر'],
  act:['حصص علاجية أسبوعية', 'بنك أسئلة متدرج', 'مسابقات أسبوعية', 'تحليل نتائج كل اختبار', 'تواصل مع أولياء الأمور']
};
function readyChips(s, x) { var a = READY[x.k]; return a ? '<div class="rdy">' + a.map(function (t) { return '<button type="button" data-a="rdy" data-k="' + x.k + '">' + esc(t) + '</button>'; }).join('') + '</div>' : ''; }
/* قائمة مقترحات لكل حقل نصي: قيم جاهزة + ما كُتب في الحقل نفسه من قبل */
var READY_T = {
  place:['قاعة الاجتماعات', 'مركز مصادر التعلم', 'مختبر العلوم', 'عن بُعد (Teams)', 'المديرية التعليمية'], org:['مدرسة واحة العلم', 'المديرية التعليمية', 'وزارة التعليم'], by:['مدرسة واحة العلم', 'المديرية التعليمية', 'وزارة التعليم'],
  src:['إدارة المدرسة', 'المديرية التعليمية', 'وزارة التعليم', 'زيارة صفية', 'لقاء فردي'], resp:['المعلم الأول', 'معلمات الرياضيات', 'معلمات العلوم', 'جميع معلمات المجال'], target:['الصفوف ١–٤', 'الصفان الأول والثاني', 'الصفان الثالث والرابع', 'جميع معلمات المجال'],
  ind:['متوسط الاختبار التحصيلي', 'نسبة إتقان المهارة', 'نسبة تنفيذ البرامج', 'متوسط أداء الزيارات الصفية']
};
function fieldVals(s, x) {
  var seen = {}, out = [];
  (READY_T[x.k] || []).concat(recs(s.k).sort(by(function (r) { return r.ut || 0; }, true)).map(function (r) { return r.d[x.k]; })).forEach(function (v) { v = v == null ? '' : String(v).trim(); if (v && v.length < 90 && !seen[v]) { seen[v] = 1; out.push(v); } });
  return out.slice(0, 40);
}
function fieldList(s, x) { return x.t === 't' && s && s.k !== 'teachers' && fieldVals(s, x).length ? ' list="dl_' + x.k + '"' : ''; }
function fieldListHTML(s, x) { return fieldList(s, x) ? '<datalist id="dl_' + x.k + '">' + fieldVals(s, x).map(function (v) { return '<option value="' + esc(v) + '">'; }).join('') + '</datalist>' : ''; }

/* تعبئة ذكية داخل النموذج: لا يُكتب ما تعرفه المنصة */
function formSmart(f, s, d, o) {
  var g = function (k) { return $('[name="' + k + '"]', f); }, setIf = function (k, v) { var e = g(k); if (e && !e.value && v) { e.value = v; e.classList.add('auto'); } };
  var byT = function (tid) { var t = D.rec[tid]; if (!t) return; var sb = [].concat(t.d.sb || []), gr = [].concat(t.d.gr || []); if (sb.length === 1) setIf('sb', sb[0]); if (gr.length === 1) setIf('g', gr[0]); };
  var setPr = function (ids, all) { var box = $('.prp', f); if (!box) return; $$('select', box).forEach(function (e) { var on = ids.indexOf(e.dataset.t) >= 0; if (on && !e.value) e.value = 'حضرت'; if (!on && all && e.value === 'حضرت') e.value = ''; e.parentNode.classList.toggle('on', !!e.value); }); };
  var types = function () { var fe = g('file'), ty = g('type'); if (!fe || !ty || s.k !== 'myach') return; var a = achFiles().filter(function (x) { return x.k === fe.value; })[0], cur = ty.value; ty.innerHTML = '<option value=""></option>' + (a ? a.sub : achTypes()).map(function (t) { return '<option' + (t === cur ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join(''); if (cur && !ty.value) ty.insertAdjacentHTML('beforeend', '<option selected>' + esc(cur) + '</option>'); };
  types();
  if (!o.id && d.com && !d.pr) setPr(comMembers(LISTS.com.indexOf(d.com)).map(function (t) { return t.id; }));
  if (!o.id && d.tc) byT([].concat(d.tc)[0]);
  f.addEventListener('change', function (e) {
    var t = e.target, k = t.name;
    if (k === 'tc') byT(t.value);
    if (t.closest('[data-name="_tcs"]')) { var c = $$('[data-name="_tcs"] input:checked', f); if (c.length === 1) byT(c[0].value); }
    if (k === 'com') setPr(comMembers(LISTS.com.indexOf(t.value)).map(function (x) { return x.id; }), 1);
    if (k === 'aud') setPr(audMembers(t.value).map(function (x) { return x.id; }), 1);
    if (k === 'file') types();
    if (k === 'type' && s.k === 'myach' && !g('level').value) { var lv = /مدرسة|داخل/.test(t.value) ? 'المدرسة' : /مديرية/.test(t.value) ? 'المديرية التعليمية' : /وزارة/.test(t.value) ? 'الوزارة' : ''; setIf('level', lv); }
    if (k === 'link' && s.k === 'pulse') pulseLink(t.value, g);
  });
  f.addEventListener('input', function (e) {
    var t = e.target; t.classList && t.classList.remove('auto');
    if (t.name === 'rec') { var b = t.closest('.recb'); if (b) b.classList.toggle('has', !!t.value.trim()); if (t.value.trim()) { setIf('rdue', td(14)); setIf('rpri', 'متوسطة'); setIf('rst', 'جديدة'); } }
    if (t.name === 'link' && s.k === 'pulse') pulseLink(t.value, g);
  });
}
function pulseLink(v, g) {
  var p = /(x|twitter)\.com/i.test(v) ? 'X (تويتر)' : /instagram\.com/i.test(v) ? 'Instagram' : /wa\.me|whatsapp/i.test(v) ? 'واتساب' : ''; if (!p) return;
  g('plat').value = p; var k = g('kind'); if (k && !k.value) k.value = /\/reel\//.test(v) ? 'فيديو' : 'منشور'; if (!g('title').value) g('title').value = 'منشور ' + (p === 'Instagram' ? 'إنستغرام' : 'X') + ' · ' + fdate(td());
}
/* رفع عدة ملفات دفعة واحدة وربطها بالسجل */
function upMany(inp) {
  var box = inp.closest('.evp'), dz = inp.closest('.evdrop'), files = [].slice.call(inp.files || []), n = 0, bad = [], sk = S.formSec || ''; if (!files.length) return;
  var lab = $('b', dz), old = lab.textContent; dz.classList.add('busy');
  files.reduce(function (p, f, i) { return p.then(function () {
    lab.textContent = ar('جارٍ رفع ' + (i + 1) + ' من ' + files.length + '…');
    return addEvidence(f, '', null, sk).then(function (eid) { var e = D.rec[eid]; n++; $('.evl', box).insertAdjacentHTML('afterbegin', '<label class="new"><input type="checkbox" value="' + eid + '" checked>' + I(evIcon(e.d.ft)) + '<span>' + esc(e.d.title) + '</span></label>'); }).catch(function (er) { bad.push(f.name + ': ' + (er.message || er.code || '')); });
  }); }, Promise.resolve()).then(function () { dz.classList.remove('busy'); lab.textContent = old; inp.value = ''; toast(bad.length ? 'رُفع ' + n + '، وتعذّر: ' + bad.join('، ') : 'رُفع ' + n + ' ورُبط بالسجل', bad.length); });
}
document.addEventListener('change', function (e) {
  var t = e.target; if (t.dataset && t.dataset.evmulti != null) { upMany(t); return; }
  if (t.dataset && t.dataset.a === 'setd') { var r = D.rec[t.dataset.id]; if (r && t.value) { var d = Object.assign({}, r.d); d[t.dataset.k] = t.value; saveRec(Object.assign({}, r, {d:d})); } }
});
var _form0 = openForm;
openForm = function (k, id, preset) { S.formSec = k; return _form0(k, id, preset); };

/* ========================= ٣) زر «إضافة سجل جديد» ========================= */
var NEWS_A = [
  ['المتابعة والإشراف', [['visits', 'زيارة أو حصة', 'eye'], ['swork', 'متابعة أعمال الطلبة', 'pen'], ['noor', 'متابعة منصة نور', 'noor'], ['prep', 'متابعة تحضير', 'book'], ['support', 'توصية أو دعم', 'hand'], ['tasks', 'مهمة أو تكليف', 'tasks']]],
  ['اللقاءات والعمل المهني', [['meet', 'اجتماع', 'meet'], ['circle', 'حلقة نقاش', 'headset'], ['pd', 'ورشة أو برنامج', 'grow'], ['plc', 'مجتمع ممارسة', 'circle'], ['init', 'مبادرة أو فعالية', 'rocket'], ['pulse', 'منشور', 'wave']]],
  ['الإنجاز والتعلم', [['tach', 'إنجاز معلمة', 'award'], ['myach', 'إنجازي', 'trophy'], ['achieve', 'نتيجة اختبار', 'target'], ['fieldplan', 'هدف في الخطة', 'map'], ['evidence', 'ملف أو شاهد', 'upload'], ['news', 'تعميم أو مستجد', 'bell']]]
];
var NEWS_T = [['مشاركاتي', [['pd', 'إنماء مهني', 'grow'], ['tach', 'إنجاز أو تكريم', 'trophy'], ['plc', 'مجتمع ممارسة', 'circle'], ['init', 'مبادرة أو فعالية', 'rocket'], ['pulse', 'منشور', 'wave'], ['evidence', 'ملف أو شاهد', 'upload'], ['needs', 'احتياج تدريبي', 'compass'], ['suggest', 'مقترح أو تحدٍّ', 'inbox']]]];
function canAdd() { return (S.role === 'admin' || S.role === 't') && !yClosed(S.F.y && S.F.y !== 'all' ? S.F.y : C('year')); }
function newRec() {
  if (!canAdd()) return toast('هذا العام مؤرشف للاطلاع فقط', 1);
  var L = S.role === 't' ? NEWS_T : NEWS_A, u = ls('waha_used') || {}, all = {}; L.forEach(function (g) { g[1].forEach(function (x) { all[x[0]] = x; }); });
  var tile = function (x) { return '<button class="nrt" data-a="newgo" data-s="' + x[0] + '">' + I(x[2]) + '<b>' + esc(x[1]) + '</b></button>'; };
  var top = Object.keys(u).filter(function (k) { return all[k]; }).sort(by(function (k) { return u[k]; }, true)).slice(0, 3);
  modal('<h3>' + I('plus') + ' إضافة سجل جديد</h3>', '<p class="nrl">تُسجَّل المعلومة مرة واحدة وتظهر وحدها في ملف المعلمة والتقويم والتقارير والإحصائيات.</p>' +
    (top.length > 1 ? '<h4 class="sh">الأكثر استخدامًا</h4><div class="nrg top">' + top.map(function (k) { return tile(all[k]); }).join('') + '</div>' : '') +
    L.map(function (g) { return '<h4 class="sh">' + g[0] + '</h4><div class="nrg">' + g[1].filter(function (x) { var s = sec(x[0]); return s && !s.hide; }).map(tile).join('') + '</div>'; }).join(''), '', 'newrec');
}
function quickBars() {
  if (!$('#shell') || !S.role) return;
  var f = $('#fab'), add = canAdd();
  if (!f) { f = document.createElement('button'); f.id = 'fab'; f.type = 'button'; f.dataset.a = 'newrec'; f.innerHTML = I('plus') + '<span>إضافة سجل جديد</span>'; $('#shell').appendChild(f); }
  f.hidden = !add;
  var b = $('#bbar'); if (!b) { b = document.createElement('nav'); b.id = 'bbar'; b.setAttribute('aria-label', 'التنقل السريع'); $('#shell').appendChild(b); }
  var R = S.route, n = isAdm() ? navBadge() : 0, L = S.role === 't' ? [['#/me', 'ملفي', 'home', R === 'me'], ['#/all', 'الأقسام', 'grid', R === 'all' || R === 'g'], 0, ['#/tasks', 'مهامي', 'tasks', R === 'tasks', menuBadge('tasks')], ['#/pf/' + S.tid, 'إنجازاتي', 'star', R === 'pf']]
    : [['#/dash', 'الرئيسية', 'home', R === 'dash'], ['#/all', 'الأقسام', 'grid', R === 'all' || R === 'g'], add ? 0 : null].concat(isAdm() ? [['#/center', 'التنبيهات', 'bell', R === 'center', n], ['#/pfs', 'الملفات', 'users', R === 'pfs' || R === 'pf']] : S.role === 'm' ? [['#/pfs', 'الملفات', 'users', R === 'pfs' || R === 'pf'], ['#/reports', 'التقارير', 'report', R === 'reports']] : [['#/pulse', 'النبض', 'wave', R === 'pulse']]).filter(function (x) { return x !== null; });
  var h = L.map(function (x) { return x === 0 ? '<button class="bplus" data-a="newrec" aria-label="إضافة سجل جديد">' + I('plus') + '</button>' : '<a href="' + x[0] + '" class="' + (x[3] ? 'on' : '') + '">' + I(x[2]) + '<span>' + x[1] + '</span>' + (x[4] ? '<b class="mbg">' + x[4] + '</b>' : '') + '</a>'; }).join('');
  if (b._h !== h) { b._h = h; b.innerHTML = h; toArabicDigits(b); }
}
var _menu1 = drawMenu;
drawMenu = function () { _menu1(); quickBars(); };

/* ========================= ٤) هوية المدرسة والشعارات ========================= */
function threeLogos() { return '<div class="logos3"><span><img src="' + C('logoM') + '" alt="شعار وزارة التعليم"></span><span class="mid"><img src="' + (D.cfg.logo || DEF.logoS) + '" alt="شعار مدرسة واحة العلم"></span><span><img src="' + C('logo2') + '" alt="شعار رؤية عُمان ٢٠٤٠"></span></div>'; }
var IDC = [['#17468F', 'الأزرق', 'واحة'], ['#67A243', 'الأخضر', 'العلم'], ['#F7923C', 'البرتقالي', 'الكتاب'], ['#EE2A31', 'الأحمر', 'النقطتان']];
VIEWS.identity = function (s) {
  var o = D.cfg.idn || {}, G = recs('goals').filter(inPeriod), T = teachers(), vals = String(idn('values')).split('\n').map(function (x) { return x.trim(); }).filter(Boolean), vi = ['gem', 'users', 'sparkle', 'shield', 'grow', 'flag', 'star', 'heart'];
  var box = function (t, ic, v, wait, prop) { return '<div class="card idc' + (v ? '' : ' wait') + '"><h3>' + I(ic) + t + (prop && isAdm() ? '<small class="chip">نص مقترح قابل للتعديل</small>' : '') + '</h3>' + (v ? '<p class="idq">' + esc(v).replace(/\n/g, '<br>') + '</p>' : '<p class="muted">' + wait + '</p>' + (isAdm() ? '<button class="btn sm" data-a="idnedit">' + I('edit') + 'إضافة النص</button>' : '')) + '</div>'; };
  return head(s, isAdm() ? '<button class="btn gold" data-a="idnedit">' + I('edit') + 'تعديل الهوية</button>' : '', C('school') + ' · ' + C('field')) +
    '<div class="idplate">' + threeLogos() + '<div class="idt"><h2>' + esc(C('school')) + '</h2><p>' + esc(C('field')) + (C('owner') ? ' · ' + esc(C('ownerTitle') + ': ' + C('owner')) : '') + '</p><span class="idm">' + esc(idn('motto')) + '</span></div></div>' +
    '<h2 class="sec2">' + I('home') + 'المدرسة</h2><div class="g2">' + box('رؤية المدرسة', 'eye', o.sv, 'تظهر هنا رؤية المدرسة بعد إضافة نصها.') + box('رسالة المدرسة', 'send', o.sm, 'تظهر هنا رسالة المدرسة بعد إضافة نصها.') + '</div>' +
    '<div class="card"><h3>' + I('palette') + 'الهوية البصرية <small>(ألوان الشعار)</small></h3><div class="idcol">' + IDC.map(function (c) { return '<div><i style="background:' + c[0] + '"></i><b>' + c[1] + '</b><small class="nod" dir="ltr">' + c[0] + '</small></div>'; }).join('') + '</div></div>' +
    '<h2 class="sec2">' + I('flask') + 'المجال الثاني</h2><div class="g2">' + box('رؤية المجال الثاني', 'eye', idn('vision'), '', !o.vision) + box('رسالة المجال الثاني', 'send', idn('mission'), '', !o.mission) + '</div>' +
    '<div class="card"><h3>' + I('gem') + 'القيم</h3><div class="vals">' + vals.map(function (v, i) { return '<div style="animation-delay:' + i * 60 + 'ms">' + I(vi[i % vi.length]) + '<b>' + esc(v) + '</b></div>'; }).join('') + '</div></div>' +
    '<div class="card"><h3>' + I('flag') + 'الأهداف الاستراتيجية <small>(' + G.length + ')</small><a class="lnk" href="#/goals">إدارة الأهداف ومؤشراتها</a></h3>' +
      (G.length ? '<div class="goalg">' + G.map(function (r, i) { var re = num(r.d.real), tg = num(r.d.target); return '<div class="goal" data-a="open" data-id="' + r.id + '"><span class="gno">' + pad(i + 1) + '</span><b>' + esc(r.d.goal) + '</b><small>' + esc(r.d.ind || r.d.dom || '') + '</small>' + (tg ? '<i class="gbar"><em style="width:' + Math.min(100, (re || 0) / tg * 100) + '%"></em></i><small>المتحقق ' + r1(re || 0) + ' من ' + r1(tg) + '</small>' : '') + '</div>'; }).join('') + '</div>'
        : '<p class="muted">لم تُضف الأهداف بعد.</p>' + (isAdm() ? '<p>مقترحات يمكن اعتمادها ثم تعديلها:</p><ul class="sug">' + GOALS_SUG.map(function (g) { return '<li>' + esc(g[0]) + ' <small class="muted">(' + esc(g[2]) + ')</small></li>'; }).join('') + '</ul><button class="btn gold" data-a="goalsug">' + I('check') + 'اعتماد المقترحات</button>' : '')) + '</div>' +
    '<div class="card"><h3>' + I('users') + 'فريق المجال الثاني <small>(' + pl(T.length, 'معلمة') + ')</small></h3>' + (T.length ? '<div class="team">' + T.map(function (t) { return '<span><i>' + esc((t.d.name || '؟').charAt(0)) + '</i>' + esc(t.d.name) + '<small>' + esc([].concat(t.d.sb || []).join(' و')) + '</small></span>'; }).join('') + '</div>' : '<p class="muted">تُضاف المعلمات من «البيانات المهنية للمعلمات».</p>') + '</div>';
};
idnEdit = function () {
  var o = D.cfg.idn || {}, ta = function (k, l, v, ph) { return '<div class="fi w"><label>' + l + '</label><textarea name="' + k + '" rows="3" placeholder="' + (ph || '') + '">' + esc(v || '') + '</textarea></div>'; };
  var m = modal('<h3>تعديل الهوية والتوجهات</h3>', '<form id="idnf"><h4 class="sh">' + I('home') + 'المدرسة</h4><div class="fg">' + ta('sv', 'رؤية المدرسة', o.sv, 'الصقي نص رؤية المدرسة') + ta('sm', 'رسالة المدرسة', o.sm, 'الصقي نص رسالة المدرسة') + '</div><h4 class="sh">' + I('flask') + 'المجال الثاني</h4><div class="fg">' + ta('vision', 'رؤية المجال', idn('vision')) + ta('mission', 'رسالة المجال', idn('mission')) + ta('values', 'القيم (قيمة في كل سطر)', idn('values')) + '<div class="fi w"><label>العبارة القصيرة</label><input name="motto" value="' + esc(idn('motto')) + '"></div></div></form>',
    '<button class="btn gold" data-ok>' + I('check') + 'حفظ</button><button class="btn" data-a="close">إلغاء</button>', 'form');
  $('[data-ok]', m).onclick = function () { var x = {}; $$('#idnf [name]', m).forEach(function (e) { x[e.name] = e.value.trim(); }); ['vision', 'mission'].forEach(function (k) { if (x[k] === IDN_DEF[k] && !o[k]) x[k] = ''; }); saveCfg({idn:x}); closeModal(); };
};
paperHead = function (title, sub) {
  return '<div class="ph3"><img src="' + C('logoM') + '" alt=""><div class="pc"><b>' + esc(C('school')) + '</b><span>' + esc(C('field')) + '</span><span>' + esc(C('platform')) + '</span></div><img class="pm" src="' + (D.cfg.logo || DEF.logoS) + '" alt=""><div class="pd"><b>' + esc(title) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '<span>تاريخ الإصدار: ' + fdate(td()) + '</span></div><img src="' + C('logo2') + '" alt=""></div>';
};
var _login0 = loginHTML;
loginHTML = function () { return _login0().replace(/<div class="lgs">[\s\S]*?<\/span><\/div>/, threeLogos()); };

/* ========================= ٥) الخطط ========================= */
var DOM5 = [['trophy', '#C99A2E'], ['pen', '#6B7B2E'], ['compass', '#17468F'], ['grow', '#3F7F6E'], ['home', '#B5653A']];
/* مؤشر حي لكل مجال يُقرأ من سجلات المنصة نفسها */
function domLive(i, y) {
  var m = yearMetrics(y), R = recs().filter(function (r) { return inY(r, y); }), tk = R.filter(function (r) { return r.sec === 'tasks'; }), rc = R.filter(function (r) { return r.d && r.d.rec; });
  return [['متوسط نتائج الطلبة', m.res == null ? '—' : pc(m.res)], ['متوسط أداء الزيارات', m.vl == null ? '—' : r1(m.vl) + ' من ٤'], ['التوصيات المنفذة', rc.length ? rc.filter(function (r) { return DONE_RX.test(r.d.rst || ''); }).length + ' من ' + rc.length : '—'], ['ساعات الإنماء المهني', m.pdh || '—'], ['المبادرات والفعاليات', m.init || '—']][i].concat([tk.length]);
}
/* نص العرض العام دون ترويسته: للجداول أسفل العروض الخاصة */
function secTable(s) { var h = secView(s), i = h.indexOf('<div class="fbar">'); return i >= 0 ? h.slice(i) : h; }
function secTools(s, addL) {
  return ((canEdit() && !yClosed(S.F.y || C('year'))) || canAddT(s.k) ? '<button class="btn gold" data-a="add" data-s="' + s.k + '">' + I('plus') + (addL || 'إضافة') + '</button>' : '') + (canEdit() ? '<button class="btn" data-a="imp" data-s="' + s.k + '">' + I('upload') + 'استيراد Excel</button>' : '') + '<button class="btn" data-a="xls" data-s="' + s.k + '">' + I('xls') + 'Excel</button><button class="btn" data-a="rep" data-s="' + s.k + '">' + I('print') + 'تقرير</button>';
}
function goalCard(r) {
  var re = num(r.d.real), ev = evOf(r).length;
  return '<div class="gline" data-a="open" data-id="' + r.id + '"><div><b>' + esc(r.d.goal) + '</b><small>' + [r.d.sb, r.d.ptype, r.d.resp, r.d.to ? 'حتى ' + fdate(r.d.to) : ''].filter(Boolean).map(esc).join(' · ') + '</small></div>' + chip(r.d.st || 'لم يبدأ') + '<div class="glp">' + pctBar(re) + '<span>' + (re == null ? '—' : pc(re)) + '</span></div>' + (ev ? '<span class="evc">' + I('archive') + ev + '</span>' : '') + I('back') + '</div>';
}
VIEWS.plan5 = function (s) {
  var A = vrecs('fieldplan'), y = curY(), q = S.q.fieldplan = S.q.fieldplan || {}, own = A.filter(function (r) { return r.d.dom; }), old = A.filter(function (r) { return !r.d.dom; });
  var sel = q.dom && LISTS.dom5.indexOf(q.dom) >= 0 ? q.dom : '';
  var cards = '<div class="dom5">' + LISTS.dom5.map(function (d, i) {
    var a = own.filter(function (r) { return r.d.dom === d; }), p = avg(a.map(function (r) { return num(r.d.real); })), lv = domLive(i, y);
    return '<button class="dmc' + (sel === d ? ' on' : '') + '" style="--dc:' + DOM5[i][1] + '" data-a="qset" data-s="fieldplan" data-k="dom" data-v="' + (sel === d ? '' : esc(d)) + '"><span class="dmi">' + I(DOM5[i][0]) + '</span><b>' + esc(d) + '</b><em>' + (a.length ? pl(a.length, 'هدف') + ' · تنفيذ ' + (p == null ? '—' : pc(p)) : 'لا أهداف بعد') + '</em>' + pctBar(p, DOM5[i][1]) + '<small>' + I('sparkle') + lv[0] + ': <b>' + lv[1] + '</b></small></button>';
  }).join('') + '</div>';
  var show = LISTS.dom5.filter(function (d) { return !sel || sel === d; });
  return head(s, secTools(s, 'إضافة هدف'), 'خمسة مجالات في خطة واحدة، والمؤشر الحي أسفل كل مجال يُحسب وحده من سجلات المنصة') + cards +
    show.map(function (d) { var i = LISTS.dom5.indexOf(d), a = own.filter(function (r) { return r.d.dom === d; }).sort(by(function (r) { return r.d.to || '9'; })); return '<div class="card domb" style="--dc:' + DOM5[i][1] + '"><h3>' + I(DOM5[i][0]) + 'مجال ' + esc(d) + ' <small>(' + a.length + ')</small>' + (canAdd() && isAdm() ? '<button class="btn sm" data-a="addp" data-s="fieldplan" data-p=\'' + esc(JSON.stringify({dom:d, ptype:'خطة سنوية', st:'قيد التنفيذ'})) + '\'>' + I('plus') + 'هدف</button>' : '') + '</h3>' + (a.map(goalCard).join('') || '<p class="muted">لم تُضف أهداف لهذا المجال بعد.</p>') + '</div>'; }).join('') +
    (old.length && !sel ? '<div class="card"><h3>' + I('map') + 'خطط أخرى (فصلية وتنفيذية وعلاجية وإثرائية) <small>(' + old.length + ')</small></h3>' + (isAdm() ? '<p class="muted">محفوظة كما هي. يمكن وضع أيٍّ منها تحت مجال من المجالات الخمسة بخطوة واحدة.</p>' : '') + old.map(function (r) { return '<div class="gwrap">' + goalCard(r) + (canEditRec(r) ? '<select data-a="setd" data-id="' + r.id + '" data-k="dom" aria-label="نقل إلى مجال"><option value="">نقل إلى مجال…</option>' + LISTS.dom5.map(function (d) { return '<option>' + esc(d) + '</option>'; }).join('') + '</select>' : '') + '</div>'; }).join('') + '</div>' : '');
};
VIEWS.plan8 = function (s) {
  var A = vrecs('subjplan'), RES = resRows(), PA = vrecs('pace'), n = 0;
  if (S.role === 't') A = A.filter(function (r) { return r.vis === 'all' || mineR(r); });
  var cells = LISTS.g.map(function (g, gi) {
    return '<section class="p8r"><h3><span class="gno">' + pad(gi + 1) + '</span>الصف ' + g + '</h3><div class="p8g">' + LISTS.sb.map(function (sb) {
      var a = A.filter(function (r) { return r.d.g === g && r.d.sb === sb; }), T = teachers().filter(function (t) { return [].concat(t.d.sb || []).indexOf(sb) >= 0 && [].concat(t.d.gr || []).indexOf(g) >= 0; });
      var rs = wavg(RES.filter(function (r) { return r.d.g === g && r.d.sb === sb; }), 'avg'), pa = PA.filter(function (r) { return r.d.g === g && r.d.sb === sb; }).sort(by(function (r) { return r.d.date || ''; }, true))[0]; if (a.length) n++;
      return '<div class="p8c ' + (sb === 'العلوم' ? 'sci' : 'math') + (a.length ? '' : ' none') + '"><header>' + I(sb === 'العلوم' ? 'flask' : 'calc') + '<b>خطة ' + sb + '</b>' + '<span class="chip ' + (a.length ? 'ok">مضافة' : 'mid">بانتظار الخطة') + '</span>' + '</header>' +
        (a.map(function (r) { return '<div class="evr link" data-a="open" data-id="' + r.id + '"><span><b>' + esc(r.d.title || 'خطة ' + sb + ' · الصف ' + g) + '</b><small>' + [r.d.lessons ? r.d.lessons + ' درسًا' : '', r.d.weeks ? r.d.weeks + ' أسبوعًا' : '', r.tid ? tname(r.tid) : '', evOf(r).length ? pl(evOf(r).length, 'مرفق') : ''].filter(Boolean).map(esc).join(' · ') + '</small></span>' + (r.d.link ? I('link') : '') + I('back') + '</div>'; }).join('')) +
        '<div class="p8f">' + (rs != null ? '<span>' + I('target') + 'النتائج ' + pc(rs) + '</span>' : '') + (pa ? '<span>' + I('route') + 'السير ' + esc(pa.d.st || '—') + '</span>' : '') + (T.length ? '<span>' + I('user') + esc(T.map(function (t) { return t.d.name; }).join('، ')) + '</span>' : '') + '</div>' +
        (isAdm() && canAdd() ? '<button class="btn sm' + (a.length ? '' : ' gold') + '" data-a="addp" data-s="subjplan" data-p=\'' + esc(JSON.stringify({g:g, sb:sb, title:'خطة ' + sb + ' للصف ' + g})) + '\'>' + I('plus') + (a.length ? 'خطة أخرى' : 'إضافة الخطة') + '</button>' : '') + '</div>';
    }).join('') + '</div></section>';
  }).join('');
  return head(s, secTools(s, 'إضافة خطة'), 'ثماني خطط مستقلة: كل صف وله خطة رياضيات وخطة علوم · المضاف ' + n + ' من ٨') + '<div class="p8">' + cells + '</div>';
};
VIEWS.raise1 = function (s) {
  var A = vrecs('raise').sort(by(function (r) { return r.d.to || '9'; })), RES = resRows(), tg = +C('target') || 80, sk = {};
  RES.forEach(function (r) { var p = parseSk(r); p.ord.forEach(function (k) { (sk[k] = sk[k] || []).push(p.v[k]); }); });
  var low = Object.keys(sk).map(function (k) { return {l:k, v:avg(sk[k])}; }).sort(by(function (x) { return x.v; })).slice(0, 5);
  var sb = LISTS.sb.map(function (b) { var a = RES.filter(function (r) { return r.d.sb === b; }), v = wavg(a, 'avg'); return '<div class="rsb ' + (b === 'العلوم' ? 'sci' : 'math') + '">' + I(b === 'العلوم' ? 'flask' : 'calc') + '<div><b>' + b + '</b><small>المتحقق من نتائج الاختبارات</small></div><strong>' + pc(v) + '</strong><div class="rbar">' + pctBar(v) + '<u style="inset-inline-start:' + tg + '%"></u></div><em>' + (v == null ? 'لا نتائج مسجلة بعد' : v >= tg ? 'تحقق المستهدف ' + tg + '٪' : 'بقي ' + r1(tg - v) + ' نقطة للوصول إلى ' + tg + '٪') + '</em></div>'; }).join('');
  return head(s, secTools(s, 'إضافة هدف'), 'خطة واحدة موحدة للمجال الثاني تشمل الرياضيات والعلوم') + '<div class="rs2">' + sb + '</div>' +
    '<div class="card"><h3>' + I('up') + 'أهداف الخطة الموحدة <small>(' + A.length + ')</small></h3>' + (A.map(function (r) { var b = num(r.d.base), t = num(r.d.target), v = num(r.d.real), p = t != null && b != null && v != null && t !== b ? Math.max(0, Math.min(100, (v - b) / (t - b) * 100)) : null; return '<div class="gline" data-a="open" data-id="' + r.id + '"><div><b>' + esc(r.d.goal) + '</b><small>' + [r.d.sb || 'المجال كاملًا', r.d.ind, r.d.to ? 'حتى ' + fdate(r.d.to) : ''].filter(Boolean).map(esc).join(' · ') + '</small></div>' + chip(r.d.st || 'لم يبدأ') + '<div class="glp">' + pctBar(p) + '<span>' + (b == null ? '—' : r1(b)) + ' ← ' + (v == null ? '؟' : r1(v)) + ' ← ' + (t == null ? '—' : r1(t)) + '</span></div>' + I('back') + '</div>'; }).join('') || '<p class="muted">لم تُضف أهداف بعد.</p>') + '</div>' +
    '<div class="card"><h3>' + I('target') + 'المهارات الأولى بالعلاج <small>(تُقرأ وحدها من نتائج الاختبارات)</small></h3>' + (low.length ? hbars(low, {max:100, unit:'%', tone:1, target:tg}) : noData('تظهر المهارات بعد إدخال نتائج الاختبارات.')) + (low.length && isAdm() && canAdd() ? '<div class="qa"><button class="btn gold" data-a="addp" data-s="raise" data-p=\'' + esc(JSON.stringify({goal:'رفع إتقان مهارة «' + low[0].l + '»', ind:'نسبة إتقان المهارة', base:r1(low[0].v), target:tg, st:'قيد التنفيذ', from:td()})) + '\'>' + I('plus') + 'هدف جاهز لأضعف مهارة</button></div>' : '') + '</div>';
};

/* ========================= ٦) المتابعة بالمعايير ========================= */
var CRIT = {
  swork:['تنوع أعمال الطلبة (أوراق عمل، مشاريع، ملف إنجاز)', 'ارتباط الأعمال بأهداف الدرس', 'التصحيح أولًا بأول', 'تغذية راجعة مكتوبة تساعد الطالب على التحسن', 'تدرج الأعمال بين المعرفة والتطبيق والاستدلال', 'مراعاة الفروق الفردية بأنشطة علاجية وإثرائية', 'متابعة تصويب الطلبة لأخطائهم', 'عرض أعمال الطلبة وتعزيزها'],
  noor:['رفع التحضير اليومي في موعده', 'رصد الحضور والغياب', 'إدراج الواجبات والأنشطة الإلكترونية', 'إرفاق مصادر تعلم متنوعة', 'إعداد اختبارات إلكترونية', 'رصد الدرجات في موعدها', 'التواصل مع أولياء الأمور عبر المنصة', 'الاستفادة من تقارير أداء الطلبة'],
  nbook:[]
};
function critOf(k) { var o = (D.cfg.crit || {})[k]; return {l:o && o.l ? o.l : CRIT[k] || [], own:!!(o && o.l)}; }
function ckInput(x, v, s) {
  v = v && v.all ? v : {all:[], on:[]}; var L = critOf(s.k).l.slice(); v.on.concat(v.all).forEach(function (c) { if (L.indexOf(c) < 0 && v.all.length) L.push(c); });
  if (!L.length) return '<div class="fi w" data-k="ck"><p class="note">' + I('clock') + '<span>تُضاف معايير هذه المتابعة لاحقًا. يمكنك الآن تسجيل الملاحظات والتوصيات والمرفقات.</span></p></div>';
  return '<div class="fi w" data-k="ck"><label>' + esc(x.l) + ' <small class="muted">أشّري على ما طُبِّق</small></label><div class="ckl" data-name="' + x.k + '"><button type="button" class="qk" data-a="ckall">' + I('check') + 'كلها مطبقة</button>' + L.map(function (c) { return '<label><input type="checkbox" value="' + esc(c) + '"' + (v.on.indexOf(c) >= 0 ? ' checked' : '') + '><i>' + I('check') + '</i><span>' + esc(c) + '</span></label>'; }).join('') + '</div></div>';
}
function ckRead(x, root) { var b = $('[data-name="' + x.k + '"]', root); if (!b) return ''; var a = $$('input', b), on = a.filter(function (i) { return i.checked; }).map(function (i) { return i.value; }); return on.length ? {all:a.map(function (i) { return i.value; }), on:on} : ''; }
function ckHTML(v) { if (!v || !v.all) return '—'; return '<b>' + v.on.length + ' من ' + v.all.length + '</b><div class="cks">' + v.all.map(function (c) { var on = v.on.indexOf(c) >= 0; return '<span class="' + (on ? 'y' : 'n') + '">' + I(on ? 'check' : 'close') + esc(c) + '</span>'; }).join('') + '</div>'; }
function ckPct(r) { var v = r && r.d.ck; return v && v.all && v.all.length ? v.on.length / v.all.length * 100 : null; }
VIEWS.crit = function (s) {
  var cr = critOf(s.k), A = vrecs(s.k), me = S.role === 't'; if (me) A = A.filter(mineR);
  var L = cr.l, last = {}; A.slice().sort(by(function (r) { return r.d.date || ''; })).forEach(function (r) { if (r.d.ck) last[r.tid] = r; });
  var T = me ? teachers().filter(function (t) { return t.id === S.tid; }) : teachers(), chk = A.filter(function (r) { return r.d.ck; });
  var tools = secTools(s, 'متابعة جديدة') + (isAdm() ? '<button class="btn" data-a="critedit" data-s="' + s.k + '">' + I('edit') + 'المعايير</button>' : '');
  var h = head(s, tools, me ? 'نتائج متابعتك بحسب المعايير المعتمدة، مع الملاحظات والتوصيات' : 'اختاري المعلمة، أشّري على المعايير المطبقة، واكتبي الملاحظات؛ تُحفظ النتيجة في ملفها وحدها');
  if (!L.length) h += '<div class="empty soon">' + I('book') + '<b>بانتظار تحديد المعايير</b><span>' + (isAdm() ? 'القسم جاهز. حين تحدَّد معايير متابعة الدفاتر أضيفيها هنا فيعمل بالتأشير مثل متابعة أعمال الطلبة.' : 'يُفتح هذا القسم بعد اعتماد معاييره.') + '</span>' + (isAdm() ? '<button class="btn gold" data-a="critedit" data-s="' + s.k + '">' + I('plus') + 'إضافة المعايير</button>' : '') + '</div>';
  else if (!cr.own && isAdm()) h += '<p class="note">' + I('info') + '<span>هذه <b>معايير مقترحة</b> حتى تصل معاييركِ المعتمدة. من زر «المعايير» تعدّلينها أو تلصقين قائمتك، وتبقى المتابعات السابقة محفوظة بمعاييرها.</span></p>';
  if (L.length && T.length) {
    h += '<div class="ctg">' + T.map(function (t) { var r = last[t.id], p = ckPct(r), n = A.filter(function (x) { return x.tid === t.id; }).length; return '<div class="ctc" ' + (isAdm() && canAdd() ? 'data-a="addp" data-s="' + s.k + '" data-p=\'' + esc(JSON.stringify({tc:t.id})) + '\'' : r ? 'data-a="open" data-id="' + r.id + '"' : '') + '>' + ring(p) + '<div><b>' + esc(t.d.name) + '</b><small>' + (r ? 'آخر متابعة ' + fdate(r.d.date) + (n > 1 ? ' · ' + pl(n, 'متابعة') : '') : 'لم تُتابَع بعد') + '</small>' + (r ? '<em>' + r.d.ck.on.length + ' من ' + r.d.ck.all.length + ' معايير</em>' : isAdm() ? '<em class="go">' + I('plus') + 'بدء المتابعة</em>' : '') + '</div></div>'; }).join('') + '</div>';
    if (me && last[S.tid]) h += '<div class="card"><h3>' + I('check') + 'آخر متابعة · ' + fdate(last[S.tid].d.date) + '</h3>' + ckHTML(last[S.tid].d.ck) + (last[S.tid].d.notes ? '<p class="note">' + I('info') + '<span>' + esc(last[S.tid].d.notes) + '</span></p>' : '') + '</div>';
    else if (chk.length) h += '<div class="card"><h3>' + I('chart') + 'نسبة تطبيق كل معيار <small>(آخر متابعة لكل معلمة)</small></h3>' + hbars(L.map(function (c) { var a = Object.keys(last).filter(function (t) { return last[t].d.ck.all.indexOf(c) >= 0; }); return {l:c, v:a.length ? a.filter(function (t) { return last[t].d.ck.on.indexOf(c) >= 0; }).length / a.length * 100 : null, n:a.length}; }), {max:100, unit:'%', tone:1}) + '</div>';
  }
  return h + (A.length ? '<h2 class="sec2">' + I('list') + 'سجل المتابعات</h2>' + secTable(s) : '');
};
function critEdit(k) {
  var cr = critOf(k), s = sec(k), m = modal('<span class="mt">' + I(s.i) + esc(s.t) + '</span><h3>المعايير</h3>', '<form class="fg"><div class="fi w"><label>معيار في كل سطر</label><textarea name="c" rows="12" placeholder="الصقي المعايير هنا، كل معيار في سطر">' + esc(cr.l.join('\n')) + '</textarea><small class="muted">تعديل المعايير لا يغيّر المتابعات المحفوظة سابقًا.</small></div></form>', '<button class="btn gold" data-ok>' + I('check') + 'اعتماد المعايير</button><button class="btn" data-a="close">إلغاء</button>', 'form');
  $('[data-ok]', m).onclick = function () { var l = $('[name=c]', m).value.split('\n').map(function (x) { return x.replace(/^[\s\-•\d٠-٩.)]+/, '').trim(); }).filter(function (x, i, a) { return x && a.indexOf(x) === i; }); var o = Object.assign({}, D.cfg.crit || {}); o[k] = {l:l}; saveCfg({crit:o}); closeModal(); };
}

/* ========================= ٧) حلقات النقاش ========================= */
function audMembers(a) { var has = function (t, k, v) { return [].concat(t.d[k] || []).indexOf(v) >= 0; }; return teachers().filter(function (t) { return /جميع/.test(a) || /الرياضيات/.test(a) && has(t, 'sb', 'الرياضيات') || /العلوم/.test(a) && has(t, 'sb', 'العلوم') || /الأول والثاني/.test(a) && (has(t, 'gr', 'الأول') || has(t, 'gr', 'الثاني')) || /الثالث والرابع/.test(a) && (has(t, 'gr', 'الثالث') || has(t, 'gr', 'الرابع')) || /الجديدات/.test(a) && num(t.d.exp) != null && num(t.d.exp) <= 2; }); }
VIEWS.circles = function (s) {
  var q = S.q.circle = S.q.circle || {}, A = vrecs('circle'), c = cnt(A, function (r) { return r.d.kind; }), ic = ['send', 'sparkle', 'users'];
  var L = A.filter(function (r) { return (!q.kind || r.d.kind === q.kind) && (!q.q || norm(recText(r)).indexOf(norm(q.q)) >= 0); }).sort(by(function (r) { return r.d.date || ''; }, true));
  return head(s, secTools(s, 'حلقة نقاش جديدة'), 'سجل مستقل لنقل التوجيهات ومناقشة المستجدات، ولا يُحسب ضمن خطة الإنماء المهني') +
    '<div class="vtypes c3">' + LISTS.circ.map(function (k, i) { return '<button class="vty" data-a="qset" data-s="circle" data-k="kind" data-v="' + (q.kind === k ? '' : esc(k)) + '"' + (q.kind === k ? ' aria-pressed="true"' : '') + '>' + I(ic[i]) + '<b>' + (c[k] || 0) + '</b><span>' + esc(k) + '</span></button>'; }).join('') + '</div>' +
    '<div class="fbar"><div class="fq">' + I('search') + '<input data-q="q" data-s="circle" value="' + esc(q.q || '') + '" placeholder="بحث في حلقات النقاش…"></div></div>' +
    (L.length ? '<div class="circs">' + L.map(function (r) { var pk = Object.keys(r.d.pr || {}).filter(function (k) { return D.rec[k]; }), p = String(r.d.date || '').split('-'); return '<article class="circ" data-a="open" data-id="' + r.id + '"><time><b>' + (+p[2] || '—') + '</b><small>' + (p[1] ? MONTHS[+p[1] - 1] : '') + '</small></time><div><h3>' + esc(r.d.title) + '</h3><p class="cm">' + [r.d.kind, r.d.aud].filter(Boolean).map(function (x) { return '<span class="chip">' + esc(x) + '</span>'; }).join('') + '</p>' + (r.d.points ? '<p>' + esc(r.d.points).replace(/\n/g, '<br>') + '</p>' : '') + (r.d.out ? '<p class="co"><b>المخرجات:</b> ' + esc(r.d.out) + '</p>' : '') + (r.d.rec ? '<p class="cr">' + I('hand') + esc(r.d.rec) + ' ' + chip(r.d.rst || 'جديدة') + '</p>' : '') + (pk.length ? '<footer>' + pk.slice(0, 7).map(function (k) { return '<i title="' + esc(tname(k)) + '">' + esc(tname(k).charAt(0)) + '</i>'; }).join('') + '<small>' + pl(pk.length, 'حاضرة') + '</small></footer>' : '') + '</div></article>'; }).join('') + '</div>' : emptyBox(s));
};

/* ========================= ٨) مجتمعات الممارسة ومجتمع التخصص ========================= */
var COMQ = [['الأول', ''], ['الثاني', ''], ['الثالث', 'العلوم'], ['الثالث', 'الرياضيات'], ['الرابع', 'الرياضيات'], ['الرابع', 'العلوم'], ['', '']];
var CTAB = [['محضر اجتماع', 'محاضر الاجتماعات', 'meet'], ['إنجاز', 'إنجازات المجتمع', 'trophy'], ['نشاط أو ممارسة', 'الأنشطة والممارسات', 'rocket'], ['توصية', 'التوصيات ومتابعتها', 'hand'], ['توثيق مشاركة أو ملف', 'التوثيق والملفات', 'archive']];
/* العضوات يُعرفن وحدهن من صفوف المعلمة ومادتها، ويمكن تعديلهن */
function comMembers(i) {
  if (i < 0 || !COMQ[i]) return []; var fx = (D.cfg.coms || {})['c' + i]; if (fx && fx.m) return teachers().filter(function (t) { return fx.m.indexOf(t.id) >= 0; });
  return teachers().filter(function (t) { return (!COMQ[i][0] || [].concat(t.d.gr || []).indexOf(COMQ[i][0]) >= 0) && (!COMQ[i][1] || [].concat(t.d.sb || []).indexOf(COMQ[i][1]) >= 0); });
}
function comLead(i) { var fx = (D.cfg.coms || {})['c' + i]; return i === 6 ? C('ownerTitle') + (C('owner') ? ' ' + C('owner') : '') : fx && fx.lead ? tname(fx.lead) : ''; }
function comRecs(i) { var a = vrecs('plc').filter(function (r) { return r.d.com === LISTS.com[i]; }); return S.role === 't' ? a.filter(function (r) { return r.vis === 'all' || mineR(r); }) : a; }
function comShort(t) { return t.replace('مجتمع ممارسة معلمات ', ''); }
VIEWS.plcv = function (s) {
  if (S.arg && LISTS.com[+S.arg - 1]) return comView(s, +S.arg - 1);
  var A = vrecs('plc'), old = A.filter(function (r) { return LISTS.com.indexOf(r.d.com) < 0; }); if (S.role === 't') old = old.filter(function (r) { return r.vis === 'all' || mineR(r); });
  var card = function (i) { var a = comRecs(i), M = comMembers(i), op = a.filter(function (r) { return r.d.rec && !DONE_RX.test(r.d.rst || ''); }).length, last = a.map(recDate).sort().pop(); return '<a class="comc' + (i === 6 ? ' spec' : '') + ' ' + (COMQ[i][1] === 'العلوم' ? 'sci' : COMQ[i][1] ? 'math' : '') + '" href="#/plc/' + (i + 1) + '"><header>' + I(i === 6 ? 'crown' : COMQ[i][1] === 'العلوم' ? 'flask' : COMQ[i][1] ? 'calc' : 'circle') + '<div><small>' + (i === 6 ? 'جميع معلمات الرياضيات والعلوم' : 'مجتمع ممارسة') + '</small><b>' + esc(i === 6 ? 'مجتمع التخصص' : comShort(LISTS.com[i])) + '</b></div></header><div class="avs">' + M.slice(0, 6).map(function (t) { return '<i title="' + esc(t.d.name) + '">' + esc(t.d.name.charAt(0)) + '</i>'; }).join('') + '<small>' + (M.length ? pl(M.length, 'معلمة') : 'لا عضوات بعد') + (comLead(i) ? ' · بقيادة ' + esc(comLead(i)) : '') + '</small></div><div class="comn">' + CTAB.map(function (c) { return '<span title="' + c[1] + '">' + I(c[2]) + (c[0] === 'توصية' ? a.filter(function (r) { return r.d.rec || r.d.cx === c[0]; }).length : a.filter(function (r) { return (r.d.cx || CTAB[0][0]) === c[0]; }).length) + '</span>'; }).join('') + '</div><footer>' + (last ? 'آخر نشاط ' + fdate(last) : 'لا سجلات بعد') + (op ? '<b class="mbg">' + pl(op, 'توصية') + '</b>' : '') + '</footer></a>'; };
  return head(s, secTools(s, 'سجل جديد'), 'ستة مجتمعات ممارسة حسب الصف والمادة، ومجتمع تخصص واحد؛ والعضوات يُعرفن وحدهن من بيانات المعلمات') +
    '<h2 class="sec2">' + I('circle') + 'أولًا: مجتمعات الممارسة</h2><div class="comg">' + [0, 1, 2, 3, 4, 5].map(card).join('') + '</div><h2 class="sec2">' + I('crown') + 'ثانيًا: مجتمع التخصص</h2><div class="comg one">' + card(6) + '</div>' +
    (old.length ? '<div class="card"><h3>' + I('archive') + 'لقاءات سُجلت قبل تقسيم المجتمعات <small>(' + old.length + ')</small></h3>' + old.map(function (r) { return '<div class="gwrap"><div class="evr link" data-a="open" data-id="' + r.id + '"><span><b>' + esc(recTitle(r)) + '</b><small>' + fdate(recDate(r)) + '</small></span>' + (r.st === 'pending' ? chip('بانتظار الاعتماد') : '') + '</div>' + (canEditRec(r) ? '<select data-a="setd" data-id="' + r.id + '" data-k="com" aria-label="نقل إلى مجتمع"><option value="">نقل إلى مجتمع…</option>' + LISTS.com.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') + '</select>' : '') + '</div>'; }).join('') + '</div>' : '');
};
function comView(s, i) {
  var q = S.q.plcv = S.q.plcv || {}, ti = +(q.tab || 0), A = comRecs(i).sort(by(function (r) { return recDate(r) || ''; }, true)), M = comMembers(i), c = CTAB[ti];
  var of = function (k) { return k === 'توصية' ? A.filter(function (r) { return r.d.rec || r.d.cx === k; }) : A.filter(function (r) { return (r.d.cx || CTAB[0][0]) === k; }); }, files = {}; A.forEach(function (r) { evOf(r).concat(r.t_ev || []).forEach(function (e) { if (D.rec[e]) files[e] = r; }); });
  var L = of(c[0]), pre = function (k) { return esc(JSON.stringify({com:LISTS.com[i], cx:k})); }, rc = A.filter(function (r) { return r.d.rec; }), dn = rc.filter(function (r) { return DONE_RX.test(r.d.rst || ''); }).length;
  var body = L.map(function (r) {
    if (ti === 3 && r.d.rec) return '<div class="crec"><div data-a="open" data-id="' + r.id + '"><b>' + esc(r.d.rec) + '</b><small>من «' + esc(r.d.topic) + '» · ' + (r.d.rdue ? 'الموعد ' + fdate(r.d.rdue) : 'بلا موعد') + (isLate(r.d.rdue, r.d.rst) ? ' · <em>متأخرة</em>' : '') + '</small></div>' + (canEditRec(r) ? '<select data-a="rst" data-id="' + r.id + '">' + LISTS.rst.map(function (o) { return '<option' + (o === (r.d.rst || 'جديدة') ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select>' : chip(r.d.rst || 'جديدة')) + '</div>';
    return '<div class="crow" data-a="open" data-id="' + r.id + '"><span class="ci">' + I(c[2]) + '</span><div><b>' + esc(r.d.topic) + '</b><small>' + fdate(r.d.date) + (r.d.pr ? ' · ' + pl(Object.keys(r.d.pr).length, 'مشاركة') : '') + (evOf(r).length ? ' · ' + pl(evOf(r).length, 'مرفق') : '') + '</small>' + (r.d.out ? '<p>' + esc(r.d.out) + '</p>' : '') + '</div>' + (r.st === 'pending' ? chip('بانتظار الاعتماد') : '') + I('back') + '</div>';
  }).join('');
  if (ti === 4 && Object.keys(files).length) body += '<h4 class="sh">' + I('archive') + 'ملفات من سجلات المجتمع <small class="muted">تتجمع وحدها</small></h4>' + Object.keys(files).map(evRow).join('');
  return '<a class="backl" href="#/plc">' + I('next') + 'كل المجتمعات</a><div class="gbanner comb" style="--gimg:url(img/science.jpg)"><span class="gbi">' + I(i === 6 ? 'crown' : 'circle') + '</span><div><h1>' + esc(LISTS.com[i]) + '</h1><p>' + (comLead(i) ? 'بقيادة ' + esc(comLead(i)) + ' · ' : '') + (A.length ? pl(A.length, 'سجل') : 'لا سجلات بعد') + (rc.length ? ' · نُفذ ' + dn + ' من ' + rc.length + ' من التوصيات' : '') + '</p></div></div>' +
    '<div class="card mem"><h3>' + I('users') + 'العضوات <small>(' + M.length + ')</small>' + (isAdm() ? '<button class="btn sm" data-a="commem" data-v="' + i + '">' + I('edit') + 'تعديل</button>' : '') + '</h3><div class="tcl">' + (M.map(function (t) { return tcChip(t.id); }).join('') || '<p class="muted">تظهر العضوات بعد كتابة صفوف كل معلمة ومادتها في بياناتها المهنية.</p>') + '</div></div>' +
    '<div class="ctabs">' + CTAB.map(function (x, j) { return '<button class="' + (j === ti ? 'on' : '') + '" data-a="qset" data-s="plcv" data-k="tab" data-v="' + j + '">' + I(x[2]) + '<span>' + x[1] + '</span><b>' + (j === 4 ? of(x[0]).length + Object.keys(files).length : of(x[0]).length) + '</b></button>'; }).join('') + '</div>' +
    '<div class="card"><h3>' + I(c[2]) + c[1] + ((isAdm() && canAdd()) || canAddT('plc') ? '<button class="btn gold sm" data-a="addp" data-s="plc" data-p=\'' + pre(c[0]) + '\'>' + I('plus') + 'إضافة ' + esc(c[0]) + '</button>' : '') + '</h3>' + (body || '<p class="muted pad">لا سجلات هنا بعد.' + (isAdm() ? ' عند الإضافة تُعبّأ أسماء العضوات تلقائيًا.' : '') + '</p>') + '</div>';
}
function comMem(i) {
  var M = comMembers(i).map(function (t) { return t.id; }), fx = (D.cfg.coms || {})['c' + i] || {};
  var m = modal('<h3>عضوات ' + esc(comShort(LISTS.com[i])) + '</h3>', '<form class="fg"><div class="fi w"><label>العضوات</label><div class="mchk">' + teachers().map(function (t) { return '<label><input type="checkbox" value="' + t.id + '"' + (M.indexOf(t.id) >= 0 ? ' checked' : '') + '><span>' + esc(t.d.name) + '</span></label>'; }).join('') + '</div></div>' + (i === 6 ? '' : '<div class="fi"><label>قائدة المجتمع (اختياري)</label><select name="lead"><option value=""></option>' + teachers().map(function (t) { return '<option value="' + t.id + '"' + (fx.lead === t.id ? ' selected' : '') + '>' + esc(t.d.name) + '</option>'; }).join('') + '</select></div>') + '</form>', '<button class="btn gold" data-ok>' + I('check') + 'حفظ</button><button class="btn" data-auto>' + I('redo') + 'تلقائي حسب الصف والمادة</button>', 'form');
  var put = function (v) { var o = Object.assign({}, D.cfg.coms || {}); o['c' + i] = v; saveCfg({coms:o}); closeModal(); }, lead = function () { var e = $('[name=lead]', m); return e ? e.value : ''; };
  $('[data-ok]', m).onclick = function () { put({m:$$('input:checked', m).map(function (e) { return e.value; }), lead:lead()}); };
  $('[data-auto]', m).onclick = function (e) { e.preventDefault(); put({m:null, lead:lead()}); };
}

/* ========================= ٩) إنجازات المعلم الأول ========================= */
var ACHF = [
  {k:'cert', t:'الشهادات والتكريمات', i:'award', sub:['شهادة شكر وتقدير', 'شهادة تميز أو جائزة', 'شهادة مشاركة وإنجاز', 'شهادة مهنية أو تخصصية']},
  {k:'in', t:'المشاركات الداخلية', i:'home', sub:['مشاركة على مستوى المدرسة', 'تقديم ورشة أو لقاء', 'تنظيم فعالية أو ملتقى']},
  {k:'out', t:'المشاركات الخارجية', i:'flag', sub:['على مستوى المديرية التعليمية', 'على مستوى وزارة التربية والتعليم', 'مؤتمر أو ملتقى أو ورشة']},
  {k:'remote', t:'المشاركات عن بُعد', i:'video', sub:['دورة تدريبية', 'ورشة إلكترونية', 'لقاء أو برنامج افتراضي']},
  {k:'prod', t:'الإنتاج والابتكار', i:'sparkle', sub:['تصميم دليل أو نموذج', 'مورد تعليمي رقمي', 'توظيف الذكاء الاصطناعي', 'منصة أو مشروع إلكتروني']},
  {k:'research', t:'البحوث والدراسات', i:'book', sub:['بحث تربوي', 'ورقة عمل', 'دراسة أو مشاركة علمية']},
  {k:'init', t:'المبادرات النوعية', i:'rocket', sub:['مبادرة أعددتها', 'مشروع قدته', 'فعالية أو معرض أشرفت عليه']},
  {k:'other', t:'إنجازات أخرى', i:'star', sub:['إنجاز آخر']}
];
function achFiles() { return D.cfg.achf && D.cfg.achf.length ? D.cfg.achf : ACHF; }
function achTypes() { return achFiles().reduce(function (a, f) { return a.concat(f.sub || []); }, []); }
/* ما سُجل في الأقسام الأخرى وفيه «دوري كمعلم أول» يظهر هنا وحده دون إدخال جديد */
function achMirror(r) {
  if (!r.d || !r.d.me || r.st === 'pending' || !/^(pd|init)$/.test(r.sec)) return null;
  if (r.sec === 'init') return {file:'init', type:/مشروع/.test(r.d.type || '') ? 'مشروع قدته' : /فعالية|معرض/.test(r.d.type || '') ? 'فعالية أو معرض أشرفت عليه' : 'مبادرة أعددتها'};
  return /افتراضي/.test(r.d.type || '') ? {file:'remote', type:'لقاء أو برنامج افتراضي'} : {file:'in', type:'تقديم ورشة أو لقاء'};
}
function achAll(y) {
  return recs('myach').filter(function (r) { return inY(r, y); }).map(function (r) { return {r:r, file:r.d.file, type:r.d.type || '', title:r.d.title, date:r.d.date, org:r.d.org || '', desc:r.d.desc || ''}; })
    .concat(recs().filter(function (r) { return inY(r, y) && achMirror(r); }).map(function (r) { var m = achMirror(r); return {r:r, file:m.file, type:m.type, title:recTitle(r), date:recDate(r), org:r.d.by || C('school'), desc:r.d.me, auto:1}; }))
    .sort(by(function (x) { return x.date || ''; }, true));
}
VIEWS.myach = function (s) {
  if (!isAdm()) return '<div class="empty">' + I('lock') + 'للمعلم الأول فقط.</div>';
  var y = hashY(), q = S.q.myach = S.q.myach || {}, A = achAll(y), F = achFiles(), sel = F.filter(function (f) { return f.k === q.file; })[0];
  var L = A.filter(function (x) { return (!sel || x.file === sel.k) && (!q.type || x.type === q.type) && (!q.q || norm([x.title, x.org, x.desc, x.type].join(' ')).indexOf(norm(q.q)) >= 0); });
  var ty = cnt(A.filter(function (x) { return !sel || x.file === sel.k; }), function (x) { return x.type; });
  return head(s, (canAdd() ? '<button class="btn gold" data-a="addp" data-s="myach" data-p=\'' + esc(JSON.stringify(sel ? {file:sel.k} : {})) + '\'>' + I('plus') + 'إنجاز جديد</button>' : '') + '<button class="btn" data-a="achedit">' + I('edit') + 'تعديل الملفات</button><button class="btn" data-a="achpdf">' + I('pdf') + 'PDF</button><button class="btn" data-a="achxls">' + I('xls') + 'Excel</button>', 'أرشيف مهني متجدد يوثّق المسيرة عامًا بعد عام · ' + (A.length ? pl(A.length, 'إنجاز') : 'ابدئي بأول إنجاز')) +
    yearChips(y, '#/myach') +
    '<div class="achg">' + F.map(function (f, i) { var n = A.filter(function (x) { return x.file === f.k; }).length; return '<button class="achf' + (sel === f ? ' on' : '') + (n ? '' : ' zero') + '" data-a="achsel" data-v="' + (sel === f ? '' : f.k) + '"><span class="tabx"></span><i>' + I(f.i || 'folder') + '</i><b>' + esc(f.t) + '</b><small>' + esc((f.sub || []).slice(0, 3).join('، ')) + '</small><em>' + n + '</em></button>'; }).join('') + '</div>' +
    '<div class="fbar"><div class="fq">' + I('search') + '<input data-q="q" data-s="myach" value="' + esc(q.q || '') + '" placeholder="بحث في الإنجازات…"></div>' + selF('type', 'كل الأنواع', Object.keys(ty).filter(Boolean).map(function (k) { return {v:k, l:k + ' (' + ty[k] + ')'}; }), q.type, 'myach') + '</div>' +
    (L.length ? '<div class="achl">' + L.map(function (x) { var ev = evOf(x.r), im = ev.filter(function (e) { return D.rec[e].d.fid && /صورة/.test(D.rec[e].d.ft || ''); })[0], f = F.filter(function (g) { return g.k === x.file; })[0] || {t:'—', i:'star'}; return '<article class="achc" data-a="open" data-id="' + x.r.id + '"><div class="acv"' + (im ? ' data-thumb="' + D.rec[im].d.fid + '"' : '') + '>' + (im ? '' : I(f.i)) + '<span>' + esc(f.t) + '</span></div><div class="act"><b>' + esc(x.title) + '</b><small>' + [x.type, x.org].filter(Boolean).map(esc).join(' · ') + '</small><small>' + I('cal') + fdate(x.date) + ' · ' + esc(yOf(x.r)) + '</small>' + (x.desc && !x.auto ? '<p>' + esc(x.desc) + '</p>' : '') + (x.auto ? '<span class="chip ok">' + I('sparkle') + 'من «' + esc(sec(x.r.sec).t.split(' ')[0]) + '» تلقائيًا · ' + esc(x.r.d.me) + '</span>' : '') + (ev.length ? '<span class="evc">' + I('archive') + ev.length + '</span>' : '') + '</div></article>'; }).join('') + '</div>'
      : '<div class="empty">' + I(sel ? sel.i : 'trophy') + '<b>' + (sel ? 'ملف «' + esc(sel.t) + '» فارغ' + (y === 'all' ? '' : ' في هذا العام') : 'لا إنجازات بعد') + '</b><span>أضيفي الإنجاز مع صورة الشهادة، ويُصنَّف بالعام والنوع.</span></div>');
};
/* مصغرات صور الشهادات: تُقرأ عند العرض فقط وتبقى في الذاكرة */
var THB = {};
function thumbs() {
  $$('[data-thumb]').slice(0, 24).forEach(function (el) {
    var id = el.dataset.thumb, put = function (u) { el.style.backgroundImage = 'url(' + u + ')'; el.classList.add('img'); }; if (THB[id]) { if (THB[id] !== 1) put(THB[id]); return; }
    THB[id] = 1; col('file').doc(id).collection('c').get().then(function (q) { var d = q.docs.sort(by(function (x) { return +x.id; })).map(function (x) { return x.data().d; }).join(''), im = new Image(); im.onload = function () { var k = Math.min(1, 520 / im.width), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); THB[id] = c.toDataURL('image/jpeg', .8); $$('[data-thumb="' + id + '"]').forEach(function (e) { e.style.backgroundImage = 'url(' + THB[id] + ')'; e.classList.add('img'); }); }; im.src = d; }).catch(function () { delete THB[id]; });
  });
}
var _after0 = afterView;
afterView = function (k) { _after0(k); thumbs(); };
function achEdit() {
  var F = JSON.parse(JSON.stringify(achFiles())), used = cnt(recs('myach'), function (r) { return r.d.file; });
  var row = function (f, i) { return '<div class="afe" data-i="' + i + '" data-k="' + f.k + '" data-ic="' + (f.i || 'folder') + '"><span class="gno">' + pad(i + 1) + '</span><input name="t" value="' + esc(f.t) + '" placeholder="اسم الملف"><textarea name="s" rows="2" placeholder="الأنواع: نوع في كل سطر">' + esc((f.sub || []).join('\n')) + '</textarea><button type="button" class="ib" data-del title="' + (used[f.k] ? 'فيه إنجازات محفوظة' : 'حذف الملف') + '"' + (used[f.k] ? ' disabled' : '') + '>' + I('trash') + '</button></div>'; };
  var m = modal('<h3>ملفات الإنجاز</h3>', '<form><p class="muted">غيّري الأسماء والأنواع أو أضيفي ملفًا جديدًا. الملف الذي فيه إنجازات لا يُحذف حتى لا يضيع شيء.</p><div class="afl">' + F.map(row).join('') + '</div><button type="button" class="btn" data-add>' + I('plus') + 'ملف جديد</button></form>', '<button class="btn gold" data-ok>' + I('check') + 'حفظ</button><button class="btn" data-a="close">إلغاء</button>', 'form');
  $('[data-add]', m).onclick = function () { $('.afl', m).insertAdjacentHTML('beforeend', row({k:'f' + nid(), t:'', i:'folder', sub:[]}, $$('.afe', m).length)); $$('.afe input', m).pop().focus(); };
  m.addEventListener('click', function (e) { var b = e.target.closest('[data-del]'); if (b && !b.disabled) b.closest('.afe').remove(); });
  $('[data-ok]', m).onclick = function () { var o = $$('.afe', m).map(function (e) { return {k:e.dataset.k, i:e.dataset.ic, t:$('[name=t]', e).value.trim(), sub:$('[name=s]', e).value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean)}; }).filter(function (x) { return x.t; }); saveCfg({achf:o}); closeModal(); };
}
function achPaper(y) {
  var A = achAll(y); return paperHead('إنجازات ' + C('ownerTitle'), y === 'all' ? 'كل الأعوام الدراسية' : 'العام الدراسي ' + y) + '<div class="pk">' + achFiles().map(function (f) { return '<div><b>' + A.filter(function (x) { return x.file === f.k; }).length + '</b><small>' + esc(f.t) + '</small></div>'; }).join('') + '</div>' +
    achFiles().map(function (f) { var a = A.filter(function (x) { return x.file === f.k; }); return a.length ? '<h4>' + esc(f.t) + '</h4>' + ptable(['الإنجاز', 'النوع', 'الجهة المنظمة', 'التاريخ', 'العام الدراسي'], a.map(function (x) { return [esc(x.title), esc(x.type), esc(x.org || '—'), fdate(x.date), esc(yOf(x.r))]; })) : ''; }).join('');
}
var _myf0 = VIEWS.myfile;
VIEWS.myfile = function (s) { var h = _myf0(s), n = isAdm() ? achAll(hashY()).length : 0; return h.replace('<a class="btn sm" href="#/myworks">', '<span class="pchip ok">إنجازات موثقة ' + n + '</span><a class="btn sm gold" href="#/myach">' + I('trophy') + 'إنجازات المعلم الأول</a><a class="btn sm" href="#/myworks">'); };

/* ========================= ١٠) نبض المجال وحسابات المدرسة ========================= */
function handle(v, re) { v = String(v || '').trim(); var m = v.match(re); return (m ? m[1] : v.replace(/^@/, '')).replace(/[^A-Za-z0-9_.]/g, ''); }
/* حسابا المدرسة الرسميان كما أرسلتهما المعلم الأول؛ ما يُكتب في «حسابات المدرسة» يتقدم عليهما، ومسحه يخفيهما */
var SOC_DEF = {ig:'edugovnbt2241', x:'EduGovNBT2241'};
function social() { var o = D.cfg.social || {}; return {x:o.x != null ? o.x : SOC_DEF.x, ig:o.ig != null ? o.ig : SOC_DEF.ig}; }
function postEmbed(u) { u = String(u || ''); var m = u.match(/(?:x|twitter)\.com\/[^\/]+\/status\/(\d+)/i); if (m) return '<iframe class="emb emx" loading="lazy" title="منشور X" src="https://platform.twitter.com/embed/Tweet.html?id=' + m[1] + '&lang=ar&dnt=true"></iframe>'; m = u.match(/instagram\.com\/(?:[^\/]+\/)?(p|reel|tv)\/([\w-]+)/i); if (m) return '<iframe class="emb emi" loading="lazy" title="منشور إنستغرام" src="https://www.instagram.com/' + m[1] + '/' + m[2] + '/embed/"></iframe>'; return ''; }
var _pulse0 = VIEWS.pulse;
VIEWS.pulse = function (s) {
  var a = social(), h = _pulse0(s), live = '';
  if (a.x || a.ig) live = '<div class="g2 socl">' + (a.ig ? '<div class="card soc ig"><h3>' + I('insta') + 'إنستغرام <a class="lnk nod" dir="ltr" target="_blank" rel="noopener" href="https://www.instagram.com/' + a.ig + '/">@' + a.ig + '</a></h3><iframe class="emb emp" loading="lazy" title="حساب إنستغرام" src="https://www.instagram.com/' + a.ig + '/embed/"></iframe></div>' : '') +
    (a.x ? '<div class="card soc x"><h3>' + I('xlogo') + 'منصة X <a class="lnk nod" dir="ltr" target="_blank" rel="noopener" href="https://x.com/' + a.x + '">@' + a.x + '</a></h3>' + xCard(a.x) + '</div>' : '') + '</div>';
  else if (isAdm()) live = '<div class="card socset"><div class="ssi">' + I('insta') + I('xlogo') + '</div><div><h3>اربطي حسابات المدرسة</h3><p>اكتبي اسم حساب إنستغرام وحساب X مرة واحدة، فتظهر آخر المنشورات هنا دون إعادة رفعها. ويمكن أيضًا لصق رابط أي منشور فيظهر المنشور نفسه.</p></div><button class="btn gold" data-a="socset">' + I('link') + 'ربط الحسابات</button></div>';
  var i = h.indexOf('<div class="vtypes">'); h = h.slice(0, i) + live + h.slice(i);
  if (isAdm() && (a.x || a.ig)) h = h.replace('<div class="va">', '<div class="va"><button class="btn" data-a="socset">' + I('cog') + 'حسابات المدرسة</button>');
  /* المنشور الذي له رابط صحيح يُعرض كما هو بدل الغلاف */
  vrecs('pulse').forEach(function (r) { var e = postEmbed(r.d.link); if (!e) return; var k = h.indexOf('data-id="' + r.id + '"'), st = h.lastIndexOf('<div class="pcov', k), en = h.indexOf('</div>', st); if (k > 0 && st > 0) h = h.slice(0, st) + e + h.slice(en + 6); });
  return h;
};
/* X لا يعرض الحساب كاملًا خارج موقعه: رابط واضح للحساب، ولصق رابط المنشور يضيفه كما هو وبتاريخه */
function xCard(u) {
  var add = (isAdm() && canAdd()) || canAddT('pulse'), n = vrecs('pulse').filter(function (r) { return xId(r.d.link); }).length;
  return '<div class="xcd"><a class="xac" target="_blank" rel="noopener" href="https://x.com/' + u + '"><i>' + I('xlogo') + '</i><span><b>' + esc(C('school')) + '</b><small class="nod" dir="ltr">@' + u + '</small></span><em class="btn gold">' + I('link') + 'فتح الحساب</em></a>' +
    (add ? '<div class="xps"><label for="xlk">إضافة منشور من X</label><div><input id="xlk" type="url" dir="ltr" placeholder="https://x.com/' + u + '/status/…"><button class="btn gold" data-a="xadd">' + I('plus') + 'إضافة</button></div><small class="muted">من المنشور في X اختاري «مشاركة» ثم «نسخ الرابط»، والصقيه هنا. يظهر المنشور كاملًا في الأرشيف أدناه بتاريخه.</small></div>' : '') +
    '<p class="note">' + I('info') + '<span>لا يسمح X بعرض منشورات الحساب تلقائيًا خارج موقعه' + (n ? '، والمضاف منها حتى الآن: <b>' + n + '</b>' : '') + '.</span></p></div>';
}
function xId(u) { var m = String(u || '').match(/(?:x|twitter)\.com\/[^\/]+\/status(?:es)?\/(\d+)/i); return m ? m[1] : ''; }
/* رقم المنشور في X يحمل وقت نشره */
function xDate(id) { try { var t = Number(BigInt(id) >> 22n) + 1288834974657; return t < Date.now() + 864e5 && id.length > 14 ? dstr(t) : td(); } catch (e) { return td(); } }
/* منشور X المضمّن يخبر الصفحة بارتفاعه فيأخذ مقاسه بلا فراغ */
window.addEventListener('message', function (e) {
  if (e.origin !== 'https://platform.twitter.com' || !e.data) return; var m = e.data['twttr.embed'], h = m && m.method === 'twttr.private.resize' && m.params && m.params[0] && m.params[0].height; if (!h) return;
  $$('iframe.emx').forEach(function (f) { if (f.contentWindow === e.source) f.style.height = Math.min(760, Math.ceil(h) + 2) + 'px'; });
});
function socSet() {
  var a = social(), m = modal('<h3>حسابات المدرسة</h3>', '<form class="fg"><div class="fi w"><label>' + I('insta') + ' حساب إنستغرام</label><input name="ig" dir="ltr" value="' + esc(a.ig) + '" placeholder="@school أو رابط الحساب"></div><div class="fi w"><label>' + I('xlogo') + ' حساب X</label><input name="x" dir="ltr" value="' + esc(a.x) + '" placeholder="@school أو رابط الحساب"></div><div class="fi w"><p class="note">' + I('info') + '<span>يلزم أن يكون الحساب عامًا. تُعرض المنشورات من موقعي إنستغرام وX مباشرة، ولا تُحفظ نسخة منها في المنصة. منشورات إنستغرام تظهر وحدها. أما X فيظهر رابط حسابه، ويُضاف كل منشور بلصق رابطه.</span></p></div></form>', '<button class="btn gold" data-ok>' + I('check') + 'حفظ</button><button class="btn" data-a="close">إلغاء</button>', 'form');
  $('[data-ok]', m).onclick = function () { saveCfg({social:{ig:handle($('[name=ig]', m).value, /instagram\.com\/([\w.]+)/i), x:handle($('[name=x]', m).value, /(?:x|twitter)\.com\/(\w+)/i)}}); closeModal(); };
}

/* ========================= ١١) المهمة ← الإنجاز، والتوصية ← المهمة ========================= */
var CONV = {};
function convertTasks() {
  if (!isAdm() || !S.ready || S.fromCache) return;
  recs('tasks').forEach(function (r) {
    if (r.t_st !== 'منجزة' || r.ach || CONV[r.id] || yClosed(r.y)) return; CONV[r.id] = 1;
    var id = 'ach-' + r.id, d = {tc:r.tid, title:r.d.title, type:'مهمة منجزة', date:r.t_at ? dstr(r.t_at) : td(), by:C('school'), desc:[r.d.desc, r.t_note].filter(Boolean).join('\n'), from:r.id};
    var ev = (r.d.ev || []).concat(r.t_ev || []).filter(function (x, i, a) { return a.indexOf(x) === i; }); if (ev.length) d.ev = ev;
    (D.rec[id] ? Promise.resolve() : putRec(id, {sec:'tach', d:d, y:r.y, s:r.s, vis:'teacher'}, 'مهمة ← إنجاز')).then(function () { return patchRec(r.id, {ach:1}); }).then(function () {
      var src = r.d.src_id && D.rec[r.d.src_id]; if (src && src.d.rec && !DONE_RX.test(src.d.rst || '')) setRecField(src.id, 'rst', 'منفذة');
      toast('اكتملت «' + r.d.title + '» وتحولت إلى إنجاز موثق في ملف ' + tname(r.tid));
    }).catch(function () { delete CONV[r.id]; });
  });
}
function dstr(ms) { var d = new Date(ms); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function recToTask(id) {
  var r = D.rec[id]; closeModal(true); var L = r.tid ? [r.tid] : (r.tids || []);
  openForm('tasks', null, {title:String(r.d.rec).slice(0, 90), tc:L.length === 1 ? L[0] : L, desc:'من «' + recTitle(r) + '» (' + (sec(r.sec) || {t:''}).t + ')', due:r.d.rdue || td(14), pri:r.d.rpri || 'متوسطة', src_id:id});
}
/* أين يظهر هذا السجل؟ يوضح الربط التلقائي، ومنه يُنتقل إلى كل موضع */
function linkedHTML(r) {
  var a = [], s = sec(r.sec), P = (r.tids || []).filter(function (t) { return D.rec[t] && t !== r.id; }); if (!s || r.sec === 'teachers' || S.role === 'v') return '';
  if (P.length && S.role !== 't') P.slice(0, 8).forEach(function (t) { a.push(['#/pf/' + t + (yOf(r) !== C('year') ? '?y=' + yOf(r) : ''), 'user', 'ملف ' + tname(t)]); });
  if (r.d.com && LISTS.com.indexOf(r.d.com) >= 0) a.push(['#/plc/' + (LISTS.com.indexOf(r.d.com) + 1), 'circle', comShort(r.d.com)]);
  if (r.d.rec) a.push(['#/support', 'hand', 'سجل الدعم والتوصيات']);
  if (recDate(r)) a.push(['#/cal', 'cal', 'التقويم']);
  if (achMirror(r) && isAdm()) a.push(['#/myach', 'trophy', 'إنجازات المعلم الأول']);
  if (isWork(r) && S.role !== 't') a.push(['#/reports', 'report', 'التقارير والإحصائيات']);
  var ach = D.rec['ach-' + r.id], tk = r.d.from && D.rec[r.d.from], src = r.d.src_id && D.rec[r.d.src_id], kids = recs('tasks').filter(function (t) { return t.d.src_id === r.id; });
  var rows = [[ach, 'الإنجاز الموثق', 'trophy'], [tk, 'المهمة الأصلية', 'tasks'], [src, 'التوصية المصدر', 'hand']].concat(kids.map(function (k) { return [k, 'مهمة من هذه التوصية', 'tasks']; })).filter(function (x) { return x[0]; });
  return (a.length || rows.length ? '<h4 class="sh">' + I('link') + 'سُجّل مرة واحدة ويظهر في</h4>' : '') + (a.length ? '<div class="lkd">' + a.map(function (x) { return '<a href="' + x[0] + '" data-a="close">' + I(x[1]) + esc(x[2]) + '</a>'; }).join('') + '</div>' : '') +
    rows.map(function (x) { return '<div class="evr link" data-a="open" data-id="' + x[0].id + '">' + I(x[2]) + '<span><b>' + esc(recTitle(x[0])) + '</b><small>' + x[1] + '</small></span>' + (x[0].t_st ? chip(x[0].t_st) : '') + '</div>'; }).join('');
}
var _open0 = openRec;
openRec = function (id) {
  var r = D.rec[id]; if (!r) return; _open0(id); var m = $('.mroot'); if (!m) return;
  var mb = $('.mb', m), mf = $('.mf', m), meta = $('.meta', mb), h = linkedHTML(r);
  if (isAdm()) h += '<div class="hist"><button class="lnk" data-a="hist" data-id="' + id + '">' + I('log') + 'سجل تعديلات هذا السجل</button></div>';
  if (meta) { meta.insertAdjacentHTML('beforebegin', '<div class="lkw">' + h + '</div>'); meta.insertAdjacentHTML('afterbegin', '<b class="ybd">العام الدراسي ' + ar(yOf(r)) + '</b> '); toArabicDigits($('.lkw', mb)); }
  if (mf && canEditRec(r)) {
    var x = ''; if (r.sec === 'tasks' && r.t_st !== 'منجزة') x += '<button class="btn gold" data-a="taskdone" data-id="' + id + '">' + I('trophy') + 'اكتملت: حوّليها إلى إنجاز</button>';
    if (r.d.rec && !DONE_RX.test(r.d.rst || '') && !recs('tasks').some(function (t) { return t.d.src_id === id; })) x += '<button class="btn" data-a="rectask" data-id="' + id + '">' + I('tasks') + 'تكليف بالتوصية</button>';
    if (x) mf.insertAdjacentHTML('afterbegin', x);
  }
};
var _tasks0 = VIEWS.tasks;
VIEWS.tasks = function (s) { var h = _tasks0(s), n = vrecs('tach').filter(function (r) { return r.d.from; }).length; return h.replace('<div class="kanban">', '<p class="note flow">' + I('trophy') + '<span>حين تكتمل المهمة تتحول وحدها إلى <b>إنجاز موثق</b> في ملف المعلمة بمرفقاتها وتاريخها، وتُغلق التوصية التي جاءت منها.' + (n ? ' تحوّل حتى الآن: <b>' + n + '</b>' : '') + '</span></p><div class="kanban">'); };

/* ========================= ١٢) التنبيهات ========================= */
var _due0 = dueItems;
dueItems = function () {
  var out = _due0().map(function (x) { x.cat = x.sec === 'tasks' ? 'task' : /^توصية/.test(x.t) ? 'rec' : /^visits|rounds/.test(x.sec) ? 'visit' : 'date'; return x; });
  /* موعد متابعة الزيارة يُغلق وحده إذا نُفذت زيارة لاحقة للمعلمة نفسها */
  out.forEach(function (x) { var r = D.rec[x.id]; if (r && r.sec === 'visits' && /^متابعة/.test(x.t) && recs('visits').some(function (v) { return v.id !== r.id && v.tid === r.tid && (v.d.date || '') > (r.d.date || '') && v.d.date <= td(); })) x.st = 'منجز'; });
  recs().filter(inPeriod).forEach(function (r) {
    if (r.sec === 'visits' && r.d.date > td()) out.push({id:r.id, t:(r.d.vt || 'زيارة') + ': ' + tname(r.tid), due:r.d.date, st:'', sec:r.sec, cat:'visit'});
    if (/^(meet|circle|pd|plc|rounds)$/.test(r.sec) && r.d.date > td()) out.push({id:r.id, t:sec(r.sec).t.split(' ')[0].replace(/:$/, '') + ': ' + recTitle(r), due:r.d.date, st:'', sec:r.sec, cat:'date'});
    if (/^(meet|circle)$/.test(r.sec) && r.d.next) out.push({id:r.id, t:(r.sec === 'meet' ? 'الاجتماع القادم بعد: ' : 'متابعة حلقة: ') + (r.d.title || ''), due:r.d.next, st:recs(r.sec).some(function (v) { return v.id !== r.id && (v.d.date || '') >= r.d.next; }) || (r.sec === 'meet' && recs('meet').some(function (v) { return v.id !== r.id && v.d.date > r.d.date; })) ? 'منجز' : '', sec:r.sec, cat:'date'});
    if (r.sec === 'fieldplan' && r.d.to) out.push({id:r.id, t:'هدف الخطة: ' + r.d.goal, due:r.d.to, st:r.d.st || '', sec:r.sec, cat:'date'});
  });
  return out;
};
var CATS = [['task', 'المهام', 'tasks'], ['date', 'المواعيد', 'cal'], ['visit', 'الزيارات', 'eye'], ['rec', 'التوصيات', 'hand']];
function followBoard(mini) {
  var it = dueItems().filter(function (x) { return !DONE_RX.test(x.st || ''); }), q = (S.q.follow = S.q.follow || {}), lt = function (x) { return isLate(x.due, x.st); }, soon = function (x) { return x.due >= td() && x.due <= td(14); };
  var nv = teachers().filter(function (t) { return !recs('visits').some(function (v) { return v.tid === t.id && yOf(v) === C('year') && (v.s || C('sem')) === C('sem'); }); });
  var card = function (c) { var a = it.filter(function (x) { return x.cat === c[0]; }), l = a.filter(lt).length, s = a.filter(soon).length; return (mini ? '<a href="#/center"' : '<button data-a="qset" data-s="follow" data-k="c" data-v="' + (q.c === c[0] ? '' : c[0]) + '"') + ' class="flc' + (l ? ' late' : '') + (q.c === c[0] && !mini ? ' on' : '') + '" data-c="' + c[0] + '">' + I(c[2]) + '<b>' + c[1] + '</b><span>' + (l ? '<em>' + l + ' متأخرة</em>' : '<i>لا متأخرات</i>') + '<small>' + s + ' خلال أسبوعين</small></span>' + (mini ? '</a>' : '</button>'); };
  var h = '<div class="flb">' + CATS.map(card).join('') + '</div>'; if (mini) return h;
  var L = it.filter(function (x) { return (lt(x) || soon(x)) && (!q.c || x.cat === q.c); }).sort(by(function (x) { return x.due; }));
  return '<div class="card flw"><h3>' + I('bellring') + 'يحتاج إلى متابعتك <small>(' + L.length + ')</small></h3>' + h + (L.length ? L.slice(0, 40).map(function (x) { var n = Math.round((new Date(x.due) - new Date(td())) / 864e5); return '<div class="flr ' + (n < 0 ? 'late' : '') + '" data-a="open" data-id="' + x.id + '">' + I(CATS.filter(function (c) { return c[0] === x.cat; })[0][2]) + '<div><b>' + esc(x.t) + '</b><small>' + fdate(x.due) + '</small></div><em>' + (n < 0 ? 'متأخرة ' + pl(-n, 'يوم') : n === 0 ? 'اليوم' : n === 1 ? 'غدًا' : 'بعد ' + pl(n, 'يوم')) + '</em></div>'; }).join('') : '<p class="muted pad">كل شيء في موعده.</p>') +
    (nv.length && (!q.c || q.c === 'visit') ? '<p class="note">' + I('eye') + '<span>بلا زيارة هذا الفصل: ' + esc(nv.map(function (t) { return t.d.name; }).join('، ')) + '</span></p>' : '') + '</div>';
}
var _center0 = VIEWS.center;
VIEWS.center = function (s) {
  if (!isAdm()) return _center0(s); var h = _center0(s), i = h.indexOf('<div class="g2"><div class="card"><h3>' + I('alert')), j = h.indexOf('<div class="card"><h3>' + I('ban'));
  if (i > 0 && j > i) h = h.slice(0, i) + h.slice(j);
  var k = h.indexOf('<div class="card"><h3>' + I('userplus')); return h.slice(0, k) + followBoard() + h.slice(k);
};
/* إشعار يومي واحد على الجهاز بملخص المتأخر وما موعده اليوم */
function dailyNote() {
  if (!isAdm() || ls('waha_daily') === td()) return; var it = dueItems().filter(function (x) { return !DONE_RX.test(x.st || ''); }), l = it.filter(function (x) { return isLate(x.due, x.st); }).length, t = it.filter(function (x) { return x.due === td(); }).length;
  ls('waha_daily', td()); if (l || t) sysNotify(C('short'), ar((t ? t + ' موعدًا اليوم' : '') + (t && l ? '، و' : '') + (l ? l + ' بندًا متأخرًا يحتاج إلى متابعة' : '')));
}
var _dash1 = VIEWS.dash;
VIEWS.dash = function (s) {
  var h = _dash1(s); if (S.role === 'v') return h;
  var Q1 = [['#/fieldplan', 'خطة المجالات', 'map'], ['#/circle', 'حلقات النقاش', 'headset'], ['#/plc', 'مجتمعات الممارسة', 'circle'], ['#/swork', 'أعمال الطلبة', 'pen'], ['#/noor', 'منصة نور', 'noor']].concat(isAdm() ? [['#/myach', 'إنجازات المعلم الأول', 'trophy']] : [['#/pfs', 'ملفات الإنجاز', 'users']]).concat([['#/reports', 'التقارير الذكية', 'report'], ['#/pulse', 'نبض المجال', 'wave']]);
  var x = '<div class="qls">' + Q1.map(function (a) { return '<a href="' + a[0] + '"><i>' + I(a[2]) + '</i><b>' + a[1] + '</b></a>'; }).join('') + '</div>' + (isAdm() ? followBoard(1) : '');
  /* التنبيهات صارت لوحة واحدة فوق؛ تبقى التفاصيل في مركز التنبيهات */
  var i = h.indexOf('<div class="kpis sm wk">'); return i > 0 ? h.slice(0, i) + x + h.slice(i) : h + x;
};

/* ========================= ١٣) التقارير الذكية ========================= */
var SHEETS = [];
function monthCols(L) { var a = []; for (var i = 0; i < 12; i++) { var m = (8 + i) % 12; a.push({l:MONTHS[m].slice(0, 6), v:L.filter(function (r) { return (recDate(r) || '').slice(5, 7) === pad(m + 1); }).length}); } while (a.length > 4 && !a[a.length - 1].v) a.pop(); return a; }
function rowsX(L, tid) { return L.map(function (r) { var o = {'العام الدراسي':yOf(r), 'القسم':(sec(r.sec) || {t:r.sec}).t, 'السجل':recTitle(r), 'التاريخ':recDate(r)}; if (tid) o['الدور'] = roleIn(r, tid); else o['المعلمات'] = (r.tids || []).map(tname).filter(Boolean).join('، '); o['التوصية'] = r.d.rec || ''; o['حالة التوصية'] = r.d.rec ? r.d.rst || 'جديدة' : ''; return o; }); }
function pkpi(a) { return '<div class="pk k' + a.length + '">' + a.map(function (k) { return '<div><b>' + k[1] + '</b><small>' + k[0] + '</small></div>'; }).join('') + '</div>'; }
function two(a, b) { return '<div class="pg2"><div><h5>' + a[0] + '</h5>' + a[1] + '</div><div><h5>' + b[0] + '</h5>' + b[1] + '</div></div>'; }
function smartTeacher(tid, y) {
  var t = D.rec[tid], P = pfData(tid, y), V = P.visit.filter(function (r) { return r.sec === 'visits' && r.tid === tid; }), lvF = fieldsOf(sec('visits')).filter(function (x) { return x.t === 'lv'; }), rc = P.mine.filter(function (r) { return r.d.rec && r.tid === tid; }), dn = rc.filter(function (r) { return DONE_RX.test(r.d.rst || ''); }).length;
  var roles = cnt(P.mine.filter(function (r) { return r.d.pr && r.d.pr[tid]; }), function (r) { return r.d.pr[tid]; }), ck = ['swork', 'nbook', 'noor'].map(function (k) { var a = P.mine.filter(function (r) { return r.sec === k && r.d.ck; }); return {l:sec(k).t, v:avg(a.map(ckPct)), n:a.length}; });
  var pdh = sum(P.pd.filter(function (r) { return r.sec === 'pd'; }).map(function (r) { return r.d.hours; })), Y = yearsList().filter(function (k) { return pfData(tid, k).mine.length; });
  var kp = [['سجلات العمل', P.mine.length], ['الزيارات والحصص', P.visit.length], ['متوسط أداء الزيارات', avg(V.map(visitLv)) == null ? '—' : r1(avg(V.map(visitLv))) + ' من ٤'], ['متوسط نتائج طلبتها', pc(wavg(P.res, 'avg'))], ['ساعات الإنماء', pdh], ['التوصيات المنفذة', rc.length ? dn + ' من ' + rc.length : '—']];
  SHEETS = [{name:'المؤشرات', rows:kp.map(function (k) { return {'المؤشر':k[0], 'القيمة':k[1]}; })}, {name:'السجلات', rows:rowsX(P.mine, tid)}, {name:'النتائج', rows:P.res.map(function (r) { return {'الاختبار':sec(r.sec).t, 'التاريخ':r.d.date, 'الصف':r.d.g, 'المادة':r.d.sb, 'المتوسط':r.d.avg, 'الإتقان':r.d.mast, 'عدد الطلبة':r.d.n}; })}];
  return paperHead('تقرير المعلمة: ' + t.d.name, y === 'all' ? 'كل الأعوام الدراسية' : 'العام الدراسي ' + y) + pkpi(kp) +
    '<h4>المشاركة في أعمال المجال</h4>' + two(['السجلات حسب المحور', hbars([['الزيارات والممارسات', P.visit], ['التحصيل والمتابعة', P.learn], ['الإنماء المهني', P.pd], ['الاجتماعات والمجتمعات', P.meet], ['المبادرات والإنجازات', P.init], ['المشاركات الإعلامية', P.media]].map(function (a) { return {l:a[0], v:a[1].length}; }), {color:'#7B8E36'})], ['أدوارها في المشاركات', donut(Object.keys(roles).map(function (k) { return {l:k, v:roles[k]}; }), 'مشاركة')]) +
    '<h4>الأداء الصفي والمتابعة</h4>' + two(['متوسط مؤشرات الزيارات (من ٤)', hbars(lvF.map(function (x) { return {l:x.l, v:avg(V.map(function (r) { return lvNum(r.d[x.k]); }))}; }), {max:4, color:'#C9A447'})], ['المعايير المطبقة في المتابعة', hbars(ck, {max:100, unit:'%', tone:1})]) +
    '<h4>النشاط عبر أشهر العام</h4>' + '<div class="vcw">' + vcols(monthCols(P.mine)) + '</div>' +
    '<h4>نتائج الطلبة</h4>' + ptable(['الاختبار', 'التاريخ', 'الصف', 'المادة', 'المتوسط', 'الإتقان', 'الطلبة'], P.res.map(function (r) { return [esc(sec(r.sec).t), fdate(r.d.date), esc(r.d.g || ''), esc(r.d.sb || ''), pc(num(r.d.avg)), pc(num(r.d.mast)), esc(r.d.n || '—')]; })) +
    '<h4>التوصيات ومتابعة تنفيذها</h4>' + ptable(['التوصية', 'المصدر', 'الموعد', 'الحالة'], rc.map(function (r) { return [esc(r.d.rec), esc(sec(r.sec).t), fdate(r.d.rdue), esc(r.d.rst || 'جديدة')]; })) +
    '<h4>أبرز الإنجازات</h4>' + ptable(['الإنجاز', 'النوع', 'التاريخ'], P.init.map(function (r) { return [esc(r.d.title || r.d.name || ''), esc(r.d.type || '—'), fdate(recDate(r))]; })) +
    (Y.length > 1 ? '<h4>المقارنة بين الأعوام</h4>' + ptable(['العام', 'سجلات العمل', 'الزيارات', 'الإنماء', 'الاجتماعات', 'المبادرات والإنجازات', 'متوسط النتائج'], Y.map(function (k) { var p = pfData(tid, k); return [k, p.mine.length, p.visit.length, p.pd.length, p.meet.length, p.init.length, pc(wavg(p.res, 'avg'))]; })) : '');
}
function smartField(y) {
  var W = workOf(y), m = yearMetrics(y), T = teachers(), RES = W.filter(function (r) { return sec(r.sec).res; }), rc = W.filter(function (r) { return r.d.rec; }), st = cnt(rc, function (r) { return r.d.rst || 'جديدة'; }), g = cnt(W, function (r) { return (sec(r.sec) || {}).g; }), Y = yearsList().filter(function (k) { return workOf(k).length; });
  var pt = T.map(function (t) { var P = pfData(t.id, y); return {t:t, P:P}; }), plan = W.filter(function (r) { return r.sec === 'fieldplan'; });
  var kp = [['سجلات العمل', m.all], ['الزيارات والحصص', m.visits], ['متوسط الأداء', m.vl == null ? '—' : r1(m.vl) + ' من ٤'], ['متوسط النتائج', pc(m.res)], ['برامج الإنماء', m.pd], ['الاجتماعات والحلقات', m.meet + m.circle], ['المجتمعات', m.plc], ['المبادرات', m.init]];
  SHEETS = [{name:'المؤشرات', rows:kp.map(function (k) { return {'المؤشر':k[0], 'القيمة':k[1]}; })}, {name:'المعلمات', rows:pt.map(function (x) { return {'المعلمة':x.t.d.name, 'سجلات العمل':x.P.mine.length, 'الزيارات':x.P.visit.length, 'الإنماء':x.P.pd.length, 'الاجتماعات':x.P.meet.length, 'المبادرات والإنجازات':x.P.init.length, 'متوسط النتائج':wavg(x.P.res, 'avg') == null ? '' : r1(wavg(x.P.res, 'avg'))}; })}, {name:'السجلات', rows:rowsX(W)}, {name:'الأعوام', rows:Y.map(function (k) { var z = yearMetrics(k); return {'العام':k, 'السجلات':z.all, 'الزيارات':z.visits, 'الإنماء':z.pd, 'الاجتماعات':z.meet, 'المبادرات':z.init, 'متوسط النتائج':z.res == null ? '' : r1(z.res)}; })}];
  return paperHead('تقرير المجال الثاني', y === 'all' ? 'كل الأعوام الدراسية' : 'العام الدراسي ' + y) + pkpi(kp) +
    '<h4>أعمال المجال</h4>' + two(['سجلات العمل حسب القسم', hbars(GROUPS.filter(function (x) { return g[x[0]]; }).map(function (x) { return {l:x[1], v:g[x[0]]}; }), {color:'#7B8E36'})], ['حالة التوصيات', donut(Object.keys(st).map(function (k) { return {l:k, v:st[k]}; }), 'توصية')]) +
    '<h4>النشاط عبر أشهر العام</h4>' + '<div class="vcw">' + vcols(monthCols(W)) + '</div>' +
    '<h4>التحصيل الدراسي</h4>' + two(['المتوسط حسب الصف', hbars(LISTS.g.map(function (k) { var a = RES.filter(function (r) { return r.d.g === k; }); return {l:'الصف ' + k, v:wavg(a, 'avg')}; }), {max:100, unit:'%', tone:1, target:C('target')})], ['المتوسط حسب المادة', hbars([{l:'الرياضيات', v:m.math}, {l:'العلوم', v:m.sci}, {l:'نسبة الإتقان', v:m.mast}], {max:100, unit:'%', tone:1, target:C('target')})]) +
    '<h4>تنفيذ خطة المجالات السنوية</h4>' + hbars(LISTS.dom5.map(function (d) { var a = plan.filter(function (r) { return r.d.dom === d; }); return {l:d, v:avg(a.map(function (r) { return num(r.d.real); })), n:a.length}; }), {max:100, unit:'%', tone:1}) +
    '<h4>المعلمات</h4>' + ptable(['المعلمة', 'سجلات العمل', 'الزيارات', 'الإنماء', 'الاجتماعات', 'المبادرات والإنجازات', 'متوسط النتائج'], pt.map(function (x) { return [esc(x.t.d.name), x.P.mine.length, x.P.visit.length, x.P.pd.length, x.P.meet.length, x.P.init.length, pc(wavg(x.P.res, 'avg'))]; })) +
    '<h4>المقارنة بين الأعوام الدراسية</h4>' + ptable(['العام', 'السجلات', 'الزيارات', 'متوسط الأداء', 'متوسط النتائج', 'الإنماء', 'الاجتماعات', 'المبادرات'], Y.map(function (k) { var z = yearMetrics(k); return [k, z.all, z.visits, z.vl == null ? '—' : r1(z.vl), pc(z.res), z.pd, z.meet, z.init]; })) +
    '<p class="pnote">كل رقم محسوب من السجلات الفعلية المعتمدة. السجل الذي تشارك فيه عدة معلمات يُحسب مرة واحدة في إجمالي المجال، ومرة في ملف كل مشاركة. المهمة التي تحولت إلى إنجاز تُحسب إنجازًا فقط.</p>';
}
var _rep1 = VIEWS.reports;
VIEWS.reports = function (s) {
  var q = S.q.reports = S.q.reports || {}; if (!q.kind) q.kind = 'smart';
  if (q.kind !== 'smart') return _rep1(s).replace('<select data-q="kind" data-s="reports">', '<select data-q="kind" data-s="reports"><option value="smart">التقرير الذكي بالرسوم البيانية</option>');
  var y = q.y || curY(), T = teachers(), body = q.t && D.rec[q.t] ? smartTeacher(q.t, y) : smartField(y);
  var h = _rep1(s), opts = (h.match(/<select data-q="kind" data-s="reports">([\s\S]*?)<\/select>/) || [0, ''])[1].replace(/ selected/g, '');
  return head(s, '', 'اختاري المعلمة أو المجال، ثم العام، فيخرج التقرير جاهزًا برسومه وإحصاءاته') +
    '<div class="card repc"><div class="rsc"><button class="' + (!q.t ? 'on' : '') + '" data-a="qset" data-s="reports" data-k="t" data-v="">' + I('chart') + 'المجال الثاني</button>' + T.map(function (t) { return '<button class="' + (q.t === t.id ? 'on' : '') + '" data-a="qset" data-s="reports" data-k="t" data-v="' + t.id + '">' + esc(t.d.name) + '</button>'; }).join('') + '</div>' +
    '<div class="rsc y">' + yearsList().slice().reverse().concat(['all']).map(function (k) { return '<button class="' + (y === k ? 'on' : '') + '" data-a="qset" data-s="reports" data-k="y" data-v="' + k + '">' + (k === 'all' ? 'كل الأعوام' : k) + '</button>'; }).join('') + '</div>' +
    '<div class="qa"><button class="btn gold" data-a="ppdf">' + I('pdf') + 'PDF</button><button class="btn" data-a="smxls">' + I('xls') + 'Excel</button><button class="btn" data-a="pprint">' + I('print') + 'طباعة</button><select data-q="kind" data-s="reports" class="rk"><option value="smart" selected>التقرير الذكي</option>' + opts + '</select></div></div><div class="paper-wrap"><div id="paper" class="paper smart">' + body + paperFoot() + '</div></div>';
};

/* ========================= ١٤) سجل التعديلات، والنسخ الدوري، والصلاحيات ========================= */
function logRow(l) { return '<div class="lgr"><span class="lga ' + (/حذف/.test(l.a) ? 'low' : /إضافة|إنجاز|اعتماد/.test(l.a) ? 'ok' : '') + '">' + esc(l.a) + '</span><div><b>' + esc(l.t || '—') + '</b><small>' + esc(sec(l.sec) ? sec(l.sec).t + ' · ' : '') + esc(l.who || '') + ' · ' + fts(l.at) + '</small>' + (l.ch ? '<ul>' + l.ch.map(function (c) { return '<li><b>' + esc(c.f) + '</b><s>' + esc(c.a) + '</s>' + I('back') + '<span>' + esc(c.b) + '</span></li>'; }).join('') + '</ul>' : '') + '</div></div>'; }
function histOf(id) {
  var r = D.rec[id]; modal('<span class="mt">' + I('log') + 'سجل التعديلات</span><h3>' + esc(recTitle(r)) + '</h3>', '<div id="hst"><p class="muted">جارٍ التحميل…</p></div>', '<button class="btn" data-a="open" data-id="' + id + '">' + I('back') + 'رجوع إلى السجل</button>');
  col('log').where('rid', '==', id).get().then(function (q) { var a = q.docs.map(function (d) { return d.data(); }).sort(by(function (l) { return l.at; }, true)), b = $('#hst'); if (!b) return; b.innerHTML = (a.map(logRow).join('') || '<p class="muted">لا تعديلات مسجلة. أُنشئ السجل ' + fts(r.at) + '.</p>'); toArabicDigits(b); }).catch(function () { var b = $('#hst'); if (b) b.innerHTML = '<p class="muted">تعذّر التحميل، تحققي من الاتصال.</p>'; });
}
/* نسخة أسبوعية تلقائية داخل السحابة (آخر ست نسخ). النسخة لا تُؤخذ من جهاز لم يكتمل تحميله، ولا من بيانات فارغة */
var BKB = 0, WEEK = 7 * 864e5;
function backups() { return Object.keys(D.files).map(function (k) { return D.files[k]; }).filter(function (f) { return f.bk; }).sort(by(function (f) { return f.at; }, true)); }
function cloudBackup(auto) {
  if (BKB) return Promise.resolve(); BKB = 1;
  var strip = function (o) { return Object.keys(o).map(function (k) { var x = Object.assign({_id:k}, o[k]); delete x.id; return x; }); }, n = recs().length;
  var out = {app:'waha', v:1, at:Date.now(), demo:DEMO, rec:strip(D.rec), users:strip(D.users), srv:strip(D.srv), resp:strip(D.resp), ack:strip(D.ack), cfg:D.cfg};
  var by8 = new TextEncoder().encode(JSON.stringify(out)), bin = ''; for (var i = 0; i < by8.length; i += 8190) bin += btoa(String.fromCharCode.apply(null, by8.subarray(i, i + 8190))); /* ٨١٩٠ من مضاعفات ٣ فلا يظهر حشو في الوسط */
  var fid = 'bk-' + nid(), parts = []; for (var j = 0; j < bin.length; j += CH) parts.push(bin.slice(j, j + CH));
  var o = {name:'waha-backup-' + td() + '.json', type:'application/json', size:by8.length, n:parts.length, by:S.uid, tid:'', at:Date.now(), bk:1, cnt:n, auto:!!auto};
  return parts.reduce(function (p, d, k) { return p.then(function () { return col('file').doc(fid).collection('c').doc(String(k)).set({d:d, by:S.uid}); }); }, Promise.resolve()).then(function () { return col('file').doc(fid).set(o); })
    .then(function () { logA('نسخة احتياطية', 'settings', '', (auto ? 'أسبوعية تلقائية' : 'في السحابة') + ' · ' + n + ' سجل'); if (!auto) toast('حُفظت نسخة في السحابة: ' + n + ' سجل');
      return Promise.all(backups().filter(function (f) { return f.id !== fid; }).slice(5).map(function (f) { var a = []; for (var k = 0; k < f.n; k++) a.push(col('file').doc(f.id).collection('c').doc(String(k)).delete()); return Promise.all(a).then(function () { return col('file').doc(f.id).delete(); }); })); })
    .catch(function (e) { if (!auto) toast('تعذّرت النسخة: ' + (e.code || e.message), 1); }).then(function () { BKB = 0; });
}
function autoBackup() { if (!isAdm() || !S.ready || S.fromCache || !S.online || recs().length < 3) return; var b = backups()[0]; if (b && Date.now() - b.at < WEEK) return; cloudBackup(1); }
function readBackup(id) { return col('file').doc(id).collection('c').get().then(function (q) { var bin = atob(q.docs.sort(by(function (d) { return +d.id; })).map(function (d) { return d.data().d; }).join('')), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new TextDecoder().decode(a); }); }
/* السجلات المتشابهة: القسم والتاريخ والعنوان والمعلمة نفسها */
function dupGroups() { var g = {}; recs().forEach(function (r) { if (!isWork(r) || r.d.from) return; var k = recKey(r); (g[k] = g[k] || []).push(r); }); return Object.keys(g).filter(function (k) { return g[k].length > 1; }).map(function (k) { return g[k]; }); }
var PERM = [['الاطلاع على كل الأقسام', 1, 0, 1, 0], ['ما يخص المعلمة نفسها وما يُنشر للجميع', 1, 1, 1, 2], ['إضافة السجلات واعتمادها', 1, 3, 0, 0], ['تعديل السجلات وحذفها', 1, 0, 0, 0], ['تحديث حالة المهام وإرفاق الشواهد', 1, 1, 0, 0], ['المتابعة التطويرية السرية', 1, 0, 0, 0], ['التقارير وملفات الإنجاز', 1, 4, 1, 0], ['الحسابات والنسخ الاحتياطي وسجل التعديلات', 1, 0, 0, 0]];
var _set0 = VIEWS.settings;
VIEWS.settings = function (s) {
  if (!isAdm()) return _set0(s);
  var h = _set0(s), i = h.lastIndexOf('<div class="card"><h3>' + I('log')), B = backups(), q = S.q.log = S.q.log || {}, dg = dupGroups(), pm = {1:'<span class="py">' + I('check') + '</span>', 0:'<span class="pn">—</span>', 2:'<small>المنشور للجميع</small>', 3:'<small>مشاركاتها، بانتظار الاعتماد</small>', 4:'<small>ملفها فقط</small>'};
  var L = D.log.filter(function (l) { return l.a !== 'دخول' && (!q.k || (q.k === 'e' ? /تعديل|تحديث/.test(l.a) : q.k === 'a' ? /إضافة|إنجاز/.test(l.a) : /حذف/.test(l.a))); });
  h = h.slice(0, i) + '<div class="card"><h3>' + I('cloud') + 'النسخ الدوري التلقائي</h3><p class="muted">تُحفظ نسخة من كل السجلات في السحابة مرة كل أسبوع عند فتح المنصة، ويُحتفظ بآخر ست نسخ. الاستعادة لا تحذف أي سجل.</p><div class="qa"><button class="btn gold" data-a="cbk">' + I('cloud') + 'نسخة الآن</button></div>' + (B.length ? B.map(function (f) { return '<div class="evr">' + I('db') + '<span><b>' + fts(f.at) + '</b><small>' + (f.cnt || 0) + ' سجل · ' + Math.max(1, Math.round(f.size / 1024)) + ' ك.ب' + (f.auto ? ' · تلقائية' : '') + '</small></span><button class="btn sm" data-a="cbkdl" data-id="' + f.id + '">' + I('download') + 'تنزيل</button><button class="btn sm" data-a="cbkrs" data-id="' + f.id + '">' + I('redo') + 'استعادة</button></div>'; }).join('') : '<p class="muted">تُنشأ أول نسخة تلقائيًا بعد إضافة السجلات.</p>') + '</div></div>' +
    '<div class="card"><h3>' + I('shield') + 'صلاحيات كل حساب <small>(تطبَّق في الخادم نفسه)</small></h3><div class="tw"><table class="tb perm"><thead><tr><th>الصلاحية</th><th>المعلم الأول</th><th>المعلمة</th><th>المديرة</th><th>الزائرة</th></tr></thead><tbody>' + PERM.map(function (p) { return '<tr><td>' + p[0] + '</td>' + p.slice(1).map(function (v) { return '<td>' + pm[v] + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></div>' +
    '<div class="card"><h3>' + I('check') + 'سلامة الإحصائيات</h3>' + (dg.length ? '<p>وُجد ' + dg.length + ' حالة تشابه بالقسم والتاريخ والعنوان والمعلمة. راجعيها واحذفي الزائد إن كان مكررًا:</p>' + dg.slice(0, 10).map(function (g) { return '<div class="dupg">' + g.map(function (r) { return '<div class="evr link" data-a="open" data-id="' + r.id + '"><span><b>' + esc(recTitle(r)) + '</b><small>' + esc(sec(r.sec).t) + ' · ' + fdate(recDate(r)) + ' · أُضيف ' + fts(r.at) + '</small></span></div>'; }).join('') + '</div>'; }).join('') : '<p class="okp">' + I('check') + 'لا سجلات مكررة. تُحسب كل الأرقام من ' + workOf('all').length + ' سجل عمل فعلي، وكل سجل مرة واحدة.</p>') + '</div>' +
    '<div class="card"><h3>' + I('log') + 'سجل التعديلات <small>(من عدّل، ومتى، والقيمة قبل وبعد)</small></h3><div class="ychips">' + [['', 'الكل'], ['e', 'التعديلات'], ['a', 'الإضافات'], ['d', 'الحذف']].map(function (x) { return '<button class="ych' + ((q.k || '') === x[0] ? ' on' : '') + '" data-a="qset" data-s="log" data-k="k" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div class="logl big">' + (L.slice(0, 120).map(logRow).join('') || '<p class="muted">لا عمليات بعد.</p>') + '</div></div>';
  return h;
};

/* ========================= الأحداث ========================= */
Object.assign(ACT, {
  newrec:function () { newRec(); },
  newgo:function (b, id, s) { var u = ls('waha_used') || {}; u[s] = (u[s] || 0) + 1; ls('waha_used', u); closeModal(true); openForm(s); },
  addp:function (b, id, s) { openForm(s, null, JSON.parse(b.dataset.p || '{}')); },
  tcall:function (b) { var a = $$('input', b.parentNode), on = a.some(function (i) { return !i.checked; }); a.forEach(function (i) { i.checked = on; }); b.closest('form').dispatchEvent(new Event('input')); },
  ckall:function (b) { ACT.tcall(b); },
  prall:function (b) { $$('select', b.closest('.fi')).forEach(function (e) { if (!e.value) e.value = 'حضرت'; e.parentNode.classList.add('on'); }); },
  prnone:function (b) { $$('select', b.closest('.fi')).forEach(function (e) { e.value = ''; e.parentNode.classList.remove('on'); }); },
  rdy:function (b) { var t = $('textarea[name="' + b.dataset.k + '"]', b.closest('form')), v = b.textContent; if (!t) return; var L = t.value.split('\n').filter(Boolean), i = L.indexOf(v); if (i >= 0) L.splice(i, 1); else L.push(v); t.value = L.join('\n'); b.classList.toggle('on', i < 0); t.dispatchEvent(new Event('input', {bubbles:true})); },
  critedit:function (b, id, s) { critEdit(s); },
  commem:function (b, id, s, v) { comMem(+v); },
  achsel:function (b, id, s, v) { S.q.myach = {file:v}; renderView(); },
  achedit:function () { achEdit(); },
  achpdf:function () { var y = hashY(); paperOut(achPaper(y), 'waha-achievements-' + y); },
  achxls:function () { var y = hashY(); saveXls([{name:'إنجازات المعلم الأول', rows:achAll(y).map(function (x) { return {'الملف':(achFiles().filter(function (f) { return f.k === x.file; })[0] || {t:''}).t, 'نوع الإنجاز':x.type, 'اسم الإنجاز':x.title, 'الجهة المنظمة':x.org, 'التاريخ':x.date, 'العام الدراسي':yOf(x.r), 'الوصف':x.desc}; })}], 'waha-achievements-' + y); },
  socset:function () { socSet(); },
  xadd:function (b) {
    var e = $('#xlk'), v = e.value.trim(), id = xId(v); if (!id) { toast('الصقي رابط منشور من X، مثل x.com/…/status/…', 1); e.focus(); return; }
    if (recs('pulse').some(function (r) { return xId(r.d.link) === id; })) { toast('هذا المنشور مضاف من قبل', 1); return; }
    var d = {title:'منشور من حساب المدرسة في X', plat:'X (تويتر)', kind:'منشور', date:xDate(id), link:v.split('?')[0]};
    if (!isAdm()) return openForm('pulse', null, d);
    e.value = ''; var y0 = +d.date.slice(0, 4) - (+d.date.slice(5, 7) < 8 ? 1 : 0), y = y0 + '-' + (y0 + 1); saveRec({sec:'pulse', d:d, y:yearsList().indexOf(y) >= 0 && !yClosed(y) ? y : C('year')}, true).then(function () { toast('أُضيف المنشور إلى نبض المجال'); }).catch(function () {}); renderView();
  },
  taskdone:function (b, id) { closeModal(); patchRec(id, {t_st:'منجزة', t_at:Date.now()}).then(function () { convertTasks(); if (window.burst) burst(); }); },
  rectask:function (b, id) { recToTask(id); },
  hist:function (b, id) { histOf(id); },
  smxls:function () { saveXls(SHEETS, 'waha-smart-' + td()); },
  cbk:function () { cloudBackup(); },
  cbkdl:function (b, id) { toast('جارٍ التجهيز…'); readBackup(id).then(function (t) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], {type:'application/json'})); a.download = D.files[id].name; a.click(); }).catch(function (e) { toast('تعذّر التنزيل: ' + (e.code || e.message), 1); }); },
  cbkrs:function (b, id) { toast('جارٍ قراءة النسخة…'); readBackup(id).then(function (t) { restoreObj(JSON.parse(t)); }).catch(function (e) { toast('تعذّرت القراءة: ' + (e.code || e.message), 1); }); }
});
/* اعتماد مشاركة المعلمة يعتمد مرفقاتها معها */
var _appr0 = ACT.approve;
ACT.approve = function (b, id) { var r = D.rec[id]; (r.d.ev || []).forEach(function (e) { if (D.rec[e] && D.rec[e].st === 'pending') patchRec(e, {st:'ok'}); }); _appr0(b, id); };

/* ========================= الأعمال الخلفية (جهاز المعلم الأول) ========================= */
setInterval(function () { if (isAdm() && S.ready && !document.hidden) convertTasks(); }, 4000);
setInterval(function () { if (isAdm() && S.ready && !document.hidden && Date.now() - T0 > 15000) { dailyNote(); autoBackup(); } }, 20000);
