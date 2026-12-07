/* =====================================================================
   الواجهة: الرأس والتذييل، الدخول، الموجّه، لوحة المؤشرات، السجلات، التحليل
   ===================================================================== */
'use strict';
var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
var NAV = [
  {r:'', n:'لوحة المؤشرات', i:'home', p:'view'},
  {r:'records', n:'السجلات', i:'table', p:'view'},
  {r:'analysis', n:'التحليل', i:'chart', p:'view'},
  {r:'reports', n:'التقارير', i:'report', p:'report'},
  {r:'log', n:'سجل العمليات', i:'log', p:'log'},
  {r:'users', n:'المستخدمون', i:'users', p:'admin'},
  {r:'settings', n:'الإعدادات', i:'cog', p:'admin'}
];
function navOk(n) { return n.p === 'admin' ? isAdmin() : can(n.p); }
function prefs() { try { return JSON.parse(localStorage.getItem('acore:prefs') || '{}'); } catch (e) { return {}; } }
function setPref(k, v) { var p = prefs(); p[k] = v; try { localStorage.setItem('acore:prefs', JSON.stringify(p)); } catch (e) {} }
(function () { var p = prefs(); document.documentElement.setAttribute('data-mode', p.mode || 'dark'); if (p.size) document.documentElement.setAttribute('data-size', p.size); })();

/* ---------- الهيكل ---------- */
function shell() {
  var C = cfg(); document.body.className = '';
  document.body.innerHTML =
    '<canvas class="net" id="net" aria-hidden="true"></canvas>' +
    (ST.demo ? '<div class="demobar">عرض تجريبي ببيانات وهمية، لا يُحفظ شيء منه في قاعدة البيانات <button data-act="undemo">الخروج من العرض التجريبي</button></div>' : '') +
    '<header class="hd" id="hd"><div class="wrap hd-in">' +
      '<a class="logo" href="#/">' + emblem() + '<span><b>منصة أصيلة</b><small>لحفظ وتحليل المواد الأساسية</small></span></a>' +
      '<nav class="nav" id="nav" aria-label="القائمة الرئيسية">' + NAV.filter(navOk).map(function (n) { return '<a class="nav-i" data-r="' + n.r + '" href="#/' + n.r + '">' + n.n + '</a>'; }).join('') + '</nav>' +
      '<div class="hd-tools">' +
        '<button class="ic-btn sync" id="syncB" type="button" data-act="syncinfo" aria-label="حالة الحفظ">' + I('cloud') + '<span class="sdot"></span></button>' +
        '<button class="ic-btn" type="button" data-act="mode" aria-label="الوضع الليلي/النهاري">' + I(document.documentElement.getAttribute('data-mode') === 'light' ? 'moon' : 'sun') + '</button>' +
        '<button class="ic-btn hide-s" type="button" data-act="size" aria-label="حجم الخط">' + I('access') + '</button>' +
        '<button class="ic-btn hide-s" type="button" data-act="install" aria-label="تثبيت التطبيق" title="ثبّت المنصة على جهازك">' + I('install') + '</button>' +
        '<div class="me-wrap"><button class="btn-gold me" type="button" data-act="mepop" aria-expanded="false">' + I('user') + '<span class="lbl">' + esc(ST.me ? ST.me.name : '') + '</span></button>' +
          '<div class="pop" id="mePop"><div class="pop-h"><b>' + esc(ST.me ? ST.me.name : '') + '</b><small>' + esc(ST.me ? (ST.me.u + ' · ' + roleName(ST.me)) : '') + '</small></div>' +
          '<button class="pop-i" data-act="install">' + I('install') + 'تثبيت المنصة على الجهاز</button>' +
          (ST.demo ? '' : '<button class="pop-i" data-act="pw">' + I('key') + 'تغيير كلمة المرور</button>') +
          '<button class="pop-i" data-act="logout">' + I('out') + 'تسجيل الخروج</button></div></div>' +
        '<button class="ic-btn burger" type="button" data-act="drawer" aria-label="القائمة">' + I('menu') + '</button>' +
      '</div></div></header>' +
    '<div class="drawer" id="drawer"><div class="drawer-in">' + NAV.filter(navOk).map(function (n) { return '<a data-r="' + n.r + '" href="#/' + n.r + '">' + I(n.i) + n.n + '</a>'; }).join('') +
      '<button data-act="install">' + I('install') + 'تثبيت المنصة على الجهاز</button><button data-act="logout">' + I('out') + 'تسجيل الخروج</button></div></div>' +
    '<main id="main" tabindex="-1"></main>' +
    '<footer class="ft"><div class="wrap ft-in">' +
      '<div class="ft-mark">' + emblem('currentColor') + '<span><b>منصة أصيلة لحفظ وتحليل المواد الأساسية</b><br>' + esc(C.school) + '</span></div>' +
      '<span class="pill">' + I('edit') + 'إعداد: ' + esc(C.prep) + '</span>' +
      '<span class="pill">' + I('star') + 'مديرة المدرسة: ' + esc(C.principal) + '</span>' +
      '<span class="ft-copy">© ' + new Date().getFullYear() + ' جميع الحقوق محفوظة</span>' +
    '</div></footer>' +
    '<div class="modal" id="modal"><div class="dlg-box" id="dlg" role="dialog" aria-modal="true"></div></div>' +
    '<div class="toast" id="toast" role="status"></div>' +
    '<div id="printArea"></div>';
  net($('#net'));
  syncDot();
}
function roleName(u) { if (!u) return ''; if (u.role === 'admin') return 'مدير النظام'; return (ROLES[u.role] || ROLES.custom).n; }

