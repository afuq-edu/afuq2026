/* =====================================================================
   «طبقة الحياة» لمنصة أصيلة: شفق بيانات حيّ في الشرائط، بطل حيّ للوحة المؤشرات
   (تحية بالوقت، ساعة، تاريخ هجري، قراءات تتبدّل)، أرقام تعدّ، حلقات وأعمدة وخطوط تنمو،
   بطاقات تصعد بالتتابع، ضوء يتبع المؤشر، ميل خفيف، تموّج عند الضغط، نثرة ذهبية عند الحفظ.
   كل شيء يحترم prefers-reduced-motion، ولا يمسّ ورقة التقرير (الطباعة وPDF).
   ===================================================================== */
'use strict';
(function () {
var RMQ = matchMedia('(prefers-reduced-motion: reduce)').matches, FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
var lastPt = {x: innerWidth / 2, y: innerHeight * .7};
addEventListener('pointerdown', function (e) { lastPt = {x: e.clientX, y: e.clientY}; }, {passive: true, capture: true});

/* ---------- شفق البيانات: أشرطة ضوء متموجة + ذرات ذهبية صاعدة + شبكة نقاط ---------- */
function aurora(cv, opt) {
  if (!cv || cv._on) return; cv._on = 1; opt = opt || {};
  var ctx = cv.getContext('2d'), W, H, dpr = Math.min(2, devicePixelRatio || 1), t = Math.random() * 100, vis = true, dots = [], motes = [];
  var bands = [
    {c: [14, 155, 160], a: .30, y: .58, amp: .16, f: 1.6, s: .16, w: .55},
    {c: [243, 195, 52], a: .16, y: .72, amp: .12, f: 2.3, s: -.12, w: .35},
    {c: [91, 141, 239], a: .18, y: .42, amp: .14, f: 1.1, s: .09, w: .5},
    {c: [47, 163, 122], a: .14, y: .85, amp: .10, f: 2.8, s: .2, w: .3}
  ];
  function size() {
    var r = cv.parentNode.getBoundingClientRect(); W = r.width; H = r.height || 300; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = []; var n = Math.min(70, Math.round(W * H / 14000)); for (var i = 0; i < n; i++) dots.push({x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22});
    motes = []; var m = Math.min(opt.motes || 26, Math.round(W / 40)); for (i = 0; i < m; i++) motes.push(mote(true));
  }
  function mote(any) { return {x: Math.random() * W, y: any ? Math.random() * H : H + 10, r: .6 + Math.random() * 1.8, v: .15 + Math.random() * .45, ph: Math.random() * 6.3, a: .25 + Math.random() * .55}; }
  size(); addEventListener('resize', size);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }).observe(cv);
  function frame() {
    if (!cv.isConnected) return;
    if (vis && !document.hidden) {
      t += RMQ ? 0 : .012; ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      bands.forEach(function (b, k) {
        var g = ctx.createLinearGradient(0, H * (b.y - b.amp), 0, H);
        g.addColorStop(0, 'rgba(' + b.c + ',0)'); g.addColorStop(.35, 'rgba(' + b.c + ',' + b.a + ')'); g.addColorStop(1, 'rgba(' + b.c + ',0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, H);
        for (var x = 0; x <= W + 20; x += 20) {
          var y = H * b.y + Math.sin(x / W * Math.PI * b.f + t * b.s * 6 + k) * H * b.amp + Math.sin(x / W * 9 + t * 1.3 + k * 2) * H * .02;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';
      for (var a = 0; a < dots.length; a++) {
        var p = dots[a]; if (!RMQ) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
        ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.arc(p.x, p.y, 1.2, 0, 6.3); ctx.fill();
        for (var q = a + 1; q < dots.length; q++) { var o = dots[q], d = Math.hypot(p.x - o.x, p.y - o.y); if (d < 110) { ctx.strokeStyle = 'rgba(255,255,255,' + (.13 * (1 - d / 110)) + ')'; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(o.x, o.y); ctx.stroke(); } }
      }
      motes.forEach(function (m, i) {
        if (!RMQ) { m.y -= m.v; m.x += Math.sin(t * 2 + m.ph) * .25; if (m.y < -10) motes[i] = mote(false); }
        var tw = .55 + .45 * Math.sin(t * 4 + m.ph);
        ctx.fillStyle = 'rgba(247,218,122,' + (m.a * tw) + ')'; ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 6.3); ctx.fill();
        if (m.r > 1.8) { ctx.fillStyle = 'rgba(247,218,122,' + (m.a * tw * .15) + ')'; ctx.beginPath(); ctx.arc(m.x, m.y, m.r * 4, 0, 6.3); ctx.fill(); }
      });
    }
    if (RMQ) return; requestAnimationFrame(frame);
  }
  frame();
}
/* الشرائط الداخلية تأخذ الشفق بدل الشبكة وحدها */
var _net = window.net;
window.net = function (cv, local) { return local ? aurora(cv) : _net(cv, local); };

/* ---------- البطل الحيّ للوحة المؤشرات ---------- */
function greet() { var h = new Date().getHours(); return h < 12 ? 'صباح الخير' : h < 18 ? 'مساء الخير' : 'مساء النور'; }
function hijri() { try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', {day: 'numeric', month: 'long', year: 'numeric'}).format(new Date()); } catch (e) { return ''; } }
function clockTxt() { return new Date().toLocaleTimeString('ar-OM-u-nu-latn', {hour: 'numeric', minute: '2-digit'}); }
window.heroLive = function (C, P, L) {
  var nm = (ST.me && ST.me.name || '').replace(/\s*\(.*\)$/, ''), A = agg(L), T = overallT();
  var tips = insights(L).map(function (x) { return x.x; }); if (!tips.length) tips = ['ابدأ بإضافة نتائج المواد الأساسية، فتظهر هنا المؤشرات والقراءات التحليلية مباشرة.'];
  var ws = 'لوحة المؤشرات'.split(' ');
  return '<section class="banner hero-live"><canvas aria-hidden="true"></canvas><div class="hl-glow" aria-hidden="true"></div><div class="wrap hl-in">' +
    '<div class="hl-txt"><nav class="crumbs"><span>الرئيسية</span><span class="sep">›</span><span>' + esc(C.school) + '</span></nav>' +
      '<p class="hl-greet"><span class="hl-sun" aria-hidden="true"></span>' + greet() + (nm ? '، ' + esc(nm) : '') + '</p>' +
      '<h1>' + ws.map(function (w, i) { return '<span class="w" style="--i:' + i + '">' + w + '</span>'; }).join(' ') + '</h1>' +
      '<p class="hl-sub">' + periodName(P) + ' · إعداد: ' + esc(C.prep) + ' · مديرة المدرسة: ' + esc(C.principal) + '</p>' +
      '<div class="hl-tick" aria-live="polite">' + I('info') + '<span id="hlTip" data-tips="' + esc(JSON.stringify(tips)) + '">' + esc(tips[0]) + '</span></div>' +
    '</div>' +
    '<div class="hl-side"><div class="hl-orb">' + orb(A.avg, T.avg) + '</div>' +
      '<div class="hl-time"><b id="hlClock">' + clockTxt() + '</b><span>' + today() + '</span><span>' + hijri() + '</span></div></div>' +
  '</div></section>';
};
function orb(v, t) {
  var r = 74, C = 2 * Math.PI * r, p = v == null ? 0 : Math.max(0, Math.min(100, v)), st = stat(v, t);
  return '<svg viewBox="0 0 200 200" class="orb">' +
    '<defs><linearGradient id="og1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7DA7A"/><stop offset="1" stop-color="#0E9BA0"/></linearGradient></defs>' +
    '<g class="orb-star">' + emblem('rgba(247,218,122,.16)').replace('<svg viewBox="0 0 64 64" aria-hidden="true">', '<svg x="14" y="14" width="172" height="172" viewBox="0 0 64 64">') + '</g>' +
    '<circle cx="100" cy="100" r="' + r + '" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="10"/>' +
    '<circle class="orb-arc" cx="100" cy="100" r="' + r + '" fill="none" stroke="url(#og1)" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + (C * p / 100) + ' ' + C + '" style="--c:' + C + '" transform="rotate(-90 100 100)"/>' +
    '<circle class="orb-dot" cx="100" cy="26" r="6" fill="#F7DA7A" style="--deg:' + (360 * p / 100) + 'deg"/>' +
    '<text x="100" y="98" text-anchor="middle" class="orb-v" data-count="' + (v == null ? '' : v.toFixed(1)) + '" data-suf="%">' + (v == null ? '—' : fx(v) + '%') + '</text>' +
    '<text x="100" y="124" text-anchor="middle" class="orb-l">متوسط التحصيل</text>' +
    '<text x="100" y="144" text-anchor="middle" class="orb-s st-' + st + '">' + STN[st] + '</text></svg>';
}
setInterval(function () { var c = $('#hlClock'); if (c) c.textContent = clockTxt(); }, 15000);
setInterval(function () {
  var el = $('#hlTip'); if (!el || RMQ) return; var tips; try { tips = JSON.parse(el.getAttribute('data-tips')); } catch (e) { return; }
  if (tips.length < 2) return; var i = (+el.getAttribute('data-i') || 0) + 1; if (i >= tips.length) i = 0;
  el.classList.add('out'); setTimeout(function () { el.textContent = tips[i]; el.setAttribute('data-i', i); el.classList.remove('out'); }, 450);
}, 6500);

/* ---------- بعد كل رسم ---------- */
function countUp(el) {
  var raw = el.getAttribute('data-count'); if (raw == null) { raw = el.textContent.replace(/[,%\s]/g, ''); if (!/^-?\d+(\.\d+)?$/.test(raw)) return; }
  if (raw === '') return; var end = parseFloat(raw), dec = (raw.split('.')[1] || '').length, suf = el.getAttribute('data-suf') || (/%/.test(el.textContent) ? '%' : ''), t0 = 0, dur = 1100;
  function f(ts) { if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = (end * e).toLocaleString('en-US', {minimumFractionDigits: dec, maximumFractionDigits: dec}) + suf; if (k < 1) requestAnimationFrame(f); }
  requestAnimationFrame(f);
}
function reveal(root) {
  var items = $$('.kpi,.subj,.box,.ucard,.welcome,.sumbar,.filters,.toolbar,.paper-wrap', root).filter(function (x) { return !x.closest('.paper'); });
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add('in'); } }); }, {rootMargin: '0px 0px -6% 0px'});
  var row = {};
  items.forEach(function (el) { var top = Math.round(el.getBoundingClientRect().top / 40); row[top] = (row[top] || 0) + 1; el.style.setProperty('--rd', Math.min(row[top] - 1, 8) * 70 + 'ms'); el.classList.add('rv'); io.observe(el); });
}
var Life = window.Life = {
  after: function (r, fresh) {
    var M = $('#main'); if (!M) return;
    M.classList.toggle('anim', !!fresh && !RMQ);
    if (fresh && !RMQ) {
      reveal(M);
      $$('.kpi b, .sj-body li b, .sumbar b, .orb-v, .rg-v', M).forEach(function (el) { if (!el.closest('.paper')) { if (el.tagName === 'text') el.setAttribute('data-count', el.getAttribute('data-count') || el.textContent.replace(/[,%]/g, '')); countUp(el); } });
      $$('.chart polyline', M).forEach(function (pl) { if (!pl.closest('.paper')) pl.setAttribute('pathLength', '1'); });
      $$('.chart .bar', M).forEach(function (b, i) { if (!b.closest('.paper')) b.style.setProperty('--bd', (i % 14) * 45 + 'ms'); });
      $$('.st-bar i', M).forEach(function (b, i) { if (!b.closest('.paper')) b.style.setProperty('--bd', (i % 5) * 90 + 'ms'); });
    } else $$('.rv', M).forEach(function (x) { x.classList.add('in'); });
    $$('.banner h1:not(.split)', M).forEach(function (h) { if (h.querySelector('.w')) return; h.classList.add('split'); h.innerHTML = h.textContent.split(' ').map(function (w, i) { return '<span class="w" style="--i:' + i + '">' + esc(w) + '</span>'; }).join(' '); });
  },
  burst: burst
};

