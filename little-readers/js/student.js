/* واجهة الطالب: الترحيب، جواز القراءة، حديقة القراءة، المكتبة، الأوسمة، رسائل المعلمة */
'use strict';
var Lib = {g: null, l: 0, q: ''};
var AVATARS = ['🦊','🐼','🦁','🐨','🐯','🐸','🦉','🐬','🦄','🐻','🐰','🐧','🐢','🦋','🐙','🦒','🐳','🐝','🦜','🐞'];

var LR_KIDS = ['🧒🏻','🧒🏿','🧒🏽','🧒🏾','👧🏻','👧🏽','👧🏿','👧🏾','👦🏻','👧🏼','👦🏿','🧒🏼'];
var LR_KID_LABELS = ['Boy in a white kumma','Boy in a yellow shirt','Boy with glasses','Boy in teal','Girl with purple ribbons','Girl in a mint headscarf','Girl with glasses','Girl with a pink headband','Boy in a green kumma','Girl with a flower','Boy in a red shirt','Girl with a bun'];
var LR_FRIENDS = 'fox panda lion koala tiger frog owl dolphin unicorn bear rabbit penguin turtle butterfly octopus giraffe whale bee parrot ladybug'.split(' ');
function avatarKey(u) {return u && ((ST.seen[u.uid] && ST.seen[u.uid].av) || u.av) || '🙂';}
function portrait(path, alt) {
  return '<img class="portrait" src="art/'+path+'.webp" alt="'+esc(alt||'')+'" decoding="async" draggable="false">';
}
function avatarImage(key) {
  var i = LR_KIDS.indexOf(key), j = AVATARS.indexOf(key);
  if(i>=0) return portrait('people/'+String(i+1).padStart(2,'0'),LR_KID_LABELS[i]);
  if(j>=0) return portrait('buddies/'+LR_FRIENDS[j], LR_FRIENDS[j]);
  return key==='🙂' ? portrait('interface/student','Reader') : esc(key);
}
function avatarOf(u) {return avatarImage(avatarKey(u));}
function roleImage(role) {
  if(role==='teacher') return portrait('people/15','');
  return portrait('interface/parent','');
}
function avatarSection(keys,title,arabic) {
  var current=avatarKey(ST.me);
  return '<h4 class="portrait-title">'+title+' · '+A(arabic)+'</h4><div class="avgrid">'+keys.map(function(key){
    return '<button type="button" class="emo" aria-pressed="'+(current===key)+'" data-av="'+key+'">'+avatarImage(key)+'</button>';
  }).join('')+'</div>';
}
function greet() { var h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; }
function firstName(u) { return String(u.name || u.u || '').split(' ')[0]; }