/* ---------- الدخول ---------- */
var fails = +(sessionStorage.getItem('acore:fails') || 0), lockUntil = +(sessionStorage.getItem('acore:lock') || 0);
function loginView(msg) {
  var C = cfg(); document.body.className = 'lg';
  document.body.innerHTML = '<canvas class="net" id="net" aria-hidden="true"></canvas>' +
    '<div class="login"><div class="login-side">' + emblem() +
      '<h1>منصة أصيلة<br><span>لحفظ وتحليل المواد الأساسية</span></h1>' +
      '<p>نظام رقمي متكامل لإدارة بيانات المواد الأساسية وحفظها وتحليلها ومتابعة مؤشراتها، بقاعدة بيانات دائمة وآمنة وصلاحيات لكل مستخدم.</p>' +
      '<ul class="feat">' +
        '<li>' + I('db') + 'قاعدة بيانات دائمة ومحمية</li><li>' + I('chart') + 'مؤشرات وتحليل فوري</li>' +
        '<li>' + I('report') + 'تقارير شهرية وسنوية للطباعة والتصدير</li><li>' + I('log') + 'سجل كامل للعمليات والتعديلات</li></ul>' +
      '<div class="credits"><span class="pill">' + I('edit') + 'إعداد: ' + esc(C.prep) + '</span><span class="pill">' + I('star') + 'مديرة المدرسة: ' + esc(C.principal) + '</span></div>' +
    '</div>' +
    '<form class="login-card panel" id="loginF" autocomplete="on">' +
      '<div class="lc-h">' + I('shield') + '<div><h2>تسجيل الدخول</h2><p>' + esc(C.school) + '</p></div></div>' +
      (msg ? '<div class="note bad">' + esc(msg) + '</div>' : '') +
      '<label>اسم المستخدم<input name="u" required autocomplete="username" dir="ltr" autocapitalize="none" spellcheck="false" placeholder="username"></label>' +
      '<label>كلمة المرور<span class="pw"><input name="p" type="password" required autocomplete="current-password" dir="ltr"><button type="button" data-act="eye" aria-label="إظهار كلمة المرور">' + I('eye') + '</button></span></label>' +
      '<button class="btn-gold big" id="loginB">' + I('lock') + 'دخول</button>' +
      '<p class="hint" id="lhint">' + I('info') + 'الدخول للمستخدمين المصرّح لهم فقط. يُنشئ مدير النظام الحسابات ويحدد صلاحياتها.</p>' +
      '<button type="button" class="link" data-act="demo">' + I('play') + 'جولة في عرض تجريبي ببيانات وهمية</button>' +
    '</form></div>' +
    '<div class="modal" id="modal"><div class="dlg-box" id="dlg"></div></div><div class="toast" id="toast"></div>';
  net($('#net'));
  $('#loginF').onsubmit = function (e) { e.preventDefault(); doLogin(this.u.value, this.p.value); };
  lockTick();
}
function lockTick() {
  var b = $('#loginB'); if (!b) return; var left = Math.ceil((lockUntil - Date.now()) / 1000);
  if (left > 0) { b.disabled = true; b.innerHTML = I('lock') + 'انتظر ' + left + ' ث'; setTimeout(lockTick, 1000); }
  else { b.disabled = false; b.innerHTML = I('lock') + 'دخول'; }
}
function doLogin(u, p) {
  u = String(u || '').trim().toLowerCase();
  if (!/^[a-z0-9._-]{2,30}$/.test(u)) { toast('اسم المستخدم بالأحرف الإنجليزية والأرقام فقط', true); return; }
  if (Date.now() < lockUntil) return;
  fbInit(); var b = $('#loginB'); b.disabled = true; b.innerHTML = '<span class="spin"></span>جارٍ التحقق…';
  auth.signInWithEmailAndPassword(emailOf(u), p).then(function () {
    fails = 0; sessionStorage.removeItem('acore:fails');
  }).catch(function (e) {
    fails++; sessionStorage.setItem('acore:fails', fails);
    /* المحاولات الفاشلة تتباعد: 3 ثم 6 ثم 12 ثانية… */
    if (fails >= 3) { lockUntil = Date.now() + Math.min(300, 3 * Math.pow(2, fails - 3)) * 1000; sessionStorage.setItem('acore:lock', lockUntil); }
    var c = e && e.code || '';
    var m = /network/.test(c) ? 'لا يوجد اتصال بالإنترنت' : /too-many/.test(c) ? 'محاولات كثيرة، حاول بعد قليل' : 'اسم المستخدم أو كلمة المرور غير صحيحة';
    toast(m, true); lockTick();
  });
}

/* بعد الدخول: قراءة حساب المستخدم وصلاحياته */
function onUser(u) {
  if (!u) { ST.user = null; ST.me = null; ST.recs = {}; ST.ready = false; unsubs.forEach(function (f) { f(); }); unsubs = []; if (!ST.demo) loginView(onUser._msg); onUser._msg = ''; return; }
  ST.user = u; var name = (u.email || '').split('@')[0];
  var adm = name === ADMIN_U && (u.email || '').split('@')[1] === DOMAIN;
  document.body.className = 'lg'; document.body.innerHTML = '<div class="boot">' + emblem() + '<span class="spin"></span><p>جارٍ تحميل المنصة…</p></div>';
  db.collection(COL.users).doc(u.uid).get().then(function (d) {
    var me = d.exists ? d.data() : null;
    if (adm) {
      if (!me || me.role !== 'admin') { me = {uid: u.uid, u: ADMIN_U, name: (me && me.name) || 'مدير النظام', role: 'admin', perms: {view:1, add:1, edit:1, del:1, report:1, log:1}, active: true, cAt: Date.now()}; db.collection(COL.users).doc(u.uid).set(me).catch(function () {}); }
      return bootCfg().then(function () { return me; });
    }
    if (!me || me.active !== true) { onUser._msg = me ? 'هذا الحساب موقوف. تواصل مع مدير النظام.' : 'هذا الحساب غير مسجّل في المنصة. تواصل مع مدير النظام.'; auth.signOut(); return null; }
    return db.collection(COL.cfg).doc('main').get().then(function (c) { if (c.exists) ST.cfg = c.data(); return me; }).catch(function () { return me; });
  }).then(function (me) {
    if (!me) return;
    ST.me = me; ST.ready = true;
    if (sessionStorage.getItem('acore:in') !== u.uid) { sessionStorage.setItem('acore:in', u.uid); D.log('login', {sum: 'تسجيل دخول'}); }
    shell(); subscribe(); render(); idleWatch();
  }).catch(function (e) {
    console.warn(e);
    document.body.innerHTML = '<div class="boot">' + emblem() + '<p>تعذّر فتح المنصة: ' + esc(e.code === 'permission-denied' ? 'قواعد الحماية في قاعدة البيانات لم تُفعَّل بعد' : (e.message || e)) + '</p><button class="btn-gold" onclick="auth.signOut()">العودة</button></div>';
  });
}
/* أول دخول لمدير النظام: تُنشأ الإعدادات إن أكدت قاعدة البيانات غيابها فقط */
function bootCfg() {
  var ref = db.collection(COL.cfg).doc('main');
  return ref.get({source: 'server'}).then(function (d) {
    if (d.exists) { ST.cfg = d.data(); return; }
    var c = defCfg(); ST.cfg = c; return ref.set(c);
  }).catch(function () { return ref.get().then(function (d) { if (d.exists) ST.cfg = d.data(); }).catch(function () {}); });
}
function logout() {
  if (ST.demo) { ST.demo = false; ST.recs = {}; ST.log = []; ST.users = []; ST.me = null; ST.cfg = null; location.hash = '#/'; loginView(); return; }
  D.log('logout', {sum: 'تسجيل خروج'}).then(function () { sessionStorage.removeItem('acore:in'); auth.signOut(); });
}
/* الخروج التلقائي بعد مدة خمول (حماية الأجهزة المشتركة) */
function idleWatch() {
  var last = Date.now();
  ['click', 'keydown', 'touchstart', 'scroll'].forEach(function (e) { addEventListener(e, function () { last = Date.now(); }, {passive: true}); });
  clearInterval(idleWatch._t);
  idleWatch._t = setInterval(function () {
    var m = num(cfg().idle) || 0; if (!m || ST.demo || !ST.user) return;
    if (Date.now() - last > m * 60000) { onUser._msg = 'خرجت تلقائيًا بعد ' + m + ' دقيقة دون نشاط، حفاظًا على البيانات.'; D.log('logout', {sum: 'خروج تلقائي بعد الخمول'}).then(function () { sessionStorage.removeItem('acore:in'); auth.signOut(); }); }
  }, 30000);
}

