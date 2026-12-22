/* واجهة ولي الأمر: متابعة الابن (الدخول، الكتب، الأسئلة، التسجيلات، ملاحظات المعلمة) */
'use strict';
var ParentUI = {
  render: function () {
    var me = ST.me, kids = (me.kids || []).map(function (k) { return ST.users[k]; }).filter(Boolean), r = route(), c = cfg();
    var cur = kids.filter(function (k) { return k.uid === r.b; })[0] || kids[0];
    var nav = kids.length > 1 ? '<nav class="tabs">' + kids.map(function (k) { return '<a href="#/k/' + k.uid + '" class="' + (cur && k.uid === cur.uid ? 'on' : '') + '"><span class="emo">' + avatarOf(k) + '</span><span>' + esc(nm(k)) + '</span></a>'; }).join('') + '</nav>' : '';
    if (!cur) return topbar(nav) + '<main class="wrap parent"><div class="empty-big"><span class="emo">⏳</span><p class="muted">' + T('Loading your child’s reading…', 'جارٍ تحميل قراءة ابنك…') + '</p></div></main>' + footer();
    var s = statsOf(cur.uid), name = nm(cur), month = s.acts.filter(function (a) { return a.type === 'read' && Date.now() - tsOf(a.at) < 30 * 864e5; }).length;
    var lines = [
      T(name + ' read ' + plural(month, 'book', 'books') + ' in the last 30 days.', name + ' قرأ ' + month + ' ' + (month === 1 ? 'كتابًا' : 'كتب') + ' في آخر 30 يومًا.'),
      s.qPct != null ? T('Reading quiz average: ' + s.qPct + '%.', 'متوسط أسئلة الفهم: ' + s.qPct + '%.') : '',
      s.last ? T('Last time on the platform: ' + fmtAgo(s.last) + '.', 'آخر دخول للمنصة: ' + fmtAgo(s.last) + '.') : T('Has not signed in yet.', 'لم يدخل المنصة بعد.'),
      s.streak >= 2 ? T('🔥 ' + s.streak + ' days in a row!', '🔥 ' + s.streak + ' أيام متتالية!') : ''
    ].filter(Boolean);
    var fbs = s.recs.filter(function (x) { return x.fb; }).slice(0, 3);
    return topbar(nav) + '<main class="wrap parent">' +
      '<section class="hero phero"><div class="hero-art">' + Reader.sceneOf('home') + '</div><div class="hero-in"><span class="emo av-big">' + avatarOf(cur) + '</span><div class="hero-tx"><p class="kicker">' + T('Following', 'متابعة') + '</p><h1>' + esc(name) + '</h1><ul class="psum">' + lines.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul></div></div></section>' +
      (c.notice ? '<div class="notice"><span class="emo">📣</span><div><b>' + T('Message from the teacher', 'رسالة من المعلمة') + '</b><p>' + esc(ST.lang === 'ar' && c.noticeAr ? c.noticeAr : c.notice) + '</p></div></div>' : '') +
      (fbs.length ? '<section class="card"><div class="card-hd"><h3>👩‍🏫 ' + T('Teacher’s feedback on the recordings', 'ملاحظات المعلمة على التسجيلات') + '</h3></div><div class="fbl">' + fbs.map(function (r) { var b = bookOf(r.book) || {t: ''}; return '<div class="fbc"><span class="emo fbav">⭐</span><div><b>' + esc(b.t) + '</b> <span class="stars">' + '★'.repeat(r.fb.st || 0) + '<i>' + '★'.repeat(5 - (r.fb.st || 0)) + '</i></span><p>' + esc(r.fb.c || '') + '</p><small>' + fmtAgo(tsOf(r.fb.at)) + '</small></div></div>'; }).join('') + '</div></section>' : '') +
      studentReport(cur, 'parent') +
      '<section class="card pad tips"><h3>💡 ' + T('How you can help at home', 'كيف تساعد ابنك في البيت') + '</h3><ul><li>' + T('Ten minutes of reading every day is better than one long session a week.', 'عشر دقائق قراءة يوميًا أفضل من جلسة طويلة مرة في الأسبوع.') + '</li><li>' + T('Let your child press “Read to me” first, then read the page alone.', 'دع ابنك يضغط «Read to me» أولًا، ثم يقرأ الصفحة وحده.') + '</li><li>' + T('Listen to the recordings together and celebrate the teacher’s stars.', 'استمعا معًا إلى التسجيلات واحتفلا بنجوم المعلمة.') + '</li></ul></section>' +
      '</main>' + footer();
  },
  click: function (e) {
    var t = e.target.closest('[data-t]'); if (!t) return false;
    if (t.dataset.t === 'play' || t.dataset.t === 'printRep') { TACT[t.dataset.t](t); return true; }
    return false;
  }
};
