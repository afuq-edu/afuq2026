/* =====================================================================
   منصة أعمال المعلم الأول · مدرسة واحة العلم (١–٤) · المجال الثاني: الرياضيات والعلوم · النواة
   ---------------------------------------------------------------------
   البيانات: Firebase (najm-alusbu-8613). مستند لكل سجل في waha_rec مع onSnapshot،
   فلا تُكتب حالة كاملة فوق أخرى، والجهاز الجديد يقرأ من السحابة ولا يرفع شيئًا.
   العرض التجريبي ?demo=1 يعمل على مجموعات wahad_ منفصلة ببيانات افتراضية.
   ===================================================================== */
'use strict';
var FB = {apiKey:"AIzaSyD36s5fxlmZG81sKmpcdBJM8OrTXd0_tYo",authDomain:"najm-alusbu-8613.firebaseapp.com",projectId:"najm-alusbu-8613",storageBucket:"najm-alusbu-8613.firebasestorage.app",messagingSenderId:"133814050788",appId:"1:133814050788:web:74fba9d603434670fb31f1"};
var Q = location.search, EMU = /[?&]emu=1/.test(Q), DEMO = /[?&]demo=1/.test(Q);
if (EMU) FB = Object.assign({}, FB, {projectId:'demo-waha'});
var P = DEMO ? 'wahad_' : 'waha_', DOM = DEMO ? 'wahad.ofuq.team' : 'waha.ofuq.team', ADMIN_U = 'admin';
var ADMIN_EMAIL = ADMIN_U + '@' + DOM;
/* النسخة المنشورة مشفّرة بكلمة مرور الصفحة؛ كلمة الحساب تُحقن عند البناء فتدخل المعلم الأول تلقائيًا بلا اسم مستخدم */
/* لا قفل صفحة: الحماية بالحسابات وقواعد الخادم (طلب انضمام ← موافقة المعلم الأول) */
var AUTO = false, AUTO_PW = '';
var DEMO_PW = {admin:'waha-demo', mona:'mona-demo', idara:'idara-demo', zaira:'zaira-demo'};
var DEF = {platform:'منصة أعمال المعلم الأول', short:'أعمال المعلم الأول', school:'مدرسة واحة العلم (١–٤)', field:'المجال الثاني: الرياضيات والعلوم',
  owner:'', ownerTitle:'المعلم الأول', role2:'المجال الثاني', year:'2026-2027', years:['2024-2025', '2025-2026', '2026-2027'], sem:'الأول', target:80, logo:'img/logo-mark.png', logoS:'img/logo-school.png', logo2:'img/logo-2040.png', logoM:'img/logo-moe.png'};

/* ---------- أدوات ---------- */
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function nid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function td(off) { var d = new Date(); if (off) d.setDate(d.getDate() + off); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function fdate(s) { if (!s) return '—'; var p = String(s).split('-'); if (p.length < 3) return s; return +p[2] + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0]; }
function fts(ms) { if (!ms) return '—'; var d = new Date(ms); return fdate(d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())) + ' · ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
function r1(v) { return Math.round(v * 10) / 10; }
function pc(v) { return v == null || !isFinite(v) ? '—' : r1(v) + '٪'; }
function num(v) { var x = parseFloat(String(v == null ? '' : v).replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }).replace('٫', '.')); return isFinite(x) ? x : null; }
function avg(a) { a = a.filter(function (x) { return x != null && isFinite(x); }); return a.length ? a.reduce(function (s, x) { return s + x; }, 0) / a.length : null; }
function sum(a) { return a.reduce(function (s, x) { return s + (+x || 0); }, 0); }
function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
function norm(s) { return String(s || '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ًٌٍَُِّْـ]/g, '').toLowerCase(); }
function by(f, desc) { return function (a, b) { var x = f(a), y = f(b); return (x < y ? -1 : x > y ? 1 : 0) * (desc ? -1 : 1); }; }
function cnt(arr, f) { var m = {}; arr.forEach(function (x) { var k = f(x); if (k == null || k === '') return; [].concat(k).forEach(function (kk) { m[kk] = (m[kk] || 0) + 1; }); }); return m; }
function toArabicDigits(root) {
  var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode:function (n) { var p = n.parentNode; return p && p.closest && p.closest('.nod,textarea,script,style,input') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; }});
  var n; while ((n = w.nextNode())) if (/[0-9]/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/[0-9]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'[c]; }).replace(/(\d)\.(\d)/g, '$1٫$2').replace(/([٠-٩])\.([٠-٩])/g, '$1٫$2');
}
function toast(m, bad) { var t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); } t.textContent = m; t.className = 'show' + (bad ? ' bad' : ''); toArabicDigits(t); clearTimeout(t._h); t._h = setTimeout(function () { t.className = ''; }, 3200); }

/* ---------- Firebase ---------- */
var auth, db, CLOUD = false;
try {
  firebase.initializeApp(FB); auth = firebase.auth(); db = firebase.firestore();
  if (EMU) { auth.useEmulator('http://127.0.0.1:9099'); db.useEmulator('127.0.0.1', 8080); }
  else db.enablePersistence({synchronizeTabs:true}).catch(function () {});
  CLOUD = true;
} catch (e) { console.warn('firebase', e); }
function col(n) { return db.collection(P + n); }
/* الدخول برقم الهاتف (أو اسم مستخدم للمعلم الأول): ٩٦٨٩١٢٣٤٥٦٧ و٩١٢٣٤٥٦٧ و+968 9123 4567 تعطي الحساب نفسه */
function normPhone(u) { var x = String(u || '').replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }).replace(/[\s\-+()]/g, ''); if (/^(00968|968)\d{8}$/.test(x)) x = x.slice(-8); return /^\d{6,15}$/.test(x) ? x : ''; }
function emailOf(u) { var ph = normPhone(u); return (ph ? 'p' + ph : String(u).trim().toLowerCase().replace(/\s+/g, '')) + '@' + DOM; }

/* ---------- الحالة ---------- */
var D = {rec:{}, users:{}, cfg:{}, srv:{}, resp:{}, files:{}, ack:{}, log:[], req:{}, fail:[]};
var S = {role:null, uid:null, me:null, tid:null, route:'dash', arg:null, q:{}, F:{s:'all', m:'all'}, ready:false, subs:[], online:navigator.onLine, pend:0};
addEventListener('online', function () { S.online = true; syncBadge(); });
addEventListener('offline', function () { S.online = false; syncBadge(); });
function C(k) { var v = D.cfg[k]; return v == null || v === '' ? DEF[k] : v; }
function isAdm() { return S.role === 'admin'; }
function isV() { return S.role === 'v'; }
function yearsList() { var y = [].concat(D.cfg.years || DEF.years); if (y.indexOf(C('year')) < 0) y.push(C('year')); recs().forEach(function (r) { if (r.y && y.indexOf(r.y) < 0) y.push(r.y); }); return y.sort(); }
function yClosed(y) { return (D.cfg.closed || []).indexOf(y || C('year')) >= 0; }
function canEditRec(r) { return canEdit() && !(r && yClosed(r.y)); }
/* كل المعلمات المرتبطات بالسجل: المعلمة المعنية + المشاركات بأدوارهن + المستفيدات/الحاضرات */
function tidsOf(sk, d, tid) {
  var t = {}; if (tid) t[tid] = 1;
  if (d.pr) Object.keys(d.pr).forEach(function (k) { if (d.pr[k]) t[k] = 1; });
  ['tcs', 'att'].forEach(function (k) { [].concat(d[k] || []).forEach(function (x) { if (x) t[x] = 1; }); });
  return Object.keys(t);
}
function canEdit() { return S.role === 'admin'; }

/* ---------- المخطط بعد تخصيصات المعلم الأول (قسم ٣٥) ---------- */
function secs() {
  var cs = D.cfg.secs || {}, add = D.cfg.custom || [];
  var all = SECTIONS.concat(add.map(function (c) { return Object.assign({custom:1}, c); })).map(function (s) {
    var o = cs[s.k] || {};
    return Object.assign({}, s, {t:o.t || s.t, g:o.g || s.g, hide:!!o.hide, ord:o.ord != null ? o.ord : (s.n || 50) + (s.custom ? 100 : 0)});
  });
  return all.sort(by(function (s) { return s.ord; }));
}
function sec(k) { return secs().filter(function (s) { return s.k === k; })[0]; }
function fieldsOf(s) {
  if (!s) return [];
  var o = (D.cfg.secs || {})[s.k] || {}, lbl = o.lbl || {}, hid = o.hf || {};
  var f = (s.f || []).concat(s.rec ? REC_F : []).concat(o.add || []);
  return f.filter(function (x) { return !hid[x[0]]; }).map(function (x) { return {k:x[0], l:lbl[x[0]] || x[1], t:x[2], o:x[3], req:!!x[4], old:!!x[5]}; });
}
function optsOf(o) {
  if (o === 'tc') return teachers().map(function (t) { return {v:t.id, l:t.d.name}; });
  if (o === 'achfiles') return achFiles().map(function (x) { return {v:x.k, l:x.t}; });
  if (o === 'achtypes') return achTypes().map(function (x) { return {v:x, l:x}; });
  if (o === 'secs') return secs().filter(function (s) { return s.f; }).map(function (s) { return {v:s.k, l:s.t}; });
  var a = Array.isArray(o) ? o : LISTS[o] || [];
  return a.map(function (x) { return {v:x, l:x}; });
}
function teachers() { return recs('teachers').sort(by(function (t) { return t.d.name || ''; })); }
function tname(id) { var t = D.rec[id]; return t ? t.d.name : (id ? '—' : ''); }
function recs(k) { return Object.keys(D.rec).map(function (i) { return D.rec[i]; }).filter(function (r) { return !k || r.sec === k; }); }

