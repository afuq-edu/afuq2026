/* Little Readers Library — النواة: الأدوات، الحالة، اللغة، Firebase وطبقة البيانات، العرض التجريبي */
'use strict';
var FB = {apiKey:"AIzaSyD36s5fxlmZG81sKmpcdBJM8OrTXd0_tYo",authDomain:"najm-alusbu-8613.firebaseapp.com",projectId:"najm-alusbu-8613",storageBucket:"najm-alusbu-8613.firebasestorage.app",messagingSenderId:"133814050788",appId:"1:133814050788:web:74fba9d603434670fb31f1"};
var QS = new URLSearchParams(location.search);
var EMU = QS.get('emu') === '1';
if (EMU) FB = {apiKey:'demo-key', authDomain:'demo-lr.firebaseapp.com', projectId:'demo-lr', appId:'demo'};
var DOMAIN = 'lreaders.ofuq.team';
var COL = {users:'lr_users', keys:'lr_keys', act:'lr_act', aud:'lr_aud', seen:'lr_seen', books:'lr_books', cfg:'lr_cfg'};
var LSK = 'lr-v1-';

/* ---------- أدوات ---------- */
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function shuffleNew(a) { if (a.length < 2) return a.slice(); var b, n = 0; do { b = shuffle(a); n++; } while (n < 20 && b.every(function (x, i) { return x === a[i]; })); return b; }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function dayKey(t) { var d = new Date(t || Date.now()); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function tsOf(x) { if (!x) return 0; if (typeof x === 'number') return x; if (x.toMillis) return x.toMillis(); if (x.seconds) return x.seconds * 1000; return +new Date(x) || 0; }
function lsGet(k, d) { try { var v = localStorage.getItem(LSK + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(LSK + k, JSON.stringify(v)); } catch (e) {} }
function T(en, ar) { return ST.lang === 'ar' ? ar : en; }
function A(s) { return '<span class="ar" dir="rtl" lang="ar">' + s + '</span>'; }
function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
function fmtAgo(t) {
  if (!t) return T('never', 'لم يدخل بعد');
  var s = (Date.now() - t) / 1000;
  if (s < 90) return T('just now', 'الآن');
  if (s < 3600) return T(Math.round(s / 60) + ' min ago', 'قبل ' + Math.round(s / 60) + ' دقيقة');
  if (s < 86400) return T(Math.round(s / 3600) + ' h ago', 'قبل ' + Math.round(s / 3600) + ' ساعة');
  var d = Math.round(s / 86400);
  if (d === 1) return T('yesterday', 'أمس');
  if (d < 30) return T(d + ' days ago', 'قبل ' + d + ' يومًا');
  return fmtDate(t);
}
function fmtDate(t) { var d = new Date(t); return d.toLocaleDateString(ST.lang === 'ar' ? 'ar-OM' : 'en-GB', {day:'numeric', month:'short', year:'numeric'}); }
function fmtTime(t) { var d = new Date(t); return d.toLocaleString(ST.lang === 'ar' ? 'ar-OM' : 'en-GB', {day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'}); }
function fmtDur(s) { s = Math.round(s || 0); if (s < 60) return s + T('s', ' ث'); var m = Math.floor(s / 60); return m + ':' + pad(s % 60); }
function mins(s) { return Math.round((s || 0) / 60); }

/* ---------- الحالة ---------- */
var ST = {
  lang: 'en', user: null, me: null, role: null, demo: false,
  users: {}, keys: {}, acts: {}, seen: {}, books: {}, cfg: null,
  synced: false, ready: false
};
var DEF_CFG = {
  school: 'ALNukhba School', schoolAr: 'مدرسة النخبة', teacher: 'Teacher Laila Al Balushi', teacherAr: 'المعلمة ليلى البلوشي',
  goal: 'Developing a reading culture among students', goalAr: 'تنمية ثقافة القراءة لدى الطلبة',
  classes: ['1/1', '2/1', '3/1', '4/1'], notice: '', noticeAr: '', assign: {}, weeklyGoal: 3, browseAll: true
};
function cfg() { var c = Object.assign({}, DEF_CFG, ST.cfg || {}); c.assign = c.assign || {}; return c; }

/* ---------- المكتبة: القصص المدمجة + قصص المعلمة ---------- */
var LV = {
  1: {n:'Seedling', a:'مبتدئ', e:'🌱', c:'--l1', s:'--l1-soft', d:'Short sentences, easy words', da:'جمل قصيرة وكلمات سهلة'},
  2: {n:'Sprout', a:'متوسط', e:'🌿', c:'--l2', s:'--l2-soft', d:'Longer sentences, new words', da:'جمل أطول وكلمات جديدة'},
  3: {n:'Blossom', a:'متقدم', e:'🌸', c:'--l3', s:'--l3-soft', d:'Longer stories, bigger ideas', da:'قصص أطول وأفكار أعمق'}
};
var GN = ['', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4'], ARG = ['', 'الصف الأول', 'الصف الثاني', 'الصف الثالث', 'الصف الرابع'];
var BUILTIN = (function () {
  var S = (window.LR_S || []).slice();
  S.sort(function (a, b) { return a.g - b.g || a.l - b.l; });
  S.forEach(function (x) { x.id = 'g' + x.g + 'l' + x.l + '-' + x.t.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, ''); x.ar = (window.LR_AR || {})[x.t] || ''; x.src = 'b'; });
  return S;
})();
function allBooks() {
  var c = Object.keys(ST.books).map(function (k) { var b = ST.books[k]; b.id = k; b.src = 'c'; return b; }).filter(function (b) { return b && b.t && b.p && b.p.length; });
  return BUILTIN.concat(c.sort(function (a, b) { return (a.g - b.g) || (a.l - b.l) || (tsOf(a.cAt) - tsOf(b.cAt)); }));
}
function bookOf(id) { return allBooks().filter(function (b) { return b.id === id; })[0] || null; }
function hasVoice(b) { return b && b.src === 'b' && window.LR_VOICE && LR_VOICE[b.id]; }

/* ---------- إحصاءات طالب (مشتركة بين اللوحات) ---------- */
function actsOf(sid) { return Object.keys(ST.acts).map(function (k) { return ST.acts[k]; }).filter(function (a) { return a.sid === sid; }).sort(function (a, b) { return tsOf(b.at) - tsOf(a.at); }); }
function statsOf(sid) {
  var L = actsOf(sid), read = {}, quiz = {}, games = {}, think = {}, recs = [], secs = 0, stars = 0, days = {};
  L.forEach(function (a) {
    var t = tsOf(a.at); days[dayKey(t)] = 1;
    if (a.type === 'read') { read[a.book] = Math.max(read[a.book] || 0, t); secs += a.secs || 0; }
    if (a.type === 'quiz') { var q = quiz[a.book]; if (!q || a.sc > q.sc) quiz[a.book] = {sc: a.sc, tot: a.tot || 4}; }
    if (a.type === 'game') { games[a.book + ':' + a.g] = 1; }
    if (a.type === 'think') { think[a.book] = 1; }
    if (a.type === 'rec') { recs.push(a); secs += a.dur || 0; }
  });
  var qs = Object.keys(quiz).map(function (k) { return quiz[k]; });
  var qPct = qs.length ? Math.round(qs.reduce(function (s, q) { return s + q.sc / q.tot; }, 0) / qs.length * 100) : null;
  qs.forEach(function (q) { stars += q.sc; });
  stars += Object.keys(games).length + Object.keys(think).length + recs.length * 2;
  var rated = recs.filter(function (r) { return r.fb && r.fb.st; });
  var recAvg = rated.length ? Math.round(rated.reduce(function (s, r) { return s + r.fb.st; }, 0) / rated.length * 10) / 10 : null;
  var seen = ST.seen[sid] || {}, sd = seen.days || {};
  Object.keys(sd).forEach(function (d) { days[d] = 1; });
  var streak = 0, d0 = new Date(); if (!days[dayKey(d0)]) d0.setDate(d0.getDate() - 1);
  while (days[dayKey(d0)]) { streak++; d0.setDate(d0.getDate() - 1); }
  var wk = 0, now = Date.now(); Object.keys(read).forEach(function (b) { if (now - read[b] < 7 * 864e5) wk++; });
  return {acts: L, read: read, books: Object.keys(read).length, quiz: quiz, qPct: qPct, games: Object.keys(games).length, thinks: Object.keys(think).length,
    recs: recs, recAvg: recAvg, pendingRecs: recs.filter(function (r) { return !r.fb; }).length, secs: secs, stars: stars,
    last: Math.max(tsOf(seen.at), L.length ? tsOf(L[0].at) : 0), sessions: seen.n || 0, days: Object.keys(days).length, dayMap: days, streak: streak, week: wk};
}
/* المستوى المقترح: يتقدّم الطالب حين يقرأ قصتين من مستواه بنتيجة 3/4 فأكثر */
function levelOf(u, st) {
  var g = u.g || 1, lv = 1;
  for (var l = 1; l <= 3; l++) {
    var ok = BUILTIN.filter(function (b) { return b.g === g && b.l === l && st.read[b.id] && st.quiz[b.id] && st.quiz[b.id].sc >= 3; }).length;
    if (ok >= 2) lv = Math.min(3, l + 1); else break;
  }
  return u.lv || lv;
}
function weekly(sid, weeks) {
  var out = [], st = statsOf(sid), now = new Date(); now.setHours(23, 59, 59, 999);
  for (var w = weeks - 1; w >= 0; w--) {
    var end = now.getTime() - w * 7 * 864e5, start = end - 7 * 864e5, b = 0, q = 0, r = 0;
    st.acts.forEach(function (a) { var t = tsOf(a.at); if (t > start && t <= end) { if (a.type === 'read') b++; if (a.type === 'quiz') q++; if (a.type === 'rec') r++; } });
    out.push({start: start, end: end, books: b, quiz: q, recs: r});
  }
  return out;
}
var BADGES = [
  {k:'first', e:'📘', n:'First Book', a:'أول كتاب', t:function (s) { return s.books >= 1; }},
  {k:'five', e:'📚', n:'Five Books', a:'خمسة كتب', t:function (s) { return s.books >= 5; }},
  {k:'ten', e:'🏅', n:'Ten Books', a:'عشرة كتب', t:function (s) { return s.books >= 10; }},
  {k:'twenty', e:'🏆', n:'Book Champion', a:'بطل القراءة', t:function (s) { return s.books >= 20; }},
  {k:'quiz', e:'⭐', n:'Quiz Star', a:'نجم الأسئلة', t:function (s) { return Object.keys(s.quiz).some(function (k) { return s.quiz[k].sc >= s.quiz[k].tot; }); }},
  {k:'voice', e:'🎙️', n:'Brave Voice', a:'الصوت الشجاع', t:function (s) { return s.recs.length >= 1; }},
  {k:'voice5', e:'🎤', n:'Story Teller', a:'راوي القصص', t:function (s) { return s.recs.length >= 5; }},
  {k:'think', e:'💡', n:'Big Thinker', a:'المفكّر', t:function (s) { return s.thinks >= 3; }},
  {k:'games', e:'🧩', n:'Game Master', a:'سيّد الألعاب', t:function (s) { return s.games >= 6; }},
  {k:'streak', e:'🔥', n:'3-Day Streak', a:'3 أيام متتالية', t:function (s) { return s.streak >= 3; }},
  {k:'week', e:'🌈', n:'Weekly Goal', a:'هدف الأسبوع', t:function (s) { return s.week >= cfg().weeklyGoal; }},
  {k:'shine', e:'🌟', n:'Teacher\'s Shine', a:'إشادة المعلمة', t:function (s) { return s.recs.some(function (r) { return r.fb && r.fb.st >= 5; }); }}
];

/* ---------- الواجهة العامة: نوافذ وتنبيهات ---------- */
function toast(msg, bad) {
  var t = document.createElement('div'); t.className = 'toast' + (bad ? ' bad' : ''); t.innerHTML = msg;
  $('#toasts').appendChild(t); setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 400); }, bad ? 4200 : 2600);
}
function modal(html, cls) {
  var m = $('#modal'); $('#dlg').className = 'modal-card ' + (cls || ''); $('#dlg').innerHTML = html + '<button class="x" data-close aria-label="Close">✕</button>';
  m.classList.add('open'); m.setAttribute('aria-hidden', 'false'); document.body.classList.add('noscroll');
  setTimeout(function () { var f = $('#dlg input:not([type=hidden]):not([readonly]), #dlg textarea, #dlg select'); if (f && innerWidth > 760) f.focus(); }, 60);
}
function closeModal() { var m = $('#modal'); if (!m.classList.contains('open')) return; m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); document.body.classList.remove('noscroll'); $('#dlg').innerHTML = ''; if (window.onModalClose) { var f = window.onModalClose; window.onModalClose = null; f(); } }
function confirmDlg(title, text, ok, fn, danger) {
  modal('<h3>' + title + '</h3><p class="muted">' + text + '</p><div class="btns"><button class="btn ' + (danger ? 'danger' : 'primary') + '" id="okB">' + ok + '</button><button class="btn ghost" data-close>' + T('Cancel', 'إلغاء') + '</button></div>');
  $('#okB').onclick = function () { closeModal(); fn(); };
}
document.addEventListener('click', function (e) {
  if (e.target.closest('[data-close]') || e.target.id === 'modal') { e.preventDefault(); closeModal(); }
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if ($('#modal').classList.contains('open')) closeModal(); else if (window.Reader && Reader.open) Reader.close(); } });

