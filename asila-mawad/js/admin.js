/* =====================================================================
   سجل العمليات، المستخدمون والصلاحيات، الإعدادات والنسخ الاحتياطي، تغيير كلمة المرور، العرض التجريبي
   ===================================================================== */
'use strict';
var ACTN = {add:'إضافة', edit:'تعديل', del:'حذف', import:'استيراد', restore:'استعادة', cfg:'إعدادات', login:'دخول', logout:'خروج', export:'تصدير', print:'طباعة', 'user-add':'مستخدم جديد', 'user-edit':'تعديل مستخدم', 'user-del':'حذف مستخدم', pw:'كلمة المرور'};
var ACTC = {add:'ok', edit:'near', del:'low', import:'ok', restore:'ok', 'user-del':'low', 'user-add':'ok'};

/* ---------- سجل العمليات ---------- */
PAGES.log = function () {
  if (!ST.logLoaded) { loadLog(); }
  var F = ST.f.log = ST.f.log || {a: '', u: '', q: '', from: '', to: ''};
  var L = ST.log.filter(function (x) {
    if (F.a && x.act !== F.a) return false; if (F.u && x.u !== F.u) return false;
    if (F.from && x.ts < new Date(F.from).getTime()) return false; if (F.to && x.ts > new Date(F.to).getTime() + 864e5) return false;
    if (F.q && ((x.sum || '') + ' ' + (x.name || '')).indexOf(F.q) < 0) return false; return true;
  });
  var us = {}; ST.log.forEach(function (x) { if (x.u) us[x.u] = x.name || x.u; });
  var h = banner('سجل العمليات والتعديلات', 'كل إضافة وتعديل وحذف ودخول وتصدير، باسم المستخدم ووقته وما تغيّر بالضبط. السجل للقراءة فقط ولا يمكن تعديله أو حذفه.', 'سجل العمليات');
  h += '<div class="inner-page"><div class="wrap"><div class="toolbar"><label class="searchbar">' + I('search') + '<input id="lq" placeholder="ابحث في التفاصيل" value="' + esc(F.q) + '"></label>' +
    '<select data-lf="a"><option value="">كل العمليات</option>' + Object.keys(ACTN).map(function (k) { return '<option value="' + k + '"' + (F.a === k ? ' selected' : '') + '>' + ACTN[k] + '</option>'; }).join('') + '</select>' +
    '<select data-lf="u"><option value="">كل المستخدمين</option>' + Object.keys(us).map(function (k) { return '<option value="' + esc(k) + '"' + (F.u === k ? ' selected' : '') + '>' + esc(us[k]) + '</option>'; }).join('') + '</select>' +
    '<label class="fsel"><small>من</small><input type="date" data-lf="from" value="' + esc(F.from) + '"></label><label class="fsel"><small>إلى</small><input type="date" data-lf="to" value="' + esc(F.to) + '"></label>' +
    '<button class="btn-line" data-act="log-reload">' + I('log') + 'تحديث</button>' + (can('report') ? '<button class="btn-line" data-act="xls-log">' + I('xls') + 'Excel</button>' : '') + '</div>';
  if (!ST.logLoaded) return h + '<div class="empty box"><span class="spin"></span><p>جارٍ تحميل السجل…</p></div></div></div>';
  h += '<p class="count">' + fx(L.length, 0) + ' عملية' + (ST.log.length >= 2000 ? ' (آخر 2000 عملية)' : '') + '</p>';
  h += '<div class="tbl-wrap box p0"><table class="tbl log"><thead><tr><th>الوقت</th><th>المستخدم</th><th>العملية</th><th>التفاصيل</th></tr></thead><tbody>' +
    L.slice(0, 500).map(function (x) {
      return '<tr><td class="nw">' + dt(x.ts) + '</td><td><b>' + esc(x.name || x.u) + '</b><small class="u">' + esc(x.u || '') + '</small></td><td><span class="chip st-' + (ACTC[x.act] || 'none') + '">' + (ACTN[x.act] || esc(x.act)) + '</span></td><td>' + esc(x.sum || '') +
        (x.ch && x.ch.length ? '<ul class="ch">' + x.ch.map(function (c) { return '<li><b>' + esc(c.f) + ':</b> <s>' + esc(c.o || '—') + '</s> ← ' + esc(c.n || '—') + '</li>'; }).join('') + '</ul>' : '') +
        (x.before && isAdmin() ? '<button class="link sm" data-act="undel" data-lid="' + esc(x.id) + '">' + I('upload') + 'استعادة السجل المحذوف</button>' : '') + '</td></tr>';
    }).join('') + '</tbody></table></div>' + (L.length > 500 ? '<p class="cap">يُعرض أحدث 500 عملية؛ صدّر Excel للاطلاع على الكل.</p>' : '');
  return h + '</div></div>';
};
document.addEventListener('change', function (e) { if (e.target.hasAttribute('data-lf')) { ST.f.log[e.target.getAttribute('data-lf')] = e.target.value; render(); } });
document.addEventListener('input', function (e) { if (e.target.id === 'lq') { ST.f.log.q = e.target.value; clearTimeout(window._lq); window._lq = setTimeout(function () { var p = e.target.selectionStart; render(); var q = $('#lq'); if (q) { q.focus(); q.setSelectionRange(p, p); } }, 350); } });
ACTS['log-reload'] = function () { ST.logLoaded = false; render(); };
ACTS['xls-log'] = function () {
  var wb = wbNew(); sheet(wb, 'سجل العمليات', [['الوقت', 'المستخدم', 'اسم المستخدم', 'العملية', 'التفاصيل', 'التغييرات']].concat(ST.log.map(function (x) { return [dt(x.ts), x.name || '', x.u || '', ACTN[x.act] || x.act, x.sum || '', (x.ch || []).map(function (c) { return c.f + ': ' + (c.o || '—') + ' ← ' + (c.n || '—'); }).join(' | ')]; })), [22, 18, 14, 12, 50, 60]);
  XLSX.writeFile(wb, 'asila-log-' + ymd() + '.xlsx'); D.log('export', {sum: 'تصدير سجل العمليات إلى Excel'});
};
ACTS['undel'] = function (b) {
  var x = ST.log.filter(function (l) { return l.id === b.getAttribute('data-lid'); })[0]; if (!x || !x.before) return;
  if (ST.recs[x.before.id]) return toast('هذا السجل موجود حاليًا');
  confirmDlg('استعادة السجل', 'يُعاد السجل «' + esc(x.sum) + '» إلى قاعدة البيانات كما كان قبل حذفه.', 'استعادة', function () { var r = clone(x.before); r.uAt = Date.now(); r.uBy = ST.me.name; D.many([r], 'restore', 'استعادة سجل محذوف: ' + x.sum).then(function () { ST.logLoaded = false; render(); }, function () {}); toast('استُعيد السجل'); });
};

