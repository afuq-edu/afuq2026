/* ============================================================
   استمارة «متابعة أعمال الطلبة (الأنشطة التقويمية)» كما أرسلتها المعلم الأول،
   والتوقيع بالعلم، وبطاقة استكمال بيانات المنصة، وإضافة أسماء المعلمات دفعة واحدة.
   أسماء الطلبة: داخل سجل «teacher» فلا يراها إلا المعلم الأول والمديرة ومعلمتها، ولا تُكتب في سجل التعديلات.
   ============================================================ */
CRIT.swork = ['تنظيم أوراق الطلبة في ملف خاص بشكل مرتب وحسب قائمة الأسماء', 'التصحيح الدقيق في أعمال الطلبة', 'اكتمال وتنظيم الدرجات في السجل المصاحب مع التحبير', 'تقييم جميع الطلبة في الحوار الشفوي'];
READY.dev = ['استكمال رصد الدرجات في السجل المصاحب', 'تنظيم ملفات الطلبة حسب قائمة الأسماء', 'تنويع أدوات التقويم', 'تقديم تغذية راجعة مكتوبة للطلبة'];

/* ---------- التوقيع بالعلم ---------- */
function signOf(r) { return Object.keys(D.ack).map(function (k) { return D.ack[k]; }).filter(function (a) { return a.rid === r.id && a.tid === r.tid; })[0] || null; }
function canSign(r) { return S.role === 't' && r.sec === 'swork' && r.tid === S.tid && r.st !== 'pending' && !signOf(r); }
function toSign() { return S.role === 't' ? recs('swork').filter(canSign).sort(by(function (r) { return r.d.date || ''; }, true)) : []; }
function signCard() {
  var L = toSign(); if (!L.length) return '';
  return '<div class="card signc"><h3>' + I('pen') + 'بانتظار توقيعك بالعلم <small>(' + L.length + ')</small></h3>' + L.slice(0, 5).map(function (r) { return '<div class="sgr"><div data-a="open" data-id="' + r.id + '"><b>متابعة أعمال الطلبة</b><small>' + [fdate(r.d.date), r.d.g ? 'الصف ' + r.d.g : '', r.d.sb].filter(Boolean).map(esc).join(' · ') + '</small></div><button class="btn gold sm" data-a="sign" data-id="' + r.id + '">' + I('check') + 'وقّعتُ بالعلم</button></div>'; }).join('') + '</div>';
}
ACT.sign = function (b, id) {
  var o = {rid:id, uid:S.uid, tid:S.tid, name:S.me.name, at:Date.now()}, k = id + '_' + S.uid; D.ack[k] = o; b.disabled = true;
  col('ack').doc(k).set(o).then(function () { toast('سُجّل توقيعك بالعلم'); }).catch(function (e) { delete D.ack[k]; toast('تعذّر التوقيع: ' + (e.code || e.message), 1); renderView(); });
  closeModal(true); renderView();
};
var _open2 = openRec;
openRec = function (id) {
  _open2(id); var r = D.rec[id], m = $('.mroot'); if (!r || !m || r.sec !== 'swork') return;
  var g = signOf(r), dl = $('.mb .dl', m);
  if (dl && S.role !== 'm') { dl.insertAdjacentHTML('beforeend', '<div class="w"><dt>التوقيع بالعلم</dt><dd>' + (g ? '<span class="chip ok">' + I('check') + 'وقّعت ' + esc(g.name) + ' · ' + fts(g.at) + '</span>' : '<span class="chip mid">لم توقّع بعد</span>') + '</dd></div>'); toArabicDigits(dl.lastChild); }
  var mf = $('.mf', m), b = (canSign(r) ? '<button class="btn gold" data-a="sign" data-id="' + id + '">' + I('check') + 'وقّعتُ بالعلم</button>' : '');
  if (b) { if (mf) mf.insertAdjacentHTML('afterbegin', b); else $('.mbox', m).insertAdjacentHTML('beforeend', '<div class="mf">' + b + '</div>'); }
};