/* ---------- Firebase ---------- */
var app = null, auth = null, db = null, unsubs = [];
function fbInit() {
  if (app || !window.firebase) return !!app;
  app = firebase.initializeApp(FB); auth = firebase.auth(); db = firebase.firestore();
  if (EMU) { auth.useEmulator('http://127.0.0.1:9099'); db.useEmulator('127.0.0.1', 8080); }
  else { try { db.enablePersistence({synchronizeTabs: true}).catch(function () {}); } catch (e) {} }
  return true;
}
function emailOf(u) { return String(u).trim().toLowerCase() + '@' + DOMAIN; }
function pwOf(u, pin) { return 'Lr' + String(pin).trim() + '#' + String(u).trim().toLowerCase(); }
function TS() { return firebase.firestore.FieldValue.serverTimestamp(); }
function cleanU(s) { return String(s || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, ''); }

/* كتابة البيانات: كل نشاط مستند مستقل يُنشأ ولا يُكتب فوق غيره (مزامنة آمنة بطبيعتها) */
var D = {
  act: function (a) {
    a = Object.assign({id: uid(), sid: ST.user ? ST.user.uid : '', at: Date.now(), cls: ST.me && ST.me.cls || ''}, a);
    if (ST.demo) { ST.acts[a.id] = a; softRender(); return Promise.resolve(a); }
    if (!db || !ST.me || ST.me.role !== 'student') return Promise.resolve(a);
    a.ts = TS(); ST.acts[a.id] = Object.assign({}, a, {at: a.at});
    var p = db.collection(COL.act).doc(a.id).set(a); p.catch(D.err); return Promise.resolve(a);
  },
  rec: function (a, blob) {
    return blobB64(blob).then(function (b64) {
      a = Object.assign({id: uid(), sid: ST.user ? ST.user.uid : 'demo', at: Date.now(), cls: ST.me && ST.me.cls || '', type: 'rec', mt: blob.type || 'audio/webm'}, a);
      if (ST.demo) { ST.acts[a.id] = a; DEMO_AUD[a.id] = blob; softRender(); return a; }
      if (b64.length > 980000) throw new Error('too-big');
      var b = db.batch(); a.ts = TS();
      b.set(db.collection(COL.aud).doc(a.id), {sid: a.sid, d: b64, mt: a.mt, at: a.at});
      b.set(db.collection(COL.act).doc(a.id), a);
      ST.acts[a.id] = a; var p = b.commit(); p.catch(D.err);
      return navigator.onLine ? p.then(function () { return a; }) : a;
    });
  },
  audio: function (id) {
    if (ST.demo) return Promise.resolve(DEMO_AUD[id] ? URL.createObjectURL(DEMO_AUD[id]) : null);
    return db.collection(COL.aud).doc(id).get().then(function (d) {
      if (!d.exists) return null; var x = d.data(), bin = atob(x.d), u8 = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      return URL.createObjectURL(new Blob([u8], {type: x.mt || 'audio/webm'}));
    });
  },
  feedback: function (id, fb) {
    fb.at = Date.now(); fb.by = cfg().teacher;
    if (ST.demo) { ST.acts[id].fb = fb; softRender(); return Promise.resolve(); }
    ST.acts[id].fb = fb; return db.collection(COL.act).doc(id).update({fb: fb}).catch(D.err);
  },
  delAct: function (id) {
    if (ST.demo) { delete ST.acts[id]; softRender(); return Promise.resolve(); }
    var b = db.batch(); b.delete(db.collection(COL.act).doc(id)); if (ST.acts[id] && ST.acts[id].type === 'rec') b.delete(db.collection(COL.aud).doc(id));
    delete ST.acts[id]; softRender(); return b.commit().catch(D.err);
  },
  user: function (u) {
    if (ST.demo) { ST.users[u.uid] = u; softRender(); return Promise.resolve(); }
    ST.users[u.uid] = u; softRender(); return db.collection(COL.users).doc(u.uid).set(u).catch(D.err);
  },
  key: function (id, k) {
    if (ST.demo) { ST.keys[id] = k; return Promise.resolve(); }
    ST.keys[id] = k; return db.collection(COL.keys).doc(id).set(k).catch(D.err);
  },
  userDel: function (id) {
    if (ST.demo) { delete ST.users[id]; delete ST.keys[id]; softRender(); return Promise.resolve(); }
    var b = db.batch(); b.delete(db.collection(COL.users).doc(id)); b.delete(db.collection(COL.keys).doc(id));
    delete ST.users[id]; softRender(); return b.commit().catch(D.err);
  },
  book: function (bk) {
    var id = bk.id || ('c-' + uid()); var x = clone(bk); delete x.id; delete x.src; x.uAt = Date.now(); if (!x.cAt) x.cAt = Date.now();
    if (ST.demo) { ST.books[id] = x; softRender(); return Promise.resolve(id); }
    ST.books[id] = x; softRender(); return db.collection(COL.books).doc(id).set(x).then(function () { return id; }).catch(D.err);
  },
  bookDel: function (id) {
    if (ST.demo) { delete ST.books[id]; softRender(); return Promise.resolve(); }
    delete ST.books[id]; softRender(); return db.collection(COL.books).doc(id).delete().catch(D.err);
  },
  cfg: function (c) {
    c.uAt = Date.now();
    if (ST.demo) { ST.cfg = c; softRender(); return Promise.resolve(); }
    ST.cfg = c; softRender(); return db.collection(COL.cfg).doc('main').set(c).catch(D.err);
  },
  seen: function () {
    if (ST.demo || !db || !ST.user || !ST.me || ST.me.role === 'teacher') return;
    var k = 'seen-' + ST.user.uid, last = lsGet(k, 0); if (Date.now() - last < 20 * 60 * 1000) return; lsSet(k, Date.now());
    var inc = firebase.firestore.FieldValue.increment(1), days = {}; days[dayKey()] = inc;
    db.collection(COL.seen).doc(ST.user.uid).set({at: TS(), n: inc, days: days, role: ST.me.role}, {merge: true}).catch(function (e) { console.warn(e); });
  },
  err: function (e) { console.warn(e); toast(e && e.code === 'permission-denied' ? T('Not allowed for this account', 'هذا الحساب لا يملك الصلاحية') : T('Could not save: ', 'تعذّر الحفظ: ') + esc(e && e.message || e), true); }
};
function blobB64(blob) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result).split(',')[1] || ''); }; r.onerror = rej; r.readAsDataURL(blob); }); }

