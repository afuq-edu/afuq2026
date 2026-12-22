/* لوحة المعلمة: المتابعة الحية، الطلبة وحساباتهم وأولياء الأمور، التسجيلات الصوتية، المكتبة وقصصها، التقارير، الإعدادات */
'use strict';
var TV = {cls: '', q: '', sort: 'name', recF: 'pending'};
function students() { return Object.keys(ST.users).map(function (k) { return ST.users[k]; }).filter(function (u) { return u.role === 'student'; }).sort(function (a, b) { return String(a.cls).localeCompare(String(b.cls)) || String(a.name).localeCompare(String(b.name)); }); }
function parents() { return Object.keys(ST.users).map(function (k) { return ST.users[k]; }).filter(function (u) { return u.role === 'parent'; }); }
function parentsOf(sid) { return parents().filter(function (p) { return (p.kids || []).indexOf(sid) >= 0; }); }
function nm(u) { return ST.lang === 'ar' && u.nameAr ? u.nameAr : u.name; }
function clsList() { var s = {}; cfg().classes.forEach(function (c) { s[c] = 1; }); students().forEach(function (u) { if (u.cls) s[u.cls] = 1; }); return Object.keys(s).sort(); }
function actLabel(a) {
  var b = bookOf(a.book) || {t: a.book || ''}, t = '<i>' + esc(b.t) + '</i>';
  switch (a.type) {
    case 'read': return T('read ', 'قرأ ') + t;
    case 'quiz': return T('scored ', 'حصل على ') + '<b>' + a.sc + '/' + a.tot + '</b>' + T(' in the quiz of ', ' في أسئلة ') + t;
    case 'game': return T('won ', 'فاز في ') + ({match: T('Word Match', 'توصيل الكلمات'), build: T('Sentence Builder', 'ترتيب الجملة'), order: T('Story Order', 'ترتيب الأحداث')}[a.g] || a.g) + T(' · ', ' · ') + t;
    case 'think': return T('shared an idea about ', 'كتب فكرة عن ') + t;
    case 'rec': return T('recorded reading ', 'سجّل قراءة ') + t + ' (' + fmtDur(a.dur) + ')';
  }
  return a.type;
}
var ACT_ICON = {read: '📖', quiz: '⭐', game: '🧩', think: '💡', rec: '🎙️'};

var TeacherUI = {
  tabs: function () {
    var pend = Object.keys(ST.acts).filter(function (k) { var a = ST.acts[k]; return a.type === 'rec' && !a.fb && ST.users[a.sid]; }).length;
    var r = route().a || 'dash', items = [['dash', '🏠', T('Dashboard', 'الرئيسية')], ['students', '👧', T('Students', 'الطلبة')], ['recs', '🎙️', T('Recordings', 'التسجيلات'), pend], ['library', '📚', T('Library', 'المكتبة')], ['reports', '📊', T('Reports', 'التقارير')], ['settings', '⚙️', T('Settings', 'الإعدادات')]];
    return '<nav class="tabs">' + items.map(function (i) { return '<a href="#/' + i[0] + '" class="' + (r === i[0] || (r === 's' && i[0] === 'students') ? 'on' : '') + '"><span class="emo">' + i[1] + '</span><span>' + i[2] + '</span>' + (i[3] ? '<em>' + i[3] + '</em>' : '') + '</a>'; }).join('') + '</nav>';
  },
  render: function () {
    var r = route(), page = ({dash: tDash, students: tStudents, s: tStudent, recs: tRecs, library: tLibrary, reports: tReports, settings: tSettings})[r.a || 'dash'] || tDash;
    return topbar(TeacherUI.tabs()) + '<main class="wrap teacher">' + page(r.b) + '</main>' + footer();
  },
  click: function (e) {
    var t = e.target.closest('[data-t]'); if (libClick(e)) return true; if (!t) return false;
    var f = TACT[t.dataset.t]; if (f) { e.preventDefault(); f(t); return true; } return false;
  }
};
var TACT = {};

/* ---------- الرئيسية ---------- */
function tDash() {
  var S = students(), c = cfg(), now = Date.now(), today = dayKey(), act = Object.keys(ST.acts).map(function (k) { return ST.acts[k]; }).filter(function (a) { return ST.users[a.sid]; });
  var stats = {}; S.forEach(function (u) { stats[u.uid] = statsOf(u.uid); });
  var actToday = S.filter(function (u) { return stats[u.uid].dayMap[today]; }).length, actWeek = S.filter(function (u) { return now - stats[u.uid].last < 7 * 864e5; }).length;
  var booksW = act.filter(function (a) { return a.type === 'read' && now - tsOf(a.at) < 7 * 864e5; }).length, booksAll = act.filter(function (a) { return a.type === 'read'; }).length;
  var qp = S.map(function (u) { return stats[u.uid].qPct; }).filter(function (x) { return x != null; }), avgQ = qp.length ? Math.round(qp.reduce(function (a, b) { return a + b; }, 0) / qp.length) : null;
  var pend = act.filter(function (a) { return a.type === 'rec' && !a.fb; }).length;
  var feed = act.sort(function (a, b) { return tsOf(b.at) - tsOf(a.at); }).slice(0, 14);
  var top = S.slice().sort(function (a, b) { return stats[b.uid].stars - stats[a.uid].stars; }).slice(0, 5);
  var idle = S.filter(function (u) { return now - stats[u.uid].last > 7 * 864e5; });
  var wk = [], W = 8; for (var w = W - 1; w >= 0; w--) { var end = now - w * 7 * 864e5, st = end - 7 * 864e5; wk.push({end: end, books: act.filter(function (a) { var t = tsOf(a.at); return a.type === 'read' && t > st && t <= end; }).length}); }
  var h = new Date().getHours();
  return '<section class="hero thero"><div class="hero-art">' + Reader.sceneOf('garden') + '</div><div class="hero-in"><div class="hero-tx"><p class="kicker">' + (h < 12 ? T('Good morning', 'صباح الخير') : T('Welcome back', 'أهلًا بعودتك')) + ',</p><h1>' + esc(T(c.teacher, c.teacherAr)) + '</h1>' +
    '<p class="hero-sub">' + new Date().toLocaleDateString(ST.lang === 'ar' ? 'ar-OM' : 'en-GB', {weekday: 'long', day: 'numeric', month: 'long'}) + ' · ' + esc(T(c.school, c.schoolAr)) + '</p>' +
    '<div class="row"><button class="cta" data-t="addStudent"><span class="emo">➕</span> ' + T('Add students', 'إضافة طلبة') + '</button>' + (pend ? '<a class="cta ghost" href="#/recs">🎙️ ' + T(pend + ' recordings to review', pend + ' تسجيلات بانتظارك') + '</a>' : '') + '</div></div>' +
    '<div class="hero-rings">' + Art.ring(S.length ? actToday / S.length * 100 : 0, T('today', 'اليوم'), 'var(--l1)', 104) + Art.ring(S.length ? actWeek / S.length * 100 : 0, T('this week', 'الأسبوع'), 'var(--l2)', 104) + Art.ring(avgQ, T('quiz avg', 'متوسط الأسئلة'), 'var(--gold)', 104) + '</div></div></section>' +
    '<section class="kpis">' + kpi('👧', S.length, T('students', 'طالبًا')) + kpi('🟢', actToday, T('active today', 'دخلوا اليوم')) + kpi('📅', actWeek, T('active this week', 'نشطون هذا الأسبوع')) + kpi('📖', booksW, T('books this week', 'كتب هذا الأسبوع'), T('total ', 'المجموع ') + booksAll) + kpi('⭐', avgQ == null ? '–' : avgQ + '%', T('quiz average', 'متوسط الأسئلة')) + kpi('🎙️', pend, T('to review', 'بانتظار الاستماع'), '', pend ? '#/recs' : '') + '</section>' +
    (S.length ? '' : '<div class="empty-big"><span class="emo">🌱</span><h3>' + T('Start by adding your students', 'ابدئي بإضافة طلبتك') + '</h3><p class="muted">' + T('Each student gets a username and a 4-digit PIN. You can print login cards and create parent accounts.', 'لكل طالب اسم مستخدم ورمز من 4 أرقام، ويمكنك طباعة بطاقات الدخول وإنشاء حسابات أولياء الأمور.') + '</p><button class="btn primary" data-t="addMany">' + T('Add a class list', 'إضافة قائمة صف') + '</button></div>') +
    '<section class="grid2"><div class="card"><div class="card-hd"><h3>' + T('Live activity', 'النشاط المباشر') + ' <span class="live"><i></i>' + T('live', 'مباشر') + '</span></h3></div>' +
    (feed.length ? '<ul class="feed">' + feed.map(function (a) { var u = ST.users[a.sid]; return '<li><a href="#/s/' + a.sid + '" class="emo fav">' + avatarOf(u) + '</a><div><b>' + esc(nm(u)) + '</b> ' + actLabel(a) + '<small>' + ACT_ICON[a.type] + ' ' + fmtAgo(tsOf(a.at)) + '</small></div></li>'; }).join('') + '</ul>' : '<p class="muted pad">' + T('Activity will appear here the moment students start reading.', 'سيظهر النشاط هنا لحظة بدء الطلبة بالقراءة.') + '</p>') + '</div>' +
    '<div class="col"><div class="card"><div class="card-hd"><h3>' + T('Books read per week', 'الكتب المقروءة أسبوعيًا') + '</h3></div>' + Art.bars(wk, 'books', 'var(--brand)') + '</div>' +
    '<div class="card"><div class="card-hd"><h3>🏆 ' + T('Top readers', 'أبطال القراءة') + '</h3></div><ol class="lead">' + top.map(function (u, i) { var s = stats[u.uid]; return '<li><span class="medal">' + ['🥇', '🥈', '🥉', '4', '5'][i] + '</span><a href="#/s/' + u.uid + '"><span class="emo">' + avatarOf(u) + '</span> ' + esc(nm(u)) + '</a><span class="muted">' + u.cls + '</span><b>⭐ ' + s.stars + '</b><span class="muted">📖 ' + s.books + '</span></li>'; }).join('') + '</ol></div>' +
    (idle.length ? '<div class="card warn"><div class="card-hd"><h3>⏰ ' + T('Not seen for 7+ days', 'لم يدخلوا منذ أسبوع') + '</h3></div><div class="chipsl">' + idle.map(function (u) { return '<a href="#/s/' + u.uid + '" class="uchip"><span class="emo">' + avatarOf(u) + '</span>' + esc(nm(u)) + '<small>' + fmtAgo(stats[u.uid].last) + '</small></a>'; }).join('') + '</div></div>' : '') + '</div></section>';
}
function kpi(e, n, l, sub, href) { return '<' + (href ? 'a href="' + href + '"' : 'div') + ' class="kpi"><span class="emo">' + e + '</span><b>' + n + '</b><small>' + l + '</small>' + (sub ? '<em>' + sub + '</em>' : '') + '</' + (href ? 'a' : 'div') + '>'; }