/* ---------- ضوء يتبع المؤشر + ميل البطاقات ---------- */
if (FINE && !RMQ) {
  document.addEventListener('pointermove', function (e) {
    var el = e.target.closest && e.target.closest('.kpi,.subj,.box,.ucard,.panel'); if (!el || el.closest('.paper') || el.closest('.dlg-box')) return;
    var r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    if (el.classList.contains('subj') || el.classList.contains('kpi')) { var rx = ((e.clientY - r.top) / r.height - .5) * -5, ry = ((e.clientX - r.left) / r.width - .5) * 6; el.style.transform = 'perspective(800px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-3px)'; }
  }, {passive: true});
  document.addEventListener('pointerout', function (e) { var el = e.target.closest && e.target.closest('.subj,.kpi'); if (el && !el.contains(e.relatedTarget)) el.style.transform = ''; }, {passive: true});
}
/* ---------- تموّج عند الضغط ---------- */
document.addEventListener('pointerdown', function (e) {
  if (RMQ) return; var b = e.target.closest('.btn-gold,.btn-line,.seg button,.nav-i,.pager button'); if (!b) return;
  var r = b.getBoundingClientRect(), s = document.createElement('span'), d = Math.max(r.width, r.height) * 2;
  s.className = 'ripple'; s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
  b.appendChild(s); setTimeout(function () { s.remove(); }, 650);
}, {passive: true});
/* ---------- نثرة ذهبية ---------- */
function burst(x, y) {
  if (RMQ) return; x = x == null ? lastPt.x : x; y = y == null ? lastPt.y : y;
  var cv = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1); cv.className = 'burst'; cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; document.body.appendChild(cv);
  var c = cv.getContext('2d'); c.scale(dpr, dpr); var ps = [], cols = ['#F3C334', '#F7DA7A', '#0E9BA0', '#2FA37A', '#ffffff'];
  for (var i = 0; i < 46; i++) { var a = Math.random() * 6.28, v = 2 + Math.random() * 5; ps.push({x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.5, r: 1.5 + Math.random() * 3, c: cols[i % cols.length], l: 1, rot: Math.random() * 6, sq: i % 3 === 0}); }
  (function f() { c.clearRect(0, 0, innerWidth, innerHeight); var alive = false;
    ps.forEach(function (p) { if (p.l <= 0) return; alive = true; p.x += p.vx; p.y += p.vy; p.vy += .16; p.vx *= .985; p.l -= .018; p.rot += .2; c.globalAlpha = Math.max(0, p.l); c.fillStyle = p.c;
      if (p.sq) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); c.restore(); } else { c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.3); c.fill(); } });
    if (alive) requestAnimationFrame(f); else cv.remove(); })();
}
/* الحفظ يطلق نثرة: عند رسالة نجاح للإضافة */
var _toast = window.toast;
window.toast = function (t, bad) { _toast(t, bad); if (!bad && /^(أُضيف|حُفظ|استُعيد|فُعّل|تمت)/.test(t)) burst(); var el = $('#toast'); if (el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } };

