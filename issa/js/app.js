/* =====================================================================
   منصة أ. عيسى الجهضمي · تدريبات سؤال الكلمات للصف الخامس · مدرسة الحواري
   الطالب: يكتب اسمه فقط ويبدأ. المعلم: دخول بكلمة مرور ويرى الإحصائيات.
   البيانات: Firebase najm-alusbu-8613، مجموعة issa_sub (مستند لكل محاولة، إنشاء فقط،
   فلا تُكتب حالة كاملة فوق أخرى ولا يمحو جهاز عمل جهاز آخر).
   ===================================================================== */
'use strict';
var FB = {apiKey:"AIzaSyD36s5fxlmZG81sKmpcdBJM8OrTXd0_tYo",authDomain:"najm-alusbu-8613.firebaseapp.com",projectId:"najm-alusbu-8613",storageBucket:"najm-alusbu-8613.firebasestorage.app",messagingSenderId:"133814050788",appId:"1:133814050788:web:74fba9d603434670fb31f1"};
var EMU = /[?&]emu=1/.test(location.search);
if (EMU) FB = Object.assign({}, FB, {projectId:'demo-issa'});
var TEACHER = 'ustadh@issa.ofuq.team', SDOM = 'talib.issa.ofuq.team', COL = 'issa_sub';
/* Firebase يشترط 6 أحرف على الأقل، والمعلم يكتب كلمة قصيرة (11): تُكمَّل هنا بلاحقة ثابتة */
function tpw(p) { return 'issa-' + String(p).trim() + '-hawari'; }
var SCHOOL = 'مدرسة الحواري', TNAME = 'أ. عيسى الجهضمي';

/* ---------- أدوات ---------- */
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function rid() { return Math.random().toString(36).slice(2, 10); }
function pct(v) { return v == null || !isFinite(v) ? '—' : (Math.round(v * 10) / 10) + '%'; }
function cls(p) { return p >= 80 ? 'ok' : p >= 60 ? 'mid' : 'low'; }
function dt(ms) { if (!ms) return '—'; var d = new Date(ms); return d.toLocaleDateString('ar-OM-u-nu-latn', {day:'numeric', month:'short'}) + ' · ' + d.toLocaleTimeString('ar-OM-u-nu-latn', {hour:'numeric', minute:'2-digit'}); }
function normName(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
function nkey(s) { return normName(s).replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ًٌٍَُِّْـ]/g, '').toLowerCase(); }
function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
function greet() { var h = new Date().getHours(); return h < 12 ? 'صباح الخير' : 'مساء الخير'; }
function modelOf(id) { return MODELS.filter(function (m) { return m.id === +id; })[0]; }

/* ---------- Firebase ---------- */
var auth, db, CLOUD = false;
try {
  firebase.initializeApp(FB); auth = firebase.auth(); db = firebase.firestore();
  if (EMU) { auth.useEmulator('http://127.0.0.1:9099'); db.useEmulator('127.0.0.1', 8080); }
  else db.enablePersistence({synchronizeTabs:true}).catch(function () {});
  CLOUD = true;
} catch (e) { console.warn('firebase', e); }

var PUB = {v:null, board:[], on:false};
var S = {role:null, name:null, view:'home', subs:[], mine:[], unsub:null, quiz:null, online:navigator.onLine};
addEventListener('online', function () { S.online = true; syncBadge(); });
addEventListener('offline', function () { S.online = false; syncBadge(); });

function ensureDevice() {
  var u = auth.currentUser;
  if (u && u.email !== TEACHER) return Promise.resolve(u);
  var p = u ? auth.signOut() : Promise.resolve();
  return p.then(function () {
    var d = ls('issa_dev');
    if (d && d.e) return auth.signInWithEmailAndPassword(d.e, d.p).then(function (c) { return c.user; }).catch(function (e) {
      if (/user-not-found|invalid-credential|invalid-login/.test(e.code || '')) return mk(); throw e; });
    return mk();
  });
  function mk() {
    var d = {e: 's' + rid() + rid().slice(0, 4) + '@' + SDOM, p: rid() + rid() + 'A1'};
    ls('issa_dev', d);
    return auth.createUserWithEmailAndPassword(d.e, d.p).then(function (c) { return c.user; });
  }
}

/* ---------- اللوحة العامة: الزوار ومن أكملوا والأكثر تدريبًا ---------- */
function pubStart() {
  if (PUB.on || !CLOUD) return; PUB.on = true;
  var day = new Date().toISOString().slice(0, 10);
  if (ls('issa_vday') !== day) db.collection('issa_pub').doc('visits').set({n:firebase.firestore.FieldValue.increment(1)}, {merge:true}).then(function () { ls('issa_vday', day); }).catch(function (e) { console.warn('visits', e.code); });
  db.collection('issa_pub').doc('visits').onSnapshot(function (d) { PUB.v = d.exists ? d.data().n : 0; drawBoards(); }, function () {});
  db.collection('issa_board').onSnapshot(function (q) {
    PUB.board = q.docs.map(function (d) { var x = d.data(); return {nk:d.id, name:x.name, n:x.n || 0, done:Object.keys(x.ms || {}).length}; });
    drawBoards();
  }, function () {});
}
function boardHTML(compact) {
  var b = PUB.board, done = b.filter(function (x) { return x.done >= MODELS.length; }).length;
  var top = b.slice().sort(function (x, y) { return y.n - x.n || y.done - x.done; }).slice(0, compact ? 5 : 10);
  var medal = ['🥇', '🥈', '🥉'];
  return '<div class="pb-k"><div><b>' + (PUB.v == null ? '…' : PUB.v) + '</b><small>زيارة للمنصة</small></div><div><b>' + b.length + '</b><small>طالبًا تدرّبوا</small></div><div><b>' + done + '</b><small>أكملوا النماذج العشرة</small></div></div>' +
    '<h4>' + I('trophy') + 'الأكثر تدريبًا</h4>' +
    (top.length ? '<ol class="pb-top">' + top.map(function (x, i) { return '<li><span class="md">' + (medal[i] || (i + 1)) + '</span><span class="nm">' + esc(x.name) + '</span><span class="ct">' + x.n + ' محاولة · ' + x.done + '/10</span></li>'; }).join('') + '</ol>' : '<p class="muted" style="margin:0">كن أول المتدرّبين!</p>');
}
function drawBoards() { $$('[data-board]').forEach(function (el) { el.innerHTML = boardHTML(el.dataset.board === 'c'); }); var k = $('#kv'); if (k) k.textContent = PUB.v == null ? '…' : PUB.v; }

