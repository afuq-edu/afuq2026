/* منصة واحة العلم · الدخول والأحداث والتشغيل */
'use strict';
function loginHTML() {
  var tab = S.ltab || 'in';
  return '<div class="login-bg"></div><div class="login"><div class="login-side"><div class="lgs"><div class="emb">' + emblem() + '</div>' + visionHTML() + '</div>' +
    
    '<h1>' + esc(DEF.platform) + '<span>' + esc(DEF.school) + ' · ' + esc(DEF.field) + '</span></h1>' +
    '<p>منظومة مترابطة تحفظ أعمال المجال الثاني وإنجازات المعلمات، وتتابع الأداء، وتقيس الأثر، وتُنتج التقارير تلقائيًا.</p>' +
    '<div class="feats"><div>' + I('map') + 'التخطيط والإشراف والمتابعة</div><div>' + I('chart') + 'التحليل الإحصائي ومقارنة الأعوام</div><div>' + I('users') + 'ملف إنجاز لكل معلمة يتحدث وحده</div><div>' + I('shield') + 'دخول بموافقة المعلم الأول وحماية من الخادم</div></div></div>' +
    '<div class="login-card"><div class="ltabs"><button type="button" class="' + (tab === 'in' ? 'on' : '') + '" data-a="ltab" data-v="in">' + I('key') + 'دخول</button><button type="button" class="' + (tab === 'req' ? 'on' : '') + '" data-a="ltab" data-v="req">' + I('userplus') + 'طلب انضمام</button></div>' +
    (tab === 'in' ?
      '<form id="lf" autocomplete="on"><h2>أهلًا بكِ</h2><p class="school-line">ادخلي برقم هاتفك والرقم السري.</p>' +
      (DEMO ? '<p class="note">' + I('info') + '<span>هذا <b>عرض تجريبي</b> ببيانات افتراضية. اختاري حسابًا للتجربة:</span></p><div class="demo-acc">' + [['admin', 'المعلم الأول'], ['mona', 'معلمة'], ['idara', 'المديرة'], ['zaira', 'زائرة معتمدة']].map(function (a) { return '<button type="button" data-a="demofill" data-u="' + a[0] + '">' + I('user') + a[1] + '<small class="nod" dir="ltr">' + a[0] + ' / ' + DEMO_PW[a[0]] + '</small></button>'; }).join('') + '</div>' : '') +
      '<label>رقم الهاتف<input id="lu" name="username" dir="ltr" inputmode="tel" autocomplete="username" autocapitalize="off" placeholder="9xxxxxxx" required></label><label>الرقم السري<input id="lp" name="password" type="password" dir="ltr" autocomplete="current-password" required></label>' +
      '<button class="btn-gold big" type="submit">' + I('out') + 'دخول</button><p class="err" id="lmsg"></p><p class="note">' + I('info') + '<span>ليس لديكِ حساب؟ اضغطي «طلب انضمام»؛ يصل طلبك للمعلم الأول ويُفعَّل بعد موافقته.</span></p></form>'
    : '<form id="rqf" autocomplete="off"><h2>طلب انضمام</h2><p class="school-line">اكتبي اسمك الكامل ورقم هاتفك واختاري رقمًا سريًا. يصل إشعار للمعلم الأول، ويُفعَّل حسابك بعد الموافقة.</p>' +
      '<label>الاسم الكامل<input name="name" required autocomplete="name"></label>' +
      '<label>رقم الهاتف<input name="phone" dir="ltr" inputmode="tel" required placeholder="9xxxxxxx" autocomplete="tel"></label>' +
      '<input type="hidden" name="role" value="t">' +
      '<label>الرقم السري (٦ أحرف أو أرقام فأكثر)<input name="p1" type="password" dir="ltr" required autocomplete="new-password"></label>' +
      '<label>تأكيد الرقم السري<input name="p2" type="password" dir="ltr" required autocomplete="new-password"></label>' +
      '<button class="btn-gold big" type="submit">' + I('send') + 'إرسال الطلب</button><p class="err" id="rmsg"></p></form>') +
    '</div></div>';
}
/* شاشة الانتظار بعد طلب الانضمام: تنتقل وحدها عند موافقة المعلم الأول */
function waitScreen(kind) {
  var app = $('#app'), r = S.pendingReq || {};
  var M = {pending:['clock', 'طلبك قيد المراجعة', 'أُرسل طلبك باسم «' + esc(r.name || '') + '» إلى المعلم الأول. ستُفتح المنصة هنا تلقائيًا فور الموافقة، ويمكنك إغلاق الصفحة والعودة لاحقًا بالرقم نفسه.'],
    rejected:['ban', 'لم يُعتمد الطلب', 'اعتذر المعلم الأول عن اعتماد هذا الطلب. للاستفسار تواصلي معه مباشرة.'],
    off:['lock', 'الحساب موقوف مؤقتًا', 'أوقف المعلم الأول هذا الحساب. تواصلي معه لإعادة تفعيله.'],
    none:['info', 'لا يوجد حساب مفعّل', 'هذا الرقم غير مسجل في المنصة بعد. اضغطي «طلب انضمام» من صفحة الدخول.']}[kind] || [];
  app.className = 'login-mode'; app.innerHTML = '<div class="waitbox"><div class="emb">' + emblem() + '</div>' + I(M[0], 'big') + '<h2>' + M[1] + '</h2><p>' + M[2] + '</p><button class="btn" data-a="signout">' + I('out') + 'رجوع إلى صفحة الدخول</button></div>';
  toArabicDigits(app);
}
var _qtimer;
document.addEventListener('submit', function (e) {
  if (e.target.id === 'rqf') {
    e.preventDefault();
    var f = e.target, v = {}; $$('[name]', f).forEach(function (x) { v[x.name] = x.value.trim(); });
    var m = $('#rmsg'), ph = normPhone(v.phone);
    if (v.name.split(/\s+/).length < 2) { m.textContent = 'اكتبي الاسم الكامل (اسمين على الأقل).'; return; }
    if (!ph) { m.textContent = 'رقم الهاتف غير صحيح.'; return; }
    if (v.p1.length < 6) { m.textContent = 'الرقم السري ٦ أحرف أو أرقام على الأقل.'; return; }
    if (v.p1 !== v.p2) { m.textContent = 'الرقمان السريان غير متطابقين.'; return; }
    var b = $('button[type=submit]', f); b.disabled = true; m.textContent = 'جارٍ الإرسال…';
    S.reqBusy = 1;
    auth.createUserWithEmailAndPassword(emailOf(ph), v.p1).then(function (c) {
      return col('req').doc(c.user.uid).set({name:v.name.slice(0, 80), phone:ph, role:v.role, st:'pending', at:Date.now(), dv:devName()});
    }).then(function () { S.reqBusy = 0; S.pendingReq = {name:v.name, st:'pending'}; waitScreen('pending'); })
      .catch(function (er) { S.reqBusy = 0; b.disabled = false; var c = er.code || ''; m.textContent = /already/.test(c) ? 'هذا الرقم مسجل من قبل؛ ادخلي من تبويب «دخول».' : /network/.test(c) ? 'لا يوجد اتصال بالإنترنت.' : 'تعذّر الإرسال: ' + (c || er.message); });
    return;
  }
  if (e.target.id !== 'lf') return; e.preventDefault();
  var b = $('#lf button[type=submit]'), m = $('#lmsg'); b.disabled = true; m.textContent = 'جارٍ الدخول…';
  doLogin($('#lu').value, $('#lp').value).catch(function (er) {
    b.disabled = false; var c = er.code || '';
    m.textContent = /too-many/.test(c) ? 'محاولات كثيرة؛ انتظري دقائق ثم أعيدي المحاولة.' : /network/.test(c) ? 'لا يوجد اتصال بالإنترنت.' : 'رقم الهاتف أو الرقم السري غير صحيح.';
  });
});
document.addEventListener('input', function (e) {
  var t = e.target;
  if (t.dataset.q && t.dataset.s && t.tagName === 'INPUT') {
    (S.q[t.dataset.s] = S.q[t.dataset.s] || {})[t.dataset.q] = t.value;
    clearTimeout(_qtimer); _qtimer = setTimeout(function () { var pos = t.selectionStart, k = t.dataset.q, s2 = t.dataset.s; renderView(); var n = $('[data-q="' + k + '"][data-s="' + s2 + '"]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (er) {} } }, 250);
  }
  if (t.id === 'gq') { clearTimeout(_qtimer); _qtimer = setTimeout(function () { var v = t.value.trim(); if (v.length > 1) location.hash = '#/search/' + encodeURIComponent(v); }, 400); }
  if (t.dataset.evq != null) { var q = norm(t.value); $$('.evl label', t.closest('.evp')).forEach(function (l) { l.style.display = !q || (l.dataset.t || '').indexOf(q) >= 0 ? '' : 'none'; }); }
});
document.addEventListener('change', function (e) {
  var t = e.target, a = t.dataset.a;
  if (t.closest && t.closest('.prp') && t.tagName === 'SELECT') t.parentNode.classList.toggle('on', !!t.value);
  if (t.dataset.q && t.dataset.s && t.tagName === 'SELECT') { (S.q[t.dataset.s] = S.q[t.dataset.s] || {})[t.dataset.q] = t.value; renderView(); return; }
  if (t.id === 'fy' || t.id === 'fs' || t.id === 'fm') { S.F = {y:$('#fy').value, s:$('#fs').value, m:$('#fm').value}; renderView(); return; }
  if (a === 'rst') { setRecField(t.dataset.id, 'rst', t.value); return; }
  if (a === 'secname') { setSecCfg(t.dataset.k, {t:t.value.trim()}); return; }
  if (a === 'secgrp') { setSecCfg(t.dataset.k, {g:t.value}); return; }
  if (t.id === 'logoF' && t.files[0]) { shrinkImage(t.files[0], 220).then(function (u) { saveCfg({logo:u}); }); }
  if (t.id === 'logo2F' && t.files[0]) { shrinkImage(t.files[0], 260).then(function (u) { saveCfg({logo2:u}); }); }
  if (a === 'urole') { var uu = D.users[t.dataset.id]; col('users').doc(t.dataset.id).update({role:t.value}).then(function () { toast('تغيّرت الصلاحية'); logA('تغيير صلاحية', 'settings', t.dataset.id, uu.name + ' ← ' + ROLE_N[t.value]); }); return; }
});
function setRecField(id, k, v) { var r = D.rec[id]; if (!r) return; var old = r.d[k], x = (fieldsOf(sec(r.sec)) || []).filter(function (f) { return f.k === k; })[0]; r.d[k] = v; var o = {}; o['d.' + k] = v; col('rec').doc(id).update(stamp(o)).then(function () { toast('حُدّثت الحالة'); logA(k === 'rst' ? 'تحديث توصية' : 'تحديث', r.sec, id, recTitle(r), {ch:[{f:x ? x.l : k, a:old || '—', b:String(v)}]}); }).catch(function (e) { toast('تعذّر: ' + e.code, 1); }); scheduleRender(); }
function setSecCfg(k, o) { var cs = JSON.parse(JSON.stringify(D.cfg.secs || {})); cs[k] = Object.assign(cs[k] || {}, o); saveCfg({secs:cs}); }
function shrinkImage(f, max) { return new Promise(function (res) { var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/png')); }; im.src = r.result; }; r.readAsDataURL(f); }); }

document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-a]'); if (!b) { if (e.target.classList && e.target.classList.contains('mroot')) closeModal(); return; }
  var a = b.dataset.a, id = b.dataset.id, s = b.dataset.s, v = b.dataset.v;
  if (b.tagName === 'SELECT' || b.tagName === 'INPUT' && b.type !== 'button') return;
  var A = ACT[a]; if (A) { if (b.tagName === 'A' && a !== 'close') e.preventDefault(); A(b, id, s, v, e); }
});
var ACT = {
  close:function () { closeModal(); },
  menu:function () { document.body.classList.toggle('mopen'); },
  mode:function () { themePicker(); },
  settheme:function (b, id, s, v) { setTheme(v); closeModal(true); var vv = $('#view'); if (vv) vv._h = ''; if (S.role) renderView(); else render(); },
  out:function () { confirmBox('تسجيل الخروج من هذا الجهاز؟', function () { unsubAll(); auth.signOut(); location.hash = ''; }); },
  ftog:function () { var x = $('.sub-in'); if (x) x.classList.toggle('open'); },
  ltab:function (b, id, s, v) { S.ltab = v; render(); },
  signout:function () { unsubAll(); auth.signOut(); },
  demofill:function (b) { $('#lu').value = b.dataset.u; $('#lp').value = DEMO_PW[b.dataset.u]; },
  add:function (b, id, s) { openForm(s); },
  open:function (b, id) { openRec(id); },
  tset:function (b, id, s, v) { (S.q[s] = S.q[s] || {})[b.dataset.k] = v; if (b.dataset.k === 'g') { delete S.q[s].sb; delete S.q[s].t; } if (b.dataset.k === 'sb') delete S.q[s].t; renderView(); },
  edit:function (b, id) { closeModal(true); var r = D.rec[id]; if (r.sec === 'anl') return anlForm(r.d.kind, id); openForm(r.sec, id); },
  dup:function (b, id) { closeModal(true); var r = D.rec[id]; openForm(r.sec, null, JSON.parse(JSON.stringify(r.d))); },
  del:function (b, id) { confirmBox('حذف هذا السجل نهائيًا؟ يُسجَّل الحذف في سجل العمليات.', function () { delRec(id); closeModal(); }); },
  prt:function (b, id) { recPaper(id); },
  approve:function (b, id) { var r = D.rec[id], x = sec(r.sec), o = {st:'ok'}; if (x && x.vis && x.vis !== 'teacher') o.vis = x.vis; o.tids = tidsOf(r.sec, r.d, r.tid); patchRec(id, o).then(function () { toast('اعتُمد وأُضيف إلى ملف المعلمة'); logA('اعتماد', r.sec, id, recTitle(r)); }); if (r.sec === 'needs' && !r.d.st) setRecField(id, 'st', 'قيد الدراسة'); closeModal(); },
  treply:function (b, id) { closeModal(true); teacherReply(id); },
  imp:function (b, id, s) { importXls(s); },
  xls:function (b, id, s) { var x = sec(s); saveXls([{name:x.t, rows:xlsRows(x, vrecs(s))}], 'waha-' + s + '-' + td()); },
  rep:function (b, id, s) { S.q.reports = {kind:'sec', sk:s, per:'flt'}; location.hash = '#/reports'; },
  trep:function (b, id) { S.q.reports = {kind:'teacher', t:id, per:'flt'}; location.hash = '#/reports'; },
  assist:function (b, id) { S.q.assistant = {scope:id}; location.hash = '#/assistant'; },
  dl:function (b) { openFile(b.dataset.f); },
  nodraft:function (b) { ls(b.dataset.k, null); var k = b.dataset.k.split('_')[2]; closeModal(true); openForm(k); },
  evadd:function (b) {
    var box = b.closest('.evp'), f = $('[data-evfile]', box).files[0], l = $('[data-evlink]', box).value.trim();
    if (!f && !/^https?:\/\//.test(l)) return toast('اختاري ملفًا أو الصقي رابطًا يبدأ بـ https', 1);
    b.disabled = true; b.textContent = 'جارٍ الرفع…';
    addEvidence(f, l, null, (S.route !== 'evidence' && sec(S.route) && sec(S.route).f) ? S.route : '').then(function (eid) {
      var e2 = D.rec[eid]; $('.evl', box).insertAdjacentHTML('afterbegin', '<label><input type="checkbox" value="' + eid + '" checked>' + I(evIcon(e2.d.ft)) + '<span>' + esc(e2.d.title) + '</span></label>');
      $('[data-evfile]', box).value = ''; $('[data-evlink]', box).value = ''; toast('أُضيف إلى بنك الشواهد ورُبط');
    }).catch(function (er) { toast(er.message || 'تعذّر الرفع', 1); }).then(function () { b.disabled = false; b.innerHTML = I('upload') + 'إضافة إلى البنك وربطه'; });
  },
  evup:function (b) {
    var f = $('#evF').files[0], l = $('#evL').value.trim(), t = $('#evT').value.trim(), sk = $('#evS').value;
    if (!f && !/^https?:\/\//.test(l)) return toast('اختاري ملفًا أو الصقي رابطًا', 1);
    b.disabled = true; addEvidence(f, l, t, sk).then(function () { toast(S.role === 't' ? 'رُفع الشاهد وهو بانتظار اعتماد المعلم الأول' : 'أُضيف الشاهد'); }).catch(function (er) { toast(er.message || 'تعذّر الرفع', 1); b.disabled = false; });
  },
  calmode:function (b, id, s, v) { (S.q.cal = S.q.cal || {}).mode = v; renderView(); },
  calnav:function (b, id, s, v) { var q = S.q.cal = S.q.cal || {}, m = q.m || td().slice(0, 7); if (v === '0') { q.m = td().slice(0, 7); q.d = td(); } else { var d = new Date(+m.slice(0, 4), +m.slice(5, 7) - 1 + (+v) * (q.mode === 'year' ? 12 : 1), 1); q.m = d.getFullYear() + '-' + pad(d.getMonth() + 1); if (q.mode === 'day' || q.mode === 'week') { var dd = new Date(q.d || td()); dd.setDate(dd.getDate() + (+v) * (q.mode === 'week' ? 7 : 1)); q.d = dd.toISOString().slice(0, 10); q.m = q.d.slice(0, 7); } } renderView(); },
  calday:function (b, id, s, v) { S.q.cal = Object.assign(S.q.cal || {}, {mode:'day', d:v}); renderView(); },
  supxls:function () { saveXls([{name:'الدعم والتوصيات', rows:allRecs().map(function (x) { return {'المعلمة':tname(x.tid), 'التوصية':x.rec, 'المصدر':sec(x.sec) ? sec(x.sec).t : '', 'الأولوية':x.pri, 'التاريخ':x.date, 'الموعد':x.due, 'الحالة':x.st, 'الأثر':x.imp}; })}], 'waha-support-' + td()); },
  cmptyp:function (b, id, s, v) { (S.q.compare = S.q.compare || {}).typ = v; renderView(); },
  cmpxls:function () { saveXls([{name:'النتائج', rows:resRows().map(function (r) { return Object.assign({'النوع':sec(r.sec).t}, xlsRows(sec(r.sec), [r])[0]); })}], 'waha-results-' + td()); },
  anl:function (b, id, s, v) { anlForm(v); },
  anledit:function (b, id) { anlForm(null, id); },
  needlink:function () { var k = Object.keys(D.srv).filter(function (x) { return D.srv[x].kind === 'needs'; })[0]; if (k) return svShare(k); svBuilder(null, SVT.needs); },
  needimp:function () {
    var k = Object.keys(D.srv).filter(function (x) { return D.srv[x].kind === 'needs'; })[0], x = D.srv[k], qs = x.qs, n = 0;
    Object.keys(D.resp).filter(function (r) { return D.resp[r].sid === k && !recs('needs').some(function (z) { return z.d.from === r; }); }).forEach(function (rid) {
      var a = D.resp[rid].a || {}, d = {from:rid, topic:a[qs[0].id] || '', area:a[qs[1].id] || '', why:a[qs[2].id] || '', pri:a[qs[3].id] || '', period:a[qs[4].id] || '', st:'جديد', date:new Date(D.resp[rid].at).toISOString().slice(0, 10)};
      var t = teachers().filter(function (t) { return D.resp[rid].nm && norm(t.d.name) === norm(D.resp[rid].nm); })[0]; if (t) d.tc = t.id;
      if (d.topic) { saveRec({sec:'needs', d:d}, true); n++; }
    });
    toast('استُورد ' + n + ' احتياجًا');
  },
  need2pd:function (b, id, s, v) {
    var N = recs('needs').filter(function (r) { return (r.d.topic || '').trim() === v; }), tcs = N.map(function (r) { return r.tid; }).filter(function (x, i, a) { return x && a.indexOf(x) === i; });
    N.forEach(function (r) { if (!r.d.st || /جديد|قيد/.test(r.d.st)) setRecField(r.id, 'st', 'معتمد'); });
    openForm('pd', null, {title:v, tcs:tcs, type:'ورشة'}); toast('اعتُمد الاحتياج؛ أكملي بيانات البرنامج');
  },
  ack:function (b, id) { var o = {rid:id, uid:S.uid, tid:S.tid, name:S.me.name, at:Date.now()}; D.ack[id + '_' + S.uid] = o; col('ack').doc(id + '_' + S.uid).set(o).then(function () { toast('شكرًا، سُجّلت قراءتك'); }); renderView(); },
  qset:function (b, id, s) { (S.q[s] = S.q[s] || {})[b.dataset.k] = b.dataset.v; renderView(); },
  newsec:function () {
    var icons = ['grid', 'star', 'flag', 'book', 'target', 'rocket', 'gem', 'folder', 'chart', 'users', 'cal', 'bell', 'paper', 'map', 'award', 'compass', 'hand', 'grow', 'brief', 'quiz'];
    var m = modal('<h3>قسم جديد</h3>', '<div class="fg"><div class="fi w"><label>اسم القسم</label><input id="ns"></div><div class="fi"><label>المجموعة في القائمة</label><select id="ng">' + GROUPS.map(function (g) { return '<option value="' + g[0] + '">' + g[1] + '</option>'; }).join('') + '</select></div><div class="fi"><label>من يرى السجلات</label><select id="nv"><option value="admin">المعلم الأول فقط (سري)</option><option value="teacher">المعلمة المعنية + المعلم الأول</option><option value="all">كل المعلمات</option></select></div>' +
      '<div class="fi w"><label>الأيقونة</label><div class="icp">' + icons.map(function (i, j) { return '<label><input type="radio" name="ic" value="' + i + '"' + (j ? '' : ' checked') + '>' + I(i) + '</label>'; }).join('') + '</div></div><div class="fi w"><label class="sw"><input type="checkbox" id="nr" checked>إضافة حقول التوصية (تذهب إلى سجل الدعم)</label></div></div><p class="muted">يُنشأ القسم بحقول أساسية (العنوان، المعلمة، التاريخ، الوصف، الحالة)، ثم أضيفي ما تشائين من «الحقول».</p>',
      '<button class="btn gold" data-ok>' + I('check') + 'إنشاء</button><button class="btn" data-a="close">إلغاء</button>', 'form');
    $('[data-ok]', m).onclick = function () {
      var t = $('#ns', m).value.trim(); if (!t) return toast('اكتبي اسم القسم', 1);
      var k = 'c' + nid().slice(-6), c = (D.cfg.custom || []).slice();
      c.push({k:k, n:60 + c.length, t:t, i:$('[name=ic]:checked', m).value, g:$('#ng', m).value, vis:$('#nv', m).value, rec:$('#nr', m).checked ? 1 : 0, ev:1, f:[['title', 'العنوان', 't', null, 1], ['tc', 'المعلمة', 'tc'], ['date', 'التاريخ', 'd', null, 1], ['desc', 'الوصف', 'ta'], ['st', 'الحالة', 's', 'st']]});
      saveCfg({custom:c}); closeModal(); location.hash = '#/' + k;
    };
  },
  secmv:function (b) { var L = secs(), i = L.map(function (x) { return x.k; }).indexOf(b.dataset.k), j = i + (+b.dataset.v); if (j < 0 || j >= L.length) return; var cs = JSON.parse(JSON.stringify(D.cfg.secs || {})); L.forEach(function (x, n) { cs[x.k] = Object.assign(cs[x.k] || {}, {ord:n}); }); cs[L[i].k].ord = j; cs[L[j].k].ord = i; saveCfg({secs:cs}); },
  sechide:function (b) { var x = sec(b.dataset.k); setSecCfg(b.dataset.k, {hide:!x.hide}); },
  secfields:function (b) { fieldsEditor(b.dataset.k); },
  secdel:function (b) { var k = b.dataset.k; if (recs(k).length) return toast('القسم فيه سجلات؛ احذفيها أولًا أو أخفي القسم', 1); confirmBox('حذف القسم؟', function () { saveCfg({custom:(D.cfg.custom || []).filter(function (c) { return c.k !== k; })}); }); },
  fadd:function (b) { var m = b.closest('.mroot'), l = $('#nfl', m).value.trim(), t = $('#nft', m).value, o = $('#nfo', m).value.split(/[،,]/).map(function (x) { return x.trim(); }).filter(Boolean); if (!l) return toast('اكتبي تسمية الحقل', 1); if ((t === 's' || t === 'm') && !o.length) return toast('اكتبي خيارات القائمة', 1); m._add.push(['x' + nid().slice(-5), l, t, o.length ? o : (t === 'tc' ? null : null)]); $('#nfl', m).value = ''; $('#nfo', m).value = ''; var k = m._k, add = m._add; closeModal(true); fieldsEditor(k); var m2 = $('.mroot'); m2._add = add; toast('أُضيف الحقل؛ اضغطي «حفظ» لاعتماده'); var cs = JSON.parse(JSON.stringify(D.cfg.secs || {})); cs[k] = Object.assign(cs[k] || {}, {add:add}); saveCfg({secs:cs}); },
  fdel:function (b) { var m = b.closest('.mroot'), k = m._k; m._add.splice(+b.dataset.i, 1); var cs = JSON.parse(JSON.stringify(D.cfg.secs || {})); cs[k] = Object.assign(cs[k] || {}, {add:m._add}); saveCfg({secs:cs}); closeModal(true); fieldsEditor(k); },
  idsave:function () { var o = {}; $$('#idf [name]').forEach(function (e) { o[e.name] = e.name === 'target' ? (num(e.value) || 80) : e.value.trim(); }); saveCfg(o); },
  logodel:function () { saveCfg({logo:''}); },
  logo2del:function () { saveCfg({logo2:''}); },
  newuser:function () { newUserForm(); },
  utog:function (b, id) { var u = D.users[id]; col('users').doc(id).update({on:u.on === false}).then(function () { toast(u.on === false ? 'فُعّل الحساب' : 'أُوقف الحساب'); logA('تغيير حالة حساب', 'settings', id, u.name); }); },
  backup:function () { backup(); },
  restore:function () { restore(); },
  xlsall:function () { saveXls(secs().filter(function (s) { return s.f; }).map(function (s) { return {name:s.t, rows:xlsRows(s, recs(s.k))}; }), 'waha-all-' + td()); },
  demoreset:function () { confirmBox('حذف كل البيانات التجريبية وإعادة إنشائها؟', function () { demoReset(); }); },
  svnew:function () { svBuilder(); }, svext:function () { svExt(); }, svtpl:function (b, id, s, v) { svBuilder(null, SVT[v]); },
  svan:function (b, id) { (S.q.surveys = S.q.surveys || {}).an = id; renderView(); }, svshare:function (b, id) { svShare(id); }, svedit:function (b, id) { svBuilder(id); },
  svst:function (b, id) { svToggle(id); }, svcopy:function (b, id) { svCopy(id); },
  svdel:function (b, id) { var n = respOf(id).length; confirmBox('حذف الاستبانة' + (n ? ' و' + n + ' ردًا' : '') + '؟', function () { respOf(id).forEach(function (r) { col('resp').doc(r.id).delete(); }); col('srv').doc(id).delete(); delete D.srv[id]; logA('حذف استبانة', 'surveys', id, ''); renderView(); }); },
  svimp:function (b, id) { svImport(id); },
  svxls:function (b, id) { saveXls([{name:'الردود', rows:svRows(id)}], 'waha-survey-' + td()); },
  svpdf:function (b, id) { var p = $('#paper'); if (!p) return; var w = document.createElement('div'); w.innerHTML = paperHead('تحليل استبانة: ' + D.srv[id].title, respOf(id).length + ' رد') + p.innerHTML + paperFoot(); toArabicDigits(w); toPDF(w, 'waha-survey-' + td()); },
  svimpv:function (b, id) { openForm('improve', null, {issue:'من نتائج استبانة: ' + D.srv[id].title, src:'مركز الاستبانات'}); },
  cpy:function (b, id, s, v) { (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { toast('نُسخ'); }).catch(function () { prompt('انسخي:', v); }); },
  pprint:function () { printPaper(); },
  ppdf:function () { toPDF($('#paper'), 'waha-report-' + td()); },
  pxls:function () { saveXls([{name:'التقرير', rows:REPX}], 'waha-report-' + td()); },
  agen:function () { var q = S.q.assistant = S.q.assistant || {}; q.draft = assistDraft(q.scope, periodOf(q.per || 'flt')); renderView(); },
  acopy:function () { var v = $('#adraft').value; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { toast('نُسخ'); }); },
  asave:function () { var v = $('#adraft').value.trim(); if (!v) return toast('المسودة فارغة', 1); saveRec({sec:'myworks', d:{title:v.split('\n')[0].slice(0, 120), date:td(), cat:'إشرافي', desc:v, st:'منجز'}}); },
  arec:function () {
    var q = S.q.assistant || {}, v = $('#adraft').value, part = v.split(/التوصيات المقترحة[^\n]*\n/)[1] || '';
    var items = part.split('\n').map(function (l) { return l.replace(/^\s*[\d٠-٩]+[.)]\s*/, '').trim(); }).filter(Boolean);
    if (!items.length) return toast('لا توجد توصيات في المسودة', 1);
    items.forEach(function (t) { saveRec({sec:'support', d:{tc:q.scope, date:td(), src:'المساعد الإشرافي (معتمدة)', rec:t, rpri:'متوسطة', rdue:td(21), rst:'جديدة'}}, true); });
    toast('أُضيفت ' + items.length + ' توصية إلى سجل الدعم');
  },
  aprint:function () { var w = $('#printzone') || document.body.appendChild(Object.assign(document.createElement('div'), {id:'printzone'})); w.innerHTML = '<div class="paper">' + paperHead('تقرير إشرافي', '') + '<div class="pre">' + esc($('#adraft').value) + '</div>' + paperFoot() + '</div>'; toArabicDigits(w); setTimeout(function () { window.print(); }, 200); },
  install:function () { if (window._bip) { _bip.prompt(); return; } modal('<h3>' + I('install') + ' تثبيت المنصة كتطبيق</h3>', '<div class="inst"><p><b>iPhone / iPad:</b> افتحي الرابط في Safari ← زر المشاركة <span class="nod">⬆︎</span> ← «إضافة إلى الشاشة الرئيسية».</p><p><b>أندرويد:</b> من قائمة Chrome (⋮) ← «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</p><p><b>اللابتوب (Windows أو Mac):</b> في Chrome أو Edge اضغطي أيقونة التثبيت في شريط العنوان، أو القائمة ← «تثبيت منصة أعمال المعلم الأول». وفي Safari على Mac: ملف ← «إضافة إلى Dock».</p><p class="muted">بعد التثبيت تفتح المنصة كتطبيق مستقل بأيقونتها، وتعمل البيانات المحفوظة حتى دون إنترنت ثم تتزامن عند الاتصال.</p></div>'); }
};
addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window._bip = e; });
addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('.mroot')) closeModal(); });

/* بعد رسم كل عرض */
function afterView(k) { var key = location.hash + '|' + JSON.stringify(S.q[k] || {}).length, fresh = location.hash !== afterView._h; afterView._h = location.hash; if (window.Life) Life.after($('#view'), fresh); }

function start() {
  setTheme(ls('waha_theme') || 'waha');
  if ('serviceWorker' in navigator && !EMU && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
  if (!CLOUD) { $('#app').innerHTML = '<div class="empty">' + I('alert') + 'تعذّر تحميل خدمات المزامنة. تحققي من الاتصال ثم أعيدي فتح الصفحة.</div>'; return; }
  var sid = (Q.match(/[?&]s=([^&]+)/) || [])[1];
  if (sid) { publicSurvey(decodeURIComponent(sid)); return; }
  S.F.y = '';
  render();
  auth.onAuthStateChanged(onUser);
}
