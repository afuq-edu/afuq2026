/* =====================================================================
   منصة أعمال المعلم الأول · مدرسة واحة العلم
   ما يخص هذه المنصة فوق محرك «أثر»:
   الأقسام الخمسة عشر، الهوية، ملفات الإنجاز بمحاورها الثمانية، أدوار المشاركة،
   الأعوام الدراسية والأرشفة، نبض المجال، مركز التنبيهات وطلبات الانضمام،
   إشعار باسم كل من يدخل، التقارير الإضافية، المساعد التربوي.
   ===================================================================== */
'use strict';
var ROLE_N = {admin:'المعلم الأول', t:'معلمة', m:'المديرة / الإدارة', v:'زائرة معتمدة'};
var PRESENT = /^(قدمت|نظمت|نفذت|أشرفت|نسقت|أعدت)$/;
function inY(r, y) { return !y || y === 'all' || (r.y || C('year')) === y; }
function involves(r, tid) { return r.tid === tid || (r.tids || []).indexOf(tid) >= 0 || !!(r.d && r.d.pr && r.d.pr[tid]); }
function roleIn(r, tid) {
  var p = r.d && r.d.pr && r.d.pr[tid]; if (p) return p;
  if (r.sec === 'visits') return /تطبيقية/.test(r.d.vt || '') ? 'نفذت' : 'زِيرت';
  if (r.sec === 'tach' || r.sec === 'pulse' || r.sec === 'init') return 'نفذت';
  return r.tid === tid ? 'شاركت' : 'حضرت';
}
function curY() { return S.F.y && S.F.y !== 'all' ? S.F.y : (S.F.y === 'all' ? 'all' : C('year')); }

/* ---------- كل الأقسام: ١٥ بطاقة مرقّمة ---------- */
function groupTiles() {
  var list = menuSecs();
  return '<div class="gtiles">' + GROUPS.map(function (g, i) {
    var it = list.filter(function (s) { return s.g === g[0]; }); if (!it.length) return '';
    var gd = GDESC[g[0]] || ['grid', ''], n = sum(it.map(function (s) { return s.f ? recs(s.k).filter(function (r) { return inPeriod(r) && (S.role !== 't' || r.vis === 'all' || mineR(r)); }).length : 0; }));
    var bd = sum(it.map(function (s) { return +menuBadge(s.k) || 0; }));
    var href = g[0] === 'main' ? (S.role === 't' ? '#/cal' : '#/dash') : it.length === 1 ? '#/' + it[0].k : '#/g/' + g[0];
    return '<a class="gtile" href="' + href + '" style="animation-delay:' + (i * 35) + 'ms"><span class="gno">' + pad(i + 1) + '</span><span class="gi">' + I(gd[0]) + '</span><b>' + esc(g[1]) + '</b><small>' + esc(gd[1]) + '</small><em>' + (n ? n + ' سجل' : it.length + ' ' + (it.length > 2 ? 'أقسام' : 'قسم')) + '</em>' + (bd ? '<i class="mbg">' + bd + '</i>' : '') + '</a>';
  }).join('') + '</div>';
}
VIEWS.all = function () {
  return '<div class="gbanner" style="--gimg:url(img/science.jpg)"><span class="gbi">' + I('grid') + '</span><div><h1>أقسام المنصة</h1><p>خمسة عشر قسمًا مترابطًا · كل سجل مرتبط بعام دراسي ويذهب تلقائيًا إلى ملفات الإنجاز</p></div></div>' + groupTiles();
};
var _dash0 = VIEWS.dash;
VIEWS.dash = function (s) {
  if (S.role === 'v') return heroHTML('أهلًا بكِ', C('platform'), C('school') + ' · ' + C('field'), 'حساب زائرة معتمدة: اطلاع على ما ينشره المجال للجميع', null, '') + groupTiles();
  var y = curY(), P = recs().filter(function (r) { return inY(r, y); });
  var part = P.filter(function (r) { return r.d && r.d.pr && Object.keys(r.d.pr).length; });
  var pres = sum(part.map(function (r) { return Object.keys(r.d.pr).filter(function (k) { return PRESENT.test(r.d.pr[k]); }).length; }));
  var today = D.log.filter(function (l) { return l.a === 'دخول' && l.at > new Date().setHours(0, 0, 0, 0); });
  var ex = '<div class="kpis sm wk">' + [['الاجتماعات', P.filter(function (r) { return r.sec === 'meet'; }).length, 'meet'], ['برامج الإنماء', P.filter(function (r) { return r.sec === 'pd'; }).length, 'grow'], ['لقاءات المجتمعات', P.filter(function (r) { return r.sec === 'plc'; }).length, 'circle'], ['المبادرات', P.filter(function (r) { return r.sec === 'init'; }).length, 'rocket'], ['المنشورات', P.filter(function (r) { return r.sec === 'pulse'; }).length, 'wave'], ['مشاركات بتقديم', pres, 'star']].concat(isAdm() ? [['دخول اليوم', today.length, 'user']] : []).map(function (k) { return '<div class="kpi">' + I(k[2]) + '<b>' + k[1] + '</b><small>' + k[0] + '</small></div>'; }).join('') + '</div>';
  var h = _dash0(s);
  return h.replace('<div class="kpis">', ex + '<div class="kpis">') + '<div class="card"><h3>' + I('grid') + 'أقسام المنصة الخمسة عشر</h3>' + groupTiles() + '</div>';
};

/* ---------- ٢ هويتنا وتوجهاتنا ---------- */
var IDN_DEF = {
  vision:'مجالٌ ثانٍ رائد في تعليم الرياضيات والعلوم، يصنع متعلمًا مفكرًا مبدعًا معتزًّا بهويته العُمانية.',
  mission:'نرتقي بتعلم الرياضيات والعلوم عبر تخطيط واعٍ، وإشراف داعم، وممارسات صفية فاعلة، ومجتمعات تعلم مهنية تبني الخبرة وتقيس الأثر، بشراكة مع الأسرة والمجتمع وانسجامًا مع رؤية عُمان ٢٠٤٠.',
  values:'الإتقان\nالتعاون\nالابتكار\nالمسؤولية\nالتعلم المستمر\nالانتماء',
  motto:'نخطط بوعي.. ونتابع بأثر.. ونوثّق بإتقان'
};
var GOALS_SUG = [
  ['رفع مستوى التحصيل الدراسي في الرياضيات والعلوم', 'التحصيل الدراسي', 'متوسط نتائج الاختبارات التحصيلية', 80],
  ['تطوير الممارسات الصفية للمعلمات وفق التعلم النشط', 'التعليم والتعلم', 'متوسط أداء الزيارات الصفية ٣ من ٤ فأعلى', 85],
  ['بناء مجتمعات تعلم مهنية فاعلة تنقل الأثر إلى الصف', 'تطوير الأداء المهني', 'نسبة المعلمات المطبقات لمخرجات المجتمعات', 90],
  ['تعزيز الشراكة مع أولياء الأمور في متابعة تعلم الطلبة', 'الشراكة المجتمعية', 'نسبة التواصل الموثق مع أولياء الأمور', 75]
];
function idn(k) { var o = D.cfg.idn || {}; return o[k] || IDN_DEF[k]; }
VIEWS.identity = function (s) {
  var G = recs('goals').filter(inPeriod), T = teachers();
  var vals = String(idn('values')).split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
  var vi = ['gem', 'users', 'sparkle', 'shield', 'grow', 'flag', 'star', 'heart'];
  return head(s, isAdm() ? '<button class="btn gold" data-a="idnedit">' + I('edit') + 'تعديل الهوية</button>' : '', C('school') + ' · ' + C('field')) +
    '<div class="idh"><div class="idlogos">' + logoHTML(1) + visionHTML() + '</div><div><span class="idm">' + esc(idn('motto')) + '</span><h2>' + esc(C('field')) + '</h2><p>' + esc(C('school')) + (C('owner') ? ' · ' + esc(C('ownerTitle') + ': ' + C('owner')) : '') + '</p></div></div>' +
    '<div class="g2"><div class="card idc"><h3>' + I('eye') + 'الرؤية</h3><p class="idq">' + esc(idn('vision')) + '</p></div><div class="card idc"><h3>' + I('send') + 'الرسالة</h3><p class="idq">' + esc(idn('mission')) + '</p></div></div>' +
    '<div class="card"><h3>' + I('gem') + 'القيم</h3><div class="vals">' + vals.map(function (v, i) { return '<div style="animation-delay:' + i * 60 + 'ms">' + I(vi[i % vi.length]) + '<b>' + esc(v) + '</b></div>'; }).join('') + '</div></div>' +
    '<div class="card"><h3>' + I('flag') + 'الأهداف الاستراتيجية <small>(' + G.length + ')</small><a class="lnk" href="#/goals">إدارة الأهداف ومؤشراتها</a></h3>' +
      (G.length ? '<div class="goalg">' + G.map(function (r, i) { var re = num(r.d.real), tg = num(r.d.target); return '<div class="goal" data-a="open" data-id="' + r.id + '"><span class="gno">' + pad(i + 1) + '</span><b>' + esc(r.d.goal) + '</b><small>' + esc(r.d.ind || r.d.dom || '') + '</small>' + (tg != null ? '<i class="gbar"><em style="width:' + Math.min(100, (re || 0) / tg * 100) + '%"></em></i><small>المتحقق ' + pc(re) + ' من المستهدف ' + pc(tg) + '</small>' : '') + '</div>'; }).join('') + '</div>'
        : '<p class="muted">لم تُضف الأهداف بعد.</p>' + (isAdm() ? '<p>مقترحات يمكن اعتمادها ثم تعديلها:</p><ul class="sug">' + GOALS_SUG.map(function (g) { return '<li>' + esc(g[0]) + ' <small class="muted">(' + esc(g[2]) + ')</small></li>'; }).join('') + '</ul><button class="btn gold" data-a="goalsug">' + I('check') + 'اعتماد المقترحات</button>' : '')) + '</div>' +
    '<div class="card"><h3>' + I('users') + 'فريق المجال الثاني <small>(' + T.length + ' معلمة)</small></h3>' + (T.length ? '<div class="team">' + T.map(function (t) { return '<span><i>' + esc((t.d.name || '؟').charAt(0)) + '</i>' + esc(t.d.name) + '<small>' + esc([].concat(t.d.sb || []).join(' و')) + '</small></span>'; }).join('') + '</div>' : '<p class="muted">تُضاف المعلمات من «متابعة أعمال المعلمات».</p>') + '</div>';
};
function idnEdit() {
  var m = modal('<h3>تعديل الهوية والتوجهات</h3>', '<form id="idnf" class="fg"><div class="fi w"><label>الشعار (عبارة قصيرة)</label><input name="motto" value="' + esc(idn('motto')) + '"></div><div class="fi w"><label>الرؤية</label><textarea name="vision" rows="3">' + esc(idn('vision')) + '</textarea></div><div class="fi w"><label>الرسالة</label><textarea name="mission" rows="4">' + esc(idn('mission')) + '</textarea></div><div class="fi w"><label>القيم (سطر لكل قيمة)</label><textarea name="values" rows="6">' + esc(idn('values')) + '</textarea></div></form>',
    '<button class="btn gold" data-ok>' + I('check') + 'حفظ</button><button class="btn" data-a="close">إلغاء</button>', 'form');
  $('[data-ok]', m).onclick = function () { var o = {}; $$('#idnf [name]', m).forEach(function (e) { o[e.name] = e.value.trim(); }); saveCfg({idn:o}); closeModal(); };
}