/* ---------- المستخدمون ---------- */
PAGES.users = function () {
  var h = banner('المستخدمون والصلاحيات', 'يُنشئ مدير النظام حسابات الدخول، ويحدد لكل حساب صلاحيات الاطلاع والإضافة والتعديل والحذف والتقارير وسجل العمليات. قاعدة البيانات نفسها تمنع أي عملية خارج الصلاحية.', 'المستخدمون');
  h += '<div class="inner-page"><div class="wrap"><div class="toolbar"><button class="btn-gold" data-act="user-add">' + I('plus') + 'إضافة مستخدم</button><span class="count">' + ST.users.length + ' حساب</span></div>';
  var list = ST.users.slice().sort(function (a, b) { return (a.role === 'admin' ? -1 : 0) - (b.role === 'admin' ? -1 : 0) || (a.cAt || 0) - (b.cAt || 0); });
  h += '<div class="ucards">' + list.map(function (u) {
    var adm = u.role === 'admin';
    return '<div class="ucard box' + (u.active === false ? ' off' : '') + '" data-uid="' + esc(u.uid) + '"><div class="uc-h"><span class="av">' + esc((u.name || u.u || '?').trim().charAt(0)) + '</span><div><b>' + esc(u.name) + '</b><small dir="ltr">' + esc(u.u) + '</small></div><span class="chip ' + (adm ? 'st-ok' : u.active === false ? 'st-low' : 'st-near') + '">' + (adm ? 'مدير النظام' : u.active === false ? 'موقوف' : roleName(u)) + '</span></div>' +
      '<div class="perms">' + PERMS.map(function (p) { var on = adm || (u.perms && u.perms[p.k]); return '<span class="' + (on ? 'on' : '') + '">' + I(on ? 'check' : 'close') + p.n + '</span>'; }).join('') + '</div>' +
      '<div class="uc-f"><small>أُنشئ ' + dt(u.cAt) + '</small>' + (adm ? '' : '<button class="btn-line sm" data-act="user-edit">' + I('edit') + 'الصلاحيات</button><button class="btn-line sm" data-act="user-toggle">' + (u.active === false ? 'تفعيل' : 'إيقاف') + '</button><button class="btn-line sm red" data-act="user-del">' + I('trash') + '</button>') + '</div></div>';
  }).join('') + '</div>';
  h += '<div class="note info">' + I('info') + ' لتغيير كلمة مرور مستخدم نسيها: أوقف حسابه وأنشئ له حسابًا جديدًا باسم مستخدم مختلف. ويستطيع كل مستخدم تغيير كلمة مروره بنفسه من زر اسمه في أعلى الصفحة.</div>';
  return h + '</div></div>';
};
function userOf(b) { var c = b.closest('[data-uid]'); return ST.users.filter(function (u) { return u.uid === c.getAttribute('data-uid'); })[0]; }
function genPw() { var a = 'abcdefghjkmnpqrstuvwxyz', d = '23456789', s = ''; for (var i = 0; i < 5; i++) s += a[Math.floor(Math.random() * a.length)]; s = s.charAt(0).toUpperCase() + s.slice(1); for (i = 0; i < 4; i++) s += d[Math.floor(Math.random() * d.length)]; return s + '#'; }
function permBoxes(p) { return '<fieldset class="pbox"><legend>الصلاحيات</legend>' + PERMS.map(function (x) { return '<label class="cb"><input type="checkbox" name="p_' + x.k + '"' + (p && p[x.k] ? ' checked' : '') + '>' + x.n + '</label>'; }).join('') + '</fieldset>'; }
function roleSel(r) { return '<label>الدور<select name="role">' + Object.keys(ROLES).map(function (k) { return '<option value="' + k + '"' + (k === r ? ' selected' : '') + '>' + ROLES[k].n + '</option>'; }).join('') + '</select></label>'; }
function bindRole(f) { f.role.onchange = function () { var R = ROLES[f.role.value]; if (R.p) PERMS.forEach(function (x) { f['p_' + x.k].checked = !!R.p[x.k]; }); }; PERMS.forEach(function (x) { f['p_' + x.k].onchange = function () { f.role.value = 'custom'; if (x.k !== 'view' && this.checked) f.p_view.checked = true; }; }); }
function readPerms(f) { var p = {}; PERMS.forEach(function (x) { p[x.k] = f['p_' + x.k].checked ? 1 : 0; }); if (p.add || p.edit || p.del) p.view = 1; return p; }
ACTS['user-add'] = function () {
  if (!isAdmin()) return; var pw = genPw();
  modal('<h3>' + I('user') + ' إضافة مستخدم</h3><form class="form" id="uF"><label>الاسم الكامل *<input name="name" required placeholder="مثل: أ. فاطمة البلوشية"></label>' +
    '<label>اسم المستخدم (بالإنجليزية) *<input name="u" required dir="ltr" autocapitalize="none" spellcheck="false" pattern="[a-zA-Z0-9._\\-]{2,30}" placeholder="fatima"></label>' +
    '<label>كلمة المرور *<span class="pw"><input name="pw" required dir="ltr" minlength="6" value="' + pw + '"><button type="button" id="gpw" title="توليد">↻</button></span></label>' + roleSel('entry') + permBoxes(ROLES.entry.p) +
    '<div class="row-btns span2"><button class="btn-gold">' + I('check') + 'إنشاء الحساب</button><button type="button" class="btn-line" data-act="close">إلغاء</button></div></form>');
  var f = $('#uF'); bindRole(f); $('#gpw').onclick = function () { f.pw.value = genPw(); };
  f.onsubmit = function (e) {
    e.preventDefault(); var un = f.u.value.trim().toLowerCase(), name = f.name.value.trim(), pass = f.pw.value, role = f.role.value, perms = readPerms(f);
    if (un === ADMIN_U) return toast('هذا الاسم محجوز لمدير النظام', true);
    if (ST.users.some(function (u) { return u.u === un; })) return toast('اسم المستخدم مستعمل', true);
    var btn = f.querySelector('.btn-gold'); btn.disabled = true; btn.innerHTML = '<span class="spin"></span>جارٍ الإنشاء…';
    createAccount(un, pass).then(function (id) {
      var u = {uid: id, u: un, name: name, role: role, perms: perms, active: true, cAt: Date.now(), cBy: ST.me.name};
      return D.user(u, 'user-add', 'إنشاء المستخدم ' + name + ' (' + un + ') بدور ' + ROLES[role].n).then(function () {
        modal('<h3>' + I('check') + ' أُنشئ الحساب</h3><p>أرسل بيانات الدخول إلى ' + esc(name) + ':</p><div class="cred"><div><small>الرابط</small><b dir="ltr">' + esc(location.origin + location.pathname) + '</b></div><div><small>اسم المستخدم</small><b dir="ltr">' + esc(un) + '</b></div><div><small>كلمة المرور</small><b dir="ltr">' + esc(pass) + '</b></div></div>' +
          '<div class="row-btns"><button class="btn-gold" id="cpy">' + I('report') + 'نسخ البيانات</button><button class="btn-line" data-act="close">تم</button></div>');
        $('#cpy').onclick = function () { navigator.clipboard.writeText('منصة أصيلة لحفظ وتحليل المواد الأساسية\n' + location.origin + location.pathname + '\nاسم المستخدم: ' + un + '\nكلمة المرور: ' + pass).then(function () { toast('نُسخت'); }); };
      });
    }).catch(function (e) { console.warn(e); btn.disabled = false; btn.innerHTML = I('check') + 'إنشاء الحساب'; toast(e && e.code === 'auth/email-already-in-use' ? 'اسم المستخدم مستعمل من قبل، اختر اسمًا آخر' : e && e.code === 'auth/weak-password' ? 'كلمة المرور قصيرة (6 أحرف على الأقل)' : 'تعذّر إنشاء الحساب: ' + (e.message || e), true); });
  };
};
/* إنشاء حساب الدخول دون إخراج مدير النظام: نسخة ثانية من التطبيق */
function createAccount(un, pass) {
  if (ST.demo) return Promise.resolve('demo-' + uid());
  var sec = firebase.apps.filter(function (a) { return a.name === 'sec'; })[0] || firebase.initializeApp(FB, 'sec'), sa = sec.auth();
  if (EMU && !sa._emu) { sa.useEmulator('http://127.0.0.1:9099'); sa._emu = 1; }
  return sa.createUserWithEmailAndPassword(emailOf(un), pass).then(function (c) { var id = c.user.uid; return sa.signOut().then(function () { return id; }); });
}
ACTS['user-edit'] = function (b) {
  var u = userOf(b); if (!u) return;
  modal('<h3>صلاحيات ' + esc(u.name) + '</h3><form class="form" id="uF"><label>الاسم الكامل<input name="name" required value="' + esc(u.name) + '"></label>' + roleSel(u.role || 'custom') + permBoxes(u.perms) +
    '<div class="row-btns span2"><button class="btn-gold">' + I('check') + 'حفظ</button><button type="button" class="btn-line" data-act="close">إلغاء</button></div></form>');
  var f = $('#uF'); bindRole(f);
  f.onsubmit = function (e) { e.preventDefault(); var n = clone(u); n.name = f.name.value.trim(); n.role = f.role.value; n.perms = readPerms(f); n.uAt = Date.now();
    var ch = PERMS.filter(function (p) { return !!(u.perms || {})[p.k] !== !!n.perms[p.k]; }).map(function (p) { return (n.perms[p.k] ? '+' : '−') + p.n; });
    D.user(n, 'user-edit', 'تعديل ' + n.name + ' (' + n.u + '): ' + (ch.join('، ') || 'الاسم/الدور')).then(function () {}, function () {}); closeModal(); toast('حُفظت الصلاحيات'); };
};
ACTS['user-toggle'] = function (b) { var u = userOf(b); if (!u) return; var n = clone(u); n.active = u.active === false; D.user(n, 'user-edit', (n.active ? 'تفعيل' : 'إيقاف') + ' حساب ' + n.name + ' (' + n.u + ')').then(function () {}, function () {}); toast(n.active ? 'فُعّل الحساب' : 'أُوقف الحساب، ولن يستطيع الدخول'); };
ACTS['user-del'] = function (b) { var u = userOf(b); if (!u) return; confirmDlg('حذف المستخدم', 'يُحذف حساب ' + esc(u.name) + ' من المنصة فلا يستطيع الدخول. السجلات التي أضافها تبقى كما هي.', 'حذف', function () { D.userDel(u).then(function () {}, function () {}); toast('حُذف المستخدم'); }, true); };

