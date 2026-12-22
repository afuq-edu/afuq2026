/* الرسوم: الشعار، حديقة القراءة، الحلقات والمخططات، الاحتفالات والأصوات (أصوات نغمية لا كلام) */
'use strict';
var Art = (function () {
  function logo(sz) {
    sz = sz || 44;
    return '<svg class="logo" width="' + sz + '" height="' + sz + '" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="lgA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF8FB1"/><stop offset=".5" stop-color="#FFB547"/><stop offset="1" stop-color="#5B9BFF"/></linearGradient></defs>' +
      '<circle cx="32" cy="32" r="30" fill="url(#lgA)"/><path d="M13 22c7-3 13-2 19 3v24c-6-5-12-6-19-3z" fill="#fff"/><path d="M51 22c-7-3-13-2-19 3v24c6-5 12-6 19-3z" fill="#FFF7E6"/>' +
      '<path d="M32 25v24" stroke="#E9A23B" stroke-width="2"/><path d="M44 10l1.6 3.4 3.7.5-2.7 2.6.7 3.7-3.3-1.8-3.3 1.8.7-3.7-2.7-2.6 3.7-.5z" fill="#fff"/></svg>';
  }
  /* حلقة تقدّم */
  function ring(pct, label, color, sz) {
    sz = sz || 92; var r = 38, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, pct || 0));
    return '<svg class="ring" width="' + sz + '" height="' + sz + '" viewBox="0 0 92 92"><circle cx="46" cy="46" r="' + r + '" fill="none" stroke="var(--line)" stroke-width="9"/>' +
      '<circle class="ring-v" cx="46" cy="46" r="' + r + '" fill="none" stroke="' + (color || 'var(--brand)') + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - p / 100)).toFixed(1) + '" style="--c:' + c.toFixed(1) + '" transform="rotate(-90 46 46)"/>' +
      '<text x="46" y="' + (label ? 46 : 52) + '" text-anchor="middle" class="ring-n">' + (pct == null ? '–' : Math.round(p) + '%') + '</text>' + (label ? '<text x="46" y="62" text-anchor="middle" class="ring-l">' + label + '</text>' : '') + '</svg>';
  }
  /* أعمدة أسبوعية */
  function bars(data, key, color, lbl) {
    var max = Math.max(1, Math.max.apply(null, data.map(function (d) { return d[key]; }))), w = 320, h = 130, bw = w / data.length;
    var s = '<svg class="bars" viewBox="0 0 ' + w + ' ' + (h + 22) + '" role="img" aria-label="' + esc(lbl || '') + '">';
    for (var i = 1; i <= 3; i++) s += '<line x1="0" x2="' + w + '" y1="' + (h - h * i / 3) + '" y2="' + (h - h * i / 3) + '" stroke="var(--line)" stroke-dasharray="3 4"/>';
    data.forEach(function (d, i) {
      var v = d[key], bh = Math.max(v ? 6 : 2, (h - 16) * v / max), x = i * bw + bw * 0.18;
      s += '<rect class="bv" style="animation-delay:' + (i * 60) + 'ms" x="' + x.toFixed(1) + '" y="' + (h - bh).toFixed(1) + '" width="' + (bw * 0.64).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="7" fill="' + (v ? color : 'var(--line)') + '"/>';
      if (v) s += '<text x="' + (x + bw * 0.32).toFixed(1) + '" y="' + (h - bh - 5).toFixed(1) + '" text-anchor="middle" class="bar-v">' + v + '</text>';
      var dt = new Date(d.end); s += '<text x="' + (x + bw * 0.32).toFixed(1) + '" y="' + (h + 16) + '" text-anchor="middle" class="bar-l">' + dt.getDate() + '/' + (dt.getMonth() + 1) + '</text>';
    });
    return s + '</svg>';
  }
  /* خريطة الأيام (آخر 5 أسابيع) */
  function heat(dayMap) {
    var s = '<div class="heat">', d = new Date(); d.setDate(d.getDate() - 34);
    for (var i = 0; i < 35; i++) { var k = dayKey(d); s += '<i class="' + (dayMap[k] ? 'on' : '') + (i === 34 ? ' today' : '') + '" title="' + k + '"></i>'; d.setDate(d.getDate() + 1); }
    return s + '</div>';
  }
  /* حديقة القراءة: كل كتاب مقروء زهرة، والزهرة تكبر مع نجوم الاختبار */
  var FC = ['#FF7FA8', '#FFB347', '#C792EA', '#5BC0EB', '#FF6B6B', '#7BD389', '#FFD23F', '#F78FB3'];
  function garden(st, books) {
    var ids = Object.keys(st.read).sort(function (a, b) { return st.read[a] - st.read[b]; });
    var w = 900, h = 260, s = '<svg class="garden" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMax slice" aria-label="My reading garden">' +
      '<defs><linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DDF2FF"/><stop offset="1" stop-color="#FFF6EC"/></linearGradient></defs>' +
      '<rect width="' + w + '" height="' + h + '" fill="url(#gSky)"/><g class="a-sun" style="transform-origin:800px 60px"><circle cx="800" cy="60" r="56" fill="#FFD66E" opacity=".25"/><circle cx="800" cy="60" r="34" fill="#FFD66E"/></g>' +
      '<g class="a-cl" style="animation-duration:46s"><ellipse cx="180" cy="60" rx="60" ry="18" fill="#fff"/><circle cx="160" cy="50" r="22" fill="#fff"/><circle cx="196" cy="44" r="26" fill="#fff"/></g>' +
      '<path d="M0 190Q220 160 450 185T900 175V260H0Z" fill="#A6D59A"/><path d="M0 222Q300 200 600 220T900 215V260H0Z" fill="#7DBE72"/>';
    if (!ids.length) s += '<text x="450" y="140" text-anchor="middle" class="g-empty">Read a book to plant your first flower 🌱</text>';
    var n = Math.min(ids.length, 40);
    for (var i = 0; i < n; i++) {
      var id = ids[i], q = st.quiz[id], big = q ? 0.75 + 0.35 * q.sc / q.tot : 0.7, x = 50 + i * 800 / Math.max(12, n - 1) + (n < 12 ? (12 - n) * 800 / 24 : 0), row = i % 2, y = 205 + row * 22;
      var c = FC[i % FC.length], hgt = 46 * big;
      s += '<g class="flower" style="animation-delay:' + (i * 70) + 'ms;transform-origin:' + x.toFixed(0) + 'px ' + y + 'px"><title>' + esc((bookOf(id) || {}).t || '') + '</title>' +
        '<path d="M' + x.toFixed(1) + ' ' + y + 'v-' + hgt.toFixed(1) + '" stroke="#3F8F4E" stroke-width="3.5"/><ellipse cx="' + (x + 7).toFixed(1) + '" cy="' + (y - hgt * 0.45).toFixed(1) + '" rx="8" ry="4" fill="#5DAE6B" transform="rotate(-30 ' + (x + 7).toFixed(1) + ' ' + (y - hgt * 0.45).toFixed(1) + ')"/>' +
        '<g transform="translate(' + x.toFixed(1) + ' ' + (y - hgt).toFixed(1) + ') scale(' + big.toFixed(2) + ')" fill="' + c + '"><circle cy="-9" r="8"/><circle cx="-9" cy="-2" r="8"/><circle cx="9" cy="-2" r="8"/><circle cx="-5" cy="8" r="7.5"/><circle cx="5" cy="8" r="7.5"/><circle r="6" fill="#FFD23F"/></g></g>';
    }
    if (ids.length > 40) s += '<text x="880" y="250" text-anchor="end" class="g-more">+' + (ids.length - 40) + ' 🌼</text>';
    return s + '<g class="a-bee"><text x="0" y="0" font-size="26">🐝</text></g></svg>';
  }
  /* غلاف كتاب ثلاثي الأبعاد */
  function cover(b, scene) {
    var lv = LV[b.l] || LV[1];
    if(b.src === 'b' && !b.img) scene = '<img class="story-paint" src="art/stories/'+esc(b.id)+'.webp" loading="lazy" decoding="async" alt="">';
    return '<div class="cover3d" style="--lc:var(' + lv.c + ')"><div class="c-face">' + (b.img ? '<img src="' + esc(b.img) + '" alt="">' : scene) + '<span class="c-hero emo">' + esc(b.e || '📖') + '</span><span class="c-shine"></span></div><div class="c-spine"></div><div class="c-pages"></div></div>';
  }

  /* ---------- احتفالات ---------- */
  var cv, cx, parts = [], raf = 0;
  function fit() { cv = cv || $('#fx'); if (!cv) return; cv.width = innerWidth * (devicePixelRatio || 1); cv.height = innerHeight * (devicePixelRatio || 1); cx = cv.getContext('2d'); cx.setTransform(devicePixelRatio || 1, 0, 0, devicePixelRatio || 1, 0, 0); }
  addEventListener('resize', function () { if (cv) fit(); });
  function confetti(n, x, y) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!cx) fit(); if (!cx) return;
    var cols = ['#FF7FA8', '#FFB547', '#5B9BFF', '#45AE7F', '#C792EA', '#FFD23F'];
    x = x == null ? innerWidth / 2 : x; y = y == null ? innerHeight * 0.35 : y;
    for (var i = 0; i < (n || 120); i++) { var a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9; parts.push({x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, r: 4 + Math.random() * 6, c: cols[i % cols.length], rot: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 90 + Math.random() * 60, sh: i % 3}); }
    if (!raf) loop();
  }
  function stars(x, y) {
    if (!cx) fit(); if (!cx) return;
    for (var i = 0; i < 18; i++) { var a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 5; parts.push({x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, r: 7 + Math.random() * 6, c: '#FFC93C', rot: 0, vr: .1, life: 50 + Math.random() * 30, sh: 3}); }
    if (!raf) loop();
  }
  function star(c, x, y, r) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }
  function loop() {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(function (p) { return p.life > 0; });
    parts.forEach(function (p) {
      p.life--; p.x += p.vx; p.y += p.vy; p.vy += .28; p.vx *= .985; p.rot += p.vr;
      cx.save(); cx.globalAlpha = Math.min(1, p.life / 30); cx.fillStyle = p.c; cx.translate(p.x, p.y); cx.rotate(p.rot);
      if (p.sh === 3) star(cx, 0, 0, p.r); else if (p.sh === 1) { cx.beginPath(); cx.arc(0, 0, p.r / 2, 0, 7); cx.fill(); } else cx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
      cx.restore();
    });
    if (parts.length) raf = requestAnimationFrame(loop); else { raf = 0; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  /* ---------- نغمات قصيرة (WebAudio) ---------- */
  var ac = null, muted = lsGet('mute', false);
  function tone(freqs, dur, type, vol) {
    if (muted) return;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { return; }
    var t0 = ac.currentTime;
    freqs.forEach(function (f, i) {
      var o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.value = f;
      var st = t0 + i * (dur * 0.6); g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(vol || .12, st + .02); g.gain.exponentialRampToValueAtTime(.0008, st + dur);
      o.connect(g); g.connect(ac.destination); o.start(st); o.stop(st + dur + .05);
    });
  }
  var sfx = {
    tap: function () { tone([660], .08, 'triangle', .06); },
    flip: function () { tone([420, 560], .09, 'sine', .05); },
    good: function () { tone([523, 659, 784], .16, 'triangle', .1); },
    bad: function () { tone([300, 240], .16, 'sine', .07); },
    win: function () { tone([523, 659, 784, 1047, 1319], .2, 'triangle', .11); },
    pop: function () { tone([880, 1320], .07, 'sine', .07); }
  };
  function setMute(m) { muted = m; lsSet('mute', m); }
  return {logo: logo, ring: ring, bars: bars, heat: heat, garden: garden, cover: cover, confetti: confetti, stars: stars, sfx: sfx, setMute: setMute, isMuted: function () { return muted; }};
})();
