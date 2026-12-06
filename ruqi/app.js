/* ==========================================================================
   قالب «رُقيّ» · app.js — الهيكل والموجّه والصفحات والتفاعل
   الأجزاء: 1) الأيقونات والرسوم  2) أدوات  3) الإطار (رأس/تذييل)
            4) الصفحات (routes)  5) المكوّنات التفاعلية  6) التشغيل
   ========================================================================== */
(function () {
'use strict';
var S = window.SITE, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1) الأيقونات (خطية 24×24) ---------- */
var P = {
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  arrowL:'<path d="M19 12H5M11 6l-6 6 6 6"/>', arrowR:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  chevL:'<path d="m15 6-6 6 6 6"/>', chevR:'<path d="m9 6 6 6-6 6"/>', chevD:'<path d="m6 9 6 6 6-6"/>',
  pause:'<path d="M9 5v14M15 5v14"/>', play:'<path d="M8 5l11 7-11 7z"/>',
  megaphone:'<path d="M21 11v2l-14 4V7z"/><path d="M7 8H4a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h3"/><path d="M11 16.5a3 3 0 0 1-5.6 1.3L4.5 16"/>',
  news:'<rect x="7" y="4" width="14" height="16" rx="2"/><path d="M7 8H4v10a2 2 0 0 0 2 2M11 8h6M11 12h6M11 16h4"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  file:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  book:'<path d="M2 5c3-1.5 7-1.5 10 1 3-2.5 7-2.5 10-1v14c-3-1.5-7-1.5-10 1-3-2.5-7-2.5-10-1z"/><path d="M12 6v14"/>',
  monitor:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  home:'<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
  bank:'<path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
  building:'<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M11 21v-3h2v3"/>',
  chart:'<path d="M4 20V4M4 20h16"/><path d="M8 16v-5M12 16V8M16 16v-3"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  link:'<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1"/><path d="M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
  map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  sitemap:'<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-2h12v2"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  share:'<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.6M8.2 13.2l7.6 4.6"/>',
  print:'<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
  whatsapp:'<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1a4 4 0 0 1-2-2l1-1-1-2z"/>',
  x:'<path d="M4 4l16 16M20 4 4 20"/>',
  facebook:'<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>',
  instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/>',
  youtube:'<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>',
  telegram:'<path d="M21 4 3 11l6 2 2 6 3-4 5 4z"/><path d="m9 13 8-6"/>',
  chat:'<path d="M21 12a8 8 0 0 1-11.5 7.2L4 20l1-4.5A8 8 0 1 1 21 12z"/>',
  thumbUp:'<path d="M7 10v10H4V10zM7 10l4-7a2 2 0 0 1 3 2l-1 5h6a2 2 0 0 1 2 2.3l-1.4 6A2 2 0 0 1 17.6 20H7"/>',
  thumbDown:'<path d="M7 14V4H4v10zM7 14l4 7a2 2 0 0 0 3-2l-1-5h6a2 2 0 0 0 2-2.3l-1.4-6A2 2 0 0 0 17.6 4H7"/>',
  star:'<path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z"/>',
  download:'<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check:'<path d="m5 12 5 5 9-10"/>', checkCircle:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  close:'<path d="M6 6l12 12M18 6 6 18"/>', menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  palette:'<path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  sparkles:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  graduation:'<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6"/>',
  award:'<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  school:'<path d="M3 21h18M5 21V10l7-5 7 5v11"/><path d="M10 21v-5h4v5M12 5V2h3"/>',
  userCheck:'<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 11l2 2 4-4"/>',
  userPlus:'<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M19 8v6M16 11h6"/>',
  teacher:'<rect x="9" y="3" width="12" height="9" rx="1"/><circle cx="6" cy="10" r="2.5"/><path d="M2 21v-3a4 4 0 0 1 8 0v3M9 14l4-3"/>',
  send:'<path d="m3 11 18-8-8 18-2-8z"/>',
  access:'<circle cx="12" cy="4.5" r="1.6"/><path d="M5 8l7 1.5L19 8M12 9.5V14l-3 7M12 14l3 7"/>',
  external:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  install:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 7v7M9 11l3 3 3-3"/>',
  pin:'<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  feedback:'<path d="M4 4h16v12H8l-4 4z"/><path d="M8 9h8M8 12h5"/>'
};
function I(n, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || P.info) + '</svg>'; }

/* الشعار: نجمة ثمانية + كتاب مفتوح + سهم صاعد (رسم أصلي للجهة الخيالية) */
function emblem(c) {
  c = c || 'var(--gold)';
  return '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="' + c + '" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">' +
    '<rect x="13" y="13" width="38" height="38" rx="4"/><rect x="13" y="13" width="38" height="38" rx="4" transform="rotate(45 32 32)"/>' +
    '<circle cx="32" cy="32" r="15.5" stroke-width="1.2" opacity=".8"/>' +
    '<path d="M20.5 41c3.6-1.8 7.6-1.8 11.5.6 3.9-2.4 7.9-2.4 11.5-.6V30.5c-3.6-1.8-7.6-1.8-11.5.6-3.9-2.4-7.9-2.4-11.5-.6z" stroke-width="2"/>' +
    '<path d="M32 31.1v10.5" stroke-width="1.6"/><path d="M32 27V18.5M28.4 22l3.6-3.6 3.6 3.6" stroke-width="2.2"/>' +
    '</g></svg>';
}

/* رسوم الفئات الخطية (64×64) */
var FIG = {
  boy:'<circle cx="22" cy="20" r="7"/><path d="M15 18.5c.5-5 3.4-7.5 7-7.5s6.5 2.5 7 7.5"/><path d="M16 15.5h12M17 13h10"/><path d="M8 60V43c0-8 6-13 14-13s14 5 14 13v17"/><path d="M22 30v9"/><circle cx="22" cy="40.5" r="1.5"/>',
  girl:'<path d="M37 22c0-6 4-10 9-10s9 4 9 10v6c0 6-4 10-9 10s-9-4-9-10z"/><path d="M41 23c0-3 2-5 5-5s5 2 5 5-2 6-5 6-5-3-5-6z"/><path d="M33 60l2-15c1-5 5-8 11-8s10 3 11 8l2 15"/>',
  bag:'<path d="M12 34l-3 18M32 34l3 18"/>',
  cap:'<path d="M10 11.5l12-5 12 5-12 5z"/><path d="M34 11.5v6"/>',
  board:'<rect x="34" y="6" width="26" height="17" rx="1.5"/><path d="M38 12h12M38 17h8"/>',
  child:'<circle cx="48" cy="34" r="5"/><path d="M40 60V50c0-5 3.5-8 8-8s8 3 8 8v10"/>',
  tie:'<path d="M22 30l-2 4 2 12 2-12z"/>',
  brief:'<rect x="40" y="44" width="18" height="13" rx="2"/><path d="M45 44v-3h8v3M40 50h18"/>',
  org:'<rect x="10" y="20" width="26" height="40" rx="1"/><path d="M15 27h4M27 27h4M15 35h4M27 35h4M15 43h4M27 43h4M20 60v-7h6v7"/><path d="M36 30l10-6 10 6v30H36"/><path d="M41 38h4M47 38h4M41 46h4M47 46h4"/><path d="M23 20v-6M20 14h6"/>'
};
var FIGS = { student:['boy','girl','bag'], graduate:['boy','girl','cap'], parent:['boy','child'], teacher:['girl','board','boy'], employee:['boy','tie','brief'], org:['org'] };
function fig(n) {
  var parts = FIGS[n] || ['boy'], s = '';
  parts.forEach(function (p) {
    var g = FIG[p];
    if (n === 'teacher' && p === 'boy') return;
    if (n === 'teacher' && p === 'girl') g = '<g transform="translate(-24 0)">' + FIG.girl + '</g>';
    if (n === 'parent' && p === 'boy') g = '<g transform="translate(2 -4) scale(1.05)">' + FIG.boy + '</g>';
    if (n === 'employee' && p === 'boy') g = '<g transform="translate(4 0)">' + FIG.boy + '</g>';
    if (n === 'employee' && p === 'tie') g = '<g transform="translate(4 0)">' + FIG.tie + '</g>';
    s += g;
  });
  return '<svg class="fig" viewBox="0 0 64 64" aria-hidden="true">' + s + '</svg>';
}

