/* منصة واحة العلم · «طبقة الحياة» والثيمات:
   إحدى عشرة ثيمة (بهجة، سماء، حلوى، ليل، زمرد، غروب، محيط، نجوم، نعناع، شمس، ورد)، شفق حيّ في البطل، أرقام تعدّ، بطاقات تصعد بالتتابع،
   ضوء يتبع المؤشر، ميل خفيف لبطاقات الأقسام، تموّج عند الضغط، نثرة ملوّنة عند الحفظ،
   ساعة وتاريخ هجري وقراءات تتبدّل في البطل، شريط تقدّم التمرير، زر العودة للأعلى.
   كل شيء يحترم prefers-reduced-motion، ولا يمسّ ورقة التقرير. */
'use strict';
var THEMES = [
  {k:'waha', n:'واحة', d:'أبيض وأخضر زيتي وذهبي (هوية المدرسة)', mode:'light', sw:['#FFFFFF', '#5B6B2A', '#7D8C3C', '#B8901F']},
  {k:'nakhla', n:'نخلة', d:'أبيض وأخضر النخيل وذهبي', mode:'light', sw:['#FFFFFF', '#4F7A3A', '#8BAA4A', '#B8901F']},
  {k:'zaytoun', n:'زيتون', d:'زيتي داكن وذهبي (ليلي)', mode:'dark', sw:['#1D240B', '#3B4719', '#5B6B2A', '#E0B84A']},
  {k:'zumurrud', n:'زمرد', d:'أخضر زمردي وذهبي (ليلي)', mode:'dark', sw:['#073B3A', '#0B6E5F', '#139A7A', '#F3C334']},
  {k:'layl', n:'ليل', d:'كحلي وفيروزي وذهبي (ليلي)', mode:'dark', sw:['#0B2F52', '#0B5A73', '#0E7C80', '#F3C334']}
];
function setTheme(k) {
  var t = THEMES.filter(function (x) { return x.k === k; })[0] || THEMES[0], h = document.documentElement;
  h.dataset.theme = t.k; h.dataset.mode = t.mode; ls('waha_theme', t.k);
  var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t.mode === 'light' ? t.sw[1] : t.sw[0];
}
function themePicker() {
  var cur = document.documentElement.dataset.theme;
  modal('<h3>' + I('palette') + ' اختاري ثيم المنصة</h3>', '<div class="thg">' + THEMES.map(function (t) {
    return '<button class="thc' + (t.k === cur ? ' on' : '') + '" data-a="settheme" data-v="' + t.k + '"><span class="thp" style="background:' + (t.mode === 'light' ? 'linear-gradient(135deg,' + t.sw[0] + ' 30%,' + t.sw[2] + ' 75%,' + t.sw[3] + ')' : 'linear-gradient(135deg,' + t.sw[0] + ',' + t.sw[1] + ' 50%,' + t.sw[2] + ')') + '"><i style="background:' + t.sw[3] + '"></i><i style="background:' + (t.mode === 'light' ? t.sw[1] : 'rgba(255,255,255,.25)') + '"></i><i style="background:' + (t.mode === 'light' ? t.sw[2] : 'rgba(255,255,255,.12)') + '"></i></span><b>' + t.n + '</b><small>' + t.d + '</small></button>';
  }).join('') + '</div><p class="muted small">يُحفظ اختيارك على هذا الجهاز.</p>');
}

