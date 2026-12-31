/* «الديوان» — تطبيق عيسى الخاص لمتابعة إدارة الواتساب.
   البيانات: Firebase diwan-issa (مشروع مستقل بحصته منذ 2026-12-31)، مجموعة wad_items (كل سجل: سؤال/طلب/مبلغ/تقرير/ملاحظة/تعليمات)
   والاشتراكات في wad_subs. Claude يكتب من أداة tools/diwan/wad.mjs ويرسل الإشعار بـ Web Push. */
(function () {
'use strict';
/* الديوان في مشروعه المستقل. الهاتف الذي لم ينتقل بعد يفتح على القديم، ينقل ما تأخر عليه، ثم يعمل على الجديد (moveOut) */
var FB_OLD = {apiKey:"AIzaSyD36s5fxlmZG81sKmpcdBJM8OrTXd0_tYo",authDomain:"najm-alusbu-8613.firebaseapp.com",projectId:"najm-alusbu-8613",storageBucket:"najm-alusbu-8613.firebasestorage.app",messagingSenderId:"133814050788",appId:"1:133814050788:web:74fba9d603434670fb31f1"};
var FB_NEW = {apiKey:"AIzaSyD_lkJm47ONfzqhzPjQZ7Quk_mct59z6bw",authDomain:"diwan-issa.firebaseapp.com",projectId:"diwan-issa",storageBucket:"diwan-issa.firebasestorage.app",messagingSenderId:"951747787039",appId:"1:951747787039:web:e4a1fd1eb3fca93af0182a"};
var MOVED = localStorage.wadMoved === '1', FB = MOVED ? FB_NEW : FB_OLD;
var OWNER = 'issa@diwan.ofuq.team';
var VAPID = 'BLxsM9n3cTKoUbXaZohD5fbT_QFiHLb5GEaAQ9NcUXnsj3jQW5qKaB_O2Ckl6ExTMCa8wyJ0jUO4zonwvfQFnvQ';
var EMU = /[?&]emu=1/.test(location.search);

var auth, db, ITEMS = [], READY = false, BAD = false, TAB = 'home', FILT = {log: ''}, BOOT_AT = Date.now(), unsub = null, installEvt = null;
var $app = document.getElementById('app');

/* ---------- أدوات ---------- */
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
/* الروابط: كاملة، أو بلا https (www. وafuq-edu.github.io)؛ علامات الترقيم في آخر الجملة ليست من الرابط */
var LINK = /(^|[\s(\[«"':،])((?:https?:\/\/|www\.|afuq-edu\.github\.io)[^\s<>«»"]+)/gi;
function fullUrl(u) { u = String(u || '').trim(); if (/^(www\.|afuq-edu\.github\.io)/i.test(u)) u = 'https://' + u; else if (/^\/[a-z0-9_-]/i.test(u)) u = 'https://afuq-edu.github.io/afuq2026' + u.replace(/^\/afuq2026(?=\/|$)/, ''); return u; }
function safeUrl(u) { u = fullUrl(u); return /^https?:\/\/[^\s]+$/i.test(u) ? esc(u) : ''; }
function linkify(s) {
  s = String(s == null ? '' : s); var out = '', at = 0, m; LINK.lastIndex = 0;
  while ((m = LINK.exec(s))) {
    var u = m[2].replace(/[.,;:!?،؛؟)\]'*]+$/, ''), st = m.index + m[1].length; if (!safeUrl(u)) continue;
    out += esc(s.slice(at, st)) + '<a class="lk" dir="ltr" href="' + safeUrl(u) + '" target="_blank" rel="noopener">' + esc(u) + '</a>'; at = LINK.lastIndex = st + u.length;
  }
  return out + esc(s.slice(at));
}
function linkBtn(x) { var u = safeUrl(x.link); return u ? '<a class="btn lkb" href="' + u + '" target="_blank" rel="noopener">' + ic('link') + 'افتح الرابط</a>' : ''; }
function num(n) { n = Number(n) || 0; return (Math.round(n * 1000) / 1000).toLocaleString('en-US', {maximumFractionDigits: 3}); }
function money(n) { if (n == null || n === '') return '<span class="amt none">لم يُحدد</span>'; return '<span class="amt">' + num(n) + ' <small>ر.ع</small></span>'; }
var RTF = window.Intl && Intl.RelativeTimeFormat ? new Intl.RelativeTimeFormat('ar', {numeric: 'auto'}) : null;
function ago(t) {
  if (!t) return '';
  var d = (Date.now() - t) / 1000;
  if (d < 45) return 'الآن';
  if (!RTF) return new Date(t).toLocaleString('ar');
  if (d < 3600) return RTF.format(-Math.round(d / 60), 'minute');
  if (d < 86400) return RTF.format(-Math.round(d / 3600), 'hour');
  if (d < 86400 * 7) return RTF.format(-Math.round(d / 86400), 'day');
  return new Date(t).toLocaleDateString('ar', {day: 'numeric', month: 'long'});
}
function clock(t) { return new Date(t).toLocaleTimeString('ar', {hour: 'numeric', minute: '2-digit'}); }
function dayLabel(t) {
  var d = new Date(t), n = new Date(), y = new Date(Date.now() - 864e5);
  if (d.toDateString() === n.toDateString()) return 'اليوم';
  if (d.toDateString() === y.toDateString()) return 'أمس';
  return d.toLocaleDateString('ar', {weekday: 'long', day: 'numeric', month: 'long'});
}
function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
function toast(html, ms) {
  var t = el('<div class="toast">' + html + '</div>');
  document.getElementById('toasts').appendChild(t);
  setTimeout(function () { t.style.transition = 'opacity .3s'; t.style.opacity = 0; setTimeout(function () { t.remove(); }, 300); }, ms || 3200);
}
function undoToast(html, revert, id) {
  var t = el('<div class="toast"><span style="flex:1">' + html + '</span><button class="undo">تراجع</button></div>');
  document.getElementById('toasts').appendChild(t);
  var gone = false, kill = function () { if (gone) return; gone = true; t.style.transition = 'opacity .3s'; t.style.opacity = 0; setTimeout(function () { t.remove(); }, 300); };
  t.querySelector('.undo').addEventListener('click', function () { upd(id, revert); kill(); toast('تم التراجع'); });
  setTimeout(kill, 6000);
}
function buzz() { try { navigator.vibrate && navigator.vibrate([30, 40, 30]); } catch (e) {} }

/* ---------- الأيقونات ---------- */
var P = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  ask: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
  order: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  pay: '<rect x="2.5" y="6" width="19" height="13" rx="2"/><circle cx="12" cy="12.5" r="2.5"/><path d="M6 9.5h.01M18 15.5h.01"/>',
  report: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  note: '<path d="M5 4h14v12l-4 4H5z"/><path d="M15 20v-4h4"/>',
  cmd: '<path d="M4 6h16M4 12h10M4 18h7"/><path d="M17 15l3 3-3 3"/>',
  log: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  act: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.8"/>',
  wa: '<path d="M4 20l1.2-3.8A8.5 8.5 0 1 1 8.4 19z"/><path d="M9 9.2c.3 3 2.8 5.5 5.8 5.8l.9-1.6-2-1-.9.8a5 5 0 0 1-2-2l.8-.9-1-2z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/><path d="M9 11h7M9 14h4"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  dl: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>'
};
function ic(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (P[n] || '') + '</svg>'; }

/* ---------- التسميات ---------- */
var KN = {ask: 'سؤال', order: 'طلب', pay: 'مبلغ', report: 'تقرير', note: 'رسالة', act: 'أُنجز', cmd: 'طلبك من Claude'};
var ST = {
  order: {new: 'جديد', work: 'قيد العمل', sent: 'أُرسل وينتظر ردها', done: 'انتهى', hold: 'مؤجل'},
  pay: {wait: 'لم يصل بعد', got: 'وصل', back: 'راجع', no: 'لم يصل'},
  ask: {open: 'ينتظر ردك', answered: 'رددتَ', closed: 'أُغلق', done: 'أُغلق'},
  cmd: {open: 'قيد التنفيذ', done: 'نُفذ'},
  report: {}, note: {}, act: {}
};
function stName(x) { return (ST[x.k] || {})[x.st] || ''; }
function pill(x) { var n = stName(x); return n ? '<span class="pill p-' + esc(x.st) + '">' + n + '</span>' : ''; }
function kico(k) { return '<div class="kico k-' + k + '">' + ic(k === 'cmd' ? 'cmd' : k) + '</div>'; }

/* ---------- الحساب ---------- */
function isOpenAsk(x) { return x.k === 'ask' && x.st === 'open'; }
/* أي إيصال يُرسل يُحتسب واصلًا بلا سؤال (طلب عيسى 2026-12-24)؛ التنبيه للمبلغ الناقص والتحويل الراجع فقط */
function isShort(x) { return x.k === 'pay' && x.st === 'got' && Number(x.due) > (Number(x.amt) || 0); }
function isProb(x) { return !x.ack && (isShort(x) || (x.k === 'pay' && x.st === 'back')); }
function gotAt(x) { return x.ansAt || x.ut || x.at; }
function waiting() { return ITEMS.filter(function (x) { return isOpenAsk(x) || isProb(x); }).sort(function (a, b) { return (b.pri ? 1 : 0) - (a.pri ? 1 : 0) || (a.at || 0) - (b.at || 0); }); }
function sum(f) { return ITEMS.filter(f).reduce(function (t, x) { return t + (Number(x.amt) || 0); }, 0); }
function monthStart() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1).getTime(); }
function stats() {
  var ms = monthStart();
  return {
    wait: waiting().length,
    active: ITEMS.filter(function (x) { return x.k === 'order' && ['new', 'work', 'sent'].indexOf(x.st) >= 0; }).length,
    pending: sum(function (x) { return x.k === 'pay' && x.st === 'wait'; }),
    month: sum(function (x) { return x.k === 'pay' && x.st === 'got' && (x.ansAt || x.ut || x.at) >= ms; }),
    total: sum(function (x) { return x.k === 'pay' && x.st === 'got'; }),
    cmds: ITEMS.filter(function (x) { return x.k === 'cmd' && x.st === 'open'; }).length
  };
}

/* ---------- الكتابة ---------- */
function upd(id, data) {
  data.ut = data.mt = Date.now();
  return db.collection('wad_items').doc(id).update(data).catch(function (e) { toast('تعذّر الحفظ: ' + esc(e.message)); throw e; });
}
function answer(id, text) {
  text = (text || '').trim(); if (!text) return;
  buzz();
  return upd(id, {ans: text, ansAt: Date.now(), ansBy: 'issa', st: 'answered', seen: false}).then(function () {
    undoToast('أُرسل ردك: <b>' + esc(text.length > 40 ? text.slice(0, 40) + '…' : text) + '</b>', {ans: null, ansAt: null, ansBy: null, st: 'open', seen: true}, id);
  });
}
function confirmPay(id, ok) {
  buzz();
  var x = find(id), prev = x ? x.st : 'wait';
  return upd(id, {st: ok ? 'got' : 'no', ansAt: Date.now(), ansBy: 'issa', seen: false}).then(function () { undoToast(ok ? 'سُجّل أن المبلغ <b>وصل</b>' : 'سُجّل أن المبلغ <b>لم يصل</b>، وسيتابعه Claude', {st: prev, ansBy: x && x.ansBy || null, ansAt: prev === 'got' ? gotAt(x) : x && x.ansAt || null, seen: true}, id); });
}
function addCmd(t, b) {
  var now = Date.now();
  return db.collection('wad_items').add({k: 'cmd', t: t, b: b || '', st: 'open', at: now, ut: now, mt: now, by: 'issa', seen: false}).then(function () { if (TAB !== 'chat') toast('أُرسلت إلى Claude، وتجد رده في «راسل Claude»'); });
}
function addPay(d) {
  var now = Date.now();
  return db.collection('wad_items').add({k: 'pay', t: d.t || 'مبلغ مستلم', who: d.who || '', plat: '', amt: Number(d.amt) || 0, st: 'got', at: now, ut: now, mt: now, ansAt: now, by: 'issa', ansBy: 'issa', seen: false});
}

/* ---------- المكوّنات ---------- */
/* الزبونات محفوظات بأرقام (3، 625)، فيُكتب «رقم 3» ليُفهم */
function whoT(x) { return x.who ? '<bdi>' + (/^\d+$/.test(x.who) ? 'رقم ' : '') + esc(x.who) + '</bdi>' : ''; }
/* سطر واحد في قائمة: العنوان، تحته تفصيل قصير، وفي الطرف مبلغ أو حالة */
function line(x, sub, end) {
  return '<button class="wr" data-open="' + esc(x.id) + '"><span class="wt">' + esc(x.t) + '<small>' + [whoT(x), sub].filter(Boolean).join(' · ') + '</small></span>' + (end || '') + '</button>' + linkBtn(x);
}
function block(title, body, more) { return '<section class="blk"><h2 class="sec">' + title + (more || '') + '</h2>' + body + '</section>'; }
function goBtn(tab, text) { return '<button class="more" data-go="' + tab + '">' + text + '</button>'; }
function fold(key, title, list) {
  return '<details class="card wl" data-k="' + key + '"' + (OPEN[key] ? ' open' : '') + '><summary><span>' + title + '</span><span class="cnt">' + list.length + '</span></summary>' + list.join('') + '</details>';
}
function meta(x) {
  var m = [];
  if (x.who) m.push(whoT(x));
  if (x.plat && x.plat.charAt(0) !== '/') m.push('<bdi>' + esc(x.plat) + '</bdi>');
  m.push('<span>' + ago(x.at) + '</span>');
  return '<div class="meta">' + m.join('<span>·</span>') + '</div>';
}
function askCard(x) {
  var opts = (x.opts || []).map(function (o, i) { return '<button class="chip" data-opt="' + i + '">' + esc(o) + '</button>'; }).join('');
  return '<div class="card ask' + (x.pri ? ' pri' : '') + '" data-id="' + esc(x.id) + '">' +
    '<div class="row">' + kico('ask') + '<div style="flex:1;min-width:0"><div class="ttl">' + linkify(x.t) + '</div>' + meta(x) + '</div></div>' +
    (x.b ? '<div class="body">' + linkify(x.b) + '</div>' : '') +
    linkBtn(x) +
    (opts ? '<div class="chips">' + opts + '</div>' : '') +
    '<div class="reply"><textarea rows="1" placeholder="اكتب ردك…" aria-label="ردك"></textarea><button class="send" aria-label="إرسال" disabled>' + ic('send') + '</button></div>' +
    '</div>';
}
function probCard(x) {
  var short = isShort(x);
  return '<div class="card ask" data-id="' + esc(x.id) + '">' +
    '<div class="row">' + kico('pay') + '<div style="flex:1;min-width:0"><div class="ttl">' + (short ? 'إيصال ناقص' : 'تحويل راجع') + '</div>' + meta(x) + '</div>' + money(x.amt) + '</div>' +
    '<div class="body">' + linkify(x.t) + (short ? '\nوصل ' + num(Number(x.amt) || 0) + ' ر.ع من ' + num(x.due) + '، والباقي ' + num(x.due - (Number(x.amt) || 0)) + ' ر.ع.' : '\nلم يُحتسب في الأرباح.') + '</div>' +
    (x.b ? '<div class="body">' + linkify(x.b) + '</div>' : '') + linkBtn(x) +
    '<div class="btns"><button class="btn b-ok" data-ack="1">' + ic('check') + 'علمت</button></div>' +
    '</div>';
}
function rowCard(x, extra) {
  var right = x.k === 'pay' ? money(x.amt) : pill(x);
  if (x.k === 'order') { var stg = ['new', 'work', 'sent', 'done'], ix = stg.indexOf(x.st); extra = '<div class="steps' + (x.st === 'hold' ? ' hold' : '') + '">' + stg.map(function (k, i) { return '<i class="' + (i <= ix ? 'on' : '') + '"></i>'; }).join('') + '</div>' + (extra || ''); }
  return '<div class="card tap" data-open="' + esc(x.id) + '"><div class="row">' + kico(x.k) +
    '<div style="flex:1;min-width:0"><div class="ttl">' + linkify(x.t) + '</div>' + meta(x) + '</div>' + right + '</div>' +
    (x.k === 'pay' ? '<div style="margin-top:6px">' + pill(x) + '</div>' : '') +
    (x.ans && x.k !== 'pay' ? '<div class="ans"><b>' + (x.ansBy === 'issa' ? 'ردك: ' : 'Claude: ') + '</b>' + linkify(x.ans) + '</div>' : '') +
    repLine(x) + linkBtn(x) + readMark(x) + (extra || '') + '</div>';
}
function repLine(x) { return x.rep ? '<div class="ans"><b>Claude: </b>' + linkify(x.rep) + '</div>' : ''; }
function readMark(x) {
  if (x.ansBy !== 'issa' && !(x.k === 'cmd' && x.st === 'open')) return '';
  if (x.k === 'cmd' && x.st === 'done') return '';
  return '<div class="seen' + (x.seen ? ' ok' : '') + '">' + (x.seen ? ic('check') + 'قرأه Claude' : ic('log') + 'لم يقرأه Claude بعد') + '</div>';
}
function empty(icon, text) { return '<div class="empty">' + ic(icon) + text + '</div>'; }

/* ---------- الشاشات ---------- */
function greet() { var h = new Date().getHours(); return h < 12 ? 'صباح الخير يا عيسى' : 'مساء الخير يا عيسى'; }
function plural(n, one, two, few, many) { return n === 0 ? 'لا ' + many : n === 1 ? one : n === 2 ? two : n <= 10 ? n + ' ' + few : n + ' ' + many; }
function checked() { return CFG.check ? 'آخر فحص للواتساب ' + ago(CFG.check) : ''; }
function isAct(x) { return x.k === 'act' || x.k === 'report'; }
function byAt(a, b) { return (b.at || 0) - (a.at || 0); }
/* ما يعمل عليه Claude الآن: طلبات الزبونات، وما طلبه عيسى ولم يُنفذ */
function working() { return ITEMS.filter(function (x) { return (x.k === 'order' && (x.st === 'new' || x.st === 'work')) || (x.k === 'cmd' && x.st === 'open'); }); }
function actLine(x) { return line(x, dayLabel(x.at) === 'اليوم' ? 'اليوم ' + clock(x.at) : ago(x.at)); }

/* قبل وصول البيانات لا يُقال «لا شيء عليك» ولا يُعرض صفر */
function viewWait() { return '<div class="hero"><div class="sum">' + greet() + '</div><div class="hi">' + (BAD ? 'تعذّر جلب بياناتك' : 'يُحضَّر ديوانك…') + '</div>' + (BAD ? '<div class="sum">بياناتك محفوظة، ويُعاد جلبها وحده بعد دقائق.</div>' : '') + '</div>' + (BAD ? '' : '<div class="card skel"></div><div class="card skel"></div>'); }
/* الرئيسية تجيب عن ثلاثة أسئلة فقط: ماذا يحتاج مني، ماذا أُنجز، كم وصل */
function viewHome() {
  var s = stats(), w = waiting(), wk = working(), acts = ITEMS.filter(isAct).sort(byAt);
  var h = '<div class="hero' + (w.length ? ' hot' : '') + '"><div class="sum">' + greet() + '</div><div class="hi">' +
    plural(w.length, 'شيء واحد يحتاج ردك', 'شيئان يحتاجان ردك', 'أشياء تحتاج ردك', 'شيئًا يحتاج ردك').replace(/^لا .*/, 'لا شيء عليك الآن') + '</div>' +
    '<div class="sum">' + (w.length ? checked() : 'سيصلك إشعار حين يحتاجك شيء') + '</div></div>';
  h += pushNotice();
  if (w.length) h += block('يحتاج ردك', w.map(function (x) { return isProb(x) ? probCard(x) : askCard(x); }).join(''));
  h += block('ما أنجزه Claude', '<div class="card wl">' + (acts.length ? acts.slice(0, 3).map(actLine).join('') : empty('act', 'يظهر هنا كل ما ينجزه Claude لك.')) +
    (wk.length ? '<button class="wr now" data-go="work"><span class="wt">يعمل الآن على ' + plural(wk.length, 'شيء واحد', 'شيئين', 'أشياء', 'شيئًا') + '</span><span class="more">اعرضها</span></button>' : '') + '</div>', goBtn('work', 'عرض الكل'));
  var last = ITEMS.filter(function (x) { return x.k === 'pay' && x.st === 'got'; }).sort(function (a, b) { return gotAt(b) - gotAt(a); })[0];
  h += block('المال', '<div class="card tap mny" data-go="money">' + moneyTop(s) + (last ? '<div class="lastp">آخر ما وصل: <b>' + num(last.amt) + ' ر.ع</b>' + (last.who ? ' من ' + whoT(last) : '') + '، ' + ago(gotAt(last)) + '</div>' : '') + '</div>', goBtn('money', 'التفاصيل'));
  return h;
}
function moneyTop(s) {
  return '<div class="mtop"><div class="got"><div class="n">' + num(s.month) + '<small>ر.ع</small></div><div class="l">وصلك هذا الشهر</div></div>' +
    '<div class="due"><div class="n">' + num(s.pending) + '<small>ر.ع</small></div><div class="l">لم يصلك بعد</div></div></div>';
}

/* الشغل: كل طلب في مكان واحد حسب حالته */
function viewWork() {
  var by = function (st) { return ITEMS.filter(function (x) { return x.k === 'order' && x.st === st; }); };
  var wk = working(), sent = by('sent'), hold = by('hold'), done = by('done'), acts = ITEMS.filter(isAct).sort(byAt);
  var price = function (x) { return x.amt ? '<span class="end">' + num(x.amt) + ' ر.ع</span>' : ''; };
  var h = '<h1 class="pg">الشغل</h1>' + (CFG.check ? '<p class="pgs">' + checked() + '</p>' : '');
  h += block('يعمل عليه Claude الآن', '<div class="card wl">' + (wk.length ? wk.map(function (x) { return line(x, x.k === 'cmd' ? 'طلبتَه أنت ' + ago(x.at) : 'بدأ ' + ago(x.at), price(x)); }).join('') : empty('check', 'لا يوجد شغل مفتوح الآن.')) + '</div>');
  if (sent.length) h += block('أُرسل للزبونة وننتظر ردها', '<div class="card wl">' + sent.map(function (x) { return line(x, 'آخر تحديث ' + ago(x.ut || x.at), price(x)); }).join('') + '</div>');
  if (hold.length || done.length) h += block('ليس الآن', (hold.length ? fold('hold', 'مؤجل لوقته', hold.map(function (x) { return line(x, '', price(x)); })) : '') + (done.length ? fold('done', 'انتهى', done.map(function (x) { return line(x, ago(x.ut || x.at), price(x)); })) : ''));
  h += block('ما أنجزه Claude', '<div class="card wl">' + (acts.length ? dayList(acts.slice(0, OPEN.acts ? 60 : 8), function (x) { return x.at; }, function (x) { return line(x, clock(x.at) + (x.b ? ' · ' + esc(x.b.length > 80 ? x.b.slice(0, 80) + '…' : x.b) : '')); }) + moreBtn('acts', acts.length, 8) : empty('act', 'يظهر هنا كل رد أو رابط أو مهمة ينجزها Claude.')) + '</div>');
  return h + '<button class="btn b-ghost wide" data-go="log">' + ic('log') + 'ابحث في كل ما سُجّل</button>';
}
function dayList(l, at, row) { var last = ''; return l.map(function (x) { var d = dayLabel(at(x)), o = d !== last ? '<div class="day">' + d + '</div>' : ''; last = d; return o + row(x); }).join(''); }
function moreBtn(key, n, lim) { return n > lim && !OPEN[key] ? '<button class="wr all" data-all="' + key + '">عرض الكل (' + n + ')</button>' : ''; }

function viewMoney() {
  var s = stats(), pays = ITEMS.filter(function (x) { return x.k === 'pay'; });
  var pick = function (st) { return pays.filter(function (x) { return x.st === st; }); };
  var gots = pick('got').sort(function (a, b) { return gotAt(b) - gotAt(a); }), wait = pick('wait'), back = pick('back').concat(pick('no'));
  var end = function (x) { return x.amt == null || x.amt === '' ? '<span class="end non">لم يُحدد</span>' : '<span class="end' + (x.st === 'got' ? ' ok' : '') + '">' + num(x.amt) + ' ر.ع</span>'; };
  var short = function (x) { return isShort(x) ? 'ناقص ' + num(x.due - (Number(x.amt) || 0)) + ' ر.ع' : ''; };
  var h = '<h1 class="pg">المال</h1><div class="card mny">' + moneyTop(s) + (s.total !== s.month ? '<div class="lastp">كل ما وصلك منذ البداية: <b>' + num(s.total) + ' ر.ع</b></div>' : '') + chart(pays) + '</div>';
  if (!pays.length) h += '<div class="card">' + empty('pay', 'لا مبالغ بعد. يسجّل Claude كل مبلغ تتفق عليه زبونة، ويحسبه واصلًا حين ترسل الإيصال.') + '</div>';
  if (wait.length) h += block('لم يصلك بعد', '<div class="card wl">' + wait.map(function (x) { return line(x, '', end(x)); }).join('') + '</div>');
  if (gots.length) h += block('وصلك', '<div class="card wl">' + dayList(gots.slice(0, OPEN.got ? 500 : 6), gotAt, function (x) { return line(x, short(x), end(x)); }) + moreBtn('got', gots.length, 6) + '</div>');
  if (back.length) h += fold('back', 'رجع أو لم يصل', back.map(function (x) { return line(x, stName(x), end(x)); }));
  return h + '<button class="btn b-ghost wide" data-act="addpay">' + ic('plus') + 'سجّل مبلغًا وصلك</button>';
}
function chart(pays) {
  var weeks = [], now = new Date(); now.setHours(0, 0, 0, 0);
  var start = now.getTime() - ((now.getDay() + 1) % 7) * 864e5; // بداية الأسبوع السبت
  for (var i = 7; i >= 0; i--) weeks.push({s: start - i * 7 * 864e5, v: 0});
  pays.forEach(function (x) { if (x.st !== 'got') return; var t = x.ansAt || x.ut || x.at; for (var i = weeks.length - 1; i >= 0; i--) if (t >= weeks[i].s) { weeks[i].v += Number(x.amt) || 0; break; } });
  var max = Math.max.apply(null, weeks.map(function (w) { return w.v; }));
  if (weeks.filter(function (w) { return w.v; }).length < 2) return ''; // عمود واحد لا يقول شيئًا
  return '<div style="font-size:13px;font-weight:700;color:var(--mute);margin-top:16px">ما وصل في آخر ثمانية أسابيع</div><div class="chart">' + weeks.map(function (w, i) {
    return '<div class="c"><em>' + (w.v ? num(w.v) : '') + '</em><i style="height:' + Math.max(3, w.v / max * 80) + '%"></i><span>' + (i === weeks.length - 1 ? 'هذا' : new Date(w.s).toLocaleDateString('ar', {day: 'numeric', month: 'numeric'})) + '</span></div>';
  }).join('') + '</div>';
}
function logFilter() {
  var q = FILT.log.trim(), kinds = FILT.kind || 'all';
  return ITEMS.filter(function (x) { return (kinds === 'all' || x.k === kinds) && (!q || [x.t, x.b, x.who, x.plat, x.ans].join(' ').indexOf(q) >= 0); }).sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
}
/* أرقام التقرير: nums = {محادثات: 7, روابط: 3} */
function numsRow(x) {
  var n = x.nums || {}, k = Object.keys(n); if (!k.length) return '';
  return '<div class="nums">' + k.slice(0, 4).map(function (l) { return '<div><b>' + (isNaN(n[l]) ? esc(n[l]) : num(n[l])) + '</b><span>' + esc(l) + '</span></div>'; }).join('') + '</div>';
}
/* المحادثة بين عيسى وClaude: تعليماته يمينًا، ورسائل Claude وأسئلته وتقاريره يسارًا */
function viewChat() {
  var l = ITEMS.filter(function (x) { return ['cmd', 'note', 'report', 'ask'].indexOf(x.k) >= 0; }).sort(function (a, b) { return (a.at || 0) - (b.at || 0); }), n = l.length;
  l = l.slice(OPEN.chat ? -200 : -20);
  var h = n > l.length && !OPEN.chat ? '<button class="chatday old" data-all="chat">عرض الرسائل الأقدم</button>' : '', last = '';
  if (!l.length) h += empty('chat', 'اكتب أول رسالة لـ Claude: سؤال أو مهمة أو تعليمات للرد على الزبونات.');
  l.forEach(function (x) {
    var d = dayLabel(x.at); if (d !== last) { h += '<div class="chatday">' + d + '</div>'; last = d; }
    var mine = x.k === 'cmd', full = mine && x.b ? x.b : x.t;
    h += '<div class="bub ' + (mine ? 'me' : 'cl') + '" data-open="' + esc(x.id) + '">' +
      (mine ? '' : '<small>' + (x.k === 'note' ? 'Claude' : KN[x.k]) + (x.who ? ' · ' + whoT(x) : '') + '</small>') +
      '<div class="bt">' + linkify(full) + '</div>' + (!mine && x.b ? '<div class="bb clamp">' + linkify(x.b) + '</div>' : '') + numsRow(x) + linkBtn(x) +
      '<div class="bm">' + clock(x.at) + (mine ? ' · ' + (x.st === 'done' ? 'تم ✓✓' : x.seen ? 'قرأها Claude ✓' : 'أُرسلت، وسيقرؤها Claude خلال دقائق') : isOpenAsk(x) ? ' · اضغط للرد' : '') + '</div></div>';
    if (x.ans) h += '<div class="bub ' + (x.ansBy === 'issa' ? 'me' : 'cl') + '" data-open="' + esc(x.id) + '"><small>ردًا على: ' + esc(x.t.slice(0, 50)) + '</small><div class="bt">' + linkify(x.ans) + '</div><div class="bm">' + clock(x.ansAt || x.ut) + '</div></div>';
    if (x.rep) h += '<div class="bub cl" data-open="' + esc(x.id) + '"><small>Claude · ردًا على: ' + esc(x.t.slice(0, 50)) + '</small><div class="bt">' + linkify(x.rep) + '</div><div class="bm">' + clock(x.repAt || x.ut) + '</div></div>';
  });
  return h + '<div class="composer" data-id="__chat"><div class="seg sug">' + SUGG.map(function (t) { return '<button class="chip" data-sg>' + t + '</button>'; }).join('') + '</div><div class="reply"><textarea rows="1" placeholder="اكتب سؤالًا أو مهمة لـ Claude…" aria-label="رسالة إلى Claude"></textarea><button class="send" aria-label="إرسال" disabled>' + ic('send') + '</button></div></div>';
}
var SUGG = ['أعطني ملخص اليوم', 'من لم يحوّل بعد؟', 'راجع الواتساب الآن', 'لا ترد على أحد الليلة'];
function sendCmd(v) { v = v.trim(); if (!v) return; var l = v.split('\n'); return addCmd(l[0].slice(0, 140), v.length > 140 || l.length > 1 ? v : ''); }
function viewLog() {
  var q = FILT.log.trim(), kinds = FILT.kind || 'all';
  var list = logFilter();
  var ks = [['all', 'الكل'], ['report', 'التقارير'], ['ask', 'الأسئلة'], ['cmd', 'ما طلبتَه'], ['act', 'ما أُنجز'], ['note', 'رسائل Claude'], ['pay', 'المال'], ['order', 'الطلبات']];
  var h = '<h1 class="pg">كل ما سُجّل<button class="more" data-go="work">رجوع</button></h1><input class="search" type="search" placeholder="ابحث باسم زبونة أو منصة أو كلمة…" value="' + esc(q) + '" data-search>' +
    '<div class="seg">' + ks.map(function (k) { return '<button class="chip' + (k[0] === kinds ? ' on' : '') + '" data-kind="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div>';
  return h + '<div id="logList">' + logList(list, q) + '</div>';
}
function logList(list, q) {
  if (!list.length) return '<div class="card">' + empty('log', q ? 'لا نتائج.' : 'السجل فارغ بعد.') + '</div>';
  var h = '', last = '';
  list.slice(0, 200).forEach(function (x) {
    var d = dayLabel(x.at); if (d !== last) { h += '<div class="day">' + d + '</div>'; last = d; }
    h += x.k === 'report' ? '<div class="card tap report" data-open="' + esc(x.id) + '"><div class="row">' + kico('report') + '<div style="flex:1;min-width:0"><div class="ttl">' + esc(x.t) + '</div><div class="meta">' + clock(x.at) + '</div></div></div>' + (x.b ? '<div class="body clamp">' + linkify(x.b) + '</div>' : '') + numsRow(x) + linkBtn(x) + '</div>' : rowCard(x);
  });
  return h;
}

/* ---------- العرض ---------- */
function shell() {
  var s = stats();
  var tabs = [['home', 'الرئيسية', 'home', s.wait], ['chat', 'راسل Claude', 'chat', 0], ['work', 'الشغل', 'order', 0], ['money', 'المال', 'pay', 0]], cur = TAB === 'log' ? 'work' : TAB;
  var perm = 'Notification' in window ? Notification.permission : 'denied';
  return (navigator.onLine ? '' : '<div class="offline">لا اتصال الآن، تعرض آخر نسخة محفوظة</div>') +
    '<header class="top"><div class="mark"></div><div class="grow"><h1>الديوان</h1><div class="sub">' + new Date().toLocaleDateString('ar', {weekday: 'long', day: 'numeric', month: 'long'}) + '</div></div>' +
    '<button class="ibtn" data-act="notif" aria-label="الإشعارات">' + ic('bell') + '<span class="dot' + (perm === 'granted' && localStorage.wadSub ? '' : ' off') + '"></span></button>' +
    '<button class="ibtn" data-act="settings" aria-label="الإعدادات">' + ic('gear') + '</button></header>' +
    '<main id="main"></main>' +
    '<nav class="tabs">' + tabs.map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (cur === t[0] ? 'on' : '') + '">' + ic(t[2]) + t[1] + (t[3] ? '<span class="badge">' + t[3] + '</span>' : '') + '</button>'; }).join('') + '</nav>';
}
var listenGen = 0, CFG = {}, unsubCfg = null, OPEN = {};
document.addEventListener('toggle', function (e) { if (e.target.matches && e.target.matches('details[data-k]')) OPEN[e.target.dataset.k] = e.target.open; }, true);
var drafts = {}, lastTab = '', chatN = 0, pendingOpen = '';
function render() {
  if (!auth || !auth.currentUser) return;
  if (document.activeElement && document.activeElement.matches && document.activeElement.matches('[data-search]')) { var L = document.getElementById('logList'); if (L) { L.innerHTML = logList(logFilter(), FILT.log.trim()); return; } }
  // احفظ ما يكتبه عيسى قبل إعادة الرسم
  document.querySelectorAll('[data-id] textarea').forEach(function (t) { drafts[t.closest('[data-id]').dataset.id] = t.value; });
  var foc = document.activeElement && document.activeElement.closest && document.activeElement.closest('[data-id]');
  var focId = foc && document.activeElement.tagName === 'TEXTAREA' ? foc.dataset.id : null;
  var sy = window.scrollY;
  if (!document.getElementById('main')) $app.innerHTML = shell();
  else { var tmp = el('<div>' + shell() + '</div>'); $app.querySelector('header').replaceWith(tmp.querySelector('header')); $app.querySelector('nav.tabs').replaceWith(tmp.querySelector('nav.tabs')); var off = $app.querySelector('.offline'), noff = tmp.querySelector('.offline'); if (off && !noff) off.remove(); else if (!off && noff) $app.prepend(noff); }
  var m = document.getElementById('main');
  m.innerHTML = !READY ? viewWait() : TAB === 'work' ? viewWork() : TAB === 'money' ? viewMoney() : TAB === 'log' ? viewLog() : TAB === 'chat' ? viewChat() : viewHome();
  m.className = 't-' + TAB + (lastTab !== TAB ? ' fade' : '');
  if (TAB === 'chat' && (lastTab !== 'chat' || m.querySelectorAll('.bub').length !== chatN)) sy = 1e7;
  lastTab = TAB; chatN = m.querySelectorAll('.bub').length;
  document.querySelectorAll('[data-id] textarea').forEach(function (t) { var id = t.closest('[data-id]').dataset.id; if (drafts[id]) t.value = drafts[id]; grow(t); });
  if (focId) { var t = document.querySelector('[data-id="' + focId + '"] textarea'); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }
  window.scrollTo(0, sy);
  var s = stats();
  try { if (navigator.setAppBadge) s.wait ? navigator.setAppBadge(s.wait) : navigator.clearAppBadge(); } catch (e) {}
  document.title = (s.wait ? '(' + s.wait + ') ' : '') + 'الديوان';
}
function grow(t) { t.style.height = 'auto'; t.style.height = Math.min(160, t.scrollHeight + 2) + 'px'; var b = t.parentNode.querySelector('.send'); if (b) b.disabled = !t.value.trim(); }

/* ---------- الأحداث ---------- */
document.addEventListener('input', function (e) {
  if (e.target.matches('.reply textarea')) grow(e.target);
  if (e.target.matches('[data-search]')) {
    FILT.log = e.target.value; clearTimeout(window._sq);
    window._sq = setTimeout(function () { var L = document.getElementById('logList'); if (!L) return; L.innerHTML = logList(logFilter(), FILT.log.trim()); }, 150);
  }
});
document.addEventListener('keydown', function (e) {
  if (e.target.matches('.reply textarea') && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); e.target.parentNode.querySelector('.send').click(); }
});
document.addEventListener('click', function (e) {
  var b;
  if ((b = e.target.closest('[data-tab], [data-go]'))) { TAB = b.dataset.tab || b.dataset.go; if (TAB !== lastTab) OPEN = {}; window.scrollTo(0, 0); render(); return; }
  if ((b = e.target.closest('[data-all]'))) { var fromEnd = document.documentElement.scrollHeight - window.scrollY; OPEN[b.dataset.all] = true; render(); if (b.dataset.all === 'chat') window.scrollTo(0, document.documentElement.scrollHeight - fromEnd); return; }
  if ((b = e.target.closest('[data-sg]'))) { var ta = document.querySelector('.composer textarea'); ta.value = b.textContent; grow(ta); ta.focus(); return; }
  if ((b = e.target.closest('[data-kind]'))) { FILT.kind = b.dataset.kind; render(); return; }
  if ((b = e.target.closest('[data-opt]'))) {
    var c = b.closest('[data-id]'), x = find(c.dataset.id), o = x && (x.opts || [])[+b.dataset.opt];
    if (o) { delete drafts[x.id]; answer(x.id, o); } return;
  }
  if ((b = e.target.closest('.send'))) {
    var c2 = b.closest('[data-id]'), t = c2.querySelector('textarea');
    if (c2.dataset.id === '__chat') { var cv = t.value; delete drafts.__chat; t.value = ''; grow(t); sendCmd(cv); return; }
    if (t.value.trim()) { var v = t.value; delete drafts[c2.dataset.id]; t.value = ''; b.disabled = true; answer(c2.dataset.id, v); }
    return;
  }
  if ((b = e.target.closest('[data-ack]'))) { var c3 = find(b.closest('[data-id]').dataset.id); buzz(); upd(c3.id, c3.st === 'got' ? {ack: true, ansAt: gotAt(c3)} : {ack: true}); return; }
  if ((b = e.target.closest('[data-open]'))) { if (e.target.closest('a')) return; openItem(b.dataset.open); return; }
  if ((b = e.target.closest('[data-act]'))) {
    var a = b.dataset.act;
    if (a === 'settings') return settingsSheet();
    if (a === 'notif') return enablePush(true);
    if (a === 'addpay') return paySheet();
    if (a === 'install') return doInstall();
  }
});
function find(id) { for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i]; return null; }