/* ---------- 2) أدوات ---------- */
var AR = '٠١٢٣٤٥٦٧٨٩';
var MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function fmtDate(iso) { var d = new Date(iso + 'T00:00:00'); return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }
function num(n) { return Number(n).toLocaleString('en-US'); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]; }); }
function norm(s) { return String(s).replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase(); }
var prefs = {}; try { prefs = JSON.parse(localStorage.getItem('ruqi:prefs') || '{}'); } catch (e) {}
function savePrefs() { try { localStorage.setItem('ruqi:prefs', JSON.stringify(prefs)); } catch (e) {} }
function toast(msg, ic) {
  var b = $('.toast-box'), t = document.createElement('div');
  t.className = 'toast'; t.innerHTML = I(ic || 'checkCircle') + '<span>' + msg + '</span>'; b.appendChild(t);
  setTimeout(function () { t.style.transition = 'opacity .4s'; t.style.opacity = 0; setTimeout(function () { t.remove(); }, 400); }, 2800);
}
function personaName(id) { var p = S.personas.filter(function (x) { return x.id === id; })[0]; return p ? p.title : ''; }
function catName(id) { var c = S.categories.filter(function (x) { return x.id === id; })[0]; return c ? c.title : ''; }

/* ---------- 3) الإطار ---------- */
function header() {
  var nav = S.nav.map(function (n, i) {
    if (n.href) return '<a class="nav-i" href="' + n.href + '" data-nav="' + n.href + '">' + n.label + '</a>';
    return '<button class="nav-i" type="button" aria-expanded="false" aria-controls="mega' + i + '" data-mega="' + i + '">' + n.label + '</button>';
  }).join('');
  var megas = S.nav.map(function (n, i) {
    if (!n.cols) return '';
    return '<div class="mega" id="mega' + i + '" style="--cols:' + n.cols.length + '" role="menu">' + n.cols.map(function (c) {
      return '<div><h4>' + c.title + '</h4>' + c.links.map(function (l) { return '<a class="mega-link" role="menuitem" href="' + l[1] + '"><span class="ib">' + I(l[2]) + '</span>' + l[0] + '</a>'; }).join('') + '</div>';
    }).join('') + '</div>';
  }).join('');
  var unread = S.notifications.filter(function (n) { return !n.read; }).length;
  return '<header class="hd" id="hd"><div class="wrap hd-in">' +
    '<button class="ic-btn burger" type="button" aria-label="القائمة" data-act="drawer">' + I('menu') + '</button>' +
    '<a class="logo" href="#/" aria-label="' + S.name + ' — الرئيسية">' + emblem() + '<span><b>' + S.name + '</b><small>' + S.latin + '</small></span></a>' +
    '<nav class="nav" aria-label="القائمة الرئيسية">' + nav + '</nav>' +
    '<div class="hd-tools">' +
      '<button class="ic-btn" type="button" aria-label="بحث" data-act="search">' + I('search') + '</button>' +
      '<div style="position:relative"><button class="ic-btn" type="button" aria-label="التنبيهات" data-act="notif">' + I('bell') + (unread ? '<span class="badge">' + unread + '</span>' : '') + '</button>' +
        '<div class="pop" id="notifPop"><h5>التنبيهات</h5>' + S.notifications.map(function (n) { return '<div class="pop-item' + (n.read ? ' read' : '') + '"><span class="dot"></span><div>' + n.t + '<small>' + n.s + '</small></div></div>'; }).join('') + '</div></div>' +
      '<button class="ic-btn" type="button" aria-label="الوضع الليلي أو النهاري" data-act="mode">' + I(document.documentElement.dataset.mode === 'light' ? 'moon' : 'sun') + '</button>' +
      '<button class="ic-btn hide-sm" type="button" aria-label="حجم الخط" data-act="size">' + I('access') + '</button>' +
      '<button class="ic-btn hide-sm" type="button" aria-label="English" data-act="lang">' + I('globe') + '</button>' +
      '<button class="btn-gold" type="button" data-act="login" id="loginBtn">' + I('shield') + '<span class="lbl">' + (prefs.user ? 'حسابي' : 'تسجيل الدخول') + '</span></button>' +
    '</div></div>' + megas + '</header>';
}
function footer() {
  return '<footer class="ft"><div class="wrap"><div class="ft-in">' +
    '<span class="ft-copy">' + S.name + ' ©' + S.year + '</span>' +
    '<a class="pill" href="#/library">' + I('link') + 'روابط تهمك</a>' +
    '<a class="pill" href="#/sitemap">' + I('sitemap') + 'خريطة الموقع</a>' +
    '<button class="pill" type="button" data-act="privacy">' + I('shield') + 'خصوصية الموقع</button>' +
    '<a class="pill" href="#/participate">' + I('feedback') + 'منصة «صدى» للمقترحات</a>' +
    '<a class="pill" href="#/contact">' + I('phone') + 'الرقم الموحد ' + S.hotline + '</a>' +
    '<button class="pill" type="button" data-act="install">' + I('install') + 'ثبّت التطبيق</button>' +
    '<div class="soc">' + ['youtube','facebook','x','instagram'].map(function (s) { return '<a href="#" data-act="social" aria-label="' + s + '">' + I(s) + '</a>'; }).join('') + '</div>' +
    '<a class="ft-mark" href="#/kit" title="دليل القالب">' + emblem('currentColor') + '<span>رُقيّ<br>2030</span></a>' +
    '</div><p class="demo-note">' + S.demoNote + ' · <a href="#/kit" style="text-decoration:underline">دليل القالب</a></p></div></footer>';
}
function shell() {
  document.body.innerHTML =
    '<a class="skip" href="#view">تخطَّ إلى المحتوى</a><canvas class="net" id="net" aria-hidden="true"></canvas>' + header() +
    '<main id="view" tabindex="-1"></main><div id="ftSlot"></div>' +
    '<button class="side-tab" type="button" data-act="rate">' + I('chart') + '<span>رأيك يهمنا</span></button>' +
    '<button class="fab" type="button" aria-label="المساعد الرقمي" data-act="chat">' + I('chat') + '</button>' +
    chatBox() + drawer() + searchOverlay() +
    '<div class="modal" id="modal" role="dialog" aria-modal="true"><div class="dlg" id="dlg"></div></div><div class="toast-box" aria-live="polite"></div>';
}
function drawer() {
  return '<div class="drawer" id="drawer"><div class="in"><div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;color:var(--brand-2)">' + emblem('var(--brand-2)').replace('<svg', '<svg width="44" height="44"') + '<b style="font-family:var(--font-brand);font-size:1.2rem">' + S.name + '</b><button class="ic-btn" style="margin-inline-start:auto;color:inherit" data-act="drawer" aria-label="إغلاق">' + I('close') + '</button></div>' +
    S.nav.map(function (n) {
      if (n.href) return '<a class="dl" href="' + n.href + '">' + n.label + I('chevL') + '</a>';
      return '<details><summary>' + n.label + I('chevL') + '</summary><div class="sub">' + n.cols.map(function (c) { return c.links.map(function (l) { return '<a href="' + l[1] + '">' + I(l[2]) + l[0] + '</a>'; }).join(''); }).join('') + '</div></details>';
    }).join('') + '<a class="dl" href="#/kit">دليل القالب ' + I('palette') + '</a></div></div>';
}
function searchOverlay() {
  return '<div class="search-ov" id="searchOv" role="dialog" aria-label="البحث"><div class="search-box"><div class="row">' + I('search') +
    '<input id="sq" type="search" placeholder="ابحث في الخدمات والأخبار والصفحات…" autocomplete="off"><button class="ic-btn" style="color:inherit" data-act="search" aria-label="إغلاق">' + I('close') + '</button></div>' +
    '<div class="search-res" id="sres"></div></div></div>';
}
function chatBox() {
  return '<div class="chat" id="chat" role="dialog" aria-label="المساعد الرقمي"><div class="chat-h">' + emblem('#fff').replace('<svg', '<svg width="36" height="36"') + '<div><b>مساعد رُقيّ</b><small>متصل الآن · ردود تجريبية</small></div><button data-act="chat" aria-label="إغلاق">' + I('close') + '</button></div>' +
    '<div class="chat-b" id="chatB"></div><div class="chat-q">' + S.chat.quick.map(function (q) { return '<button data-q="' + q + '">' + q + '</button>'; }).join('') + '</div>' +
    '<form class="chat-f" id="chatF"><input id="chatIn" placeholder="اكتب سؤالك…" aria-label="سؤالك"><button aria-label="إرسال">' + I('send') + '</button></form></div>';
}

/* ---------- 4) الصفحات ---------- */
function banner(title, sub, crumbs) {
  var c = '<a href="#/">الرئيسية</a>' + (crumbs || []).map(function (x) { return '<span class="sep">‹</span>' + (x[1] ? '<a href="' + x[1] + '">' + x[0] + '</a>' : '<span>' + x[0] + '</span>'); }).join('');
  return '<section class="banner"><canvas aria-hidden="true"></canvas><div class="wrap"><nav class="crumbs" aria-label="مسار التنقل">' + c + '</nav><h1>' + title + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div></section>';
}
function helpful() { return '<div class="helpful" id="helpful"><b>هل كانت هذه الصفحة مفيدة؟</b><div class="yn"><button data-act="helpful">' + I('thumbUp') + 'نعم</button><button data-act="helpful">' + I('thumbDown') + 'لا</button></div></div>'; }
function inner(html) { return '<section class="inner-page"><div class="wrap">' + html + helpful() + '</div></section>'; }

