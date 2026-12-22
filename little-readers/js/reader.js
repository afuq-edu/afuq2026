/* القارئ: الكتاب المفتوح بصوت حقيقي وإضاءة الكلمات، ثم مركز الأنشطة (أسئلة، 3 ألعاب، فكّر بعمق، اقرأ وسجّل صوتك) */
'use strict';
var Reader = (function () {
  var R = null, cur = null, pi = -1, mode = 'read', openAt = 0, loggedRead = false, slow = lsGet('slow', false), auto = false;
  var au = null, auC = null, stopAt = 0, hlRaf = 0, hlPage = -1, endCb = null;
  var me = function () { return ST.role === 'student'; };
  function sceneOf(k) { return (window.LR_SCN[k] || window.LR_SCN.sky)(); }
  function figs(str) { var l = String(str || '').trim().split(/\s+/).filter(Boolean); return '<div class="figs ' + (l.length === 2 ? 'two' : '') + '">' + l.slice(0, 4).map(function (e, i) { return '<span class="f' + i + ' emo">' + esc(e) + '</span>'; }).join('') + '</div>'; }
  function pic(p, b) { return p && p[3] ? '<img class="pimg" src="' + esc(p[3]) + '" alt="' + esc(p[4] || '') + '">' + (p[4] ? '<span class="pcap">' + esc(p[4]) + '</span>' : '') : sceneOf(p ? p[0] : 'sky') + figs(p ? p[1] : b.e); }
  function lvChip(l) { var v = LV[l] || LV[1]; return '<span class="lv" style="--lc:var(' + v.c + ');--ls:var(' + v.s + ')"><span class="emo">' + v.e + '</span>' + v.n + ' · ' + A(v.a) + '</span>'; }
  function isW(tok) { return /[A-Za-z0-9]/.test(tok); }
  function wordsHTML(t) { var k = 0; return t.split(/(\s+)/).map(function (tok) { if (!tok || /^\s+$/.test(tok)) return tok; if (!isW(tok)) return esc(tok); return '<span class="w" data-k="' + (k++) + '">' + esc(tok) + '</span>'; }).join(''); }

  /* ---------- الصوت ---------- */
  function V() { return cur && hasVoice(cur) ? LR_VOICE[cur.id] : null; }
  function ensureAu() {
    if (!au) { au = new Audio(); au.preload = 'auto'; au.addEventListener('timeupdate', tick); au.addEventListener('ended', function () { finish(); }); }
    if (cur && hasVoice(cur)) { var src = 'audio/' + cur.id + '.mp3'; if (au._src !== src) { au.src = src; au._src = src; } }
    au.playbackRate = slow ? 0.78 : 1; try { au.preservesPitch = true; } catch (e) {}
    return au;
  }
  function tick() { if (au && stopAt && au.currentTime * 1000 >= stopAt) finish(); }
  function finish() { if (!au) return; au.pause(); stopAt = 0; cancelAnimationFrame(hlRaf); hlPage = -1; $$('.w.hl').forEach(function (w) { w.classList.remove('hl'); }); var b = $('#rListen'); if (b) b.classList.remove('on'); var f = endCb; endCb = null; if (f) f(); }
  function stopTalk() { endCb = null; if (au) { au.pause(); stopAt = 0; } if (auC) auC.pause(); cancelAnimationFrame(hlRaf); hlPage = -1; $$('.w.hl').forEach(function (w) { w.classList.remove('hl'); }); var b = $('#rListen'); if (b) b.classList.remove('on'); }
  function playSeg(a, b, cb) {
    var x = ensureAu(); stopTalk(); endCb = cb || null; stopAt = b;
    var go = function () { x.currentTime = a / 1000; var p = x.play(); if (p && p.catch) p.catch(function () {}); };
    if (x.readyState >= 1) go(); else { x.addEventListener('loadedmetadata', function f() { x.removeEventListener('loadedmetadata', f); go(); }); x.load(); }
  }
  function playLine(i, cb) { var v = V(); if (!v || !v.L[i]) { if (cb) cb(); return false; } playSeg(v.L[i][0], v.L[i][1], cb); return true; }
  function readPage(cb) {
    var v = V(); if (!v || pi < 0) return;
    playLine(pi + 1, cb); hlPage = pi; var W = v.W[pi] || [], end = v.L[pi + 1][1], ws = $$('#txt .w'); var b = $('#rListen'); if (b) b.classList.add('on');
    (function hl() {
      if (hlPage !== pi || !au) return; var t = au.currentTime * 1000, k = -1;
      for (var i = 0; i < W.length; i++) if (t >= W[i] - 40) k = i;
      ws.forEach(function (w, i) { w.classList.toggle('hl', i === k && t < end); w.classList.toggle('done', i < k); });
      hlRaf = requestAnimationFrame(hl);
    })();
  }
  function sayWord(k) { var v = V(); if (!v || pi < 0) return; var W = v.W[pi] || [], end = v.L[pi + 1][1]; if (W[k] == null) return; playSeg(W[k] - 30, k + 1 < W.length ? W[k + 1] - 20 : end); var w = $$('#txt .w')[k]; if (w) { w.classList.add('pop'); setTimeout(function () { w.classList.remove('pop'); }, 500); } }
  function sayCommon(text) {
    var c = window.LR_VOICE && LR_VOICE._common; if (!c) return; var i = c.T.indexOf(text); if (i < 0) return;
    if (!auC) { auC = new Audio('audio/common.mp3'); auC.addEventListener('timeupdate', function () { if (auC._end && auC.currentTime * 1000 >= auC._end) auC.pause(); }); }
    if (au) au.pause(); auC._end = c.L[i][1]; auC.currentTime = c.L[i][0] / 1000; var p = auC.play(); if (p && p.catch) p.catch(function () {});
  }
  function lineIdx(kind, j) { var n = cur.p.length, nv = (cur.v || []).length, nq = (cur.q || []).length; return kind === 'title' ? 0 : kind === 'v' ? n + 1 + j : kind === 'q' ? n + 1 + nv + j : kind === 'h' ? n + 1 + nv + nq : -1; }
  function spk(kind, j) { return V() ? '<button class="ibtn" data-line="' + lineIdx(kind, j) + '" aria-label="Listen"><span class="emo">🔊</span></button>' : ''; }

  /* ---------- فتح وإغلاق ---------- */
  function open(id) {
    cur = bookOf(id); if (!cur) return toast(T('Story not found', 'القصة غير موجودة'), true);
    pi = -1; openAt = Date.now(); loggedRead = false; auto = false;
    if (!R) { R = document.createElement('div'); R.id = 'reader'; document.body.appendChild(R); R.addEventListener('click', onClick); }
    R.className = 'reader'; R.style.setProperty('--c', 'var(' + (LV[cur.l] || LV[1]).c + ')'); R.style.setProperty('--cs', 'var(' + (LV[cur.l] || LV[1]).s + ')');
    R.innerHTML = '<header class="rbar"><button class="pill" id="rHome"><span class="emo">🏠</span><span class="lbl">Library</span></button><div class="rtitle"><b>' + esc(cur.t) + '</b>' + (cur.ar ? '<span class="ar" dir="rtl">' + esc(cur.ar) + '</span>' : '') + '</div>' +
      '<div class="rtools">' + (hasVoice(cur) ? '<button class="pill' + (slow ? ' on' : '') + '" id="rSlow" title="Slow"><span class="emo">🐢</span><span class="lbl">Slow</span></button><button class="pill" id="rAuto" title="Auto"><span class="emo">▶️</span><span class="lbl">Auto</span></button><button class="pill accent" id="rListen"><span class="emo">🔊</span><span class="lbl">Read to me</span></button>' : '') + '</div></header>' +
      '<main class="rbody" id="rbody"></main><footer class="rfoot" id="rfoot"><button class="nav ghost" id="rPrev">← Back</button><div class="dots" id="rDots"></div><button class="nav" id="rNext">Next →</button></footer>';
    R.hidden = false; document.body.classList.add('reading'); Reader.open = true;
    requestAnimationFrame(function () { R.classList.add('in'); });
    history.pushState({r: 1}, '', location.hash.indexOf('book=') >= 0 ? location.hash : location.hash + (location.hash.indexOf('?') >= 0 ? '&' : '?') + 'book=' + id);
    if (hasVoice(cur)) ensureAu();
    renderPage(0);
  }
  function close(fromPop) {
    if (!R || R.hidden) return; stopTalk(); auto = false; R.classList.remove('in'); Reader.open = false;
    setTimeout(function () { R.hidden = true; R.innerHTML = ''; document.body.classList.remove('reading'); softRender(true); }, 260);
    if (!fromPop && history.state && history.state.r) history.back();
  }
  addEventListener('popstate', function () { if (Reader.open) close(true); });

  function setBar(read) {
    ['rSlow', 'rAuto', 'rListen'].forEach(function (i) { var b = $('#' + i); if (b) b.hidden = !read; });
    $('#rfoot').hidden = !(mode === 'read');
  }
  function renderPage(dir) {
    stopTalk(); mode = 'read'; Art.sfx.flip();
    var body = $('#rbody'), b = cur, html;
    if (pi < 0) {
      var v = (b.v || []);
      html = '<div class="spread turn' + (dir < 0 ? ' back' : '') + '"><div class="picpage">' + (b.img ? '<img class="pimg" src="' + esc(b.img) + '" alt="">' : b.src === 'b' ? '<img class="pimg lr-cover" src="art/stories/' + esc(b.id) + '.webp" alt="">' : sceneOf(b.p[0][0]) + figs(b.e)) + '</div>' +
        '<div class="textpage cover"><div>' + lvChip(b.l) + '</div><h2>' + esc(b.t) + (b.ar ? '<span class="ar ar-line" dir="rtl">' + esc(b.ar) + '</span>' : '') + '</h2>' +
        '<div class="chips"><span>' + GN[b.g] + '</span><span>' + b.p.length + ' pages</span>' + ((b.q || []).length ? '<span>' + b.q.length + ' questions</span>' : '') + '<span>6 activities</span></div>' +
        (v.length ? '<div><p class="by"><b>Words to know</b> · tap to hear · ' + A('كلمات مهمة، اضغط لتسمعها') + '</p><div class="wordsbox">' + v.map(function (x, j) { return '<button data-line="' + (V() ? lineIdx('v', j) : -1) + '" class="wb"><span class="emo">' + esc(x[1]) + '</span>' + esc(x[0]) + '</button>'; }).join('') + '</div></div>' : '') +
        '<p class="by">' + esc(cfg().teacher) + ' · ' + esc(cfg().school) + '</p>' + (V() ? '<button class="nav ghost sm" data-line="0"><span class="emo">🔊</span> Hear the title</button>' : '') + '</div></div>';
      setBar(false);
    } else {
      var p = b.p[pi];
      html = '<div class="spread turn' + (dir < 0 ? ' back' : '') + '"><div class="picpage" role="img" aria-label="Story picture">' + pic(p, b) + '</div>' +
        '<div class="textpage"><p class="txt" id="txt">' + wordsHTML(p[2]) + '</p><div class="folio"><span class="tip">' + (V() ? 'Tap a word to hear it · ' + A('اضغط على كلمة لتسمعها') : '') + '</span><span>Page ' + (pi + 1) + ' of ' + b.p.length + '</span></div></div></div>';
      setBar(!!V());
      if (pi === b.p.length - 1) logRead();
    }
    body.innerHTML = html; body.scrollTop = 0;
    $('#rDots').innerHTML = b.p.map(function (_, i) { return '<i class="' + (i === pi ? 'on' : i < pi ? 'past' : '') + '"></i>'; }).join('');
    $('#rPrev').disabled = pi < 0;
    $('#rNext').innerHTML = pi < 0 ? 'Start reading →' : pi === b.p.length - 1 ? 'Activities ✎' : 'Next →';
    if (auto && pi >= 0) setTimeout(function () { if (mode === 'read' && auto) readPage(function () { if (auto) setTimeout(function () { if (auto && mode === 'read') next(); }, 700); }); }, 500);
  }
  function next() { if (mode !== 'read') return; if (pi < cur.p.length - 1) { pi++; renderPage(1); } else { auto = false; hub(); } }
  function prev() { if (pi >= 0) { pi--; renderPage(-1); } }
  function logRead() { if (loggedRead || !me()) return; loggedRead = true; D.act({type: 'read', book: cur.id, secs: Math.round((Date.now() - openAt) / 1000)}); }

  /* ---------- مركز الأنشطة ---------- */
  var ACT = [['quiz', '⭐', 'Reading Quiz', 'اختبار الفهم'], ['match', '🧩', 'Word Match', 'توصيل الكلمات'], ['build', '🔤', 'Sentence Builder', 'ترتيب الجملة'],
    ['order', '🔢', 'Story Order', 'ترتيب الأحداث'], ['think', '💡', 'Think Deeper', 'فكّر بعمق'], ['rec', '🎙️', 'Read & Record', 'اقرأ وسجّل صوتك']];
  function status(k) {
    if (!me()) return '';
    var st = statsOf(ST.user.uid), id = cur.id;
    if (k === 'quiz') return st.quiz[id] ? '⭐ ' + st.quiz[id].sc + '/' + st.quiz[id].tot : '';
    if (k === 'think') return st.acts.some(function (a) { return a.type === 'think' && a.book === id; }) ? '✓' : '';
    if (k === 'rec') { var r = st.recs.filter(function (a) { return a.book === id; })[0]; return r ? (r.fb ? '★'.repeat(r.fb.st || 0) : 'sent ✓') : ''; }
    return st.acts.some(function (a) { return a.type === 'game' && a.g === k && a.book === id; }) ? '✓' : '';
  }
  function avail(k) { if (k === 'quiz') return (cur.q || []).length > 0; if (k === 'match') return (cur.v || []).length >= 2; if (k === 'think') return !!(cur.h && cur.h[0]); return true; }
  function hub() {
    stopTalk(); mode = 'hub'; setBar(false); logRead();
    $('#rbody').innerHTML = '<div class="panel hubp turn"><div class="hub-hd"><span class="emo big">🎉</span><div><h3>Great reading! Choose an activity.</h3><p class="ar" dir="rtl">أحسنت القراءة! اختر نشاطًا.</p></div></div>' +
      '<div class="hub">' + ACT.filter(function (a) { return avail(a[0]); }).map(function (a, i) { var s = status(a[0]); return '<button class="tile ' + (s ? 'done' : '') + '" data-act="' + a[0] + '" style="animation-delay:' + (i * 60) + 'ms"><span class="emo">' + a[1] + '</span><b>' + a[2] + '</b><small>' + A(a[3]) + '</small>' + (s ? '<span class="st">' + s + '</span>' : '') + '</button>'; }).join('') + '</div>' +
      '<div class="row center"><button class="nav ghost" id="reread">📖 Read again</button><button class="nav ghost" id="rHome2">🏠 Back to library</button></div></div>';
  }
  function back() { return '<button class="nav ghost" data-act="hub">← Activities</button>'; }
  function fb(cls, txt) { var f = $('#fb'); if (f) { f.className = 'fb ' + cls; f.innerHTML = txt; } }

  /* الاختبار */
  var qi = 0, score = 0, order = [];
  function quiz() { mode = 'quiz'; qi = 0; score = 0; renderQ(); }
  function renderQ() {
    var q = cur.q[qi]; order = shuffle(q[1]);
    $('#rbody').innerHTML = '<div class="panel turn"><div class="qhead"><span>⭐ Reading Quiz · ' + A('اختبار الفهم') + '</span><span>' + (qi + 1) + ' / ' + cur.q.length + '</span></div><div class="bar"><i style="width:' + (qi / cur.q.length * 100) + '%"></i></div>' +
      '<div class="qrow"><p class="q">' + esc(q[0]) + '</p>' + spk('q', qi) + '</div><div class="opts">' + order.map(function (o, i) { return '<button class="opt" data-o="' + i + '"><span class="k">' + 'ABCD'[i] + '</span><span>' + esc(o) + '</span></button>'; }).join('') + '</div>' +
      '<p class="fb" id="fb" aria-live="polite"></p><div class="row">' + back() + '</div></div>';
  }
  function quizPick(btn) {
    var right = cur.q[qi][1][0], picked = order[+btn.dataset.o];
    $$('.opt').forEach(function (b) { b.disabled = true; if (order[+b.dataset.o] === right) b.classList.add('ok'); });
    if (picked === right) { score++; var m = ['Well done!', 'Great job!', 'Excellent!', 'You got it!'][qi % 4]; fb('good', m + ' 🎉'); Art.sfx.good(); var r = btn.getBoundingClientRect(); Art.stars(r.left + r.width / 2, r.top + r.height / 2); sayCommon(m); }
    else { btn.classList.add('no'); fb('bad', 'Good try! The right answer is green.'); Art.sfx.bad(); sayCommon('Good try! The right answer is green.'); }
    setTimeout(function () { qi++; if (qi < cur.q.length) renderQ(); else quizEnd(); }, 1700);
  }
  function quizEnd() {
    if (me()) D.act({type: 'quiz', book: cur.id, sc: score, tot: cur.q.length});
    var msg = ['Keep practicing!', 'Good start!', 'Nice work!', 'Great reading!', 'Superstar reader!'][Math.round(score / cur.q.length * 4)];
    $('#rbody').innerHTML = '<div class="panel cele turn"><div class="bigstars">' + cur.q.map(function (_, i) { return '<span class="emo ' + (i < score ? 'on' : 'off') + '" style="animation-delay:' + (i * 180) + 'ms">⭐</span>'; }).join('') + '</div>' +
      '<h3>' + msg + '</h3><p class="sub">You answered ' + score + ' out of ' + cur.q.length + ' questions correctly. · ' + A('أجبت ' + score + ' من ' + cur.q.length) + '</p><div class="row center"><button class="nav" data-act="quiz">Try again</button>' + back() + '</div></div>';
    if (score >= cur.q.length - 1) { Art.confetti(160); Art.sfx.win(); } sayCommon(msg);
  }

  /* توصيل الكلمات */
  var mSel = null, mLeft = 0;
  function match() {
    mode = 'match'; mSel = null; mLeft = cur.v.length; var words = shuffle(cur.v), pics = shuffleNew(words);
    $('#rbody').innerHTML = '<div class="panel turn"><div class="qhead"><span>🧩 Word Match · ' + A('توصيل الكلمات') + '</span><span id="mLeft">' + mLeft + ' left</span></div><p class="sub">Tap a word, then tap its picture. · ' + A('اضغط على الكلمة، ثم على صورتها.') + '</p>' +
      '<div class="match"><div class="col">' + words.map(function (w) { var j = cur.v.indexOf(w); return '<button class="mbtn" data-mw="' + esc(w[0]) + '" data-j="' + j + '">' + esc(w[0]) + '</button>'; }).join('') + '</div><div class="col">' + pics.map(function (w) { return '<button class="mbtn mpic emo" data-mp="' + esc(w[0]) + '" aria-label="picture">' + esc(w[1]) + '</button>'; }).join('') + '</div></div>' +
      '<p class="fb" id="fb" aria-live="polite"></p><div class="row">' + back() + '</div></div>';
  }
  function matchTap(b) {
    if (b.classList.contains('ok')) return;
    if (b.dataset.mw !== undefined) { $$('[data-mw]').forEach(function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); mSel = b; Art.sfx.tap(); if (V()) playLine(lineIdx('v', +b.dataset.j)); return; }
    if (!mSel) { fb('', 'First tap a word.'); return; }
    if (b.dataset.mp === mSel.dataset.mw) { b.classList.add('ok'); mSel.classList.add('ok'); mSel.classList.remove('sel'); mSel = null; mLeft--; $('#mLeft').textContent = mLeft + ' left'; fb('good', 'Match! ✓'); Art.sfx.good(); if (!mLeft) win('match', 'You matched all the words!'); }
    else { b.classList.add('shake'); setTimeout(function () { b.classList.remove('shake'); }, 400); fb('bad', 'Not that one. Try again!'); Art.sfx.bad(); }
  }
  /* ترتيب الجملة */
  var bT = [], bLine = [], bPool = [];
  function pickSentence() {
    var s = []; cur.p.forEach(function (p) { p[2].split(/(?<=[.!?])\s+/).forEach(function (x) { x = x.replace(/[“”"]/g, '').trim(); var n = x.split(/\s+/).length; if (n >= 4 && n <= 9) s.push(x); }); });
    var pool = s.length ? s : cur.p.map(function (p) { return p[2]; }); return pool[Math.floor(Math.random() * pool.length)];
  }
  function build() { mode = 'build'; var s = pickSentence(); bT = s.split(/\s+/); bLine = []; bPool = shuffleNew(bT.map(function (w, i) { return {w: w, i: i}; })); renderBuild(); }
  function renderBuild(ok) {
    $('#rbody').innerHTML = '<div class="panel turn"><div class="qhead"><span>🔤 Sentence Builder · ' + A('ترتيب الجملة') + '</span></div><p class="sub">Tap the words to build a sentence from the story. · ' + A('رتّب الكلمات لتكوّن جملة من القصة.') + '</p>' +
      '<div class="line ' + (ok ? 'ok' : '') + '" id="line">' + (bLine.length ? bLine.map(function (x, i) { return '<button class="chip" data-bl="' + i + '">' + esc(x.w) + '</button>'; }).join('') : '<span class="sub">Your sentence goes here…</span>') + '</div>' +
      '<div class="pool">' + bPool.map(function (x, i) { return '<button class="chip" data-bp="' + i + '">' + esc(x.w) + '</button>'; }).join('') + '</div><p class="fb" id="fb" aria-live="polite"></p>' +
      '<div class="row"><button class="nav" id="bCheck" ' + (bPool.length || ok ? 'disabled' : '') + '>Check</button><button class="nav ghost" data-act="build">New sentence</button>' + back() + '</div></div>';
  }
  function buildTap(b) { Art.sfx.tap(); if (b.dataset.bp !== undefined) bLine.push(bPool.splice(+b.dataset.bp, 1)[0]); else bPool.push(bLine.splice(+b.dataset.bl, 1)[0]); renderBuild(); }
  function buildCheck() {
    if (bLine.map(function (x) { return x.w; }).join(' ') === bT.join(' ')) { renderBuild(true); win('build', 'Perfect sentence!'); }
    else { fb('bad', 'Almost! Tap a word in the sentence to move it back.'); Art.sfx.bad(); var l = $('#line'); l.classList.add('shake'); setTimeout(function () { l.classList.remove('shake'); }, 400); }
  }
  /* ترتيب الأحداث */
  var oItems = [], oPicked = [];
  function orderGame() {
    mode = 'order'; var n = cur.p.length, idx = [0, Math.round((n - 1) / 3), Math.round(2 * (n - 1) / 3), n - 1].filter(function (v, i, a) { return a.indexOf(v) === i; });
    oItems = shuffleNew(idx.map(function (i) { return {i: i, em: String(cur.p[i][1] || '📖').split(/\s+/)[0], t: cur.p[i][2]}; })); oPicked = []; renderOrder();
  }
  function renderOrder(res) {
    $('#rbody').innerHTML = '<div class="panel turn"><div class="qhead"><span>🔢 Story Order · ' + A('ترتيب الأحداث') + '</span><span>' + oPicked.length + ' / ' + oItems.length + '</span></div><p class="sub">What happened first? Tap the events in order. · ' + A('ماذا حدث أولًا؟ رتّب الأحداث.') + '</p>' +
      '<div class="order">' + oItems.map(function (x, k) { var pos = oPicked.indexOf(k), cls = res ? (res[k] ? 'ok' : 'no') : ''; return '<button class="ev ' + (pos >= 0 ? 'set ' : '') + cls + '" data-ev="' + k + '"><span class="num">' + (pos >= 0 ? pos + 1 : '') + '</span><span class="emo">' + esc(x.em) + '</span><span>' + esc(x.t) + '</span></button>'; }).join('') + '</div>' +
      '<p class="fb" id="fb" aria-live="polite"></p><div class="row"><button class="nav" id="oCheck" ' + (oPicked.length < oItems.length || res ? 'disabled' : '') + '>Check</button><button class="nav ghost" id="oReset">Start again</button>' + back() + '</div></div>';
  }
  function orderTap(b) { var k = +b.dataset.ev; if (oPicked.indexOf(k) >= 0) return; Art.sfx.tap(); oPicked.push(k); renderOrder(); }
  function orderCheck() {
    var sorted = oItems.map(function (x) { return x.i; }).sort(function (a, b) { return a - b; }), res = {}, all = true;
    oPicked.forEach(function (k, pos) { res[k] = oItems[k].i === sorted[pos]; if (!res[k]) all = false; });
    renderOrder(res); if (all) win('order', 'You put the story in order!'); else { fb('bad', 'Some are in the wrong place. Press “Start again” and try once more!'); Art.sfx.bad(); }
  }
  function win(k, msg) { if (me()) D.act({type: 'game', g: k, book: cur.id}); fb('good', '🎉 ' + msg); Art.sfx.win(); Art.confetti(110); sayCommon(msg); }

  /* فكّر بعمق */
  function think() {
    mode = 'think'; var h = cur.h;
    $('#rbody').innerHTML = '<div class="panel think turn"><div class="qhead"><span>💡 Think Deeper · ' + A('فكّر بعمق') + '</span></div><div class="qrow"><p class="q">' + esc(h[0]) + '</p>' + spk('h') + '</div>' +
      '<textarea id="tans" aria-label="My answer" placeholder="Write your idea here… Start with: I think… because…  (يمكنك الكتابة بالإنجليزية أو العربية)"></textarea>' +
      '<div class="row"><button class="nav purple" id="showHint">Show an example answer</button><button class="nav" id="tDone">I\'m done ✓</button>' + back() + '</div><div class="hint" id="hint" hidden><b>Example answer:</b><br>' + esc(h[1] || '') + '</div><p class="fb" id="fb" aria-live="polite"></p></div>';
  }
  function thinkDone() {
    var v = ($('#tans').value || '').trim();
    if (v.split(/\s+/).filter(Boolean).length < 3) { fb('bad', 'Write a little more. Try: I think… because…'); return; }
    if (me()) D.act({type: 'think', book: cur.id, txt: v.slice(0, 1500)});
    fb('good', 'Wonderful thinking! 💡 ' + (me() ? 'Your teacher can see your idea.' : '')); Art.sfx.win(); Art.confetti(80); sayCommon('Wonderful thinking!'); $('#tDone').disabled = true;
  }

  /* اقرأ وسجّل صوتك */
  var rec = null, recBlob = null, recUrl = null, recT0 = 0, recTimer = 0, MAXREC = 240;
  function canRec() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder); }
  function recMime() { var L = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus']; for (var i = 0; i < L.length; i++) try { if (MediaRecorder.isTypeSupported(L[i])) return L[i]; } catch (e) {} return ''; }
  function recPanel() {
    mode = 'rec'; recBlob = null;
    var pages = cur.p.map(function (p, i) { return '<div class="tp"><span class="tpn">' + (i + 1) + '</span><p>' + esc(p[2]) + '</p></div>'; }).join('');
    $('#rbody').innerHTML = '<div class="panel recp turn"><div class="qhead"><span>🎙️ Read & Record · ' + A('اقرأ وسجّل صوتك') + '</span><span id="recT">0:00</span></div>' +
      '<p class="sub">Press the red button and read the whole story aloud. Your teacher will listen and send you stars! · ' + A('اضغط الزر الأحمر واقرأ القصة كاملة بصوتك، وستستمع المعلمة وترسل لك النجوم!') + '</p>' +
      '<div class="tele" id="tele">' + pages + '</div><canvas id="wave" class="wave" height="70"></canvas>' +
      '<div class="recctl" id="recctl">' + (canRec() ? '<button class="recbtn" id="recGo" aria-label="Record"><i></i></button>' : '<p class="fb bad">Recording is not supported in this browser. Try Safari or Chrome.</p>') + '</div>' +
      '<p class="fb" id="fb" aria-live="polite"></p><div class="row">' + back() + '</div></div>';
  }
  function recStart() {
    navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true}}).then(function (stream) {
      var mt = recMime(), opt = {audioBitsPerSecond: 24000}; if (mt) opt.mimeType = mt; var mr;
      try { mr = new MediaRecorder(stream, opt); } catch (e) { mr = new MediaRecorder(stream); }
      var chunks = []; mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      mr.onstop = function () { stream.getTracks().forEach(function (t) { t.stop(); }); recBlob = new Blob(chunks, {type: (mr.mimeType || mt || 'audio/webm').split(';')[0]}); recBlob._dur = Math.round((Date.now() - recT0) / 1000); recDone(); };
      rec = {mr: mr, stream: stream}; mr.start(1000); recT0 = Date.now(); wave(stream);
      $('#recctl').innerHTML = '<button class="recbtn on" id="recStop" aria-label="Stop"><i></i></button><span class="recl">Recording… tap to stop · ' + A('جارٍ التسجيل… اضغط للإيقاف') + '</span>';
      recTimer = setInterval(function () { var s = Math.round((Date.now() - recT0) / 1000); var t = $('#recT'); if (t) t.textContent = fmtDur(s); var tl = $('#tele'); if (tl) tl.scrollTop += 0.0; if (s >= MAXREC) recStop(); }, 500);
    }).catch(function () { fb('bad', 'Please allow the microphone, then try again. · ' + A('اسمح باستخدام الميكروفون ثم حاول مرة أخرى')); });
  }
  function recStop() { clearInterval(recTimer); if (rec && rec.mr.state !== 'inactive') rec.mr.stop(); rec = null; }
  function recDone() {
    if (recUrl) URL.revokeObjectURL(recUrl); recUrl = URL.createObjectURL(recBlob);
    var c = $('#recctl'); if (!c) return;
    c.innerHTML = '<audio controls src="' + recUrl + '"></audio><div class="row center"><button class="nav" id="recSend">📤 Send to my teacher</button><button class="nav ghost" id="recAgain">🔁 Record again</button></div>';
    if (recBlob._dur < 3) fb('bad', 'That was very short. Record again and read the whole story.');
  }
  function recSend() {
    var b = $('#recSend'); if (!b) return; b.disabled = true; b.textContent = 'Sending…';
    if (!me()) { fb('good', 'Preview only: students send their recordings to the teacher.'); return; }
    D.rec({book: cur.id, dur: recBlob._dur || 0}, recBlob).then(function () {
      fb('good', '🎉 Your recording was sent to your teacher. · ' + A('وصل تسجيلك إلى المعلمة')); Art.confetti(140); Art.sfx.win(); sayCommon('Your recording was sent to your teacher.');
      $('#recctl').innerHTML = '<div class="sent"><span class="emo">📬</span><b>Sent!</b></div>';
    }).catch(function (e) { b.disabled = false; b.textContent = '📤 Send to my teacher'; fb('bad', e && e.message === 'too-big' ? 'The recording is too long. Please record a shorter reading (under 4 minutes).' : 'Could not send. Check the internet and try again.'); });
  }
  var wRaf = 0;
  function wave(stream) {
    try {
      var ac = new (window.AudioContext || window.webkitAudioContext)(), src = ac.createMediaStreamSource(stream), an = ac.createAnalyser(); an.fftSize = 256; src.connect(an);
      var cv = $('#wave'), c = cv.getContext('2d'), data = new Uint8Array(an.frequencyBinCount); cv.width = cv.clientWidth * 2;
      (function draw() {
        if (!rec) { cancelAnimationFrame(wRaf); try { ac.close(); } catch (e) {} return; }
        an.getByteFrequencyData(data); c.clearRect(0, 0, cv.width, cv.height); var n = 48, bw = cv.width / n;
        for (var i = 0; i < n; i++) { var v = data[Math.floor(i * data.length / n / 1.6)] / 255, h = Math.max(4, v * cv.height); c.fillStyle = 'hsl(' + (340 + i * 2) + ',85%,' + (62 - v * 10) + '%)'; c.beginPath(); c.roundRect ? c.roundRect(i * bw + 2, (cv.height - h) / 2, bw - 4, h, 4) : c.rect(i * bw + 2, (cv.height - h) / 2, bw - 4, h); c.fill(); }
        wRaf = requestAnimationFrame(draw);
      })();
    } catch (e) {}
  }

  /* ---------- النقر ---------- */
  function onClick(e) {
    var t = e.target.closest('button,.w'); if (!t) return;
    if (t.classList.contains('w')) { sayWord(+t.dataset.k); return; }
    if (t.dataset.line !== undefined) { var li = +t.dataset.line; if (li >= 0) playLine(li); return; }
    var a = t.dataset.act;
    if (a) { stopTalk(); if (rec) recStop(); ({hub: hub, quiz: quiz, match: match, build: build, order: orderGame, think: think, rec: recPanel})[a](); $('#rbody').scrollTop = 0; return; }
    if (t.classList.contains('opt')) return quizPick(t);
    if (t.dataset.mw !== undefined || t.dataset.mp !== undefined) return matchTap(t);
    if (t.dataset.bp !== undefined || t.dataset.bl !== undefined) return buildTap(t);
    if (t.dataset.ev !== undefined) return orderTap(t);
    switch (t.id) {
      case 'rHome': case 'rHome2': return close();
      case 'rNext': return next();
      case 'rPrev': return prev();
      case 'rListen': if (t.classList.contains('on')) { auto = false; var ab = $('#rAuto'); if (ab) ab.classList.remove('on'); return stopTalk(); } return readPage();
      case 'rSlow': slow = !slow; lsSet('slow', slow); t.classList.toggle('on', slow); if (au) au.playbackRate = slow ? 0.78 : 1; return;
      case 'rAuto': auto = !auto; t.classList.toggle('on', auto); if (auto) { if (pi < 0) next(); else readPage(function () { if (auto) setTimeout(function () { if (auto && mode === 'read') next(); }, 700); }); } else stopTalk(); return;
      case 'reread': pi = 0; return renderPage(1);
      case 'bCheck': return buildCheck();
      case 'oCheck': return orderCheck();
      case 'oReset': oPicked = []; return renderOrder();
      case 'showHint': $('#hint').hidden = false; return;
      case 'tDone': return thinkDone();
      case 'recGo': return recStart();
      case 'recStop': return recStop();
      case 'recAgain': return recPanel();
      case 'recSend': return recSend();
    }
  }
  /* السحب بين الصفحات على الجوال */
  var sx = 0, sy = 0;
  document.addEventListener('touchstart', function (e) { if (!Reader.open || mode !== 'read') return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, {passive: true});
  document.addEventListener('touchend', function (e) { if (!Reader.open || mode !== 'read' || !sx) return; var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = 0; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0) next(); else prev(); } }, {passive: true});
  document.addEventListener('keydown', function (e) { if (!Reader.open || mode !== 'read' || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') prev(); });

  return {dbg: function () { return {t: au && au.currentTime, p: au && au.paused, stop: stopAt, hl: hlPage, pi: pi, src: au && au.src}; }, open: false, openBook: open, close: close, sceneOf: sceneOf, figs: figs, lvChip: lvChip};
})();