/* ---------- مساعدات السجل ---------- */
function recTitle(r) {
  var s = sec(r.sec), f = fieldsOf(s), d = r.d || {};
  if (r.sec === 'teachers') return d.name || '—';
  if (r.sec === 'subjplan') return (d.title || 'خطة ' + (d.sb || '')) + ' · الصف ' + (d.g || '');
  if (r.sec === 'myeval') return 'تقييمي · البند ' + (d.it || '');
  var t = f.filter(function (x) { return x.t === 't' && x.req && d[x.k]; })[0] || f.filter(function (x) { return (x.t === 't') && d[x.k]; })[0];
  var tc = r.tid ? tname(r.tid) : '';
  if (t) return d[t.k] + (tc && t.k !== 'name' ? ' · ' + tc : '');
  return (tc || (s ? s.t : '')) + (recDate(r) ? ' · ' + fdate(recDate(r)) : '');
}
function recDate(r) { var f = fieldsOf(sec(r.sec)).filter(function (x) { return x.t === 'd' && x.k !== 'rdue'; })[0]; return f ? (r.d || {})[f.k] || '' : ''; }
function fmtVal(f, v) {
  if (v == null || v === '' || (Array.isArray(v) && !v.length)) return '—';
  switch (f.t) {
    case 'tc': return esc(tname(v));
    case 'pr': var pk = v && typeof v === 'object' ? Object.keys(v) : []; return pk.length ? pk.map(function (k) { return '<span class="chip prc">' + esc(tname(k) || '—') + ' · <b>' + esc(v[k]) + '</b></span>'; }).join(' ') : '—';
    case 'ck': return ckHTML(v);
    case 'm': var op = optsOf(f.o); return esc([].concat(v).map(function (x) { var o = op.filter(function (y) { return y.v === x; })[0]; return o ? o.l : x; }).join('، '));
    case 'y': return v === true || v === 'نعم' ? 'نعم' : 'لا';
    case 'lv': return chip(LISTS.lv[(+v || 1) - 1] || v);
    case 'p': return pc(num(v));
    case 'd': return fdate(v);
    case 'u': return '<a href="' + esc(v) + '" target="_blank" rel="noopener" class="nod">' + I('link') + 'فتح الرابط</a>';
    case 's': if (f.o === 'achfiles') { var af = achFiles().filter(function (x) { return x.k === v; })[0]; return chip(af ? af.t : v); } return chip(v);
    case 'ta': return esc(v).replace(/\n/g, '<br>');
    default: return esc(v);
  }
}
function tone(v) {
  v = String(v || '');
  if (/^(منجز|مكتمل|وفق الخطة|متقدمة|منفذة|منفذ|معتمد|ممتاز|متقدم|متمكن|مغلقة بتحسن|نُفذ|تم قياس الأثر|موافق|مقروءة|معتمدة)/.test(v)) return 'ok';
  if (/^(قيد|جيد|نامٍ|مجدول|جديدة?|مفتوحة|مرحلي|بانتظار)/.test(v)) return 'mid';
  if (/^(متأخر|لم|غير|بحاجة|يحتاج|مؤجل|مرفوض)/.test(v)) return 'low';
  return '';
}
function chip(v) { return v == null || v === '' ? '—' : '<span class="chip ' + tone(v) + '">' + esc(v) + '</span>'; }
function inPeriod(r) {
  var F = S.F, y = C('year');
  if (F.y !== 'all' && (r.y || y) !== (F.y || y)) return false;
  if (F.s !== 'all' && (r.s || '') !== F.s) return false;
  if (F.m !== 'all') { var dd = recDate(r); if (!dd || dd.slice(5, 7) !== F.m) return false; }
  return true;
}
function vrecs(k) { return recs(k).filter(inPeriod); }
function isLate(due, st) { return due && due < td() && !/^(منجز|منفذة|تم قياس الأثر|مكتمل|مغلقة|نُفذ|منفذ)/.test(st || ''); }
function lvNum(v) { var n = +v; return n >= 1 && n <= 4 ? n : null; }