var R = {};
R.home = function () {
  var sl = S.slides.map(function (s, i) {
    return '<a class="slide' + (i ? '' : ' on') + '" href="' + s.href + '" aria-hidden="' + (i ? 'true' : 'false') + '" tabindex="' + (i ? -1 : 0) + '"><img src="' + s.img + '" alt="" ' + (i ? 'loading="lazy"' : 'fetchpriority="high"') + '><div class="slide-cap"><span class="kicker">' + s.kicker + '</span><h2>' + s.title + '</h2><p>' + s.sub + '</p></div></a>';
  }).join('');
  var news = S.news.slice(0, 3).map(function (n) {
    return '<a class="nm" href="#/news/' + n.id + '"><div><b>' + n.t + '</b><div class="meta">' + I('calendar') + fmtDate(n.date) + '</div></div><img src="' + n.img + '" alt="" loading="lazy"></a>';
  }).join('');
  var personas = S.personas.map(function (p) {
    return '<a class="persona panel" href="#/services?p=' + p.id + '"><div><b>' + p.title + '</b><small>' + p.sub + '</small></div>' + fig(p.fig) + '</a>';
  }).join('');
  var quick = S.quick.map(function (q) { return '<a class="qt panel rv" href="' + q[3] + '"><span class="ib">' + I(q[2]) + '</span><b>' + q[0] + '</b><small>' + q[1] + '</small></a>'; }).join('');
  var stats = S.stats.map(function (s) { return '<div class="stat panel rv">' + I(s[2]) + '<b data-count="' + s[0] + '">0</b><span>' + s[1] + '</span></div>'; }).join('');
  var ev = S.events.slice(0, 3).map(evCard).join('');
  return '<section class="home"><div class="wrap">' +
    '<div class="home-grid">' +
      '<div class="hero" id="hero" aria-roledescription="carousel" aria-label="أبرز المستجدات">' + sl +
        '<div class="dots" role="tablist">' + S.slides.map(function (s, i) { return '<button type="button" role="tab" aria-label="الشريحة ' + (i + 1) + '"' + (i ? '' : ' class="on"') + ' data-i="' + i + '"></button>'; }).join('') + '</div>' +
        '<div class="ctrls"><button class="cbtn" type="button" data-sl="prev" aria-label="السابق">' + I('chevR') + '</button><span class="ctr" id="slCtr">1 / ' + S.slides.length + '</span><button class="cbtn" type="button" data-sl="next" aria-label="التالي">' + I('chevL') + '</button><button class="cbtn" type="button" data-sl="pause" aria-label="إيقاف مؤقت">' + I('pause') + '</button></div>' +
        '<div class="prog"><i id="slProg"></i></div></div>' +
      '<aside class="side panel">' +
        '<div class="sec-h"><h3>' + I('megaphone') + 'الإعلانات</h3><a class="all" href="#/announcements">كل الإعلانات ' + I('arrowL') + '</a></div>' +
        '<div class="ann" id="ann" aria-live="polite"><span class="bell">' + I('bell') + '</span><div><p id="annT"></p><span class="tag" id="annTag"></span></div></div>' +
        '<div class="ctrls side-ctrls"><button class="cbtn" type="button" data-an="prev" aria-label="السابق">' + I('chevR') + '</button><span class="ctr" id="anCtr"></span><button class="cbtn" type="button" data-an="next" aria-label="التالي">' + I('chevL') + '</button><button class="cbtn" type="button" data-an="pause" aria-label="إيقاف مؤقت">' + I('pause') + '</button></div>' +
        '<div class="sec-h" style="margin-top:6px"><h3>' + I('news') + 'آخر الأخبار</h3><a class="all" href="#/news">كل الأخبار ' + I('arrowL') + '</a></div>' +
        '<div class="news-mini">' + news + '</div>' +
      '</aside></div>' +
    '<div class="personas">' + personas + '</div></div></section>' +
    '<section class="sec"><div class="wrap"><div class="sec-title rv"><div><h2>الخدمات الأكثر طلبًا</h2><p>وصول سريع لأكثر الخدمات استخدامًا هذا الشهر</p></div><a class="all" href="#/services">دليل الخدمات ' + I('arrowL') + '</a></div><div class="quick">' + quick + '</div></div></section>' +
    '<section class="sec"><div class="wrap"><div class="sec-title rv"><div><h2>التعليم بالأرقام</h2><p>مؤشرات العام الدراسي 2026/2027 (بيانات وهمية)</p></div><a class="all" href="#/opendata">البيانات المفتوحة ' + I('arrowL') + '</a></div><div class="stats">' + stats + '</div></div></section>' +
    '<section class="sec"><div class="wrap"><div class="sec-title rv"><div><h2>الفعاليات القادمة</h2><p>تقويم الهيئة للأسابيع المقبلة</p></div><a class="all" href="#/events">كل الفعاليات ' + I('arrowL') + '</a></div><div class="events">' + ev + '</div></div></section>' +
    '<section class="sec" style="padding-bottom:10px"><div class="wrap"><div class="sec-title rv"><div><h2>منصات وروابط</h2></div></div><div class="links rv">' + S.links.map(function (l) { return '<a class="pill" href="#/services">' + I(l[1]) + l[0] + '</a>'; }).join('') + '</div></div></section>';
};
function evCard(e) { return '<div class="ev panel rv"><div class="date"><b>' + e.d + '</b><small>' + e.m + '</small></div><div><h4>' + e.t + '</h4><div class="meta">' + I('pin') + e.p + '</div><div class="meta">' + I('clock') + e.time + '</div></div></div>'; }

R.services = function (q) {
  var p = q.p || 'all', c = q.c || '', term = q.q || '', page = +(q.page || 1), per = 9;
  var list = S.services.filter(function (s) {
    return (p === 'all' || s.p.indexOf(p) > -1) && (!c || s.c === c) && (!term || norm(s.t + ' ' + s.d).indexOf(norm(term)) > -1);
  });
  var pages = Math.max(1, Math.ceil(list.length / per)); page = Math.min(page, pages);
  var title = p === 'all' ? 'دليل الخدمات' : 'خدمات ' + personaName(p);
  var base = S.services.filter(function (s) { return p === 'all' || s.p.indexOf(p) > -1; });
  var tabs = '<div class="tabs" style="margin-bottom:22px">' + [['all','الكل']].concat(S.personas.map(function (x) { return [x.id, x.title]; })).map(function (t) { return '<button type="button" class="' + (t[0] === p ? 'on' : '') + '" data-go="' + qs({ p: t[0] }) + '">' + t[1] + '</button>'; }).join('') + '</div>';
  var folders = S.categories.map(function (k) {
    var n = base.filter(function (s) { return s.c === k.id; }).length;
    return '<button type="button" class="folder' + (c === k.id ? ' on' : '') + '" data-go="' + qs({ p: p, c: c === k.id ? '' : k.id, q: term }) + '"><span class="ib">' + I(k.icon) + '</span><span><b>' + k.title + '</b><small>' + n + ' خدمة</small></span></button>';
  }).join('');
  var cards = list.slice((page - 1) * per, page * per).map(function (s) {
    return '<a class="card rv" href="#/service/' + s.id + '"><h3>' + s.t + '</h3><p>' + s.d + '</p><div class="foot"><span class="chip">' + I('clock') + s.time + '</span><span class="chip' + (s.fee === 'مجانية' ? ' ok' : '') + '">' + s.fee + '</span></div></a>';
  }).join('') || '<div class="empty">' + I('search') + '<p>لا توجد خدمات مطابقة. جرّب كلمة أخرى.</p></div>';
  var pager = pages > 1 ? '<div class="pager">' + Array.apply(null, Array(pages)).map(function (_, i) { return '<button type="button" class="' + (i + 1 === page ? 'on' : '') + '" data-go="' + qs({ p: p, c: c, q: term, page: i + 1 }) + '">' + (i + 1) + '</button>'; }).join('') + '</div>' : '';
  return banner(title, 'خدمات الهيئة وإجراءاتها، بشروطها ومستنداتها ومدة إنجازها.', [['دليل الخدمات', '#/services']].concat(p !== 'all' ? [[personaName(p)]] : [])) +
    inner(tabs + '<form class="toolbar" id="svcSearch"><label class="searchbar">' + I('search') + '<input name="q" value="' + esc(term) + '" placeholder="ابحث في الخدمات" aria-label="ابحث في الخدمات"></label><button class="btn-dark">بحث</button><span class="count">' + list.length + ' خدمة</span></form>' +
      '<div class="h-sec">' + I('folder') + 'الأقسام <span class="n">' + S.categories.length + '</span></div><div class="folders">' + folders + '</div>' +
      '<div class="h-sec">' + I('file') + 'الخدمات <span class="n">' + list.length + '</span></div><div class="grid">' + cards + '</div>' + pager);
};
function qs(o) { var a = []; for (var k in o) if (o[k] && o[k] !== 'all' || (k === 'p' && o[k] === 'all' && false)) a.push(k + '=' + encodeURIComponent(o[k])); return '#/services' + (a.length ? '?' + a.join('&') : ''); }