/* ---------- الهيكل ---------- */
function sky() {
  var h = '<div class="sky"><div class="wave"></div><div class="wave w2"></div>';
  for (var k = 0; k < 70; k++) h += '<i style="top:' + (Math.random() * 100) + '%;left:' + (Math.random() * 100) + '%;animation-delay:-' + (Math.random() * 4) + 's;' + (Math.random() < .2 ? 'width:3px;height:3px' : '') + '"></i>';
  return h + '</div>';
}
function shell(nav, body) {
  var navH = nav.map(function (n) { return '<button data-go="' + n[0] + '" class="' + (S.view === n[0] ? 'on' : '') + '">' + n[1] + '</button>'; }).join('');
  document.body.innerHTML = sky() +
    '<header class="top"><div class="top-in">' +
      '<div class="brand">' + emblem() + '<div>منصة أ. عيسى الجهضمي<small>' + SCHOOL + ' · الصف الخامس</small></div></div>' +
      '<nav class="nav">' + navH + '</nav><div class="sp"></div>' +
      '<span class="sync hide-s" id="sync"></span>' +
      '<button class="ic-btn" data-act="mode" title="الوضع الليلي / النهاري">' + I(document.documentElement.dataset.mode === 'light' ? 'moon' : 'sun') + '</button>' +
      '<button class="ic-btn" data-act="install" title="ثبّت المنصة على جهازك">' + I('install') + '</button>' +
      '<button class="who" data-act="logout" title="تسجيل الخروج">' + I(S.role === 'teacher' ? 'shield' : 'user') + '<span>' + esc(S.role === 'teacher' ? 'المعلم' : S.name) + '</span>' + I('out') + '</button>' +
    '</div></header>' +
    '<main>' + (nav.length > 1 ? '<div class="nav-m">' + navH + '</div>' : '') + '<div id="view">' + body + '</div></main>' +
    '<div class="foot">' + TNAME + ' · ' + SCHOOL + ' · العام الدراسي 2026/2027</div>' +
    '<div class="modal" id="modal"><div class="dbox" id="dlg"></div></div><div class="toast" id="toast"></div>';
  syncBadge();
}
function syncBadge() {
  var el = $('#sync'); if (!el) return;
  el.className = 'sync hide-s' + (S.online ? '' : ' off');
  el.innerHTML = '<i></i>' + (S.online ? 'متصل ومحفوظ' : 'دون اتصال: يُحفظ ويُرفع لاحقًا');
}
function toast(t) { var el = $('#toast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('on'); }, 2600); }
function modal(h) { $('#dlg').innerHTML = h; $('#modal').classList.add('on'); }
function closeModal() { $('#modal').classList.remove('on'); }

/* ---------- الدخول ---------- */
function loginView(tab, msg) {
  tab = tab || 'st';
  document.documentElement.dataset.mode = 'dark';
  document.body.innerHTML = sky() + '<div class="login">' +
    '<section class="login-side">' +
      '<div class="floaty f1">نماذج التدريب<b>10</b></div><div class="floaty f2">سؤال الكلمات<b>a · b · c</b></div>' +
      '<div class="emb">' + emblem() + '</div>' +
      '<h1>منصة أ. عيسى الجهضمي<span>تدريبات سؤال الكلمات · الصف الخامس · ' + SCHOOL + '</span></h1>' +
      '<p>عشرة نماذج على نمط الاختبار القصير «Then and Now»: اقرأ النص واختر الإجابة الصحيحة a أو b أو c، واعرف نتيجتك فورًا مع شرح كل خطأ.</p>' +
      '<div class="feats"><div>' + I('book') + 'نص قصير بخمسة فراغات في كل نموذج</div><div>' + I('check') + 'تصحيح فوري وتلميح لكل سؤال</div>' +
      '<div>' + I('headset') + 'استمع إلى النص كاملًا بعد الحل</div><div>' + I('chart') + 'إحصائيات للمعلم بأسماء الطلاب ونتائجهم</div></div>' +
    '</section>' +
    '<section class="login-card">' +
      '<div class="tabs"><button data-tab="st" class="' + (tab === 'st' ? 'on' : '') + '">' + I('user') + 'الطالب</button><button data-tab="t" class="' + (tab === 't' ? 'on' : '') + '">' + I('shield') + 'المعلم</button></div>' +
      (tab === 'st' ?
        '<form id="fst" class="col" autocomplete="off"><h2>أهلًا بك يا بطل</h2><p class="school-line">اكتب اسمك وابدأ التدريب مباشرة.</p>' +
        '<label>اسمك<input id="nm" maxlength="60" placeholder="مثال: سالم بن أحمد الجهضمي" value="' + esc(ls('issa_last') || '') + '"></label>' +
        '<p class="err" id="err">' + esc(msg || '') + '</p><button class="btn-gold big" type="submit">' + I('play') + 'ابدأ التدريب</button></form>'
      :
        '<form id="ft" class="col"><h2>دخول المعلم</h2><p class="school-line">' + TNAME + '</p>' +
        '<label>كلمة المرور<input id="pw" type="password" autocomplete="current-password" dir="ltr"></label>' +
        '<p class="err" id="err">' + esc(msg || '') + '</p><button class="btn-gold big" type="submit">' + I('lock') + 'دخول</button>' +
        '<p class="note">' + I('info') + 'الإحصائيات وأسماء الطلاب تظهر للمعلم وحده.</p></form>') +
    '</section><section class="pboard glass" data-board="c">' + boardHTML(true) + '</section></div><div class="modal" id="modal"><div class="dbox" id="dlg"></div></div><div class="toast" id="toast"></div>';
  var f = $('#fst') || $('#ft');
  if (matchMedia('(hover:hover)').matches) setTimeout(function () { var i = $('#nm') || $('#pw'); i && i.focus(); }, 50);
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var b = f.querySelector('button[type=submit]'), er = $('#err');
    if (tab === 'st') {
      var n = normName($('#nm').value);
      if (n.length < 3) { er.textContent = 'اكتب اسمك أولًا.'; return; }
      b.disabled = true; er.textContent = '';
      S.name = n; ls('issa_name', n); ls('issa_last', n);
      startStudent();
    } else {
      var p = $('#pw').value; if (!p) { er.textContent = 'اكتب كلمة المرور.'; return; }
      b.disabled = true; er.textContent = '';
      auth.signInWithEmailAndPassword(TEACHER, tpw(p)).then(function () { startTeacher(); }).catch(function (e) {
        b.disabled = false;
        er.textContent = /too-many/.test(e.code || '') ? 'محاولات كثيرة. انتظر قليلًا ثم أعد المحاولة.' : /network/.test(e.code || '') ? 'لا يوجد اتصال بالإنترنت.' : 'كلمة المرور غير صحيحة.';
      });
    }
  });
}