/* إنشاء حساب دون إخراج المعلمة: نسخة ثانية من التطبيق */
function secAuth() {
  var sec = firebase.apps.filter(function (a) { return a.name === 'sec'; })[0] || firebase.initializeApp(FB, 'sec'), sa = sec.auth();
  if (EMU && !sa._emu) { sa.useEmulator('http://127.0.0.1:9099'); sa._emu = 1; }
  return sa;
}
function createAccount(u, pin) {
  if (ST.demo) return Promise.resolve('demo-' + uid());
  var sa = secAuth();
  return sa.createUserWithEmailAndPassword(emailOf(u), pwOf(u, pin)).then(function (c) { var id = c.user.uid; return sa.signOut().then(function () { return id; }); });
}
function changePin(u, oldPin, newPin) {
  if (ST.demo) return Promise.resolve();
  var sa = secAuth();
  return sa.signInWithEmailAndPassword(emailOf(u), pwOf(u, oldPin)).then(function (c) { return c.user.updatePassword(pwOf(u, newPin)); }).then(function () { return sa.signOut(); });
}
function deleteAccount(u, pin) {
  if (ST.demo) return Promise.resolve();
  var sa = secAuth();
  return sa.signInWithEmailAndPassword(emailOf(u), pwOf(u, pin)).then(function (c) { return c.user.delete(); }).catch(function (e) { console.warn('auth delete', e); });
}
function randPin(n) { var s = ''; for (var i = 0; i < (n || 4); i++) s += Math.floor(Math.random() * 10); if (/^(\d)\1+$/.test(s)) return randPin(n); return s; }