R.service = function (q, id) {
  var s = S.services.filter(function (x) { return x.id === +id; })[0]; if (!s) return R.notfound();
  var docs = ['نسخة من البطاقة الشخصية أو الهوية الرقمية', 'صورة شخصية حديثة بخلفية بيضاء', s.c === 'admin' ? 'خطاب الطلب موقّعًا من الجهة' : 'آخر شهادة دراسية أو بيان النتيجة'];
  var steps = ['تسجيل الدخول إلى البوابة بالهوية الرقمية', 'تعبئة نموذج الطلب ورفع المستندات', 'مراجعة الطلب من الجهة المختصة', 'إشعار بالنتيجة عبر الرسائل والبريد', 'استلام المخرج إلكترونيًا موثّقًا برمز تحقق'];
  return banner(s.t, catName(s.c), [['دليل الخدمات', '#/services'], [catName(s.c), '#/services?c=' + s.c]]) +
    inner('<div class="svc"><div><div class="box"><h3>' + I('info') + 'وصف الخدمة</h3><p style="margin:0;color:var(--text-2)">' + s.d + '</p></div>' +
      '<div class="box"><h3>' + I('layers') + 'خطوات الحصول على الخدمة</h3><ol class="steps">' + steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></div>' +
      '<div class="box"><h3>' + I('file') + 'المستندات المطلوبة</h3><ul class="checks">' + docs.map(function (x) { return '<li>' + I('check') + x + '</li>'; }).join('') + '</ul></div></div>' +
      '<aside><div class="box"><h3>' + I('clock') + 'بطاقة الخدمة</h3><ul class="facts"><li><span>مدة الإنجاز</span><b>' + s.time + '</b></li><li><span>الرسوم</span><b>' + s.fee + '</b></li><li><span>القناة</span><b>البوابة والتطبيق</b></li><li><span>المستفيدون</span><b>' + s.p.map(personaName).join('، ') + '</b></li></ul>' +
      '<button class="btn-gold" type="button" data-act="start" data-id="' + s.id + '" style="width:100%;justify-content:center;margin-top:14px">' + I('arrowL') + 'ابدأ الخدمة</button>' +
      '<button class="btn-line" type="button" data-act="print" style="width:100%;justify-content:center;margin-top:10px">' + I('print') + 'طباعة دليل الخدمة</button></div>' +
      '<div class="box"><h3>' + I('phone') + 'للاستفسار</h3><p style="margin:0;color:var(--text-2)">الرقم الموحد <b>' + S.hotline + '</b><br>أو عبر <a href="#" data-act="chat" style="text-decoration:underline">المساعد الرقمي</a></p></div></aside></div>');
};