/* ---------- الطالب ---------- */
function startStudent() {
  S.role = 'student'; S.view = 'home';
  ensureDevice().then(function (u) {
    if (S.unsub) S.unsub();
    S.unsub = db.collection(COL).where('uid', '==', u.uid).onSnapshot(function (q) {
      var k = nkey(S.name);
      S.mine = q.docs.map(rowOf).filter(function (r) { return r.nk === k; });
      if (S.view === 'home') renderStudent();
    }, function (e) { console.warn(e); });
  }).catch(function (e) { console.warn(e); toast('تعذّر الاتصال الآن، وستُحفظ نتائجك على هذا الجهاز.'); });
  renderStudent();
}
function rowOf(d) { var x = d.data({serverTimestamps:'estimate'}); return {id:d.id, uid:x.uid, name:x.name, nk:x.nk, m:x.m, ans:x.ans || [], sc:x.sc, dur:x.dur, at:x.at && x.at.toMillis ? x.at.toMillis() : Date.now(), pend:d.metadata.hasPendingWrites}; }
function bestOf(list, m) { var b = -1; list.forEach(function (r) { if (r.m === m && r.sc > b) b = r.sc; }); return b; }

function renderStudent() {
  S.view = 'home';
  var done = 0, next = null, sum = 0;
  MODELS.forEach(function (m) { var b = bestOf(S.mine, m.id); if (b >= 0) { done++; sum += b; } else if (!next) next = m.id; });
  var full = MODELS.filter(function (m) { return bestOf(S.mine, m.id) === 5; }).length;
  if (!next) { var low = MODELS.slice().sort(function (a, b) { return bestOf(S.mine, a.id) - bestOf(S.mine, b.id); })[0]; if (bestOf(S.mine, low.id) < 5) next = low.id; }
  var p = done / MODELS.length, C = 2 * Math.PI * 64;
  var cards = MODELS.map(function (m, i) {
    var b = bestOf(S.mine, m.id), n = S.mine.filter(function (r) { return r.m === m.id; }).length, dots = '';
    for (var k = 0; k < 5; k++) dots += '<i class="' + (k < b ? 'on' : '') + '"></i>';
    return '<button class="mcard glass' + (b >= 0 ? ' done' : '') + (m.id === next ? ' next' : '') + '" data-quiz="' + m.id + '" style="animation-delay:' + (i * .05) + 's">' +
      '<div style="display:flex;justify-content:space-between;align-items:center"><span class="n">' + m.id + '</span>' + (m.id === next ? '<span class="tag">' + I('sparkle') + 'التالي لك</span>' : b === 5 ? '<span class="tag">' + I('trophy') + 'ممتاز</span>' : '') + '</div>' +
      '<h3 class="en">' + esc(m.title) + '</h3><div class="t-ar">' + esc(m.ar) + '</div>' +
      '<div class="st"><span class="dots">' + dots + '</span><span>' + (b >= 0 ? 'أفضل نتيجة ' + b + '/5' + (n > 1 ? ' · ' + n + ' محاولات' : '') : 'لم تحلّه بعد') + '</span></div></button>';
  }).join('');
  shell([], '<section class="hero"><div><div class="hi">' + I('sparkle') + greet() + '</div><h1>أهلًا يا ' + esc(S.name.split(' ')[0]) + '</h1>' +
    '<p>' + (done === 0 ? 'ابدأ بالنموذج الأول: اقرأ النص واختر الكلمة الصحيحة لكل فراغ.' : done < 10 ? 'أنجزت ' + done + ' من 10 نماذج' + (full ? '، منها ' + full + ' بالدرجة الكاملة' : '') + '. واصل!' : 'أنجزت النماذج العشرة كلها! ' + (full < 10 ? 'أعد النماذج التي لم تأخذ فيها الدرجة الكاملة.' : 'درجة كاملة في كل النماذج، أنت بطل!')) + '</p>' +
    (next ? '<div style="margin-top:14px"><button class="btn-gold" data-quiz="' + next + '">' + I('play') + 'ابدأ النموذج ' + next + '</button></div>' : '') + '</div>' +
    '<div class="ring"><svg viewBox="0 0 150 150"><circle class="bg" cx="75" cy="75" r="64"/><circle class="fg" id="rg" cx="75" cy="75" r="64" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '"/></svg><div class="rv"><b>' + done + '/10</b><small>نماذج أنجزتها</small></div></div></section>' +
    '<h2 class="sec">' + I('book') + 'نماذج التدريب<small>كل نموذج: نص وخمسة أسئلة a · b · c</small></h2><div class="models">' + cards + '</div>' +
    '<h2 class="sec">' + I('trophy') + 'لوحة الأبطال</h2><section class="pboard glass" data-board="f">' + boardHTML(false) + '</section>');
  requestAnimationFrame(function () { setTimeout(function () { var r = $('#rg'); if (r) r.style.strokeDashoffset = C * (1 - p); }, 80); });
}