/* ---------- الكتابة (سجل واحد في كل مرة) ---------- */
function stamp(o) { o.ut = Date.now(); return o; }
function saveRec(r, quiet) {
  var s = sec(r.sec), isNew = !r.id, id = r.id || nid(), d = r.d || {};
  var tid = r.sec === 'teachers' ? id : (d.tc || r.tid || '');
  var vis = s && s.vis ? s.vis : 'admin';
  if (vis === 'teacher' && !tid) vis = 'admin';
  var o = {sec:r.sec, d:d, tid:tid || '', vis:r.vis || vis, st:r.st || 'ok', by:r.by || S.uid, at:r.at || Date.now(), y:r.y || C('year'), s:r.s || C('sem')};
  o.tids = r.st === 'pending' && S.role === 't' ? [S.tid] : tidsOf(r.sec, d, o.tid);
  ['t_st', 't_note', 't_ev', 't_at'].forEach(function (k) { if (r[k] != null) o[k] = r[k]; });
  stamp(o);
  var ch = isNew ? null : recDiff(D.rec[id] && D.rec[id].d !== d ? D.rec[id] : null, o);
  D.rec[id] = Object.assign({id:id}, o); scheduleRender();
  return col('rec').doc(id).set(o).then(function () { logA(isNew ? 'إضافة' : 'تعديل', o.sec, id, recTitle(D.rec[id] || Object.assign({id:id}, o)), ch && ch.length ? {ch:ch} : null); if (!quiet) toast(isNew ? 'حُفظ وأُرسل إلى كل الأجهزة' : 'حُفظ التعديل'); return id; })
    .catch(function (e) { toast('تعذّر الحفظ: ' + (e.code || e.message), 1); throw e; });
}
/* ما الذي تغيّر بين نسختين من السجل: يُحفظ في سجل التعديلات (الحقل، القيمة قبل، القيمة بعد) */
function recDiff(a, b) {
  if (!a || !a.d) return null;
  var out = [], plain = function (x, v) { if (v == null || v === '') return '—'; return String(fmtVal(x, v)).replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').slice(0, 120); };
  if ((a.y || '') !== (b.y || '')) out.push({f:'العام الدراسي', a:a.y || '—', b:b.y || '—'});
  fieldsOf(sec(b.sec)).forEach(function (x) { var v0 = a.d[x.k], v1 = b.d[x.k]; if (JSON.stringify(v0 == null ? '' : v0) !== JSON.stringify(v1 == null ? '' : v1)) out.push(x.k === 'studs' ? {f:x.l, a:v0 ? 'أسماء (محجوبة هنا)' : '—', b:v1 ? 'أسماء (محجوبة هنا)' : '—'} : {f:x.l, a:plain(x, v0), b:plain(x, v1)}); });
  if (JSON.stringify(a.d.ev || []) !== JSON.stringify(b.d.ev || [])) out.push({f:'المرفقات', a:(a.d.ev || []).length + '', b:(b.d.ev || []).length + ''});
  return out.slice(0, 14);
}
function delRec(id) {
  var r = D.rec[id]; if (!r) return Promise.resolve();
  var t = recTitle(r); delete D.rec[id]; scheduleRender();
  return col('rec').doc(id).delete().then(function () { logA('حذف', r.sec, id, t); toast('حُذف'); }).catch(function (e) { toast('تعذّر الحذف: ' + e.code, 1); });
}
function patchRec(id, o) { var r = D.rec[id]; if (r) Object.assign(r, o); scheduleRender(); return col('rec').doc(id).update(stamp(o)).catch(function (e) { toast('تعذّر الحفظ: ' + e.code, 1); }); }
function logA(a, s, rid, t, x) { if (!S.uid) return; col('log').add(Object.assign({a:a, sec:s || '', rid:rid || '', t:String(t || '').slice(0, 140), by:S.uid, who:S.me ? S.me.name : 'المعلم الأول', at:Date.now()}, x || {})).catch(function () {}); }
function devName() { var u = navigator.userAgent; return (/iPhone|iPad/.test(u) ? 'iPhone/iPad' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'جهاز') + (matchMedia('(display-mode: standalone)').matches ? ' · تطبيق' : ' · متصفح'); }
function saveCfg(o) { Object.assign(D.cfg, o); scheduleRender(); return col('cfg').doc('main').set(o, {merge:true}).then(function () { toast('حُفظت الإعدادات'); logA('إعدادات', 'custom', '', Object.keys(o).join('، ')); }).catch(function (e) { toast('تعذّر الحفظ: ' + e.code, 1); }); }

/* ---------- الاشتراكات (مزامنة حية) ---------- */
function unsubAll() { S.subs.forEach(function (u) { try { u(); } catch (e) {} }); S.subs = []; }
function listen(q, key, mapFn) {
  S.subs.push(q.onSnapshot({includeMetadataChanges:true}, function (snap) {
    snap.docChanges().forEach(function (ch) {
      var x = Object.assign({id:ch.doc.id}, ch.doc.data());
      if (ch.type === 'removed') delete D[key][ch.doc.id]; else D[key][ch.doc.id] = mapFn ? mapFn(x) : x;
    });
    S.pend = snap.metadata.hasPendingWrites ? 1 : 0; S.fromCache = snap.metadata.fromCache;
    S.ready = true; syncBadge(); scheduleRender();
  }, function (e) { console.warn(key, e.code); S.ready = true; scheduleRender(); }));
}
function subscribe() {
  unsubAll();
  S.subs.push(col('cfg').doc('main').onSnapshot(function (d) { D.cfg = d.exists ? d.data() : {}; scheduleRender(); }, function () {}));
  if (S.role === 'admin') {
    listen(col('rec'), 'rec'); listen(col('users'), 'users'); listen(col('srv'), 'srv'); listen(col('resp'), 'resp'); listen(col('file'), 'files'); listen(col('ack'), 'ack');
    listen(col('req'), 'req');
    S.subs.push(col('log').orderBy('at', 'desc').limit(400).onSnapshot(function (q) { D.log = q.docs.map(function (d) { return d.data(); }); if (window.watchLog) watchLog(); scheduleRender(); }, function () {}));
    S.subs.push(col('fail').orderBy('at', 'desc').limit(150).onSnapshot(function (q) { D.fail = q.docs.map(function (d) { return d.data(); }); scheduleRender(); }, function () {}));
  } else if (S.role === 'm') {
    listen(col('rec').where('vis', 'in', ['teacher', 'all']), 'rec'); listen(col('srv'), 'srv');
    listen(col('users'), 'users');
  } else if (S.role === 'v') {
    listen(col('rec').where('vis', '==', 'all'), 'rec');
  } else {
    listen(col('rec').where('vis', '==', 'all'), 'rec');
    listen(col('rec').where('tids', 'array-contains', S.tid || '-').where('vis', '==', 'teacher'), 'rec');
    listen(col('srv').where('st', '==', 'open'), 'srv');
    listen(col('ack').where('uid', '==', S.uid), 'ack');
    listen(col('file').where('by', '==', S.uid), 'files');
  }
}
function syncBadge() {
  var b = $('#sync'); if (!b) return;
  var s = !S.online ? ['off', 'بلا اتصال: يُحفظ على الجهاز ويُرسل عند عودة الشبكة'] : S.pend ? ['mid', 'جارٍ الإرسال…'] : ['ok', 'متزامنة مع كل الأجهزة'];
  b.className = 'sync ' + s[0]; b.title = s[1]; b.innerHTML = '<i></i><span>' + (s[0] === 'ok' ? 'متصل ومحفوظ' : s[1].split(':')[0]) + '</span>';
}

/* ---------- الدخول ---------- */
function doLogin(u, p) {
  u = String(u || '').trim(); if (!u || !p) return Promise.reject({code:'empty'});
  return auth.signInWithEmailAndPassword(emailOf(u), p).catch(function (e) {
    /* العرض التجريبي: يُنشأ حساب المعلم الأول التجريبي عند أول دخول */
    if (DEMO && u === ADMIN_U && p === DEMO_PW.admin && /user-not-found|invalid-credential|invalid-login/.test(e.code || '')) return auth.createUserWithEmailAndPassword(emailOf(u), p);
    /* محاولة دخول فاشلة: تُسجَّل ليراها المعلم الأول (بلا كلمة المرور) */
    if (/invalid|wrong|not-found/.test(e.code || '')) try { col('fail').add({u:String(u).slice(0, 40), at:Date.now(), dv:devName()}).catch(function () {}); } catch (er) {}
    throw e;
  });
}
function onUser(u) {
  unsubAll(); D = {rec:{}, users:{}, cfg:{}, srv:{}, resp:{}, files:{}, ack:{}, log:[], req:{}, fail:[]}; S.ready = false; S.pendingReq = null;
  if (!u) { S.role = null; S.uid = null; render(); return; }
  S.uid = u.uid;
  if (u.email === ADMIN_EMAIL) { S.role = 'admin'; S.me = {name:C('ownerTitle') + (C('owner') ? ' ' + C('owner') : ''), role:'admin'}; afterLogin(); return; }
  /* الحساب يعمل فقط بعد أن يوافق المعلم الأول؛ قبل ذلك تظهر شاشة الانتظار وتنتقل وحدها عند الموافقة */
  S.subs.push(col('users').doc(u.uid).onSnapshot(function (d) {
    var x = d.exists ? d.data() : null;
    if (x && x.on !== false) { if (S.role) return; unsubAll(); S.me = x; S.role = x.role === 'm' ? 'm' : x.role === 'v' ? 'v' : 't'; S.tid = x.tid || ''; afterLogin(); return; }
    if (x && x.on === false) { S.role = null; render(); waitScreen('off'); return; }
    col('req').doc(u.uid).get().then(function (r) { S.pendingReq = r.exists ? r.data() : null; S.role = null; render(); waitScreen(S.pendingReq ? (S.pendingReq.st === 'rejected' ? 'rejected' : 'pending') : 'none'); })
      .catch(function () { render(); waitScreen('none'); });
  }, function () { render(); waitScreen('none'); }));
}
function afterLogin() {
  subscribe(); if (!location.hash) location.hash = S.role === 't' ? '#/me' : '#/dash';
  route();
  if (!DEMO || S.role !== 'admin') logA('دخول', '', '', S.me ? S.me.name : '', {role:S.role, dv:devName(), ph:S.me && S.me.phone || ''});
  if (DEMO && S.role === 'admin' && window.demoSeedIfEmpty) setTimeout(demoSeedIfEmpty, 1200);
}

/* ---------- العرض ---------- */
var _rt = null;
function scheduleRender() { clearTimeout(_rt); _rt = setTimeout(function () { if (modalBusy()) { S.dirty = 1; return; } var a = document.activeElement; if (a && a.closest && a.closest('#view') && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.dataset.live == null) { S.dirty = 1; return; } renderView(); }, 160); }
function modalBusy() { return !!$('.mroot.form'); }
function route() {
  var h = location.hash.replace(/^#\/?/, '').split('/');
  var nr = h[0] || (S.role === 't' ? 'me' : 'dash'), na = h[1] ? decodeURIComponent(h[1]) : null, moved = nr !== S.route || na !== S.arg;
  S.route = nr; S.arg = na;
  render(); if (moved && nr !== 'search') scrollTo(0, 0);
}
addEventListener('hashchange', function () { if (S.role) route(); });
function render() {
  var app = $('#app');
  if (!S.role) { app.innerHTML = loginHTML(); app.className = 'login-mode'; toArabicDigits(app); return; }
  if (!$('#shell')) { app.className = ''; app.innerHTML = shellHTML(); }
  drawMenu(); renderView();
}
function menuSecs() {
  var all = secs().filter(function (s) { return !s.hide || isAdm(); });
  if (S.role === 'admin') return all;
  var noStaff = /^(settings|custom|assistant|archive|myfile|myworks|myeval|tdone|center)$/;
  if (S.role === 'm') return all.filter(function (s) { return !s.hide && !noStaff.test(s.k) && s.vis !== 'admin'; });
  if (S.role === 'v') return all.filter(function (s) { return !s.hide && !noStaff.test(s.k) && s.vis !== 'admin' && s.vis !== 'teacher' && !/^(teachers|npf|support|tasks|surveys|pfs|compare|yearcmp|reports|suggest)$/.test(s.k); });
  var allowT = {cal:1, identity:1, npf:1, tasks:1, bulletin:1, needs:1, evidence:1, suggest:1, pulse:1, pfs:1, teachers:1, support:1, visits:1, fieldplan:1, subjplan:1, raise:1, swork:1, noor:1, nbook:1, plc:1, circle:1};
  return all.filter(function (s) { return !s.hide && s.vis !== 'admin' && !noStaff.test(s.k) && (s.f && !s.special || allowT[s.k] || (s.res && s.f)); });
}
var GSHORT = {};
function curGroup() { if (S.route === 'g') return S.arg; if (/^(me|search|all|pf)$/.test(S.route)) return ''; if (S.route === 'teacher') return 'tfollow'; var s = sec(S.route); return s ? s.g : ''; }
function grpLink(gid) { if (gid === 'main') return S.role === 't' ? '#/me' : '#/dash'; return '#/g/' + gid; }
function navBadge() { var n = 0; if (isAdm()) { n += Object.keys(D.req).filter(function (k) { return D.req[k].st === 'pending'; }).length; n += window.unseenLogins ? unseenLogins() : 0; n += sum(['evidence', 'needs', 'suggest', 'tach', 'pd', 'plc', 'init', 'pulse'].map(function (k) { return recs(k).filter(function (r) { return r.st === 'pending'; }).length; })); } n += recs('tasks').filter(function (r) { return isLate(r.d.due, r.t_st) && (S.role !== 't' || r.tid === S.tid); }).length; return n; }
function drawMenu() {
  var m = $('#menu'); if (!m) return;
  var list = menuSecs(), cg = curGroup(), R0 = S.route, h = '', bd = navBadge();
  var L = S.role === 't' ? [['#/me', 'ملفي وأعمالي', R0 === 'me'], ['#/all', 'الأقسام', R0 === 'all' || R0 === 'g' || !!cg], ['#/pf/' + S.tid, 'إنجازاتي هذا العام', R0 === 'pf'], ['#/tasks', 'مهامي', R0 === 'tasks']]
    : [['#/dash', 'الرئيسية', R0 === 'dash'], ['#/all', 'الأقسام', R0 === 'all' || R0 === 'g' || (!!cg && R0 !== 'dash' && R0 !== 'center' && R0 !== 'pfs' && R0 !== 'reports')]].concat(S.role === 'v' ? [] : [['#/pfs', 'ملفات الإنجاز', R0 === 'pfs' || R0 === 'pf']]).concat(isAdm() ? [['#/center', 'المهام والتنبيهات', R0 === 'center', bd]] : S.role === 'm' ? [['#/reports', 'التقارير', R0 === 'reports']] : []);
  h = L.map(function (x) { return '<a href="' + x[0] + '" class="' + (x[2] ? 'on' : '') + '">' + esc(x[1]) + (x[3] ? '<b class="mbg">' + x[3] + '</b>' : '') + '</a>'; }).join('');
  m.innerHTML = h; toArabicDigits(m); fitNav();
  var bell = $('#bellb'); if (bell) { bell.querySelector('b').textContent = bd || ''; bell.classList.toggle('has', !!bd); toArabicDigits(bell); }
  var sn = $('#secnav'); if (!sn) return;
  var gl = list.filter(function (s) { return s.g === cg; });
  if (S.route === 'g' || !gl.length || gl.length < 2) { sn.innerHTML = ''; sn.className = 'secnav hide'; return; }
  sn.className = 'secnav';
  var gi = GROUPS.map(function (g) { return g[0]; }).indexOf(cg);
  sn.innerHTML = '<a href="#/g/' + cg + '" class="sn-all"><em class="gno">' + pad(gi + 1) + '</em>' + esc((GROUPS[gi] || [0, ''])[1]) + '</a>' + gl.map(function (s) {
    var badge = menuBadge(s.k);
    return '<a href="#/' + s.k + '" class="' + (S.route === s.k ? 'on' : '') + (s.hide ? ' hid' : '') + '">' + I(s.i || 'grid') + '<span>' + esc(s.t) + '</span>' + (badge ? '<b class="mbg">' + badge + '</b>' : '') + '</a>';
  }).join('');
  toArabicDigits(sn);
  var on = $('a.on', sn); if (on && on.scrollIntoView) { try { on.scrollIntoView({block:'nearest', inline:'center'}); } catch (e) {} }
}
function fitNav() { var t = $('.top'), m = $('#menu'); if (!t || !m) return; t.classList.remove('wrapnav'); if (m.scrollWidth > m.clientWidth + 2) t.classList.add('wrapnav'); }
addEventListener('resize', function () { clearTimeout(fitNav._t); fitNav._t = setTimeout(fitNav, 150); });
function gImg(g) { return /^(learn|stats|plan|repg|lib|hawiya)$/.test(g) ? 'desk' : /^(pdev|plcg|inits|visitg|tfollow)$/.test(g) ? 'science' : 'hero'; }
function groupView(gid) {
  var g = GROUPS.filter(function (x) { return x[0] === gid; })[0]; if (!g) return '<div class="empty">' + I('info') + 'المجموعة غير موجودة.</div>';
  var list = menuSecs().filter(function (s) { return s.g === gid; });
  if (list.length === 1) { location.replace('#/' + list[0].k); return ''; }
  var gi = GROUPS.indexOf(g), gd = GDESC[gid] || ['grid', ''];
  return '<div class="gbanner" style="--gimg:url(img/' + gImg(gid) + '.jpg)"><span class="gno big">' + pad(gi + 1) + '</span><div><h1>' + esc(g[1]) + '</h1><p>' + esc(gd[1]) + '</p></div></div>' +
    '<div class="mcards">' + list.map(function (s, i) {
      var n = s.f ? recs(s.k).filter(function (r) { return inPeriod(r) && (S.role !== 't' || r.vis === 'all' || (r.tids || [r.tid]).indexOf(S.tid) >= 0); }).length : null, bd = menuBadge(s.k);
      return '<a class="mcard' + (s.hide ? ' hid' : '') + '" href="#/' + s.k + '" style="animation-delay:' + (i * 40) + 'ms"><span class="n">' + I(s.i || 'grid') + '</span><h3>' + esc(s.t) + '</h3><div class="st"><span>' + (n == null ? 'أداة' : n + ' سجل') + (s.vis === 'admin' ? ' · سري' : '') + '</span>' + (bd ? '<b class="mbg">' + bd + '</b>' : I('back')) + '</div></a>';
    }).join('') + '</div>';
}
function menuBadge(k) {
  if (k === 'support') return allRecs().filter(function (x) { return isLate(x.due, x.st); }).length || '';
  if (k === 'tasks') return recs('tasks').filter(function (r) { return isLate(r.d.due, r.t_st) && (S.role !== 't' || r.tid === S.tid); }).length || '';
  if (k === 'evidence' && isAdm()) return recs('evidence').filter(function (r) { return r.st === 'pending'; }).length || '';
  if (k === 'needs' && isAdm()) return recs('needs').filter(function (r) { return r.st === 'pending'; }).length || '';
  if (isAdm() && /^(suggest|tach|pd|plc|init|pulse)$/.test(k)) return recs(k).filter(function (r) { return r.st === 'pending'; }).length || '';
  if (k === 'center' && isAdm()) return navBadge() || '';
  return '';
}
function shellHTML() {
  var y = C('year'), years = yearsList();
  return '<div id="shell"><header class="top"><div class="top-in">' +
      '<a class="brand" href="' + (S.role === 't' ? '#/me' : '#/dash') + '">' + logoHTML() + '<span>' + esc(C('short')) + '<small>' + esc(C('school')) + ' · ' + esc(C('role2')) + '</small></span></a>' +
      '<nav class="nav" id="menu"></nav><span class="sp"></span>' +
      (isAdm() ? '<a class="ic-btn bell" id="bellb" href="#/center" title="التنبيهات وطلبات الانضمام">' + I('bellring') + '<b></b></a>' : '') +
      '<button class="ic-btn" data-a="install" title="تثبيت كتطبيق">' + I('install') + '</button>' +
      '<button class="ic-btn" data-a="mode" title="ثيم المنصة">' + I('palette') + '</button>' +
      '<button class="who" data-a="out" title="تسجيل الخروج">' + I('user') + '<span>' + esc(S.me ? S.me.name : '') + '</span>' + I('out') + '</button>' +
    '</div></header>' +
    '<div class="subbar"><div class="sub-in"><div class="gsearch">' + I('search') + '<input id="gq" data-live placeholder="بحث شامل في كل الأقسام…" autocomplete="off"></div><button class="ic-btn ftog" data-a="ftog" title="تصفية حسب العام والفصل والشهر">' + I('filter') + '</button>' +
      '<div class="pf">' + I('filter') + '<select id="fy" title="العام الدراسي"><option value="">' + y + (yClosed(y) ? ' (مؤرشف)' : ' (الحالي)') + '</option>' + years.filter(function (k) { return k !== y; }).reverse().map(function (k) { return '<option value="' + k + '">' + k + (yClosed(k) ? ' (مؤرشف)' : '') + '</option>'; }).join('') + '<option value="all">كل الأعوام</option></select>' +
        '<select id="fs" title="الفصل"><option value="all">كل الفصول</option><option>الأول</option><option>الثاني</option></select>' +
        '<select id="fm" title="الشهر"><option value="all">كل الأشهر</option>' + MONTHS.map(function (m, i) { return '<option value="' + pad(i + 1) + '">' + m + '</option>'; }).join('') + '</select></div>' + (DEMO ? '<span class="demo-tag">عرض تجريبي</span>' : '') + '<span id="sync" class="sync"></span></div></div>' +
    '<main id="main"><nav id="secnav" class="secnav hide"></nav><section id="view"></section><p class="foot">' + esc(C('platform')) + ' · ' + esc(C('school')) + ' · ' + esc(C('field')) + '</p></main></div>';
}
function logoHTML(big) { var l = big && !D.cfg.logo ? DEF.logoS : C('logo'); return '<span class="logo' + (big ? ' big' : '') + '">' + (l ? '<img src="' + l + '" alt="شعار المدرسة">' : emblem()) + '</span>'; }
/* شعار رؤية عُمان ٢٠٤٠: صورة يرفعها المعلم الأول من الإعدادات، وإلا شارة نصية */
function visionHTML() { var l = C('logo2'); return '<span class="v2040">' + (l ? '<img src="' + l + '" alt="شعار رؤية عُمان ٢٠٤٠">' : '<b>عُمان</b><i>٢٠٤٠</i><small>رؤية</small>') + '</span>'; }
function renderView() {
  S.dirty = 0; var v = $('#view'); if (!v) return;
  var fy = $('#fy'); if (fy) { fy.value = S.F.y === undefined ? '' : (S.F.y === C('year') ? '' : S.F.y); $('#fs').value = S.F.s; $('#fm').value = S.F.m; }
  var k = S.route, s = sec(k), h;
  try {
    if (k === 'me') h = VIEWS.me();
    else if (k === 'all') h = VIEWS.all();
    else if (k === 'pf') h = VIEWS.pf(S.arg || S.tid);
    else if (k === 'search') h = searchView();
    else if (k === 'g') h = groupView(S.arg);
    else if (k === 'teacher') h = VIEWS.pf(S.arg);
    else if (!s) h = '<div class="empty">' + I('info') + 'القسم غير موجود.</div>';
    else if (s.special && VIEWS[s.special]) h = VIEWS[s.special](s);
    else if (s.res && VIEWS.tests) h = VIEWS.tests(s);
    else h = secView(s);
  } catch (e) { console.error(e); h = '<div class="empty">' + I('alert') + 'حدث خطأ في عرض القسم: ' + esc(e.message) + '</div>'; }
  if (h === v._h && v.childNodes.length) { syncBadge(); drawMenu(); return; } /* لا تغيير: لا إعادة رسم ولا وميض */
  v._h = h; var sc = v.scrollTop; v.innerHTML = h; v.scrollTop = sc;
  if (window.afterView) afterView(k);
  toArabicDigits(v); syncBadge(); drawMenu();
}
function head(s, extra, sub) {
  return '<div class="vh"><div class="vt">' + I(s.i || 'grid') + '<div><h1>' + esc(s.t) + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div></div><div class="va">' + (extra || '') + '</div></div>';
}

/* ---------- العرض العام لأي قسم: جدول + بحث + تصفية + إضافة + استيراد/تصدير ---------- */
function secView(s) {
  var f = fieldsOf(s), q = S.q[s.k] || {}, rows = vrecs(s.k);
  if (S.role === 't') rows = rows.filter(function (r) { return r.vis === 'all' || mineR(r); });
  var hasT = f.some(function (x) { return x.k === 'tc'; }), sel = f.filter(function (x) { return x.t === 's' && ['g', 'sb', 'st', 'type', 'phase', 'sem', 'tt', 'vt'].indexOf(x.k) >= 0; }).slice(0, 3);
  rows = rows.filter(function (r) {
    if (q.t && r.tid !== q.t && (r.d.tcs || []).indexOf(q.t) < 0) return false;
    for (var i = 0; i < sel.length; i++) if (q[sel[i].k] && r.d[sel[i].k] !== q[sel[i].k]) return false;
    if (q.q && norm(JSON.stringify(r.d) + recTitle(r)).indexOf(norm(q.q)) < 0) return false;
    return true;
  }).sort(by(function (r) { return recDate(r) || ''; }, true));
  var cols = f.filter(function (x) { return x.t !== 'ta' && x.t !== 'u' && x.t !== 'm' && x.k !== 'rdue' && x.k !== 'rpri'; }).slice(0, 6);
  if (s.rec && cols.every(function (x) { return x.k !== 'rst'; })) cols.push({k:'rst', l:'التوصية', t:'s'});
  var tools = ((canEdit() && !yClosed(S.F.y || C('year'))) || canAddT(s.k) ? '<button class="btn gold" data-a="add" data-s="' + s.k + '">' + I('plus') + 'إضافة</button>' : '') +
    (canEdit() ? '<button class="btn" data-a="imp" data-s="' + s.k + '">' + I('upload') + 'استيراد Excel</button>' : '') +
    '<button class="btn" data-a="xls" data-s="' + s.k + '">' + I('xls') + 'Excel</button><button class="btn" data-a="rep" data-s="' + s.k + '">' + I('print') + 'تقرير</button>';
  var filt = '<div class="fbar"><div class="fq">' + I('search') + '<input data-q="q" data-s="' + s.k + '" value="' + esc(q.q || '') + '" placeholder="بحث في القسم…"></div>' +
    (hasT && S.role !== 't' ? selF('t', 'كل المعلمات', optsOf('tc'), q.t, s.k) : '') +
    sel.map(function (x) { return selF(x.k, x.l + ': الكل', optsOf(x.o), q[x.k], s.k); }).join('') + '</div>';
  var stats = secStats(s, rows);
  var body = rows.length ? '<div class="tw cards"><table class="tb"><thead><tr>' + cols.map(function (c) { return '<th>' + esc(c.l) + '</th>'; }).join('') + '<th></th></tr></thead><tbody>' +
    rows.map(function (r) {
      return '<tr data-a="open" data-id="' + r.id + '"' + (r.st === 'pending' ? ' class="pend"' : '') + '>' + cols.map(function (c) { var v = r.d[c.k]; if (c.k === 'rst' && r.d.rec && !v) v = 'جديدة'; var h1 = c.k === 'rst' && !r.d.rec ? '—' : fmtVal(c, v); return '<td data-l="' + esc(c.l) + '"' + (h1 === '—' ? ' class="mt"' : '') + '>' + h1 + '</td>'; }).join('') +
        '<td class="ra">' + (r.st === 'pending' ? chip('بانتظار الاعتماد') : '') + (evOf(r).length ? '<span class="evc" title="شواهد">' + I('archive') + evOf(r).length + '</span>' : '') + I('back') + '</td></tr>';
    }).join('') + '</tbody></table></div>' : emptyBox(s);
  return head(s, tools, rows.length + ' سجل' + (S.F.m !== 'all' || S.F.s !== 'all' ? ' في الفترة المختارة' : '')) + stats + filt + body;
}
function canAddT(k) { return S.role === 't' && T_ADD.indexOf(k) >= 0 && !yClosed(); }
function mineR(r) { return r.tid === S.tid || (r.tids || []).indexOf(S.tid) >= 0; }
function selF(k, ph, opts, v, s) { return '<select data-q="' + k + '" data-s="' + s + '"><option value="">' + esc(ph) + '</option>' + opts.map(function (o) { return '<option value="' + esc(o.v) + '"' + (o.v === v ? ' selected' : '') + '>' + esc(o.l) + '</option>'; }).join('') + '</select>'; }
function emptyBox(s) { return '<div class="empty">' + I(s.i || 'grid') + '<b>لا توجد سجلات بعد</b><span>' + (canEdit() ? 'اضغطي «إضافة» لإدخال أول سجل، أو استوردي ملف Excel بنفس عناوين الحقول.' : 'ستظهر السجلات هنا عند إضافتها.') + '</span></div>'; }
function secStats(s, rows) {
  var f = fieldsOf(s), out = [];
  out.push(['السجلات', rows.length]);
  var tc = {}; rows.forEach(function (r) { if (r.tid) tc[r.tid] = 1; }); if (f.some(function (x) { return x.k === 'tc'; })) out.push(['المعلمات', Object.keys(tc).length]);
  var stf = f.filter(function (x) { return x.k === 'st' && x.t === 's'; })[0];
  if (stf) { var c = cnt(rows, function (r) { return r.d.st; }); Object.keys(c).slice(0, 4).forEach(function (k) { out.push([k, c[k], tone(k)]); }); }
  f.filter(function (x) { return x.t === 'p'; }).slice(0, 2).forEach(function (x) { var a = wavg(rows, x.k); if (a != null) out.push(['متوسط ' + x.l.replace(' %', '').replace('%', ''), pc(a)]); });
  var lv = f.filter(function (x) { return x.t === 'lv'; }); if (lv.length) { var a = avg(rows.map(function (r) { return avg(lv.map(function (x) { return lvNum(r.d[x.k]); })); })); if (a != null) out.push(['متوسط الأداء', r1(a) + ' من ٤']); }
  if (s.rec) { var late = rows.filter(function (r) { return r.d.rec && isLate(r.d.rdue, r.d.rst); }).length; out.push(['توصيات متأخرة', late, late ? 'low' : 'ok']); }
  return '<div class="kpis sm">' + out.map(function (o) { return '<div class="kpi ' + (o[2] || '') + '"><b>' + o[1] + '</b><small>' + esc(o[0]) + '</small></div>'; }).join('') + '</div>';
}
/* متوسط موزون بعدد الطلبة حين يوجد */
function wavg(rows, k) { var S1 = 0, N = 0; rows.forEach(function (r) { var v = num(r.d[k]); if (v == null) return; var n = num(r.d.n) || 1; S1 += v * n; N += n; }); return N ? S1 / N : null; }
function evOf(r) { return (r.d.ev || []).filter(function (id) { return D.rec[id]; }); }

/* ---------- عرض سجل ---------- */
function openRec(id) {
  var r = D.rec[id]; if (!r) return;
  var s = sec(r.sec), f = fieldsOf(s), d = r.d;
  var rows = f.filter(function (x) { return d[x.k] != null && d[x.k] !== '' && !(Array.isArray(d[x.k]) && !d[x.k].length); });
  var main = rows.filter(function (x) { return REC_F.every(function (y) { return y[0] !== x.k; }); });
  var recR = rows.filter(function (x) { return REC_F.some(function (y) { return y[0] === x.k; }); });
  var h = '<div class="dl">' + main.map(function (x) { return '<div class="' + (x.t === 'ta' || x.t === 'ck' || x.t === 'pr' ? 'w' : '') + '"><dt>' + esc(x.l) + '</dt><dd>' + fmtVal(x, d[x.k]) + '</dd></div>'; }).join('') + '</div>';
  if (r.sec === 'visits') h += visitBars(r);
  if (recR.length) h += '<h4 class="sh">' + I('hand') + 'التوصية والدعم</h4><div class="dl">' + recR.map(function (x) { return '<div class="' + (x.t === 'ta' ? 'w' : '') + '"><dt>' + esc(x.l) + '</dt><dd>' + fmtVal(x, d[x.k]) + '</dd></div>'; }).join('') + '</div>';
  if (r.t_st || r.t_note) h += '<h4 class="sh">' + I('user') + 'رد المعلمة</h4><div class="dl">' + (r.t_st ? '<div><dt>الحالة</dt><dd>' + chip(r.t_st) + '</dd></div>' : '') + (r.t_note ? '<div class="w"><dt>الملاحظة</dt><dd>' + esc(r.t_note) + '</dd></div>' : '') + '</div>';
  var ev = evOf(r).concat(r.t_ev || []).filter(function (x, i, a) { return D.rec[x] && a.indexOf(x) === i; });
  if (ev.length) h += '<h4 class="sh">' + I('archive') + 'الشواهد المرتبطة</h4>' + ev.map(evRow).join('');
  if (r.sec === 'evidence') h += evLinksHTML(r) + (r.d.fid ? '<p><button class="btn gold" data-a="dl" data-f="' + r.d.fid + '">' + I('download') + 'فتح/تنزيل الملف</button></p>' : '');
  if (r.sec === 'teachers') h += '<p><a class="btn gold" href="#/teacher/' + r.id + '" data-a="close">' + I('user') + 'الملف الإشرافي الكامل</a></p>';
  h += '<p class="meta">أُضيف ' + fts(r.at) + (r.ut && r.ut !== r.at ? ' · آخر تعديل ' + fts(r.ut) : '') + '</p>';
  var foot = '';
  if (canEdit() && yClosed(r.y)) foot = '<span class="muted">' + I('lock') + ' سجل من عام مؤرشف (' + esc(r.y) + '): للاطلاع فقط</span><button class="btn" data-a="prt" data-id="' + id + '">' + I('print') + 'طباعة</button>';
  else if (canEdit()) foot = (r.st === 'pending' ? '<button class="btn gold" data-a="approve" data-id="' + id + '">' + I('check') + 'اعتماد</button>' : '') + '<button class="btn gold" data-a="edit" data-id="' + id + '">' + I('edit') + 'تعديل</button><button class="btn" data-a="dup" data-id="' + id + '">' + I('copy') + 'نسخ</button><button class="btn" data-a="prt" data-id="' + id + '">' + I('print') + 'طباعة</button><button class="btn danger" data-a="del" data-id="' + id + '">' + I('trash') + 'حذف</button>';
  else if (S.role === 't' && r.tid === S.tid && r.vis === 'teacher' && r.st !== 'pending' && r.sec !== 'teachers' && !/^(pd|plc|init|pulse|tach|meet|rounds)$/.test(r.sec)) foot = '<button class="btn gold" data-a="treply" data-id="' + id + '">' + I('send') + 'ردّي / تحديث الحالة</button>';
  modal('<span class="mt">' + I(s.i) + esc(s.t) + '</span><h3>' + esc(recTitle(r)) + '</h3>', h, foot);
}
function visitBars(r) {
  var f = fieldsOf(sec('visits')).filter(function (x) { return x.t === 'lv'; });
  return '<div class="vbars">' + f.map(function (x) { var n = lvNum(r.d[x.k]) || 0; return '<div><span>' + esc(x.l) + '</span><i><em class="l' + n + '" style="width:' + n * 25 + '%"></em></i><b>' + (n ? LISTS.lv[n - 1] : '—') + '</b></div>'; }).join('') + '</div>';
}
function evRow(id) {
  var e = D.rec[id]; if (!e) return '';
  return '<div class="evr">' + I(evIcon(e.d.ft)) + '<span><b>' + esc(e.d.title) + '</b><small>' + esc(e.d.ft || '') + (e.st === 'pending' ? ' · بانتظار الاعتماد' : '') + '</small></span>' +
    (e.d.fid && (isAdm() || e.by === S.uid) ? '<button class="btn sm" data-a="dl" data-f="' + e.d.fid + '">' + I('download') + 'فتح</button>' : '') + (e.d.link ? '<a class="btn sm nod" target="_blank" rel="noopener" href="' + esc(e.d.link) + '">' + I('link') + 'الرابط</a>' : '') + '</div>';
}
function evIcon(t) { return /صورة/.test(t || '') ? 'img' : /فيديو/.test(t || '') ? 'video' : /Excel/.test(t || '') ? 'xls' : /PDF/.test(t || '') ? 'pdf' : /رابط/.test(t || '') ? 'link' : 'file'; }
function evLinksHTML(e) {
  var used = recs().filter(function (r) { return (r.d.ev || []).indexOf(e.id) >= 0 || (r.t_ev || []).indexOf(e.id) >= 0; });
  var ss = (e.d.secs || []).map(function (k) { var s = sec(k); return s ? s.t : k; });
  return '<h4 class="sh">' + I('link') + 'مرتبط بـ</h4><p>' + (ss.length ? ss.map(function (x) { return '<span class="chip">' + esc(x) + '</span>'; }).join(' ') : '') + '</p>' +
    (used.length ? used.map(function (r) { return '<div class="evr link" data-a="open" data-id="' + r.id + '">' + I(sec(r.sec) ? sec(r.sec).i : 'file') + '<span><b>' + esc(recTitle(r)) + '</b><small>' + esc(sec(r.sec) ? sec(r.sec).t : '') + '</small></span></div>'; }).join('') : '<p class="muted">لم يُربط بسجل بعد. يمكن ربطه من أي سجل دون إعادة الرفع.</p>');
}

/* ---------- نافذة ---------- */
function modal(title, body, foot, cls) {
  closeModal(true);
  var m = document.createElement('div'); m.className = 'mroot' + (cls ? ' ' + cls : '');
  if (/form/.test(cls || '')) m.classList.add('dlg');
  m.innerHTML = '<div class="mbox" role="dialog" aria-modal="true"><div class="mh"><div>' + title + '</div><button class="ib" data-a="close" aria-label="إغلاق">' + I('close') + '</button></div><div class="mb">' + body + '</div>' + (foot ? '<div class="mf">' + foot + '</div>' : '') + '</div>';
  document.body.appendChild(m); toArabicDigits($('.mh', m)); $$('.mb,.mf', m).forEach(function (x) { if (!/form/.test(cls || '')) toArabicDigits(x); });
  return m;
}
function closeModal(silent) { $$('.mroot').forEach(function (m) { m.remove(); }); if (!silent && S.dirty) renderView(); }
function confirmBox(msg, ok) { var m = modal('<h3>تأكيد</h3>', '<p>' + msg + '</p>', '<button class="btn danger" data-ok>' + I('check') + 'نعم</button><button class="btn" data-a="close">إلغاء</button>'); $('[data-ok]', m).onclick = function () { closeModal(); ok(); }; }

/* ---------- نموذج الإدخال (يُبنى من المخطط) ---------- */
function formHTML(s, d, opt) {
  opt = opt || {};
  var isRec = function (x) { return REC_F.some(function (y) { return y[0] === x.k; }); };
  var f = fieldsOf(s).filter(function (x) { return !(x.old && (d[x.k] == null || d[x.k] === '')) && !(opt.tForm && (x.k === 'tc' || isRec(x) || x.k === 'st' || x.k === 'reply' || x.k === 'sat' || x.k === 'me')); });
  /* النموذج المختصر: الحقول الأساسية ظاهرة، وما بقي من حقول القسم الأصلية مطوي، وحقول الأقسام المخصصة تبقى ظاهرة */
  var base = (s.f || []).map(function (y) { return y[0]; }), ess = s.ess || null;
  var isMore = function (x) { return ess && ess.indexOf(x.k) < 0 && base.indexOf(x.k) >= 0 && !x.req; };
  var main = f.filter(function (x) { return !isRec(x) && !isMore(x); }), more = f.filter(function (x) { return !isRec(x) && isMore(x); }), rc = f.filter(isRec);
  if (ess) main.sort(by(function (x) { var i = ess.indexOf(x.k); return i < 0 ? 99 : i; }));
  var fi = function (x) { return x.k === 'tc' && opt.multi ? tcMulti(x, d[x.k]) : fieldInput(x, d[x.k], s); };
  var h = '<div class="fg">' + main.map(fi).join('') + '</div>';
  if (more.length) h += '<details class="fmore"' + (more.some(function (x) { return d[x.k] != null && d[x.k] !== '' && x.k !== 'sem'; }) && opt.edit ? ' open' : '') + '><summary>' + I('plus') + 'تفاصيل إضافية <small>(' + more.length + ' حقول اختيارية)</small></summary><div class="fg">' + more.map(fi).join('') + '</div></details>';
  if (rc.length) h += '<h4 class="sh">' + I('hand') + 'التوصية <small class="muted">تصل وحدها إلى سجل الدعم والتقويم والتنبيهات</small></h4><div class="fg recb' + (d.rec ? ' has' : '') + '">' + rc.map(function (x) { return fieldInput(x, d[x.k], s); }).join('') + '</div>';
  if (s.ev) h += '<h4 class="sh">' + I('archive') + 'المرفقات والشواهد</h4>' + evPicker(d.ev || []);
  return h;
}
/* اختيار عدة معلمات في عملية واحدة: يُنشأ سجل مستقل في ملف كل معلمة */
function tcMulti(x, v) {
  var o = optsOf('tc'), vv = [].concat(v || []);
  return '<div class="fi w" data-k="tc"><label>' + esc(x.l) + (x.req ? ' <i class="req">*</i>' : '') + ' <small class="muted">يمكن اختيار أكثر من معلمة</small></label><div class="mchk tcm" data-name="_tcs">' + (o.length > 1 ? '<button type="button" class="qk" data-a="tcall">' + I('users') + 'الكل</button>' : '') + o.map(function (y) { return '<label><input type="checkbox" value="' + esc(y.v) + '"' + (vv.indexOf(y.v) >= 0 ? ' checked' : '') + '><span>' + esc(y.l) + '</span></label>'; }).join('') + (o.length ? '' : '<small class="muted">أضيفي المعلمات أولًا من «البيانات المهنية للمعلمات».</small>') + '</div></div>';
}
function fieldInput(x, v, s) {
  var id = 'f_' + x.k, lab = '<label for="' + id + '">' + esc(x.l) + (x.req ? ' <i class="req">*</i>' : '') + '</label>', inp;
  v = v == null ? '' : v;
  switch (x.t) {
    case 'ta': inp = '<textarea id="' + id + '" name="' + x.k + '" rows="3">' + esc(v) + '</textarea>' + readyChips(s, x); break;
    case 'ck': return ckInput(x, v, s);
    case 'n': inp = '<input id="' + id + '" name="' + x.k + '" type="number" inputmode="decimal" value="' + esc(v) + '">'; break;
    case 'p': inp = '<input id="' + id + '" name="' + x.k + '" type="number" min="0" max="100" step="0.1" inputmode="decimal" value="' + esc(v) + '">'; break;
    case 'd': inp = '<input id="' + id + '" name="' + x.k + '" type="date" value="' + esc(v) + '">'; break;
    case 'u': inp = '<input id="' + id + '" name="' + x.k + '" type="url" dir="ltr" placeholder="https://" value="' + esc(v) + '">'; break;
    case 'y': inp = '<select id="' + id + '" name="' + x.k + '"><option value=""></option><option' + (v === 'نعم' ? ' selected' : '') + '>نعم</option><option' + (v === 'لا' ? ' selected' : '') + '>لا</option></select>'; break;
    case 'lv': inp = '<div class="lvp" data-name="' + x.k + '">' + LISTS.lv.map(function (l, i) { return '<label class="l' + (i + 1) + '"><input type="radio" name="' + x.k + '" value="' + (i + 1) + '"' + (+v === i + 1 ? ' checked' : '') + '><span>' + l + '</span></label>'; }).join('') + '</div>'; break;
    case 'tc': case 's': case 'g': case 'sb': case 'cl':
      var o = optsOf(x.t === 'tc' ? 'tc' : x.o || x.t);
      inp = '<select id="' + id + '" name="' + x.k + '"><option value=""></option>' + o.map(function (y) { return '<option value="' + esc(y.v) + '"' + (y.v === v ? ' selected' : '') + '>' + esc(y.l) + '</option>'; }).join('') + '</select>'; break;
    case 'pr':
      var pv = v && typeof v === 'object' ? v : {};
      inp = '<div class="qks">' + (optsOf('tc').length ? '<button type="button" class="qk" data-a="prall">' + I('check') + 'الكل: حضرت</button><button type="button" class="qk" data-a="prnone">' + I('close') + 'مسح</button>' : '') + '</div><div class="prp" data-name="' + x.k + '">' + optsOf('tc').map(function (y) { return '<label class="' + (pv[y.v] ? 'on' : '') + '"><span>' + esc(y.l) + '</span><select data-t="' + y.v + '"><option value="">—</option>' + LISTS.prole.map(function (o) { return '<option' + (pv[y.v] === o ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></label>'; }).join('') + (optsOf('tc').length ? '' : '<small class="muted">أضيفي المعلمات أولًا من «البيانات المهنية للمعلمات».</small>') + '</div><small class="muted">اختاري دور كل مشاركة (حضرت، قدمت، نظمت، نفذت…)؛ يُضاف السجل وحده إلى ملف إنجازها.</small>'; break;
    case 'm':
      var mo = optsOf(x.o), vv = [].concat(v || []);
      inp = '<div class="mchk" data-name="' + x.k + '">' + mo.map(function (y) { return '<label><input type="checkbox" value="' + esc(y.v) + '"' + (vv.indexOf(y.v) >= 0 ? ' checked' : '') + '><span>' + esc(y.l) + '</span></label>'; }).join('') + (mo.length ? '' : '<small class="muted">لا توجد خيارات بعد</small>') + '</div>'; break;
    default: inp = '<input id="' + id + '" name="' + x.k + '" value="' + esc(v) + '"' + fieldList(s, x) + '>' + fieldListHTML(s, x);
  }
  return '<div class="fi' + (x.t === 'ta' || x.t === 'm' || x.t === 'lv' || x.t === 'pr' ? ' w' : '') + '" data-k="' + x.k + '">' + lab + inp + '</div>';
}
function readForm(root, s, opt) {
  var d = {}, f = fieldsOf(s), miss = [];
  f.forEach(function (x) {
    var v;
    if (x.t === 'm') v = $$('[data-name="' + x.k + '"] input:checked', root).map(function (i) { return i.value; });
    else if (x.t === 'ck') v = ckRead(x, root);
    else if (x.t === 'lv') { var c = $('[data-name="' + x.k + '"] input:checked', root); v = c ? +c.value : ''; }
    else if (x.t === 'pr') { v = {}; $$('[data-name="' + x.k + '"] select', root).forEach(function (el) { if (el.value) v[el.dataset.t] = el.value; }); if (!Object.keys(v).length) v = ''; }
    else { var el = $('[name="' + x.k + '"]', root); if (!el) return; v = el.value.trim(); if ((x.t === 'n' || x.t === 'p') && v !== '') v = num(v); }
    if (v !== '' && v != null && !(Array.isArray(v) && !v.length)) d[x.k] = v;
    else if (x.req && !(x.k === 'tc' && opt && (opt.tForm || opt.multi))) miss.push(x.l);
  });
  var ev = $$('.evp input:checked', root).map(function (i) { return i.value; }); if (ev.length) d.ev = ev;
  if (d.rec && !d.rst) d.rst = 'جديدة';
  return {d:d, miss:miss};
}
function evPicker(sel) {
  var list = recs('evidence').filter(function (e) { return e.st !== 'pending' || isAdm(); }).sort(by(function (e) { return e.ut || 0; }, true));
  return '<div class="evp"><div class="fq">' + I('search') + '<input data-evq placeholder="ابحثي في بنك الشواهد…"></div><div class="evl">' +
    list.map(function (e) { return '<label data-t="' + esc(norm(e.d.title + ' ' + (e.d.tags || ''))) + '"><input type="checkbox" value="' + e.id + '"' + (sel.indexOf(e.id) >= 0 ? ' checked' : '') + '>' + I(evIcon(e.d.ft)) + '<span>' + esc(e.d.title) + '</span></label>'; }).join('') +
    (list.length ? '' : '<small class="muted">البنك فارغ؛ ارفعي ملفًا جديدًا أدناه.</small>') + '</div><label class="evdrop"><input type="file" data-evmulti multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,image/*,video/*">' + I('upload') + '<span><b>اختاري ملفًا أو عدة ملفات وصور</b><small>تُرفع وتُربط بالسجل وحدها</small></span></label><div class="evnew"><input type="file" data-evfile hidden><input data-evlink type="url" dir="ltr" placeholder="أو الصقي رابطًا (نور، Drive…)"><button type="button" class="btn sm" data-a="evadd">' + I('link') + 'ربط الرابط</button></div></div>';
}
/* تعبئة تلقائية للسجل الجديد: تاريخ اليوم، والفصل، والحالة الأولى */
function autoFill(s, d) {
  var f = fieldsOf(s), dt = f.filter(function (x) { return x.t === 'd' && /^(date|start)$/.test(x.k); })[0];
  if (dt && !d[dt.k]) d[dt.k] = td();
  if (f.some(function (x) { return x.k === 'sem'; }) && !d.sem) d.sem = C('sem');
  return d;
}
function openForm(k, id, preset) {
  var s = sec(k), r = id ? D.rec[id] : null, d = Object.assign({}, r ? r.d : {}, preset || {});
  var draftK = 'waha_draft_' + k + '_' + (id || 'new');
  var dr = ls(draftK); if (dr && !id && !preset) d = Object.assign(d, dr);
  var tForm = S.role === 't', multi = !!s.multi && !id && !tForm;
  if (!id) autoFill(s, d);
  var yv = r && r.y || (S.F.y && S.F.y !== 'all' && !yClosed(S.F.y) ? S.F.y : C('year'));
  var m = modal('<span class="mt">' + I(s.i) + esc(s.t) + '</span><h3>' + (id ? 'تعديل السجل' : 'سجل جديد') + '</h3>',
    (dr && !id && !preset ? '<p class="note">' + I('info') + 'استُعيدت مسودة لم تُحفظ. <button type="button" class="lnk" data-a="nodraft" data-k="' + draftK + '">بدء نموذج فارغ</button></p>' : '') +
    '<form id="rf" autocomplete="off">' + (tForm ? '' : '<div class="yrow"><label for="f__y">' + I('cal') + 'العام الدراسي</label><select id="f__y" name="__y">' + yearsList().filter(function (y) { return !yClosed(y) || (r && r.y === y); }).map(function (y) { return '<option' + (y === yv ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select><span class="muted">عُبّئ العام' + (id ? '' : ' والتاريخ') + ' تلقائيًا</span></div>') + formHTML(s, d, {tForm:tForm, multi:multi, edit:!!id}) + '<div class="dupw" hidden></div></form>',
    '<button class="btn gold" data-a="save">' + I('check') + 'حفظ</button><button class="btn" data-a="close">إلغاء</button><small class="muted autos">تُحفظ مسودتك تلقائيًا أثناء الكتابة</small>', 'form');
  var f = $('#rf', m), sv = $('[data-a="save"]', m), okDup = false;
  if (window.formSmart) formSmart(f, s, d, {id:id, tForm:tForm});
  f.addEventListener('input', function () { if (!id) ls(draftK, readForm(f, s).d); });
  sv.onclick = function () {
    if ($('.evdrop.busy', m)) { toast('انتظري اكتمال رفع الملفات', 1); return; }
    var x = readForm(f, s, {tForm:tForm, multi:multi});
    var tcs = multi ? $$('[data-name="_tcs"] input:checked', m).map(function (i) { return i.value; }) : [];
    if (multi && !tcs.length && fieldsOf(s).some(function (q) { return q.k === 'tc' && q.req; })) x.miss.unshift('المعلمة');
    if (x.miss.length) { toast('أكملي: ' + x.miss.join('، '), 1); return; }
    if (r) Object.keys(r.d).forEach(function (q) { if (x.d[q] === undefined && q !== 'ev' && !fieldsOf(s).some(function (y) { return y.k === q; })) x.d[q] = r.d[q]; });
    ['from', 'src_id'].forEach(function (q) { if (preset && preset[q] && !x.d[q]) x.d[q] = preset[q]; });
    var rec = r ? Object.assign({}, r, {d:x.d}) : {sec:k, d:x.d};
    var ys = $('[name=__y]', f); if (ys) rec.y = ys.value;
    if (tForm) { if (rec.d.pr) { rec.d.pr = {}; rec.d.pr[S.tid] = x.d.pr[S.tid] || 'شاركت'; } rec.d.tc = S.tid; rec.tid = S.tid; rec.vis = 'teacher'; rec.st = 'pending'; if (k === 'needs') rec.d.st = 'جديد'; if (!rec.d.date) rec.d.date = td(); }
    /* منع التكرار: سجل بالقسم والتاريخ والعنوان والمعلمة نفسها موجود من قبل */
    if (!id && !okDup) {
      var dup = (tcs.length ? tcs : ['']).map(function (t) { return dupOf({sec:k, y:rec.y || C('year'), d:t ? Object.assign({}, x.d, {tc:t}) : x.d}); }).filter(Boolean);
      if (dup.length) { okDup = true; var w = $('.dupw', m); w.hidden = false; w.innerHTML = I('alert') + '<div><b>هذا السجل موجود من قبل</b><small>' + dup.map(function (q) { return esc(recTitle(q)) + ' · ' + fdate(recDate(q)); }).join('<br>') + '</small><small>لا حاجة لإدخاله مرة أخرى. إن كان مختلفًا فعلًا فاضغطي «حفظ كسجل جديد».</small></div>'; toArabicDigits(w); w.scrollIntoView({block:'center'}); sv.innerHTML = I('check') + 'حفظ كسجل جديد'; return; }
    }
    sv.disabled = true;
    /* تُكتب السجلات كلها معًا قبل انتظار الخادم: مع اتصال ضعيف تبقى محفوظة على الجهاز وتُرسل عند عودته، ولا يضيع سجل معلمة */
    var L = (tcs.length ? tcs : [null]).map(function (t, n) { var q = t ? {sec:k, y:rec.y, d:Object.assign({}, x.d, {tc:t})} : rec; return saveRec(n || !t ? q : Object.assign({}, rec, {d:q.d}), tcs.length > 1); });
    var done = false, fin = function (late) { if (done) return; done = true; if (late) toast('حُفظ على هذا الجهاز، ويُرسل تلقائيًا حين يتحسن الاتصال'); else if (tcs.length > 1) toast('أُنشئ ' + tcs.length + ' سجلات، واحد في ملف كل معلمة'); if (m.isConnected) closeModal(); };
    var tm = setTimeout(function () { fin(true); }, 2500);
    Promise.all(L).then(function () { clearTimeout(tm); ls(draftK, null); fin(false); }).catch(function () { clearTimeout(tm); sv.disabled = false; });
  };
  return m;
}
/* البصمة: القسم + العام + التاريخ + العنوان + المعلمة */
function recKey(r) {
  var d = r.d || {}, f = fieldsOf(sec(r.sec)), t = f.filter(function (x) { return x.t === 't' && d[x.k]; })[0];
  return [r.sec, r.y || C('year'), recDate(r), t ? norm(d[t.k]).replace(/\s+/g, ' ').trim() : '', d.tc || '', d.vt || '', d.g || '', d.cl || '', d.sb || '', d.phase || ''].join('|');
}
function dupOf(r) { if (/^(evidence|teachers|suggest|myeval|npf|tdone)$/.test(r.sec)) return null; var k = recKey(r); return recs(r.sec).filter(function (x) { return x.id !== r.id && recKey(x) === k; })[0] || null; }

/* ---------- الملفات: تُقسَّم إلى أجزاء في Firestore (حتى ٥ م.ب)، والأكبر برابط ---------- */
var CH = 700000;
/* الصور الكبيرة من الهاتف تُصغَّر على الجهاز قبل الرفع */
function fitImage(file) {
  if (!/^image\/(jpeg|png|webp|heic|heif)/.test(file.type || '') || file.size < 900 * 1024) return Promise.resolve(file);
  return new Promise(function (ok) {
    var u = URL.createObjectURL(file), im = new Image();
    im.onload = function () { var k = Math.min(1, 1900 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function (b) { ok(b && b.size < file.size ? new File([b], file.name.replace(/\.[^.]+$/, '') + '.jpg', {type:'image/jpeg'}) : file); }, 'image/jpeg', .84); };
    im.onerror = function () { URL.revokeObjectURL(u); ok(file); }; im.src = u;
  });
}
function uploadFile(file0) {
  return fitImage(file0).then(function (file) { return new Promise(function (res, rej) {
    if (file.size > 5 * 1024 * 1024) return rej(new Error('الملف أكبر من ٥ م.ب؛ ارفعيه إلى Drive وألصقي الرابط.'));
    var rd = new FileReader();
    rd.onload = function () {
      var b64 = String(rd.result), fid = nid(), parts = [];
      for (var i = 0; i < b64.length; i += CH) parts.push(b64.slice(i, i + CH));
      var o = {name:file.name, type:file.type || '', size:file.size, n:parts.length, by:S.uid, tid:S.tid || '', at:Date.now()};
      col('file').doc(fid).set(o).then(function () {
        return Promise.all(parts.map(function (p, j) { return col('file').doc(fid).collection('c').doc(String(j)).set({d:p, by:S.uid}); }));
      }).then(function () { D.files[fid] = Object.assign({id:fid}, o); res(fid); }).catch(rej);
    };
    rd.onerror = rej; rd.readAsDataURL(file);
  }); });
}
function openFile(fid) {
  toast('جارٍ تحميل الملف…');
  var meta;
  col('file').doc(fid).get().then(function (d) { meta = d.data(); return col('file').doc(fid).collection('c').get(); }).then(function (q) {
    var parts = q.docs.sort(by(function (d) { return +d.id; })).map(function (d) { return d.data().d; }).join('');
    var a = document.createElement('a'); a.href = parts; a.download = meta.name || 'file'; a.target = '_blank'; document.body.appendChild(a); a.click(); a.remove();
  }).catch(function (e) { toast('تعذّر فتح الملف: ' + (e.code || e.message), 1); });
}
function ftypeOf(f) { var n = (f.name || '').toLowerCase(), t = f.type || ''; return /pdf/.test(n) ? 'PDF' : /\.docx?$/.test(n) ? 'Word' : /\.xlsx?$|\.csv$/.test(n) ? 'Excel' : /\.pptx?$/.test(n) ? 'PowerPoint' : /^image/.test(t) ? 'صورة' : /^video/.test(t) ? 'فيديو' : 'PDF'; }
function addEvidence(file, link, title, secK) {
  var d = {title:title || (file ? file.name.replace(/\.[^.]+$/, '') : 'رابط'), date:td(), secs:secK ? [secK] : []};
  if (S.role === 't') d.tc = S.tid;
  var p = file ? uploadFile(file).then(function (fid) { d.fid = fid; d.ft = ftypeOf(file); d.size = file.size; }) : Promise.resolve();
  if (!file) { d.link = link; d.ft = /noor|نور/i.test(link) ? 'رابط نور' : /drive\.google|docs\.google/.test(link) ? 'رابط Drive' : 'رابط آخر'; }
  return p.then(function () { return saveRec({sec:'evidence', d:d, tid:S.tid || '', vis:S.role === 't' ? 'teacher' : undefined, st:S.role === 't' ? 'pending' : 'ok'}, true); });
}

/* ---------- Excel ---------- */
function prText(v) { return v && typeof v === 'object' ? Object.keys(v).filter(function (k) { return D.rec[k]; }).map(function (k) { return tname(k) + ' (' + v[k] + ')'; }).join('، ') : ''; }
function xlsRows(s, rows) {
  var f = fieldsOf(s);
  return rows.map(function (r) { var o = {'العام الدراسي':r.y || ''}; f.forEach(function (x) { var v = r.d[x.k]; o[x.l] = x.t === 'pr' ? prText(v) : x.t === 'ck' ? (v && v.on ? v.on.join('، ') + ' (' + v.on.length + ' من ' + (v.all || []).length + ')' : '') : x.o === 'achfiles' ? (achFiles().filter(function (q) { return q.k === v; })[0] || {t:v || ''}).t : x.t === 'tc' ? tname(v) : x.t === 'lv' ? (LISTS.lv[(+v || 0) - 1] || '') : x.t === 'm' ? [].concat(v || []).map(function (y) { return x.o === 'tc' ? tname(y) : y; }).join('، ') : (v == null ? '' : v); }); return o; });
}
var LIBP = {};
function needLib(fs) { return Promise.all([].concat(fs).map(function (f) { return LIBP[f] || (LIBP[f] = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = 'vendor/' + f; s.onload = ok; s.onerror = function () { delete LIBP[f]; no(new Error(f)); }; document.head.appendChild(s); })); })); }
var XL = 'xlsx.full.min.js';
function saveXls(sheets, name) {
  if (!window.XLSX) { toast('جارٍ تجهيز ملف Excel…'); needLib(XL).then(function () { saveXls(sheets, name); }, function () { toast('تعذّر تحميل مكتبة Excel، تحقّقي من الاتصال', 1); }); return; }
  var wb = XLSX.utils.book_new();
  sheets.forEach(function (sh) { var ws = XLSX.utils.json_to_sheet(sh.rows.length ? sh.rows : [{'—':'لا توجد بيانات'}]); ws['!views'] = [{RTL:true}]; XLSX.utils.book_append_sheet(wb, ws, String(sh.name).replace(/[\\\/\?\*\[\]:]/g, ' ').slice(0, 30)); });
  wb.Workbook = {Views:[{RTL:true}]}; XLSX.writeFile(wb, name + '.xlsx');
}
function importXls(k) {
  var s = sec(k), inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.xlsx,.xls,.csv';
  inp.onchange = function () {
    var file = inp.files[0]; if (!file) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var wb = XLSX.read(rd.result, {type:'array'}), rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {defval:'', raw:false});
        var f = fieldsOf(s), tl = teachers(), n = 0;
        rows.forEach(function (row) {
          var d = {};
          Object.keys(row).forEach(function (h) {
            var x = f.filter(function (y) { return norm(y.l) === norm(h) || y.k === h; })[0]; var v = String(row[h]).trim(); if (!x || !v) return;
            if (x.t === 'tc') { var t = tl.filter(function (t) { return norm(t.d.name) === norm(v); })[0]; if (t) d[x.k] = t.id; }
            else if (x.t === 'n' || x.t === 'p') d[x.k] = num(v);
            else if (x.t === 'm') d[x.k] = v.split(/[،,]/).map(function (z) { return z.trim(); }).filter(Boolean);
            else if (x.t === 'lv') { var i = LISTS.lv.indexOf(v); d[x.k] = i >= 0 ? i + 1 : num(v); }
            else if (x.t === 'd') { var dd = /^\d{4}-\d\d-\d\d/.test(v) ? v.slice(0, 10) : (function () { var t = new Date(v); return isNaN(t) ? '' : t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()); })(); if (dd) d[x.k] = dd; }
            else d[x.k] = v;
          });
          if (Object.keys(d).length) { saveRec({sec:k, d:d}, true); n++; }
        });
        toast(n ? 'استُورد ' + n + ' سجلًا' : 'لم تُطابق عناوين الأعمدة أسماء الحقول', !n);
      } catch (e) { toast('تعذّرت قراءة الملف: ' + e.message, 1); }
    };
    needLib(XL).then(function () { rd.readAsArrayBuffer(file); }, function () { toast('تعذّر تحميل مكتبة Excel، تحقّقي من الاتصال', 1); });
  };
  inp.click();
}

/* ---------- البحث الشامل ---------- */
/* نص السجل كما تقرؤه العين: أسماء المعلمات بدل الرموز، وأسماء الأقسام، والمرفقات */
function recText(r) {
  var d = r.d || {}, x = sec(r.sec), a = [x ? x.t : '', recTitle(r), r.y || ''];
  fieldsOf(x).forEach(function (f) { var v = d[f.k]; if (v == null || v === '') return; a.push(f.t === 'pr' ? Object.keys(v).map(function (k) { return tname(k) + ' ' + v[k]; }).join(' ') : f.t === 'tc' ? tname(v) : f.t === 'ck' ? (v.on || []).join(' ') : f.t === 'd' ? fdate(v) + ' ' + v : typeof v === 'object' ? JSON.stringify(v) : String(v)); });
  (r.tids || []).forEach(function (t) { a.push(tname(t)); });
  (d.ev || []).forEach(function (e) { if (D.rec[e]) a.push(D.rec[e].d.title); });
  if (r.t_note) a.push(r.t_note);
  return a.join(' ');
}
function hitHTML(t, ws) { /* إبراز كلمات البحث */
  var h = esc(t); ws.forEach(function (w) { if (w.length < 2) return; var n = norm(t), i = n.indexOf(w); if (i >= 0 && n.length === t.length) { var p = t.slice(i, i + w.length); h = h.replace(esc(p), '<mark>' + esc(p) + '</mark>'); } }); return h;
}
function searchView() {
  var raw = S.arg || '', ws = norm(raw).split(/\s+/).filter(Boolean), q = S.q.search && S.q.search._q === raw ? S.q.search : (S.q.search = {_q:raw});
  var res = ws.length ? recs().filter(function (r) { var t = norm(recText(r)); return ws.every(function (w) { return t.indexOf(w) >= 0; }); }) : [];
  var total = res.length, ys = cnt(res, function (r) { return r.y || C('year'); }), ts = {};
  teachers().forEach(function (t) { var n = res.filter(function (r) { return r.id === t.id || involves(r, t.id); }).length; if (n) ts[t.id] = n; });
  var ppl = teachers().filter(function (t) { return ws.length && ws.every(function (w) { return norm(t.d.name).indexOf(w) >= 0; }); });
  var ss = menuSecs().filter(function (x) { return ws.length && ws.every(function (w) { return norm(x.t).indexOf(w) >= 0; }); });
  if (q.y) res = res.filter(function (r) { return (r.y || C('year')) === q.y; });
  if (q.t) res = res.filter(function (r) { return r.id === q.t || involves(r, q.t); });
  res.sort(by(function (r) { return recDate(r) || ''; }, true));
  var g = {}; res.slice(0, 300).forEach(function (r) { (g[r.sec] = g[r.sec] || []).push(r); });
  var chips = function (k, o, lab) { var ks = Object.keys(o); return ks.length < 2 && !q[k] ? '' : '<div class="ychips"><button class="ych' + (!q[k] ? ' on' : '') + '" data-a="qset" data-s="search" data-k="' + k + '" data-v="">' + lab + '</button>' + ks.map(function (y) { return '<button class="ych' + (q[k] === y ? ' on' : '') + '" data-a="qset" data-s="search" data-k="' + k + '" data-v="' + esc(q[k] === y ? '' : y) + '">' + esc(k === 't' ? tname(y) : y) + ' <b>' + o[y] + '</b></button>'; }).join('') + '</div>'; };
  return head({t:'البحث الشامل', i:'search'}, '', total + ' نتيجة عن «' + esc(raw) + '» في كل الأقسام والأعوام') +
    (ppl.length ? '<div class="card"><h3>' + I('user') + 'المعلمات</h3><div class="qa">' + ppl.map(function (t) { return S.role === 'v' ? '' : '<a class="btn gold" href="#/pf/' + t.id + '">' + I('user') + 'ملف ' + esc(t.d.name) + '</a>'; }).join('') + '</div></div>' : '') +
    (ss.length ? '<div class="card"><h3>' + I('grid') + 'الأقسام</h3><div class="qa">' + ss.map(function (x) { return '<a class="btn" href="#/' + x.k + '">' + I(x.i || 'grid') + esc(x.t) + '</a>'; }).join('') + '</div></div>' : '') +
    chips('y', ys, 'كل الأعوام') + chips('t', ts, 'كل المعلمات') +
    (res.length ? Object.keys(g).map(function (k) { var s = sec(k); return '<div class="card"><h3>' + I(s ? s.i : 'file') + esc(s ? s.t : k) + ' <small>(' + g[k].length + ')</small></h3>' + g[k].map(function (r) { var who = (r.tids || []).filter(function (t) { return D.rec[t]; }).map(tname); return '<div class="evr link" data-a="open" data-id="' + r.id + '"><span><b>' + hitHTML(recTitle(r), ws) + '</b><small>' + fdate(recDate(r)) + ' · ' + esc(r.y || C('year')) + (who.length ? ' · ' + hitHTML(who.slice(0, 6).join('، ') + (who.length > 6 ? '…' : ''), ws) : '') + '</small></span>' + I('back') + '</div>'; }).join('') + '</div>'; }).join('') : '<div class="empty">' + I('search') + '<b>لا نتائج</b><span>جرّبي اسم معلمة أو كلمة من عنوان السجل.</span></div>');
}

/* ---------- كل التوصيات من كل الأقسام (للسجل المركزي والتقويم والتنبيهات) ---------- */
function allRecs() {
  return recs().filter(function (r) { return r.d && r.d.rec && inPeriod(r); }).map(function (r) {
    return {id:r.id, r:r, tid:r.tid, sec:r.sec, rec:r.d.rec, pri:r.d.rpri || 'متوسطة', date:recDate(r), due:r.d.rdue || '', st:r.d.rst || 'جديدة', imp:r.d.rimp || '', ev:evOf(r).length};
  });
}