/* ---------- النوافذ السفلية ---------- */
function sheet(html, onMount) {
  var bg = el('<div class="sheet-bg"></div>'), sh = el('<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>' + html + '</div>');
  document.body.appendChild(bg); document.body.appendChild(sh);
  requestAnimationFrame(function () { bg.classList.add('in'); sh.classList.add('in'); });
  function close() { bg.classList.remove('in'); sh.classList.remove('in'); setTimeout(function () { bg.remove(); sh.remove(); }, 260); history.state && history.state.sheet && history.back(); }
  bg.addEventListener('click', close);
  sh.addEventListener('click', function (e) { if (e.target.closest('.x,[data-close]')) close(); });
  history.pushState({sheet: 1}, '');
  var onPop = function () { window.removeEventListener('popstate', onPop); bg.classList.remove('in'); sh.classList.remove('in'); setTimeout(function () { bg.remove(); sh.remove(); }, 260); };
  window.addEventListener('popstate', onPop);
  if (onMount) onMount(sh, close);
  return close;
}
var X = '<button class="x" aria-label="إغلاق">' + ic('x') + '</button>';
function openItem(id) {
  var x = find(id); if (!x) return;
  var h = '<h3>' + kico(x.k) + '<span style="flex:1">' + KN[x.k] + '</span>' + X + '</h3>' +
    '<div class="card" style="margin-top:10px"><div class="ttl">' + linkify(x.t) + '</div>' + meta(x) +
    '<div style="margin-top:8px;display:flex;gap:8px;align-items:center">' + pill(x) + (x.amt != null && x.amt !== '' ? money(x.amt) : '') + '</div>' +
    (x.b ? '<div class="body">' + linkify(x.b) + '</div>' : '') +
    linkBtn(x) +
    (x.ans ? '<div class="ans"><b>' + (x.ansBy === 'issa' ? 'ردك' : 'Claude') + ' (' + ago(x.ansAt) + '): </b>' + linkify(x.ans) + '</div>' : '') + repLine(x) +
    '</div>';
  if (x.k === 'order') {
    h += '<div class="fld"><span>غيّر حالة الطلب</span><div class="chips" style="margin:0">' + Object.keys(ST.order).map(function (k) { return '<button class="chip' + (x.st === k ? ' on' : '') + '" data-ost="' + k + '">' + ST.order[k] + '</button>'; }).join('') + '</div></div>';
  }
  if (x.k === 'pay' && x.st !== 'got') h += '<div class="btns"><button class="btn b-ok" data-pst="got">' + ic('check') + 'وصل</button>' + (x.st !== 'no' ? '<button class="btn b-bad" data-pst="no">لم يصل</button>' : '') + '</div>';
  if (x.k === 'pay' && x.st === 'got') h += '<div class="btns"><button class="btn b-ghost" data-pst="no">لم يصل فعلًا</button></div>';
  if (x.k !== 'cmd') h += '<div class="fld"><span>' + (isOpenAsk(x) ? 'ردك' : 'ملاحظة أو تعليمات حول هذا') + '</span><div class="reply" style="margin:0"><textarea rows="2" placeholder="اكتب هنا…"></textarea><button class="send" disabled>' + ic('send') + '</button></div></div>';
  sheet(h, function (sh, close) {
    sh.addEventListener('input', function (e) { if (e.target.tagName === 'TEXTAREA') grow(e.target); });
    sh.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ost]'); if (b) { upd(x.id, {st: b.dataset.ost, seen: false, ansBy: 'issa', ansAt: Date.now()}).then(function () { toast('تغيّرت حالة الطلب إلى <b>' + ST.order[b.dataset.ost] + '</b>'); }); close(); return; }
      b = e.target.closest('[data-pst]'); if (b) { confirmPay(x.id, b.dataset.pst === 'got'); close(); return; }
      b = e.target.closest('.send'); if (b) {
        var v = sh.querySelector('textarea').value.trim(); if (!v) return;
        if (isOpenAsk(x)) answer(x.id, v);
        else addCmd('بخصوص: ' + x.t, v + (x.who ? '\n(الزبونة: ' + x.who + ')' : '') + '\n[مرتبط بالسجل ' + x.id + ']');
        close();
      }
    });
  });
}
function tryOpen() { if (pendingOpen && find(pendingOpen)) { var id = pendingOpen; pendingOpen = ''; openItem(id); } }
function paySheet() {
  sheet('<h3>' + kico('pay') + '<span style="flex:1">مبلغ وصلك</span>' + X + '</h3>' +
    '<label class="fld"><span>المبلغ (ر.ع)</span><input id="pA" type="number" inputmode="decimal" min="0" step="0.1" placeholder="6"></label>' +
    '<label class="fld"><span>من؟</span><input id="pW" placeholder="اسم الزبونة"></label>' +
    '<label class="fld"><span>مقابل ماذا؟</span><input id="pT" placeholder="اشتراك الفصل الثاني: رياضيات ١ وعلوم ٢"></label>' +
    '<div class="btns"><button class="btn b-ok" id="pGo">' + ic('check') + 'تسجيل</button></div>', function (sh, close) {
    sh.querySelector('#pGo').addEventListener('click', function () {
      var a = sh.querySelector('#pA').value; if (!(Number(a) > 0)) { sh.querySelector('#pA').focus(); return; }
      addPay({amt: a, who: sh.querySelector('#pW').value.trim(), t: sh.querySelector('#pT').value.trim()}).then(function () { toast('سُجّل المبلغ'); }); close();
    });
  });
}
/* الشاشة الكاملة من manifest وحده: طلبها من الصفحة (requestFullscreen) يُظهر رسالة النظام عن الخروج منها كل مرة */
function installed() { return matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || !!navigator.standalone; }
function settingsSheet() {
  var perm = 'Notification' in window ? Notification.permission : 'unsupported';
  var standalone = installed();
  var dark = document.documentElement.dataset.theme === 'dark';
  var ios = /iphone|ipad/i.test(navigator.userAgent);
  sheet('<h3>' + ic('gear').replace('<svg', '<svg width="24" height="24"') + '<span style="flex:1">الإعدادات</span>' + X + '</h3><div class="card" style="margin-top:10px">' +
    '<div class="setrow"><div class="grow"><b>الإشعارات</b><div class="s">' + (perm === 'granted' && localStorage.wadSub ? 'مفعّلة على هذا الهاتف' : perm === 'denied' ? 'محظورة؛ فعّلها من إعدادات المتصفح للموقع' : perm === 'unsupported' ? (ios ? 'ثبّت التطبيق على الشاشة الرئيسية أولًا' : 'غير مدعومة في هذا المتصفح') : 'غير مفعّلة') + '</div></div>' +
    (perm === 'granted' && localStorage.wadSub ? '<button class="btn b-ghost" data-s="test">تجربة</button>' : '<button class="btn b-gold" data-s="push">تفعيل</button>') + '</div>' +
    '<div class="setrow"><div class="grow"><b>التثبيت على الهاتف</b><div class="s">' + (standalone ? 'مثبّت ✓' : ios ? 'من Safari: زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»' : 'ليفتح كتطبيق وتصل الإشعارات والتطبيق مغلق') + '</div></div>' +
    (!standalone && installEvt ? '<button class="btn b-gold" data-s="install">' + ic('dl') + 'تثبيت</button>' : '') + '</div>' +
    '<div class="setrow"><div class="grow"><b>الوضع الليلي</b></div><button class="btn b-ghost" data-s="theme">' + (dark ? 'نهاري' : 'ليلي') + '</button></div>' +
    '<div class="setrow"><div class="grow"><b>الحساب</b><div class="s">' + esc(auth.currentUser.email) + '</div></div><button class="btn b-bad" data-s="out">خروج</button></div>' +
    '</div><div class="meta" style="justify-content:center;margin-top:8px">الديوان · ' + ITEMS.length + ' سجلًا</div>', function (sh, close) {
    sh.addEventListener('click', function (e) {
      var b = e.target.closest('[data-s]'); if (!b) return; var s = b.dataset.s;
      if (s === 'push') { enablePush(true); close(); }
      if (s === 'test') { testLocal(); }
      if (s === 'install') { doInstall(); close(); }
      if (s === 'theme') { setTheme(dark ? 'light' : 'dark'); close(); }
      if (s === 'out') { if (confirm('تسجيل الخروج من هذا الهاتف؟')) { close(); logout(); } }
    });
  });
}
function logout() {
  var id = localStorage.wadSub, sw = navigator.serviceWorker;
  Promise.resolve(id && db.collection('wad_subs').doc(id).delete()).catch(function () {}).then(function () {
    return sw && sw.ready.then(function (r) { return r.pushManager && r.pushManager.getSubscription(); }).then(function (s) { return s && s.unsubscribe(); });
  }).catch(function () {}).then(function () { localStorage.removeItem('wadSub'); localStorage.removeItem('wadSync'); localStorage.removeItem('wadKey'); listenGen++; if (unsub) { unsub(); unsub = null; } if (unsubCfg) { unsubCfg(); unsubCfg = null; } return auth.signOut(); })
    .then(function () { return db.terminate(); }).then(function () { return db.clearPersistence(); }).catch(function () {}).then(function () { location.reload(); });
}
function setTheme(t) { document.documentElement.dataset.theme = t; localStorage.wadTheme = t; document.querySelector('meta[name=theme-color]').content = t === 'dark' ? '#0C1F2B' : '#173F55'; }