/* ---------- ورقة النموذج ---------- */
function openQuiz(id, preview) {
  var m = modelOf(id); if (!m) return;
  S.view = 'quiz';
  S.quiz = {m:m, ans:[null, null, null, null, null], done:false, t0:Date.now(), cur:0, preview:!!preview};
  drawQuiz();
  scrollTo(0, 0);
}
function passageHTML(q) {
  var m = q.m;
  return esc(m.text).replace(/\{(\d)\}/g, function (_, n) {
    var k = +n - 1, a = q.ans[k], st = '';
    if (q.done) st = a === m.q[k].a ? ' ok' : ' no';
    else if (a != null) st = ' f';
    if (!q.done && k === q.cur) st += ' cur';
    var w = a != null ? m.q[k].o[a] : '______';
    if (q.done && a !== m.q[k].a) w = m.q[k].o[m.q[k].a];
    return '<span class="blank' + st + '" data-k="' + k + '"><i>(' + n + ')</i>' + esc(w) + '</span>';
  });
}
function drawQuiz() {
  var q = S.quiz, m = q.m, n = q.ans.filter(function (a) { return a != null; }).length, sc = 0;
  m.q.forEach(function (x, k) { if (q.ans[k] === x.a) sc++; });
  var qs = m.q.map(function (x, k) {
    var o = x.o.map(function (w, j) {
      var c = '';
      if (q.done) { if (j === x.a) c = 'right'; else if (q.ans[k] === j) c = 'wrong'; }
      else if (q.ans[k] === j) c = 'sel';
      return '<button class="opt ' + c + '" data-k="' + k + '" data-j="' + j + '"' + (q.done ? ' disabled' : '') + '><span>' + 'abc'[j] + '.</span>' + esc(w) + '</button>';
    }).join('');
    var tip = '';
    if (q.done && q.ans[k] !== x.a) tip = '<div class="tip"><b>الإجابة الصحيحة: <span class="en">' + 'abc'[x.a] + '. ' + esc(x.o[x.a]) + '</span></b><br>' + esc(SKILLS[x.k].tip) + '</div>';
    return '<div class="q' + (!q.done && k === q.cur ? ' cur' : '') + '"><b>(' + (k + 1) + ')</b><div class="opts">' + o + '</div>' + tip + '</div>';
  }).join('');
  var stars = ''; for (var s = 0; s < 5; s++) stars += I('star', s < sc ? 'on' : '');
  var side = q.done ?
    '<div class="glass score"><small class="muted">نتيجتك</small><b>' + sc + '/5</b><div class="stars">' + stars + '</div><p>' + (sc === 5 ? 'ممتاز! إجابات صحيحة كلها.' : sc >= 4 ? 'رائع! خطأ واحد فقط، اقرأ التلميح.' : sc >= 3 ? 'جيد، راجع التلميحات ثم أعد المحاولة.' : 'لا بأس، اقرأ التلميحات وأعد المحاولة.') + '</p></div>' +
    '<div class="glass col"><button class="btn-line" data-act="listen">' + I('headset') + 'استمع إلى النص كاملًا</button><audio id="au" preload="none" src="audio/m' + m.id + '.mp3"></audio>' +
    '<button class="btn-line" data-act="retry">' + I('redo') + 'أعد المحاولة</button>' +
    (m.id < 10 ? '<button class="btn-gold" data-quiz="' + (m.id + 1) + '">النموذج ' + (m.id + 1) + I('next') + '</button>' : '') +
    '<button class="btn-line" data-act="home">' + I('home') + 'كل النماذج</button></div>'
    :
    '<div class="glass col"><small class="muted">أجبت ' + n + ' من 5</small><div class="prog"><i style="width:' + (n * 20) + '%"></i></div>' +
    '<p class="muted" style="margin:4px 0 0;font-size:.9rem">اختر الكلمة المناسبة لكل فراغ، ثم اضغط «صحّح إجاباتي».</p>' +
    '<button class="btn-gold big" data-act="check"' + (n < 5 ? ' disabled' : '') + '>' + I('check') + 'صحّح إجاباتي</button>' +
    '<button class="btn-line" data-act="home">' + I('home') + 'كل النماذج</button></div>';
  var body = '<div class="quiz' + (q.done ? ' done' : '') + '"><article class="paper"><div class="ph"><div><h2>Model ' + m.id + ' · ' + esc(m.title) + '</h2><small>English · Grade 5 · Grammar &amp; Vocabulary</small></div><div class="mk">' + (q.done ? sc + ' / 5' : '5 marks') + '</div></div>' +
    '<p class="inst">Read the text. Choose the correct answer: a, b or c.</p>' +
    '<div class="passage"><h3>' + esc(m.title) + '</h3>' + passageHTML(q) + '</div><div class="qs">' + qs + '</div></article>' +
    '<aside class="side">' + side + '</aside></div>' + (q.done ? '' : '<i data-pdadd hidden></i>');
  if ($('#view') && $('.top')) $('#view').innerHTML = body; else shell([], body);
  if (S.role === 'teacher') { $$('.nav button,.nav-m button').forEach(function (b) { b.classList.toggle('on', b.dataset.go === 'models'); }); }
}
function pick(k, j) {
  var q = S.quiz; if (!q || q.done) return;
  q.ans[k] = j;
  var nx = -1; for (var t = 1; t <= 5; t++) { var c = (k + t) % 5; if (q.ans[c] == null) { nx = c; break; } }
  q.cur = nx < 0 ? k : nx;
  drawQuiz();
}
function check() {
  var q = S.quiz; if (!q || q.ans.indexOf(null) >= 0) return;
  q.done = true;
  var sc = 0; q.m.q.forEach(function (x, k) { if (q.ans[k] === x.a) sc++; });
  drawQuiz();
  if (innerWidth < 980) scrollTo({top:0, behavior:'smooth'});
  if (sc === 5) confetti();
  if (q.preview || S.role !== 'student') return;
  var rec = {uid:'', name:S.name, nk:nkey(S.name), m:q.m.id, ans:q.ans.slice(), sc:sc, dur:Math.round((Date.now() - q.t0) / 1000), at:firebase.firestore.FieldValue.serverTimestamp(), v:1};
  ensureDevice().then(function (u) {
    rec.uid = u.uid;
    var ms = {}; ms[q.m.id] = 1;
    db.collection('issa_board').doc(rec.nk).set({name:S.name, n:firebase.firestore.FieldValue.increment(1), ms:ms}, {merge:true}).catch(function (e) { console.warn('board', e.code); });
    return db.collection(COL).add(rec); })
    .then(function () { toast(S.online ? 'حُفظت نتيجتك ' + sc + '/5' : 'حُفظت نتيجتك وستُرفع عند الاتصال'); })
    .catch(function (e) { console.warn(e); toast('لم تُحفظ النتيجة، تحقّق من الاتصال.'); });
  if (!S.online) toast('حُفظت نتيجتك وستُرفع عند الاتصال');
}
function confetti() {
  var c = document.createElement('div'); c.className = 'confetti';
  var col = ['#F3C334', '#2FA37A', '#0E9BA0', '#F7DA7A', '#ffffff'];
  for (var k = 0; k < 90; k++) c.innerHTML += '<i style="left:' + (Math.random() * 100) + '%;background:' + col[k % 5] + ';animation-delay:' + (Math.random() * .8) + 's;animation-duration:' + (2 + Math.random() * 1.5) + 's"></i>';
  document.body.appendChild(c); setTimeout(function () { c.remove(); }, 4200);
}