/* ---------- الإعدادات ---------- */
PAGES.settings = function () {
  var C = cfg();
  var h = banner('إعدادات المنصة', 'بيانات المدرسة والمواد الأساسية ومستهدفاتها والصفوف وأنواع التقويم، والنسخ الاحتياطي.', 'الإعدادات');
  h += '<div class="inner-page"><div class="wrap"><form id="cfgF" class="cfg">';
  h += '<section class="box"><h3 class="h-sec">' + I('home') + 'بيانات المدرسة</h3><div class="form f3">' +
    '<label>اسم المدرسة<input name="school" value="' + esc(C.school) + '"></label><label>العام الدراسي الحالي<input name="year" dir="ltr" pattern="\\d{4}/\\d{4}" value="' + esc(C.year) + '"></label>' +
    '<label>الإعداد<input name="prep" value="' + esc(C.prep) + '"></label><label>مديرة المدرسة<input name="principal" value="' + esc(C.principal) + '"></label>' +
    '<label>عدد الشعب لكل صف<input name="sections" type="number" min="1" max="15" value="' + esc(C.sections) + '"></label><label>الخروج التلقائي بعد خمول (دقيقة، 0 = لا)<input name="idle" type="number" min="0" max="240" value="' + esc(C.idle) + '"></label></div></section>';
  h += '<section class="box"><h3 class="h-sec">' + I('book') + 'المواد الأساسية ومستهدفاتها</h3><div class="subj-ed" id="subjEd">' + C.subjects.map(subjRow).join('') + '</div><button type="button" class="btn-line sm" data-act="subj-add">' + I('plus') + 'إضافة مادة</button></section>';
  h += '<section class="box"><h3 class="h-sec">' + I('users') + 'الصفوف المشمولة</h3><div class="gchk">' + [1,2,3,4,5,6,7,8,9,10,11,12].map(function (g) { return '<label class="cb"><input type="checkbox" name="g_' + g + '"' + (C.grades.indexOf(g) >= 0 ? ' checked' : '') + '>' + gShort(g) + '</label>'; }).join('') + '</div></section>';
  h += '<div class="grid2"><section class="box"><h3 class="h-sec">' + I('report') + 'أنواع التقويم</h3><textarea name="kinds" rows="6">' + esc(C.kinds.join('\n')) + '</textarea><p class="cap">نوع في كل سطر.</p></section>';
  h += '<section class="box"><h3 class="h-sec">' + I('user') + 'أسماء المعلمين (اختياري)</h3><textarea name="teachers" rows="6" placeholder="اسم في كل سطر، يظهر قائمةً عند الإدخال">' + esc((C.teachers || []).join('\n')) + '</textarea></section></div>';
  h += '<div class="row-btns sticky"><button class="btn-gold">' + I('check') + 'حفظ الإعدادات</button></div></form>';
  h += '<section class="box"><h3 class="h-sec">' + I('db') + 'النسخ الاحتياطي</h3><p>البيانات محفوظة دائمًا في قاعدة البيانات. النسخة الاحتياطية ملف إضافي على جهازك للاطمئنان. الاستعادة تضيف السجلات الناقصة فقط ولا تحذف شيئًا.</p><div class="row-btns"><button class="btn-line" data-act="backup">' + I('download') + 'تنزيل نسخة احتياطية</button><label class="btn-line file">' + I('upload') + 'استعادة من نسخة<input type="file" id="rstF" accept=".json" hidden></label><button class="btn-line" data-act="xls-all">' + I('xls') + 'كل البيانات Excel</button></div></section>';
  return h + '</div></div>';
};
function subjRow(s) { return '<div class="se-row" data-id="' + esc(s.id) + '"><input name="sn" value="' + esc(s.n) + '" aria-label="اسم المادة"><label><small>اللون</small><select name="sc">' + PALETTE.map(function (c) { return '<option value="' + c + '"' + (c === s.c ? ' selected' : '') + ' style="background:' + c + '">■ ' + c + '</option>'; }).join('') + '</select></label><span class="sw" style="background:' + s.c + '"></span><label><small>مستهدف المتوسط %</small><input name="sa" type="number" min="0" max="100" value="' + esc(s.tAvg) + '"></label><label><small>مستهدف النجاح %</small><input name="sp" type="number" min="0" max="100" value="' + esc(s.tPass) + '"></label><button type="button" class="ic red" data-act="subj-del" title="حذف المادة">' + I('trash') + '</button></div>'; }
AFTER.settings = function () {
  var f = $('#cfgF'); if (!f) return;
  f.addEventListener('change', function (e) { if (e.target.name === 'sc') e.target.closest('.se-row').querySelector('.sw').style.background = e.target.value; });
  f.onsubmit = function (e) {
    e.preventDefault(); var C = clone(cfg());
    ['school', 'prep', 'principal'].forEach(function (k) { C[k] = f[k].value.trim(); });
    if (!/^\d{4}\/\d{4}$/.test(f.year.value.trim())) return toast('اكتب العام الدراسي هكذا: 2026/2027', true);
    C.year = f.year.value.trim(); C.sections = num(f.sections.value) || 5; C.idle = num(f.idle.value);
    C.subjects = $$('.se-row', f).map(function (r) { return {id: r.getAttribute('data-id'), n: r.querySelector('[name=sn]').value.trim(), c: r.querySelector('[name=sc]').value, tAvg: num(r.querySelector('[name=sa]').value), tPass: num(r.querySelector('[name=sp]').value)}; }).filter(function (s) { return s.n; });
    C.grades = [1,2,3,4,5,6,7,8,9,10,11,12].filter(function (g) { return f['g_' + g].checked; });
    C.kinds = f.kinds.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); C.teachers = f.teachers.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
    if (!C.subjects.length || !C.grades.length || !C.kinds.length) return toast('يلزم مادة وصف ونوع تقويم واحد على الأقل', true);
    D.cfg(C, 'تحديث الإعدادات').then(function () {}, function () {}); ST.cfg = C; toast('حُفظت الإعدادات'); shell(); render();
  };
  var rf = $('#rstF'); if (rf) rf.onchange = function () { var file = this.files[0]; if (!file) return; var rd = new FileReader(); rd.onload = function () { try { var j = JSON.parse(rd.result), add = (j.records || []).filter(function (r) { return r && r.id && r.m && r.sub && !ST.recs[r.id]; });
    confirmDlg('استعادة من نسخة', 'في الملف ' + (j.records || []).length + ' سجل، منها ' + add.length + ' غير موجود حاليًا وسيُضاف. لن يُحذف أو يُغيَّر أي سجل.', 'إضافة ' + add.length + ' سجل', function () { if (add.length) D.many(add, 'restore', 'استعادة ' + add.length + ' سجل من نسخة احتياطية').then(function () {}, function () {}); toast('تمت الاستعادة'); }); } catch (e) { toast('ملف غير صالح', true); } }; rd.readAsText(file); };
};
ACTS['subj-add'] = function () { var d = document.createElement('div'); d.innerHTML = subjRow({id: 's' + uid().slice(-5), n: '', c: PALETTE[$$('.se-row').length % PALETTE.length], tAvg: 70, tPass: 85}); $('#subjEd').appendChild(d.firstChild); $('#subjEd .se-row:last-child input').focus(); };
ACTS['subj-del'] = function (b) { var row = b.closest('.se-row'), id = row.getAttribute('data-id'), n = recList().filter(function (r) { return r.sub === id; }).length; if (n) return toast('لا يمكن حذف مادة لها ' + n + ' سجل. يمكن تغيير اسمها فقط.', true); row.remove(); };
ACTS['backup'] = function () { var j = {app: 'acore', at: new Date().toISOString(), cfg: cfg(), records: recList()}; var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(j)], {type: 'application/json'})); a.download = 'asila-backup-' + ymd() + '.json'; a.click(); D.log('export', {sum: 'تنزيل نسخة احتياطية (' + j.records.length + ' سجل)'}); };
ACTS['xls-all'] = function () { var wb = wbNew(), L = recList().sort(function (a, b) { return a.m.localeCompare(b.m) || a.g - b.g; }); sheet(wb, 'كل السجلات', recRows(L)); XLSX.writeFile(wb, 'asila-all-data-' + ymd() + '.xlsx'); D.log('export', {sum: 'تصدير كل البيانات Excel (' + L.length + ' سجل)'}); };

