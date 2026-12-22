/* التشغيل: التوجيه، الدخول، العرض، التثبيت */
'use strict';
function route() { var h = location.hash.replace(/^#\/?/, '').split('?')[0].split('/'); return {a: h[0] || '', b: h[1] || ''}; }
var dirty = false, rT = 0;
function renderNow() {
  var el = $('#app'), y = scrollY;
  if (!ST.me) { el.innerHTML = loginHTML(); bindLogin(); }
  else {
    document.documentElement.lang = ST.lang; document.documentElement.dir = ST.lang === 'ar' && ST.role !== 'student' ? 'rtl' : 'ltr';
    el.innerHTML = ST.role === 'teacher' ? TeacherUI.render() : ST.role === 'parent' ? ParentUI.render() : StudentUI.render();
    var ib = $('#instB'); if (ib && window._bip) ib.hidden = false;
  }
  scrollTo(0, y); dirty = false;
}
function softRender(force) {
  if (!ST.ready) return;
  if (Reader.open && !force) { dirty = true; return; }
  var a = document.activeElement;
  if (!force && a && a.closest && a.closest('#app') && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) { dirty = true; return; }
  if ($('#modal').classList.contains('open') && !force) { dirty = true; return; }
  clearTimeout(rT); rT = setTimeout(renderNow, force ? 0 : 120);
}
document.addEventListener('focusout', function () { if (dirty) setTimeout(function () { var a = document.activeElement; if (dirty && !(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) softRender(); }, 200); });
window.onModalCloseDefault = function () { if (dirty) softRender(true); };
var _close = closeModal; closeModal = function () { _close(); if (dirty) softRender(true); };
addEventListener('hashchange', function () { if (ST.me) { renderNow(); scrollTo(0, 0); } });

/* ---------- صفحة الدخول ---------- */
var LG = {role: lsGet('role', ''), pin: ''};
function loginHTML() {
  var c = cfg(), R = [['student', '🧒', 'I am a student', 'أنا طالب', 'Read stories, play and record your voice', 'اقرأ والعب وسجّل صوتك'], ['parent', '👪', 'I am a parent', 'أنا ولي أمر', 'Follow your child’s reading', 'تابع قراءة ابنك'], ['teacher', '👩‍🏫', 'I am the teacher', 'أنا المعلمة', 'Dashboard, recordings and reports', 'المتابعة والتسجيلات والتقارير']];
  return '<main class="wrap landing">' +
    '<div class="goal"><span class="tag"><span class="emo">🎯</span>Our goal</span><b>' + esc(c.goal) + '</b><span class="ar">' + esc(c.goalAr) + '</span></div>' +
    '<section class="hero lhero"><div class="hero-art">' + heroArt() + '</div><div class="hero-in"><div class="hero-tx"><p class="kicker">English stories for grades 1–4</p><h1 class="title">Little Readers <em>Library</em></h1><p class="title-ar" dir="rtl">مكتبة القرّاء الصغار</p>' +
    '<p class="hero-sub">Read along with a real voice, answer questions, play word games, record yourself reading and collect stars. <span class="ar">اقرأ مع صوت حقيقي، وأجب عن الأسئلة، والعب، وسجّل صوتك، واجمع النجوم.</span></p>' +
    '<div class="credit"><span><i class="emo">👩‍🏫</i>' + esc(c.teacher) + ' · <span class="ar">' + esc(c.teacherAr) + '</span></span><span><i class="emo">🏫</i>' + esc(c.school) + ' · <span class="ar">' + esc(c.schoolAr) + '</span></span></div></div></div></section>' +
    '<section class="login-box" id="loginBox"><h2>Who is reading today? <span class="ar">من يقرأ اليوم؟</span></h2><div class="roles">' + R.map(function (r, i) { return '<button class="role ' + (LG.role === r[0] ? 'on' : '') + '" data-role="' + r[0] + '" style="animation-delay:' + i * 90 + 'ms"><span class="emo">' + r[1] + '</span><b>' + r[2] + '</b><span class="ar">' + r[3] + '</span><small>' + r[4] + ' · ' + A(r[5]) + '</small></button>'; }).join('') + '</div>' +
    '<div id="lform">' + (LG.role ? loginForm() : '') + '</div></section>' +
    '<section class="feat">' + [['🔊', 'Real voice', 'صوت حقيقي', 'Every story is read aloud by a natural voice, word by word.', 'كل قصة تُقرأ بصوت طبيعي مع إضاءة الكلمات.'], ['🎙️', 'Record & shine', 'سجّل وتألّق', 'Students record their reading; the teacher listens and sends stars.', 'يسجّل الطالب قراءته، وتستمع المعلمة وترسل النجوم.'], ['📊', 'Reports', 'تقارير', 'Logins, books, quiz results and progress for every student.', 'الدخول والكتب ونتائج الأسئلة والتقدّم لكل طالب.'], ['📱', 'Any device', 'أي جهاز', 'Phone, iPad or computer. Install it like an app.', 'الجوال والآيباد والكمبيوتر، ويُثبَّت كتطبيق.']].map(function (f) { return '<div class="fcard"><span class="emo">' + f[0] + '</span><b>' + f[1] + '</b><span class="ar">' + f[2] + '</span><small>' + f[3] + '<br>' + A(f[4]) + '</small></div>'; }).join('') + '</section>' +
    '<p class="tour">Take a tour with sample data: <a href="?demo=student">student</a> · <a href="?demo=parent">parent</a> · <a href="?demo=teacher">teacher</a> <span class="ar">جولة ببيانات تجريبية</span></p>' +
    '</main>' + footer();
}
function heroArt() {
  return '<svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFEAFF"/><stop offset=".6" stop-color="#FDEFF6"/><stop offset="1" stop-color="#FFF6E8"/></linearGradient></defs><rect width="1200" height="600" fill="url(#hs)"/>' +
    '<g class="a-sun" style="transform-origin:1040px 150px"><circle cx="1040" cy="150" r="150" fill="#FFD66E" opacity=".18"/><circle cx="1040" cy="150" r="100" fill="#FFD66E" opacity=".28"/><circle cx="1040" cy="150" r="66" fill="#FFCF5C"/></g>' +
    '<g class="a-cl" style="animation-duration:60s"><g transform="translate(680 120)" fill="#fff"><ellipse rx="90" ry="28"/><circle cx="-36" cy="-16" r="34"/><circle cx="18" cy="-32" r="44"/><circle cx="58" cy="-12" r="28"/></g></g>' +
    '<g class="a-cl" style="animation-duration:80s;animation-delay:-30s"><g transform="translate(300 80) scale(.7)" fill="#fff"><ellipse rx="90" ry="28"/><circle cx="-36" cy="-16" r="34"/><circle cx="18" cy="-32" r="44"/><circle cx="58" cy="-12" r="28"/></g></g>' +
    '<path d="M0 440Q300 360 620 430T1200 400V600H0Z" fill="#CFEBD3"/><path d="M0 500Q340 440 700 495T1200 480V600H0Z" fill="#B4DFBC"/>' +
    '<g class="a-sway t" style="transform-origin:860px 470px"><path d="M852 470L856 380h8l4 90z" fill="#C8A27E"/><circle cx="860" cy="350" r="56" fill="#A8DDB5"/><circle cx="826" cy="372" r="38" fill="#B9E6C3"/><circle cx="896" cy="366" r="40" fill="#97D3A6"/><circle cx="836" cy="340" r="7" fill="#F7A8C4"/><circle cx="884" cy="352" r="7" fill="#F7A8C4"/><circle cx="858" cy="378" r="7" fill="#F7A8C4"/></g>' +
    '<g class="a-float"><g transform="translate(940 330)"><rect x="0" y="80" width="240" height="38" rx="6" fill="#8EB8E8"/><rect x="14" y="44" width="220" height="38" rx="6" fill="#F3A9C4"/><rect x="4" y="8" width="230" height="38" rx="6" fill="#9ED7B0"/><path d="M20 27h180M30 63h170M16 99h190" stroke="#fff" stroke-width="4" opacity=".7"/>' +
    '<path d="M40 8C80-30 130-30 120 4M120 4C140-30 200-28 214 6" stroke="#E9C27A" stroke-width="7" fill="#FFF7E6"/><path d="M118 -60l9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3z" fill="#FFD66E" class="a-twinkle"/></g></g>' +
    '<g class="a-bee"><text font-size="34">🦋</text></g></svg>';
}
function loginForm() {
  var r = LG.role, isS = r === 'student', isP = r === 'parent';
  return '<form class="lform turn" id="lF" autocomplete="on"><label>' + (isS ? 'My username · <span class="ar">اسم المستخدم</span>' : isP ? 'Username · <span class="ar">اسم المستخدم</span>' : 'Username · <span class="ar">اسم المستخدم</span>') +
    '<input name="u" required autocapitalize="off" autocorrect="off" spellcheck="false" value="' + esc(r === 'teacher' ? 'teacher' : lsGet('lastU-' + r, '')) + '" placeholder="' + (isS ? 'maryam.h' : isP ? 'p.maryam.h' : 'teacher') + '"></label>' +
    (isS ? '<div class="pinwrap"><span class="plbl">My secret PIN · <span class="ar">رمزي السري</span></span><div class="pindots" id="pinD">' + [0, 1, 2, 3].map(function (i) { return '<i class="' + (i < LG.pin.length ? 'on' : '') + '"></i>'; }).join('') + '</div><div class="keypad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✓'].map(function (k) { return '<button type="button" data-k="' + k + '" class="' + (k === '✓' ? 'go' : '') + '">' + k + '</button>'; }).join('') + '</div></div>'
      : '<label>' + (isP ? 'Code (6 digits) · <span class="ar">الرمز</span>' : 'Password · <span class="ar">كلمة المرور</span>') + '<input name="p" type="password" required ' + (isP ? 'inputmode="numeric" ' : '') + 'autocomplete="current-password"></label><button class="btn primary big">Sign in · <span class="ar">دخول</span></button>') +
    '<p class="lerr" id="lErr" aria-live="polite"></p><p class="muted small">' + (isS ? 'Your teacher gives you your username and PIN. · ' + A('تعطيك المعلمة اسم المستخدم والرمز.') : isP ? 'The teacher sends you the username and code. · ' + A('ترسل لك المعلمة اسم المستخدم والرمز.') : '') + '</p></form>';
}
function bindLogin() {
  var lf = $('#lF'); if (!lf) return;
  lf.onsubmit = function (e) { e.preventDefault(); doLogin(); };
}
document.addEventListener('click', function (e) {
  if (ST.me) return;
  var r = e.target.closest('[data-role]'); if (r) { LG.role = r.dataset.role; LG.pin = ''; lsSet('role', LG.role); $$('.role').forEach(function (x) { x.classList.toggle('on', x === r); }); $('#lform').innerHTML = loginForm(); bindLogin(); Art.sfx.tap(); var u = $('#lF [name=u]'); if (u && !u.value) u.focus(); $('#loginBox').scrollIntoView({behavior: 'smooth', block: 'start'}); return; }
  var k = e.target.closest('[data-k]'); if (k) {
    var v = k.dataset.k; Art.sfx.tap();
    if (v === '⌫') LG.pin = LG.pin.slice(0, -1); else if (v === '✓') { doLogin(); return; } else if (LG.pin.length < 4) LG.pin += v;
    $$('#pinD i').forEach(function (d, i) { d.classList.toggle('on', i < LG.pin.length); });
    if (LG.pin.length === 4) setTimeout(doLogin, 180);
  }
});
document.addEventListener('keydown', function (e) { if (ST.me || LG.role !== 'student' || !$('#pinD') || document.activeElement.name === 'u') return; if (/^\d$/.test(e.key)) { var b = $('[data-k="' + e.key + '"]'); if (b) b.click(); } if (e.key === 'Backspace') { var x = $('[data-k="⌫"]'); if (x) x.click(); } });
var loginBusy = false;
function doLogin() {
  if (loginBusy) return; var f = $('#lF'); if (!f) return;
  var u = cleanU(f.u.value), sec = LG.role === 'student' ? LG.pin : (f.p ? f.p.value.trim() : ''), err = $('#lErr');
  if (!u) { err.textContent = 'Write your username · اكتب اسم المستخدم'; return; }
  if (LG.role === 'student' && sec.length < 4) { err.textContent = 'Enter your 4-digit PIN · أدخل رمزك'; return; }
  if (!sec) { err.textContent = 'Write your code · اكتب الرمز'; return; }
  if (!fbInit()) { err.textContent = 'No internet connection · لا يوجد اتصال'; return; }
  var wait = lsGet('wait', 0); if (Date.now() < wait) { err.textContent = 'Please wait a little and try again · انتظر قليلًا ثم حاول'; return; }
  loginBusy = true; err.textContent = '…';
  auth.signInWithEmailAndPassword(emailOf(u), u === 'teacher' ? sec : pwOf(u, sec)).then(function () {
    lsSet('lastU-' + LG.role, u); lsSet('fails', 0); LG.pin = '';
  }).catch(function (e) {
    console.warn(e); var n = lsGet('fails', 0) + 1; lsSet('fails', n); if (n >= 4) lsSet('wait', Date.now() + Math.min(300, 15 * Math.pow(2, n - 4)) * 1000);
    err.innerHTML = e.code === 'auth/network-request-failed' ? 'No internet connection · لا يوجد اتصال' : e.code === 'auth/too-many-requests' ? 'Too many tries. Wait a few minutes. · محاولات كثيرة، انتظر دقائق' : 'Username or PIN is not right. Try again! · ' + A('اسم المستخدم أو الرمز غير صحيح');
    LG.pin = ''; $$('#pinD i').forEach(function (d) { d.classList.remove('on'); }); var pd = $('#pinD'); if (pd) { pd.classList.add('shake'); setTimeout(function () { pd.classList.remove('shake'); }, 400); } Art.sfx.bad();
  }).then(function () { loginBusy = false; });
}

/* ---------- حالة الدخول ---------- */
function onUser(u) {
  ST.user = u; ST.users = {}; ST.keys = {}; ST.acts = {}; ST.seen = {}; ST.books = {};
  if (!u) { ST.me = null; ST.role = null; unsubs.forEach(function (f) { try { f(); } catch (e) {} }); unsubs = []; ST.ready = true; document.documentElement.dir = 'ltr'; renderNow(); return; }
  var isT = u.email === 'teacher@' + DOMAIN, ref = db.collection(COL.users).doc(u.uid);
  ref.get().then(function (d) {
    if (!d.exists && isT) { var t = {uid: u.uid, u: 'teacher', role: 'teacher', name: 'Teacher', active: true, cAt: Date.now()}; return ref.set(t).then(function () { return t; }); }
    if (!d.exists || d.data().active === false) throw {code: 'no-profile'};
    return d.data();
  }).then(function (me) {
    if (isT) me.role = 'teacher';
    ST.me = me; ST.role = me.role; ST.lang = me.role === 'student' ? 'en' : lsGet('lang-' + me.role, me.role === 'parent' ? 'ar' : 'en');
    subscribe(); D.seen(); ST.ready = true; renderNow(); scrollTo(0, 0);
    var bk = (location.hash.match(/book=([\w-]+)/) || [])[1]; if (bk && me.role === 'student') setTimeout(function () { Reader.openBook(bk); }, 400);
  }).catch(function (e) {
    console.warn(e); auth.signOut(); ST.ready = true; renderNow();
    setTimeout(function () { var er = $('#lErr'); if (er) er.innerHTML = e.code === 'no-profile' ? 'This account is not active. Ask your teacher. · ' + A('هذا الحساب غير مفعّل، راجع المعلمة') : 'Could not open your account. Check the internet. · ' + A('تعذّر فتح الحساب، تحقق من الاتصال'); }, 100);
  });
}
document.addEventListener('click', function (e) {
  if (!ST.me) return;
  var t = e.target.closest('#outB,#langB,#muteB');
  if (t && t.id === 'outB') { if (ST.demo) { location.href = location.pathname; return; } confirmDlg(ST.role === 'student' ? 'Switch reader?' : T('Sign out?', 'تسجيل الخروج؟'), ST.role === 'student' ? 'Another student can sign in on this device. · ' + A('يمكن لطالب آخر الدخول من هذا الجهاز.') : T('You can sign in again any time.', 'يمكنك الدخول مرة أخرى في أي وقت.'), ST.role === 'student' ? 'Switch · تبديل' : T('Sign out', 'خروج'), function () { auth.signOut(); location.hash = ''; }); return; }
  if (t && t.id === 'langB') { ST.lang = ST.lang === 'ar' ? 'en' : 'ar'; lsSet('lang-' + ST.role, ST.lang); renderNow(); return; }
  if (t && t.id === 'muteB') { Art.setMute(!Art.isMuted()); renderNow(); return; }
  if (e.target.closest('#instB')) { if (window._bip) { window._bip.prompt(); window._bip = null; } return; }
  var h = ST.role === 'teacher' ? TeacherUI : ST.role === 'parent' ? ParentUI : StudentUI;
  if (e.target.closest('#app') && h.click(e)) return;
});

/* ---------- الإقلاع ---------- */
addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window._bip = e; var b = $('#instB'); if (b) b.hidden = false; });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
(function boot() {
  var demo = QS.get('demo');
  if (demo) { demoData(demo === '1' ? 'teacher' : demo); ST.lang = ST.role === 'parent' ? 'ar' : 'en'; ST.ready = true; renderNow(); return; }
  if (!fbInit()) { ST.ready = true; renderNow(); return; }
  auth.onAuthStateChanged(onUser);
})();