/* الاشتراك في البيانات الحية حسب الدور */
function subscribe() {
  unsubs.forEach(function (f) { try { f(); } catch (e) {} }); unsubs = [];
  var me = ST.me, uidMe = ST.user.uid, onErr = function (e) { console.warn(e); };
  function coll(q, map, after) {
    unsubs.push(q.onSnapshot(function (s) {
      s.docChanges().forEach(function (c) { if (c.type === 'removed') delete map[c.doc.id]; else { var d = c.doc.data(); if (map === ST.acts) d.id = c.doc.id; map[c.doc.id] = d; } });
      ST.synced = !s.metadata.fromCache; if (after) after(); softRender();
    }, onErr));
  }
  function one(ref, map, id) { unsubs.push(ref.onSnapshot(function (d) { if (d.exists) map[id] = d.data(); else delete map[id]; softRender(); }, onErr)); }
  unsubs.push(db.collection(COL.cfg).doc('main').onSnapshot(function (d) { ST.cfg = d.exists ? d.data() : null; softRender(); }, onErr));
  coll(db.collection(COL.books), ST.books);
  if (me.role === 'teacher') {
    coll(db.collection(COL.users), ST.users); coll(db.collection(COL.keys), ST.keys);
    coll(db.collection(COL.act), ST.acts); coll(db.collection(COL.seen), ST.seen);
  } else if (me.role === 'student') {
    ST.users[uidMe] = me; one(db.collection(COL.users).doc(uidMe), ST.users, uidMe);
    coll(db.collection(COL.act).where('sid', '==', uidMe), ST.acts);
    one(db.collection(COL.seen).doc(uidMe), ST.seen, uidMe);
  } else if (me.role === 'parent') {
    (me.kids || []).forEach(function (k) {
      one(db.collection(COL.users).doc(k), ST.users, k);
      coll(db.collection(COL.act).where('sid', '==', k), ST.acts);
      one(db.collection(COL.seen).doc(k), ST.seen, k);
    });
  }
}