/* ---------- شريط التقدم وزر العودة للأعلى ---------- */
var prog = document.createElement('div'); prog.className = 'readbar'; var top = document.createElement('button'); top.className = 'totop'; top.type = 'button'; top.setAttribute('aria-label', 'العودة للأعلى');
top.innerHTML = '<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="tt-bg"/><circle cx="22" cy="22" r="19" class="tt-fg" pathLength="1"/></svg>' + I('up');
top.onclick = function () { scrollTo({top: 0, behavior: RMQ ? 'auto' : 'smooth'}); };
function onScroll() { var h = document.documentElement.scrollHeight - innerHeight, k = h > 0 ? scrollY / h : 0; prog.style.transform = 'scaleX(' + k + ')'; top.classList.toggle('on', scrollY > 600); var fg = top.querySelector('.tt-fg'); if (fg) fg.style.strokeDashoffset = 1 - k;
  if (!document.body.contains(prog) && $('.hd')) { document.body.appendChild(prog); document.body.appendChild(top); } }
addEventListener('scroll', onScroll, {passive: true});
var _shell = window.shell; window.shell = function () { _shell(); document.body.appendChild(prog); document.body.appendChild(top); onScroll(); };

/* ---------- شاشة الدخول الحيّة ---------- */
var _login = window.loginView;
window.loginView = function (msg) {
  _login(msg);
  var L = $('.login'); if (!L) return;
  var cv = $('#net'); if (cv) { cv.remove(); }
  var bg = document.createElement('div'); bg.className = 'login-bg'; bg.innerHTML = '<canvas aria-hidden="true"></canvas>'; document.body.insertBefore(bg, document.body.firstChild); aurora(bg.firstChild, {motes: 40});
  var side = $('.login-side'); side.classList.add('live');
  var em = side.querySelector('svg'); if (em) em.classList.add('draw');
  /* بطاقات بيانات عائمة صغيرة تعيش خلف العنوان */
  var fl = document.createElement('div'); fl.className = 'floaters'; fl.setAttribute('aria-hidden', 'true');
  fl.innerHTML = '<div class="fc fc1"><small>متوسط التحصيل</small><b>78.4%</b><svg viewBox="0 0 120 34"><polyline points="2,28 22,24 42,26 62,16 82,18 102,8 118,6" pathLength="1"/></svg></div>' +
    '<div class="fc fc2"><small>نسبة النجاح</small>' + ringMini(92) + '</div>' +
    '<div class="fc fc3"><small>المواد الأساسية</small><div class="mb"><i style="--h:78%;--c:#0E9BA0"></i><i style="--h:64%;--c:#F3C334"></i><i style="--h:74%;--c:#2FA37A"></i><i style="--h:69%;--c:#5B8DEF"></i></div></div>';
  side.appendChild(fl);
};
function ringMini(v) { return '<svg viewBox="0 0 60 60" class="rm"><circle cx="30" cy="30" r="24" stroke="rgba(255,255,255,.15)" stroke-width="6" fill="none"/><circle cx="30" cy="30" r="24" stroke="#2FA37A" stroke-width="6" fill="none" stroke-linecap="round" pathLength="100" stroke-dasharray="' + v + ' 100" transform="rotate(-90 30 30)"/><text x="30" y="35" text-anchor="middle">' + v + '%</text></svg>'; }

/* ---------- شاشة التحميل: الشعار يُرسم ---------- */
new MutationObserver(function () { var b = $('.boot svg'); if (b && !b.classList.contains('draw')) b.classList.add('draw'); }).observe(document.body, {childList: true});
})();