/* ---------- ٧ الزيارات: إحصائية مستقلة لكل نوع ---------- */
var _visits0 = VIEWS.visits;
VIEWS.visits = function (s) {
  var V = vrecs('visits'); if (S.role === 't') V = V.filter(mineR);
  var c = cnt(V, function (r) { return r.d.vt || 'غير محدد'; }), vi = ['eye', 'check', 'route', 'users', 'eye', 'star'];
  var strip = '<div class="vtypes">' + LISTS.vtype.map(function (t, i) { var a = V.filter(function (r) { return r.d.vt === t; }), l = avg(a.map(visitLv)); return '<button class="vty" data-a="qset" data-s="visits" data-k="vt" data-v="' + ((S.q.visits || {}).vt === t ? '' : esc(t)) + '"' + ((S.q.visits || {}).vt === t ? ' aria-pressed="true"' : '') + '>' + I(vi[i]) + '<b>' + a.length + '</b><span>' + esc(t) + '</span><small>' + (l == null ? '—' : 'الأداء ' + r1(l) + ' / ٤') + '</small></button>'; }).join('') + '</div>';
  var don = V.length ? '<div class="card"><h3>' + I('chart') + 'توزيع الزيارات والحصص حسب النوع</h3>' + donut(Object.keys(c).map(function (k) { return {l:k, v:c[k]}; }), 'زيارة وحصة') + '</div>' : '';
  return _visits0(s).replace('<div class="fbar">', strip + don + '<div class="fbar">');
};

/* ---------- ١٢ نبض المجال الثاني ---------- */
function platKey(p) { p = String(p || ''); return /X|تويتر/.test(p) ? 'x' : /Insta/i.test(p) ? 'ig' : /واتساب/.test(p) ? 'wa' : /موقع/.test(p) ? 'web' : 'o'; }
function platIcon(p) { return /X|تويتر/.test(p || '') ? 'xlogo' : /Insta/i.test(p || '') ? 'insta' : /واتساب/.test(p || '') ? 'wa' : 'link'; }
VIEWS.pulse = function (s) {
  var q = S.q.pulse || {}, A = vrecs('pulse');
  if (S.role === 't') A = A.filter(function (r) { return r.vis === 'all' || mineR(r); });
  var c = cnt(A, function (r) { return r.d.plat; });
  var L = A.filter(function (r) { return (!q.plat || r.d.plat === q.plat) && (!q.kind || r.d.kind === q.kind) && (!q.q || norm(JSON.stringify(r.d)).indexOf(norm(q.q)) >= 0); }).sort(by(function (r) { return r.d.date || ''; }, true));
  var tools = (canEdit() || canAddT('pulse') ? '<button class="btn gold" data-a="add" data-s="pulse">' + I('plus') + 'منشور جديد</button>' : '') + '<button class="btn" data-a="xls" data-s="pulse">' + I('xls') + 'Excel</button>';
  return head(s, tools, A.length + ' منشور · كل منشور يُضاف إلى ملف «المشاركات الإعلامية» لكل معلمة شاركت فيه') +
    '<div class="vtypes">' + LISTS.social.map(function (p) { return '<button class="vty" data-a="qset" data-s="pulse" data-k="plat" data-v="' + (q.plat === p ? '' : esc(p)) + '"' + (q.plat === p ? ' aria-pressed="true"' : '') + '>' + I(platIcon(p)) + '<b>' + (c[p] || 0) + '</b><span>' + esc(p) + '</span></button>'; }).join('') + '</div>' +
    '<div class="fbar"><div class="fq">' + I('search') + '<input data-q="q" data-s="pulse" value="' + esc(q.q || '') + '" placeholder="بحث في المنشورات…"></div>' + selF('kind', 'كل الأنواع', optsOf('media'), q.kind, 'pulse') + '</div>' +
    (L.length ? '<div class="feed">' + L.map(function (r, i) {
      var pk = r.d.pr ? Object.keys(r.d.pr) : [];
      return '<article class="post' + (r.st === 'pending' ? ' pend' : '') + '" style="animation-delay:' + Math.min(i, 12) * 40 + 'ms"><div class="pcov pc-' + platKey(r.d.plat) + '"><span>' + I(platIcon(r.d.plat)) + '</span><em>' + esc(r.d.kind || 'منشور') + '</em><time>' + fdate(r.d.date) + '</time></div><header><span class="pi">' + I(platIcon(r.d.plat)) + '</span><div><b>' + esc(r.d.title) + '</b><small>' + esc(r.d.plat || '') + ' · ' + esc(r.d.kind || '') + ' · ' + fdate(r.d.date) + '</small></div>' + (r.st === 'pending' ? chip('بانتظار الاعتماد') : '') + '</header>' +
        (r.d.body ? '<p>' + esc(String(r.d.body).slice(0, 280)) + (String(r.d.body).length > 280 ? '…' : '') + '</p>' : '') +
        (pk.length ? '<div class="prl">' + pk.map(function (k) { return '<span class="chip prc">' + esc(tname(k)) + ' · ' + esc(r.d.pr[k]) + '</span>'; }).join('') + '</div>' : '') +
        '<footer>' + (r.d.link ? '<a class="btn sm nod" target="_blank" rel="noopener" href="' + esc(r.d.link) + '">' + I('link') + 'فتح المنشور</a>' : '') + '<button class="btn sm" data-a="open" data-id="' + r.id + '">' + I('eye') + 'التفاصيل</button>' + (evOf(r).length ? '<span class="muted">' + I('archive') + evOf(r).length + ' وسائط</span>' : '') + '</footer></article>';
    }).join('') + '</div>' : emptyBox(s));
};