/* ---------- الطلبة ---------- */
function tStudents() {
  var S = students().filter(function (u) { return (!TV.cls || u.cls === TV.cls) && (!TV.q || (u.name + ' ' + (u.nameAr || '') + ' ' + u.u).toLowerCase().indexOf(TV.q) >= 0); });
  var st = {}; S.forEach(function (u) { st[u.uid] = statsOf(u.uid); });
  var key = {name: function (u) { return u.name; }, last: function (u) { return -st[u.uid].last; }, books: function (u) { return -st[u.uid].books; }, stars: function (u) { return -st[u.uid].stars; }, quiz: function (u) { return -(st[u.uid].qPct || 0); }}[TV.sort];
  S.sort(function (a, b) { var x = key(a), y = key(b); return x < y ? -1 : x > y ? 1 : 0; });
  return '<div class="page-hd"><h2>' + T('Students', 'الطلبة') + ' <small class="count">' + S.length + '</small></h2><div class="row"><button class="btn primary" data-t="addStudent">➕ ' + T('Add student', 'إضافة طالب') + '</button><button class="btn" data-t="addMany">📋 ' + T('Add a class list', 'إضافة قائمة') + '</button><button class="btn" data-t="cards">🪪 ' + T('Print login cards', 'طباعة بطاقات الدخول') + '</button><button class="btn" data-t="parents">👪 ' + T('Parent accounts', 'حسابات أولياء الأمور') + '</button></div></div>' +
    '<div class="filters">' + clsSel('fCls', TV.cls, true) + '<label class="search"><span class="emo">🔎</span><input id="tQ" type="search" placeholder="' + T('Search…', 'بحث…') + '" value="' + esc(TV.q) + '"></label><select id="fSort">' + [['name', T('Sort: name', 'الترتيب: الاسم')], ['last', T('Last login', 'آخر دخول')], ['books', T('Books read', 'الكتب')], ['stars', T('Stars', 'النجوم')], ['quiz', T('Quiz %', 'الأسئلة')]].map(function (o) { return '<option value="' + o[0] + '"' + (TV.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' +
    (S.length ? '<div class="table-wrap"><table class="tbl"><thead><tr><th>' + T('Student', 'الطالب') + '</th><th>' + T('Class', 'الصف') + '</th><th>' + T('Last login', 'آخر دخول') + '</th><th>' + T('Days active', 'أيام النشاط') + '</th><th>📖</th><th>⭐ ' + T('Quiz', 'الأسئلة') + '</th><th>🎙️</th><th>' + T('Level', 'المستوى') + '</th></tr></thead><tbody>' +
      S.map(function (u) { var s = st[u.uid], lv = LV[levelOf(u, s)], on = Date.now() - s.last < 10 * 60 * 1000; return '<tr data-href="#/s/' + u.uid + '"><td><a href="#/s/' + u.uid + '" class="ucell"><span class="emo uav">' + avatarOf(u) + (on ? '<i class="onl"></i>' : '') + '</span><span><b>' + esc(nm(u)) + '</b><small>@' + esc(u.u) + '</small></span></a></td><td>' + esc(u.cls || '') + '</td><td class="' + (Date.now() - s.last > 7 * 864e5 ? 'late' : '') + '">' + fmtAgo(s.last) + '</td><td>' + s.days + '</td><td><b>' + s.books + '</b></td><td>' + (s.qPct == null ? '–' : '<span class="pct" style="--p:' + s.qPct + '">' + s.qPct + '%</span>') + '</td><td>' + s.recs.length + (s.pendingRecs ? ' <em class="dot">' + s.pendingRecs + '</em>' : '') + '</td><td>' + lv.e + ' ' + T(lv.n, lv.a) + '</td></tr>'; }).join('') + '</tbody></table></div>'
      : '<div class="empty-big"><span class="emo">👧👦</span><p class="muted">' + T('No students yet.', 'لا يوجد طلبة بعد.') + '</p></div>');
}
function clsSel(id, val, all) { return '<select id="' + id + '">' + (all ? '<option value="">' + T('All classes', 'كل الصفوف') + '</option>' : '') + clsList().map(function (c) { return '<option' + (c === val ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select>'; }
document.addEventListener('change', function (e) {
  if (e.target.id === 'fCls') { TV.cls = e.target.value; renderNow(); }
  if (e.target.id === 'fSort') { TV.sort = e.target.value; renderNow(); }
  if (e.target.id === 'rCls') { TV.cls = e.target.value; renderNow(); }
});
document.addEventListener('input', function (e) { if (e.target.id === 'tQ') { TV.q = e.target.value.trim().toLowerCase(); var p = e.target.selectionStart; renderNow(); var q = $('#tQ'); if (q) { q.focus(); try { q.setSelectionRange(p, p); } catch (x) {} } } });
document.addEventListener('click', function (e) { var tr = e.target.closest('tr[data-href]'); if (tr && !e.target.closest('a,button')) location.hash = tr.dataset.href; });

function studentForm(u) {
  u = u || {}; var isNew = !u.uid;
  return '<h3>' + (isNew ? T('Add a student', 'إضافة طالب') : T('Edit student', 'تعديل بيانات الطالب')) + '</h3><form class="form" id="sF">' +
    '<label>' + T('Name (English)', 'الاسم بالإنجليزية') + '<input name="name" required value="' + esc(u.name || '') + '" placeholder="Maryam Al Hinai"></label>' +
    '<label>' + T('Name (Arabic)', 'الاسم بالعربية') + '<input name="nameAr" dir="rtl" value="' + esc(u.nameAr || '') + '"></label>' +
    '<label>' + T('Grade', 'الصف الدراسي') + '<select name="g">' + [1, 2, 3, 4].map(function (g) { return '<option value="' + g + '"' + ((u.g || 1) === g ? ' selected' : '') + '>' + T(GN[g], ARG[g]) + '</option>'; }).join('') + '</select></label>' +
    '<label>' + T('Class', 'الشعبة') + '<input name="cls" list="clsDL" required value="' + esc(u.cls || TV.cls || cfg().classes[0] || '') + '"><datalist id="clsDL">' + clsList().map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') + '</datalist></label>' +
    (isNew ? '<label>' + T('Username', 'اسم المستخدم') + '<input name="u" required pattern="[a-z0-9._-]{3,24}" placeholder="maryam.h" autocapitalize="off"></label><label>' + T('PIN (4 digits)', 'الرمز (4 أرقام)') + '<input name="pin" required pattern="[0-9]{4}" inputmode="numeric" value="' + randPin(4) + '"></label>' +
      '<label class="check span2"><input type="checkbox" name="par" checked> ' + T('Also create a parent account', 'أنشئ حساب ولي الأمر أيضًا') + '</label>' : '') +
    '<label class="span2">' + T('Reading level (leave on Auto to follow progress)', 'مستوى القراءة (تلقائي حسب التقدم)') + '<select name="lv"><option value="0">' + T('Auto', 'تلقائي') + '</option>' + [1, 2, 3].map(function (l) { return '<option value="' + l + '"' + (u.lv === l ? ' selected' : '') + '>' + LV[l].e + ' ' + T(LV[l].n, LV[l].a) + '</option>'; }).join('') + '</select></label>' +
    '<div class="btns span2"><button class="btn primary" id="sSave">' + T('Save', 'حفظ') + '</button><button type="button" class="btn ghost" data-close>' + T('Cancel', 'إلغاء') + '</button></div></form>';
}
function suggestU(name) { var p = String(name || '').toLowerCase().replace(/[^a-z ]/g, '').trim().split(/\s+/).filter(Boolean); if (!p.length) return 'reader' + Math.floor(100 + Math.random() * 900); var base = p[0] + (p[1] ? '.' + p[p.length - 1].replace(/^al/, '').slice(0, 3) : ''), u = base, n = 2; while (students().some(function (x) { return x.u === u; }) || parents().some(function (x) { return x.u === u; })) u = base + n++; return u.slice(0, 24); }
TACT.addStudent = function () {
  modal(studentForm(), 'wide'); var f = $('#sF');
  f.name.addEventListener('input', function () { if (!f.u._touched) f.u.value = suggestU(f.name.value); });
  f.u.addEventListener('input', function () { f.u._touched = true; });
  f.onsubmit = function (e) {
    e.preventDefault(); var b = $('#sSave'); b.disabled = true; b.textContent = T('Creating…', 'جارٍ الإنشاء…');
    var x = {name: f.name.value.trim(), nameAr: f.nameAr.value.trim(), g: +f.g.value, cls: f.cls.value.trim(), lv: +f.lv.value || 0};
    newStudent(x, cleanU(f.u.value), f.pin.value.trim(), f.par.checked).then(function (u) { closeModal(); toast('✓ ' + T('Account created for ', 'أُنشئ حساب ') + esc(u.name)); Art.confetti(60); location.hash = '#/s/' + u.uid; })
      .catch(function (e) { b.disabled = false; b.textContent = T('Save', 'حفظ'); toast(accErr(e), true); });
  };
};
function accErr(e) { console.warn(e); return e && e.code === 'auth/email-already-in-use' ? T('This username is taken. Choose another.', 'اسم المستخدم مستعمل، اختاري غيره.') : T('Could not create the account: ', 'تعذّر إنشاء الحساب: ') + esc(e && e.message || e); }
function newStudent(x, u, pin, withParent) {
  return createAccount(u, pin).then(function (id) {
    var doc = Object.assign({uid: id, u: u, role: 'student', active: true, cAt: Date.now(), av: AVATARS[Math.floor(Math.random() * AVATARS.length)]}, x);
    return Promise.all([D.user(doc), D.key(id, {pin: pin, u: u})]).then(function () { return withParent ? newParent(doc).then(function () { return doc; }) : doc; });
  });
}
function newParent(kid, u, pin) {
  u = u || ('p.' + kid.u).slice(0, 24); pin = pin || randPin(6);
  return createAccount(u, pin).then(function (id) {
    var doc = {uid: id, u: u, role: 'parent', active: true, cAt: Date.now(), kids: [kid.uid], name: 'Parent of ' + firstName(kid), nameAr: 'ولي أمر ' + (kid.nameAr ? kid.nameAr.split(' ')[0] : firstName(kid))};
    return Promise.all([D.user(doc), D.key(id, {pin: pin, u: u})]).then(function () { return doc; });
  });
}
TACT.addMany = function () {
  modal('<h3>' + T('Add a class list', 'إضافة قائمة صف') + '</h3><p class="muted">' + T('Paste one student per line. You can write "English name, Arabic name". Usernames and PINs are created for you.', 'الصقي اسم طالب في كل سطر، ويمكن كتابة «الاسم بالإنجليزية، الاسم بالعربية». تُنشأ أسماء المستخدمين والرموز تلقائيًا.') + '</p><form class="form" id="mF">' +
    '<label>' + T('Grade', 'الصف') + '<select name="g">' + [1, 2, 3, 4].map(function (g) { return '<option value="' + g + '">' + T(GN[g], ARG[g]) + '</option>'; }).join('') + '</select></label><label>' + T('Class', 'الشعبة') + '<input name="cls" required list="clsDL2" value="' + esc(TV.cls || cfg().classes[0] || '') + '"><datalist id="clsDL2">' + clsList().map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') + '</datalist></label>' +
    '<label class="span2">' + T('Names', 'الأسماء') + '<textarea name="list" rows="9" required placeholder="Maryam Al Hinai, مريم الهنائية\nAhmed Al Balushi, أحمد البلوشي"></textarea></label>' +
    '<label class="check span2"><input type="checkbox" name="par" checked> ' + T('Create parent accounts too', 'أنشئ حسابات أولياء الأمور أيضًا') + '</label>' +
    '<div class="progress span2" id="mP" hidden><i></i><span></span></div><div class="btns span2"><button class="btn primary" id="mGo">' + T('Create accounts', 'إنشاء الحسابات') + '</button><button type="button" class="btn ghost" data-close>' + T('Cancel', 'إلغاء') + '</button></div></form>', 'wide');
  var f = $('#mF');
  f.onsubmit = function (e) {
    e.preventDefault(); var lines = f.list.value.split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean); if (!lines.length) return;
    var g = +f.g.value, cls = f.cls.value.trim(), par = f.par.checked, done = 0, made = [], fails = [], P = $('#mP'); P.hidden = false; $('#mGo').disabled = true;
    var chain = Promise.resolve();
    lines.forEach(function (l) {
      chain = chain.then(function () {
        var parts = l.split(/[,،\t]/).map(function (s) { return s.trim(); }), en = parts[0], ar = parts[1] || '';
        if (/[\u0600-\u06FF]/.test(en) && !ar) { ar = en; en = ''; }
        var name = en || ar, u = suggestU(en || ''), x = {name: name, nameAr: ar, g: g, cls: cls, lv: 0};
        return newStudent(x, u, randPin(4), par).then(function (d) { made.push(d); }).catch(function (er) { fails.push(name + ' (' + (er.code || er.message) + ')'); })
          .then(function () { done++; P.querySelector('i').style.width = (done / lines.length * 100) + '%'; P.querySelector('span').textContent = done + ' / ' + lines.length; });
      });
    });
    chain.then(function () { closeModal(); toast('✓ ' + T(made.length + ' accounts created', 'أُنشئ ' + made.length + ' حسابًا')); if (fails.length) toast(T('Not created: ', 'لم يُنشأ: ') + esc(fails.join('، ')), true); TV.cls = cls; Art.confetti(100); TACT.cards(); });
  };
};
TACT.cards = function () {
  var S = students().filter(function (u) { return !TV.cls || u.cls === TV.cls; }), url = location.origin + location.pathname, P = parents();
  var html = S.map(function (u) {
    var k = ST.keys[u.uid] || {}, p = P.filter(function (x) { return (x.kids || []).indexOf(u.uid) >= 0; })[0], pk = p ? ST.keys[p.uid] || {} : null;
    return '<div class="lcardp"><div class="lc-top">' + Art.logo(30) + '<b>Little Readers</b><span class="emo">' + avatarOf(u) + '</span></div><h4>' + esc(u.name) + (u.nameAr && u.nameAr !== u.name ? '<span dir="rtl">' + esc(u.nameAr) + '</span>' : '') + '</h4><p class="muted">' + esc(u.cls || '') + '</p>' +
      '<div class="lc-row"><span>Student</span><code>' + esc(u.u) + '</code><span>PIN</span><code>' + esc(k.pin || '••••') + '</code></div>' +
      (p ? '<div class="lc-row par"><span>Parent · ولي الأمر</span><code>' + esc(p.u) + '</code><span>Code</span><code>' + esc(pk.pin || '') + '</code></div>' : '') + '<p class="lc-url">' + esc(url) + '</p></div>';
  }).join('');
  modal('<div class="print-hd"><h3>' + T('Login cards', 'بطاقات الدخول') + ' · ' + esc(TV.cls || T('all classes', 'كل الصفوف')) + '</h3><div class="row">' + clsSel('rCls', TV.cls, true) + '<button class="btn primary" onclick="window.print()">🖨️ ' + T('Print', 'طباعة') + '</button></div></div><div class="print-area cardsp">' + (html || '<p class="muted">' + T('No students.', 'لا يوجد طلبة.') + '</p>') + '</div>', 'xwide');
  window.onModalClose = null;
};
TACT.parents = function () {
  var P = parents();
  modal('<h3>' + T('Parent accounts', 'حسابات أولياء الأمور') + '</h3><p class="muted">' + T('Parents sign in with their own username and 6-digit code to follow their child: logins, books, quiz results, recordings and your feedback.', 'يدخل ولي الأمر باسمه ورمز من 6 أرقام ليتابع ابنه: الدخول والكتب ونتائج الأسئلة والتسجيلات وملاحظاتك.') + '</p>' +
    '<div class="table-wrap"><table class="tbl"><thead><tr><th>' + T('Parent', 'ولي الأمر') + '</th><th>' + T('Username', 'المستخدم') + '</th><th>' + T('Code', 'الرمز') + '</th><th>' + T('Children', 'الأبناء') + '</th><th></th></tr></thead><tbody>' +
    (P.length ? P.map(function (p) { return '<tr><td>' + esc(nm(p)) + '</td><td><code>' + esc(p.u) + '</code></td><td><code>' + esc((ST.keys[p.uid] || {}).pin || '') + '</code></td><td>' + (p.kids || []).map(function (k) { return ST.users[k] ? esc(nm(ST.users[k])) : ''; }).join('، ') + '</td><td><button class="btn sm" data-t="linkKid" data-p="' + p.uid + '">➕ ' + T('Link child', 'ربط ابن') + '</button> <button class="btn sm danger" data-t="delUser" data-u="' + p.uid + '">✕</button></td></tr>'; }).join('') : '<tr><td colspan="5" class="muted">' + T('No parent accounts yet. Open a student and press “Create parent account”.', 'لا توجد حسابات بعد. افتحي صفحة طالب واضغطي «إنشاء حساب ولي الأمر».') + '</td></tr>') + '</tbody></table></div>', 'wide');
};
TACT.linkKid = function (b) {
  var p = ST.users[b.dataset.p]; if (!p) return;
  modal('<h3>' + T('Link another child to ', 'ربط ابن آخر بـ ') + esc(nm(p)) + '</h3><form class="form" id="lkF"><label class="span2">' + T('Student', 'الطالب') + '<select name="k">' + students().filter(function (s) { return (p.kids || []).indexOf(s.uid) < 0; }).map(function (s) { return '<option value="' + s.uid + '">' + esc(nm(s)) + ' · ' + esc(s.cls) + '</option>'; }).join('') + '</select></label><div class="btns span2"><button class="btn primary">' + T('Link', 'ربط') + '</button><button type="button" class="btn ghost" data-close>' + T('Cancel', 'إلغاء') + '</button></div></form>');
  $('#lkF').onsubmit = function (e) { e.preventDefault(); var n = clone(p); n.kids = (n.kids || []).concat([this.k.value]); D.user(n); closeModal(); toast('✓'); };
};

/* ---------- صفحة الطالب ---------- */
function tStudent(id) {
  var u = ST.users[id]; if (!u) return '<p class="muted pad">' + T('Student not found.', 'الطالب غير موجود.') + ' <a href="#/students">←</a></p>';
  return studentReport(u, 'teacher');
}
/* تقرير الطالب الكامل: تستعمله المعلمة وولي الأمر */
function studentReport(u, who) {
  var s = statsOf(u.uid), lv = LV[levelOf(u, s)], k = ST.keys[u.uid] || {}, P = parentsOf(u.uid), wk = weekly(u.uid, 8), isT = who === 'teacher';
  var books = Object.keys(s.read).sort(function (a, b) { return s.read[b] - s.read[a]; });
  var thinks = s.acts.filter(function (a) { return a.type === 'think'; }).slice(0, 6);
  var badges = BADGES.filter(function (b) { return b.t(s); });
  return '<div class="page-hd">' + (isT ? '<a href="#/students" class="back">← ' + T('Students', 'الطلبة') + '</a>' : '') + '<div class="row">' + (isT ? '<button class="btn" data-t="editStudent" data-u="' + u.uid + '">✏️ ' + T('Edit', 'تعديل') + '</button><button class="btn" data-t="resetPin" data-u="' + u.uid + '">🔑 ' + T('New PIN', 'رمز جديد') + '</button>' : '') + '<button class="btn" data-t="printRep" data-u="' + u.uid + '">🖨️ ' + T('Print report', 'طباعة التقرير') + '</button>' + (isT ? '<button class="btn danger" data-t="delUser" data-u="' + u.uid + '">🗑️</button>' : '') + '</div></div>' +
    '<div class="print-area rep"><section class="sprof"><span class="emo pav">' + avatarOf(u) + '</span><div><h2>' + esc(nm(u)) + '</h2><p class="muted">' + T(GN[u.g || 1], ARG[u.g || 1]) + ' · ' + esc(u.cls || '') + ' · ' + lv.e + ' ' + T(lv.n, lv.a) + (s.streak ? ' · 🔥 ' + s.streak : '') + '</p>' +
    (isT ? '<p class="creds"><span>👤 <code>' + esc(u.u) + '</code></span><span>🔑 <code class="pin" data-pin="' + esc(k.pin || '') + '">••••</code></span>' + (P.length ? P.map(function (p) { return '<span>👪 <code>' + esc(p.u) + '</code> · <code class="pin" data-pin="' + esc((ST.keys[p.uid] || {}).pin || '') + '">••••••</code></span>'; }).join('') : '<button class="btn sm" data-t="mkParent" data-u="' + u.uid + '">👪 ' + T('Create parent account', 'إنشاء حساب ولي الأمر') + '</button>') + '</p>' : '') +
    '</div><div class="sprof-r">' + Art.ring(s.qPct, T('quiz', 'الأسئلة'), 'var(--gold)', 96) + '</div></section>' +
    '<section class="kpis">' + kpi('🕒', fmtAgo(s.last), T('last login', 'آخر دخول')) + kpi('📅', s.days, T('active days', 'أيام النشاط')) + kpi('🔁', s.sessions, T('sessions', 'مرات الدخول')) + kpi('📖', s.books, T('books read', 'كتب مقروءة')) + kpi('⏱️', mins(s.secs), T('minutes reading', 'دقائق القراءة')) + kpi('🎙️', s.recs.length, T('recordings', 'تسجيلات'), s.recAvg ? '★ ' + s.recAvg : '') + kpi('🧩', s.games, T('games won', 'ألعاب')) + kpi('⭐', s.stars, T('stars', 'نجوم')) + '</section>' +
    '<section class="grid2"><div class="card"><div class="card-hd"><h3>' + T('Books read per week', 'الكتب أسبوعيًا') + '</h3></div>' + Art.bars(wk, 'books', 'var(--l2)') + '<div class="card-hd"><h3>' + T('Active days', 'أيام النشاط') + '</h3></div>' + Art.heat(s.dayMap) + '</div>' +
    '<div class="card"><div class="card-hd"><h3>' + T('Reading garden', 'حديقة القراءة') + '</h3></div>' + Art.garden(s) + (badges.length ? '<div class="badges mini">' + badges.map(function (b) { return '<div class="badge on"><span class="emo">' + b.e + '</span><b>' + T(b.n, b.a) + '</b></div>'; }).join('') + '</div>' : '') + '</div></section>' +
    '<section class="card"><div class="card-hd"><h3>' + T('Books and quiz results', 'الكتب ونتائج الأسئلة') + '</h3></div>' + (books.length ? '<div class="table-wrap"><table class="tbl"><thead><tr><th>' + T('Story', 'القصة') + '</th><th>' + T('Level', 'المستوى') + '</th><th>' + T('Read on', 'تاريخ القراءة') + '</th><th>' + T('Quiz', 'الأسئلة') + '</th><th>🎙️</th></tr></thead><tbody>' +
      books.map(function (id) { var b = bookOf(id) || {t: id, l: 1, g: 1}, q = s.quiz[id], r = s.recs.filter(function (x) { return x.book === id; })[0]; return '<tr><td><b>' + esc(b.t) + '</b></td><td>' + (LV[b.l] || LV[1]).e + ' ' + T(GN[b.g], ARG[b.g]) + '</td><td>' + fmtDate(s.read[id]) + '</td><td>' + (q ? '⭐'.repeat(q.sc) + '<span class="muted"> ' + q.sc + '/' + q.tot + '</span>' : '–') + '</td><td>' + (r ? (r.fb ? '★' + r.fb.st : '✓') : '') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted pad">' + T('No books read yet.', 'لم يقرأ كتبًا بعد.') + '</p>') + '</section>' +
    '<section class="card"><div class="card-hd"><h3>🎙️ ' + T('Recordings', 'التسجيلات') + '</h3></div>' + (s.recs.length ? '<div class="recs grid-recs">' + s.recs.map(function (r) { return recCard(r, isT, true); }).join('') + '</div>' : '<p class="muted pad">' + T('No recordings yet.', 'لا توجد تسجيلات بعد.') + '</p>') + '</section>' +
    (thinks.length ? '<section class="card"><div class="card-hd"><h3>💡 ' + T('Big ideas', 'أفكاره') + '</h3></div><div class="thinks">' + thinks.map(function (a) { var b = bookOf(a.book) || {t: ''}; return '<blockquote><b>' + esc(b.t) + '</b><p>' + esc(a.txt || '') + '</p><small>' + fmtAgo(tsOf(a.at)) + '</small></blockquote>'; }).join('') + '</div></section>' : '') +
    '<section class="card"><div class="card-hd"><h3>' + T('Activity log', 'سجل النشاط') + '</h3></div><ul class="feed">' + s.acts.slice(0, 30).map(function (a) { return '<li><span class="emo fav">' + ACT_ICON[a.type] + '</span><div>' + actLabel(a) + '<small>' + fmtTime(tsOf(a.at)) + '</small></div></li>'; }).join('') + '</ul></section></div>';
}
document.addEventListener('click', function (e) { var p = e.target.closest('code.pin'); if (p) p.textContent = p.textContent.indexOf('•') >= 0 ? p.dataset.pin : '••••'; });
TACT.editStudent = function (b) {
  var u = ST.users[b.dataset.u]; modal(studentForm(u), 'wide');
  $('#sF').onsubmit = function (e) { e.preventDefault(); var f = this, n = clone(u); n.name = f.name.value.trim(); n.nameAr = f.nameAr.value.trim(); n.g = +f.g.value; n.cls = f.cls.value.trim(); n.lv = +f.lv.value || 0; D.user(n); closeModal(); toast('✓ ' + T('Saved', 'حُفظ')); };
};
TACT.resetPin = function (b) {
  var u = ST.users[b.dataset.u], k = ST.keys[u.uid] || {}, np = randPin(u.role === 'parent' ? 6 : 4);
  confirmDlg(T('New PIN for ', 'رمز جديد لـ ') + esc(nm(u)), T('The new PIN will be ', 'سيكون الرمز الجديد ') + '<b class="big">' + np + '</b>. ' + T('The old one stops working.', 'ولن يعمل الرمز القديم.'), T('Change PIN', 'تغيير الرمز'), function () {
    changePin(u.u, k.pin, np).then(function () { return D.key(u.uid, Object.assign({}, k, {pin: np})); }).then(function () { toast('🔑 ' + T('New PIN: ', 'الرمز الجديد: ') + np); }).catch(function (e) { toast(T('Could not change the PIN: ', 'تعذّر تغيير الرمز: ') + esc(e.message || e), true); });
  });
};
TACT.mkParent = function (b) {
  var u = ST.users[b.dataset.u];
  newParent(u).then(function (p) { toast('👪 ' + T('Parent account: ', 'حساب ولي الأمر: ') + p.u + ' · ' + (ST.keys[p.uid] || {}).pin); }).catch(function (e) { toast(accErr(e), true); });
};
TACT.delUser = function (b) {
  var u = ST.users[b.dataset.u]; if (!u) return;
  confirmDlg(T('Delete ', 'حذف ') + esc(nm(u)) + '?', T('The account is removed and can no longer sign in. Reading records stay in the reports.', 'يُحذف الحساب فلا يستطيع الدخول، وتبقى سجلات القراءة في التقارير.'), T('Delete', 'حذف'), function () {
    var k = ST.keys[u.uid] || {}; deleteAccount(u.u, k.pin).then(function () { return D.userDel(u.uid); }).then(function () { toast(T('Deleted', 'حُذف')); closeModal(); if (route().a === 's') location.hash = '#/students'; });
  }, true);
};
TACT.printRep = function () { setTimeout(function () { window.print(); }, 50); };

/* ---------- التسجيلات ---------- */
var FB_CHIPS = [['Lovely clear voice! 🌟', 'صوت واضح وجميل!'], ['Great expression! 🎭', 'تعبير رائع!'], ['Read a little slower 🐢', 'اقرأ ببطء أكثر'], ['Stop at full stops ⏸️', 'توقّف عند النقاط'], ['Practise the new words 📚', 'تدرّب على الكلمات الجديدة'], ['So proud of you! 💛', 'فخورة بك!']];
function recCard(r, isT, noName) {
  var u = ST.users[r.sid] || {name: '?'}, b = bookOf(r.book) || {t: r.book};
  return '<div class="rec ' + (r.fb ? 'done' : 'new') + '" data-rec="' + r.id + '"><div class="rec-hd">' + (noName ? '' : '<a href="#/s/' + r.sid + '" class="emo fav">' + avatarOf(u) + '</a>') + '<div><b>' + (noName ? '' : esc(nm(u)) + ' · ') + esc(b.t) + '</b><small>' + fmtTime(tsOf(r.at)) + ' · ' + fmtDur(r.dur) + '</small></div>' + (r.fb ? '<span class="stars">' + '★'.repeat(r.fb.st || 0) + '<i>' + '★'.repeat(5 - (r.fb.st || 0)) + '</i></span>' : '<span class="newtag">' + T('New', 'جديد') + '</span>') + '</div>' +
    '<div class="player"><button class="playb" data-t="play" data-id="' + r.id + '">▶</button><div class="pbar"><i></i></div><span class="ptime">' + fmtDur(r.dur) + '</span></div>' +
    (r.fb && !isT ? '<p class="fbtext">👩‍🏫 ' + esc(r.fb.c || '') + '</p>' : '') +
    (isT ? '<div class="fbform"><div class="starin" data-v="' + ((r.fb && r.fb.st) || 0) + '">' + [1, 2, 3, 4, 5].map(function (i) { return '<button data-t="star" data-v="' + i + '" class="' + (r.fb && r.fb.st >= i ? 'on' : '') + '">★</button>'; }).join('') + '</div>' +
      '<div class="fbchips">' + FB_CHIPS.map(function (c) { return '<button data-t="chip" data-c="' + esc(c[0]) + '">' + T(c[0], c[1]) + '</button>'; }).join('') + '</div>' +
      '<textarea rows="2" placeholder="' + T('Write a note to the student and parent…', 'اكتبي ملاحظة للطالب وولي الأمر…') + '">' + esc(r.fb && r.fb.c || '') + '</textarea><div class="row"><button class="btn primary sm" data-t="saveFb" data-id="' + r.id + '">' + (r.fb ? T('Update', 'تحديث') : T('Send feedback', 'إرسال الملاحظة')) + '</button><button class="btn ghost sm danger" data-t="delRec" data-id="' + r.id + '">🗑️</button></div></div>' : '') + '</div>';
}
function tRecs() {
  var all = Object.keys(ST.acts).map(function (k) { return ST.acts[k]; }).filter(function (a) { return a.type === 'rec' && ST.users[a.sid] && (!TV.cls || ST.users[a.sid].cls === TV.cls); }).sort(function (a, b) { return tsOf(b.at) - tsOf(a.at); });
  var pend = all.filter(function (a) { return !a.fb; }), done = all.filter(function (a) { return a.fb; }), list = TV.recF === 'pending' ? pend : done;
  return '<div class="page-hd"><h2>🎙️ ' + T('Recordings', 'التسجيلات الصوتية') + '</h2><div class="row">' + clsSel('fCls', TV.cls, true) + '<div class="seg"><button data-t="recF" data-v="pending" class="' + (TV.recF === 'pending' ? 'on' : '') + '">' + T('To review', 'بانتظار الاستماع') + ' <em>' + pend.length + '</em></button><button data-t="recF" data-v="done" class="' + (TV.recF === 'done' ? 'on' : '') + '">' + T('Reviewed', 'تمت المراجعة') + ' <em>' + done.length + '</em></button></div></div></div>' +
    (list.length ? '<div class="recs grid-recs">' + list.map(function (r) { return recCard(r, true); }).join('') + '</div>' : '<div class="empty-big"><span class="emo">' + (TV.recF === 'pending' ? '🎧' : '📭') + '</span><p class="muted">' + (TV.recF === 'pending' ? T('All caught up! New recordings appear here.', 'لا جديد! تظهر التسجيلات الجديدة هنا.') : T('No reviewed recordings yet.', 'لا توجد تسجيلات مراجَعة بعد.')) + '</p></div>');
}
TACT.recF = function (b) { TV.recF = b.dataset.v; renderNow(); };
var playing = null;
TACT.play = function (b) {
  var id = b.dataset.id, card = b.closest('.rec');
  if (playing && playing.id === id) { if (playing.a.paused) { playing.a.play(); b.textContent = '❚❚'; } else { playing.a.pause(); b.textContent = '▶'; } return; }
  if (playing) { playing.a.pause(); var ob = $('[data-rec="' + playing.id + '"] .playb'); if (ob) ob.textContent = '▶'; }
  var r = ST.acts[id]; b.textContent = '…';
  if (r && r.demo && !DEMO_AUD[id]) { b.textContent = '▶'; toast(T('Demo recording (no audio in the demo)', 'تسجيل تجريبي (بلا صوت في العرض التجريبي)')); return; }
  D.audio(id).then(function (url) {
    if (!url) { b.textContent = '▶'; return toast(T('Recording not found', 'التسجيل غير موجود'), true); }
    var a = new Audio(url); playing = {id: id, a: a}; a.play(); b.textContent = '❚❚';
    a.ontimeupdate = function () { var c = $('[data-rec="' + id + '"]'); if (!c) return; c.querySelector('.pbar i').style.width = (a.currentTime / (a.duration || r.dur || 1) * 100) + '%'; c.querySelector('.ptime').textContent = fmtDur(a.currentTime) + ' / ' + fmtDur(isFinite(a.duration) ? a.duration : r.dur); };
    a.onended = function () { var c = $('[data-rec="' + id + '"] .playb'); if (c) c.textContent = '▶'; playing = null; };
  }).catch(function (e) { b.textContent = '▶'; toast(T('Could not load: ', 'تعذّر التحميل: ') + esc(e.message || e), true); });
};
TACT.star = function (b) { var w = b.closest('.starin'), v = +b.dataset.v; w.dataset.v = v; $$('button', w).forEach(function (x) { x.classList.toggle('on', +x.dataset.v <= v); }); Art.sfx.pop(); };
TACT.chip = function (b) { var ta = b.closest('.fbform').querySelector('textarea'); ta.value = (ta.value ? ta.value.trim() + ' ' : '') + b.dataset.c; };
TACT.saveFb = function (b) {
  var f = b.closest('.fbform'), st = +f.querySelector('.starin').dataset.v, c = f.querySelector('textarea').value.trim();
  if (!st) return toast(T('Choose 1 to 5 stars first', 'اختاري من نجمة إلى خمس أولًا'), true);
  D.feedback(b.dataset.id, {st: st, c: c}); var r = b.getBoundingClientRect(); Art.stars(r.left + r.width / 2, r.top); Art.sfx.good(); toast('✓ ' + T('Feedback sent to the student and parent', 'وصلت الملاحظة للطالب وولي الأمر'));
};
TACT.delRec = function (b) { confirmDlg(T('Delete this recording?', 'حذف هذا التسجيل؟'), T('It will be removed for the student and parent too.', 'سيُحذف عند الطالب وولي الأمر أيضًا.'), T('Delete', 'حذف'), function () { D.delAct(b.dataset.id); }, true); };

/* ---------- المكتبة ---------- */
function tLibrary() {
  var c = cfg(), custom = allBooks().filter(function (b) { return b.src === 'c'; });
  return '<div class="page-hd"><h2>📚 ' + T('Library', 'المكتبة') + '</h2><div class="row"><button class="btn primary" data-t="newBook">✍️ ' + T('Write a new story', 'إضافة قصة جديدة') + '</button></div></div>' +
    '<p class="muted">' + T('Open any story to preview it. Use 📌 to assign stories to a class: they appear first for those students.', 'افتحي أي قصة لمعاينتها، واستعملي 📌 لتكليف صف بقصص فتظهر لطلبته أولًا.') + '</p>' +
    (custom.length ? '<section class="sec"><div class="sec-hd"><h2>✍️ ' + T('Your stories', 'قصصك') + '</h2></div><div class="grid">' + custom.map(function (b, i) { return tBook(b, i, true); }).join('') + '</div></section>' : '') +
    [1, 2, 3, 4].map(function (g) { return '<section class="sec"><div class="sec-hd"><h2>' + T(GN[g], ARG[g]) + '</h2></div><div class="grid">' + BUILTIN.filter(function (b) { return b.g === g; }).map(function (b, i) { return tBook(b, i); }).join('') + '</div></section>'; }).join('');
}
function tBook(b, i, mine) {
  var a = cfg().assign, on = Object.keys(a).filter(function (k) { return (a[k] || []).indexOf(b.id) >= 0; });
  var readers = students().filter(function (u) { return statsOf(u.uid).read[b.id]; }).length;
  return '<div class="tbook">' + bookCard(b, null, i) + '<div class="tb-tools"><button class="btn sm" data-t="assign" data-b="' + esc(b.id) + '">📌 ' + (on.length ? on.map(function (k) { return k[0] === 'g' ? T('Grade ', 'الصف ') + k.slice(1) : k; }).join(', ') : T('Assign', 'تكليف')) + '</button><span class="muted">👀 ' + readers + '</span>' + (mine ? '<button class="btn sm" data-t="editBook" data-b="' + esc(b.id) + '">✏️</button><button class="btn sm danger" data-t="delBook" data-b="' + esc(b.id) + '">🗑️</button>' : '') + '</div></div>';
}
TACT.assign = function (b) {
  var id = b.dataset.b, a = cfg().assign, bk = bookOf(id), opts = clsList().concat(['g1', 'g2', 'g3', 'g4']);
  modal('<h3>📌 ' + T('Assign “', 'تكليف «') + esc(bk.t) + T('”', '»') + '</h3><form class="form" id="aF"><div class="checks span2">' + opts.map(function (k) { return '<label class="check"><input type="checkbox" value="' + esc(k) + '"' + ((a[k] || []).indexOf(id) >= 0 ? ' checked' : '') + '> ' + (k[0] === 'g' && /^g\d$/.test(k) ? T('All of ' + GN[+k[1]], 'كل ' + ARG[+k[1]]) : T('Class ', 'شعبة ') + esc(k)) + '</label>'; }).join('') + '</div><div class="btns span2"><button class="btn primary">' + T('Save', 'حفظ') + '</button><button type="button" class="btn ghost" data-close>' + T('Cancel', 'إلغاء') + '</button></div></form>');
  $('#aF').onsubmit = function (e) {
    e.preventDefault(); var c = clone(cfg()); c.assign = c.assign || {};
    $$('#aF input').forEach(function (x) { var L = c.assign[x.value] || []; L = L.filter(function (y) { return y !== id; }); if (x.checked) L.push(id); c.assign[x.value] = L; });
    D.cfg(c); closeModal(); toast('📌 ' + T('Saved', 'حُفظ'));
  };
};
TACT.delBook = function (b) { var bk = bookOf(b.dataset.b); confirmDlg(T('Delete “', 'حذف «') + esc(bk.t) + T('”?', '»؟'), T('Students will no longer see this story.', 'لن تظهر القصة للطلبة بعد الآن.'), T('Delete', 'حذف'), function () { D.bookDel(bk.id); }, true); };
TACT.newBook = function () { bookEditor(null); };
TACT.editBook = function (b) { bookEditor(bookOf(b.dataset.b)); };
var SCENES = ['sky', 'garden', 'farm', 'sea', 'desert', 'mountain', 'night', 'rain', 'home', 'kitchen', 'school', 'market', 'mosque'];
function bookEditor(bk) {
  bk = bk ? clone(bk) : {t: '', ar: '', g: 1, l: 1, e: '📘', p: [['garden', '🌳', '', ''], ['garden', '🌸', '', '']], v: [['', ''], ['', ''], ['', ''], ['', '']], q: [['', ['', '', '']], ['', ['', '', '']], ['', ['', '', '']], ['', ['', '', '']]], h: ['', '']};
  function pageRow(p, i) { return '<div class="pg" data-i="' + i + '"><div class="pg-n">' + (i + 1) + '</div><div class="pg-pic">' + (p[3] ? '<img src="' + esc(p[3]) + '">' : (window.LR_SCN[p[0]] || LR_SCN.sky)() + Reader.figs(p[1])) + '</div><div class="pg-f"><textarea class="pT" rows="2" placeholder="' + T('Page text…', 'نص الصفحة…') + '">' + esc(p[2]) + '</textarea><div class="row"><select class="pS">' + SCENES.map(function (s) { return '<option' + (s === p[0] ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select><input class="pE" value="' + esc(p[1]) + '" placeholder="🐸 ☀️" title="' + T('Emoji characters', 'رموز الشخصيات') + '"><label class="btn sm">🖼️ ' + T('Picture', 'صورة') + '<input type="file" accept="image/*" class="pI" hidden></label>' + (p[3] ? '<button type="button" class="btn sm" data-x="img">✕ 🖼️</button>' : '') + '<button type="button" class="btn sm danger" data-x="del">✕</button></div><input class="pC" value="' + esc(p[4] || '') + '" placeholder="' + T('Picture description (optional)', 'وصف الصورة (اختياري)') + '"></div></div>'; }
  function draw() {
    modal('<h3>✍️ ' + (bk.id ? T('Edit story', 'تعديل القصة') : T('New story', 'قصة جديدة')) + '</h3><p class="muted">' + T('Your story appears in the library exactly like the others, with the same games and quiz.', 'تظهر قصتك في المكتبة بنفس شكل القصص الأخرى وألعابها وأسئلتها.') + '</p><form class="form book-ed" id="bF">' +
      '<label>' + T('Title', 'العنوان') + '<input name="t" required value="' + esc(bk.t) + '"></label><label>' + T('Arabic title', 'العنوان بالعربية') + '<input name="ar" dir="rtl" value="' + esc(bk.ar || '') + '"></label>' +
      '<label>' + T('Grade', 'الصف') + '<select name="g">' + [1, 2, 3, 4].map(function (g) { return '<option value="' + g + '"' + (bk.g === g ? ' selected' : '') + '>' + T(GN[g], ARG[g]) + '</option>'; }).join('') + '</select></label><label>' + T('Level', 'المستوى') + '<select name="l">' + [1, 2, 3].map(function (l) { return '<option value="' + l + '"' + (bk.l === l ? ' selected' : '') + '>' + LV[l].e + ' ' + LV[l].n + '</option>'; }).join('') + '</select></label>' +
      '<label>' + T('Cover emoji', 'رمز الغلاف') + '<input name="e" value="' + esc(bk.e || '📘') + '"></label><label>' + T('Cover picture (optional)', 'صورة الغلاف (اختيارية)') + '<input type="file" accept="image/*" id="bImg"></label>' +
      '<h4 class="span2">' + T('Pages', 'الصفحات') + '</h4><div class="pages span2">' + bk.p.map(pageRow).join('') + '</div><button type="button" class="btn span2" id="addPg">➕ ' + T('Add a page', 'إضافة صفحة') + '</button>' +
      '<h4 class="span2">' + T('Words to know (word + emoji)', 'كلمات مهمة (كلمة + رمز)') + '</h4><div class="vocab span2">' + bk.v.map(function (v, i) { return '<input class="vW" value="' + esc(v[0]) + '" placeholder="word"><input class="vE" value="' + esc(v[1]) + '" placeholder="🍎">'; }).join('') + '</div>' +
      '<h4 class="span2">' + T('Quiz (first answer is the right one)', 'الأسئلة (الإجابة الأولى هي الصحيحة)') + '</h4><div class="qz span2">' + bk.q.map(function (q, i) { return '<div class="qe"><input class="qQ" value="' + esc(q[0]) + '" placeholder="Question ' + (i + 1) + '"><input class="qA ok" value="' + esc(q[1][0]) + '" placeholder="✓ right answer"><input class="qA" value="' + esc(q[1][1]) + '" placeholder="✗"><input class="qA" value="' + esc(q[1][2]) + '" placeholder="✗"></div>'; }).join('') + '</div>' +
      '<h4 class="span2">💡 ' + T('Think deeper', 'فكّر بعمق') + '</h4><label class="span2"><input name="h0" value="' + esc(bk.h[0]) + '" placeholder="Question"></label><label class="span2"><input name="h1" value="' + esc(bk.h[1]) + '" placeholder="Example answer"></label>' +
      '<div class="btns span2"><button class="btn primary">' + T('Save story', 'حفظ القصة') + '</button><button type="button" class="btn" id="bPrev">👀 ' + T('Preview', 'معاينة') + '</button><button type="button" class="btn ghost" data-close>' + T('Cancel', 'إلغاء') + '</button></div></form>', 'xwide');
    var f = $('#bF');
    f.onsubmit = function (e) { e.preventDefault(); collect(); if (!bk.p.filter(function (p) { return p[2].trim(); }).length) return toast(T('Write at least one page', 'اكتبي صفحة واحدة على الأقل'), true); D.book(clean()).then(function (id) { closeModal(); toast('✓ ' + T('Story saved', 'حُفظت القصة')); Art.confetti(80); }); };
    $('#addPg').onclick = function () { collect(); bk.p.push(['garden', '', '', '']); draw(); var pg = $$('.pg'); pg[pg.length - 1].scrollIntoView({block: 'center'}); };
    $('#bPrev').onclick = function () { collect(); var x = clean(); x.id = '__preview'; ST.books.__preview = x; closeModal(); Reader.openBook('__preview'); var iv = setInterval(function () { if (!Reader.open) { clearInterval(iv); delete ST.books.__preview; draw(); } }, 400); };
    $('#bImg').onchange = function () { var fl = this.files[0]; if (fl) shrink(fl, 700).then(function (d) { bk.img = d; toast('🖼️ ✓'); }); };
    $$('.pg').forEach(function (row) {
      var i = +row.dataset.i;
      row.querySelector('.pI').onchange = function () { var fl = this.files[0]; if (fl) shrink(fl, 900).then(function (d) { collect(); bk.p[i][3] = d; draw(); }); };
      row.querySelector('.pS').onchange = row.querySelector('.pE').onchange = function () { collect(); draw(); };
      $$('[data-x]', row).forEach(function (x) { x.onclick = function () { collect(); if (x.dataset.x === 'img') bk.p[i][3] = ''; else bk.p.splice(i, 1); draw(); }; });
    });
  }
  function collect() {
    var f = $('#bF'); if (!f) return; bk.t = f.t.value.trim(); bk.ar = f.ar.value.trim(); bk.g = +f.g.value; bk.l = +f.l.value; bk.e = f.e.value.trim() || '📘';
    $$('.pg').forEach(function (row, i) { bk.p[i][2] = row.querySelector('.pT').value.trim(); bk.p[i][0] = row.querySelector('.pS').value; bk.p[i][1] = row.querySelector('.pE').value.trim(); bk.p[i][4] = row.querySelector('.pC').value.trim(); });
    var vw = $$('.vW'), ve = $$('.vE'); bk.v = vw.map(function (w, i) { return [w.value.trim(), ve[i].value.trim()]; });
    bk.q = $$('.qe').map(function (q) { var a = $$('.qA', q).map(function (x) { return x.value.trim(); }); return [q.querySelector('.qQ').value.trim(), a]; });
    bk.h = [f.h0.value.trim(), f.h1.value.trim()];
  }
  function clean() {
    var x = clone(bk); x.p = x.p.filter(function (p) { return p[2]; }); x.v = x.v.filter(function (v) { return v[0] && v[1]; });
    x.q = x.q.filter(function (q) { return q[0] && q[1][0] && q[1][1]; }).map(function (q) { return [q[0], q[1].filter(Boolean)]; });
    if (!x.h[0]) delete x.h; return x;
  }
  draw();
}
function shrink(file, max) {
  return new Promise(function (res) {
    var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.72)); }; im.src = r.result; }; r.readAsDataURL(file);
  });
}

/* ---------- التقارير ---------- */
function tReports() {
  var S = students().filter(function (u) { return !TV.cls || u.cls === TV.cls; }), st = {}; S.forEach(function (u) { st[u.uid] = statsOf(u.uid); });
  var lvD = {1: 0, 2: 0, 3: 0}; S.forEach(function (u) { lvD[levelOf(u, st[u.uid])]++; });
  var bc = {}; S.forEach(function (u) { Object.keys(st[u.uid].read).forEach(function (b) { bc[b] = (bc[b] || 0) + 1; }); });
  var topB = Object.keys(bc).sort(function (a, b) { return bc[b] - bc[a]; }).slice(0, 6);
  var tot = function (f) { return S.reduce(function (s, u) { return s + f(st[u.uid]); }, 0); };
  var qp = S.map(function (u) { return st[u.uid].qPct; }).filter(function (x) { return x != null; });
  var c = cfg();
  return '<div class="page-hd"><h2>📊 ' + T('Reports', 'التقارير') + '</h2><div class="row">' + clsSel('fCls', TV.cls, true) + '<button class="btn" data-t="csv">⬇️ ' + T('Excel (CSV)', 'إكسل (CSV)') + '</button><button class="btn primary" data-t="printRep">🖨️ ' + T('Print', 'طباعة') + '</button></div></div>' +
    '<div class="print-area rep"><div class="rep-hd">' + Art.logo(44) + '<div><h2>' + T('Class reading report', 'تقرير القراءة للصف') + ' · ' + esc(TV.cls || T('All classes', 'كل الصفوف')) + '</h2><p class="muted">' + esc(T(c.teacher, c.teacherAr)) + ' · ' + esc(T(c.school, c.schoolAr)) + ' · ' + fmtDate(Date.now()) + '</p></div></div>' +
    '<section class="kpis">' + kpi('👧', S.length, T('students', 'طالبًا')) + kpi('📖', tot(function (s) { return s.books; }), T('books read', 'كتب مقروءة')) + kpi('⏱️', mins(tot(function (s) { return s.secs; })), T('minutes', 'دقيقة')) + kpi('⭐', qp.length ? Math.round(qp.reduce(function (a, b) { return a + b; }, 0) / qp.length) + '%' : '–', T('quiz average', 'متوسط الأسئلة')) + kpi('🎙️', tot(function (s) { return s.recs.length; }), T('recordings', 'تسجيلات')) + kpi('📅', S.filter(function (u) { return Date.now() - st[u.uid].last < 7 * 864e5; }).length + '/' + S.length, T('active this week', 'نشطون هذا الأسبوع')) + '</section>' +
    '<section class="grid2"><div class="card"><div class="card-hd"><h3>' + T('Reading levels', 'مستويات القراءة') + '</h3></div><div class="lvbars">' + [1, 2, 3].map(function (l) { var p = S.length ? lvD[l] / S.length * 100 : 0; return '<div class="lvb"><span>' + LV[l].e + ' ' + T(LV[l].n, LV[l].a) + '</span><div><i style="width:' + p + '%;background:var(' + LV[l].c + ')"></i></div><b>' + lvD[l] + '</b></div>'; }).join('') + '</div></div>' +
    '<div class="card"><div class="card-hd"><h3>' + T('Most read stories', 'القصص الأكثر قراءة') + '</h3></div><ol class="topb">' + (topB.length ? topB.map(function (b) { var bk = bookOf(b) || {t: b}; return '<li><span>' + esc(bk.t) + '</span><b>' + bc[b] + '</b></li>'; }).join('') : '<li class="muted">–</li>') + '</ol></div></section>' +
    '<div class="table-wrap"><table class="tbl rep-t"><thead><tr><th>#</th><th>' + T('Student', 'الطالب') + '</th><th>' + T('Class', 'الصف') + '</th><th>' + T('Last login', 'آخر دخول') + '</th><th>' + T('Days', 'أيام') + '</th><th>' + T('Books', 'كتب') + '</th><th>' + T('Minutes', 'دقائق') + '</th><th>' + T('Quiz', 'الأسئلة') + '</th><th>' + T('Games', 'ألعاب') + '</th><th>' + T('Rec.', 'تسجيلات') + '</th><th>' + T('Voice ★', 'تقييم الصوت') + '</th><th>' + T('Level', 'المستوى') + '</th></tr></thead><tbody>' +
    S.map(function (u, i) { var s = st[u.uid], lv = LV[levelOf(u, s)]; return '<tr data-href="#/s/' + u.uid + '"><td>' + (i + 1) + '</td><td><b>' + esc(nm(u)) + '</b></td><td>' + esc(u.cls) + '</td><td>' + fmtAgo(s.last) + '</td><td>' + s.days + '</td><td>' + s.books + '</td><td>' + mins(s.secs) + '</td><td>' + (s.qPct == null ? '–' : s.qPct + '%') + '</td><td>' + s.games + '</td><td>' + s.recs.length + '</td><td>' + (s.recAvg || '–') + '</td><td>' + lv.e + ' ' + T(lv.n, lv.a) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
}
TACT.csv = function () {
  var S = students().filter(function (u) { return !TV.cls || u.cls === TV.cls; });
  var rows = [['Student', 'Arabic name', 'Username', 'Class', 'Grade', 'Last login', 'Active days', 'Sessions', 'Books read', 'Minutes reading', 'Quiz %', 'Games won', 'Ideas', 'Recordings', 'Voice stars avg', 'Level']];
  S.forEach(function (u) { var s = statsOf(u.uid); rows.push([u.name, u.nameAr || '', u.u, u.cls, u.g, s.last ? new Date(s.last).toISOString().slice(0, 16).replace('T', ' ') : '', s.days, s.sessions, s.books, mins(s.secs), s.qPct == null ? '' : s.qPct, s.games, s.thinks, s.recs.length, s.recAvg || '', LV[levelOf(u, s)].n]); });
  var csv = '\ufeff' + rows.map(function (r) { return r.map(function (x) { x = String(x == null ? '' : x); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join(','); }).join('\n');
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], {type: 'text/csv;charset=utf-8'})); a.download = 'little-readers-report-' + (TV.cls || 'all').replace(/\W/g, '-') + '-' + dayKey() + '.csv'; a.click();
};

/* ---------- الإعدادات ---------- */
function tSettings() {
  var c = cfg();
  return '<div class="page-hd"><h2>⚙️ ' + T('Settings', 'الإعدادات') + '</h2></div><form class="form card pad" id="cfgF">' +
    '<label>' + T('Teacher name (English)', 'اسم المعلمة بالإنجليزية') + '<input name="teacher" value="' + esc(c.teacher) + '"></label><label>' + T('Teacher name (Arabic)', 'اسم المعلمة بالعربية') + '<input name="teacherAr" dir="rtl" value="' + esc(c.teacherAr) + '"></label>' +
    '<label>' + T('School (English)', 'المدرسة بالإنجليزية') + '<input name="school" value="' + esc(c.school) + '"></label><label>' + T('School (Arabic)', 'المدرسة بالعربية') + '<input name="schoolAr" dir="rtl" value="' + esc(c.schoolAr) + '"></label>' +
    '<label>' + T('Goal (English)', 'الهدف بالإنجليزية') + '<input name="goal" value="' + esc(c.goal) + '"></label><label>' + T('Goal (Arabic)', 'الهدف بالعربية') + '<input name="goalAr" dir="rtl" value="' + esc(c.goalAr) + '"></label>' +
    '<label>' + T('Classes (comma separated)', 'الشعب (مفصولة بفواصل)') + '<input name="classes" value="' + esc(c.classes.join(', ')) + '"></label><label>' + T('Weekly goal (books)', 'هدف الأسبوع (كتب)') + '<input name="weeklyGoal" type="number" min="1" max="14" value="' + c.weeklyGoal + '"></label>' +
    '<label class="span2">📣 ' + T('Message to students and parents (English)', 'رسالة للطلبة وأولياء الأمور (إنجليزي)') + '<textarea name="notice" rows="2">' + esc(c.notice) + '</textarea></label><label class="span2">📣 ' + T('Message (Arabic)', 'الرسالة (عربي)') + '<textarea name="noticeAr" dir="rtl" rows="2">' + esc(c.noticeAr) + '</textarea></label>' +
    '<div class="btns span2"><button class="btn primary">' + T('Save settings', 'حفظ الإعدادات') + '</button></div></form>' +
    '<div class="card pad"><h3>🔒 ' + T('Your password', 'كلمة مرورك') + '</h3><form class="form" id="pwF"><label>' + T('New password (8+ characters)', 'كلمة المرور الجديدة (8 أحرف فأكثر)') + '<input name="p" type="password" minlength="8" required autocomplete="new-password"></label><div class="btns"><button class="btn">' + T('Change password', 'تغيير كلمة المرور') + '</button></div></form></div>' +
    '<div class="card pad"><h3>📲 ' + T('Install on phones and iPads', 'التثبيت على الجوال والآيباد') + '</h3><p class="muted">' + T('iPhone/iPad (Safari): Share ⬆️ then “Add to Home Screen”. Android (Chrome): menu ⋮ then “Install app”. Computers: the install icon in the address bar.', 'آيفون/آيباد (Safari): زر المشاركة ⬆️ ثم «إضافة إلى الشاشة الرئيسية». أندرويد (Chrome): القائمة ⋮ ثم «تثبيت التطبيق». الكمبيوتر: أيقونة التثبيت في شريط العنوان.') + '</p><button class="btn" id="instB" hidden>📲 ' + T('Install now', 'ثبّت الآن') + '</button></div>';
}
document.addEventListener('submit', function (e) {
  if (e.target.id === 'cfgF') { e.preventDefault(); var f = e.target, c = clone(cfg()); ['teacher', 'teacherAr', 'school', 'schoolAr', 'goal', 'goalAr', 'notice', 'noticeAr'].forEach(function (k) { c[k] = f[k].value.trim(); }); c.classes = f.classes.value.split(/[,،]/).map(function (s) { return s.trim(); }).filter(Boolean); c.weeklyGoal = Math.max(1, +f.weeklyGoal.value || 3); D.cfg(c); toast('✓ ' + T('Settings saved', 'حُفظت الإعدادات')); }
  if (e.target.id === 'pwF') { e.preventDefault(); if (ST.demo) return toast('Demo'); auth.currentUser.updatePassword(e.target.p.value).then(function () { toast('🔒 ' + T('Password changed', 'تغيّرت كلمة المرور')); e.target.reset(); }).catch(function (er) { toast(er.code === 'auth/requires-recent-login' ? T('Sign out and in again, then retry.', 'اخرجي وادخلي مرة أخرى ثم أعيدي المحاولة.') : esc(er.message), true); }); }
});
