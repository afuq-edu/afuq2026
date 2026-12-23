/* منصة واحة العلم · مركز الاستبانات (قسم ٣٨): بناء، رابط مستقل وQR وواتساب، استقبال الردود بلا حساب، تحليل */
'use strict';
var QT = [['one', 'اختيار واحد'], ['many', 'اختيار متعدد'], ['list', 'قائمة منسدلة'], ['yn', 'نعم / لا'], ['likert', 'مقياس ليكرت الخماسي'], ['stars', 'تقييم بالنجوم'], ['rank', 'ترتيب أولويات'], ['short', 'إجابة قصيرة'], ['long', 'إجابة طويلة'], ['file', 'إرفاق صورة/ملف صغير']];
var LIK = ['غير موافق بشدة', 'غير موافق', 'محايد', 'موافق', 'موافق بشدة'];
var SVT = {
  parents:{title:'رضا أولياء الأمور عن تعلّم أبنائهم في الرياضيات والعلوم', aud:'أولياء الأمور', anon:true, qs:[['الصف الذي يدرس فيه ابنك/ابنتك', 'one', LISTS.g], ['يتابع المعلمات تقدم ابني بانتظام', 'likert'], ['الواجبات مناسبة لمستوى ابني', 'likert'], ['أتلقى تواصلًا كافيًا من المدرسة', 'likert'], ['قيّم تجربة ابنك في المجال عمومًا', 'stars'], ['ما الذي تقترحه للتحسين؟', 'long']]},
  needs:{title:'رصد الاحتياجات التدريبية للمعلمات', aud:'المعلمات', anon:false, kind:'needs', qs:[['الاحتياج التدريبي (الموضوع)', 'short', null, 1], ['المجال', 'one', ['التخطيط', 'الاستراتيجيات', 'التقويم', 'التقنية', 'إدارة الصف', 'الفروق الفردية', 'المحتوى العلمي', 'أخرى']], ['أسباب الاحتياج', 'long'], ['الأولوية', 'one', LISTS.pri], ['الفترة المفضلة للتنفيذ', 'short']]},
  workshop:{title:'تقييم ورشة/برنامج إنماء مهني', aud:'المعلمات', anon:true, qs:[['المحتوى مرتبط باحتياجي الفعلي', 'likert'], ['أستطيع تطبيق ما تعلمته في الصف', 'likert'], ['قيّمي المقدمة', 'stars'], ['أكثر ما استفدت منه', 'long']]}
};
function survUrl(id) { return location.origin + location.pathname + '?s=' + encodeURIComponent(id) + (DEMO ? '&demo=1' : '') + (EMU ? '&emu=1' : ''); }
function srvList() { return Object.keys(D.srv).map(function (k) { return Object.assign({id:k}, D.srv[k]); }).sort(by(function (x) { return x.ut || x.at || 0; }, true)); }
function respOf(id) { return Object.keys(D.resp).map(function (k) { return Object.assign({id:k}, D.resp[k]); }).filter(function (r) { return r.sid === id; }); }
var SST = {draft:'مسودة', open:'مفتوحة', closed:'مغلقة'};