/* ---------- تغيير كلمة المرور ---------- */
ACTS['pw'] = function () {
  closeAll();
  modal('<h3>' + I('key') + ' تغيير كلمة المرور</h3><form class="form" id="pwF"><label class="span2">كلمة المرور الحالية<input name="o" type="password" required dir="ltr" autocomplete="current-password"></label><label>الجديدة<input name="n" type="password" required minlength="6" dir="ltr" autocomplete="new-password"></label><label>تأكيد الجديدة<input name="n2" type="password" required minlength="6" dir="ltr" autocomplete="new-password"></label><div class="row-btns span2"><button class="btn-gold">' + I('check') + 'حفظ</button><button type="button" class="btn-line" data-act="close">إلغاء</button></div></form>');
  $('#pwF').onsubmit = function (e) { e.preventDefault(); var f = this; if (f.n.value !== f.n2.value) return toast('كلمتا المرور غير متطابقتين', true);
    var u = auth.currentUser, cr = firebase.auth.EmailAuthProvider.credential(u.email, f.o.value);
    u.reauthenticateWithCredential(cr).then(function () { return u.updatePassword(f.n.value); }).then(function () { D.log('pw', {sum: 'تغيير كلمة المرور'}); closeModal(); toast('تغيّرت كلمة المرور'); })
      .catch(function (er) { toast(/wrong-password|invalid/.test(er.code) ? 'كلمة المرور الحالية غير صحيحة' : 'تعذّر التغيير: ' + er.message, true); }); };
};

