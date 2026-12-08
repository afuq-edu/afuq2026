/* =====================================================================
   منصة أصيلة لحفظ وتحليل المواد الأساسية · core.js
   الأدوات العامة، الإعدادات الافتراضية، الحسابات (المؤشرات)، طبقة البيانات (Firebase أو العرض التجريبي)
   ===================================================================== */
'use strict';
var FB = {apiKey:"AIzaSyD36s5fxlmZG81sKmpcdBJM8OrTXd0_tYo",authDomain:"najm-alusbu-8613.firebaseapp.com",projectId:"najm-alusbu-8613",storageBucket:"najm-alusbu-8613.firebasestorage.app",messagingSenderId:"133814050788",appId:"1:133814050788:web:74fba9d603434670fb31f1"};
var DOMAIN = 'acore.ofuq.team', ADMIN_U = 'admin';
var EMU = /[?&]emu=1/.test(location.search);
if (EMU) FB = Object.assign({}, FB, {projectId:'demo-acore'});
var COL = {rec:'acore_rec', log:'acore_log', users:'acore_users', cfg:'acore_cfg'};

/* ---------- أدوات ---------- */
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(',', '.')); return isFinite(n) ? n : 0; }
function fx(v, d) { if (v == null || !isFinite(v)) return '—'; return (+v).toLocaleString('en-US', {maximumFractionDigits: d == null ? 1 : d, minimumFractionDigits: 0}); }
function pc(v) { return v == null || !isFinite(v) ? '—' : fx(v, 1) + '%'; }
function clone(o) { return JSON.parse(JSON.stringify(o)); }
var MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function mName(m) { if (!m) return '—'; var p = m.split('-'); return MONTHS[+p[1] - 1] + ' ' + p[0]; }
function mShort(m) { if (!m) return ''; return MONTHS[+m.split('-')[1] - 1]; }
/* العام الدراسي: سبتمبر ← يونيو. الفصل الأول سبتمبر–يناير، والثاني فبراير–أغسطس */
function yearOf(m) { var p = m.split('-'), y = +p[0], mo = +p[1]; return mo >= 9 ? y + '/' + (y + 1) : (y - 1) + '/' + y; }
function semOf(m) { var mo = +m.split('-')[1]; return (mo >= 9 || mo === 1) ? 1 : 2; }
function yearMonths(y) { var a = +String(y).split('/')[0], out = []; [9,10,11,12].forEach(function (m) { out.push(a + '-' + (m < 10 ? '0' : '') + m); }); [1,2,3,4,5,6].forEach(function (m) { out.push((a + 1) + '-0' + m); }); return out; }
function curYear() { var d = new Date(); return yearOf(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0')); }
function curMonth() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function dt(ts) { if (!ts) return '—'; var d = new Date(ts); return d.toLocaleDateString('ar-OM-u-nu-latn', {day:'numeric', month:'short', year:'numeric'}) + ' · ' + d.toLocaleTimeString('ar-OM-u-nu-latn', {hour:'numeric', minute:'2-digit'}); }
function today() { return new Date().toLocaleDateString('ar-OM-u-nu-latn', {day:'numeric', month:'long', year:'numeric'}); }
function gName(g) { var n = ['','الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر']; return 'الصف ' + (n[+g] || g); }
function ymd() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function fileOf(P, sub) { return 'asila-' + ({month: 'monthly-' + P.m, sem: 'semester' + P.s + '-' + String(P.y).replace('/', '-'), year: 'annual-' + String(P.y).replace('/', '-')}[P.t]) + (sub ? '-' + sub : ''); }
function gShort(g) { return 'الصف ' + g; }

/* ---------- الإعدادات الافتراضية ---------- */
var LV = [
  {k:'a', n:'أ', r:'90–100', c:'#2FA37A', mid:95},
  {k:'b', n:'ب', r:'80–89', c:'#0E9BA0', mid:84.5},
  {k:'c', n:'ج', r:'65–79', c:'#F3C334', mid:72},
  {k:'d', n:'د', r:'50–64', c:'#F0904A', mid:57},
  {k:'e', n:'هـ', r:'أقل من 50', c:'#E5484D', mid:38}
];
var PALETTE = ['#0E9BA0','#F3C334','#2FA37A','#5B8DEF','#C77DDB','#F0904A','#E5484D','#7FB3C8'];
var PERMS = [
  {k:'view', n:'الاطلاع على البيانات'},
  {k:'add', n:'إضافة السجلات'},
  {k:'edit', n:'تعديل السجلات'},
  {k:'del', n:'حذف السجلات'},
  {k:'report', n:'التقارير والتصدير والطباعة'},
  {k:'log', n:'سجل العمليات'}
];
var ROLES = {
  entry: {n:'مُدخل بيانات', p:{view:1, add:1, edit:1, del:0, report:1, log:0}},
  super: {n:'مشرف بيانات', p:{view:1, add:1, edit:1, del:1, report:1, log:1}},
  viewer: {n:'مطّلع', p:{view:1, add:0, edit:0, del:0, report:1, log:0}},
  custom: {n:'صلاحيات مخصّصة', p:null}
};
function defCfg() {
  return {
    school: 'مدرسة أصيلة (١-١٢)',
    year: curYear(),
    prep: 'أ. مهيرة الغنبوصي',
    principal: 'سالمة الغيلاني',
    subjects: [
      {id:'ar', n:'اللغة العربية', c:'#0E9BA0', tAvg:75, tPass:90},
      {id:'ma', n:'الرياضيات', c:'#F3C334', tAvg:70, tPass:85},
      {id:'sc', n:'العلوم', c:'#2FA37A', tAvg:72, tPass:88},
      {id:'en', n:'اللغة الإنجليزية', c:'#5B8DEF', tAvg:70, tPass:85}
    ],
    grades: [1,2,3,4,5,6,7,8,9,10,11,12],
    sections: 5,
    kinds: ['تقويم مستمر','اختبار قصير','اختبار نهاية الفصل','اختبار تشخيصي','اختبار تحصيلي'],
    teachers: [],
    idle: 30,
    v: 1
  };
}

/* ---------- الحالة ---------- */
var ST = {
  user: null, me: null, cfg: null, recs: {}, users: [], log: [], logLoaded: false,
  demo: false, ready: false, route: '', f: {}, page: 1
};
function cfg() { var c = ST.cfg || defCfg(); if (c.principal === 'سالمة الكيلاني') c.principal = 'سالمة الغيلاني'; return c; }
function can(p) { if (!ST.me) return false; if (ST.me.role === 'admin') return true; return !!(ST.me.perms && ST.me.perms[p]); }
function isAdmin() { return !!(ST.me && ST.me.role === 'admin'); }
function subj(id) { var s = cfg().subjects.filter(function (x) { return x.id === id; })[0]; return s || {id:id, n:id, c:'#7FB3C8', tAvg:70, tPass:85}; }
function recList() { return Object.keys(ST.recs).map(function (k) { return ST.recs[k]; }); }

/* ---------- المؤشرات ---------- */
function agg(list) {
  var o = {cnt:list.length, n:0, nt:0, sum:0, d:{a:0,b:0,c:0,d:0,e:0}, dt:0};
  list.forEach(function (r) {
    var nt = num(r.nt); o.n += num(r.n); o.nt += nt; o.sum += num(r.avg) * nt;
    LV.forEach(function (l) { var v = num(r.d && r.d[l.k]); o.d[l.k] += v; o.dt += v; });
  });
  o.avg = o.nt ? o.sum / o.nt : null;
  o.pass = o.dt ? (o.dt - o.d.e) / o.dt * 100 : null;
  o.exc = o.dt ? (o.d.a + o.d.b) / o.dt * 100 : null;
  o.weak = o.dt ? o.d.e / o.dt * 100 : null;
  o.att = o.n ? o.nt / o.n * 100 : null;
  return o;
}
function recPass(r) { var t = 0; LV.forEach(function (l) { t += num(r.d && r.d[l.k]); }); return t ? (t - num(r.d && r.d.e)) / t * 100 : null; }
/* حالة المؤشر مقابل المستهدف: ok محقق، near قريب (حتى 5 نقاط)، low دون المستهدف */
function stat(v, t) { if (v == null) return 'none'; if (v >= t) return 'ok'; if (v >= t - 5) return 'near'; return 'low'; }
var STN = {ok:'محقق', near:'قريب من المستهدف', low:'دون المستهدف', none:'لا بيانات'};
function groupBy(list, fn) { var g = {}; list.forEach(function (r) { var k = fn(r); (g[k] = g[k] || []).push(r); }); return g; }
function overallT() { var s = cfg().subjects, a = 0, p = 0; s.forEach(function (x) { a += num(x.tAvg); p += num(x.tPass); }); return {avg: s.length ? a / s.length : 70, pass: s.length ? p / s.length : 85}; }

/* الفترة: {t:'year'|'sem'|'month', y, s, m} */
function inPeriod(r, P) {
  if (!P) return true;
  if (P.y && r.y !== P.y) return false;
  if (P.t === 'sem' && +r.sem !== +P.s) return false;
  if (P.t === 'month' && r.m !== P.m) return false;
  return true;
}
function periodName(P) {
  if (P.t === 'month') return 'شهر ' + mName(P.m);
  if (P.t === 'sem') return 'الفصل الدراسي ' + (+P.s === 1 ? 'الأول' : 'الثاني') + ' ' + P.y;
  return 'العام الدراسي ' + P.y;
}
function yearsAvail() { var y = {}; y[cfg().year] = 1; recList().forEach(function (r) { if (r.y) y[r.y] = 1; }); return Object.keys(y).sort().reverse(); }
function monthsWithData(y) { var m = {}; recList().forEach(function (r) { if (r.y === y) m[r.m] = 1; }); return yearMonths(y).filter(function (x) { return m[x]; }); }

/* قراءة تحليلية آلية */
function insights(list) {
  var out = [], C = cfg();
  if (!list.length) return out;
  var bs = C.subjects.map(function (s) { var a = agg(list.filter(function (r) { return r.sub === s.id; })); a.s = s; return a; }).filter(function (a) { return a.cnt; });
  if (bs.length > 1) {
    var hi = bs.slice().sort(function (a, b) { return b.avg - a.avg; });
    out.push({t:'ok', x:'أعلى متوسط تحصيل في مادة ' + hi[0].s.n + ' (' + fx(hi[0].avg) + '%)، وأدناه في مادة ' + hi[hi.length - 1].s.n + ' (' + fx(hi[hi.length - 1].avg) + '%).'});
  }
  bs.forEach(function (a) {
    var s1 = stat(a.avg, a.s.tAvg), s2 = stat(a.pass, a.s.tPass);
    if (s1 === 'low' || s2 === 'low') out.push({t:'low', x:'مادة ' + a.s.n + ' دون المستهدف: المتوسط ' + fx(a.avg) + '% (المستهدف ' + a.s.tAvg + '%)، ونسبة النجاح ' + fx(a.pass) + '% (المستهدف ' + a.s.tPass + '%).'});
    else if (s1 === 'ok' && s2 === 'ok') out.push({t:'ok', x:'مادة ' + a.s.n + ' حققت المستهدف في المتوسط ونسبة النجاح.'});
    if (a.weak >= 15) out.push({t:'low', x:'نسبة الطلبة في المستوى (هـ) في مادة ' + a.s.n + ' مرتفعة (' + fx(a.weak) + '%)، ويُقترح تفعيل خطة علاجية.'});
  });
  var bg = groupBy(list, function (r) { return r.g; }), gs = Object.keys(bg).map(function (g) { var a = agg(bg[g]); a.g = g; return a; });
  if (gs.length > 1) {
    gs.sort(function (a, b) { return b.avg - a.avg; });
    out.push({t:'info', x:'أفضل الصفوف أداءً ' + gName(gs[0].g) + ' (' + fx(gs[0].avg) + '%)، وأكثرها حاجة للدعم ' + gName(gs[gs.length - 1].g) + ' (' + fx(gs[gs.length - 1].avg) + '%).'});
  }
  var ms = groupBy(list, function (r) { return r.m; }), mk = Object.keys(ms).sort();
  if (mk.length > 1) {
    var a0 = agg(ms[mk[0]]).avg, a1 = agg(ms[mk[mk.length - 1]]).avg, df = a1 - a0;
    out.push({t: df >= 0 ? 'ok' : 'low', x:'تغيّر المتوسط العام من ' + mName(mk[0]) + ' إلى ' + mName(mk[mk.length - 1]) + ' بمقدار ' + (df >= 0 ? '+' : '') + fx(df) + ' نقطة.'});
  }
  return out;
}
/* الشعب التي تحتاج تدخلًا */
function needy(list, n) {
  var g = groupBy(list, function (r) { return r.g + '|' + r.sec + '|' + r.sub; });
  return Object.keys(g).map(function (k) { var a = agg(g[k]), p = k.split('|'); a.g = p[0]; a.sec = p[1]; a.s = subj(p[2]); a.t = g[k][0].t; a.gap = a.s.tAvg - a.avg; return a; })
    .filter(function (a) { return a.avg != null && (a.avg < a.s.tAvg - 5 || a.weak >= 20); })
    .sort(function (a, b) { return b.gap - a.gap; }).slice(0, n || 10);
}

/* ---------- واجهة: رسائل ونوافذ ---------- */
function toast(t, bad) { var el = $('#toast'); el.textContent = t; el.className = 'toast on' + (bad ? ' bad' : ''); clearTimeout(toast._t); toast._t = setTimeout(function () { el.className = 'toast'; }, 3200); }
function modal(html, wide) {
  var m = $('#modal'); $('#dlg').className = 'dlg-box' + (wide ? ' wide' : '');
  $('#dlg').innerHTML = '<button class="x" type="button" data-act="close" aria-label="إغلاق">' + I('close') + '</button>' + html;
  m.classList.add('open', 'dlg'); document.body.classList.add('noscroll');
  setTimeout(function () { var f = $('#dlg input:not([type=hidden]):not([readonly]), #dlg select, #dlg textarea'); if (f && innerWidth > 700) f.focus(); }, 60);
}
function closeModal() { var m = $('#modal'); m.classList.remove('open', 'dlg'); document.body.classList.remove('noscroll'); $('#dlg').innerHTML = ''; if (ST.pend) { ST.pend = 0; render(); } }
function confirmDlg(title, text, okLbl, fn, danger) {
  modal('<h3>' + title + '</h3><p>' + text + '</p><div class="row-btns"><button class="' + (danger ? 'btn-danger' : 'btn-gold') + '" id="okB">' + okLbl + '</button><button class="btn-line" data-act="close">إلغاء</button></div>');
  $('#okB').onclick = function () { closeModal(); fn(); };
}

/* ---------- طبقة البيانات ---------- */
var app = null, auth = null, db = null, unsubs = [];
function fbInit() {
  if (app || !window.firebase) return;
  app = firebase.initializeApp(FB); auth = firebase.auth(); db = firebase.firestore();
  if (EMU) { auth.useEmulator('http://127.0.0.1:9099'); db.useEmulator('127.0.0.1', 8080); }
  else { try { db.enablePersistence({synchronizeTabs: true}).catch(function () {}); } catch (e) {} }
}
function emailOf(u) { return String(u).trim().toLowerCase() + '@' + DOMAIN; }
function TS() { return firebase.firestore.FieldValue.serverTimestamp(); }
function logEntry(act, x) {
  return Object.assign({id: uid(), ts: Date.now(), uid: ST.user ? ST.user.uid : 'demo', u: ST.me ? ST.me.u : '', name: ST.me ? ST.me.name : '', act: act}, x || {});
}
function recSum(r) { return gShort(r.g) + '/' + r.sec + ' · ' + subj(r.sub).n + ' · ' + mName(r.m) + (r.kind ? ' · ' + r.kind : ''); }
var FLD = {m:'الشهر', g:'الصف', sec:'الشعبة', sub:'المادة', t:'المعلم', kind:'نوع التقويم', n:'المقيدون', nt:'المختبرون', avg:'المتوسط', note:'ملاحظات', act:'الإجراء العلاجي'};
function changes(o, n) {
  var ch = [];
  Object.keys(FLD).forEach(function (k) { var a = o[k] == null ? '' : String(o[k]), b = n[k] == null ? '' : String(n[k]); if (a !== b) ch.push({f: FLD[k], o: k === 'sub' ? subj(a).n : a, n: k === 'sub' ? subj(b).n : b}); });
  LV.forEach(function (l) { var a = String(num(o.d && o.d[l.k])), b = String(num(n.d && n.d[l.k])); if (a !== b) ch.push({f: 'المستوى ' + l.n, o: a, n: b}); });
  return ch;
}
var D = {
  /* حفظ سجل (إضافة أو تعديل) مع قيد في سجل العمليات بنفس الدفعة */
  put: function (r, old) {
    var L = old ? logEntry('edit', {rid: r.id, sum: recSum(r), ch: changes(old, r)}) : logEntry('add', {rid: r.id, sum: recSum(r)});
    if (old && !L.ch.length) return Promise.resolve();
    if (ST.demo) { ST.recs[r.id] = r; ST.log.unshift(L); render(); return Promise.resolve(); }
    var b = db.batch(); b.set(db.collection(COL.rec).doc(r.id), r); L.at = TS(); b.set(db.collection(COL.log).doc(L.id), L);
    return D._commit(b);
  },
  del: function (r) {
    var L = logEntry('del', {rid: r.id, sum: recSum(r), before: r});
    if (ST.demo) { delete ST.recs[r.id]; ST.log.unshift(L); render(); return Promise.resolve(); }
    var b = db.batch(); b.delete(db.collection(COL.rec).doc(r.id)); L.at = TS(); b.set(db.collection(COL.log).doc(L.id), L);
    return D._commit(b);
  },
  many: function (list, act, sum) {
    var L = logEntry(act || 'import', {sum: sum || ('إضافة ' + list.length + ' سجل')});
    if (ST.demo) { list.forEach(function (r) { ST.recs[r.id] = r; }); ST.log.unshift(L); render(); return Promise.resolve(); }
    var ps = [], i = 0;
    while (i < list.length) { var b = db.batch(); list.slice(i, i + 400).forEach(function (r) { b.set(db.collection(COL.rec).doc(r.id), r); }); ps.push(b.commit()); i += 400; }
    L.at = TS(); ps.push(db.collection(COL.log).doc(L.id).set(L));
    return Promise.all(ps).catch(D._err);
  },
  log: function (act, x) {
    var L = logEntry(act, x);
    if (ST.demo) { ST.log.unshift(L); return Promise.resolve(); }
    if (!db || !ST.user) return Promise.resolve();
    L.at = TS(); return db.collection(COL.log).doc(L.id).set(L).catch(function () {});
  },
  cfg: function (c, sum) {
    c.v = (c.v || 0) + 1; c.uAt = Date.now(); c.uBy = ST.me ? ST.me.name : '';
    var L = logEntry('cfg', {sum: sum || 'تحديث إعدادات المنصة'});
    if (ST.demo) { ST.cfg = c; ST.log.unshift(L); render(); return Promise.resolve(); }
    var b = db.batch(); b.set(db.collection(COL.cfg).doc('main'), c); L.at = TS(); b.set(db.collection(COL.log).doc(L.id), L);
    return D._commit(b);
  },
  user: function (u, act, sum) {
    var L = logEntry(act, {sum: sum});
    if (ST.demo) { var i = ST.users.findIndex(function (x) { return x.uid === u.uid; }); if (i >= 0) ST.users[i] = u; else ST.users.push(u); ST.log.unshift(L); render(); return Promise.resolve(); }
    var b = db.batch(); b.set(db.collection(COL.users).doc(u.uid), u); L.at = TS(); b.set(db.collection(COL.log).doc(L.id), L);
    return D._commit(b).then(loadUsers);
  },
  userDel: function (u) {
    var L = logEntry('user-del', {sum: 'حذف المستخدم ' + u.name + ' (' + u.u + ')'});
    if (ST.demo) { ST.users = ST.users.filter(function (x) { return x.uid !== u.uid; }); ST.log.unshift(L); render(); return Promise.resolve(); }
    var b = db.batch(); b.delete(db.collection(COL.users).doc(u.uid)); L.at = TS(); b.set(db.collection(COL.log).doc(L.id), L);
    return D._commit(b).then(loadUsers);
  },
  _commit: function (b) { var p = b.commit(); p.catch(D._err); if (!navigator.onLine) toast('حُفظ على الجهاز، ويُرفع تلقائيًا عند عودة الاتصال'); return navigator.onLine ? p : Promise.resolve(); },
  _err: function (e) { console.warn(e); toast(e && e.code === 'permission-denied' ? 'لا تملك صلاحية تنفيذ هذه العملية' : 'تعذّر الحفظ: ' + (e && e.message || e), true); throw e; }
};

/* الاشتراك في البيانات الحية */
function subscribe() {
  unsubs.forEach(function (f) { f(); }); unsubs = [];
  unsubs.push(db.collection(COL.cfg).doc('main').onSnapshot(function (d) { if (d.exists) { ST.cfg = d.data(); softRender(); } }, function () {}));
  if (can('view')) unsubs.push(db.collection(COL.rec).onSnapshot(function (s) {
    s.docChanges().forEach(function (c) { if (c.type === 'removed') delete ST.recs[c.doc.id]; else ST.recs[c.doc.id] = c.doc.data(); });
    ST.synced = !s.metadata.fromCache; ST.pendingW = s.metadata.hasPendingWrites; syncDot(); softRender();
  }, function (e) { console.warn(e); toast('تعذّرت قراءة البيانات: تأكد من الصلاحيات', true); }));
  if (isAdmin()) loadUsers();
}
function loadUsers() {
  if (ST.demo || !isAdmin()) return Promise.resolve();
  return db.collection(COL.users).get().then(function (s) { ST.users = s.docs.map(function (d) { return d.data(); }); softRender(); }).catch(function () {});
}
function loadLog() {
  if (ST.demo) { ST.logLoaded = true; return Promise.resolve(); }
  return db.collection(COL.log).orderBy('ts', 'desc').limit(2000).get().then(function (s) { ST.log = s.docs.map(function (d) { return d.data(); }); ST.logLoaded = true; softRender(); })
    .catch(function (e) { console.warn(e); ST.logLoaded = true; toast('تعذّرت قراءة سجل العمليات', true); });
}
function syncDot() { var b = $('#syncB'); if (!b) return; var s = ST.demo ? 'demo' : !navigator.onLine ? 'off' : ST.pendingW ? 'up' : 'ok'; b.setAttribute('data-st', s);
  b.title = {demo:'عرض تجريبي', off:'بلا اتصال: التعديلات محفوظة على الجهاز وتُرفع عند عودة الاتصال', up:'جارٍ رفع التعديلات…', ok:'البيانات محفوظة في قاعدة البيانات'}[s]; }
addEventListener('online', syncDot); addEventListener('offline', syncDot);
function softRender() { if ($('#modal.open')) { ST.pend = 1; return; } var a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && $('#main').contains(a)) { clearTimeout(softRender._t); softRender._t = setTimeout(softRender, 1500); return; } clearTimeout(softRender._r); softRender._r = setTimeout(render, 60); }