/* شبكة الكتب (مشتركة) */
function bookCard(b, st, i) {
  var marks = '';
  if (st) { if (st.read[b.id]) marks += '<span title="read">📖</span>'; if (st.quiz[b.id]) marks += '<span title="quiz">' + '⭐'.repeat(Math.min(4, st.quiz[b.id].sc)) + '</span>'; if (st.recs.some(function (r) { return r.book === b.id; })) marks += '<span title="recorded">🎙️</span>'; }
  var asg = isAssigned(b.id);
  return '<button class="book" data-book="' + esc(b.id) + '" style="animation-delay:' + Math.min(i, 18) * 35 + 'ms">' +
    Art.cover(b, Reader.sceneOf(b.p[0][0])) + (asg ? '<span class="asg">📌 ' + T('Assigned', 'مطلوبة') + '</span>' : '') + (st && st.read[b.id] ? '<span class="doneb">✓</span>' : '') +
    '<div class="body">' + Reader.lvChip(b.l) + '<h3>' + esc(b.t) + (b.ar ? '<span class="ar ar-line" dir="rtl">' + esc(b.ar) + '</span>' : '') + '</h3>' +
    '<div class="meta"><span>' + GN[b.g] + ' · ' + b.p.length + ' pages' + (b.src === 'c' ? ' · ✍️' : '') + '</span><span class="marks">' + marks + '</span></div></div></button>';
}
function isAssigned(id) { var me = ST.me, a = cfg().assign || {}; if (!me || me.role !== 'student') return false; return (a[me.cls] || []).indexOf(id) >= 0 || (a['g' + me.g] || []).indexOf(id) >= 0; }
function libraryHTML(st, defG) {
  if (Lib.g == null) Lib.g = defG || 0;
  var B = allBooks(), list = B.filter(function (x) { return (!Lib.g || x.g === Lib.g) && (!Lib.l || x.l === Lib.l) && (!Lib.q || (x.t + ' ' + (x.ar || '')).toLowerCase().indexOf(Lib.q) >= 0); });
  return '<section class="sec" id="library"><div class="sec-hd"><h2>Choose your grade <span class="ar">اختر صفّك</span></h2></div>' +
    '<div class="cards grades">' + [0, 1, 2, 3, 4].map(function (g) { var n = g ? B.filter(function (x) { return x.g === g; }).length : B.length; return '<button class="gcard g' + g + '" data-g="' + g + '" aria-pressed="' + (g === Lib.g) + '"><span class="n">' + (g || '★') + '</span><span class="l">' + (g ? GN[g] : 'All grades') + '</span><span class="c">' + A(g ? ARG[g] : 'كل الصفوف') + ' · ' + n + ' stories</span></button>'; }).join('') + '</div>' +
    '<div class="sec-hd"><h2>Pick a level <span class="ar">اختر المستوى</span></h2></div>' +
    '<div class="cards levels">' + [0, 1, 2, 3].map(function (l) { var v = LV[l] || {n: 'All levels', a: 'كل المستويات', e: '📚', d: 'Every story', da: 'كل القصص', c: '--brand', s: '--brand-soft'}; return '<button class="lcard" data-l="' + l + '" aria-pressed="' + (l === Lib.l) + '" style="--lc:var(' + v.c + ');--ls:var(' + v.s + ')"><span class="ico emo">' + v.e + '</span><span class="l">' + v.n + ' · ' + A(v.a) + '</span><span class="c">' + v.d + '<br>' + A(v.da) + '</span></button>'; }).join('') + '</div>' +
    '<div class="sec-hd row-between"><h2>Stories <span class="ar">القصص</span> <small class="count">' + list.length + '</small></h2><label class="search"><span class="emo">🔎</span><input id="libQ" type="search" placeholder="Search a story…" value="' + esc(Lib.q) + '"></label></div>' +
    '<div class="grid">' + (list.length ? list.map(function (b, i) { return bookCard(b, st, i); }).join('') : '<p class="empty">No stories found. Try another word.</p>') + '</div></section>';
}
function libClick(e) {
  var g = e.target.closest('[data-g]'), l = e.target.closest('[data-l]'), b = e.target.closest('[data-book]');
  if (g) { Lib.g = +g.dataset.g; Art.sfx.tap(); softRender(true); return true; }
  if (l) { Lib.l = +l.dataset.l; Art.sfx.tap(); softRender(true); return true; }
  if (b) { Art.sfx.pop(); Reader.openBook(b.dataset.book); return true; }
  return false;
}
document.addEventListener('input', function (e) { if (e.target.id === 'libQ') { Lib.q = e.target.value.trim().toLowerCase(); var pos = e.target.selectionStart; renderNow(); var q = $('#libQ'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (x) {} } } });