/* ---------- العرض التجريبي (في الذاكرة فقط) ---------- */
ACTS['demo'] = startDemo;
ACTS['undemo'] = function () { logout(); };
function startDemo() {
  ST.demo = true; ST.cfg = defCfg(); ST.cfg.teachers = ['أ. مريم الحارثية', 'أ. شيخة البلوشية', 'أ. نورة الكلبانية', 'أ. عائشة الهنائية', 'أ. زينب المعمرية', 'أ. خلود السعدية', 'أ. هدى الرواحية', 'أ. سلمى العامرية'];
  ST.me = {uid: 'demo', u: 'admin', name: 'مدير النظام (تجريبي)', role: 'admin', perms: {}, active: true};
  ST.users = [ST.me, {uid: 'd2', u: 'idkhal', name: 'مُدخلة البيانات (تجريبي)', role: 'entry', perms: ROLES.entry.p, active: true, cAt: Date.now()}];
  var C = ST.cfg, y = C.year, ms = yearMonths(y).filter(function (m) { return m <= curMonth(); }); if (!ms.length) ms = yearMonths(y).slice(0, 4);
  var seed = 7; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  ST.recs = {}; var k = 0;
  C.grades.forEach(function (g) { for (var sc = 1; sc <= 3; sc++) C.subjects.forEach(function (s, si) {
    var base = 66 + (s.id === 'ar' ? 8 : s.id === 'sc' ? 5 : s.id === 'en' ? -2 : -4) + (g <= 4 ? 6 : g >= 10 ? -3 : 0) + (rnd() - .5) * 14;
    ms.forEach(function (m, mi) {
      var n = 24 + Math.floor(rnd() * 10), nt = n - Math.floor(rnd() * 3), av = Math.max(35, Math.min(97, base + mi * 1.3 + (rnd() - .5) * 6));
      var w = [Math.max(0, (av - 70) / 2.4), Math.max(.5, 10 - Math.abs(av - 82) / 2.5), Math.max(.5, 10 - Math.abs(av - 70) / 2.5), Math.max(.5, 9 - Math.abs(av - 58) / 2), Math.max(0, (70 - av) / 2.2)], ws = w.reduce(function (a, b) { return a + b; }, 0), d = {}, left = nt;
      LV.forEach(function (l, i) { var v = i === 4 ? left : Math.min(left, Math.round(nt * w[i] / ws)); d[l.k] = v; left -= v; });
      var id = 'demo' + (k++);
      ST.recs[id] = {id: id, m: m, y: y, sem: semOf(m), g: g, sec: String(sc), sub: s.id, t: C.teachers[(g * 3 + si + sc) % C.teachers.length], kind: 'تقويم مستمر', n: n, nt: nt, avg: Math.round(av * 10) / 10, d: d, note: '', act: av < 60 ? 'حصص تقوية أسبوعية وخطة علاجية فردية' : '', cAt: Date.now(), cBy: 'مُدخلة البيانات', uAt: Date.now(), uBy: 'مُدخلة البيانات'};
    });
  }); });
  ST.log = [logEntry('login', {sum: 'دخول إلى العرض التجريبي'})]; ST.logLoaded = true; ST.ready = true;
  shell(); render();
}