(function () {
var RMQ = matchMedia('(prefers-reduced-motion: reduce)').matches, FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
var AR = '٠١٢٣٤٥٦٧٨٩';
function ar(s) { return String(s).replace(/[0-9]/g, function (c) { return AR[c]; }).replace(/([٠-٩])\.([٠-٩])/g, '$1٫$2'); }
function cssv(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
function rgb(hex) { hex = hex.replace('#', ''); if (hex.length === 3) hex = hex.split('').map(function (c) { return c + c; }).join(''); var n = parseInt(hex, 16); return isNaN(n) ? [255, 255, 255] : [n >> 16 & 255, n >> 8 & 255, n & 255]; }

/* شفق حيّ داخل البطل */
function aurora(cv) {
  if (!cv || cv._on) return; cv._on = 1;
  var ctx = cv.getContext('2d'), W, H, dpr = Math.min(2, devicePixelRatio || 1), t = Math.random() * 100, vis = true, motes = [], dots = [];
  var cols = [rgb(cssv('--brand-3') || '#0E7C80'), rgb(cssv('--gold') || '#F3C334'), rgb(cssv('--s2') || '#F783AC'), rgb(cssv('--s3') || '#66D9E8')];
  var bands = [{c:cols[0], a:.32, y:.6, amp:.16, f:1.6, s:.16}, {c:cols[1], a:.16, y:.74, amp:.12, f:2.3, s:-.12}, {c:cols[2], a:.18, y:.45, amp:.14, f:1.1, s:.09}, {c:cols[3], a:.14, y:.86, amp:.1, f:2.8, s:.2}];
  function mote(any) { return {x:Math.random() * W, y:any ? Math.random() * H : H + 10, r:.6 + Math.random() * 1.9, v:.15 + Math.random() * .45, ph:Math.random() * 6.3, a:.25 + Math.random() * .55}; }
  function size() { var r = cv.parentNode.getBoundingClientRect(); W = r.width; H = r.height || 220; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    motes = []; for (var i = 0; i < Math.min(30, Math.round(W / 36)); i++) motes.push(mote(true));
    dots = []; for (i = 0; i < Math.min(46, Math.round(W * H / 12000)); i++) dots.push({x:Math.random() * W, y:Math.random() * H, vx:(Math.random() - .5) * .2, vy:(Math.random() - .5) * .2}); }
  size(); addEventListener('resize', size);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }).observe(cv);
  var light = document.documentElement.dataset.mode === 'light';
  (function frame() {
    if (!cv.isConnected) return;
    if (vis && !document.hidden) {
      t += RMQ ? 0 : .012; ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
      bands.forEach(function (b, k) {
        var g = ctx.createLinearGradient(0, H * (b.y - b.amp), 0, H); g.addColorStop(0, 'rgba(' + b.c + ',0)'); g.addColorStop(.35, 'rgba(' + b.c + ',' + b.a + ')'); g.addColorStop(1, 'rgba(' + b.c + ',0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, H);
        for (var x = 0; x <= W + 20; x += 20) ctx.lineTo(x, H * b.y + Math.sin(x / W * Math.PI * b.f + t * b.s * 6 + k) * H * b.amp + Math.sin(x / W * 9 + t * 1.3 + k * 2) * H * .02);
        ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';
      for (var a = 0; a < dots.length; a++) { var p = dots[a]; if (!RMQ) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
        ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.arc(p.x, p.y, 1.1, 0, 6.3); ctx.fill();
        for (var q = a + 1; q < dots.length; q++) { var o = dots[q], d = Math.hypot(p.x - o.x, p.y - o.y); if (d < 100) { ctx.strokeStyle = 'rgba(255,255,255,' + (.12 * (1 - d / 100)) + ')'; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(o.x, o.y); ctx.stroke(); } } }
      motes.forEach(function (m, i) { if (!RMQ) { m.y -= m.v; m.x += Math.sin(t * 2 + m.ph) * .25; if (m.y < -10) motes[i] = mote(false); }
        var tw = .55 + .45 * Math.sin(t * 4 + m.ph); ctx.fillStyle = 'rgba(' + cols[1] + ',' + (m.a * tw) + ')'; ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 6.3); ctx.fill();
        if (m.r > 1.8) { ctx.fillStyle = 'rgba(' + cols[1] + ',' + (m.a * tw * .15) + ')'; ctx.beginPath(); ctx.arc(m.x, m.y, m.r * 4, 0, 6.3); ctx.fill(); } });
    }
    if (!RMQ) requestAnimationFrame(frame);
  })();
}

/* أرقام تعدّ */
function countUp(el) {
  if (el._cu) return; var raw = el.getAttribute('data-count'); if (raw == null || raw === '') return; el._cu = 1;
  var end = parseFloat(raw), dec = (raw.split('.')[1] || '').length, suf = el.getAttribute('data-suf') || '', t0 = 0, dur = 1100;
  if (RMQ || !isFinite(end)) return;
  (function f(ts) { if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = ar((end * e).toFixed(dec)) + suf; if (k < 1) requestAnimationFrame(f); })(performance.now());
}
function tagNums(root) {
  $$('.kpi b, .hring .rv b', root).forEach(function (b) {
    if (b.hasAttribute('data-count') || b.children.length) return;
    var s = b.textContent.trim().replace(/[٠-٩]/g, function (c) { return AR.indexOf(c); }).replace('٫', '.'), m = s.match(/^(\d+(?:\.\d+)?)\s*([٪%]?)$/);
    if (m) { b.setAttribute('data-count', m[1]); if (m[2]) b.setAttribute('data-suf', '٪'); }
  });
}
/* ظهور متتابع */
var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add('in'); $$('[data-count]', e.target).forEach(countUp); if (e.target.hasAttribute('data-count')) countUp(e.target); } }); }, {rootMargin:'0px 0px -5% 0px'}) : null;
function reveal(root, fresh) {
  var row = {};
  if (!fresh) { root.classList.add('still'); return; } root.classList.remove('still');
  $$('.card,.kpi,.mcard,.tcard,.evcard,.alerts .al,.hero,.tw,.svg>.card,.exc', root).forEach(function (el) {
    if (el.closest('.paper') || el.classList.contains('rvl')) return;
    var top = Math.round(el.getBoundingClientRect().top / 50); row[top] = (row[top] || 0) + 1;
    el.style.setProperty('--rd', Math.min(row[top] - 1, 8) * 70 + 'ms'); el.classList.add('rvl');
    if (io) io.observe(el); else el.classList.add('in');
  });
}
/* البطل الحيّ */
function hijri() { try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {day:'numeric', month:'long', year:'numeric'}).format(new Date()); } catch (e) { return ''; } }
function clockTxt() { return ar(new Date().toLocaleTimeString('ar-OM-u-nu-latn', {hour:'numeric', minute:'2-digit'})); }
function liveHero(v, fresh) {
  var h = $('.hero', v); if (!h || h._live) return; h._live = 1;
  var cv = document.createElement('canvas'); cv.className = 'hcv'; cv.setAttribute('aria-hidden', 'true'); h.insertBefore(cv, h.firstChild); aurora(cv);
  var h1 = $('h1', h); if (h1 && !RMQ && fresh) h1.innerHTML = h1.textContent.split(' ').map(function (w, i) { return '<span class="w" style="--i:' + i + '">' + esc(w) + '</span>'; }).join(' ');
  var txt = h.children[1]; if (!txt) return;
  var tips = []; try { if (typeof alerts === 'function' && S.role !== 't') tips = alerts().map(function (a) { return a[0]; }); } catch (e) {}
  if (!tips.length) tips = ['كل ما يُضاف في أي قسم يظهر هنا وفي التقويم والتقارير مباشرة.'];
  var box = document.createElement('div'); box.className = 'hlive';
  box.innerHTML = '<span class="hclock">' + I('clock') + '<b id="hClock">' + clockTxt() + '</b></span><span class="hhij">' + esc(hijri()) + '</span><span class="htip" id="hTip" data-i="0">' + I('bell') + '<em>' + esc(ar(tips[0])) + '</em></span>';
  box.querySelector('#hTip').dataset.tips = JSON.stringify(tips.map(ar));
  txt.appendChild(box);
}
setInterval(function () { var c = $('#hClock'); if (c) c.textContent = clockTxt(); }, 15000);
setInterval(function () {
  var el = $('#hTip'); if (!el || RMQ) return; var tips; try { tips = JSON.parse(el.dataset.tips); } catch (e) { return; } if (tips.length < 2) return;
  var i = (+el.dataset.i + 1) % tips.length, em = $('em', el); el.classList.add('out'); setTimeout(function () { em.textContent = tips[i]; el.dataset.i = i; el.classList.remove('out'); }, 420);
}, 5200);