R.news = function (q) {
  var c = q.c || 'all', page = +(q.page || 1), per = 6;
  var list = S.news.filter(function (n) { return c === 'all' || n.c === c; });
  var pages = Math.max(1, Math.ceil(list.length / per)); page = Math.min(page, pages);
  var tabs = '<div class="toolbar"><div class="tabs">' + S.newsCats.map(function (t) { return '<button type="button" class="' + (t[0] === c ? 'on' : '') + '" data-go="#/news' + (t[0] === 'all' ? '' : '?c=' + t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div><span class="count">' + list.length + ' خبرًا</span></div>';
  var cards = list.slice((page - 1) * per, page * per).map(newsCard).join('');
  var pager = pages > 1 ? '<div class="pager">' + Array.apply(null, Array(pages)).map(function (_, i) { return '<button type="button" class="' + (i + 1 === page ? 'on' : '') + '" data-go="#/news?' + (c !== 'all' ? 'c=' + c + '&' : '') + 'page=' + (i + 1) + '">' + (i + 1) + '</button>'; }).join('') + '</div>' : '';
  var cn = S.newsCats.filter(function (x) { return x[0] === c; })[0];
  return banner(c === 'all' ? 'المركز الإعلامي' : cn[1], 'آخر أخبار الهيئة ومديرياتها وقصص النجاح من الميدان.', [['المركز الإعلامي', '#/news']]) + inner(tabs + '<div class="grid">' + cards + '</div>' + pager);
};
function newsCard(n) { return '<a class="card ncard rv" href="#/news/' + n.id + '"><div class="imw"><img src="' + n.img + '" alt="" loading="lazy"></div><div class="bd"><span class="chip" style="align-self:flex-start">' + I('tag') + catLabel(n.c) + '</span><h3>' + n.t + '</h3><div class="meta">' + I('calendar') + fmtDate(n.date) + ' &nbsp; ' + I('eye') + num(n.views) + ' مشاهدة</div></div></a>'; }
function catLabel(c) { var x = S.newsCats.filter(function (k) { return k[0] === c; })[0]; return x ? x[1] : ''; }

R.article = function (q, id) {
  var n = S.news.filter(function (x) { return x.id === +id; })[0]; if (!n) return R.notfound();
  var rel = S.news.filter(function (x) { return x.id !== n.id; }).slice(0, 3).map(newsCard).join('');
  return banner(catLabel(n.c), '', [['المركز الإعلامي', '#/news'], [catLabel(n.c), '#/news?c=' + n.c]]) +
    inner('<article class="article"><img class="cover" src="' + n.img + '" alt=""><div class="bd"><span class="chip">' + I('tag') + catLabel(n.c) + '</span><h1>' + n.t + '</h1>' +
      '<div class="meta">' + I('calendar') + fmtDate(n.date) + ' &nbsp; ' + I('eye') + num(n.views) + ' مشاهدة</div>' +
      '<p class="lead">' + n.lead + '</p><div class="txt">' + n.body.map(function (p) { return '<p>' + p + '</p>'; }).join('') + (n.sub || []).map(function (s) { return '<h4>' + s[0] + '</h4><p>' + s[1] + '</p>'; }).join('') + '</div>' +
      '<div class="share"><span class="lbl">' + I('share') + 'مشاركة</span>' + [['whatsapp','واتساب'],['x','إكس'],['facebook','فيسبوك'],['telegram','تيليجرام'],['link','نسخ الرابط'],['print','طباعة']].map(function (s) { return '<button type="button" data-share="' + s[0] + '" aria-label="' + s[1] + '">' + I(s[0]) + '</button>'; }).join('') + '</div></div></article>' +
      '<div class="back"><a href="#/news">' + I('arrowR') + 'العودة إلى المركز الإعلامي</a></div>' +
      '<div class="h-sec" style="margin-top:34px">' + I('news') + 'أخبار ذات صلة</div><div class="grid">' + rel + '</div>');
};

R.announcements = function () {
  return banner('الإعلانات والتعاميم', 'إعلانات الهيئة الرسمية مرتبة من الأحدث.', [['المركز الإعلامي', '#/news'], ['الإعلانات']]) +
    inner('<div class="grid">' + S.announcements.map(function (a) { return '<div class="card rv"><span class="chip" style="align-self:flex-start">' + I('megaphone') + a.type + '</span><h3>' + a.text + '</h3><div class="foot"><span class="meta">' + I('calendar') + fmtDate(a.date) + '</span></div></div>'; }).join('') + '</div>');
};
R.events = function () { return banner('الفعاليات', 'تقويم فعاليات الهيئة ومواعيد العام الدراسي.', [['المركز الإعلامي', '#/news'], ['الفعاليات']]) + inner('<div class="events" style="--panel:var(--card);--line-2:var(--line)">' + S.events.map(evCard).join('') + '</div>'); };

R.about = function (q, sub) {
  var A = S.about;
  var org = '<div class="org"><div class="org-row"><div class="org-n top">' + A.org[0][0] + '</div></div><div class="org-row">' + A.org[1].map(function (o) { return '<div class="org-n">' + o[0] + '<small>' + o[1] + '</small></div>'; }).join('') + '</div><div class="org-row">' + A.org[2].map(function (o) { return '<div class="org-n">' + o[0] + '<small>' + o[1] + '</small></div>'; }).join('') + '</div></div>';
  var html = '<div class="vm">' + [['target','الرؤية',A.vision],['flag','الرسالة',A.mission],['award','الهدف العام',A.goal]].map(function (x) { return '<div class="box rv"><h3>' + I(x[0]) + x[1] + '</h3><p>' + x[2] + '</p></div>'; }).join('') + '</div>' +
    '<div class="box rv"><h3>' + I('sparkles') + 'قيمنا</h3><div class="values">' + A.values.map(function (v) { return '<span class="pill">' + I('check') + v + '</span>'; }).join('') + '</div></div>' +
    '<div class="h-sec" id="org" style="margin-top:30px">' + I('layers') + 'الهيكل التنظيمي</div><div class="box rv">' + org + '</div>' +
    '<div class="h-sec" id="leaders" style="margin-top:30px">' + I('users') + 'القيادات</div><div class="lead-cards">' + A.leaders.map(function (l) { return '<div class="box person rv"><div class="avatar">' + l[1] + '</div><b>' + l[0] + '</b><div class="meta" style="justify-content:center">اسم وهمي</div></div>'; }).join('') + '</div>' +
    '<div class="h-sec" id="history" style="margin-top:30px">' + I('clock') + 'مسيرة الهيئة</div><div class="box rv"><div class="timeline">' + A.history.map(function (h) { return '<div class="tl"><b>' + h[0] + '</b><span>' + h[1] + '</span></div>'; }).join('') + '</div></div>';
  setTimeout(function () { if (sub) { var el = document.getElementById(sub); if (el) el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); } }, 350);
  return banner('عن الهيئة', 'جهة تعليمية خيالية تشرف على التعليم المدرسي والعالي في خمسة أقاليم.', [['الهيئة']]) + inner(html);
};
R.offices = function () {
  return banner('المديريات ومكاتب الخدمة', 'خمس مديريات إقليمية و٢٤ مكتب خدمة.', [['الهيئة', '#/about'], ['المديريات']]) +
    inner('<div class="grid">' + S.offices.map(function (o, i) { return '<div class="card rv"><span class="chip" style="align-self:flex-start">' + I('map') + 'مديرية</span><h3>المديرية العامة للتعليم ب' + o + '</h3><p>' + (3 + i) + ' مكاتب خدمة · ' + (180 + i * 37) + ' مدرسة</p><div class="foot"><span class="chip">' + I('clock') + '٧:٣٠ ص – ٢:٣٠ م</span><span class="chip">' + I('phone') + S.hotline + '</span></div></div>'; }).join('') + '</div>');
};
R.opendata = function () {
  var D = S.opendata;
  var charts = D.charts.map(function (c) { var mx = Math.max.apply(null, c.v.map(function (v) { return v[1]; })); return '<div class="box rv"><h3>' + I('chart') + c.t + '</h3><div class="bars">' + c.v.map(function (v) { return '<div class="b"><em>' + v[1] + '</em><i data-h="' + Math.round(v[1] / mx * 100) + '"></i><span>' + v[0] + '</span></div>'; }).join('') + '</div></div>'; }).join('');
  var sets = '<div class="box rv" style="margin-top:16px"><h3>' + I('layers') + 'مجموعات البيانات</h3>' + D.sets.map(function (s) { return '<div class="ds"><span class="ib">' + I(s[2]) + '</span><div><b>' + s[0] + '</b><small>' + s[1] + '</small></div><button class="btn-line" type="button" data-act="dl">' + I('download') + 'تنزيل</button></div>'; }).join('') + '</div>';
  return banner('البيانات المفتوحة', 'بيانات ومؤشرات التعليم متاحة للباحثين والمهتمين (أرقام وهمية).', [['البيانات المفتوحة']]) + inner('<div class="data-grid">' + charts + '</div>' + sets);
};
R.participate = function () {
  var p = S.polls[0];
  return banner('المشاركة الرقمية', 'شاركنا رأيك ومقترحاتك لتطوير التعليم.', [['المشاركة الرقمية']]) +
    inner('<div class="data-grid"><div class="box rv"><h3>' + I('chart') + 'استطلاع الرأي</h3><p style="margin:0 0 12px;font-weight:700">' + p.q + '</p><div class="poll" id="poll">' + p.o.map(function (o) { return '<button type="button" data-v="' + o[1] + '"><i></i><span>' + o[0] + '</span><span class="pc"></span></button>'; }).join('') + '</div></div>' +
      '<div class="box rv"><h3>' + I('feedback') + 'منصة «صدى» للمقترحات</h3><form class="form" data-form="مقترحك"><label>نوع المشاركة<select><option>مقترح</option><option>شكوى</option><option>شكر</option></select></label><label>الفئة<select>' + S.personas.map(function (x) { return '<option>' + x.title + '</option>'; }).join('') + '</select></label><label class="full">نص المشاركة<textarea required placeholder="اكتب مقترحك هنا…"></textarea></label><button class="btn-dark full">' + I('send') + 'إرسال</button></form></div></div>');
};
R.contact = function () {
  var map = '<svg viewBox="0 0 400 260" aria-label="خريطة الأقاليم (رسم توضيحي)"><defs><linearGradient id="mg" x1="0" x2="1"><stop offset="0" stop-color="var(--brand-2)"/><stop offset="1" stop-color="var(--brand-3)"/></linearGradient></defs>' +
    '<path d="M60 40 L170 20 L230 60 L330 50 L370 120 L320 200 L220 235 L130 215 L50 170 L30 100Z" fill="url(#mg)" opacity=".9"/>' +
    '<path d="M170 20 L190 120 L130 215 M190 120 L370 120 M190 120 L30 100 M190 120 L320 200" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none"/>' +
    [[110,70,'الشمال'],[290,85,'الساحل'],[100,160,'الواحات'],[270,180,'الجبل'],[190,135,'الصحراء']].map(function (r) { return '<g><circle cx="' + r[0] + '" cy="' + r[1] + '" r="6" fill="var(--gold)"/><text x="' + r[0] + '" y="' + (r[1] - 12) + '" fill="#fff" font-size="13" font-weight="700" text-anchor="middle">' + r[2] + '</text></g>'; }).join('') + '</svg>';
  return banner('تواصل معنا', 'نسعد بخدمتك عبر القنوات الرقمية والمكاتب.', [['تواصل معنا']]) +
    inner('<div class="svc"><div class="box rv"><h3>' + I('mail') + 'راسلنا</h3><form class="form" data-form="رسالتك"><label>الاسم<input required></label><label>رقم الهاتف<input inputmode="tel" placeholder="اختياري"></label><label class="full">الموضوع<select><option>استفسار عن خدمة</option><option>ملاحظة على الموقع</option><option>أخرى</option></select></label><label class="full">الرسالة<textarea required></textarea></label><button class="btn-dark full">' + I('send') + 'إرسال</button></form></div>' +
      '<aside><div class="box rv"><h3>' + I('phone') + 'قنوات التواصل</h3><ul class="facts"><li><span>الرقم الموحد</span><b>' + S.hotline + '</b></li><li><span>ساعات العمل</span><b>٧:٣٠ ص – ٢:٣٠ م</b></li><li><span>الخدمات الرقمية</span><b>٢٤ ساعة</b></li></ul></div><div class="box rv"><h3>' + I('map') + 'المديريات</h3><div class="map">' + map + '</div><a class="btn-line" href="#/offices" style="margin-top:12px">' + I('building') + 'كل المديريات</a></div></aside></div>');
};
R.library = function () {
  return banner('المكتبة والإصدارات', 'التقارير والأدلة والوثائق الرسمية (ملفات وهمية).', [['المكتبة']]) +
    inner('<div class="grid">' + S.library.map(function (l) { return '<div class="card rv"><span class="chip" style="align-self:flex-start">' + I(l[2]) + l[1] + '</span><h3>' + l[0] + '</h3><div class="foot"><button class="btn-line" type="button" data-act="dl">' + I('download') + 'تنزيل PDF</button></div></div>'; }).join('') + '</div>');
};
R.sitemap = function () {
  var cols = S.nav.map(function (n) { return '<div class="box"><h3>' + n.label + '</h3><ul>' + (n.cols ? n.cols.map(function (c) { return c.links.map(function (l) { return '<li><a href="' + l[1] + '">' + l[0] + '</a></li>'; }).join(''); }).join('') : '<li><a href="' + n.href + '">' + n.label + '</a></li>') + '</ul></div>'; }).join('');
  return banner('خريطة الموقع', '', [['خريطة الموقع']]) + inner('<div class="sitemap">' + cols + '<div class="box"><h3>القالب</h3><ul><li><a href="#/kit">دليل القالب والمكوّنات</a></li></ul></div></div>');
};
R.notfound = function () { return banner('الصفحة غير موجودة', 'ربما نُقلت الصفحة أو تغيّر رابطها.', [['خطأ 404']]) + inner('<div class="empty"><a class="btn-dark" href="#/">العودة إلى الرئيسية</a></div>'); };

/* دليل القالب: الرموز والمكوّنات وطريقة إعادة الاستخدام */
R.kit = function () {
  var sw = [['--brand-1','كحلي التدرّج'],['--brand-2','الأزرق البحري'],['--brand-3','الفيروزي'],['--gold','زر الدعوة'],['--gold-soft','تدرّج العناوين'],['--signal','الشارة'],['--ok','نجاح'],['--brand-ink','الأزرار الداكنة']];
  var brands = [['ruqi','رُقيّ','#0B5A73'],['sand','رمل','#6B2236'],['olive','زيتون','#1F5132']];
  var cur = document.documentElement.dataset.brand || 'ruqi';
  var comps = [
    ['الرأس والقائمة الضخمة', '.hd · .nav-i · .mega · .mega-link · .ic-btn · .badge · .btn-gold', 'data.js ← nav (روابط أو أعمدة)'],
    ['الشريحة الكبرى', '.hero · .slide · .slide-cap · .ctrls · .dots · .prog', 'data.js ← slides'],
    ['لوحة الإعلانات والأخبار', '.panel.side · .sec-h · .ann · .news-mini · .nm', 'data.js ← announcements, news'],
    ['بطاقات الفئات', '.personas · .persona + رسم fig()', 'data.js ← personas'],
    ['شريط الصفحة الداخلية', '.banner · .crumbs (بشبكة نقاط متحركة)', 'banner(عنوان، وصف، مسار)'],
    ['دليل الخدمات', '.toolbar · .searchbar · .folders · .grid · .card · .pager', 'data.js ← services, categories'],
    ['المقال', '.article · .lead · .share · .back', 'data.js ← news'],
    ['بطاقة الخدمة', '.svc · .box · .steps · .checks · .facts', 'R.service'],
    ['التذييل', '.ft · .pill · .soc · .ft-mark', 'footer()'],
    ['العناصر العائمة', '.side-tab · .fab · .chat · .toast · .modal · .search-ov', 'تعمل تلقائيًا']
  ];
  return banner('دليل القالب', 'كل ما تحتاجه لبناء موقع جديد بهذا الأسلوب: الألوان، الخطوط، المكوّنات وطريقة النسخ.', [['دليل القالب']]) +
    inner('<div class="box rv"><h3>' + I('palette') + 'الهوية اللونية (جرّب)</h3><div class="brand-pick">' + brands.map(function (b) { return '<button type="button" class="' + (b[0] === cur ? 'on' : '') + '" data-brand="' + b[0] + '"><i style="background:' + b[2] + '"></i>' + b[1] + '</button>'; }).join('') + '<button type="button" data-act="mode">' + I('sun') + 'ليلي / نهاري</button></div><p style="color:var(--text-2);margin:12px 0 0">الهوية تُحفظ على هذا الجهاز وتنطبق على كل الصفحات. كل هوية ثمانية متغيرات فقط في theme.css.</p></div>' +
      '<div class="box rv"><h3>' + I('grid') + 'الألوان (متغيرات CSS)</h3><div class="swatches">' + sw.map(function (s) { return '<div class="sw"><i style="background:var(' + s[0] + ')"></i><div><b>' + s[1] + '</b><code>' + s[0] + '</code></div></div>'; }).join('') + '</div></div>' +
      '<div class="box rv"><h3>' + I('edit') + 'الخطوط</h3><p style="margin:0 0 6px;font-family:var(--font-brand);font-size:2rem;color:var(--brand-3)">' + S.name + '</p><p style="margin:0;color:var(--text-2)">شعار الجهة: <b>Aref Ruqaa</b> · النصوص: <b>Tajawal</b> (400، 500، 700، 800). العناوين الكبرى بتدرّج ذهبي <code>.slide-cap h2</code>.</p></div>' +
      '<div class="box rv"><h3>' + I('layers') + 'عيّنة مكوّنات حيّة</h3><div class="kit-demo" data-mode="dark"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><button class="btn-gold" type="button">' + I('shield') + 'زر ذهبي</button><span class="pill">' + I('link') + 'كبسولة</span><span class="chip">' + I('clock') + 'شارة</span><button class="cbtn" type="button">' + I('chevL') + '</button></div><div class="personas" style="grid-template-columns:repeat(3,1fr);margin-top:14px">' + S.personas.slice(0, 3).map(function (p) { return '<div class="persona panel"><div><b>' + p.title + '</b><small>' + p.sub + '</small></div>' + fig(p.fig) + '</div>'; }).join('') + '</div><div class="ann" style="margin-top:14px"><span class="bell">' + I('bell') + '</span><div><p>بطاقة إعلان بجرس يهتز كل بضع ثوانٍ.</p><span class="tag">إعلان</span></div></div></div></div>' +
      '<div class="box rv"><h3>' + I('file') + 'خريطة المكوّنات</h3><ul class="facts">' + comps.map(function (c) { return '<li><span><b style="color:var(--card-text)">' + c[0] + '</b><br><code style="direction:ltr;display:inline-block">' + c[1] + '</code></span><b style="font-weight:500;color:var(--text-2);text-align:left">' + c[2] + '</b></li>'; }).join('') + '</ul></div>' +
      '<div class="box rv"><h3>' + I('sparkles') + 'لبناء موقع جديد بهذا الأسلوب</h3><ol class="steps"><li>انسخ المجلد كاملًا باسم الموقع الجديد.</li><li>غيّر <b>data.js</b>: الاسم، القوائم، الشرائح، الأخبار، الخدمات.</li><li>غيّر هوية الألوان في <b>theme.css</b> أو أضف <code>[data-brand="..."]</code>.</li><li>استبدل الشعار في دالة <code>emblem()</code> والصور في <b>img/</b>.</li><li>حدّث العنوان ووسوم المعاينة في <b>index.html</b> والاسم في <b>manifest</b> و<b>sw.js</b>.</li></ol>' +
      '<pre class="code">&lt;html lang="ar" dir="rtl" data-mode="dark" data-brand="ruqi"&gt;\n&lt;link rel="stylesheet" href="theme.css"&gt;  &lt;!-- الرموز --&gt;\n&lt;link rel="stylesheet" href="ui.css"&gt;     &lt;!-- المكوّنات --&gt;\n&lt;script src="data.js"&gt;&lt;/script&gt;          &lt;!-- المحتوى --&gt;\n&lt;script src="app.js"&gt;&lt;/script&gt;           &lt;!-- الصفحات والتفاعل --&gt;</pre></div>');
};

var ROUTES = [
  [/^$/, 'home'], [/^services$/, 'services'], [/^service\/(\d+)$/, 'service'], [/^news$/, 'news'], [/^news\/(\d+)$/, 'article'],
  [/^announcements$/, 'announcements'], [/^events$/, 'events'], [/^about(?:\/(\w+))?$/, 'about'], [/^offices$/, 'offices'],
  [/^opendata$/, 'opendata'], [/^participate$/, 'participate'], [/^contact$/, 'contact'], [/^library$/, 'library'], [/^sitemap$/, 'sitemap'], [/^kit$/, 'kit']
];
var TITLES = { services:'دليل الخدمات', news:'المركز الإعلامي', announcements:'الإعلانات', events:'الفعاليات', about:'عن الهيئة', offices:'المديريات', opendata:'البيانات المفتوحة', participate:'المشاركة الرقمية', contact:'تواصل معنا', library:'المكتبة', sitemap:'خريطة الموقع', kit:'دليل القالب' };
var timers = [];
function route() {
  timers.forEach(clearInterval); timers = [];
  var h = location.hash.replace(/^#\/?/, ''), qi = h.indexOf('?'), path = qi > -1 ? h.slice(0, qi) : h, q = {};
  if (qi > -1) h.slice(qi + 1).split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) q[p[0]] = decodeURIComponent(p[1] || ''); });
  var name = 'notfound', arg;
  for (var i = 0; i < ROUTES.length; i++) { var m = path.match(ROUTES[i][0]); if (m) { name = ROUTES[i][1]; arg = m[1]; break; } }
  var v = $('#view');
  v.innerHTML = R[name](q, arg); v.className = 'view-enter'; void v.offsetWidth;
  $('#ftSlot').innerHTML = footer();
  document.body.dataset.page = name;
  document.title = (name === 'home' ? S.portal : (TITLES[name] || (name === 'article' ? 'خبر' : name === 'service' ? 'خدمة' : 'صفحة')) + ' · ' + S.name);
  $$('.nav-i').forEach(function (a) { a.classList.toggle('on', !!a.dataset.nav && location.hash.indexOf(a.dataset.nav) === 0); });
  closeAll();
  if (!q.keep) window.scrollTo(0, 0);
  if (name === 'home') { initHero(); initAnn(); }
  $$('.banner canvas').forEach(function (c) { net(c, true); });
  reveal(); counters(); bars();
  var f = $('#svcSearch'); if (f) f.onsubmit = function (e) { e.preventDefault(); location.hash = qs({ p: q.p, c: q.c, q: f.q.value.trim() }); };
  var poll = $('#poll'); if (poll) poll.onclick = function (e) { var b = e.target.closest('button'); if (!b || poll.dataset.done) return; poll.dataset.done = 1; $$('button', poll).forEach(function (x) { x.querySelector('i').style.width = x.dataset.v + '%'; x.querySelector('.pc').textContent = x.dataset.v + '٪'; }); toast('شكرًا، سُجّل صوتك'); };
  $$('form[data-form]').forEach(function (fm) { fm.onsubmit = function (e) { e.preventDefault(); toast('استُلمت ' + fm.dataset.form + ' برقم RQ-' + Math.floor(100000 + Math.random() * 899999) + ' (تجريبي)'); fm.reset(); }; });
}