var StudentUI = {
  render: function () {
    var me = ST.me, c = cfg(), st = statsOf(me.uid), lvl = levelOf(me, st), lv = LV[lvl];
    var lastRead = Object.keys(st.read).sort(function (a, b) { return st.read[b] - st.read[a]; })[0], nextB = nextBook(me, st);
    var badges = BADGES.map(function (b) { return {b: b, on: b.t(st)}; }), got = badges.filter(function (x) { return x.on; }).length;
    var wk = Math.min(100, Math.round(st.week / Math.max(1, c.weeklyGoal) * 100));
    var fbs = st.recs.filter(function (r) { return r.fb; }).slice(0, 4);
    return topbar() +
      '<main class="wrap student">' +
      (c.goal ? '<div class="goal"><span class="tag"><img src="art/interface/goal.webp" alt="">Our goal</span><b>' + esc(c.goal) + '</b><span class="ar">' + esc(c.goalAr) + '</span></div>' : '') +
      '<section class="hero shero"><div class="hero-art">' + Reader.sceneOf('sky') + '</div><div class="hero-in">' +
      '<button class="av-big emo" id="pickAv" aria-label="Change my avatar · تغيير صورتي" title="Change my avatar">' + avatarOf(me) + '<i>✎</i></button>' +
      '<div class="hero-tx"><p class="kicker">' + greet() + ',</p><h1>' + esc(firstName(me)) + '!</h1><p class="hero-sub">' + (st.streak ? '🔥 ' + plural(st.streak, 'day', 'days') + ' reading streak · ' : '') + 'Level: ' + lv.e + ' ' + lv.n + ' · ' + A(lv.a) + '</p>' +
      '<div class="row">' + (nextB ? '<button class="cta" data-book="' + esc(nextB.id) + '"><span class="emo">📖</span> ' + (lastRead && nextB.id === lastRead ? 'Continue' : 'Read next') + ': ' + esc(nextB.t) + '</button>' : '') + '<a class="cta ghost" href="#library">Browse the library</a></div></div></div></section>' +
      (c.notice ? '<div class="notice"><span class="emo">📣</span><div><b>' + T('Message from your teacher', 'رسالة من المعلمة') + '</b><p>' + esc(c.notice) + '</p>' + (c.noticeAr ? '<p class="ar">' + esc(c.noticeAr) + '</p>' : '') + '</div></div>' : '') +
      '<section class="passport"><div class="pp-hd"><span class="emo">🎫</span><div><b>My Reading Passport</b><small>' + A('جواز القراءة') + '</small></div></div>' +
      stat('📖', st.books, 'books read', 'كتب قرأتها') + stat('⭐', st.stars, 'stars', 'نجوم') + stat('🧩', st.games, 'games won', 'ألعاب') + stat('🎙️', st.recs.length, 'recordings', 'تسجيلات') + stat('🏅', got + '/' + BADGES.length, 'badges', 'أوسمة') + '</section>' +
      '<section class="two"><div class="card gardenc"><div class="card-hd"><h3>My Reading Garden <span class="ar">حديقتي</span></h3><small>Every book plants a flower 🌼</small></div>' + Art.garden(st) + '</div>' +
      '<div class="card goalc"><div class="card-hd"><h3>This week <span class="ar">هذا الأسبوع</span></h3></div><div class="goal-ring">' + Art.ring(wk, st.week + ' / ' + c.weeklyGoal, 'var(--good)', 132) + '</div><p class="muted center">Weekly goal: ' + plural(c.weeklyGoal, 'book', 'books') + '<br>' + A('هدف الأسبوع: ' + c.weeklyGoal + ' كتب') + '</p>' + Art.heat(st.dayMap) + '</div></section>' +
      assignedShelf(st) +
      (fbs.length ? '<section class="sec"><div class="sec-hd"><h2>Messages from your teacher <span class="ar">رسائل المعلمة</span></h2></div><div class="fbl">' + fbs.map(function (r) { var b = bookOf(r.book) || {t: ''}; return '<div class="fbc"><span class="emo fbav">👩‍🏫</span><div><b>' + esc(b.t) + '</b> <span class="stars">' + '★'.repeat(r.fb.st || 0) + '<i>' + '★'.repeat(5 - (r.fb.st || 0)) + '</i></span><p>' + esc(r.fb.c || '') + '</p><small>' + fmtAgo(tsOf(r.fb.at)) + '</small></div></div>'; }).join('') + '</div></section>' : '') +
      libraryHTML(st, me.g) +
      '<section class="sec"><div class="sec-hd"><h2>My badges <span class="ar">أوسمتي</span></h2></div><div class="badges">' + badges.map(function (x) { return '<div class="badge ' + (x.on ? 'on' : '') + '"><span class="emo">' + x.b.e + '</span><b>' + x.b.n + '</b><small>' + A(x.b.a) + '</small></div>'; }).join('') + '</div></section>' +
      '</main>' + footer();
  },
  click: function (e) {
    if (libClick(e)) return true;
    if (e.target.closest('#pickAv')) { pickAvatar(); return true; }
    return false;
  }
};
function stat(e, n, l, a) { return '<div class="stat"><span class="emo">' + e + '</span><b class="count-up">' + n + '</b><small>' + l + ' · ' + A(a) + '</small></div>'; }
function nextBook(me, st) {
  var asg = (cfg().assign[me.cls] || []).concat(cfg().assign['g' + me.g] || []).map(bookOf).filter(Boolean);
  var todo = asg.filter(function (b) { return !st.read[b.id]; });
  if (todo.length) return todo[0];
  var lv = levelOf(me, st), pool = allBooks().filter(function (b) { return b.g === (me.g || 1) && !st.read[b.id]; });
  pool.sort(function (a, b) { return Math.abs(a.l - lv) - Math.abs(b.l - lv) || a.l - b.l; });
  return pool[0] || allBooks().filter(function (b) { return !st.read[b.id]; })[0] || null;
}
function assignedShelf(st) {
  var me = ST.me, a = cfg().assign, ids = (a[me.cls] || []).concat(a['g' + me.g] || []), list = ids.map(bookOf).filter(Boolean);
  if (!list.length) return '';
  return '<section class="sec"><div class="sec-hd"><h2>📌 From your teacher <span class="ar">قصص اختارتها المعلمة</span></h2></div><div class="shelf">' + list.map(function (b, i) { return bookCard(b, st, i); }).join('') + '</div></section>';
}
function pickAvatar() {
  modal('<h3>Choose your avatar · '+ A('اختر صورتك') +'</h3>'+ avatarSection(LR_KIDS,'Young readers','القرّاء الصغار') + avatarSection(AVATARS,'Reading buddies','رفاق القراءة'));
  var chooser = $('#dlg');
  chooser.scrollTop = 0;
  var selected = chooser.querySelector('[data-av][aria-pressed=true]') || chooser.querySelector('[data-av]');
  selected.focus({preventScroll:true});
  if(selected.getBoundingClientRect().bottom>chooser.getBoundingClientRect().bottom)selected.scrollIntoView({block:'nearest'});
  window.onModalClose = function () { var pick=$('#pickAv'); if(pick)pick.focus({preventScroll:true}); };
  $$('[data-av]').forEach(function (b) {
    b.onclick = function () {
      var a = b.dataset.av; ST.seen[ST.me.uid] = Object.assign({}, ST.seen[ST.me.uid] || {}, {av: a}); closeModal(); Art.sfx.pop(); softRender(true);
      setTimeout(function () { var pick = $('#pickAv'); if (pick) pick.focus({preventScroll:true}); }, 0);
      if (!ST.demo && db) db.collection(COL.seen).doc(ST.user.uid).set({av: a}, {merge: true}).catch(function () {});
    };
  });
}