/* ---------- ١٣ مركز المهام والتنبيهات ---------- */
var T0 = Date.now(), NOTI = {};
function unseenLogins() { var t = +(ls('waha_seen_login') || 0); return D.log.filter(function (l) { return l.a === 'دخول' && l.by !== S.uid && l.at > t; }).length; }
function sysNotify(title, body) {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    var o = {body:body, icon:'icons/icon-192.png', badge:'icons/favicon-64.png', lang:'ar', dir:'rtl', tag:'waha-' + Date.now()};
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(function (rg) { if (rg) rg.showNotification(title, o); else new Notification(title, o); });
    else new Notification(title, o);
  } catch (e) {}
}
/* يُستدعى عند وصول سجل جديد: إشعار باسم من دخل، وبطلبات الانضمام الجديدة */
function watchLog() {
  if (!isAdm()) return;
  D.log.forEach(function (l) {
    var k = l.by + '|' + l.at; if (NOTI[k] || l.at <= T0 || l.by === S.uid || l.a !== 'دخول') return; NOTI[k] = 1;
    var msg = 'دخل' + (l.role === 't' ? 'ت' : '') + ' ' + (l.who || 'مستخدم') + ' المنصة الآن' + (l.dv ? ' (' + l.dv + ')' : '');
    toast('🔔 ' + msg); sysNotify(C('short'), msg);
  });
}
function watchReq() {
  if (!isAdm()) return;
  Object.keys(D.req).forEach(function (k) {
    var r = D.req[k]; if (r.st !== 'pending' || NOTI['r' + k] || r.at <= T0) return; NOTI['r' + k] = 1;
    var msg = 'طلب انضمام جديد من ' + r.name + ' (' + (ROLE_N[r.role] || '') + ')'; toast('🔔 ' + msg); sysNotify(C('short'), msg);
  });
}
var _draw0 = drawMenu;
drawMenu = function () { watchReq(); _draw0(); };
function pendingRecs() { return recs().filter(function (r) { return r.st === 'pending'; }).sort(by(function (r) { return r.at || 0; }, true)); }
VIEWS.center = function (s) {
  if (!isAdm()) return VIEWS.tasks(sec('tasks'));
  ls('waha_seen_login', Date.now());
  var RQ = Object.keys(D.req).map(function (k) { return Object.assign({uid:k}, D.req[k]); }), pend = RQ.filter(function (r) { return r.st === 'pending'; }).sort(by(function (r) { return r.at; }, true));
  var logins = D.log.filter(function (l) { return l.a === 'دخول'; }).slice(0, 40), PR = pendingRecs();
  var items = dueItems(), late = items.filter(function (x) { return isLate(x.due, x.st); }), up = items.filter(function (x) { return !DONE_RX.test(x.st) && x.due >= td() && x.due <= td(14); }).sort(by(function (x) { return x.due; }));
  var perm = 'Notification' in window ? Notification.permission : 'unsupported';
  return head(s, '<a class="btn" href="#/tasks">' + I('tasks') + 'التكليفات</a><a class="btn" href="#/tdone">' + I('check') + 'متابعة الإنجاز</a>', 'طلبات الانضمام، ومن دخل المنصة، وما ينتظر اعتمادك، والمتأخرات والمواعيد القريبة') +
    (perm !== 'granted' && perm !== 'unsupported' ? '<div class="note nbig">' + I('bellring') + '<span>فعّلي إشعارات الجهاز ليصلك اسم كل من يدخل المنصة وكل طلب انضمام، حتى لو كانت المنصة في الخلفية.</span><button class="btn gold" data-a="notiperm">' + I('bell') + 'تفعيل الإشعارات</button></div>' : '') +
    '<div class="card"><h3>' + I('userplus') + 'طلبات الانضمام <small>(' + pend.length + ' بانتظار قرارك)</small></h3>' +
      (pend.length ? pend.map(function (r) { return '<div class="reqr"><span class="av">' + esc((r.name || '؟').charAt(0)) + '</span><span><b>' + esc(r.name) + '</b><small class="nod" dir="ltr">' + esc(r.phone) + '</small><small>' + esc(ROLE_N[r.role] || '') + ' · ' + fts(r.at) + (r.dv ? ' · ' + esc(r.dv) : '') + '</small></span><button class="btn gold sm" data-a="reqok" data-id="' + r.uid + '">' + I('check') + 'موافقة</button><button class="btn sm" data-a="reqno" data-id="' + r.uid + '">' + I('close') + 'رفض</button></div>'; }).join('') : '<p class="muted">لا طلبات جديدة. رابط المنصة يكفي: من يريد الدخول يضغط «طلب انضمام» ويصلك إشعار باسمه.</p>') +
      (RQ.length - pend.length ? '<details><summary>الطلبات السابقة (' + (RQ.length - pend.length) + ')</summary>' + RQ.filter(function (r) { return r.st !== 'pending'; }).map(function (r) { return '<div class="evr"><span><b>' + esc(r.name) + '</b><small>' + esc(r.phone) + ' · ' + (r.st === 'approved' ? 'مقبول' : 'مرفوض') + ' · ' + fts(r.at) + '</small></span>' + (r.st === 'rejected' ? '<button class="btn sm" data-a="reqok" data-id="' + r.uid + '">قبول</button>' : '') + '</div>'; }).join('') + '</details>' : '') + '</div>' +
    '<div class="g2"><div class="card"><h3>' + I('user') + 'من دخل المنصة <small>(آخر ' + logins.length + ')</small></h3><div class="logl">' + (logins.map(function (l) { return '<div><b>' + esc(l.who || '—') + '</b> <span class="chip">' + esc(ROLE_N[l.role] || '') + '</span><small>' + fts(l.at) + (l.dv ? ' · ' + esc(l.dv) : '') + '</small></div>'; }).join('') || '<p class="muted">لم يدخل أحد بعد.</p>') + '</div></div>' +
      '<div class="card"><h3>' + I('archive') + 'بانتظار اعتمادك <small>(' + PR.length + ')</small></h3>' + (PR.map(function (r) { var x = sec(r.sec); return '<div class="evr link" data-a="open" data-id="' + r.id + '">' + I(x ? x.i : 'file') + '<span><b>' + esc(recTitle(r)) + '</b><small>' + esc(x ? x.t : '') + ' · ' + esc(tname(r.tid)) + ' · ' + fts(r.at) + '</small></span></div>'; }).join('') || '<p class="muted">لا شيء ينتظر الاعتماد.</p>') + '</div></div>' +
    '<div class="g2"><div class="card"><h3>' + I('alert') + 'متأخرات <small>(' + late.length + ')</small></h3>' + (late.slice(0, 12).map(itemRow).join('') || '<p class="muted">لا متأخرات.</p>') + '</div>' +
      '<div class="card"><h3>' + I('cal') + 'خلال أسبوعين <small>(' + up.length + ')</small></h3>' + (up.slice(0, 12).map(itemRow).join('') || '<p class="muted">لا مواعيد قريبة.</p>') + '</div></div>' +
    '<div class="card"><h3>' + I('ban') + 'محاولات دخول فاشلة <small>(' + D.fail.length + ')</small></h3><div class="logl">' + (D.fail.slice(0, 30).map(function (f) { return '<div><b class="nod" dir="ltr">' + esc(f.u) + '</b><small>' + fts(f.at) + (f.dv ? ' · ' + esc(f.dv) : '') + '</small></div>'; }).join('') || '<p class="muted">لا محاولات فاشلة.</p>') + '</div></div>';
};
function reqApprove(uid) {
  var r = D.req[uid]; if (!r) return;
  var T = teachers(), guess = T.filter(function (t) { return norm(t.d.name) === norm(r.name) || (t.d.phone && normPhone(t.d.phone) === r.phone); })[0];
  var m = modal('<span class="mt">' + I('userplus') + 'طلب انضمام</span><h3>' + esc(r.name) + '</h3>', '<form id="raf" class="fg"><div class="fi"><label>الصلاحية</label><select name="role">' + ['t', 'm', 'v'].map(function (k) { return '<option value="' + k + '"' + (k === r.role ? ' selected' : '') + '>' + ROLE_N[k] + '</option>'; }).join('') + '</select></div>' +
    '<div class="fi" data-k="tid"><label>ملف المعلمة</label><select name="tid"><option value="__new">إنشاء ملف جديد باسمها</option>' + T.map(function (t) { return '<option value="' + t.id + '"' + (guess && guess.id === t.id ? ' selected' : '') + '>' + esc(t.d.name) + '</option>'; }).join('') + '</select></div>' +
    '<div class="fi w"><p class="muted">المعلمة: ترى ملفها وإنجازاتها وما يخصها وما يُنشر للجميع، وتضيف مشاركاتها وشواهدها بانتظار اعتمادك. المديرة: اطلاع على كل شيء عدا السري. الزائرة: اطلاع على ما يُنشر للجميع فقط.</p></div></form>',
    '<button class="btn gold" data-ok>' + I('check') + 'موافقة وتفعيل</button><button class="btn" data-a="close">إلغاء</button>', 'form');
  var sync = function () { $('[data-k=tid]', m).style.display = $('[name=role]', m).value === 't' ? '' : 'none'; }; $('[name=role]', m).onchange = sync; sync();
  $('[data-ok]', m).onclick = function () {
    var role = $('[name=role]', m).value, tid = $('[name=tid]', m).value;
    var p = Promise.resolve(tid);
    if (role === 't' && tid === '__new') p = saveRec({sec:'teachers', d:{name:r.name, phone:r.phone}}, true);
    p.then(function (id) {
      return col('users').doc(uid).set({u:r.phone, phone:r.phone, name:r.name, role:role, tid:role === 't' ? id : '', on:true, at:Date.now()});
    }).then(function () { return col('req').doc(uid).update({st:'approved', dec:Date.now()}); })
      .then(function () { toast('فُعّل حساب ' + r.name + '؛ تدخل الآن برقمها'); logA('موافقة انضمام', 'settings', uid, r.name + ' (' + ROLE_N[role] + ')'); closeModal(); })
      .catch(function (e) { toast('تعذّر: ' + (e.code || e.message), 1); });
  };
}