/* ---------- الإشعارات ---------- */
function pushNotice() {
  if (!('Notification' in window) || !('serviceWorker' in navigator)) {
    return /iphone|ipad/i.test(navigator.userAgent) ? '<div class="notice">' + ic('bell') + '<div class="grow">لتصلك الإشعارات: من Safari اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»، وافتح التطبيق من هناك.</div></div>' : '';
  }
  if (Notification.permission === 'granted' && localStorage.wadSub) return '';
  if (Notification.permission === 'denied') return '<div class="notice">' + ic('bell') + '<div class="grow">الإشعارات مغلقة على هذا الهاتف. اسمح بها من إعدادات المتصفح ليصلك كل جديد.</div></div>';
  return '<div class="notice">' + ic('bell') + '<div class="grow"><b>فعّل الإشعارات</b><br>ليصلك كل جديد والتطبيق مغلق.</div><button class="btn b-pri" data-act="notif">تفعيل</button></div>';
}
function u8(b64) { var p = '='.repeat((4 - b64.length % 4) % 4), s = atob((b64 + p).replace(/-/g, '+').replace(/_/g, '/')), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
function b64u(buf) { var s = '', a = new Uint8Array(buf); for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function hashId(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return 's' + h.toString(36) + s.length.toString(36); }
function enablePush(interactive) {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) { if (interactive) toast(/iphone|ipad/i.test(navigator.userAgent) ? 'ثبّت التطبيق على الشاشة الرئيسية أولًا، ثم فعّل الإشعارات من داخله' : 'هذا المتصفح لا يدعم الإشعارات؛ افتح التطبيق في Chrome'); return Promise.resolve(); }
  return Notification.requestPermission().then(function (p) {
    if (p !== 'granted') { if (interactive) toast('لم يُسمح بالإشعارات'); render(); return; }
    return navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) { return s || reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: u8(VAPID)}); });
    }).then(function (sub) {
      var j = sub.toJSON(), id = hashId(j.endpoint);
      return db.collection('wad_subs').doc(id).set({ep: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, ua: navigator.userAgent.slice(0, 160), at: Date.now()}).then(function () {
        var first = localStorage.wadSub !== id; localStorage.wadSub = id; render();
        if (interactive && first) toast('تفعّلت الإشعارات ✓ ستصلك على هذا الهاتف');
        else if (interactive) testLocal();
      });
    }).catch(function (e) { if (interactive) toast('تعذّر تفعيل الإشعارات: ' + esc(e.message)); });
  });
}
function testLocal() {
  navigator.serviceWorker.ready.then(function (reg) { reg.showNotification('الديوان', {body: 'هكذا يصلك إشعار Claude ✓', icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', dir: 'rtl', lang: 'ar', tag: 'test'}); });
}
var seenIds = null;
function notifyNew(changes) {
  if (seenIds === null) return;
  changes.forEach(function (c) {
    if (c.type !== 'added') return; var x = c.doc.data();
    if (x.by !== 'claude' || x.k === 'act' || (x.at || 0) < BOOT_AT) return;
    buzz();
    var t = x.k === 'ask' ? 'سؤال جديد' : x.k === 'pay' ? 'مبلغ' : x.k === 'order' ? 'طلب' : x.k === 'report' ? 'تقرير' : 'جديد';
    toast('<b>' + t + '</b> ' + esc(x.who ? x.who + ': ' : '') + esc(x.t), 4500);
  });
}

/* ---------- التثبيت ---------- */
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; });
function doInstall() { if (!installEvt) { toast('من قائمة Chrome ⋮ اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»'); return; } installEvt.prompt(); installEvt.userChoice.finally(function () { installEvt = null; }); }

/* ---------- الدخول ---------- */
function viewLogin(err) {
  $app.innerHTML = '<div class="login"><div class="mark big" style="animation:none"></div><h1>الديوان</h1><p>متابعة أعمالك وتقارير Claude</p>' +
    '<form id="lf"><input id="lp" type="password" autocomplete="current-password" placeholder="كلمة المرور" required><button>دخول</button><div class="err">' + (err || '') + '</div></form></div>';
  var f = document.getElementById('lf');
  f.addEventListener('submit', function (e) {
    e.preventDefault(); var b = f.querySelector('button'); b.disabled = true; b.textContent = '…';
    var pw = document.getElementById('lp').value;
    auth.signInWithEmailAndPassword(OWNER, pw).then(function () { localStorage.wadKey = pw; }, function (er) {
      var c = er.code || '';
      if (MOVED && !/too-many|network/.test(c)) return viaOld(pw);
      viewLogin(c.indexOf('too-many') >= 0 ? 'محاولات كثيرة، انتظر قليلًا ثم أعد المحاولة' : c.indexOf('network') >= 0 ? 'لا اتصال بالإنترنت' : 'كلمة المرور غير صحيحة');
    });
  });
  setTimeout(function () { var p = document.getElementById('lp'); p && p.focus(); }, 100);
}

/* ---------- التشغيل ---------- */
function listen() {
  if (unsub) unsub();
  if (unsubCfg) unsubCfg();
  unsubCfg = db.collection('wad_cfg').doc('main').onSnapshot(function (d) { CFG = d.data() || {}; if (TAB === 'home' || TAB === 'work') render(); }, function () {});
  /* الحصة اليومية محدودة: القراءة الكاملة مرة كل يوم، وبعدها النسخة المحفوظة على الهاتف + ما تغيّر فقط (mt) */
  var col = db.collection('wad_items'), st = {}, map = {}, gen = ++listenGen;
  try { st = JSON.parse(localStorage.wadSync || '{}'); } catch (e) {}
  var full = !st.mt || Date.now() - (st.full || 0) > 864e5;
  function put(snap) { snap.forEach(function (d) { var x = d.data(); x.id = d.id; map[d.id] = x; }); }
  function show() {
    ITEMS = Object.keys(map).map(function (k) { return map[k]; });
    ITEMS.forEach(function (x) { if (x.k === 'pay' && x.st === 'claimed') x.st = 'got'; });
    ITEMS.sort(function (a, b) { return (b.ut || b.at || 0) - (a.ut || a.at || 0); });
    READY = true; BAD = false; render(); tryOpen();
  }
  function save(isFull) {
    var mt = st.mt || 0; ITEMS.forEach(function (x) { mt = Math.max(mt, x.mt || x.ut || 0); });
    st = {mt: Math.min(mt, Date.now()), n: ITEMS.length, full: isFull ? Date.now() : st.full}; localStorage.wadSync = JSON.stringify(st);
  }
  function fail(e) {
    if (gen !== listenGen) return;
    console.warn(e); if (ITEMS.length) READY = true; else BAD = true; render(); var c = String(e.code);
    if (c.indexOf('permission') >= 0) return toast('لا صلاحية لقراءة البيانات', 6000);
    if (c.indexOf('exhausted') >= 0) toast('المزامنة متوقفة مؤقتًا لنفاد حصة اليوم. المعروض آخر نسخة محفوظة.', 8000);
    setTimeout(function () { if (gen === listenGen && auth.currentUser) listen(); }, 10 * 60000);
  }
  function follow() {
    if (gen !== listenGen) return;
    unsub = col.where('mt', '>', (st.mt || 0) - 10 * 60000).onSnapshot(function (snap) {
      var ch = snap.docChanges();
      seenIds = true; notifyNew(ch.filter(function (c) { return !map[c.doc.id]; }));
      ch.forEach(function (c) { if (c.type === 'removed') delete map[c.doc.id]; else { var x = c.doc.data(); x.id = c.doc.id; map[x.id] = x; } });
      show(); if (!snap.metadata.fromCache && !snap.metadata.hasPendingWrites) save(false);
    }, fail);
  }
  function loadAll() { return col.get({source: 'server'}).then(function (q) { if (gen !== listenGen) return; map = {}; put(q); show(); save(true); }); }
  col.get({source: 'cache'}).then(function (q) { if (gen !== listenGen) return; put(q); if (q.size) show(); return full || q.size < (st.n || 0) ? loadAll() : null; }, loadAll).then(follow, fail);
}
/* الدخول بلا كلمة سر (طلب عيسى 2026-12-24): رابط عيسى الخاص #k=… يُفتح مرة واحدة فيُحفظ المفتاح على هاتفه،
   وأي انقطاع للجلسة بعدها يُعاد الدخول وحده. البيانات تبقى مغلقة على من معه الرابط العام فقط. */
var keyTry = 0, keyT = null;
function takeKey() {
  var m = location.hash.match(/^#k=(.+)/); if (!m) return '';
  history.replaceState(null, '', location.pathname + location.search);
  try { return decodeURIComponent(m[1]); } catch (e) { return ''; }
}
function keyLogin(key) {
  clearTimeout(keyT);
  $app.innerHTML = '<div class="empty" style="padding-top:30vh">' + ic('sparkle') + 'يفتح الديوان…</div>';
  return auth.signInWithEmailAndPassword(OWNER, key).then(function () { keyTry = 0; localStorage.wadKey = key; }, function (e) {
    var c = String(e && e.code);
    if (/network|too-many|internal|timeout/.test(c)) {
      $app.innerHTML = '<div class="empty" style="padding-top:30vh">' + ic('bell') + 'لا يوجد اتصال الآن. يُعاد فتح الديوان وحده.</div>';
      keyT = setTimeout(function () { if (!auth.currentUser) keyLogin(key); }, /too-many/.test(c) ? 15 * 60000 : Math.min(60000, 4000 * Math.pow(2, keyTry++))); return;
    }
    if (MOVED) return viaOld(key);
    if (localStorage.wadKey === key) localStorage.removeItem('wadKey');
    viewLogin();
  });
}
/* الرابط الخاص وكلمة المرور القديمان يبقيان صالحين: يُفتح بهما القديم فيُسلّم المفتاح الجديد */
function viaOld(key) { localStorage.wadKey = key; localStorage.removeItem('wadMoved'); location.reload(); }
/* النقل: يُرفع كل ما كُتب على هذا الهاتف ولم يصل، ثم يُنسخ إلى الجديد ما تغيّر بعد النسخة الكاملة، والأحدث يغلب.
   أي تعذّر (لا اتصال، أو نفدت حصة القديم) يُبقي الديوان يعمل على القديم، ويُعاد النقل عند الفتح التالي. */
function moveOut() {
  var over = false, to = null, col = db.collection('wad_items');
  $app.innerHTML = '<div class="empty" style="padding-top:30vh">' + ic('sparkle') + 'يُحدَّث الديوان…</div>';
  var work = db.collection('wad_cfg').doc('move').get({source: 'server'}).then(function (d) {
    var m = d.exists && d.data(); if (!m || !m.ready || !m.key) return false;
    return db.waitForPendingWrites().then(function () { return col.where('mt', '>', m.cut).get({source: 'server'}); }).then(function (q) {
      var app2 = firebase.apps.filter(function (a) { return a.name === 'move'; })[0] || firebase.initializeApp(EMU ? Object.assign({}, FB_NEW, {projectId: 'demo-diwan2'}) : FB_NEW, 'move'), a2 = app2.auth(), d2 = app2.firestore();
      if (EMU) { a2.useEmulator('http://127.0.0.1:9099', {disableWarnings: true}); d2.useEmulator('127.0.0.1', 8080); }
      return a2.signInWithEmailAndPassword(OWNER, m.key).then(function () {
        return q.docs.reduce(function (p, x) { return p.then(function () {
          if (over) throw new Error('timeout');
          var ref = d2.collection('wad_items').doc(x.id), v = x.data();
          return d2.runTransaction(function (t) { return t.get(ref).then(function (n) { if (!n.exists || (n.data().mt || 0) < (v.mt || 0)) t.set(ref, v); }); });
        }); }, Promise.resolve());
      }).then(function () { if (over) return false; localStorage.wadKey = m.key; localStorage.removeItem('wadSync'); localStorage.wadMoved = '1'; return true; });
    });
  });
  return Promise.race([work, new Promise(function (ok) { to = setTimeout(function () { over = true; ok(false); }, 25000); })])
    .catch(function (e) { console.warn('move', e); over = true; return false; }).then(function (ok) { clearTimeout(to); return ok; });
}
function boot() {
  if (localStorage.wadTheme) setTheme(localStorage.wadTheme);
  else if (matchMedia('(prefers-color-scheme: dark)').matches) setTheme('dark');
  if (!window.firebase) { $app.innerHTML = '<div class="empty" style="padding-top:30vh">' + ic('bell') + 'تعذّر التحميل. تأكد من الاتصال وأعد فتح التطبيق.</div>'; return; }
  if (EMU) FB.projectId = MOVED ? 'demo-diwan2' : 'demo-diwan';
  firebase.initializeApp(FB); auth = firebase.auth(); db = firebase.firestore();
  if (EMU) { auth.useEmulator('http://127.0.0.1:9099', {disableWarnings: true}); db.useEmulator('127.0.0.1', 8080); }
  try { db.enablePersistence({synchronizeTabs: true}).catch(function () {}); } catch (e) {}
  var key = takeKey();
  window.addEventListener('hashchange', function () { var k = takeKey(); if (k && !auth.currentUser) keyLogin(k); });
  auth.onAuthStateChanged(function (u) {
    if (!u) { if (unsub) { unsub(); unsub = null; } ITEMS = []; READY = false; if (key || localStorage.wadKey) { var k = key || localStorage.wadKey; key = ''; keyLogin(k); } else viewLogin(); return; }
    if (key) { localStorage.wadKey = key; key = ''; }
    clearTimeout(keyT); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    (MOVED ? Promise.resolve(false) : moveOut()).then(function (moved) {
    if (moved) return location.reload();
    if (!auth.currentUser) return;
    $app.innerHTML = ''; render(); listen();
    if ('Notification' in window && Notification.permission === 'granted') enablePush(false);
    var m = location.hash.match(/^#\/item\/(.+)/); if (m) { pendingOpen = decodeURIComponent(m[1]); history.replaceState(null, '', location.pathname + location.search); tryOpen(); }
    });
  });
  window.addEventListener('online', render); window.addEventListener('offline', render);
  setInterval(function () { if (document.visibilityState === 'visible' && !document.querySelector('.sheet') && !(document.activeElement && /TEXTAREA|INPUT/.test(document.activeElement.tagName))) render(); }, 60000);
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.open) { pendingOpen = e.data.open; tryOpen(); } });
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
window.DIWAN = {items: function () { return ITEMS; }};
boot();
})();