/* ---------- 5) المكوّنات التفاعلية ---------- */
function initHero() {
  var hero = $('#hero'); if (!hero) return;
  var slides = $$('.slide', hero), dots = $$('.dots button', hero), i = 0, paused = false, t0 = Date.now(), DUR = 6500, prog = $('#slProg');
  function go(n) {
    i = (n + slides.length) % slides.length; t0 = Date.now();
    slides.forEach(function (s, k) { s.classList.toggle('on', k === i); s.setAttribute('aria-hidden', k !== i); s.tabIndex = k === i ? 0 : -1; });
    dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
    $('#slCtr').textContent = (i + 1) + ' / ' + slides.length;
  }
  hero.addEventListener('click', function (e) {
    var b = e.target.closest('[data-sl],[data-i]'); if (!b) return; e.preventDefault();
    if (b.dataset.i) go(+b.dataset.i); else if (b.dataset.sl === 'next') go(i + 1); else if (b.dataset.sl === 'prev') go(i - 1);
    else { paused = !paused; b.innerHTML = I(paused ? 'play' : 'pause'); b.setAttribute('aria-label', paused ? 'تشغيل' : 'إيقاف مؤقت'); t0 = Date.now() - (+prog.dataset.p || 0) * DUR; }
  });
  var sx = 0; hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 45) go(dx > 0 ? i + 1 : i - 1); });
  timers.push(setInterval(function () {
    if (paused || document.hidden) { t0 = Date.now() - (+prog.dataset.p || 0) * DUR; return; }
    var p = Math.min(1, (Date.now() - t0) / DUR); prog.dataset.p = p; prog.style.width = (p * 100) + '%';
    if (p >= 1 && !RM) go(i + 1);
  }, 60));
}
function initAnn() {
  var A = S.announcements, i = 0, paused = false, el = $('#annT');
  function show(n) { i = (n + A.length) % A.length; el.style.opacity = 0; setTimeout(function () { el.textContent = A[i].text; $('#annTag').textContent = A[i].type; el.style.opacity = 1; }, 180); $('#anCtr').textContent = (i + 1) + ' / ' + A.length; }
  show(0);
  $('.side-ctrls').onclick = function (e) { var b = e.target.closest('[data-an]'); if (!b) return; var a = b.dataset.an; if (a === 'next') show(i + 1); else if (a === 'prev') show(i - 1); else { paused = !paused; b.innerHTML = I(paused ? 'play' : 'pause'); } };
  timers.push(setInterval(function () { if (!paused && !document.hidden && !RM) show(i + 1); }, 5200));
}
var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -40px' }) : null;
function reveal() { $$('.rv').forEach(function (el, k) { if (!io) return el.classList.add('in'); el.style.transitionDelay = Math.min(k % 6, 5) * 60 + 'ms'; io.observe(el); }); }
function counters() {
  $$('[data-count]').forEach(function (el) {
    var end = +el.dataset.count, ob = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; ob.disconnect(); var t = Date.now(); (function f() { var p = Math.min(1, (Date.now() - t) / 1400); el.textContent = num(Math.round(end * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(f); })(); });
    ob.observe(el);
  });
}
function bars() { $$('.bars i').forEach(function (b) { var ob = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { ob.disconnect(); setTimeout(function () { b.style.height = b.dataset.h + '%'; }, 100); } }); ob.observe(b); }); }