/* ---------- المعلم ---------- */
var TNAV = [['dash', 'لوحة الإحصائيات'], ['students', 'الطلاب'], ['models', 'النماذج'], ['real', 'أسئلة الامتحان']];
function startTeacher() {
  S.role = 'teacher'; S.view = 'dash';
  shell(TNAV, '<div class="empty">' + I('cloud') + '<div>جارٍ تحميل النتائج…</div></div>');
  if (S.unsub) S.unsub();
  S.unsub = db.collection(COL).onSnapshot(function (q) {
    S.subs = q.docs.map(rowOf).sort(function (a, b) { return b.at - a.at; });
    if (S.view !== 'quiz' && !$('#modal.on')) tView();
  }, function (e) { console.warn(e); $('#view').innerHTML = '<div class="empty">' + I('alert') + '<div>تعذّر تحميل النتائج: ' + esc(e.code || e.message) + '</div></div>'; });
}
function stats() {
  var st = {}, mods = {}, sk = {}, real = {1:{c:0, n:0, by:{}}, 2:{c:0, n:0, by:{}}, 3:{c:0, n:0, by:{}}, 4:{c:0, n:0, by:{}}, 5:{c:0, n:0, by:{}}}, tot = 0, full = 0;
  MODELS.forEach(function (m) { mods[m.id] = {n:0, sum:0, q:m.q.map(function () { return {c:0, n:0, w:[0, 0, 0]}; })}; });
  Object.keys(SKILLS).forEach(function (k) { sk[k] = {c:0, n:0}; });
  S.subs.forEach(function (r) {
    var m = modelOf(r.m); if (!m) return;
    var s = st[r.nk] || (st[r.nk] = {nk:r.nk, name:r.name, atts:[], best:{}, last:0});
    s.atts.push(r); if (r.at > s.last) { s.last = r.at; s.name = r.name; }
    if (!(r.m in s.best) || r.sc > s.best[r.m]) s.best[r.m] = r.sc;
    tot += r.sc; if (r.sc === 5) full++;
    var M = mods[r.m]; M.n++; M.sum += r.sc;
    m.q.forEach(function (x, k) {
      var ok = r.ans[k] === x.a, Q = M.q[k]; Q.n++; if (ok) Q.c++; else if (r.ans[k] != null) Q.w[r.ans[k]]++;
      sk[x.k].n++; if (ok) sk[x.k].c++;
      if (x.r) { var R = real[x.r]; R.n++; if (ok) R.c++; var b = R.by[r.m] || (R.by[r.m] = {c:0, n:0}); b.n++; if (ok) b.c++; }
    });
  });
  var list = Object.keys(st).map(function (k) {
    var s = st[k], ms = Object.keys(s.best); s.done = ms.length;
    s.avg = ms.length ? ms.reduce(function (a, m) { return a + s.best[m]; }, 0) / ms.length / 5 * 100 : 0;
    s.lastSc = s.atts.slice().sort(function (a, b) { return b.at - a.at; })[0];
    return s;
  }).sort(function (a, b) { return a.name.localeCompare(b.name, 'ar'); });
  return {list:list, mods:mods, sk:sk, real:real, n:S.subs.length, avg:S.subs.length ? tot / S.subs.length / 5 * 100 : null, full:S.subs.length ? full / S.subs.length * 100 : null};
}
function tView() {
  $$('.nav button,.nav-m button').forEach(function (b) { b.classList.toggle('on', b.dataset.go === S.view); });
  var X = stats(), h = '';
  if (S.view === 'dash') h = tDash(X); else if (S.view === 'students') h = tStudents(X); else if (S.view === 'models') h = tModels(X); else if (S.view === 'real') h = tReal(X);
  $('#view').innerHTML = h;
  var s = $('#q'); if (s) { s.value = S.search || ''; s.addEventListener('input', function () { S.search = s.value; filterRows(); }); filterRows(); }
}
function kpi(i, l, v, e, d) { return '<div class="kpi glass" style="animation-delay:' + (d || 0) + 's"><span class="k-i">' + I(i) + '</span><div><small>' + l + '</small><b>' + v + '</b>' + (e ? '<em>' + e + '</em>' : '') + '</div></div>'; }
function bar(l, p, v) { return '<div class="bar-r"><span>' + l + '</span><div class="tr"><i style="width:' + Math.max(0, Math.min(100, p || 0)) + '%"></i></div><b>' + (v != null ? v : pct(p)) + '</b></div>'; }
function realAcc(X) { var c = 0, n = 0; for (var r = 1; r <= 5; r++) { c += X.real[r].c; n += X.real[r].n; } return n ? c / n * 100 : null; }
function tDash(X) {
  var C = 2 * Math.PI * 64, avg = X.avg || 0, today0 = new Date(); today0.setHours(0, 0, 0, 0);
  var todayN = S.subs.filter(function (r) { return r.at >= today0.getTime(); }).length;
  var doneAll = X.list.filter(function (s) { return s.done === 10; }).length;
  var h = '<section class="hero"><div><div class="hi">' + I('sparkle') + greet() + ' أستاذ عيسى</div><h1>لوحة الإحصائيات</h1><p>تدريبات سؤال الكلمات للصف الخامس · ' + SCHOOL + '</p>' +
    '<p style="margin-top:8px">' + (X.n ? 'تدرّب ' + X.list.length + ' طالبًا حتى الآن بـ' + X.n + ' محاولة، منها ' + todayN + ' اليوم.' : 'لم يتدرّب أي طالب بعد. شارك رابط المنصة مع طلابك: يكتب الطالب اسمه فقط ويبدأ.') + '</p></div>' +
    '<div class="ring"><svg viewBox="0 0 150 150"><circle class="bg" cx="75" cy="75" r="64"/><circle class="fg" cx="75" cy="75" r="64" stroke-dasharray="' + C + '" stroke-dashoffset="' + (C * (1 - avg / 100)) + '"/></svg><div class="rv"><b>' + (X.avg == null ? '—' : Math.round(avg) + '%') + '</b><small>متوسط الدرجات</small></div></div></section>';
  h += '<div class="kpis">' + kpi('eye', 'زوار المنصة', '<span id="kv">' + (PUB.v == null ? '…' : PUB.v) + '</span>', 'كل جهاز يُحسب مرة في اليوم', 0) + kpi('users', 'عدد الطلاب', X.list.length, doneAll + ' أنجزوا النماذج العشرة', 0) + kpi('report', 'عدد المحاولات', X.n, todayN + ' اليوم', .05) +
    kpi('target', 'متوسط الدرجات', pct(X.avg), 'من كل المحاولات', .1) + kpi('trophy', 'الدرجة الكاملة 5/5', pct(X.full), 'من المحاولات', .15) +
    kpi('star', 'أسئلة الامتحان الحقيقي', pct(realAcc(X)), 'نسبة الإجابات الصحيحة', .2) + '</div>';
  var mb = MODELS.map(function (m) { var M = X.mods[m.id]; return bar('نموذج ' + m.id, M.n ? M.sum / M.n / 5 * 100 : 0, M.n ? pct(M.sum / M.n / 5 * 100) : '—'); }).join('');
  var sb = Object.keys(SKILLS).map(function (k) { var s = X.sk[k]; return bar(SKILLS[k].n, s.n ? s.c / s.n * 100 : 0, s.n ? pct(s.c / s.n * 100) : '—'); }).join('');
  h += '<div class="grid2" style="margin-top:16px"><div class="panel glass"><h3>' + I('chart') + 'متوسط كل نموذج</h3><div class="bars">' + mb + '</div></div>' +
    '<div class="panel glass"><h3>' + I('target') + 'الإتقان حسب المهارة</h3><div class="bars">' + sb + '</div>' +
    '<p class="muted" style="font-size:.85rem;margin:12px 0 0">أضعف مهارة تحتاج مراجعة في الحصة: <b>' + weakest(X) + '</b></p></div></div>';
  var feed = S.subs.slice(0, 12).map(function (r) { return '<div><span>' + I('user') + ' <b>' + esc(r.name) + '</b> · نموذج ' + r.m + '</span><span><span class="pill p-' + cls(r.sc * 20) + '">' + r.sc + '/5</span> <small>' + dt(r.at) + '</small></span></div>'; }).join('');
  h += '<h2 class="sec">' + I('trophy') + 'لوحة الأبطال<small>تظهر للطلاب في صفحة الدخول</small></h2><section class="pboard glass" data-board="f">' + boardHTML(false) + '</section>';
  h += '<h2 class="sec">' + I('log') + 'آخر المحاولات<small><button class="btn-line sm" data-go="students">كل الطلاب</button></small></h2><div class="feed">' + (feed || '<div class="empty">لا محاولات بعد.</div>') + '</div>';
  return h;
}
function weakest(X) { var w = null, wp = 101; Object.keys(X.sk).forEach(function (k) { var s = X.sk[k]; if (s.n) { var p = s.c / s.n * 100; if (p < wp) { wp = p; w = k; } } }); return w ? SKILLS[w].n + ' (' + pct(wp) + ')' : '—'; }
function tStudents(X) {
  var rows = X.list.map(function (s, i) {
    var mini = MODELS.map(function (m) { var b = s.best[m.id]; return '<i class="' + (b == null ? '' : cls(b * 20)) + '" title="نموذج ' + m.id + (b == null ? ': لم يحلّه' : ': ' + b + '/5') + '">' + (b == null ? '' : b) + '</i>'; }).join('');
    return '<tr class="cl" data-st="' + esc(s.nk) + '" data-name="' + esc(nkey(s.name)) + '"><td>' + (i + 1) + '</td><td><b>' + esc(s.name) + '</b></td><td>' + s.atts.length + '</td><td>' + s.done + '/10</td><td><span class="pill p-' + cls(s.avg) + '">' + pct(s.avg) + '</span></td><td><span class="mini">' + mini + '</span></td><td><small class="muted">' + dt(s.last) + '</small></td></tr>';
  }).join('');
  return '<h2 class="sec" style="margin-top:6px">' + I('users') + 'الطلاب <span class="pill p-mid">' + X.list.length + '</span><small>اضغط على اسم الطالب لترى محاولاته</small></h2>' +
    '<div class="tools"><label class="search">' + I('search') + '<input id="q" placeholder="ابحث باسم الطالب"></label><button class="btn-line" data-act="xls">' + I('xls') + 'تصدير Excel</button><button class="btn-line" data-act="print">' + I('print') + 'طباعة</button></div>' +
    (rows ? '<div class="tbl-w glass"><table class="tbl"><thead><tr><th>#</th><th>اسم الطالب</th><th>المحاولات</th><th>النماذج المنجزة</th><th>متوسط أفضل الدرجات</th><th>أفضل درجة في كل نموذج (1←10)</th><th>آخر نشاط</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<div class="empty glass">' + I('users') + '<div>لم يدخل أي طالب بعد.</div></div>');
}
function filterRows() { var k = nkey(S.search || ''); $$('tr[data-st]').forEach(function (tr) { tr.style.display = !k || tr.dataset.name.indexOf(k) >= 0 ? '' : 'none'; }); }
function studentModal(nk) {
  var X = stats(), s = X.list.filter(function (x) { return x.nk === nk; })[0]; if (!s) return closeModal();
  var grid = MODELS.map(function (m) { var b = s.best[m.id]; return '<div class="' + (b === 5 ? 'rl' : '') + '">نموذج ' + m.id + '<b>' + (b == null ? '—' : b + '/5') + '</b></div>'; }).join('');
  var at = s.atts.slice().sort(function (a, b) { return b.at - a.at; }).map(function (r) {
    var m = modelOf(r.m), wr = m.q.map(function (x, k) { return r.ans[k] === x.a ? '' : '(' + (k + 1) + ') ' + (r.ans[k] == null ? '—' : x.o[r.ans[k]]) + ' ✗'; }).filter(Boolean).join('  ·  ');
    return '<tr><td>' + dt(r.at) + '</td><td>نموذج ' + r.m + '</td><td><span class="pill p-' + cls(r.sc * 20) + '">' + r.sc + '/5</span></td><td class="en" style="font-size:.85rem">' + esc(wr || '✓') + '</td><td>' + (r.dur ? Math.max(1, Math.round(r.dur / 60)) + ' د' : '') + '</td><td><button class="btn-line sm danger" data-del="' + r.id + '" title="حذف المحاولة">' + I('trash') + '</button></td></tr>';
  }).join('');
  modal('<div class="dbox-h"><span class="k-i" style="color:var(--gold)">' + I('user') + '</span><h3>' + esc(s.name) + '</h3><button class="ic-btn" data-act="close">' + I('close') + '</button></div>' +
    '<div class="kpis" style="grid-template-columns:repeat(3,1fr)">' + kpi('report', 'المحاولات', s.atts.length) + kpi('book', 'النماذج المنجزة', s.done + '/10') + kpi('target', 'متوسط أفضل الدرجات', pct(s.avg)) + '</div>' +
    '<div class="qa" style="grid-template-columns:repeat(5,1fr)">' + grid + '</div>' +
    '<h3 style="margin:18px 0 8px;font-size:1rem">كل المحاولات</h3><div class="tbl-w"><table class="tbl"><thead><tr><th>الوقت</th><th>النموذج</th><th>الدرجة</th><th>الأخطاء</th><th>المدة</th><th></th></tr></thead><tbody>' + at + '</tbody></table></div>' +
    '<div class="row-btns"><button class="btn-line danger" data-delall="' + esc(s.nk) + '">' + I('trash') + 'حذف كل محاولات الطالب</button><button class="btn-gold" data-act="close">إغلاق</button></div>');
}
function tModels(X) {
  return '<h2 class="sec" style="margin-top:6px">' + I('book') + 'النماذج العشرة<small>نسبة الإجابات الصحيحة لكل سؤال، والإطار الذهبي = سؤال من الامتحان الحقيقي</small></h2><div class="models wide">' +
    MODELS.map(function (m, i) {
      var M = X.mods[m.id];
      var qa = m.q.map(function (x, k) {
        var Q = M.q[k], p = Q.n ? Q.c / Q.n * 100 : null, w = -1, wn = 0;
        Q.w.forEach(function (c, j) { if (c > wn) { wn = c; w = j; } });
        return '<div class="' + (x.r ? 'rl' : '') + '" title="' + esc(x.o[x.a]) + (w >= 0 ? ' · أكثر خطأ: ' + x.o[w] : '') + '">(' + (k + 1) + ')<b class="en">' + (p == null ? '—' : Math.round(p) + '%') + '</b><span class="en">' + esc(x.o[x.a]) + '</span></div>';
      }).join('');
      return '<div class="mcard glass" style="animation-delay:' + (i * .04) + 's;cursor:default"><div style="display:flex;justify-content:space-between;align-items:center"><span class="n">' + m.id + '</span><span class="muted" style="font-size:.85rem">' + M.n + ' محاولة · متوسط ' + (M.n ? pct(M.sum / M.n / 5 * 100) : '—') + '</span></div>' +
        '<h3 class="en">' + esc(m.title) + '</h3><div class="t-ar">' + esc(m.ar) + '</div><div class="qa">' + qa + '</div>' +
        '<button class="btn-line sm" data-preview="' + m.id + '">' + I('eye') + 'افتح النموذج وجرّبه</button></div>';
    }).join('') + '</div>';
}
function tReal(X) {
  var cards = [1, 2, 3, 4, 5].map(function (r) {
    var R = X.real[r], q = REAL[r], s = esc(q.s).replace('______', '<u>' + esc(q.o[q.a]) + '</u>');
    var by = Object.keys(R.by).map(function (m) { var b = R.by[m]; return 'نموذج ' + m + ': ' + Math.round(b.c / b.n * 100) + '%'; }).join(' · ');
    var where = MODELS.filter(function (m) { return m.q.some(function (x) { return x.r === r; }); }).map(function (m) { return m.id; }).join(' و');
    return '<div class="rq"><small>سؤال الامتحان (' + r + ') · في النموذج ' + where + '</small><div class="s">' + s + '</div><div class="en muted" style="font-size:.82rem">' + q.o.map(function (w, j) { return 'abc'[j] + '. ' + esc(w); }).join('  ·  ') + '</div>' +
      '<b>' + (R.n ? pct(R.c / R.n * 100) : '—') + '</b><small>' + R.n + ' إجابة' + (by ? ' · ' + by : '') + '</small></div>';
  }).join('');
  return '<h2 class="sec" style="margin-top:6px">' + I('star') + 'أسئلة الامتحان الحقيقي<small>كل سؤال يأتي مرة واحدة في نموذج واحد بالاختيارات نفسها</small></h2>' +
    '<div class="panel glass" style="margin-bottom:16px"><p style="margin:0">أسئلة الاختبار القصير ٢ «Then and Now» الخمسة موزّعة على النماذج العشرة: كل سؤال يأتي مرة واحدة فقط بجملته واختياراته (في النماذج 1 و3 و4 و6 و9)، وبقية الأسئلة في النماذج العشرة جديدة وتدرّب على المهارات نفسها. نسبة الإتقان الكلية: <b>' + pct(realAcc(X)) + '</b>.</p></div>' +
    '<div class="realq">' + cards + '</div>';
}
function exportXls() {
  if (!window.XLSX) return toast('لحظة، يُحمَّل ملف Excel…');
  var X = stats();
  var a = X.list.map(function (s, i) { var o = {'#':i + 1, 'اسم الطالب':s.name, 'المحاولات':s.atts.length, 'النماذج المنجزة':s.done, 'متوسط أفضل الدرجات %':Math.round(s.avg * 10) / 10}; MODELS.forEach(function (m) { o['نموذج ' + m.id] = s.best[m.id] == null ? '' : s.best[m.id]; }); o['آخر نشاط'] = dt(s.last); return o; });
  var b = S.subs.map(function (r) { return {'الوقت':dt(r.at), 'اسم الطالب':r.name, 'النموذج':r.m, 'الدرجة من 5':r.sc, 'الإجابات':r.ans.map(function (x) { return x == null ? '-' : 'abc'[x]; }).join(' '), 'المدة بالثواني':r.dur || ''}; });
  var wb = XLSX.utils.book_new(), s1 = XLSX.utils.json_to_sheet(a), s2 = XLSX.utils.json_to_sheet(b);
  s1['!views'] = [{RTL:true}]; s2['!views'] = [{RTL:true}];
  wb.Workbook = {Views:[{RTL:true}]};
  XLSX.utils.book_append_sheet(wb, s1, 'الطلاب'); XLSX.utils.book_append_sheet(wb, s2, 'المحاولات');
  var d = new Date(); XLSX.writeFile(wb, 'issa-grade5-results-' + d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() + '.xlsx');
}