/* ---------- ١٤ ملفات الإنجاز ---------- */
var AXES = [
  ['prof', 'البيانات المهنية', 'user'], ['visit', 'الزيارات والممارسات الصفية', 'eye'], ['learn', 'التحصيل ومتابعة الطلبة', 'target'],
  ['pd', 'الإنماء المهني حضورًا وتقديمًا', 'grow'], ['meet', 'الاجتماعات والمجتمعات المهنية', 'meet'], ['init', 'المبادرات والفعاليات', 'rocket'],
  ['media', 'المشاركات الإعلامية', 'wave'], ['stat', 'التحليل الإحصائي والتقرير السنوي', 'chart']
];
function pfData(tid, y) {
  var mine = recs().filter(function (r) { return r.sec !== 'teachers' && involves(r, tid) && inY(r, y) && r.st !== 'pending' && (isAdm() || r.sec !== 'devfollow'); });
  var of = function (re) { return mine.filter(function (r) { return re.test(r.sec); }).sort(by(function (r) { return recDate(r) || ''; }, true)); };
  var V = of(/^(visits|rounds)$/), RES = of(/^(diag|short|achieve)$/).filter(function (r) { return r.tid === tid; }), LE = of(/^(low|excel|swork|parents|prep|pace|noor)$/);
  var PD = of(/^(pd|needs)$/), ME = of(/^(meet|plc)$/), IN = of(/^(init|tach)$/), MD = of(/^pulse$/);
  return {mine:mine, visit:V, learn:RES.concat(LE), res:RES, pd:PD, meet:ME, init:IN, media:MD};
}
function pfRow(r, tid) { var x = sec(r.sec), ro = roleIn(r, tid); return '<div class="evr link pfr" data-a="open" data-id="' + r.id + '">' + I(x ? x.i : 'file') + '<span><b>' + esc(recTitle(r)) + '</b><small>' + esc(x ? x.t : '') + ' · ' + fdate(recDate(r)) + (r.y && r.y !== C('year') ? ' · ' + esc(r.y) : '') + '</small></span><span class="chip ' + (PRESENT.test(ro) ? 'ok' : '') + '">' + esc(ro) + '</span></div>'; }
function roleSum(list, tid) { var c = cnt(list, function (r) { return roleIn(r, tid); }); return Object.keys(c).map(function (k) { return '<span class="pchip' + (PRESENT.test(k) ? ' ok' : '') + '">' + esc(k) + ' ' + c[k] + '</span>'; }).join(''); }
function yearChips(cur, base) { return '<div class="ychips">' + yearsList().slice().reverse().map(function (y) { return '<a class="ych' + (y === cur ? ' on' : '') + '" href="' + base + '?y=' + y + '">' + y + (yClosed(y) ? ' ' + I('lock') : '') + '</a>'; }).join('') + '<a class="ych' + (cur === 'all' ? ' on' : '') + '" href="' + base + '?y=all">كل الأعوام</a></div>'; }
function hashY() { var m = location.hash.match(/[?&]y=([^&]+)/); return m ? decodeURIComponent(m[1]) : C('year'); }
VIEWS.pf = function (tidArg) {
  var tid = String(tidArg || '').split('?')[0];
  if (S.role === 't') tid = S.tid; if (S.role === 'v') return '<div class="empty">' + I('lock') + 'غير متاح لحساب الزائرة.</div>';
  var t = D.rec[tid]; if (!t) return '<div class="empty">' + I('user') + 'الملف غير متاح بعد.</div>';
  var y = hashY(), P = pfData(tid, y), d = t.d, st = tStats(tid);
  var Vt = P.visit.filter(function (r) { return r.sec === 'visits'; }), vByT = cnt(Vt, function (r) { return r.d.vt || 'زيارة'; });
  var pdH = sum(P.pd.filter(function (r) { return r.sec === 'pd'; }).map(function (r) { return r.d.hours; }));
  var pdPres = P.pd.filter(function (r) { return PRESENT.test(roleIn(r, tid)); }).length;
  var ax = {
    prof:'<div class="dl">' + [['المؤهل', d.qual], ['التخصص', d.major], ['سنوات الخبرة', d.exp], ['المادة', [].concat(d.sb || []).join(' و')], ['الصفوف', [].concat(d.gr || []).join('، ')], ['الشعب', d.cls], ['النصاب', d.load], ['عدد الطلبة', d.students]].filter(function (x) { return x[1] != null && x[1] !== ''; }).map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + (d.roles ? '<div class="w"><dt>التكليفات والمهام</dt><dd>' + esc(d.roles) + '</dd></div>' : '') + '</div>',
    visit:'<div class="qa">' + Object.keys(vByT).map(function (k) { return '<span class="pchip">' + esc(k) + ' ' + vByT[k] + '</span>'; }).join('') + (Vt.length ? '<span class="pchip ok">متوسط الأداء ' + (avg(Vt.filter(function (r) { return r.tid === tid; }).map(visitLv)) == null ? '—' : r1(avg(Vt.filter(function (r) { return r.tid === tid; }).map(visitLv))) + ' / ٤') + '</span>' : '') + '</div>' + P.visit.slice(0, 30).map(function (r) { return pfRow(r, tid); }).join(''),
    learn:'<div class="qa"><span class="pchip">نتائج مسجلة ' + P.res.length + '</span><span class="pchip ok">متوسط نتائج طلبتها ' + pc(wavg(P.res, 'avg')) + '</span><span class="pchip">الإتقان ' + pc(wavg(P.res, 'mast')) + '</span></div>' + P.learn.slice(0, 30).map(function (r) { return pfRow(r, tid); }).join(''),
    pd:'<div class="qa">' + roleSum(P.pd, tid) + '<span class="pchip">الساعات ' + pdH + '</span></div>' + P.pd.map(function (r) { return pfRow(r, tid); }).join(''),
    meet:'<div class="qa">' + roleSum(P.meet, tid) + '</div>' + P.meet.map(function (r) { return pfRow(r, tid); }).join(''),
    init:'<div class="qa">' + roleSum(P.init, tid) + '</div>' + P.init.map(function (r) { return pfRow(r, tid); }).join(''),
    media:'<div class="qa">' + roleSum(P.media, tid) + '</div>' + P.media.map(function (r) { return pfRow(r, tid); }).join(''),
    stat:''
  };
  var cntA = {visit:P.visit.length, learn:P.learn.length, pd:P.pd.length, meet:P.meet.length, init:P.init.length, media:P.media.length};
  ax.stat = '<div class="g2 in"><div>' + hbars(AXES.slice(1, 7).map(function (a) { return {l:a[1], v:cntA[a[0]]}; })) + '</div><div class="kpis sm">' + [['إجمالي المشاركات', P.mine.length], ['مشاركات بتقديم/تنظيم', P.mine.filter(function (r) { return PRESENT.test(roleIn(r, tid)); }).length], ['ساعات الإنماء', pdH], ['التوصيات المفتوحة', st.open]].map(function (k) { return '<div class="kpi"><b>' + k[1] + '</b><small>' + k[0] + '</small></div>'; }).join('') + '</div></div>' +
    '<div class="qa"><button class="btn gold" data-a="pfpdf" data-id="' + tid + '">' + I('pdf') + 'التقرير السنوي PDF</button><button class="btn" data-a="pfxls" data-id="' + tid + '">' + I('xls') + 'Excel</button></div>';
  return '<div class="vh pfh"><div class="vt"><div class="av big">' + esc((d.name || '؟').charAt(0)) + '</div><div><h1>' + esc(d.name) + '</h1><p>ملف الإنجاز · ' + (y === 'all' ? 'كل الأعوام' : 'العام الدراسي ' + esc(y)) + ' · يتحدث تلقائيًا من كل الأقسام</p></div></div><div class="va">' +
      (canEdit() ? '<button class="btn" data-a="edit" data-id="' + tid + '">' + I('edit') + 'تعديل البيانات</button>' : '') + (isAdm() ? '<button class="btn" data-a="assist" data-id="' + tid + '">' + I('sparkle') + 'المساعد</button>' : '') + '<button class="btn gold" data-a="pfpdf" data-id="' + tid + '">' + I('pdf') + 'PDF</button></div></div>' +
    yearChips(y, '#/pf/' + tid) +
    '<div class="axes">' + AXES.map(function (a, i) { var n = a[0] === 'prof' || a[0] === 'stat' ? null : cntA[a[0]]; return '<section class="axis" style="animation-delay:' + i * 50 + 'ms"><h3><span class="gno">' + pad(i + 1) + '</span>' + I(a[2]) + esc(a[1]) + (n != null ? '<em>' + n + '</em>' : '') + '</h3>' + (ax[a[0]] || '') + (n === 0 ? '<p class="muted">لا سجلات في هذا المحور ' + (y === 'all' ? '' : 'لهذا العام') + '.</p>' : '') + '</section>'; }).join('') + '</div>';
};
VIEWS.pfs = function (s) {
  if (S.role === 't') { location.replace('#/pf/' + S.tid); return ''; }
  var y = curY(), T = teachers();
  return head(s, '<button class="btn" data-a="pfxlsall">' + I('xls') + 'Excel لكل المعلمات</button>', 'لكل معلمة ملف من ثمانية محاور يتحدث وحده من الزيارات والإنماء والاجتماعات والمبادرات والمنشورات · ' + (y === 'all' ? 'كل الأعوام' : 'العام ' + y)) +
    (isAdm() ? '<a class="tcard mine" href="#/myfile"><div class="av">' + I('crown') + '</div><div class="ti"><b>ملف إنجاز المعلم الأول</b><small>الخطط والإشراف والإنماء المقدم والاجتماعات والمبادرات والتقييم</small></div></a>' : '') +
    (T.length ? '<div class="tcards">' + T.map(function (t) { var P = pfData(t.id, y), pres = P.mine.filter(function (r) { return PRESENT.test(roleIn(r, t.id)); }).length; return '<a class="tcard" href="#/pf/' + t.id + (y && y !== C('year') ? '?y=' + y : '') + '"><div class="av">' + esc((t.d.name || '؟').charAt(0)) + '</div><div class="ti"><b>' + esc(t.d.name) + '</b><small>' + esc([].concat(t.d.sb || []).join(' و')) + '</small></div><div class="ts"><span title="الزيارات والحصص">' + I('eye') + P.visit.length + '</span><span title="الإنماء">' + I('grow') + P.pd.length + '</span><span title="الاجتماعات والمجتمعات">' + I('meet') + P.meet.length + '</span><span title="مشاركات بتقديم">' + I('star') + pres + '</span></div></a>'; }).join('') + '</div>' : '<div class="empty">' + I('users') + 'أضيفي المعلمات أولًا.</div>');
};
VIEWS.myfile = function (s) {
  if (!isAdm()) return '<div class="empty">' + I('lock') + 'للمعلم الأول فقط.</div>';
  var y = hashY(), R = recs().filter(function (r) { return inY(r, y); }), of = function (k) { return R.filter(function (r) { return r.sec === k; }); };
  var V = of('visits'), vByT = cnt(V, function (r) { return r.d.vt || 'زيارة'; }), RES = R.filter(function (r) { var x = sec(r.sec); return x && x.res; });
  var plan = of('fieldplan').concat(of('supplan'), of('raise')), done = plan.filter(function (r) { return DONE_RX.test(r.d.st || ''); }).length;
  var blocks = [
    ['البيانات المهنية', 'user', '<div class="dl"><div><dt>المسمى</dt><dd>' + esc(C('ownerTitle')) + '</dd></div><div><dt>الاسم</dt><dd>' + esc(C('owner') || '—') + '</dd></div><div><dt>المدرسة</dt><dd>' + esc(C('school')) + '</dd></div><div><dt>المجال</dt><dd>' + esc(C('field')) + '</dd></div><div><dt>عدد المعلمات</dt><dd>' + teachers().length + '</dd></div></div>'],
    ['التخطيط التربوي', 'map', '<div class="qa"><span class="pchip">الخطط والأهداف ' + plan.length + '</span><span class="pchip ok">المنجز ' + done + '</span><span class="pchip">نسبة التنفيذ ' + pc(plan.length ? done / plan.length * 100 : null) + '</span></div>'],
    ['الإشراف والزيارات', 'eye', '<div class="qa">' + Object.keys(vByT).map(function (k) { return '<span class="pchip">' + esc(k) + ' ' + vByT[k] + '</span>'; }).join('') + '<span class="pchip ok">متوسط الأداء ' + (avg(V.map(visitLv)) == null ? '—' : r1(avg(V.map(visitLv))) + ' / ٤') + '</span><span class="pchip">جولات التعلم ' + of('rounds').length + '</span></div>'],
    ['متابعة تعلم الطلبة', 'target', '<div class="qa"><span class="pchip">نتائج مسجلة ' + RES.length + '</span>' + LISTS.sb.map(function (sb) { var a = RES.filter(function (r) { return r.d.sb === sb; }); return '<span class="pchip">' + sb + ' ' + pc(wavg(a, 'avg')) + '</span>'; }).join('') + '<span class="pchip">خطط علاجية ' + of('low').length + '</span><span class="pchip">إثرائية ' + of('excel').length + '</span></div>'],
    ['الإنماء المهني', 'grow', '<div class="qa"><span class="pchip">البرامج ' + of('pd').length + '</span><span class="pchip">الساعات ' + sum(of('pd').map(function (r) { return r.d.hours; })) + '</span><span class="pchip">النشرات ' + of('bulletin').length + '</span></div>'],
    ['الاجتماعات والمجتمعات', 'meet', '<div class="qa"><span class="pchip">اجتماعات المجال ' + of('meet').length + '</span><span class="pchip">لقاءات المجتمعات ' + of('plc').length + '</span></div>'],
    ['المبادرات والإعلام', 'rocket', '<div class="qa"><span class="pchip">المبادرات والمشاريع ' + of('init').length + '</span><span class="pchip">المنشورات ' + of('pulse').length + '</span></div>'],
    ['أعمالي وتقييمي', 'crown', '<div class="qa"><span class="pchip">أعمال موثقة ' + of('myworks').length + '</span><a class="btn sm" href="#/myworks">أعمال المعلم الأول</a><a class="btn sm" href="#/myeval">تقييمي كمعلم أول</a></div>' + of('myworks').slice(0, 8).map(function (r) { return '<div class="evr link" data-a="open" data-id="' + r.id + '"><span><b>' + esc(r.d.title) + '</b><small>' + fdate(r.d.date) + ' · ' + esc(r.d.cat || '') + '</small></span></div>'; }).join('')]
  ];
  return head(s, '<button class="btn gold" data-a="mypdf">' + I('pdf') + 'التقرير السنوي PDF</button>', 'يتجمع من كل أقسام المنصة للعام المختار') + yearChips(y, '#/myfile') +
    '<div class="axes">' + blocks.map(function (b, i) { return '<section class="axis"><h3><span class="gno">' + pad(i + 1) + '</span>' + I(b[1]) + esc(b[0]) + '</h3>' + b[2] + '</section>'; }).join('') + '</div>';
};
function pfPaper(tid, y) {
  var t = D.rec[tid], P = pfData(tid, y), tl = function (list) { return ptable(['البند', 'القسم', 'التاريخ', 'الدور'], list.map(function (r) { return [esc(recTitle(r)), esc(sec(r.sec) ? sec(r.sec).t : ''), fdate(recDate(r)), esc(roleIn(r, tid))]; })); };
  var d = t.d;
  return paperHead('ملف إنجاز المعلمة: ' + d.name, y === 'all' ? 'كل الأعوام الدراسية' : 'العام الدراسي ' + y) +
    '<div class="pk">' + [['الزيارات والحصص', P.visit.length], ['متوسط نتائج طلبتها', pc(wavg(P.res, 'avg'))], ['الإنماء المهني', P.pd.length], ['الاجتماعات والمجتمعات', P.meet.length], ['المبادرات', P.init.length], ['المشاركات الإعلامية', P.media.length]].map(function (k) { return '<div><b>' + k[1] + '</b><small>' + k[0] + '</small></div>'; }).join('') + '</div>' +
    '<h4>١. البيانات المهنية</h4>' + ptable(['المؤهل', 'التخصص', 'الخبرة', 'المادة', 'الصفوف', 'النصاب'], [[esc(d.qual || '—'), esc(d.major || '—'), esc(d.exp || '—'), esc([].concat(d.sb || []).join(' و') || '—'), esc([].concat(d.gr || []).join('، ') || '—'), esc(d.load || '—')]]) +
    '<h4>٢. الزيارات والممارسات الصفية</h4>' + tl(P.visit) + '<h4>٣. التحصيل ومتابعة الطلبة</h4>' + ptable(['الاختبار', 'الصف', 'المادة', 'المتوسط', 'الإتقان', 'عدد الطلبة'], P.res.map(function (r) { return [esc(sec(r.sec).t), esc(r.d.g || ''), esc(r.d.sb || ''), pc(num(r.d.avg)), pc(num(r.d.mast)), esc(r.d.n || '')]; })) +
    '<h4>٤. الإنماء المهني حضورًا وتقديمًا</h4>' + tl(P.pd) + '<h4>٥. الاجتماعات والمجتمعات المهنية</h4>' + tl(P.meet) + '<h4>٦. المبادرات والفعاليات</h4>' + tl(P.init) + '<h4>٧. المشاركات الإعلامية</h4>' + tl(P.media) +
    '<h4>٨. التحليل الإحصائي</h4>' + ptable(['المحور', 'عدد السجلات', 'بتقديم أو تنظيم'], [['الزيارات', P.visit], ['التحصيل', P.learn], ['الإنماء', P.pd], ['الاجتماعات', P.meet], ['المبادرات', P.init], ['الإعلام', P.media]].map(function (x) { return [x[0], x[1].length, x[1].filter(function (r) { return PRESENT.test(roleIn(r, tid)); }).length]; }));
}
function pfXlsRows(tid, y) { return pfData(tid, y).mine.map(function (r) { return {'العام':r.y || '', 'القسم':sec(r.sec) ? sec(r.sec).t : r.sec, 'البند':recTitle(r), 'التاريخ':recDate(r), 'الدور':roleIn(r, tid)}; }); }
function paperOut(html, name) { var w = document.createElement('div'); w.className = 'paper'; w.innerHTML = html + paperFoot(); toArabicDigits(w); toPDF(w, name); }