/* ---------- الموجّه ---------- */
function route() { var h = location.hash.replace(/^#\/?/, '').split('?')[0]; return h; }
function render() {
  if (!ST.ready || !$('#main')) return;
  var r = route(), n = NAV.filter(function (x) { return x.r === r; })[0] || NAV[0];
  if (!navOk(n)) n = NAV.filter(navOk)[0] || NAV[0];
  if (ST.route !== n.r) { ST.page = 1; }
  ST.route = n.r; document.body.setAttribute('data-page', n.r || 'home');
  $$('.nav-i,#drawer a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-r') === n.r); });
  var y = scrollY, same = $('#main').getAttribute('data-r') === n.r;
  if (!same) ST.rt = Date.now();
  $('#main').innerHTML = (PAGES[n.r] || PAGES[''])();
  $('#main').setAttribute('data-r', n.r);
  $$('.banner canvas').forEach(function (c) { net(c, true); });
  if (AFTER[n.r]) AFTER[n.r]();
  if (window.Life) Life.after(n.r, !same || Date.now() - (ST.rt || 0) < 2500);
  if (same) scrollTo(0, y);
}
addEventListener('hashchange', function () { closeAll(); render(); scrollTo(0, 0); });

function banner(title, sub, crumb) {
  return '<section class="banner"><canvas aria-hidden="true"></canvas><div class="wrap"><nav class="crumbs"><a href="#/">الرئيسية</a>' + (crumb ? '<span class="sep">›</span><span>' + crumb + '</span>' : '') + '</nav><h1>' + title + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div></section>';
}
/* منتقي الفترة المشترك */
function periodSel(key) {
  var P = ST.f[key] = ST.f[key] || {t: 'year', y: cfg().year, s: semOf(curMonth()), m: curMonth()};
  if (yearsAvail().indexOf(P.y) < 0) P.y = cfg().year;
  var ms = yearMonths(P.y); if (ms.indexOf(P.m) < 0) P.m = (monthsWithData(P.y).slice(-1)[0]) || ms[0];
  return '<div class="period" data-pk="' + key + '">' +
    '<div class="seg">' + [['year','العام'],['sem','الفصل'],['month','الشهر']].map(function (x) { return '<button type="button" data-pt="' + x[0] + '" class="' + (P.t === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
    '<select data-pf="y" aria-label="العام الدراسي">' + yearsAvail().map(function (y) { return '<option' + (y === P.y ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select>' +
    (P.t === 'sem' ? '<select data-pf="s" aria-label="الفصل"><option value="1"' + (+P.s === 1 ? ' selected' : '') + '>الفصل الأول</option><option value="2"' + (+P.s === 2 ? ' selected' : '') + '>الفصل الثاني</option></select>' : '') +
    (P.t === 'month' ? '<select data-pf="m" aria-label="الشهر">' + ms.map(function (m) { return '<option value="' + m + '"' + (m === P.m ? ' selected' : '') + '>' + mName(m) + (monthsWithData(P.y).indexOf(m) >= 0 ? ' ●' : '') + '</option>'; }).join('') + '</select>' : '') +
  '</div>';
}
function inP(list, P) { return list.filter(function (r) { return inPeriod(r, P); }); }

var PAGES = {}, AFTER = {};

/* ---------- لوحة المؤشرات ---------- */
PAGES[''] = function () {
  var C = cfg(), all = recList(), P = (periodSel('dash'), ST.f.dash), L = inP(all, P), A = agg(L), T = overallT();
  var h = window.heroLive ? heroLive(C, P, L) : banner('لوحة المؤشرات', esc(C.school) + ' · ' + periodName(P));
  h += '<div class="inner-page"><div class="wrap">';
  h += '<div class="toolbar">' + periodSel('dash') + '<span class="count">آخر تحديث: ' + today() + '</span>' + (can('add') ? '<button class="btn-gold" data-act="add">' + I('plus') + 'إضافة سجل</button>' : '') + '</div>';
  if (!all.length) {
    h += '<div class="welcome panel"><div>' + emblem() + '</div><div><h2>مرحبًا بك في منصة أصيلة</h2><p>قاعدة البيانات فارغة. ابدأ بإضافة نتائج المواد الأساسية لكل صف وشعبة ومادة وشهر، أو استورد ملف Excel بالقالب الجاهز، فتظهر المؤشرات والتحليل والتقارير هنا مباشرة.</p><div class="row-btns">' +
      (can('add') ? '<button class="btn-gold" data-act="add">' + I('plus') + 'أضف أول سجل</button><button class="btn-line" data-act="import">' + I('upload') + 'استيراد من Excel</button>' : '') +
      (isAdmin() ? '<a class="btn-line" href="#/settings">' + I('cog') + 'ضبط المواد والمستهدفات</a>' : '') + '</div></div></div>';
    return h + '</div></div>';
  }
  h += '<div class="kpis">' +
    kpi('السجلات', fx(L.length, 0), 'table', 'سجل في الفترة') +
    kpi('الطلبة المختبرون', fx(A.nt, 0), 'users', 'نسبة الحضور ' + pc(A.att)) +
    kpi('متوسط التحصيل', pc(A.avg), 'target', 'المستهدف ' + fx(T.avg) + '%', stat(A.avg, T.avg)) +
    kpi('نسبة النجاح', pc(A.pass), 'check', 'المستهدف ' + fx(T.pass) + '%', stat(A.pass, T.pass)) +
    kpi('نسبة التفوق (أ+ب)', pc(A.exc), 'star', 'من المختبرين') +
    kpi('تحتاج دعمًا (هـ)', pc(A.weak), 'alert', fx(A.d.e, 0) + ' طالبًا', A.weak == null ? 'none' : A.weak >= 15 ? 'low' : A.weak >= 8 ? 'near' : 'ok') +
  '</div>';
  /* بطاقات المواد */
  var ms = monthsWithData(P.y);
  h += '<h2 class="h-sec">' + I('book') + 'مؤشرات المواد الأساسية</h2><div class="subjects">' + C.subjects.map(function (s) {
    var a = agg(L.filter(function (r) { return r.sub === s.id; })), st = a.cnt ? (stat(a.avg, s.tAvg) === 'low' || stat(a.pass, s.tPass) === 'low' ? 'low' : (stat(a.avg, s.tAvg) === 'ok' && stat(a.pass, s.tPass) === 'ok') ? 'ok' : 'near') : 'none';
    var sp = spark(ms.map(function (m) { var x = agg(all.filter(function (r) { return r.sub === s.id && r.m === m; })); return x.avg; }), s.c);
    return '<a class="subj panel" href="#/analysis" data-sub="' + s.id + '" style="--sc:' + s.c + '"><div class="sj-top"><b>' + esc(s.n) + '</b><span class="chip st-' + st + '">' + STN[st] + '</span></div>' +
      '<div class="sj-body">' + ring(a.avg, s.c, 96, 'المتوسط') + '<ul>' +
        '<li><span>النجاح</span><b>' + pc(a.pass) + '</b><small>/ ' + s.tPass + '%</small></li>' +
        '<li><span>التفوق</span><b>' + pc(a.exc) + '</b></li>' +
        '<li><span>المستوى هـ</span><b>' + pc(a.weak) + '</b></li>' +
        '<li><span>المختبرون</span><b>' + fx(a.nt, 0) + '</b></li></ul></div>' +
      '<div class="sj-ft">' + (sp || '<small>يظهر خط التطور بعد شهرين من البيانات</small>') + '<small>المستهدف ' + s.tAvg + '%</small></div></a>';
  }).join('') + '</div>';
  /* التطور الشهري والصفوف */
  var yl = all.filter(function (r) { return r.y === P.y; });
  h += '<div class="grid2">';
  h += '<section class="box"><h3 class="h-sec">' + I('chart') + 'تطور متوسط التحصيل شهريًا · ' + P.y + '</h3>' + (ms.length ? lineChart(ms.map(mShort), C.subjects.map(function (s) { return {n: s.n, c: s.c, v: ms.map(function (m) { return agg(yl.filter(function (r) { return r.sub === s.id && r.m === m; })).avg; })}; }), {min: 40, max: 100, leg: 1}) : '<p class="empty">لا بيانات</p>') + '</section>';
  var gs = C.grades.filter(function (g) { return L.some(function (r) { return +r.g === +g; }); });
  h += '<section class="box"><h3 class="h-sec">' + I('target') + 'متوسط التحصيل حسب الصف والمادة</h3>' + heatTable(L, gs) + '</section>';
  h += '</div>';
  /* التنبيهات والقراءة */
  var nd = needy(L, 8), ins = insights(L);
  h += '<div class="grid2">';
  h += '<section class="box"><h3 class="h-sec">' + I('alert') + 'شعب تحتاج تدخلًا <span class="n">' + nd.length + '</span></h3>' + (nd.length ? '<ul class="alerts">' + nd.map(function (a) {
    return '<li><span class="dot" style="background:' + a.s.c + '"></span><div><b>' + gShort(a.g) + '/' + a.sec + ' · ' + esc(a.s.n) + '</b><small>' + (a.t ? esc(a.t) + ' · ' : '') + 'المتوسط ' + pc(a.avg) + ' · المستوى هـ ' + pc(a.weak) + '</small></div><span class="chip st-low">−' + fx(a.gap) + '</span></li>';
  }).join('') + '</ul>' : '<p class="empty">' + I('check') + ' لا توجد شعب دون المستهدف بفارق كبير في هذه الفترة</p>') + '</section>';
  h += '<section class="box"><h3 class="h-sec">' + I('info') + 'قراءة تحليلية</h3>' + (ins.length ? '<ul class="ins">' + ins.map(function (x) { return '<li class="in-' + x.t + '">' + I(x.t === 'ok' ? 'check' : x.t === 'low' ? 'alert' : 'info') + '<span>' + esc(x.x) + '</span></li>'; }).join('') + '</ul>' : '<p class="empty">لا بيانات</p>') + '</section>';
  h += '</div>';
  h += '<section class="box"><h3 class="h-sec">' + I('chart') + 'توزيع المستويات حسب المادة</h3>' + stackRows(C.subjects.map(function (s) { return {l: s.n, d: agg(L.filter(function (r) { return r.sub === s.id; })).d}; })) + '</section>';
  return h + '</div></div>';
};
function kpi(t, v, i, sub, st) { return '<div class="kpi panel' + (st ? ' st-' + st : '') + '"><span class="k-i">' + I(i) + '</span><div><small>' + t + '</small><b>' + v + '</b><em>' + sub + '</em></div></div>'; }
function heatTable(L, gs) {
  var C = cfg(); if (!gs.length) return '<p class="empty">لا بيانات</p>';
  return '<div class="tbl-wrap"><table class="tbl heat"><thead><tr><th>الصف</th>' + C.subjects.map(function (s) { return '<th>' + esc(s.n) + '</th>'; }).join('') + '<th>العام</th></tr></thead><tbody>' +
    gs.map(function (g) { var gl = L.filter(function (r) { return +r.g === +g; });
      return '<tr><th>' + gShort(g) + '</th>' + C.subjects.map(function (s) { var a = agg(gl.filter(function (r) { return r.sub === s.id; })); return '<td' + heat(a.avg, s.tAvg) + '>' + (a.cnt ? fx(a.avg) : '—') + '</td>'; }).join('') + '<td><b>' + fx(agg(gl).avg) + '</b></td></tr>'; }).join('') +
    '</tbody></table></div><div class="legend"><span><i class="h-ok"></i>محقق للمستهدف</span><span><i class="h-near"></i>قريب (حتى 5 نقاط)</span><span><i class="h-low"></i>دون المستهدف</span></div>';
}

/* ---------- السجلات ---------- */
function recFilter() {
  var F = ST.f.rec = ST.f.rec || {y: cfg().year, s: '', m: '', g: '', sub: '', kind: '', q: ''};
  return recList().filter(function (r) {
    if (F.y && r.y !== F.y) return false; if (F.s && +r.sem !== +F.s) return false; if (F.m && r.m !== F.m) return false;
    if (F.g && +r.g !== +F.g) return false; if (F.sub && r.sub !== F.sub) return false; if (F.kind && r.kind !== F.kind) return false;
    if (F.q) { var q = F.q.trim(); if ((r.t || '') .indexOf(q) < 0 && (r.note || '').indexOf(q) < 0 && subj(r.sub).n.indexOf(q) < 0 && (gShort(r.g) + '/' + r.sec).indexOf(q) < 0) return false; }
    return true;
  }).sort(function (a, b) { return (b.m || '').localeCompare(a.m || '') || (+a.g - +b.g) || (+a.sec - +b.sec) || (a.sub || '').localeCompare(b.sub || ''); });
}
PAGES.records = function () {
  var C = cfg(), F = ST.f.rec = ST.f.rec || {y: C.year, s: '', m: '', g: '', sub: '', kind: '', q: ''}, L = recFilter(), A = agg(L), per = 50, pages = Math.max(1, Math.ceil(L.length / per));
  if (ST.page > pages) ST.page = pages;
  var h = banner('سجلات المواد الأساسية', 'نتائج التقويم لكل صف وشعبة ومادة وشهر، تُحفظ في قاعدة البيانات الدائمة وتظهر لكل المستخدمين المصرّح لهم فورًا.', 'السجلات');
  h += '<div class="inner-page"><div class="wrap">';
  h += '<div class="toolbar"><label class="searchbar">' + I('search') + '<input id="rq" placeholder="ابحث باسم المعلم أو الشعبة أو الملاحظة" value="' + esc(F.q) + '"></label>' +
    (can('add') ? '<button class="btn-gold" data-act="add">' + I('plus') + 'إضافة سجل</button><button class="btn-line" data-act="import">' + I('upload') + 'استيراد Excel</button>' : '') +
    (can('report') ? '<button class="btn-line" data-act="xls-rec">' + I('xls') + 'Excel</button><button class="btn-line" data-act="print-rec">' + I('print') + 'طباعة</button>' : '') + '</div>';
  h += '<div class="filters">' +
    fsel('y', 'العام الدراسي', yearsAvail().map(function (y) { return [y, y]; }), F.y, 'كل الأعوام') +
    fsel('s', 'الفصل', [['1', 'الأول'], ['2', 'الثاني']], F.s, 'الفصلان') +
    fsel('m', 'الشهر', (F.y ? yearMonths(F.y) : []).map(function (m) { return [m, mName(m)]; }), F.m, 'كل الأشهر') +
    fsel('g', 'الصف', C.grades.map(function (g) { return [g, gShort(g)]; }), F.g, 'كل الصفوف') +
    fsel('sub', 'المادة', C.subjects.map(function (s) { return [s.id, s.n]; }), F.sub, 'كل المواد') +
    fsel('kind', 'نوع التقويم', C.kinds.map(function (k) { return [k, k]; }), F.kind, 'كل الأنواع') +
    '<button class="btn-line sm" data-act="fclear">مسح التصفية</button></div>';
  h += '<div class="sumbar"><span><b>' + fx(L.length, 0) + '</b> سجل</span><span>المختبرون <b>' + fx(A.nt, 0) + '</b></span><span>المتوسط <b>' + pc(A.avg) + '</b></span><span>النجاح <b>' + pc(A.pass) + '</b></span><span>التفوق <b>' + pc(A.exc) + '</b></span><span>المستوى هـ <b>' + pc(A.weak) + '</b></span></div>';
  if (!L.length) { h += '<div class="empty box">' + I('table') + '<p>لا توجد سجلات مطابقة.' + (can('add') ? ' أضف سجلًا جديدًا بزر «إضافة سجل».' : '') + '</p></div>'; return h + '</div></div>'; }
  var rows = L.slice((ST.page - 1) * per, ST.page * per);
  h += '<div class="tbl-wrap box p0"><table class="tbl recs"><thead><tr><th>الشهر</th><th>الصف/الشعبة</th><th>المادة</th><th>المعلم</th><th>نوع التقويم</th><th>المقيدون</th><th>المختبرون</th><th>المتوسط</th>' + LV.map(function (l) { return '<th class="lv" style="--lc:' + l.c + '">' + l.n + '</th>'; }).join('') + '<th>النجاح</th><th></th></tr></thead><tbody>' +
    rows.map(function (r) { var s = subj(r.sub), ps = recPass(r);
      return '<tr data-id="' + r.id + '"><td>' + mName(r.m) + '</td><td><b>' + gShort(r.g) + '/' + esc(r.sec) + '</b></td><td><span class="sdot2" style="background:' + s.c + '"></span>' + esc(s.n) + '</td><td>' + esc(r.t || '—') + '</td><td>' + esc(r.kind || '') + '</td><td>' + fx(num(r.n), 0) + '</td><td>' + fx(num(r.nt), 0) + '</td><td' + heat(num(r.avg), s.tAvg) + '><b>' + fx(num(r.avg)) + '</b></td>' +
        LV.map(function (l) { return '<td>' + fx(num(r.d && r.d[l.k]), 0) + '</td>'; }).join('') + '<td>' + pc(ps) + '</td>' +
        '<td class="acts"><button data-act="view" title="تفاصيل">' + I('eye') + '</button>' + (can('edit') ? '<button data-act="edit" title="تعديل">' + I('edit') + '</button>' : '') + (can('del') ? '<button data-act="del" title="حذف" class="red">' + I('trash') + '</button>' : '') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  if (pages > 1) { h += '<div class="pager">'; for (var p = 1; p <= pages; p++) h += '<button class="' + (p === ST.page ? 'on' : '') + '" data-pg="' + p + '">' + p + '</button>'; h += '</div>'; }
  return h + '</div></div>';
};
function fsel(k, lbl, opts, v, all) { return '<label class="fsel"><small>' + lbl + '</small><select data-f="' + k + '"><option value="">' + all + '</option>' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>'; }

/* نموذج السجل */
function recForm(r, keep) {
  var C = cfg(), isNew = !r; r = r || Object.assign({id: uid(), m: curMonth(), g: C.grades[0], sec: '1', sub: C.subjects[0] ? C.subjects[0].id : '', kind: C.kinds[0], d: {}}, keep || {});
  var ms = yearMonths(C.year); if (ms.indexOf(r.m) < 0) ms = yearMonths(yearOf(r.m)).concat(ms.filter(function (x) { return yearMonths(yearOf(r.m)).indexOf(x) < 0; }));
  var tl = {}; (C.teachers || []).forEach(function (t) { tl[t] = 1; }); recList().forEach(function (x) { if (x.t) tl[x.t] = 1; });
  var secs = []; for (var i = 1; i <= (num(C.sections) || 5); i++) secs.push(String(i));
  modal('<h3>' + (isNew ? 'إضافة سجل' : 'تعديل السجل') + '</h3><p class="sub">أدخل نتائج التقويم لشعبة واحدة في مادة واحدة. الحقول المعلّمة بـ * مطلوبة.</p>' +
    '<form class="form f3" id="recF">' +
      '<label>الشهر *<select name="m">' + ms.map(function (m) { return '<option value="' + m + '"' + (m === r.m ? ' selected' : '') + '>' + mName(m) + ' · ف' + semOf(m) + '</option>'; }).join('') + '</select></label>' +
      '<label>الصف *<select name="g">' + C.grades.map(function (g) { return '<option value="' + g + '"' + (+g === +r.g ? ' selected' : '') + '>' + gName(g) + '</option>'; }).join('') + '</select></label>' +
      '<label>الشعبة *<select name="sec">' + secs.concat(secs.indexOf(String(r.sec)) < 0 ? [String(r.sec)] : []).map(function (s) { return '<option' + (String(r.sec) === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></label>' +
      '<label>المادة *<select name="sub">' + C.subjects.map(function (s) { return '<option value="' + s.id + '"' + (s.id === r.sub ? ' selected' : '') + '>' + esc(s.n) + '</option>'; }).join('') + '</select></label>' +
      '<label>المعلم<input name="t" list="tlist" value="' + esc(r.t || '') + '" placeholder="اسم المعلم"><datalist id="tlist">' + Object.keys(tl).map(function (t) { return '<option value="' + esc(t) + '">'; }).join('') + '</datalist></label>' +
      '<label>نوع التقويم *<select name="kind">' + C.kinds.concat(C.kinds.indexOf(r.kind) < 0 && r.kind ? [r.kind] : []).map(function (k) { return '<option' + (k === r.kind ? ' selected' : '') + '>' + esc(k) + '</option>'; }).join('') + '</select></label>' +
      '<label>عدد الطلبة المقيدين *<input name="n" type="number" min="0" inputmode="numeric" required value="' + esc(r.n == null ? '' : r.n) + '"></label>' +
      '<label>عدد المختبرين *<input name="nt" type="number" min="0" inputmode="numeric" required value="' + esc(r.nt == null ? '' : r.nt) + '"></label>' +
      '<label>متوسط الدرجات (%) *<span class="pw"><input name="avg" type="number" min="0" max="100" step="0.1" inputmode="decimal" required value="' + esc(r.avg == null ? '' : r.avg) + '"><button type="button" data-act="estavg" title="احسب تقديريًا من توزيع المستويات">≈</button></span></label>' +
      '<fieldset class="lvls"><legend>توزيع الطلبة على المستويات</legend>' + LV.map(function (l) { return '<label style="--lc:' + l.c + '"><b>' + l.n + '</b><small>' + l.r + '</small><input name="d_' + l.k + '" type="number" min="0" inputmode="numeric" value="' + esc(r.d && r.d[l.k] != null ? r.d[l.k] : '') + '"></label>'; }).join('') + '<p class="chk" id="dchk"></p></fieldset>' +
      '<label class="span2">ملاحظات<textarea name="note" rows="2" placeholder="ملاحظات على النتائج">' + esc(r.note || '') + '</textarea></label>' +
      '<label>الإجراء العلاجي<textarea name="act" rows="2" placeholder="مثل: حصص تقوية، خطة علاجية">' + esc(r.act || '') + '</textarea></label>' +
      '<div class="row-btns span3"><button class="btn-gold" name="save">' + I('check') + 'حفظ</button>' + (isNew ? '<button class="btn-line" type="submit" name="again" value="1">' + I('plus') + 'حفظ وإضافة سجل للشعبة التالية</button>' : '') + '<button class="btn-line" type="button" data-act="close">إلغاء</button></div>' +
    '</form>', true);
  var f = $('#recF');
  function chk() { var t = 0; LV.forEach(function (l) { t += num(f['d_' + l.k].value); }); var nt = num(f.nt.value), el = $('#dchk');
    if (!t) { el.textContent = 'أدخل عدد الطلبة في كل مستوى لحساب نسب النجاح والتفوق.'; el.className = 'chk'; return; }
    if (nt && t !== nt) { el.textContent = 'مجموع المستويات ' + t + ' ولا يساوي عدد المختبرين ' + nt + '.'; el.className = 'chk bad'; }
    else { el.textContent = 'المجموع ' + t + ' · النجاح ' + pc((t - num(f.d_e.value)) / t * 100) + ' · التفوق ' + pc((num(f.d_a.value) + num(f.d_b.value)) / t * 100); el.className = 'chk ok'; } }
  f.oninput = chk; chk();
  f.querySelector('[data-act=estavg]').onclick = function () { var t = 0, s = 0; LV.forEach(function (l) { var v = num(f['d_' + l.k].value); t += v; s += v * l.mid; }); if (!t) return toast('أدخل توزيع المستويات أولًا', true); f.avg.value = (s / t).toFixed(1); chk(); };
  var again = false; f.querySelector('[name=again]') && (f.querySelector('[name=again]').onclick = function () { again = true; });
  f.onsubmit = function (e) {
    e.preventDefault();
    var o = isNew ? {} : clone(r), x = Object.assign({}, o);
    x.id = r.id; x.m = f.m.value; x.y = yearOf(x.m); x.sem = semOf(x.m); x.g = +f.g.value; x.sec = f.sec.value; x.sub = f.sub.value; x.t = f.t.value.trim(); x.kind = f.kind.value;
    x.n = num(f.n.value); x.nt = num(f.nt.value); x.avg = Math.round(num(f.avg.value) * 10) / 10; x.d = {}; LV.forEach(function (l) { x.d[l.k] = num(f['d_' + l.k].value); });
    x.note = f.note.value.trim(); x.act = f.act.value.trim();
    if (x.nt > x.n) return toast('عدد المختبرين أكبر من عدد المقيدين', true);
    if (x.avg < 0 || x.avg > 100) return toast('المتوسط يجب أن يكون بين 0 و100', true);
    var dup = recList().filter(function (z) { return z.id !== x.id && z.m === x.m && +z.g === x.g && String(z.sec) === String(x.sec) && z.sub === x.sub && z.kind === x.kind; })[0];
    function go() {
      if (isNew) { x.cAt = Date.now(); x.cBy = ST.me.name; } x.uAt = Date.now(); x.uBy = ST.me.name;
      D.put(x, isNew ? null : o).then(function () {}, function () {});
      toast(isNew ? 'أُضيف السجل وحُفظ' : 'حُفظ التعديل');
      if (again) { var nx = {m: x.m, g: x.g, sub: x.sub, kind: x.kind, t: '', sec: String(+x.sec + 1)}; closeModal(); recForm(null, nx); } else closeModal();
    }
    if (dup) { var dd = dup; modal('<h3>سجل مكرر؟</h3><p>يوجد سجل لنفس الشعبة والمادة والشهر ونوع التقويم (' + esc(recSum(dd)) + ').</p><div class="row-btns"><button class="btn-gold" id="dupGo">حفظ على أي حال</button><button class="btn-line" data-act="close">إلغاء</button></div>'); $('#dupGo').onclick = go; return; }
    go();
  };
}
function recView(r) {
  var s = subj(r.sub), ps = recPass(r);
  modal('<h3>' + esc(recSum(r)) + '</h3><div class="kv">' +
    kv('العام الدراسي', r.y) + kv('الفصل', +r.sem === 1 ? 'الأول' : 'الثاني') + kv('المعلم', r.t || '—') + kv('المقيدون', fx(num(r.n), 0)) + kv('المختبرون', fx(num(r.nt), 0)) +
    kv('المتوسط', pc(num(r.avg)) + ' <span class="chip st-' + stat(num(r.avg), s.tAvg) + '">' + STN[stat(num(r.avg), s.tAvg)] + '</span>') + kv('النجاح', pc(ps)) +
    kv('ملاحظات', esc(r.note || '—')) + kv('الإجراء العلاجي', esc(r.act || '—')) + kv('أُضيف', esc(r.cBy || '') + ' · ' + dt(r.cAt)) + (r.uAt && r.uAt !== r.cAt ? kv('آخر تعديل', esc(r.uBy || '') + ' · ' + dt(r.uAt)) : '') +
    '</div>' + stackRows([{l: 'التوزيع', d: r.d || {}}]) +
    '<div class="row-btns">' + (can('edit') ? '<button class="btn-gold" id="vEdit">' + I('edit') + 'تعديل</button>' : '') + '<button class="btn-line" data-act="close">إغلاق</button></div>');
  if ($('#vEdit')) $('#vEdit').onclick = function () { closeModal(); recForm(r); };
}
function kv(k, v) { return '<div><small>' + k + '</small><b>' + v + '</b></div>'; }

/* ---------- التحليل ---------- */
PAGES.analysis = function () {
  var C = cfg(), all = recList(), P = (periodSel('an'), ST.f.an), F = ST.f.anx = ST.f.anx || {sub: '', g: ''};
  var L = inP(all, P).filter(function (r) { return (!F.sub || r.sub === F.sub) && (!F.g || +r.g === +F.g); });
  var h = banner('تحليل المواد الأساسية', 'مقارنات بين المواد والصفوف والشعب والمعلمين، وتطور الأداء، والفصلان، مقابل المستهدفات.', 'التحليل');
  h += '<div class="inner-page"><div class="wrap"><div class="toolbar">' + periodSel('an') +
    '<select data-ax="sub"><option value="">كل المواد</option>' + C.subjects.map(function (s) { return '<option value="' + s.id + '"' + (F.sub === s.id ? ' selected' : '') + '>' + esc(s.n) + '</option>'; }).join('') + '</select>' +
    '<select data-ax="g"><option value="">كل الصفوف</option>' + C.grades.map(function (g) { return '<option value="' + g + '"' + (+F.g === +g ? ' selected' : '') + '>' + gShort(g) + '</option>'; }).join('') + '</select>' +
    (can('report') ? '<a class="btn-line" href="#/reports">' + I('report') + 'تقرير هذه الفترة</a>' : '') + '</div>';
  if (!L.length) return h + '<div class="empty box">' + I('chart') + '<p>لا توجد بيانات في هذه الفترة.</p></div></div></div>';
  var subs = F.sub ? [subj(F.sub)] : C.subjects;
  var SA = subs.map(function (s) { var a = agg(L.filter(function (r) { return r.sub === s.id; })); a.s = s; return a; });
  h += '<div class="grid2">';
  h += '<section class="box"><h3 class="h-sec">' + I('target') + 'متوسط التحصيل مقابل المستهدف</h3>' + barChart(SA.map(function (a) { return {l: a.s.n, v: a.avg, c: a.s.c, t: a.s.tAvg}; })) + '<p class="cap">الخط الذهبي القصير فوق كل عمود هو المستهدف.</p></section>';
  h += '<section class="box"><h3 class="h-sec">' + I('check') + 'نسب النجاح والتفوق والمستوى هـ</h3>' + groupChart(SA.map(function (a) { return a.s.n; }), [{n: 'النجاح', c: '#2FA37A', v: SA.map(function (a) { return a.pass; })}, {n: 'التفوق (أ+ب)', c: '#F3C334', v: SA.map(function (a) { return a.exc; })}, {n: 'المستوى هـ', c: '#E5484D', v: SA.map(function (a) { return a.weak; })}]) + '</section>';
  h += '</div>';
  var gs = C.grades.filter(function (g) { return L.some(function (r) { return +r.g === +g; }); });
  h += '<div class="grid2">';
  h += '<section class="box"><h3 class="h-sec">' + I('users') + 'أداء الصفوف</h3>' + barChart(gs.map(function (g) { return {l: gShort(g), v: agg(L.filter(function (r) { return +r.g === +g; })).avg, c: F.sub ? subj(F.sub).c : '#0E9BA0'}; })) + '</section>';
  var ms = monthsWithData(P.y), yl = all.filter(function (r) { return r.y === P.y && (!F.g || +r.g === +F.g); });
  h += '<section class="box"><h3 class="h-sec">' + I('chart') + 'التطور الشهري · ' + P.y + '</h3>' + (ms.length ? lineChart(ms.map(mShort), subs.map(function (s) { return {n: s.n, c: s.c, v: ms.map(function (m) { return agg(yl.filter(function (r) { return r.sub === s.id && r.m === m; })).avg; })}; }), {min: 40, max: 100, leg: 1}) : '<p class="empty">لا بيانات</p>') + '</section>';
  h += '</div>';
  h += '<section class="box"><h3 class="h-sec">' + I('chart') + 'توزيع المستويات ' + (F.sub ? 'حسب الصف · ' + esc(subj(F.sub).n) : 'حسب المادة') + '</h3>' + stackRows(F.sub ? gs.map(function (g) { return {l: gShort(g), d: agg(L.filter(function (r) { return +r.g === +g; })).d}; }) : SA.map(function (a) { return {l: a.s.n, d: a.d}; })) + '</section>';
  /* مقارنة الفصلين */
  var Y = all.filter(function (r) { return r.y === P.y && (!F.g || +r.g === +F.g); });
  h += '<div class="grid2"><section class="box"><h3 class="h-sec">' + I('report') + 'مقارنة الفصلين · ' + P.y + '</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>المادة</th><th>الفصل الأول</th><th>الفصل الثاني</th><th>التغير</th></tr></thead><tbody>' +
    subs.map(function (s) { var a1 = agg(Y.filter(function (r) { return r.sub === s.id && +r.sem === 1; })).avg, a2 = agg(Y.filter(function (r) { return r.sub === s.id && +r.sem === 2; })).avg, df = a1 != null && a2 != null ? a2 - a1 : null;
      return '<tr><th>' + esc(s.n) + '</th><td>' + fx(a1) + '</td><td>' + fx(a2) + '</td><td class="' + (df == null ? '' : df >= 0 ? 'up' : 'dn') + '">' + (df == null ? '—' : (df >= 0 ? '▲ +' : '▼ ') + fx(df)) + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
  /* ترتيب الشعب */
  var cl = groupBy(L, function (r) { return r.g + '/' + r.sec; }), ck = Object.keys(cl).map(function (k) { var a = agg(cl[k]); a.k = k; return a; }).sort(function (a, b) { return b.avg - a.avg; });
  h += '<section class="box"><h3 class="h-sec">' + I('star') + 'ترتيب الشعب</h3><div class="rank"><div><h4>الأعلى</h4><ol>' + ck.slice(0, 5).map(function (a) { return '<li><b>' + gShort(a.k.split('/')[0]) + '/' + a.k.split('/')[1] + '</b><span>' + pc(a.avg) + '</span></li>'; }).join('') + '</ol></div><div><h4>الأحوج للدعم</h4><ol>' + ck.slice(-5).reverse().map(function (a) { return '<li><b>' + gShort(a.k.split('/')[0]) + '/' + a.k.split('/')[1] + '</b><span>' + pc(a.avg) + '</span></li>'; }).join('') + '</ol></div></div></section></div>';
  /* المعلمون */
  var tg = groupBy(L.filter(function (r) { return r.t; }), function (r) { return r.t + '|' + r.sub; }), tk = Object.keys(tg).map(function (k) { var a = agg(tg[k]); a.t = k.split('|')[0]; a.s = subj(k.split('|')[1]); return a; }).sort(function (a, b) { return a.s.n.localeCompare(b.s.n) || b.avg - a.avg; });
  if (tk.length) h += '<section class="box"><h3 class="h-sec">' + I('user') + 'حسب المعلم</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>المعلم</th><th>المادة</th><th>السجلات</th><th>المختبرون</th><th>المتوسط</th><th>النجاح</th><th>التفوق</th><th>المستوى هـ</th></tr></thead><tbody>' +
    tk.map(function (a) { return '<tr><th>' + esc(a.t) + '</th><td>' + esc(a.s.n) + '</td><td>' + a.cnt + '</td><td>' + fx(a.nt, 0) + '</td><td' + heat(a.avg, a.s.tAvg) + '>' + fx(a.avg) + '</td><td' + heat(a.pass, a.s.tPass) + '>' + pc(a.pass) + '</td><td>' + pc(a.exc) + '</td><td>' + pc(a.weak) + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
  var ins = insights(L);
  h += '<section class="box"><h3 class="h-sec">' + I('info') + 'قراءة تحليلية آلية</h3><ul class="ins">' + ins.map(function (x) { return '<li class="in-' + x.t + '">' + I(x.t === 'ok' ? 'check' : x.t === 'low' ? 'alert' : 'info') + '<span>' + esc(x.x) + '</span></li>'; }).join('') + '</ul></section>';
  return h + '</div></div>';
};

/* ---------- الأحداث العامة ---------- */
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-act],[data-pt],[data-pg],.subj'); if (!b) { if (!e.target.closest('.me-wrap')) closeAll(); if (e.target.id === 'modal') closeModal(); return; }
  if (b.classList.contains('subj')) { var an = ST.f.anx = ST.f.anx || {}; an.sub = b.getAttribute('data-sub'); ST.f.an = clone(ST.f.dash || {}); return; }
  if (b.hasAttribute('data-pt')) { var k = b.closest('.period').getAttribute('data-pk'); ST.f[k].t = b.getAttribute('data-pt'); render(); return; }
  if (b.hasAttribute('data-pg')) { ST.page = +b.getAttribute('data-pg'); render(); scrollTo(0, $('.tbl-wrap').offsetTop - 120); return; }
  var a = b.getAttribute('data-act'), tr = b.closest('tr[data-id]'), r = tr ? ST.recs[tr.getAttribute('data-id')] : null;
  var H = ACTS[a]; if (H) { e.preventDefault(); H(b, r); }
});
document.addEventListener('change', function (e) {
  var t = e.target;
  if (t.hasAttribute('data-pf')) { var k = t.closest('.period').getAttribute('data-pk'); ST.f[k][t.getAttribute('data-pf')] = t.value; render(); }
  else if (t.hasAttribute('data-f')) { var F = ST.f.rec; F[t.getAttribute('data-f')] = t.value; if (t.getAttribute('data-f') === 'y') F.m = ''; if (t.getAttribute('data-f') === 'm' && t.value) F.s = ''; ST.page = 1; render(); }
  else if (t.hasAttribute('data-ax')) { ST.f.anx[t.getAttribute('data-ax')] = t.value; render(); }
});
document.addEventListener('input', function (e) { if (e.target.id === 'rq') { ST.f.rec.q = e.target.value; clearTimeout(window._rq); window._rq = setTimeout(function () { ST.page = 1; var p = e.target.selectionStart; render(); var q = $('#rq'); if (q) { q.focus(); q.setSelectionRange(p, p); } }, 350); } });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if ($('#modal.open')) closeModal(); closeAll(); } });
addEventListener('scroll', function () { var h = $('#hd'); if (h) h.classList.toggle('scrolled', scrollY > 10); }, {passive: true});
function closeAll() { $$('.pop.open').forEach(function (m) { m.classList.remove('open'); }); $$('[aria-expanded="true"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); }); var d = $('#drawer'); if (d) d.classList.remove('open'); }

var ACTS = {
  close: closeModal,
  add: function () { if (!can('add')) return; recForm(null); },
  edit: function (b, r) { if (r && can('edit')) recForm(r); },
  view: function (b, r) { if (r) recView(r); },
  del: function (b, r) { if (!r || !can('del')) return; confirmDlg('حذف السجل', 'سيُحذف السجل «' + esc(recSum(r)) + '» من قاعدة البيانات، ويبقى نصه محفوظًا في سجل العمليات. هل تريد المتابعة؟', 'حذف', function () { D.del(r).then(function () {}, function () {}); toast('حُذف السجل'); }, true); },
  fclear: function () { ST.f.rec = {y: cfg().year, s: '', m: '', g: '', sub: '', kind: '', q: ''}; render(); },
  mode: function () { var m = document.documentElement.getAttribute('data-mode') === 'light' ? 'dark' : 'light'; document.documentElement.setAttribute('data-mode', m); setPref('mode', m); shell(); render(); },
  size: function () { var s = ((+document.documentElement.getAttribute('data-size') || 0) + 1) % 3; document.documentElement.setAttribute('data-size', s); setPref('size', s); toast(['حجم الخط العادي', 'خط أكبر', 'خط كبير'][s]); },
  mepop: function (b) { var p = $('#mePop'), o = !p.classList.contains('open'); closeAll(); p.classList.toggle('open', o); b.setAttribute('aria-expanded', o); },
  drawer: function () { $('#drawer').classList.toggle('open'); },
  logout: function () { logout(); },
  eye: function (b) { var i = b.parentNode.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; b.innerHTML = I(i.type === 'password' ? 'eye' : 'eyeoff'); },
  syncinfo: function () { toast($('#syncB').title); },
  install: install
};

var deferredInstall = null; addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredInstall = e; });
function install() {
  closeAll();
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return toast('المنصة مثبّتة على جهازك');
  if (deferredInstall) { deferredInstall.prompt(); deferredInstall.userChoice.then(function () { deferredInstall = null; }); return; }
  var ios = /iphone|ipad|ipod|macintosh/i.test(navigator.userAgent) && 'ontouchend' in document;
  modal('<h3>' + I('install') + ' ثبّت المنصة على جهازك</h3>' + (ios ? '<ol class="steps"><li>افتح الرابط في متصفح Safari.</li><li>اضغط زر المشاركة (المربع والسهم للأعلى) أسفل الشاشة.</li><li>اختر «إضافة إلى الشاشة الرئيسية» ثم «إضافة».</li></ol>' : '<ol class="steps"><li>من قائمة المتصفح (⋮) اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</li><li>في Safari على الآيفون: زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».</li></ol>') + '<div class="row-btns"><button class="btn-gold" data-act="close">حسنًا</button></div>');
}

/* شبكة النقاط (من أسلوب البوابة) */
function net(cv, local) {
  if (!cv || cv._on) return; cv._on = 1;
  var ctx = cv.getContext('2d'), pts = [], W, H, dpr = Math.min(2, devicePixelRatio || 1);
  function size() { var r = local ? cv.parentNode.getBoundingClientRect() : {width: innerWidth, height: innerHeight}; W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); var n = Math.round(W * H / (local ? 9000 : 16000)); pts = []; for (var k = 0; k < Math.min(n, 120); k++) pts.push({x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25}); }
  size(); addEventListener('resize', size);
  (function draw() {
    if (!cv.isConnected) return; ctx.clearRect(0, 0, W, H);
    for (var a = 0; a < pts.length; a++) { var p = pts[a]; if (!RM) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(p.x, p.y, 1.3, 0, 6.3); ctx.fill();
      for (var q = a + 1; q < pts.length; q++) { var o = pts[q], d = Math.hypot(p.x - o.x, p.y - o.y); if (d < 120) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.15 * (1 - d / 120)) + ')'; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(o.x, o.y); ctx.stroke(); } } }
    if (!RM && !document.hidden) requestAnimationFrame(draw); else setTimeout(draw, 1000);
  })();
}

/* ---------- البدء ---------- */
function start() {
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
  if (/[?&]demo=1/.test(location.search)) { startDemo(); return; }
  if (!window.firebase) { loginView('تعذّر تحميل مكتبة قاعدة البيانات. تأكد من الاتصال بالإنترنت ثم أعد فتح الصفحة.'); return; }
  fbInit();
  document.body.className = 'lg'; document.body.innerHTML = '<div class="boot">' + emblem() + '<span class="spin"></span></div>';
  auth.onAuthStateChanged(function (u) { if (!ST.demo) onUser(u); });
}