/* ---------- الأحداث ---------- */
var deferredInstall = null; addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredInstall = e; });
function install() {
  if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; return; }
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  modal('<div class="dbox-h"><h3>ثبّت المنصة على جهازك</h3><button class="ic-btn" data-act="close">' + I('close') + '</button></div>' + (ios ? '<ol class="steps"><li>افتح الرابط في متصفح Safari.</li><li>اضغط زر المشاركة (المربع والسهم للأعلى) أسفل الشاشة.</li><li>اختر «إضافة إلى الشاشة الرئيسية» ثم «إضافة».</li></ol>' : '<ol class="steps"><li>من قائمة المتصفح (⋮) اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</li><li>على الآيفون: افتح الرابط في Safari، ثم زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية».</li></ol>') + '<div class="row-btns"><button class="btn-gold" data-act="close">حسنًا</button></div>');
}
document.addEventListener('click', function (e) {
  var t = e.target.closest('button,[data-st],.blank,.modal'); if (!t) return;
  if (t.classList.contains('modal')) { if (e.target === t) closeModal(); return; }
  var d = t.dataset;
  if (d.tab) return loginView(d.tab);
  if (d.quiz) return openQuiz(+d.quiz);
  if (d.preview) return openQuiz(+d.preview, true);
  if (d.k != null && d.j != null) return pick(+d.k, +d.j);
  if (t.classList.contains('blank') && S.quiz && !S.quiz.done) { S.quiz.cur = +d.k; drawQuiz(); return; }
  if (d.go) { S.view = d.go; S.quiz = null; tView(); scrollTo(0, 0); return; }
  if (d.st) return studentModal(d.st);
  if (d.del) { if (confirmDel(t)) db.collection(COL).doc(d.del).delete().then(function () { toast('حُذفت المحاولة'); var nk = (S.subs.filter(function (r) { return r.id === d.del; })[0] || {}).nk; setTimeout(function () { nk && studentModal(nk); }, 300); }); return; }
  if (d.delall) { if (confirmDel(t)) { var b = db.batch(); S.subs.forEach(function (r) { if (r.nk === d.delall) b.delete(db.collection(COL).doc(r.id)); }); b.delete(db.collection('issa_board').doc(d.delall)); b.commit().then(function () { toast('حُذفت محاولات الطالب'); closeModal(); tView(); }); } return; }
  var a = d.act;
  if (a === 'check') return check();
  if (a === 'retry') return openQuiz(S.quiz.m.id, S.quiz.preview);
  if (a === 'home') { S.quiz = null; if (S.role === 'teacher') { S.view = 'models'; tView(); } else renderStudent(); scrollTo(0, 0); return; }
  if (a === 'listen') { var au = $('#au'); if (au) { if (au.paused) { au.play().catch(function () { toast('تعذّر تشغيل الصوت'); }); t.classList.add('on'); } else au.pause(); } return; }
  if (a === 'close') { closeModal(); if (S.role === 'teacher' && S.view !== 'quiz') tView(); return; }
  if (a === 'mode') { var m = document.documentElement.dataset.mode === 'light' ? 'dark' : 'light'; document.documentElement.dataset.mode = m; ls('issa_mode', m); t.innerHTML = I(m === 'light' ? 'moon' : 'sun'); return; }
  if (a === 'install') return install();
  if (a === 'xls') return exportXls();
  if (a === 'print') return print();
  if (a === 'logout') {
    modal('<div class="dbox-h"><h3>' + (S.role === 'teacher' ? 'تسجيل خروج المعلم؟' : 'هل أنت شخص آخر؟') + '</h3><button class="ic-btn" data-act="close">' + I('close') + '</button></div><p>' + (S.role === 'teacher' ? 'ستعود إلى صفحة الدخول.' : 'نتائجك محفوظة باسمك. اضغط «خروج» ليكتب طالب آخر اسمه.') + '</p><div class="row-btns"><button class="btn-line" data-act="close">إلغاء</button><button class="btn-gold" data-act="out">خروج</button></div>');
    return;
  }
  if (a === 'out') {
    if (S.unsub) { S.unsub(); S.unsub = null; }
    var wasT = S.role === 'teacher';
    S.role = null; S.name = null; S.mine = []; S.subs = []; ls('issa_name', null);
    (wasT ? auth.signOut() : Promise.resolve()).then(function () { loginView(wasT ? 't' : 'st'); });
    return;
  }
});
function confirmDel(t) { if (t.dataset.sure) return true; t.dataset.sure = 1; t.innerHTML = I('trash') + ' تأكيد الحذف'; setTimeout(function () { if (t.isConnected) { delete t.dataset.sure; t.innerHTML = I('trash') + (t.dataset.delall ? 'حذف كل محاولات الطالب' : ''); } }, 3500); return false; }
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') { closeModal(); return; }
  var q = S.quiz; if (!q || q.done || /INPUT|TEXTAREA/.test((e.target || {}).tagName)) return;
  var j = {a:0, b:1, c:2, '1':0, '2':1, '3':2}[e.key.toLowerCase()];
  if (j != null) pick(q.cur, j);
  if (e.key === 'Enter' && q.ans.indexOf(null) < 0) check();
});

/* ---------- البدء ---------- */
function start() {
  document.documentElement.dataset.mode = ls('issa_mode') || 'dark';
  if (!CLOUD) { document.body.innerHTML = '<p style="padding:40px;text-align:center">تعذّر تحميل المنصة. تحقّق من الاتصال ثم أعد فتح الصفحة.</p>'; return; }
  pubStart();
  var first = true;
  auth.onAuthStateChanged(function (u) {
    if (!first) return; first = false;
    var n = ls('issa_name');
    if (u && u.email === TEACHER) startTeacher();
    else if (n) { S.name = n; startStudent(); }
    else loginView('st');
    document.documentElement.dataset.mode = ls('issa_mode') || 'dark';
  });
}
if ('serviceWorker' in navigator && !EMU && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