/* ---------- ٦ المقارنة بين الأعوام ---------- */
function yearMetrics(y) {
  var R = recs().filter(function (r) { return inY(r, y); }), of = function (k) { return R.filter(function (r) { return r.sec === k; }); }, RES = R.filter(function (r) { var x = sec(r.sec); return x && x.res; });
  return {y:y, all:R.length, visits:of('visits').length, vl:avg(of('visits').map(visitLv)), res:wavg(RES, 'avg'), mast:wavg(RES, 'mast'), math:wavg(RES.filter(function (r) { return r.d.sb === 'الرياضيات'; }), 'avg'), sci:wavg(RES.filter(function (r) { return r.d.sb === 'العلوم'; }), 'avg'),
    pd:of('pd').length, pdh:sum(of('pd').map(function (r) { return r.d.hours; })), meet:of('meet').length, plc:of('plc').length, init:of('init').length, pulse:of('pulse').length, tach:of('tach').length, prep:prepPct(of('prep'))};
}
VIEWS.yearcmp = function (s) {
  var Y = yearsList(), M = Y.map(yearMetrics), rows = [['السجلات', 'all'], ['الزيارات والحصص', 'visits'], ['متوسط أداء الزيارات (من ٤)', 'vl', 1], ['متوسط النتائج', 'res', 2], ['نسبة الإتقان', 'mast', 2], ['متوسط الرياضيات', 'math', 2], ['متوسط العلوم', 'sci', 2], ['اكتمال التحضير', 'prep', 2], ['برامج الإنماء', 'pd'], ['ساعات الإنماء', 'pdh'], ['الاجتماعات', 'meet'], ['لقاءات المجتمعات', 'plc'], ['المبادرات', 'init'], ['المنشورات', 'pulse'], ['إنجازات المعلمات', 'tach']];
  var fmt = function (v, t) { return v == null ? '—' : t === 2 ? pc(v) : t === 1 ? r1(v) : v; };
  return head(s, '<button class="btn" data-a="ycxls">' + I('xls') + 'Excel</button>', 'كل سجل مرتبط بعامه الدراسي، فتظهر المقارنة وحدها دون حذف أي عام') +
    '<div class="card"><div class="tw"><table class="tb ycmp"><thead><tr><th>المؤشر</th>' + Y.map(function (y) { return '<th>' + y + (y === C('year') ? ' <small>(الحالي)</small>' : yClosed(y) ? ' <small>(مؤرشف)</small>' : '') + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td>' + r[0] + '</td>' + M.map(function (m, i) { var v = m[r[1]], pv = i ? M[i - 1][r[1]] : null, tr = v != null && pv != null && i ? (v > pv ? '<i class="up">▲</i>' : v < pv ? '<i class="dn">▼</i>' : '') : ''; return '<td>' + fmt(v, r[2]) + tr + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></div>' +
    '<div class="g2"><div class="card"><h3>' + I('award') + 'متوسط النتائج عبر الأعوام</h3>' + hbars(M.map(function (m) { return {l:m.y, v:m.res}; }), {max:100, unit:'%', tone:1, target:C('target')}) + '</div><div class="card"><h3>' + I('eye') + 'الزيارات والحصص عبر الأعوام</h3>' + hbars(M.map(function (m) { return {l:m.y, v:m.visits}; })) + '</div>' +
    '<div class="card"><h3>' + I('grow') + 'الإنماء المهني (برامج)</h3>' + hbars(M.map(function (m) { return {l:m.y, v:m.pd}; })) + '</div><div class="card"><h3>' + I('rocket') + 'المبادرات والمنشورات</h3>' + hbars(M.map(function (m) { return {l:m.y, v:m.init + m.pulse}; })) + '</div></div>';
};

/* ---------- ١٥ الأعوام الدراسية والأرشفة ---------- */
function nextYear(y) { var a = String(y).match(/(\d{4})\D+(\d{4})/); return a ? (+a[1] + 1) + '-' + (+a[2] + 1) : y; }
VIEWS.archive = function (s) {
  var Y = yearsList().slice().reverse(), cur = C('year');
  return head(s, isAdm() ? '<button class="btn" data-a="yadd">' + I('plus') + 'إضافة عام دراسي</button>' : '', 'كل الأعمال محفوظة حسب العام الدراسي، ولا يُحذف القديم أبدًا') +
    (isAdm() ? '<div class="card yclose"><div>' + I('archive', 'big') + '</div><div><h3>إغلاق العام الدراسي ' + esc(cur) + ' وأرشفة الأعمال</h3><p>تُحفظ كل سجلات العام كما هي للاطلاع والطباعة والمقارنة، ويبدأ العام ' + esc(nextYear(cur)) + ' بصفحة جديدة. يمكن إعادة فتح العام إذا لزم.</p></div><button class="btn gold" data-a="yclose">' + I('lock') + 'إغلاق العام وأرشفة الأعمال</button></div>' : '') +
    '<div class="yrs">' + Y.map(function (y) { var m = yearMetrics(y), stt = y === cur ? 'العام الحالي' : yClosed(y) ? 'مؤرشف' : 'مفتوح'; return '<div class="yr' + (y === cur ? ' cur' : '') + '"><h3>' + esc(y) + ' <span class="chip ' + (y === cur ? 'ok' : yClosed(y) ? '' : 'mid') + '">' + stt + '</span></h3><div class="kpis sm">' + [['السجلات', m.all], ['الزيارات', m.visits], ['الإنماء', m.pd], ['الاجتماعات', m.meet], ['المبادرات', m.init], ['متوسط النتائج', pc(m.res)]].map(function (k) { return '<div class="kpi"><b>' + k[1] + '</b><small>' + k[0] + '</small></div>'; }).join('') + '</div><div class="qa"><button class="btn sm" data-a="ygo" data-v="' + y + '">' + I('eye') + 'تصفح أعمال هذا العام</button>' + (isAdm() ? '<a class="btn sm" href="#/myfile?y=' + y + '">' + I('crown') + 'ملف المعلم الأول</a>' + (yClosed(y) ? '<button class="btn sm" data-a="yopen" data-v="' + y + '">' + I('key') + 'إعادة فتح</button>' : '') : '') + '</div></div>'; }).join('') + '</div>';
};

/* ---------- المعلمة: ملفي وأعمالي ---------- */
VIEWS.me = function () {
  if (S.role !== 't') return VIEWS.dash(sec('dash'));
  var t = D.rec[S.tid], tasks = recs('tasks').filter(function (r) { return r.tid === S.tid && r.t_st !== 'منجزة'; }), bl = recs('bulletin').filter(function (b) { return !D.ack[b.id + '_' + S.uid]; });
  var sv = Object.keys(D.srv).map(function (k) { return Object.assign({id:k}, D.srv[k]); }).filter(function (x) { return x.st === 'open' && /المعلمات|الجميع/.test(x.aud || ''); });
  var P = t ? pfData(S.tid, C('year')) : null, myP = recs().filter(function (r) { return r.st === 'pending' && r.by === S.uid; });
  return heroHTML(new Date().getHours() < 12 ? 'صباح الخير' : 'مساء الخير', S.me.name, C('school') + ' · ' + C('field'), fdate(td()) + ' · العام الدراسي ' + C('year'), null, '') +
    '<div class="qa big"><a class="btn gold" href="#/pf/' + S.tid + '">' + I('star') + 'إنجازاتي هذا العام</a><button class="btn" data-a="add" data-s="pd">' + I('grow') + 'مشاركة في إنماء مهني</button><button class="btn" data-a="add" data-s="tach">' + I('trophy') + 'إنجاز أو تكريم</button><button class="btn" data-a="add" data-s="pulse">' + I('wave') + 'منشور</button><button class="btn" data-a="add" data-s="evidence">' + I('upload') + 'رفع شاهد</button><button class="btn" data-a="add" data-s="needs">' + I('compass') + 'احتياج تدريبي</button></div>' +
    (P ? '<div class="kpis sm">' + [['الزيارات والحصص', P.visit.length, 'eye'], ['الإنماء المهني', P.pd.length, 'grow'], ['الاجتماعات والمجتمعات', P.meet.length, 'meet'], ['المبادرات', P.init.length, 'rocket'], ['المشاركات الإعلامية', P.media.length, 'wave'], ['بانتظار الاعتماد', myP.length, 'clock']].map(function (k) { return '<div class="kpi">' + I(k[2]) + '<b>' + k[1] + '</b><small>' + k[0] + '</small></div>'; }).join('') + '</div>' : '') +
    '<div class="g3"><div class="card"><h3>' + I('tasks') + 'مهامي <small>(' + tasks.length + ')</small></h3>' + (tasks.map(function (r) { return '<div class="evr link" data-a="open" data-id="' + r.id + '"><span><b>' + esc(r.d.title) + '</b><small>الموعد ' + fdate(r.d.due) + ' · ' + esc(r.t_st || 'جديدة') + '</small></span></div>'; }).join('') || '<p class="muted">لا مهام مفتوحة.</p>') + '</div>' +
    '<div class="card"><h3>' + I('paper') + 'نشرات لم أقرأها <small>(' + bl.length + ')</small></h3>' + (bl.map(function (b) { return '<a class="evr link" href="#/bulletin"><span><b>' + esc(b.d.title) + '</b><small>' + fdate(b.d.date) + '</small></span></a>'; }).join('') || '<p class="muted">قرأتِ كل النشرات.</p>') + '</div>' +
    '<div class="card"><h3>' + I('form') + 'استبانات مطلوبة</h3>' + (sv.map(function (x) { return '<a class="evr link nod" target="_blank" href="' + esc(survUrl(x.id)) + '"><span><b>' + esc(x.title) + '</b><small>اضغطي للإجابة</small></span></a>'; }).join('') || '<p class="muted">لا استبانات مطلوبة.</p>') + '</div></div>' +
    (myP.length ? '<div class="card"><h3>' + I('clock') + 'أرسلتُها وتنتظر اعتماد المعلم الأول</h3>' + myP.map(function (r) { return '<div class="evr link" data-a="open" data-id="' + r.id + '"><span><b>' + esc(recTitle(r)) + '</b><small>' + esc(sec(r.sec) ? sec(r.sec).t : '') + ' · ' + fts(r.at) + '</small></span></div>'; }).join('') + '</div>' : '') +
    '<div class="card"><h3>' + I('grid') + 'أقسام المنصة</h3>' + groupTiles() + '</div>' +
    (t ? '' : '<div class="empty">' + I('info') + 'لم يُربط حسابك بملف معلمة بعد.</div>');
};

/* ---------- تقارير إضافية ---------- */
function meetReport(P) {
  var M = recs('meet').filter(function (r) { return inRange(r, P); }).sort(by(function (r) { return r.d.date || ''; })), T = teachers();
  REPX = M.map(function (r) { var o = {'الموضوع':r.d.title, 'التاريخ':r.d.date, 'النوع':r.d.type || ''}; T.forEach(function (t) { o[t.d.name] = (r.d.pr || {})[t.id] || 'غائبة'; }); return o; });
  return paperHead('تقرير الاجتماعات وسجل الحضور', P.l) +
    '<div class="pk"><div><b>' + M.length + '</b><small>اجتماع</small></div><div><b>' + sum(M.map(function (r) { return Object.keys(r.d.pr || {}).length; })) + '</b><small>حضور</small></div><div><b>' + M.filter(function (r) { return r.d.dec; }).length + '</b><small>محضر بقرارات</small></div></div>' +
    '<h4>سجل الحضور</h4>' + ptable(['المعلمة'].concat(M.map(function (r) { return fdate(r.d.date).split(' ').slice(0, 2).join(' '); })).concat(['النسبة']), T.map(function (t) { var n = M.filter(function (r) { return (r.d.pr || {})[t.id]; }).length; return [esc(t.d.name)].concat(M.map(function (r) { var ro = (r.d.pr || {})[t.id]; return ro ? (PRESENT.test(ro) ? '★ ' + esc(ro) : '✓') : '✗'; })).concat([M.length ? Math.round(n / M.length * 100) + '٪' : '—']); })) +
    '<h4>المحاضر والقرارات</h4>' + M.map(function (r) { return '<div class="pmin"><b>' + esc(r.d.title) + ' · ' + fdate(r.d.date) + '</b>' + (r.d.agenda ? '<p><u>جدول الأعمال:</u> ' + esc(r.d.agenda) + '</p>' : '') + (r.d.dec ? '<p><u>القرارات:</u> ' + esc(r.d.dec) + '</p>' : '') + (r.d.rec ? '<p><u>التوصية:</u> ' + esc(r.d.rec) + '</p>' : '') + '</div>'; }).join('');
}
function planReport(P) {
  var L = ['fieldplan', 'supplan', 'raise', 'goals'], rows = [];
  REPX = [];
  L.forEach(function (k) { recs(k).filter(function (r) { return inRange(r, P); }).forEach(function (r) { rows.push([esc(sec(k).t), esc(r.d.ptype || ''), esc(r.d.goal || ''), esc(r.d.st || '—'), pc(num(r.d.real)), esc(r.d.notes || '')]); REPX.push({'الخطة':sec(k).t, 'النوع':r.d.ptype || '', 'الهدف':r.d.goal || '', 'الحالة':r.d.st || '', 'نسبة التنفيذ':r.d.real || '', 'ملاحظات':r.d.notes || ''}); }); });
  var done = rows.filter(function (r) { return /منجز/.test(r[3]); }).length;
  return paperHead('تقرير تنفيذ الخطة', P.l) + '<div class="pk"><div><b>' + rows.length + '</b><small>هدف</small></div><div><b>' + done + '</b><small>منجز</small></div><div><b>' + (rows.length ? Math.round(done / rows.length * 100) + '٪' : '—') + '</b><small>نسبة التنفيذ</small></div></div>' + ptable(['الخطة', 'النوع', 'الهدف', 'الحالة', 'التنفيذ', 'ملاحظات المتابعة'], rows);
}
function annualReport(P) {
  var y = P.year || C('year'), m = yearMetrics(y), T = teachers();
  REPX = T.map(function (t) { var d = pfData(t.id, y); return {'المعلمة':t.d.name, 'الزيارات':d.visit.length, 'الإنماء':d.pd.length, 'الاجتماعات':d.meet.length, 'المبادرات':d.init.length, 'الإعلام':d.media.length}; });
  return paperHead('التقرير السنوي للمجال الثاني', 'العام الدراسي ' + y) +
    '<div class="pk">' + [['الزيارات والحصص', m.visits], ['متوسط الأداء', m.vl == null ? '—' : r1(m.vl) + ' / ٤'], ['متوسط النتائج', pc(m.res)], ['الإنماء المهني', m.pd], ['الاجتماعات', m.meet], ['المبادرات', m.init]].map(function (k) { return '<div><b>' + k[1] + '</b><small>' + k[0] + '</small></div>'; }).join('') + '</div>' +
    '<h4>أولًا: الهوية</h4><p><b>الرؤية:</b> ' + esc(idn('vision')) + '</p><p><b>الرسالة:</b> ' + esc(idn('mission')) + '</p>' +
    '<h4>ثانيًا: الأهداف الاستراتيجية</h4>' + ptable(['الهدف', 'المؤشر', 'المستهدف', 'المتحقق', 'الحالة'], recs('goals').filter(function (r) { return inY(r, y); }).map(function (r) { return [esc(r.d.goal), esc(r.d.ind || ''), pc(num(r.d.target)), pc(num(r.d.real)), esc(r.d.st || '—')]; })) +
    '<h4>ثالثًا: المؤشرات العامة</h4>' + ptable(['المؤشر', 'القيمة'], [['الرياضيات (متوسط)', pc(m.math)], ['العلوم (متوسط)', pc(m.sci)], ['نسبة الإتقان', pc(m.mast)], ['اكتمال التحضير', pc(m.prep)], ['ساعات الإنماء', m.pdh], ['لقاءات المجتمعات', m.plc], ['المنشورات', m.pulse], ['إنجازات المعلمات', m.tach]]) +
    '<h4>رابعًا: إنجاز المعلمات</h4>' + ptable(['المعلمة', 'الزيارات', 'الإنماء', 'الاجتماعات', 'المبادرات', 'الإعلام'], REPX.map(function (o) { return [esc(o['المعلمة']), o['الزيارات'], o['الإنماء'], o['الاجتماعات'], o['المبادرات'], o['الإعلام']]; })) +
    '<h4>خامسًا: المقارنة بالعام السابق</h4>' + (function () { var Y = yearsList(), i = Y.indexOf(y); if (i < 1) return '<p class="muted">لا يوجد عام سابق مسجل.</p>'; var p = yearMetrics(Y[i - 1]); return ptable(['المؤشر', Y[i - 1], y], [['الزيارات', p.visits, m.visits], ['متوسط النتائج', pc(p.res), pc(m.res)], ['الإنماء', p.pd, m.pd], ['الاجتماعات', p.meet, m.meet], ['المبادرات', p.init, m.init]]); })();
}
var _rep0 = VIEWS.reports;
VIEWS.reports = function (s) {
  var q = S.q.reports || {}, k = q.kind;
  if (k === 'pf' || k === 'meetr' || k === 'plan' || k === 'annual') {
    var h = _rep0(s); /* نستعمل نفس شريط التحكم ثم نستبدل الورقة */
    var per = q.per || 'year', P = periodOf(per), body;
    if (k === 'pf') body = q.t ? pfPaper(q.t, P.year || C('year')) : '<p class="muted">اختاري المعلمة.</p>';
    else if (k === 'meetr') body = meetReport(P); else if (k === 'plan') body = planReport(P); else body = annualReport(P);
    return h.replace(/<div id="paper" class="paper">[\s\S]*$/, '<div id="paper" class="paper">' + body + paperFoot() + '</div></div>');
  }
  return _rep0(s);
};

/* ---------- المساعد التربوي: أوضاع إضافية بقواعد داخلية ---------- */
var _asst0 = VIEWS.assistant;
VIEWS.assistant = function (s) {
  var q = S.q.assistant || {}, mode = q.mode || 'report';
  var modes = [['report', 'تقرير وتوصيات من البيانات'], ['goal', 'صياغة هدف إجرائي'], ['fb', 'تغذية راجعة لزيارة'], ['min', 'تلخيص محضر اجتماع'], ['res', 'تحليل نتائج اختبار']];
  var bar = '<div class="seg mseg">' + modes.map(function (m) { return '<button class="' + (mode === m[0] ? 'on' : '') + '" data-a="amode" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>';
  if (mode === 'report') return _asst0(s).replace('<div class="card">', bar + '<div class="card">');
  var ctl = '';
  if (mode === 'goal') ctl = '<div class="fg" id="agf"><div class="fi"><label>المهارة أو الموضوع</label><input name="sk" value="' + esc(q.sk || '') + '" placeholder="مثال: جمع الكسور"></div><div class="fi"><label>المادة</label><select name="sb">' + LISTS.sb.map(function (x) { return '<option' + (q.sb === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div><div class="fi"><label>الصف</label><select name="g">' + LISTS.g.map(function (x) { return '<option' + (q.g === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div><div class="fi"><label>النسبة الحالية ٪</label><input name="b" type="number" value="' + esc(q.b || '') + '"></div><div class="fi"><label>المستهدف ٪</label><input name="t" type="number" value="' + esc(q.t || '') + '"></div><div class="fi"><label>الموعد</label><select name="due"><option>نهاية الفصل الأول</option><option>نهاية الفصل الثاني</option><option>نهاية العام الدراسي</option></select></div></div>';
  else if (mode === 'fb') ctl = selF('rid', 'اختاري الزيارة أو الحصة', recs('visits').sort(by(function (r) { return r.d.date || ''; }, true)).map(function (r) { return {v:r.id, l:(r.d.vt || 'زيارة') + ' · ' + tname(r.tid) + ' · ' + fdate(r.d.date)}; }), q.rid, 'assistant');
  else if (mode === 'min') ctl = selF('rid', 'اختاري الاجتماع أو اللقاء', recs().filter(function (r) { return r.sec === 'meet' || r.sec === 'plc'; }).sort(by(function (r) { return r.d.date || ''; }, true)).map(function (r) { return {v:r.id, l:recTitle(r) + ' · ' + fdate(r.d.date)}; }), q.rid, 'assistant');
  else if (mode === 'res') ctl = selF('rid', 'اختاري نتيجة الاختبار', resRows().sort(by(function (r) { return r.d.date || ''; }, true)).map(function (r) { return {v:r.id, l:sec(r.sec).t + ' · ' + (r.d.sb || '') + ' · الصف ' + (r.d.g || '') + (r.d.cl ? '/' + r.d.cl : '') + ' · ' + tname(r.tid)}; }), q.rid, 'assistant');
  return head(s, '', 'مسودات تُبنى من بيانات المنصة وقواعد تربوية ثابتة؛ راجعيها وعدّليها قبل الاعتماد') + bar +
    '<div class="card"><div class="fbar">' + ctl + '<button class="btn gold" data-a="agen2">' + I('sparkle') + 'إنشاء المسودة</button></div>' +
    '<textarea id="adraft" class="draft" rows="16" placeholder="اختاري ثم اضغطي «إنشاء المسودة».">' + esc(q.draft2 || '') + '</textarea>' +
    '<div class="qa"><button class="btn" data-a="acopy">' + I('copy') + 'نسخ</button><button class="btn gold" data-a="asave">' + I('check') + 'حفظ في «أعمال المعلم الأول»</button></div>' +
    '<p class="note">' + I('shield') + 'يعمل داخل المنصة دون إرسال بيانات المعلمات أو الطلبة إلى أي خدمة خارجية ودون رسوم.</p></div>';
};
function asstDraft2(mode, q) {
  var L = [];
  if (mode === 'goal') {
    var sk = q.sk || 'المهارة المستهدفة', b = num(q.b), t = num(q.t), g = q.g || 'الرابع', sb = q.sb || 'الرياضيات', due = q.due || 'نهاية الفصل';
    L.push('صياغات مقترحة للهدف (' + sb + '، الصف ' + g + '):', '');
    L.push('١. هدف إجرائي قابل للقياس:', 'أن ترتفع نسبة إتقان طلبة الصف ' + g + ' لمهارة «' + sk + '» ' + (b != null ? 'من ' + b + '٪ ' : '') + 'إلى ' + (t != null ? t : 80) + '٪ بحلول ' + due + '، مقاسةً باختبار قصير مبني على جدول مواصفات.', '');
    L.push('٢. هدف إشرافي (لخطة المجال):', 'تمكين معلمات ' + sb + ' من توظيف استراتيجيات التعلم النشط والتقويم التكويني في تدريس «' + sk + '»، ومتابعة الأثر عبر زيارتين صفيتين ونتائج الأسئلة القصيرة قبل ' + due + '.', '');
    L.push('٣. مؤشر الأداء:', 'نسبة الطلبة الذين يحققون ' + (t != null ? t : 80) + '٪ فأكثر في مهارة «' + sk + '» · خط الأساس ' + (b != null ? b + '٪' : '(يُحدد من الاختبار التشخيصي)') + ' · المستهدف ' + (t != null ? t : 80) + '٪.', '');
    L.push('٤. إجراءات مقترحة:', '- اختبار تشخيصي قصير وتحليل الأخطاء الشائعة.', '- خطة علاجية لمجموعات صغيرة وأنشطة إثرائية للمجيدين.', '- حصة تطبيقية لمعلمة متمكنة يحضرها الفريق، ثم لقاء مجتمع مهني لتبادل الخبرة.', '- اختبار بعدي وقياس الأثر وتوثيقه في المنصة.');
  } else if (mode === 'fb') {
    var r = D.rec[q.rid]; if (!r) return 'اختاري الزيارة أولًا.';
    var lvF = fieldsOf(sec('visits')).filter(function (x) { return x.t === 'lv'; }), hi = lvF.filter(function (x) { return lvNum(r.d[x.k]) >= 3; }), lo = lvF.filter(function (x) { var v = lvNum(r.d[x.k]); return v != null && v < 3; });
    L.push('تغذية راجعة: ' + (r.d.vt || 'زيارة صفية') + ' · ' + tname(r.tid) + ' · ' + fdate(r.d.date), (r.d.lesson ? 'الدرس: ' + r.d.lesson : ''), '');
    L.push('الأستاذة الفاضلة ' + tname(r.tid) + '، شكرًا لكِ على الحصة' + (r.d.lesson ? ' «' + r.d.lesson + '»' : '') + ' وما بذلتِه من جهد.', '');
    L.push('ما تميّزت به الحصة:'); (hi.length ? hi.map(function (x) { return '- ' + x.l + ' (' + LISTS.lv[lvNum(r.d[x.k]) - 1] + ').'; }) : ['- ' + (r.d.str || 'الالتزام والحرص على تعلم الطلبة.')]).forEach(function (x) { L.push(x); }); if (r.d.str && hi.length) L.push('- ' + r.d.str);
    L.push('', 'فرص للتطوير:'); (lo.length ? lo.map(function (x) { return '- ' + x.l + ': ' + (REC_LIB[x.k] || 'وضع خطة قصيرة ومتابعتها.'); }) : ['- ' + (r.d.dev || 'الاستمرار على المستوى نفسه ونقل الممارسة إلى الزميلات.')]).forEach(function (x) { L.push(x); }); if (r.d.dev && lo.length) L.push('- ' + r.d.dev);
    L.push('', 'الخطوة التالية: ' + (r.d.fdate ? 'متابعة بتاريخ ' + fdate(r.d.fdate) + '.' : 'تحديد موعد متابعة خلال أسبوعين.'), '', 'مع خالص التقدير،', C('ownerTitle') + (C('owner') ? ' ' + C('owner') : ''));
  } else if (mode === 'min') {
    var m = D.rec[q.rid]; if (!m) return 'اختاري الاجتماع أولًا.';
    var txt = [m.d.minutes, m.d.agenda, m.d.dec, m.d.out, m.d.q, m.d.apply].filter(Boolean).join('\n'), sent = txt.split(/[\n.؛!؟]+/).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 6; });
    var dec = sent.filter(function (x) { return /(قرر|اتفق|تقرر|اعتماد|يتم|سيتم|تكليف|تُكلف|تكلف|توصي|نوصي|الالتزام|ضرورة)/.test(x); });
    var pk = m.d.pr ? Object.keys(m.d.pr) : [];
    L.push('ملخص: ' + recTitle(m) + ' · ' + fdate(m.d.date), '');
    L.push('الحضور (' + pk.length + '): ' + (pk.map(function (k) { return tname(k) + (PRESENT.test(m.d.pr[k]) ? ' (' + m.d.pr[k] + ')' : ''); }).join('، ') || '—') + (m.d.absent ? '\nالغياب: ' + m.d.absent : ''), '');
    if (m.d.agenda) { L.push('محاور النقاش:'); String(m.d.agenda).split(/\n|،/).map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (x, i) { L.push((i + 1) + '. ' + x); }); L.push(''); }
    L.push('أبرز القرارات والتوصيات:'); (dec.length ? dec : sent.slice(0, 4)).slice(0, 8).forEach(function (x, i) { L.push((i + 1) + '. ' + x + '.'); });
    if (!sent.length) L.push('(لم يُكتب نص المحضر بعد؛ أضيفيه في حقل «المحضر» ليُلخَّص.)');
    L.push('', 'المتابعة: ' + (m.d.next ? 'الاجتماع القادم ' + fdate(m.d.next) + '.' : 'يُحدد موعد المتابعة.') + (m.d.rec ? '\nالتوصية المسجلة: ' + m.d.rec : ''));
  } else if (mode === 'res') {
    var x = D.rec[q.rid]; if (!x) return 'اختاري النتيجة أولًا.';
    var a = num(x.d.avg), ms = num(x.d.mast), sk = parseSk(x), ord = sk.ord.map(function (k) { return {k:k, v:sk.o[k]}; }).sort(by(function (o) { return o.v; }));
    L.push('تحليل: ' + sec(x.sec).t + ' · ' + (x.d.sb || '') + ' · الصف ' + (x.d.g || '') + (x.d.cl ? '/' + x.d.cl : '') + ' · ' + tname(x.tid), '');
    L.push('- عدد الطلبة: ' + (x.d.n || '—') + '، المتوسط: ' + pc(a) + '، نسبة الإتقان: ' + pc(ms) + '.');
    if (a != null) L.push('- ' + (a >= +C('target') ? 'تحقق المستهدف (' + C('target') + '٪).' : 'دون المستهدف (' + C('target') + '٪) بفارق ' + r1(C('target') - a) + ' نقطة.'));
    var same = resRows().filter(function (r) { return r.id !== x.id && r.d.g === x.d.g && r.d.sb === x.d.sb && r.sec === x.sec; }); if (same.length) L.push('- متوسط الشعب الأخرى في الصف نفسه: ' + pc(wavg(same, 'avg')) + '.');
    if (ord.length) { L.push('- أقل المهارات إتقانًا: ' + ord.slice(0, 3).map(function (o) { return o.k + ' (' + o.v + '٪)'; }).join('، ') + '.'); L.push('- أعلى المهارات: ' + ord.slice(-2).reverse().map(function (o) { return o.k + ' (' + o.v + '٪)'; }).join('، ') + '.'); }
    if (x.d.err) L.push('- الأخطاء الشائعة: ' + x.d.err);
    L.push('', 'التوصيات المقترحة:');
    var k = 1; if (ord.length) L.push((k++) + '. خطة علاجية قصيرة لمهارة «' + ord[0].k + '» في مجموعات صغيرة، ثم سؤال قصير بعدي.'); if (a != null && a < +C('target')) L.push((k++) + '. تكثيف التقويم التكويني (بطاقات الخروج) ومتابعة الطلبة دون ٥٠٪ فرديًا.'); L.push((k++) + '. نقل الممارسات الناجحة في المهارات الأعلى عبر لقاء مجتمع تعلم مهني.'); L.push((k++) + '. توثيق الأثر في «الخطط العلاجية» ومقارنة النتيجة بعد أسبوعين.');
  }
  return L.join('\n');
}

/* ---------- الأحداث الإضافية ---------- */
Object.assign(ACT, {
  idnedit:function () { idnEdit(); },
  goalsug:function () { GOALS_SUG.forEach(function (g) { saveRec({sec:'goals', d:{goal:g[0], dom:g[1], ind:g[2], target:g[3], st:'قيد التنفيذ'}}, true); }); toast('اعتُمدت الأهداف المقترحة؛ عدّليها كما تشائين'); },
  reqok:function (b, id) { reqApprove(id); },
  reqno:function (b, id) { var r = D.req[id]; confirmBox('رفض طلب ' + esc(r.name) + '؟', function () { col('req').doc(id).update({st:'rejected', dec:Date.now()}).then(function () { toast('رُفض الطلب'); logA('رفض انضمام', 'settings', id, r.name); }); }); },
  notiperm:function () { if (!('Notification' in window)) return toast('المتصفح لا يدعم الإشعارات', 1); Notification.requestPermission().then(function (p) { toast(p === 'granted' ? 'فُعّلت الإشعارات على هذا الجهاز' : 'لم تُفعَّل الإشعارات', p !== 'granted'); if (p === 'granted') sysNotify(C('short'), 'ستصلك هنا أسماء من يدخل المنصة وطلبات الانضمام.'); renderView(); }); },
  pfpdf:function (b, id) { var y = hashY(); paperOut(pfPaper(id, y), 'waha-portfolio-' + y); },
  pfxls:function (b, id) { var y = hashY(); saveXls([{name:tname(id), rows:pfXlsRows(id, y)}], 'waha-portfolio-' + y); },
  pfxlsall:function () { var y = curY(); saveXls(teachers().map(function (t) { return {name:t.d.name, rows:pfXlsRows(t.id, y)}; }), 'waha-portfolios-' + y); },
  mypdf:function () { var y = hashY(); paperOut(annualReport({year:y, l:'العام ' + y}), 'waha-annual-' + y); },
  ycxls:function () { saveXls([{name:'المقارنة بين الأعوام', rows:yearsList().map(function (y) { var m = yearMetrics(y); return {'العام':y, 'السجلات':m.all, 'الزيارات':m.visits, 'متوسط الأداء':m.vl == null ? '' : r1(m.vl), 'متوسط النتائج':m.res == null ? '' : r1(m.res), 'الإنماء':m.pd, 'الاجتماعات':m.meet, 'المجتمعات':m.plc, 'المبادرات':m.init, 'المنشورات':m.pulse}; })}], 'waha-years'); },
  yclose:function () { var y = C('year'), n = nextYear(y); confirmBox('إغلاق العام الدراسي ' + y + ' وأرشفة أعماله؟ تبقى كل السجلات محفوظة للاطلاع والطباعة، ويبدأ العام ' + n + '.', function () { var Y = yearsList(); if (Y.indexOf(n) < 0) Y.push(n); saveCfg({closed:(D.cfg.closed || []).concat([y]), year:n, years:Y.sort(), sem:'الأول'}); logA('إغلاق عام دراسي', 'archive', '', y); S.F.y = ''; }); },
  yopen:function (b, id, s, v) { confirmBox('إعادة فتح العام ' + v + ' للتعديل؟', function () { saveCfg({closed:(D.cfg.closed || []).filter(function (x) { return x !== v; })}); }); },
  yadd:function () { var v = prompt('العام الدراسي (مثال: 2023-2024)'); if (!v) return; v = v.trim().replace(/\s*[\/\-–]\s*/, '-'); if (!/^\d{4}-\d{4}$/.test(v)) return toast('اكتبيه بالصيغة 2023-2024', 1); var Y = yearsList(); if (Y.indexOf(v) < 0) Y.push(v); saveCfg({years:Y.sort()}); },
  ygo:function (b, id, s, v) { S.F.y = v === C('year') ? '' : v; location.hash = '#/all'; renderView(); toast('تعرض المنصة الآن أعمال العام ' + v); },
  amode:function (b, id, s, v) { (S.q.assistant = S.q.assistant || {}).mode = v; S.q.assistant.draft2 = ''; renderView(); },
  agen2:function () { var q = S.q.assistant = S.q.assistant || {}; $$('#agf [name]').forEach(function (e) { q[e.name] = e.value; }); q.draft2 = asstDraft2(q.mode, q); renderView(); }
});