VIEWS.surveys = function (s) {
  if (S.role === 't') return '<div class="empty">' + I('form') + 'تصلك الاستبانات المطلوبة في صفحة «ملفي وأعمالي».</div>';
  var q = S.q.surveys || {};
  if (q.an) return survAnalysis(q.an);
  var L = srvList();
  return head(s, isAdm() ? '<button class="btn gold" data-a="svnew">' + I('plus') + 'استبانة جديدة</button><button class="btn" data-a="svext">' + I('link') + 'أرشفة رابط Google/Microsoft Forms</button>' : '', 'بناء الاستبانات ومشاركتها برابط أو QR أو واتساب، وتحليل الردود فورًا') +
    (isAdm() ? '<div class="qa">' + Object.keys(SVT).map(function (k) { return '<button class="btn sm" data-a="svtpl" data-v="' + k + '">' + I('copy') + 'قالب: ' + esc(SVT[k].title) + '</button>'; }).join('') + '</div>' : '') +
    (L.length ? '<div class="svg">' + L.map(function (x) {
      var n = respOf(x.id).length;
      return '<div class="card sv"><div class="anlh"><b>' + I(x.kind === 'ext' ? 'link' : 'form') + esc(x.title) + '</b>' + chip(x.kind === 'ext' ? 'رابط خارجي' : SST[x.st || 'draft']) + '</div><p class="muted">' + esc(x.aud || '') + (x.kind === 'ext' ? '' : ' · ' + (x.qs || []).length + ' سؤال · ' + (x.anon ? 'مجهولة الهوية' : 'باسم المستجيب') + ' · <b>' + n + '</b> رد') + '</p>' +
        '<div class="qa">' + (x.kind === 'ext' ? '<a class="btn sm gold nod" target="_blank" rel="noopener" href="' + esc(x.url) + '">' + I('link') + 'فتح</a>' :
          '<button class="btn sm gold" data-a="svan" data-id="' + x.id + '">' + I('chart') + 'التحليل</button><button class="btn sm" data-a="svshare" data-id="' + x.id + '">' + I('share') + 'مشاركة</button>' +
          (isAdm() ? '<button class="btn sm" data-a="svedit" data-id="' + x.id + '">' + I('edit') + 'تعديل</button><button class="btn sm" data-a="svst" data-id="' + x.id + '">' + (x.st === 'open' ? I('lock') + 'إغلاق' : I('play') + (x.st === 'closed' ? 'إعادة فتح' : 'نشر')) + '</button><button class="btn sm" data-a="svcopy" data-id="' + x.id + '">' + I('copy') + 'نسخ</button>' : '')) +
          (isAdm() ? '<button class="ib" data-a="svdel" data-id="' + x.id + '" title="حذف">' + I('trash') + '</button>' : '') + '</div></div>';
    }).join('') + '</div>' : '<div class="empty">' + I('form') + '<b>لا استبانات بعد</b><span>ابدئي من قالب جاهز أو أنشئي استبانة جديدة.</span></div>');
};
function svBuilder(id, tpl) {
  var x = id ? JSON.parse(JSON.stringify(D.srv[id])) : tpl ? {title:tpl.title, aud:tpl.aud, anon:tpl.anon, once:true, kind:tpl.kind || '', qs:tpl.qs.map(function (q) { return {id:nid(), t:q[0], type:q[1], opts:q[2] ? q[2].slice() : (q[1] === 'rank' ? ['الخيار ١', 'الخيار ٢'] : []), req:!!q[3]}; })} : {title:'', aud:'أولياء الأمور', anon:true, once:true, qs:[]};
  var m = modal('<span class="mt">' + I('form') + 'مركز الاستبانات</span><h3>' + (id ? 'تعديل الاستبانة' : 'استبانة جديدة') + '</h3>', '<div id="svb"></div>', '<button class="btn gold" data-ok="open">' + I('send') + 'حفظ ونشر</button><button class="btn" data-ok="draft">' + I('check') + 'حفظ كمسودة</button><button class="btn" data-a="close">إلغاء</button>', 'form wide');
  function draw() {
    $('#svb', m).innerHTML = '<div class="fg"><div class="fi w"><label>عنوان الاستبانة</label><input data-sv="title" value="' + esc(x.title) + '"></div><div class="fi w"><label>وصف/تعليمات</label><textarea data-sv="desc" rows="2">' + esc(x.desc || '') + '</textarea></div>' +
      '<div class="fi"><label>الفئة المستهدفة</label><select data-sv="aud">' + LISTS.aud.map(function (a) { return '<option' + (a === x.aud ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select></div>' +
      '<div class="fi"><label>الهوية</label><select data-sv="anon"><option value="1"' + (x.anon ? ' selected' : '') + '>مجهولة (لا يُطلب الاسم)</option><option value="0"' + (!x.anon ? ' selected' : '') + '>باسم المستجيب</option></select></div>' +
      '<div class="fi"><label>تكرار الإجابة</label><select data-sv="once"><option value="1"' + (x.once !== false ? ' selected' : '') + '>مرة واحدة لكل جهاز</option><option value="0"' + (x.once === false ? ' selected' : '') + '>مسموح بالتكرار</option></select></div></div>' +
      '<div class="qs">' + x.qs.map(function (q, i) {
        var choice = /one|many|list|rank/.test(q.type);
        return '<div class="qb"><div class="qh"><b>' + (i + 1) + '</b><input data-q="' + i + '" data-f="t" value="' + esc(q.t) + '" placeholder="نص السؤال"><select data-q="' + i + '" data-f="type">' + QT.map(function (t) { return '<option value="' + t[0] + '"' + (t[0] === q.type ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') + '</select>' +
          '<label class="sw"><input type="checkbox" data-q="' + i + '" data-f="req"' + (q.req ? ' checked' : '') + '>إلزامي</label><button class="ib" data-qa="up" data-i="' + i + '">' + I('up') + '</button><button class="ib" data-qa="down" data-i="' + i + '">' + I('down') + '</button><button class="ib" data-qa="dup" data-i="' + i + '">' + I('copy') + '</button><button class="ib" data-qa="del" data-i="' + i + '">' + I('trash') + '</button></div>' +
          (choice ? '<textarea data-q="' + i + '" data-f="opts" rows="2" placeholder="خيار في كل سطر">' + esc((q.opts || []).join('\n')) + '</textarea>' : '') + '</div>';
      }).join('') + '</div><div class="qa">' + QT.map(function (t) { return '<button class="btn sm" data-qa="add" data-t="' + t[0] + '">' + I('plus') + t[1] + '</button>'; }).join('') + '</div>';
    toArabicDigits($('.qs', m));
  }
  draw();
  m.addEventListener('input', function (e) {
    var el = e.target;
    if (el.dataset.sv) { var k = el.dataset.sv; x[k] = k === 'anon' || k === 'once' ? el.value === '1' : el.value; }
    if (el.dataset.q != null && el.dataset.f) { var q = x.qs[+el.dataset.q]; if (el.dataset.f === 'req') q.req = el.checked; else if (el.dataset.f === 'opts') q.opts = el.value.split('\n').map(function (o) { return o.trim(); }).filter(Boolean); else { q[el.dataset.f] = el.value; if (el.dataset.f === 'type') draw(); } }
  });
  m.addEventListener('change', function (e) { if (e.target.dataset.f === 'type' || e.target.dataset.f === 'req') m.dispatchEvent(new Event('input')); });
  m.addEventListener('click', function (e) {
    var b = e.target.closest('[data-qa]'); if (!b) return; var i = +b.dataset.i, a = b.dataset.qa;
    if (a === 'add') x.qs.push({id:nid(), t:'', type:b.dataset.t, req:false, opts:/one|many|list|rank/.test(b.dataset.t) ? ['الخيار ١', 'الخيار ٢'] : []});
    if (a === 'del') x.qs.splice(i, 1);
    if (a === 'dup') x.qs.splice(i + 1, 0, Object.assign(JSON.parse(JSON.stringify(x.qs[i])), {id:nid()}));
    if (a === 'up' && i > 0) x.qs.splice(i - 1, 0, x.qs.splice(i, 1)[0]);
    if (a === 'down' && i < x.qs.length - 1) x.qs.splice(i + 1, 0, x.qs.splice(i, 1)[0]);
    draw();
  });
  $$('[data-ok]', m).forEach(function (b) {
    b.onclick = function () {
      if (!x.title.trim() || !x.qs.length) return toast('اكتبي العنوان وأضيفي سؤالًا واحدًا على الأقل', 1);
      if (x.qs.some(function (q) { return !String(q.t).trim(); })) return toast('هناك سؤال بلا نص', 1);
      var st = b.dataset.ok === 'open' ? 'open' : (x.st && x.st !== 'draft' ? x.st : 'draft'), sid = id || nid();
      var o = {title:x.title.trim(), desc:x.desc || '', aud:x.aud, anon:!!x.anon, once:x.once !== false, kind:x.kind || '', qs:x.qs, st:st, at:x.at || Date.now(), ut:Date.now(), by:S.uid};
      D.srv[sid] = o; col('srv').doc(sid).set(o).then(function () { toast(st === 'open' ? 'نُشرت الاستبانة' : 'حُفظت المسودة'); logA(id ? 'تعديل استبانة' : 'استبانة جديدة', 'surveys', sid, o.title); closeModal(); if (st === 'open') svShare(sid); }).catch(function (e) { toast('تعذّر الحفظ: ' + e.code, 1); });
    };
  });
}
function svShare(id) {
  var x = D.srv[id], u = survUrl(id), img = '';
  try { var q = qrcode(0, 'M'); q.addData(u); q.make(); img = '<img class="qr" alt="رمز QR للاستبانة" src="' + q.createDataURL(7, 2) + '">'; } catch (e) {}
  var wa = 'https://wa.me/?text=' + encodeURIComponent(x.title + '\n' + u);
  modal('<h3>مشاركة: ' + esc(x.title) + '</h3>', (x.st !== 'open' ? '<p class="note">' + I('alert') + 'الاستبانة ليست مفتوحة الآن؛ لن يستطيع أحد الإجابة حتى تنشريها.</p>' : '') + '<div class="share">' + img + '<div><div class="cred nod" dir="ltr">' + esc(u) + '</div><div class="qa"><button class="btn gold" data-a="cpy" data-v="' + esc(u) + '">' + I('copy') + 'نسخ الرابط</button><a class="btn nod" target="_blank" rel="noopener" href="' + esc(wa) + '">' + I('wa') + 'إرسال بواتساب</a><a class="btn nod" target="_blank" rel="noopener" href="' + esc(u) + '">' + I('eye') + 'معاينة</a></div><p class="muted">يفتح الرابط بلا حساب (لأولياء الأمور وغيرهم). ' + (x.anon ? 'الردود مجهولة الهوية ولا يُحفظ اسم المستجيب.' : 'يُطلب اسم المستجيب.') + '</p></div></div>');
}
function svToggle(id) { var x = D.srv[id], st = x.st === 'open' ? 'closed' : 'open'; x.st = st; col('srv').doc(id).update({st:st, ut:Date.now()}).then(function () { toast(st === 'open' ? 'فُتحت الاستبانة' : 'أُغلقت الاستبانة'); scheduleRender(); }); }
function svCopy(id) { var x = JSON.parse(JSON.stringify(D.srv[id])); x.title += ' (نسخة)'; x.st = 'draft'; x.at = x.ut = Date.now(); var n = nid(); col('srv').doc(n).set(x).then(function () { toast('نُسخت كمسودة'); }); }
function svExt() {
  var m = modal('<h3>أرشفة رابط نموذج خارجي</h3>', '<div class="fg"><div class="fi w"><label>العنوان</label><input id="xt"></div><div class="fi w"><label>الرابط (Google Forms / Microsoft Forms)</label><input id="xu" dir="ltr" type="url"></div><div class="fi"><label>الفئة</label><select id="xa">' + LISTS.aud.map(function (a) { return '<option>' + a + '</option>'; }).join('') + '</select></div></div><p class="muted">لتحليل ردودها هنا: صدّري الردود من النموذج الخارجي كملف Excel/CSV، ثم أنشئي استبانة بنفس الأسئلة واستوردي الملف إليها من شاشة التحليل.</p>', '<button class="btn gold" data-ok>' + I('check') + 'حفظ</button><button class="btn" data-a="close">إلغاء</button>', 'form');
  $('[data-ok]', m).onclick = function () { var t = $('#xt', m).value.trim(), u = $('#xu', m).value.trim(); if (!t || !/^https?:/.test(u)) return toast('العنوان والرابط', 1); col('srv').doc(nid()).set({title:t, url:u, aud:$('#xa', m).value, kind:'ext', st:'closed', qs:[], at:Date.now(), ut:Date.now()}).then(function () { closeModal(); toast('أُرشف الرابط'); }); };
}

/* ---------- التحليل ---------- */
function survAnalysis(id) {
  var x = D.srv[id]; if (!x) { S.q.surveys = {}; return VIEWS.surveys(sec('surveys')); }
  var R = respOf(id), n = R.length;
  var h = '<div class="vh"><div class="vt">' + I('chart') + '<div><h1>' + esc(x.title) + '</h1><p>' + n + ' رد · ' + chip(SST[x.st || 'draft']) + ' · ' + (x.anon ? 'مجهولة الهوية' : 'باسم المستجيب') + '</p></div></div><div class="va"><button class="btn" data-a="qset" data-s="surveys" data-k="an" data-v="">' + I('back') + 'رجوع</button><button class="btn" data-a="svshare" data-id="' + id + '">' + I('share') + 'مشاركة</button>' +
    (isAdm() ? '<button class="btn" data-a="svimp" data-id="' + id + '">' + I('upload') + 'استيراد ردود Excel/CSV</button>' : '') + '<button class="btn" data-a="svxls" data-id="' + id + '">' + I('xls') + 'Excel</button><button class="btn" data-a="svpdf" data-id="' + id + '">' + I('pdf') + 'تقرير PDF</button>' + (isAdm() ? '<button class="btn gold" data-a="svimpv" data-id="' + id + '">' + I('cycle') + 'إجراء تحسيني</button>' : '') + '</div></div>';
  if (!n) return h + '<div class="empty">' + I('inbox') + '<b>لا ردود بعد</b><span>شاركي الرابط أو رمز QR. تظهر الردود هنا لحظة وصولها.</span></div>';
  h += '<div id="paper" class="paper-lite">' + (x.qs || []).map(function (q, i) { return '<div class="card"><h3><b class="qn">' + (i + 1) + '</b>' + esc(q.t) + ' <small>(' + esc((QT.filter(function (t) { return t[0] === q.type; })[0] || [])[1] || '') + ')</small></h3>' + qAnalysis(q, R) + '</div>'; }).join('') + '</div>';
  return h;
}
function qAnalysis(q, R) {
  var A = R.map(function (r) { return (r.a || {})[q.id]; }).filter(function (v) { return v != null && v !== '' && !(Array.isArray(v) && !v.length); }), n = A.length;
  var head2 = '<p class="muted">أجاب ' + n + ' من ' + R.length + '</p>';
  if (!n) return head2;
  if (/one|list|yn/.test(q.type)) { var c = cnt(A, function (v) { return v; }), keys = q.type === 'yn' ? ['نعم', 'لا'] : (q.opts || []).concat(Object.keys(c).filter(function (k) { return (q.opts || []).indexOf(k) < 0; })); return head2 + hbars(keys.map(function (k) { return {l:k, v:(c[k] || 0) / n * 100, n:c[k] || 0}; }), {max:100, unit:'%'}); }
  if (q.type === 'many') { var c2 = cnt(A, function (v) { return v; }); return head2 + hbars(Object.keys(c2).map(function (k) { return {l:k, v:c2[k] / n * 100, n:c2[k]}; }).sort(by(function (x) { return x.v; }, true)), {max:100, unit:'%'}) + pareto(Object.keys(c2).map(function (k) { return {l:k, v:c2[k]}; })); }
  if (q.type === 'likert') { var a5 = avg(A.map(Number)), c3 = cnt(A, function (v) { return LIK[+v - 1]; }); return head2 + '<div class="kpis sm"><div class="kpi ' + (a5 >= 4 ? 'ok' : a5 >= 3 ? 'mid' : 'low') + '"><b>' + r1(a5) + ' / ٥</b><small>المتوسط</small></div><div class="kpi"><b>' + pc(A.filter(function (v) { return +v >= 4; }).length / n * 100) + '</b><small>موافقة</small></div></div>' + hbars(LIK.map(function (k) { return {l:k, v:(c3[k] || 0) / n * 100, n:c3[k] || 0}; }), {max:100, unit:'%'}); }
  if (q.type === 'stars') { var a = avg(A.map(Number)), c4 = cnt(A, function (v) { return v + ' ★'; }); return head2 + '<div class="kpis sm"><div class="kpi"><b>' + r1(a) + ' ★</b><small>المتوسط من ٥</small></div></div>' + hbars([5, 4, 3, 2, 1].map(function (k) { return {l:k + ' ★', v:(c4[k + ' ★'] || 0) / n * 100, n:c4[k + ' ★'] || 0}; }), {max:100, unit:'%', color:'#FFC53D'}); }
  if (q.type === 'rank') { var pos = {}; A.forEach(function (arr) { [].concat(arr).forEach(function (o, i) { (pos[o] = pos[o] || []).push(i + 1); }); }); return head2 + '<p class="cap">متوسط الترتيب (الأقل = أولوية أعلى)</p>' + hbars(Object.keys(pos).map(function (k) { return {l:k, v:avg(pos[k])}; }).sort(by(function (x) { return x.v; })), {max:(q.opts || []).length || 5}); }
  if (q.type === 'file') return head2 + A.map(function (v, i) { return '<a class="btn sm nod" download="' + esc(v.n || 'file') + '" href="' + esc(v.d || '') + '">' + I('file') + esc(v.n || ('ملف ' + (i + 1))) + '</a> '; }).join('');
  return head2 + '<div class="ans">' + A.slice(0, 200).map(function (v) { return '<p>' + esc(v) + '</p>'; }).join('') + '</div>';
}
function svRows(id) { var x = D.srv[id]; return respOf(id).map(function (r) { var o = {'التاريخ':fts(r.at)}; if (!x.anon) o['الاسم'] = r.nm || ''; (x.qs || []).forEach(function (q) { var v = (r.a || {})[q.id]; o[q.t] = q.type === 'likert' && v ? LIK[+v - 1] : q.type === 'file' && v ? (v.n || 'ملف') : Array.isArray(v) ? v.join('، ') : (v == null ? '' : v); }); return o; }); }
function svImport(id) {
  var x = D.srv[id], inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.xlsx,.xls,.csv';
  inp.onchange = function () {
    var rd = new FileReader(); rd.onload = function () {
      try {
        var wb = XLSX.read(rd.result, {type:'array'}), rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {defval:'', raw:false}), k = 0;
        rows.forEach(function (row) {
          var a = {};
          (x.qs || []).forEach(function (q) { var h = Object.keys(row).filter(function (c) { return norm(c).indexOf(norm(q.t).slice(0, 25)) >= 0 || norm(q.t).indexOf(norm(c)) >= 0 && c.length > 3; })[0]; if (!h) return; var v = String(row[h]).trim(); if (!v) return;
            if (q.type === 'likert') { var li = LIK.indexOf(v); a[q.id] = li >= 0 ? li + 1 : num(v); } else if (q.type === 'stars') a[q.id] = num(v); else if (q.type === 'many' || q.type === 'rank') a[q.id] = v.split(/[،,;]/).map(function (s) { return s.trim(); }).filter(Boolean); else a[q.id] = v; });
          if (Object.keys(a).length) { col('resp').doc(nid()).set({sid:id, a:a, at:Date.now(), src:'import'}); k++; }
        });
        toast(k ? 'استُورد ' + k + ' ردًا' : 'لم تُطابق الأعمدة نصوص الأسئلة', !k);
      } catch (e) { toast('تعذّرت قراءة الملف', 1); }
    }; var f0 = inp.files[0]; needLib(XL).then(function () { rd.readAsArrayBuffer(f0); }, function () { toast('تعذّر تحميل مكتبة Excel، تحقّقي من الاتصال', 1); });
  };
  inp.click();
}

/* ---------- صفحة الإجابة العامة (بلا حساب) ---------- */
function publicSurvey(id) {
  var app = $('#app'); app.className = 'pub-mode';
  app.innerHTML = '<div class="pubw"><div class="pubh">' + emblem() + '<div><b>' + esc(DEF.short) + '</b><small>' + esc(DEF.school) + '</small></div></div><div id="pv" class="card"><p class="muted">جارٍ التحميل…</p></div></div>';
  col('srv').doc(id).get().then(function (d) {
    var x = d.exists ? d.data() : null, pv = $('#pv');
    if (!x || x.st !== 'open') { pv.innerHTML = '<div class="empty">' + I('lock') + '<b>الاستبانة غير متاحة</b><span>قد تكون أُغلقت أو لم تُنشر بعد.</span></div>'; toArabicDigits(pv); return; }
    var key = 'waha_done_' + id;
    if (x.once !== false && ls(key)) { pv.innerHTML = '<div class="empty ok">' + I('check') + '<b>شكرًا لك</b><span>سبق إرسال إجابتك من هذا الجهاز.</span></div>'; toArabicDigits(pv); return; }
    pv.innerHTML = '<h1 class="pt">' + esc(x.title) + '</h1>' + (x.desc ? '<p>' + esc(x.desc) + '</p>' : '') + (x.anon ? '<p class="note">' + I('shield') + 'إجابتك مجهولة الهوية.</p>' : '') +
      '<form id="pf">' + (!x.anon ? '<div class="pq"><label>الاسم <i class="req">*</i></label><input name="_nm" required></div>' : '') + (x.qs || []).map(function (q, i) { return '<div class="pq" data-qid="' + q.id + '"><label>' + (i + 1) + '. ' + esc(q.t) + (q.req ? ' <i class="req">*</i>' : '') + '</label>' + qInput(q) + '</div>'; }).join('') +
      '<button class="btn gold big" type="submit">' + I('send') + 'إرسال</button></form>';
    toArabicDigits(pv);
    $$('.stars', pv).forEach(function (st) { st.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; st.dataset.v = b.dataset.v; $$('button', st).forEach(function (x) { x.classList.toggle('on', +x.dataset.v <= +b.dataset.v); }); }); });
    $$('.rank', pv).forEach(function (rk) { rk.addEventListener('click', function (e) { var b = e.target.closest('[data-mv]'); if (!b) return; var li = b.closest('li'), mv = +b.dataset.mv; if (mv < 0 && li.previousElementSibling) li.parentNode.insertBefore(li, li.previousElementSibling); if (mv > 0 && li.nextElementSibling) li.parentNode.insertBefore(li.nextElementSibling, li); }); });
    $('#pf').addEventListener('submit', function (e) {
      e.preventDefault(); var a = {}, miss = [];
      var files = [];
      (x.qs || []).forEach(function (q, i) {
        var box = $('[data-qid="' + q.id + '"]'), v;
        if (q.type === 'many') v = $$('input:checked', box).map(function (c) { return c.value; });
        else if (/one|yn|likert/.test(q.type)) { var c = $('input:checked', box); v = c ? (q.type === 'likert' ? +c.value : c.value) : ''; }
        else if (q.type === 'stars') v = +($('.stars', box).dataset.v || 0) || '';
        else if (q.type === 'rank') v = $$('li', box).map(function (l) { return l.dataset.v; });
        else if (q.type === 'file') { var f = $('input[type=file]', box).files[0]; if (f) files.push([q.id, f]); v = f ? 'f' : ''; }
        else v = $('input,textarea,select', box).value.trim();
        if (v !== '' && !(Array.isArray(v) && !v.length)) { if (q.type !== 'file') a[q.id] = v; } else if (q.req) miss.push(i + 1);
      });
      if (miss.length) return toast('أكمل الأسئلة الإلزامية: ' + miss.join('، '), 1);
      var nm = $('[name=_nm]') ? $('[name=_nm]').value.trim() : ''; if (!x.anon && !nm) return toast('اكتب الاسم', 1);
      Promise.all(files.map(function (p) { return new Promise(function (res, rej) { if (p[1].size > 300 * 1024) return rej(new Error('الملف أكبر من ٣٠٠ ك.ب')); var r = new FileReader(); r.onload = function () { a[p[0]] = {n:p[1].name, d:r.result}; res(); }; r.readAsDataURL(p[1]); }); }))
        .then(function () {
          var dev = ls('waha_dev') || (function () { var d = nid() + nid(); ls('waha_dev', d); return d; })();
          var rid = x.once !== false ? id + '_' + dev : nid(), o = {sid:id, a:a, at:Date.now()}; if (!x.anon) o.nm = nm;
          $('#pf button[type=submit]').disabled = true;
          return col('resp').doc(rid).set(o);
        }).then(function () { ls(key, 1); $('#pv').innerHTML = '<div class="empty ok">' + I('check') + '<b>وصلت إجابتك، شكرًا لك</b><span>' + esc(DEF.school) + '</span></div>'; toArabicDigits($('#pv')); })
        .catch(function (e) { var b = $('#pf button[type=submit]'); if (b) b.disabled = false; toast(/permission/.test(e.code || '') ? 'سبق الإرسال من هذا الجهاز أو أُغلقت الاستبانة' : (e.message || 'تعذّر الإرسال'), 1); });
    });
  }).catch(function (e) { $('#pv').innerHTML = '<div class="empty">' + I('lock') + 'الاستبانة غير متاحة.</div>'; });
}
function qInput(q) {
  var nm = 'q_' + q.id;
  switch (q.type) {
    case 'one': return '<div class="opts">' + (q.opts || []).map(function (o) { return '<label><input type="radio" name="' + nm + '" value="' + esc(o) + '"><span>' + esc(o) + '</span></label>'; }).join('') + '</div>';
    case 'many': return '<div class="opts">' + (q.opts || []).map(function (o) { return '<label><input type="checkbox" value="' + esc(o) + '"><span>' + esc(o) + '</span></label>'; }).join('') + '</div>';
    case 'list': return '<select><option value=""></option>' + (q.opts || []).map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') + '</select>';
    case 'yn': return '<div class="opts row"><label><input type="radio" name="' + nm + '" value="نعم"><span>نعم</span></label><label><input type="radio" name="' + nm + '" value="لا"><span>لا</span></label></div>';
    case 'likert': return '<div class="opts lik">' + LIK.map(function (o, i) { return '<label><input type="radio" name="' + nm + '" value="' + (i + 1) + '"><span>' + o + '</span></label>'; }).join('') + '</div>';
    case 'stars': return '<div class="stars" data-v="">' + [1, 2, 3, 4, 5].map(function (i) { return '<button type="button" data-v="' + i + '" aria-label="' + i + ' نجوم">★</button>'; }).join('') + '</div>';
    case 'rank': return '<ol class="rank">' + (q.opts || []).map(function (o) { return '<li data-v="' + esc(o) + '"><span>' + esc(o) + '</span><button type="button" data-mv="-1">' + I('up') + '</button><button type="button" data-mv="1">' + I('down') + '</button></li>'; }).join('') + '</ol><small class="muted">رتّب بالأسهم: الأعلى هو الأهم</small>';
    case 'long': return '<textarea rows="3"></textarea>';
    case 'file': return '<input type="file" accept="image/*,.pdf"><small class="muted">حتى ٣٠٠ ك.ب</small>';
    default: return '<input>';
  }
}