/* ضوء يتبع المؤشر + ميل */
if (FINE && !RMQ) {
  document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.card,.kpi,.mcard,.tcard,.evcard,.login-card,.exc'); if (!c || c.closest('.paper')) return;
    var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    if (c.classList.contains('mcard')) { var rx = ((e.clientY - r.top) / r.height - .5) * -6, ry = ((e.clientX - r.left) / r.width - .5) * 6; c.style.transform = 'perspective(700px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-4px)'; }
  }, {passive:true});
  document.addEventListener('pointerout', function (e) { var c = e.target.closest && e.target.closest('.mcard'); if (c && !c.contains(e.relatedTarget)) c.style.transform = ''; }, {passive:true});
}
/* تموّج عند الضغط */
document.addEventListener('pointerdown', function (e) {
  if (RMQ) return; var b = e.target.closest && e.target.closest('.btn,.btn-gold,.who,.tt,.chip2,.secnav a,.nav a,.seg button,.thc'); if (!b) return;
  var r = b.getBoundingClientRect(), s = document.createElement('i'); s.className = 'rip'; var d = Math.max(r.width, r.height) * 2;
  s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
  if (getComputedStyle(b).position === 'static') b.style.position = 'relative'; b.style.overflow = 'hidden'; b.appendChild(s); setTimeout(function () { s.remove(); }, 650);
}, {passive:true});
/* نثرة ملوّنة عند الحفظ */
function burst() {
  if (RMQ) return; var w = document.createElement('div'); w.className = 'confetti'; var cs = ['--gold', '--s2', '--s3', '--s4', '--s5'].map(cssv);
  for (var i = 0; i < 46; i++) { var p = document.createElement('i'); p.style.cssText = 'left:' + (Math.random() * 100) + '%;background:' + cs[i % cs.length] + ';animation-delay:' + (Math.random() * .5) + 's;animation-duration:' + (1.8 + Math.random() * 1.4) + 's;transform:rotate(' + (Math.random() * 360) + 'deg)'; w.appendChild(p); }
  document.body.appendChild(w); setTimeout(function () { w.remove(); }, 3600);
}
var _toast = window.toast;
window.toast = function (m, bad) { _toast(m, bad); if (!bad && /^(حُفظ|أُضيف|أُرسل|شكرًا|تم)/.test(String(m))) burst(); };
/* شريط تقدّم التمرير وزر الأعلى */
var bar = document.createElement('div'); bar.id = 'sprog'; var up = document.createElement('button'); up.id = 'totop'; up.setAttribute('aria-label', 'إلى الأعلى'); up.innerHTML = '<svg class="i" viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
up.onclick = function () { scrollTo({top:0, behavior:RMQ ? 'auto' : 'smooth'}); };
addEventListener('DOMContentLoaded', function () { document.body.appendChild(bar); document.body.appendChild(up); });
addEventListener('scroll', function () { var h = document.documentElement, p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight); bar.style.transform = 'scaleX(' + p + ')'; up.classList.toggle('on', h.scrollTop > 600); }, {passive:true});

window.Life = {after:function (v, fresh) { if (!v) return; if (fresh) tagNums(v); liveHero(v, fresh); reveal(v, fresh); }};
})();