/* ---------- الاستمارة بشكلها الورقي (عرضية، أربع متابعات في الصفحة) ---------- */
function istRows(tid) { return vrecs('swork').filter(function (r) { return r.tid === tid && r.st !== 'pending' && (r.d.per || r.d.files || r.d.dev || r.d.studs || r.d.exec || (r.d.ck && String(r.d.ck.all) === String(critOf('swork').l))); }).sort(by(function (r) { return r.d.date || ''; })); }
function istBox(on, t) { return '<li class="' + (on ? 'y' : '') + '"><i>' + (on ? I('check') : '') + '</i>' + esc(t) + '</li>'; }
function istHTML(tid) {
  var L = istRows(tid), per = LISTS.per4, fl = LISTS.sfiles, pages = [], i; while (L.length % 4 || !L.length) L.push(null);
  for (i = 0; i < L.length; i += 4) pages.push(L.slice(i, i + 4));
  var head = '<tr><th rowspan="2">اليوم والتاريخ</th><th rowspan="2">الصف والمادة</th><th rowspan="2">الفترة التقويمية<small>(من السجل المصاحب)</small></th><th rowspan="2">أعمال الطلبة<small>(الملفات)</small></th><th rowspan="2">أسماء الطلبة الذين تمت متابعة درجاتهم من السجل المصاحب وأنشطتهم التقويمية</th><th colspan="2">الملاحظات</th><th colspan="2">التنفيذ</th><th rowspan="2">التوقيع بالعلم</th></tr><tr><th>جوانب التميز</th><th>أولويات التطوير</th><th>نفّذ</th><th>لم ينفّذ</th></tr>';
  var tx = function (v) { return esc(v || '').replace(/\n/g, '<br>'); };
  return pages.map(function (P, n) {
    return '<section class="istp">' + paperHead('متابعة أعمال الطلبة', 'الأنشطة التقويمية') + '<p class="istn"><span>اسم المعلمة: <b>' + esc(tid ? tname(tid) : '........................') + '</b></span><span>العام الدراسي ' + esc(S.F.y && S.F.y !== 'all' ? S.F.y : C('year')) + '</span></p><table class="ist"><colgroup>' + [8, 7, 9.5, 11.5, 14, 24, 13, 3.5, 3.5, 6].map(function (w) { return '<col style="width:' + w + '%">'; }).join('') + '</colgroup><thead>' + head + '</thead><tbody>' + P.map(function (r) {
      var d = r ? r.d : {}, ck = d.ck || {all:[], on:[]}, C4 = ck.all && ck.all.length ? ck.all : critOf('swork').l, g = r && signOf(r), day = d.date ? new Date(d.date + 'T12:00:00').toLocaleDateString('ar', {weekday:'long'}) : '';
      return '<tr><td>' + (d.date ? '<b>' + day + '</b><br>' + fdate(d.date) : '') + '</td><td>' + [d.g ? esc(d.g) + (d.cl ? ' / ' + esc(d.cl) : '') : '', esc(d.sb || '')].filter(Boolean).join('<br>') + '</td><td><ul>' + per.map(function (p) { return istBox([].concat(d.per || []).indexOf(p) >= 0, p); }).join('') + '</ul></td><td><ul>' + fl.map(function (p) { return istBox([].concat(d.files || []).indexOf(p) >= 0, p); }).join('') + '</ul></td><td>' + tx(d.studs) + '</td><td><ul>' + C4.map(function (p) { return istBox((ck.on || []).indexOf(p) >= 0, p); }).join('') + '</ul></td><td>' + tx([d.dev, d.notes, d.rec].filter(Boolean).join('\n')) + '</td><td class="c">' + (d.exec === 'نفّذ' ? I('check') : '') + '</td><td class="c">' + (d.exec === 'لم ينفّذ' ? I('check') : '') + '</td><td class="c">' + (g ? I('check') + '<small>' + fdate(iso(g.at)) + '</small>' : '') + '</td></tr>';
    }).join('') + '</tbody></table><div class="psig"><div>' + esc(C('ownerTitle')) + ': <b>' + esc(C('owner')) + '</b></div><div>التوقيع: ..................</div><div>' + (pages.length > 1 ? 'صفحة ' + (n + 1) + ' من ' + pages.length : '') + '</div></div></section>';
  }).join('');
}
function iso(ms) { var d = new Date(ms); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
var _crit1 = VIEWS.crit;
VIEWS.crit = function (s) {
  var h = _crit1(s); if (s.k !== 'swork') return h;
  h = h.replace('مع الملاحظات والتوصيات', 'مع أولويات التطوير والتوصيات').replace(/<p class="note">(?:(?!<\/p>)[\s\S])*معايير مقترحة[\s\S]*?<\/p>/, '');
  var T = S.role === 't' ? teachers().filter(function (t) { return t.id === S.tid; }) : teachers(), q = S.q.ist = S.q.ist || {}; if (!T.length) return h;
  var tid = T.some(function (t) { return t.id === q.t; }) ? q.t : (T.filter(function (t) { return istRows(t.id).length; })[0] || T[0]).id, i = h.indexOf('<h2 class="sec2">' + I('list') + 'سجل المتابعات');
  var c = '<div class="card istc"><h3>' + I('report') + 'الاستمارة الجاهزة للطباعة <small>تُعبّأ وحدها من المتابعات</small></h3><div class="fbar">' + (T.length > 1 ? '<select data-q="t" data-s="ist" aria-label="المعلمة">' + T.map(function (t) { return '<option value="' + t.id + '"' + (t.id === tid ? ' selected' : '') + '>' + esc(t.d.name) + '</option>'; }).join('') + '</select>' : '') + '<button class="btn gold" data-a="istpdf" data-v="' + tid + '">' + I('pdf') + 'PDF</button><button class="btn" data-a="istprt" data-v="' + tid + '">' + I('print') + 'طباعة</button></div><div class="istw"><div class="paper land">' + istHTML(tid) + '</div></div></div>';
  return signCard() + (i > 0 ? h.slice(0, i) + c + h.slice(i) : h + c);
};
ACT.istprt = function (b) { var w = $('#printzone') || document.body.appendChild(Object.assign(document.createElement('div'), {id:'printzone'})); w.innerHTML = '<div class="paper land">' + istHTML(b.dataset.v) + '</div>'; toArabicDigits(w); setTimeout(function () { window.print(); }, 200); };
ACT.istpdf = function (b) { var w = document.createElement('div'); w.className = 'paper land'; w.innerHTML = istHTML(b.dataset.v); toArabicDigits(w); toPDF(w, 'متابعة أعمال الطلبة - ' + tname(b.dataset.v)); };

/* اسم طالب لا يُكتب في ملف معلمة أخرى: مع اختيار أكثر من معلمة تُغلق خانة الأسماء */
var _smart1 = formSmart;
formSmart = function (f, s, d, o) {
  _smart1(f, s, d, o); if (s.k !== 'swork') return; var e = $('[name=studs]', f); if (!e) return;
  e.placeholder = 'اسم في كل سطر'; e.insertAdjacentHTML('afterend', '<small class="muted stn">' + I('lock') + '<span>تظهر الأسماء للمعلمة نفسها والإدارة فقط</span></small>');
  var chk = function () { var n = $$('[data-name="_tcs"] input:checked', f).length > 1; if (n) e.value = ''; e.disabled = n; $('.stn span', f).textContent = n ? 'اختاري معلمة واحدة لكتابة أسماء طلبتها' : 'تظهر الأسماء للمعلمة نفسها والإدارة فقط'; };
  f.addEventListener('change', chk); chk();
};

/* ---------- استكمال بيانات المنصة ---------- */
function setupSteps() {
  var o = D.cfg.idn || {};
  return [['sv', 'رؤية المدرسة', 'eye', !!o.sv], ['sm', 'رسالة المدرسة', 'send', !!o.sm], ['vision', 'رؤية المجال الثاني', 'eye', !!o.vision], ['mission', 'رسالة المجال الثاني', 'send', !!o.mission], ['values', 'القيم', 'gem', !!o.values && o.values !== IDN_DEF.values], ['names', 'أسماء المعلمات', 'users', teachers().length > 0]];
}
function setupCard() {
  if (!isAdm()) return ''; var L = setupSteps(), n = L.filter(function (x) { return x[3]; }).length; if (n === L.length) return '';
  return '<div class="card setup"><h3>' + I('edit') + 'أكملي بيانات منصتك <small>' + n + ' من ' + L.length + '</small></h3><div class="sus">' + L.map(function (x) { return '<button data-a="setup" data-k="' + x[0] + '" class="' + (x[3] ? 'ok' : '') + '">' + I(x[3] ? 'check' : x[2]) + '<b>' + x[1] + '</b><small>' + (x[3] ? 'مكتوبة · تعديل' : 'اضغطي للكتابة') + '</small></button>'; }).join('') + '</div></div>';
}
ACT.setup = function (b) {
  var k = b.dataset.k; if (k === 'names') return namesForm(); idnEdit();
  setTimeout(function () { var e = $('#idnf [name="' + k + '"]'); if (e) { e.scrollIntoView({block:'center'}); e.focus(); e.closest('.fi').classList.add('hot'); } }, 60);
};
function namesForm() {
  var m = modal('<span class="mt">' + I('users') + 'البيانات المهنية للمعلمات</span><h3>إضافة أسماء المعلمات</h3>', '<form class="fg"><div class="fi w"><label>اسم في كل سطر</label><textarea name="n" rows="9" placeholder="اكتبي أو الصقي الأسماء هنا"></textarea><small class="muted">' + (teachers().length ? 'المسجلات الآن: ' + esc(teachers().map(function (t) { return t.d.name; }).join('، ')) + '. الاسم المكرر لا يُضاف مرتين.' : 'المادة والصفوف تُكمل لاحقًا من بطاقة كل معلمة.') + '</small></div></form>', '<button class="btn gold" data-ok>' + I('check') + 'إضافة الأسماء</button><button class="btn" data-a="close">إلغاء</button>', 'form');
  $('[data-ok]', m).onclick = function () {
    var key = function (x) { return norm(x).replace(/\s+/g, ' ').trim(); }, have = teachers().map(function (t) { return key(t.d.name); }), A = $('[name=n]', m).value.split('\n').map(function (x) { return x.replace(/^[\s\-•\d٠-٩.)،]+/, '').replace(/\s+/g, ' ').trim(); }).filter(function (x) { var k = key(x); if (!k || have.indexOf(k) >= 0) return false; have.push(k); return true; });
    if (!A.length) return toast('لا أسماء جديدة لإضافتها', 1);
    closeModal(true); A.forEach(function (x) { saveRec({sec:'teachers', d:{name:x}}, true).catch(function () {}); }); toast('أُضيفت ' + pl(A.length, 'معلمة')); renderView();
  };
}
ACT.names = function () { namesForm(); };
var _tch1 = VIEWS.teachers;
VIEWS.teachers = function (s) { var h = _tch1(s); return canEdit() ? h.replace('<button class="btn" data-a="imp"', '<button class="btn" data-a="names">' + I('users') + 'إضافة أسماء دفعة واحدة</button><button class="btn" data-a="imp"') : h; };
var _dash2 = VIEWS.dash;
VIEWS.dash = function (s) { var h = _dash2(s), i = h.indexOf('<div class="qls">'); return i > 0 ? h.slice(0, i) + setupCard() + h.slice(i) : h; };
var _idv1 = VIEWS.identity;
VIEWS.identity = function (s) { var h = _idv1(s), i = h.indexOf('<div class="idplate">'); return i > 0 ? h.slice(0, i) + setupCard() + h.slice(i) : h; };
var _me1 = VIEWS.me;
if (_me1) VIEWS.me = function (s) { var h = _me1(s), c = signCard(), i = h.indexOf('<div class="qa big'); return !c ? h : i > 0 ? h.slice(0, i) + c + h.slice(i) : c + h; };