/* شبكة نقاط متصلة (خلفية الوضع الليلي وشرائط الصفحات) */
function net(cv, local) {
  if (cv._on) return; cv._on = 1;
  var ctx = cv.getContext('2d'), pts = [], W, H, dpr = Math.min(2, devicePixelRatio || 1);
  function size() { var r = local ? cv.parentNode.getBoundingClientRect() : { width: innerWidth, height: innerHeight }; W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); var n = Math.round(W * H / (local ? 9000 : 16000)); pts = []; for (var k = 0; k < Math.min(n, 140); k++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 }); }
  size(); addEventListener('resize', size);
  (function draw() {
    if (!cv.isConnected) return;
    ctx.clearRect(0, 0, W, H);
    for (var a = 0; a < pts.length; a++) { var p = pts[a]; if (!RM) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(p.x, p.y, 1.3, 0, 6.3); ctx.fill();
      for (var b = a + 1; b < pts.length; b++) { var q = pts[b], d = Math.hypot(p.x - q.x, p.y - q.y); if (d < 120) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.16 * (1 - d / 120)) + ')'; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } } }
    if (!RM) requestAnimationFrame(draw);
  })();
}

/* النوافذ */
function modal(html) { $('#dlg').innerHTML = '<button class="x" type="button" data-act="close" aria-label="إغلاق">' + I('close') + '</button>' + html; $('#modal').classList.add('open'); setTimeout(function () { var f = $('#dlg input, #dlg textarea, #dlg button:not(.x)'); if (f) f.focus(); }, 60); }
function closeModal() { $('#modal').classList.remove('open'); }
function closeAll() { $$('.mega.open,.pop.open').forEach(function (m) { m.classList.remove('open'); }); $$('[aria-expanded="true"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); }); $('#drawer').classList.remove('open'); $('#searchOv').classList.remove('open'); }
function loginDlg() {
  if (prefs.user) { modal('<h3>مرحبًا بك</h3><p>أنت مسجّل الدخول في النسخة التجريبية.</p><button class="btn-dark" type="button" data-act="logout">تسجيل الخروج</button>'); return; }
  modal('<h3>تسجيل الدخول</h3><p>الدخول الموحّد إلى خدمات ' + S.name + '</p><form class="form" id="loginF"><label>الرقم المدني أو اسم المستخدم<input required autocomplete="username"></label><label>كلمة المرور<input type="password" required autocomplete="current-password"></label><button class="btn-dark">' + I('lock') + 'دخول</button></form><button class="sso" type="button" data-act="sso">' + I('shield') + 'الدخول بالهوية الرقمية</button><p style="margin:12px 0 0;font-size:.8rem;text-align:center">نسخة تجريبية: أي بيانات تُقبل ولا تُرسل إلى أي جهة.</p>');
  $('#loginF').onsubmit = function (e) { e.preventDefault(); signIn(); };
}
function signIn() { prefs.user = 1; savePrefs(); closeModal(); $('#loginBtn .lbl').textContent = 'حسابي'; toast('تم تسجيل الدخول (تجريبي)'); }
function rateDlg() {
  modal('<h3>رأيك يهمنا</h3><p>كيف تقيّم تجربتك في البوابة؟</p><div class="stars" id="stars">' + [1,2,3,4,5].map(function (n) { return '<button type="button" data-s="' + n + '" aria-label="' + n + ' من 5">' + I('star') + '</button>'; }).join('') + '</div><form class="form" id="rateF"><label>ملاحظتك (اختياري)<textarea placeholder="ما الذي يمكن تحسينه؟"></textarea></label><button class="btn-dark">إرسال التقييم</button></form>');
  $('#stars').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; var n = +b.dataset.s; $$('#stars button').forEach(function (x) { x.classList.toggle('on', +x.dataset.s <= n); }); };
  $('#rateF').onsubmit = function (e) { e.preventDefault(); closeModal(); toast('شكرًا لتقييمك'); };
}
var deferredInstall = null; addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredInstall = e; });
function install() {
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return toast('التطبيق مثبّت على جهازك');
  if (deferredInstall) { deferredInstall.prompt(); deferredInstall.userChoice.then(function () { deferredInstall = null; }); return; }
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  modal('<h3>ثبّت البوابة على جهازك</h3>' + (ios ? '<p>في Safari: اضغط زر المشاركة ' + I('share') + ' ثم اختر «إضافة إلى الشاشة الرئيسية».</p>' : '<p>من قائمة المتصفح (⋮) اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</p>') + '<button class="btn-dark" type="button" data-act="close">حسنًا</button>');
}