/* الشريط العلوي والتذييل (مشتركان) */
function topbar(extraNav) {
  var me = ST.me, c = cfg();
  return '<header class="top"><div class="wrap top-in"><a class="brand" href="#/">' + Art.logo(40) + '<span><b>Little Readers</b><small>' + A('مكتبة القرّاء الصغار') + '</small></span></a>' + (extraNav || '<span class="sp"></span>') +
    '<div class="who">' + (ST.demo ? '<span class="demo-tag">DEMO</span>' : '') + (ST.role !== 'student' ? '<button class="pill" id="langB">' + (ST.lang === 'ar' ? 'EN' : 'ع') + '</button>' : '') +
    '<button class="pill" id="muteB" title="Sound">' + (Art.isMuted() ? '🔇' : '🔔') + '</button>' +
    '<span class="me"><span class="emo av">' + (me.role === 'student' ? avatarOf(me) : roleImage(me.role)) + '</span><span class="nm">' + esc(me.role === 'teacher' ? (ST.lang === 'ar' ? c.teacherAr : c.teacher) : (ST.lang === 'ar' && me.nameAr ? me.nameAr : me.name)) + '</span></span>' +
    '<button class="pill" id="outB" title="Sign out"><span class="emo">🚪</span><span class="lbl">' + (me.role === 'student' ? 'Switch reader' : T('Sign out', 'خروج')) + '</span></button></div></div></header>';
}
function footer() { var c = cfg(); return '<footer class="foot"><div class="wrap"><b>Little Readers Library</b><span>' + esc(c.teacher) + ' · ' + esc(c.school) + ' · Sultanate of Oman</span><span class="ar">' + esc(c.teacherAr) + ' · ' + esc(c.schoolAr) + '</span></div></footer>'; }