/* ---------- العرض التجريبي (?demo=1): صف كامل في الذاكرة ---------- */
var DEMO_AUD = {};
function demoData(role) {
  ST.demo = true; ST.cfg = clone(DEF_CFG); ST.cfg.notice = 'Read one story every day this week and record yourself reading it! 🌟'; ST.cfg.noticeAr = 'اقرأ قصة كل يوم هذا الأسبوع وسجّل صوتك وأنت تقرؤها! 🌟';
  var names = [['Maryam Al Hinai','مريم الهنائية',2,'2/1'],['Ahmed Al Balushi','أحمد البلوشي',2,'2/1'],['Sara Al Rawahi','سارة الرواحية',2,'2/1'],['Yousef Al Maamari','يوسف المعمري',2,'2/1'],
    ['Lujain Al Saadi','لجين السعدية',3,'3/1'],['Hamad Al Kindi','حمد الكندي',3,'3/1'],['Reem Al Harthi','ريم الحارثية',3,'3/1'],['Omar Al Shukaili','عمر الشكيلي',3,'3/1'],
    ['Aseel Al Busaidi','أسيل البوسعيدية',1,'1/1'],['Salim Al Riyami','سالم الريامي',1,'1/1'],['Jana Al Farsi','جنى الفارسية',4,'4/1'],['Fahad Al Habsi','فهد الحبسي',4,'4/1']];
  var AV = ['🦊','🐼','🦁','🐨','🐯','🐸','🦉','🐬','🦄','🐻','🐰','🐧'];
  names.forEach(function (n, i) {
    var id = 'demo-s' + i; ST.users[id] = {uid: id, u: n[0].split(' ')[0].toLowerCase(), name: n[0], nameAr: n[1], role: 'student', g: n[2], cls: n[3], av: AV[i], active: true, cAt: Date.now() - 40 * 864e5};
    ST.keys[id] = {pin: randPin(4)};
    var seenDays = {}, energy = [0.9, 0.7, 0.85, 0.3, 0.8, 0.5, 0.95, 0.2, 0.6, 0.4, 0.75, 0.1][i];
    var books = BUILTIN.filter(function (b) { return b.g === n[2]; });
    for (var d = 28; d >= 0; d--) {
      if (Math.random() > energy * 0.75) continue;
      var t = Date.now() - d * 864e5 - Math.random() * 6 * 36e5; seenDays[dayKey(t)] = 1 + Math.floor(Math.random() * 2);
      var b = books[Math.min(books.length - 1, Math.floor((28 - d) / 28 * books.length * energy + Math.random() * 2))];
      var aid = uid(); ST.acts[aid] = {id: aid, sid: id, cls: n[3], type: 'read', book: b.id, secs: 120 + Math.random() * 300, at: t};
      if (Math.random() < 0.8) { aid = uid(); var sc = Math.min(4, Math.max(1, Math.round(4 * energy + (Math.random() - 0.5) * 2))); ST.acts[aid] = {id: aid, sid: id, cls: n[3], type: 'quiz', book: b.id, sc: sc, tot: 4, at: t + 3e5}; }
      if (Math.random() < 0.5) { aid = uid(); ST.acts[aid] = {id: aid, sid: id, cls: n[3], type: 'game', g: ['match', 'build', 'order'][Math.floor(Math.random() * 3)], book: b.id, at: t + 4e5}; }
      if (Math.random() < 0.25) { aid = uid(); ST.acts[aid] = {id: aid, sid: id, cls: n[3], type: 'think', book: b.id, txt: 'I think they should help each other because friends are kind.', at: t + 5e5}; }
      if (Math.random() < 0.3 * energy) { aid = uid(); ST.acts[aid] = {id: aid, sid: id, cls: n[3], type: 'rec', book: b.id, dur: 40 + Math.floor(Math.random() * 60), at: t + 6e5, demo: 1, fb: d > 3 ? {st: 3 + Math.floor(Math.random() * 3), c: ['Lovely clear voice!', 'Great expression, keep going!', 'Read a little slower and stop at the full stops.'][i % 3], at: t + 864e5} : null}; }
    }
    ST.seen[id] = {at: Object.keys(seenDays).length ? Date.now() - (i % 5) * 36e5 * (i % 3 + 1) : 0, n: Object.keys(seenDays).length * 2, days: seenDays};
  });
  ST.users['demo-p0'] = {uid: 'demo-p0', u: 'p.maryam', name: 'Parent of Maryam', nameAr: 'ولي أمر مريم', role: 'parent', kids: ['demo-s0'], active: true};
  ST.keys['demo-p0'] = {pin: '482913'};
  ST.users['demo-t'] = {uid: 'demo-t', u: 'teacher', name: cfg().teacher, role: 'teacher', active: true};
  var me = role === 'student' ? 'demo-s0' : role === 'parent' ? 'demo-p0' : 'demo-t';
  ST.user = {uid: me}; ST.me = ST.users[me]; ST.role = ST.me.role;
}