/* البحث الشامل */
var INDEX = null;
function buildIndex() {
  INDEX = S.services.map(function (s) { return { t: s.t, s: 'خدمة · ' + catName(s.c), h: '#/service/' + s.id, i: 'file' }; })
    .concat(S.news.map(function (n) { return { t: n.t, s: 'خبر · ' + fmtDate(n.date), h: '#/news/' + n.id, i: 'news' }; }))
    .concat(Object.keys(TITLES).map(function (k) { return { t: TITLES[k], s: 'صفحة', h: '#/' + k, i: 'layers' }; }))
    .concat(S.personas.map(function (p) { return { t: 'خدمات ' + p.title, s: 'دليل', h: '#/services?p=' + p.id, i: 'users' }; }));
}
function doSearch(v) {
  if (!INDEX) buildIndex();
  var box = $('#sres'), n = norm(v.trim());
  if (!n) { box.innerHTML = '<div class="sugg">' + ['النتائج', 'تسجيل', 'البعثات', 'سراج', 'ترخيص', 'القراءة'].map(function (s) { return '<button type="button" data-sug="' + s + '">' + s + '</button>'; }).join('') + '</div>'; return; }
  var res = INDEX.filter(function (x) { return norm(x.t).indexOf(n) > -1; }).slice(0, 12);
  box.innerHTML = res.length ? res.map(function (x, k) { var t = esc(x.t), ix = norm(x.t).indexOf(n); if (ix > -1 && norm(x.t).length === x.t.length) t = esc(x.t.slice(0, ix)) + '<mark>' + esc(x.t.slice(ix, ix + v.trim().length)) + '</mark>' + esc(x.t.slice(ix + v.trim().length)); return '<a class="sr-i' + (k ? '' : ' act') + '" href="' + x.h + '"><span class="ib">' + I(x.i) + '</span><span>' + t + '<small>' + x.s + '</small></span></a>'; }).join('') : '<div class="empty" style="color:#7C909B">لا نتائج لـ «' + esc(v) + '»</div>';
}

/* المحادثة */
function bot(txt) { var b = $('#chatB'), ty = document.createElement('div'); ty.className = 'msg bot typing'; ty.innerHTML = '<i></i><i></i><i></i>'; b.appendChild(ty); b.scrollTop = b.scrollHeight; setTimeout(function () { ty.className = 'msg bot'; ty.innerHTML = txt; b.scrollTop = b.scrollHeight; }, 700); }
function ask(q) {
  var b = $('#chatB'), m = document.createElement('div'); m.className = 'msg me'; m.textContent = q; b.appendChild(m);
  var nq = norm(q), a = S.chat.answers.filter(function (x) { return x[0].some(function (k) { return nq.indexOf(norm(k)) > -1; }); })[0];
  bot(a ? a[1] : S.chat.fallback);
}

/* مستمع واحد لكل الأفعال */
document.addEventListener('click', function (e) {
  var t = e.target;
  var mg = t.closest('[data-mega]');
  if (mg) { var m = $('#mega' + mg.dataset.mega), open = !m.classList.contains('open'); closeAll(); if (open) { m.classList.add('open'); mg.setAttribute('aria-expanded', 'true'); var r = mg.getBoundingClientRect(), w = m.offsetWidth; m.style.left = Math.max(16, Math.min(innerWidth - w - 16, r.left + r.width - w + 40)) + 'px'; m.style.right = 'auto'; } return; }
  var go = t.closest('[data-go]'); if (go) { location.hash = go.dataset.go; return; }
  var br = t.closest('[data-brand]'); if (br && br.tagName === 'BUTTON') { document.documentElement.dataset.brand = br.dataset.brand; prefs.brand = br.dataset.brand; savePrefs(); $$('.brand-pick button[data-brand]').forEach(function (x) { x.classList.toggle('on', x === br); }); toast('تم تطبيق هوية «' + br.textContent.trim() + '»', 'palette'); return; }
  var sh = t.closest('[data-share]'); if (sh) { var k = sh.dataset.share, u = location.href; if (k === 'print') return print(); if (k === 'link') { (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast('نُسخ الرابط'); }, function () { toast('انسخ الرابط من شريط العنوان', 'info'); }); return; } var map = { whatsapp: 'https://wa.me/?text=', x: 'https://x.com/intent/post?url=', facebook: 'https://www.facebook.com/sharer/sharer.php?u=', telegram: 'https://t.me/share/url?url=' }; window.open(map[k] + encodeURIComponent(u), '_blank', 'noopener'); return; }
  var sg = t.closest('[data-sug]'); if (sg) { $('#sq').value = sg.dataset.sug; doSearch(sg.dataset.sug); return; }
  var cq = t.closest('[data-q]'); if (cq) { ask(cq.dataset.q); return; }
  if (t.closest('.sr-i,.drawer a,.mega-link')) { closeAll(); }
  var a = t.closest('[data-act]');
  if (!a) { if (!t.closest('.mega,.pop,.drawer .in,.search-box,.chat,.dlg')) closeAll(); if (t === $('#modal')) closeModal(); return; }
  var act = a.dataset.act;
  if (act !== 'notif') $$('.pop.open').forEach(function (p) { p.classList.remove('open'); });
  switch (act) {
    case 'search': var ov = $('#searchOv'), op = !ov.classList.contains('open'); closeAll(); if (op) { ov.classList.add('open'); doSearch($('#sq').value); setTimeout(function () { $('#sq').focus(); }, 50); } break;
    case 'notif': e.stopPropagation(); $$('.mega.open').forEach(function (m) { m.classList.remove('open'); }); $('#notifPop').classList.toggle('open'); break;
    case 'mode': var md = document.documentElement.dataset.mode === 'light' ? 'dark' : 'light'; document.documentElement.dataset.mode = md; prefs.mode = md; savePrefs(); $$('[data-act="mode"]').forEach(function (b) { if (b.classList.contains('ic-btn')) b.innerHTML = I(md === 'light' ? 'moon' : 'sun'); }); $('meta[name="theme-color"]').content = md === 'light' ? '#0B5A73' : '#0B2F52'; break;
    case 'size': var sz = ((+document.documentElement.dataset.size || 0) + 1) % 3; document.documentElement.dataset.size = sz; prefs.size = sz; savePrefs(); toast(['حجم الخط: عادي', 'حجم الخط: كبير', 'حجم الخط: أكبر'][sz], 'access'); break;
    case 'lang': toast('النسخة الإنجليزية غير متاحة في هذا النموذج', 'globe'); break;
    case 'login': loginDlg(); break;
    case 'sso': signIn(); break;
    case 'logout': prefs.user = 0; savePrefs(); closeModal(); $('#loginBtn .lbl').textContent = 'تسجيل الدخول'; toast('تم تسجيل الخروج'); break;
    case 'close': closeModal(); break;
    case 'drawer': $('#drawer').classList.toggle('open'); break;
    case 'rate': rateDlg(); break;
    case 'chat': e.preventDefault(); var c = $('#chat'); c.classList.toggle('open'); if (c.classList.contains('open') && !$('#chatB').children.length) bot(S.chat.hello); break;
    case 'helpful': $('#helpful').innerHTML = '<b style="margin:auto">' + I('checkCircle') + ' شكرًا لك، ملاحظتك تساعدنا على التحسين.</b>'; break;
    case 'privacy': modal('<h3>خصوصية الموقع</h3><p>هذا نموذج تصميم تجريبي لجهة خيالية. لا يجمع أي بيانات شخصية ولا يرسل ما تكتبه في النماذج إلى أي جهة؛ تُحفظ تفضيلات المظهر فقط على جهازك.</p><button class="btn-dark" type="button" data-act="close">حسنًا</button>'); break;
    case 'install': install(); break;
    case 'social': e.preventDefault(); toast('حسابات التواصل في النموذج وهمية', 'info'); break;
    case 'dl': toast('ملف تجريبي: لا يوجد مستند فعلي في هذا النموذج', 'download'); break;
    case 'print': print(); break;
    case 'start': if (!prefs.user) { loginDlg(); toast('سجّل الدخول أولًا لبدء الخدمة', 'lock'); } else toast('بدأ طلبك برقم RQ-' + Math.floor(100000 + Math.random() * 899999) + ' (تجريبي)'); break;
  }
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') { closeAll(); closeModal(); $('#chat').classList.remove('open'); }
  if ((e.key === '/' || (e.key === 'k' && (e.ctrlKey || e.metaKey))) && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); $('[data-act="search"]').click(); }
  if ($('#searchOv').classList.contains('open') && /ArrowDown|ArrowUp|Enter/.test(e.key)) {
    var it = $$('.sr-i'), k = it.findIndex(function (x) { return x.classList.contains('act'); });
    if (e.key === 'Enter' && it[k]) { e.preventDefault(); location.hash = it[k].getAttribute('href'); closeAll(); return; }
    if (e.key !== 'Enter' && it.length) { e.preventDefault(); if (k > -1) it[k].classList.remove('act'); k = (k + (e.key === 'ArrowDown' ? 1 : -1) + it.length) % it.length; it[k].classList.add('act'); it[k].scrollIntoView({ block: 'nearest' }); }
  }
});

/* ---------- 6) التشغيل ---------- */
var de = document.documentElement;
if (prefs.mode) de.dataset.mode = prefs.mode; if (prefs.brand) de.dataset.brand = prefs.brand; if (prefs.size) de.dataset.size = prefs.size;
shell();
net($('#net'));
$('#sq').addEventListener('input', function (e) { doSearch(e.target.value); });
$('#chatF').onsubmit = function (e) { e.preventDefault(); var v = $('#chatIn').value.trim(); if (v) { ask(v); $('#chatIn').value = ''; } };
addEventListener('scroll', function () { $('#hd').classList.toggle('scrolled', scrollY > 10); }, { passive: true });
addEventListener('hashchange', route);
route();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
