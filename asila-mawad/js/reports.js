/* =====================================================================
   التقارير الشهرية والفصلية والسنوية، والتصدير (Excel وPDF) والطباعة، والاستيراد من Excel
   ===================================================================== */
'use strict';
PAGES.reports = function () {
  var C = cfg(), P = (periodSel('rep'), ST.f.rep), F = ST.f.repx = ST.f.repx || {sub: ''};
  if (!ST.f.rep._init) { ST.f.rep.t = 'month'; ST.f.rep._init = 1; var md = monthsWithData(ST.f.rep.y); if (md.length) ST.f.rep.m = md[md.length - 1]; }
  var h = banner('التقارير', 'تقارير شهرية وفصلية وسنوية جاهزة للطباعة والتصدير بصيغتي PDF وExcel، تُبنى من البيانات المحفوظة لحظة الطلب.', 'التقارير');
  h += '<div class="inner-page"><div class="wrap"><div class="toolbar rep-bar">' + periodSel('rep') +
    '<select data-rx="sub"><option value="">كل المواد الأساسية</option>' + C.subjects.map(function (s) { return '<option value="' + s.id + '"' + (F.sub === s.id ? ' selected' : '') + '>' + esc(s.n) + '</option>'; }).join('') + '</select>' +
    '<span class="count"></span><button class="btn-gold" data-act="rep-print">' + I('print') + 'طباعة</button><button class="btn-line" data-act="rep-pdf">' + I('pdf') + 'PDF</button><button class="btn-line" data-act="rep-xls">' + I('xls') + 'Excel</button></div>';
  h += '<p class="cap">' + I('edit') + ' يمكنك تعديل نص «الملاحظات والتوصيات» في التقرير مباشرة قبل الطباعة أو التصدير.</p>';
  h += '<div class="paper-wrap"><div class="paper" id="paper">' + reportHTML(P, F.sub) + '</div></div>';
  return h + '</div></div>';
};
document.addEventListener('change', function (e) { if (e.target.hasAttribute('data-rx')) { ST.f.repx[e.target.getAttribute('data-rx')] = e.target.value; render(); } });

function repModel(P, sub) {
  var C = cfg(), L = inP(recList(), P).filter(function (r) { return !sub || r.sub === sub; }), subs = sub ? [subj(sub)] : C.subjects;
  var gs = C.grades.filter(function (g) { return L.some(function (r) { return +r.g === +g; }); });
  var title = {month: 'التقرير الشهري', sem: 'التقرير الفصلي', year: 'التقرير السنوي'}[P.t] + ' لمؤشرات ' + (sub ? 'مادة ' + subj(sub).n : 'المواد الأساسية');
  return {P: P, L: L, subs: subs, gs: gs, A: agg(L), title: title, period: periodName(P),
    SA: subs.map(function (s) { var a = agg(L.filter(function (r) { return r.sub === s.id; })); a.s = s; return a; }),
    ms: P.t === 'month' ? [] : yearMonths(P.y).filter(function (m) { return L.some(function (r) { return r.m === m; }); })};
}
function reportHTML(P, sub) {
  var C = cfg(), M = repModel(P, sub), A = M.A, T = overallT();
  var h = '<header class="p-hd">' + emblem('#B8860B') + '<div><b>' + esc(C.school) + '</b><span>منصة أصيلة لحفظ وتحليل المواد الأساسية</span></div><div class="p-meta"><span>العام الدراسي: ' + esc(P.y) + '</span><span>تاريخ الإصدار: ' + today() + '</span></div></header>';
  h += '<h1 class="p-title">' + esc(M.title) + '</h1><p class="p-sub">' + esc(M.period) + '</p>';
  if (!M.L.length) return h + '<div class="p-empty">لا توجد بيانات محفوظة لهذه الفترة. اختر فترة أخرى أو أضف السجلات أولًا.</div>' + signs();
  h += '<div class="p-kpis">' + pk('السجلات', fx(M.L.length, 0)) + pk('المختبرون', fx(A.nt, 0)) + pk('متوسط التحصيل', pc(A.avg)) + pk('نسبة النجاح', pc(A.pass)) + pk('التفوق (أ+ب)', pc(A.exc)) + pk('المستوى هـ', pc(A.weak)) + '</div>';
  h += '<h2>أولًا: مؤشرات المواد مقابل المستهدف</h2><table class="p-tbl"><thead><tr><th>المادة</th><th>السجلات</th><th>المختبرون</th><th>المتوسط</th><th>المستهدف</th><th>النجاح</th><th>المستهدف</th><th>التفوق</th><th>المستوى هـ</th><th>الحالة</th></tr></thead><tbody>' +
    M.SA.map(function (a) { var st = !a.cnt ? 'none' : (stat(a.avg, a.s.tAvg) === 'low' || stat(a.pass, a.s.tPass) === 'low') ? 'low' : (stat(a.avg, a.s.tAvg) === 'ok' && stat(a.pass, a.s.tPass) === 'ok') ? 'ok' : 'near';
      return '<tr><th>' + esc(a.s.n) + '</th><td>' + a.cnt + '</td><td>' + fx(a.nt, 0) + '</td><td' + heat(a.avg, a.s.tAvg) + '>' + fx(a.avg) + '</td><td>' + a.s.tAvg + '</td><td' + heat(a.pass, a.s.tPass) + '>' + pc(a.pass) + '</td><td>' + a.s.tPass + '%</td><td>' + pc(a.exc) + '</td><td>' + pc(a.weak) + '</td><td><span class="chip st-' + st + '">' + STN[st] + '</span></td></tr>'; }).join('') +
    (M.SA.length > 1 ? '<tr class="tot"><th>الإجمالي</th><td>' + M.L.length + '</td><td>' + fx(A.nt, 0) + '</td><td>' + fx(A.avg) + '</td><td>' + fx(T.avg) + '</td><td>' + pc(A.pass) + '</td><td>' + fx(T.pass) + '%</td><td>' + pc(A.exc) + '</td><td>' + pc(A.weak) + '</td><td></td></tr>' : '') + '</tbody></table>';
  h += '<div class="p-charts"><div>' + barChart(M.SA.map(function (a) { return {l: a.s.n, v: a.avg, c: a.s.c, t: a.s.tAvg}; }), {w: 520, h: 220}) + '<p class="cap">متوسط التحصيل (العمود) والمستهدف (الخط)</p></div><div>' + stackRows(M.SA.map(function (a) { return {l: a.s.n, d: a.d}; })) + '</div></div>';
  h += '<h2>ثانيًا: توزيع الطلبة على المستويات</h2><table class="p-tbl"><thead><tr><th>المادة</th>' + LV.map(function (l) { return '<th>' + l.n + ' (' + l.r + ')</th>'; }).join('') + '<th>المجموع</th></tr></thead><tbody>' +
    M.SA.map(function (a) { return '<tr><th>' + esc(a.s.n) + '</th>' + LV.map(function (l) { return '<td>' + fx(a.d[l.k], 0) + ' <small>(' + (a.dt ? fx(a.d[l.k] / a.dt * 100, 0) : 0) + '%)</small></td>'; }).join('') + '<td>' + fx(a.dt, 0) + '</td></tr>'; }).join('') + '</tbody></table>';
  h += '<h2>ثالثًا: متوسط التحصيل حسب الصف والمادة</h2><table class="p-tbl"><thead><tr><th>الصف</th>' + M.subs.map(function (s) { return '<th>' + esc(s.n) + '</th>'; }).join('') + '<th>المتوسط العام</th><th>النجاح</th></tr></thead><tbody>' +
    M.gs.map(function (g) { var gl = M.L.filter(function (r) { return +r.g === +g; }), ga = agg(gl); return '<tr><th>' + gName(g) + '</th>' + M.subs.map(function (s) { var a = agg(gl.filter(function (r) { return r.sub === s.id; })); return '<td' + heat(a.avg, s.tAvg) + '>' + (a.cnt ? fx(a.avg) : '—') + '</td>'; }).join('') + '<td><b>' + fx(ga.avg) + '</b></td><td>' + pc(ga.pass) + '</td></tr>'; }).join('') + '</tbody></table>';
  if (M.ms.length > 1) {
    h += '<h2>رابعًا: التطور الشهري لمتوسط التحصيل</h2><table class="p-tbl"><thead><tr><th>المادة</th>' + M.ms.map(function (m) { return '<th>' + mShort(m) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      M.subs.map(function (s) { return '<tr><th>' + esc(s.n) + '</th>' + M.ms.map(function (m) { var a = agg(M.L.filter(function (r) { return r.sub === s.id && r.m === m; })); return '<td' + heat(a.avg, s.tAvg) + '>' + (a.cnt ? fx(a.avg) : '—') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    h += '<div class="p-line">' + lineChart(M.ms.map(mShort), M.subs.map(function (s) { return {n: s.n, c: s.c, v: M.ms.map(function (m) { return agg(M.L.filter(function (r) { return r.sub === s.id && r.m === m; })).avg; })}; }), {w: 760, h: 220, min: 40, max: 100, leg: 1}) + '</div>';
    if (M.P.t === 'year') {
      h += '<h2>خامسًا: مقارنة الفصلين الدراسيين</h2><table class="p-tbl"><thead><tr><th>المادة</th><th>متوسط ف1</th><th>متوسط ف2</th><th>التغير</th><th>نجاح ف1</th><th>نجاح ف2</th></tr></thead><tbody>' +
        M.subs.map(function (s) { var a1 = agg(M.L.filter(function (r) { return r.sub === s.id && +r.sem === 1; })), a2 = agg(M.L.filter(function (r) { return r.sub === s.id && +r.sem === 2; })), df = a1.avg != null && a2.avg != null ? a2.avg - a1.avg : null;
          return '<tr><th>' + esc(s.n) + '</th><td>' + fx(a1.avg) + '</td><td>' + fx(a2.avg) + '</td><td class="' + (df == null ? '' : df >= 0 ? 'up' : 'dn') + '">' + (df == null ? '—' : (df >= 0 ? '+' : '') + fx(df)) + '</td><td>' + pc(a1.pass) + '</td><td>' + pc(a2.pass) + '</td></tr>'; }).join('') + '</tbody></table>';
    }
  }
  var nd = needy(M.L, 12);
  h += '<h2>' + (M.ms.length > 1 ? (M.P.t === 'year' ? 'سادسًا' : 'خامسًا') : 'رابعًا') + ': الشعب التي تحتاج تدخلًا</h2>' + (nd.length ? '<table class="p-tbl"><thead><tr><th>الشعبة</th><th>المادة</th><th>المعلم</th><th>المتوسط</th><th>الفجوة عن المستهدف</th><th>المستوى هـ</th><th>الإجراء العلاجي المسجّل</th></tr></thead><tbody>' +
    nd.map(function (a) { var acts = M.L.filter(function (r) { return +r.g === +a.g && String(r.sec) === String(a.sec) && r.sub === a.s.id && r.act; }).map(function (r) { return r.act; }); return '<tr><th>' + gShort(a.g) + '/' + a.sec + '</th><td>' + esc(a.s.n) + '</td><td>' + esc(a.t || '—') + '</td><td>' + fx(a.avg) + '</td><td>' + fx(a.gap) + '</td><td>' + pc(a.weak) + '</td><td>' + esc(acts.slice(-1)[0] || '—') + '</td></tr>'; }).join('') + '</tbody></table>' : '<p>لا توجد شعب دون المستهدف بفارق كبير في هذه الفترة.</p>');
  var ins = insights(M.L);
  h += '<h2>الملاحظات والتوصيات</h2><div class="p-notes" contenteditable="true" spellcheck="false"><ul>' + ins.map(function (x) { return '<li>' + esc(x.x) + '</li>'; }).join('') +
    '<li>متابعة تنفيذ الخطط العلاجية للشعب المذكورة أعلاه، وقياس أثرها في التقويم القادم.</li><li>تعزيز الممارسات الناجحة في المواد التي حققت المستهدف وتبادلها بين المعلمين.</li></ul></div>';
  return h + signs();
}
function pk(t, v) { return '<div><small>' + t + '</small><b>' + v + '</b></div>'; }
function signs() { var C = cfg(); return '<div class="p-sign"><div><small>إعداد</small><b>' + esc(C.prep) + '</b><i></i></div><div><small>مديرة المدرسة</small><b>' + esc(C.principal) + '</b><i></i></div></div><footer class="p-ft">صدر من منصة أصيلة لحفظ وتحليل المواد الأساسية · ' + esc(C.school) + ' · ' + dt(Date.now()) + (ST.me ? ' · بواسطة ' + esc(ST.me.name) : '') + '</footer>'; }

/* ---------- الطباعة ---------- */
function printHTML(html, cls) {
  var pa = $('#printArea'); pa.className = cls || ''; pa.innerHTML = html; document.body.classList.add('printing');
  setTimeout(function () { window.print(); setTimeout(function () { document.body.classList.remove('printing'); pa.innerHTML = ''; }, 400); }, 120);
}
ACTS['rep-print'] = function () { if (!can('report')) return; var p = $('#paper'); D.log('print', {sum: 'طباعة ' + repTitle()}); printHTML('<div class="paper">' + p.innerHTML + '</div>'); };
ACTS['print-rec'] = function () {
  if (!can('report')) return; var L = recFilter(), C = cfg(), A = agg(L);
  D.log('print', {sum: 'طباعة جدول السجلات (' + L.length + ' سجل)'});
  printHTML('<div class="paper wide"><header class="p-hd">' + emblem('#B8860B') + '<div><b>' + esc(C.school) + '</b><span>منصة أصيلة لحفظ وتحليل المواد الأساسية</span></div><div class="p-meta"><span>تاريخ الطباعة: ' + today() + '</span></div></header><h1 class="p-title">سجلات المواد الأساسية</h1><p class="p-sub">' + L.length + ' سجل · المتوسط ' + pc(A.avg) + ' · النجاح ' + pc(A.pass) + '</p>' +
    '<table class="p-tbl sm"><thead><tr><th>الشهر</th><th>الصف/الشعبة</th><th>المادة</th><th>المعلم</th><th>نوع التقويم</th><th>المقيدون</th><th>المختبرون</th><th>المتوسط</th>' + LV.map(function (l) { return '<th>' + l.n + '</th>'; }).join('') + '<th>النجاح</th></tr></thead><tbody>' +
    L.map(function (r) { return '<tr><td>' + mName(r.m) + '</td><td>' + gShort(r.g) + '/' + esc(r.sec) + '</td><td>' + esc(subj(r.sub).n) + '</td><td>' + esc(r.t || '') + '</td><td>' + esc(r.kind || '') + '</td><td>' + num(r.n) + '</td><td>' + num(r.nt) + '</td><td>' + fx(num(r.avg)) + '</td>' + LV.map(function (l) { return '<td>' + num(r.d && r.d[l.k]) + '</td>'; }).join('') + '<td>' + pc(recPass(r)) + '</td></tr>'; }).join('') + '</tbody></table>' + signs() + '</div>');
};
function repTitle() { var P = ST.f.rep, s = ST.f.repx && ST.f.repx.sub; var M = repModel(P, s); return M.title + ' · ' + M.period; }

/* ---------- PDF ---------- */
ACTS['rep-pdf'] = function (b) {
  if (!can('report')) return; var el = $('#paper'); if (!el || !window.html2canvas || !window.jspdf) return toast('مكتبة PDF غير محمّلة', true);
  b.disabled = true; var old = b.innerHTML; b.innerHTML = '<span class="spin"></span>جارٍ الإنشاء…';
  var name = repTitle();
  toPDF(el, fileOf(ST.f.rep, ST.f.repx.sub)).then(function () { D.log('export', {sum: 'تصدير PDF: ' + name}); toast('نُزّل ملف PDF'); }).catch(function (e) { console.warn(e); toast('تعذّر إنشاء PDF، استخدم «طباعة» ثم «حفظ كـ PDF»', true); }).then(function () { b.disabled = false; b.innerHTML = old; });
};
function toPDF(el, name) {
  var clone2 = el.cloneNode(true), box = document.createElement('div');
  box.className = 'pdf-stage'; box.appendChild(clone2); document.body.appendChild(box);
  clone2.removeAttribute('id'); $$('[contenteditable]', clone2).forEach(function (x) { x.removeAttribute('contenteditable'); });
  var pageW = 794, pageH = 1123; /* A4 بدقة 96 */
  /* فواصل صفحات لطيفة: لا يُقطع جدول أو رسم بين صفحتين ما أمكن */
  var blocks = Array.prototype.slice.call(clone2.children), y = 0, pad = 40;
  clone2.style.width = pageW + 'px';
  return (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
    blocks.forEach(function (b) { var top = b.offsetTop, h = b.offsetHeight, pageEnd = Math.floor(top / pageH) * pageH + pageH - pad;
      if (h < pageH - 2 * pad && top + h > pageEnd && top < pageEnd) { var sp = document.createElement('div'); sp.style.height = (pageEnd - top + pad * 1.5) + 'px'; b.parentNode.insertBefore(sp, b); } });
    return html2canvas(clone2, {scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false, windowWidth: pageW});
  }).then(function (cv) {
    var pdf = new jspdf.jsPDF({unit: 'pt', format: 'a4', orientation: 'portrait'}), W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight();
    var pxPerPage = cv.width * (H / W), n = Math.ceil(cv.height / pxPerPage);
    for (var i = 0; i < n; i++) {
      var c = document.createElement('canvas'); c.width = cv.width; c.height = Math.min(pxPerPage, cv.height - i * pxPerPage);
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(cv, 0, -i * pxPerPage);
      if (i) pdf.addPage(); pdf.addImage(c.toDataURL('image/jpeg', .92), 'JPEG', 0, 0, W, c.height * W / c.width);
      pdf.setFontSize(8); pdf.setTextColor(140); pdf.text((i + 1) + ' / ' + n, W / 2, H - 14, {align: 'center'});
    }
    pdf.save(name + '.pdf'); box.remove();
  }, function (e) { box.remove(); throw e; });
}
function safeName(s) { return String(s).replace(/[\\/:*?"<>|]+/g, '-').slice(0, 90); }

/* ---------- Excel ---------- */
function wbNew() { var wb = XLSX.utils.book_new(); wb.Workbook = {Views: [{RTL: true}]}; return wb; }
function sheet(wb, name, rows, widths) { var ws = XLSX.utils.aoa_to_sheet(rows); ws['!cols'] = (widths || rows[0].map(function () { return 16; })).map(function (w) { return {wch: w}; }); ws['!views'] = [{RTL: true}]; XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31)); }
function r1(v) { return v == null || !isFinite(v) ? '' : Math.round(v * 10) / 10; }
function recRows(L) {
  return [['العام الدراسي', 'الفصل', 'الشهر', 'الصف', 'الشعبة', 'المادة', 'المعلم', 'نوع التقويم', 'المقيدون', 'المختبرون', 'المتوسط %', 'أ', 'ب', 'ج', 'د', 'هـ', 'نسبة النجاح %', 'نسبة التفوق %', 'ملاحظات', 'الإجراء العلاجي', 'أضافه', 'آخر تعديل']].concat(L.map(function (r) {
    var t = 0; LV.forEach(function (l) { t += num(r.d && r.d[l.k]); });
    return [r.y, +r.sem === 1 ? 'الأول' : 'الثاني', mName(r.m), +r.g, String(r.sec), subj(r.sub).n, r.t || '', r.kind || '', num(r.n), num(r.nt), num(r.avg)].concat(LV.map(function (l) { return num(r.d && r.d[l.k]); }))
      .concat([r1(recPass(r)), t ? r1((num(r.d.a) + num(r.d.b)) / t * 100) : '', r.note || '', r.act || '', r.cBy || '', r.uAt ? dt(r.uAt) : '']);
  }));
}
ACTS['xls-rec'] = function () {
  if (!can('report')) return; var L = recFilter(), wb = wbNew();
  sheet(wb, 'السجلات', recRows(L), [12, 8, 14, 6, 6, 16, 20, 18, 9, 9, 10, 5, 5, 5, 5, 5, 12, 12, 26, 26, 16, 20]);
  XLSX.writeFile(wb, 'asila-records-' + ymd() + '.xlsx');
  D.log('export', {sum: 'تصدير Excel لجدول السجلات (' + L.length + ' سجل)'}); toast('نُزّل ملف Excel');
};
ACTS['rep-xls'] = function () {
  if (!can('report')) return; var P = ST.f.rep, sub = ST.f.repx.sub, M = repModel(P, sub), C = cfg(), wb = wbNew();
  var head = [[C.school], ['منصة أصيلة لحفظ وتحليل المواد الأساسية'], [M.title + ' · ' + M.period], ['تاريخ الإصدار: ' + today()], []];
  sheet(wb, 'المؤشرات', head.concat([['المادة', 'السجلات', 'المختبرون', 'المتوسط %', 'المستهدف', 'النجاح %', 'المستهدف', 'التفوق %', 'المستوى هـ %', 'الحالة']]).concat(M.SA.map(function (a) {
    var st = !a.cnt ? 'none' : (stat(a.avg, a.s.tAvg) === 'low' || stat(a.pass, a.s.tPass) === 'low') ? 'low' : (stat(a.avg, a.s.tAvg) === 'ok' && stat(a.pass, a.s.tPass) === 'ok') ? 'ok' : 'near';
    return [a.s.n, a.cnt, a.nt, r1(a.avg), a.s.tAvg, r1(a.pass), a.s.tPass, r1(a.exc), r1(a.weak), STN[st]]; })).concat([['الإجمالي', M.L.length, M.A.nt, r1(M.A.avg), '', r1(M.A.pass), '', r1(M.A.exc), r1(M.A.weak), ''], [], ['إعداد: ' + C.prep, '', '', '', 'مديرة المدرسة: ' + C.principal]]), [22, 10, 12, 12, 10, 12, 10, 12, 12, 18]);
  sheet(wb, 'توزيع المستويات', [['المادة'].concat(LV.map(function (l) { return l.n + ' (' + l.r + ')'; })).concat(['المجموع'])].concat(M.SA.map(function (a) { return [a.s.n].concat(LV.map(function (l) { return a.d[l.k]; })).concat([a.dt]); })), [22, 12, 12, 12, 12, 14, 10]);
  sheet(wb, 'حسب الصف', [['الصف'].concat(M.subs.map(function (s) { return s.n; })).concat(['المتوسط العام', 'النجاح %'])].concat(M.gs.map(function (g) { var gl = M.L.filter(function (r) { return +r.g === +g; }), ga = agg(gl); return [gName(g)].concat(M.subs.map(function (s) { var a = agg(gl.filter(function (r) { return r.sub === s.id; })); return a.cnt ? r1(a.avg) : ''; })).concat([r1(ga.avg), r1(ga.pass)]); })), [18, 14, 14, 14, 14, 14, 12]);
  if (M.ms.length) sheet(wb, 'التطور الشهري', [['المادة'].concat(M.ms.map(mName))].concat(M.subs.map(function (s) { return [s.n].concat(M.ms.map(function (m) { var a = agg(M.L.filter(function (r) { return r.sub === s.id && r.m === m; })); return a.cnt ? r1(a.avg) : ''; })); })), [22].concat(M.ms.map(function () { return 14; })));
  var nd = needy(M.L, 30); sheet(wb, 'شعب تحتاج تدخلا', [['الصف', 'الشعبة', 'المادة', 'المعلم', 'المتوسط %', 'الفجوة', 'المستوى هـ %']].concat(nd.map(function (a) { return [+a.g, a.sec, a.s.n, a.t || '', r1(a.avg), r1(a.gap), r1(a.weak)]; })), [8, 8, 18, 22, 12, 10, 12]);
  sheet(wb, 'الملاحظات', [['الملاحظات والتوصيات']].concat($$('#paper .p-notes li').map(function (li) { return [li.textContent]; })), [120]);
  sheet(wb, 'السجلات', recRows(M.L), [12, 8, 14, 6, 6, 16, 20, 18, 9, 9, 10, 5, 5, 5, 5, 5, 12, 12, 26, 26, 16, 20]);
  var name = M.title + ' · ' + M.period; XLSX.writeFile(wb, fileOf(P, sub) + '.xlsx');
  D.log('export', {sum: 'تصدير Excel: ' + name}); toast('نُزّل ملف Excel');
};

/* ---------- الاستيراد من Excel ---------- */
var TPL = ['الشهر (مثل 2026-11)', 'الصف', 'الشعبة', 'المادة', 'المعلم', 'نوع التقويم', 'المقيدون', 'المختبرون', 'المتوسط %', 'أ', 'ب', 'ج', 'د', 'هـ', 'ملاحظات', 'الإجراء العلاجي'];
ACTS['import'] = function () {
  if (!can('add')) return;
  modal('<h3>' + I('upload') + ' استيراد السجلات من Excel</h3><ol class="steps"><li>نزّل القالب واملأه: صف لكل شعبة ومادة وشهر. اكتب اسم المادة كما في المنصة (' + cfg().subjects.map(function (s) { return esc(s.n); }).join('، ') + ').</li><li>ارفع الملف، فتظهر معاينة قبل الحفظ.</li><li>الاستيراد يضيف سجلات جديدة فقط، ولا يحذف أو يغيّر أي سجل موجود.</li></ol>' +
    '<div class="row-btns"><button class="btn-line" id="tplB">' + I('download') + 'تنزيل القالب</button><label class="btn-gold file">' + I('upload') + 'اختيار ملف Excel<input type="file" id="impF" accept=".xlsx,.xls,.csv" hidden></label></div><div id="impOut"></div>', true);
  $('#tplB').onclick = function () { var wb = wbNew(), C = cfg(); sheet(wb, 'السجلات', [TPL, [curMonth(), C.grades[0], '1', C.subjects[0] ? C.subjects[0].n : '', '', C.kinds[0], 30, 29, 78.5, 8, 9, 7, 3, 2, '', '']], [18, 6, 6, 16, 20, 18, 10, 10, 10, 5, 5, 5, 5, 5, 24, 24]); XLSX.writeFile(wb, 'asila-import-template.xlsx'); };
  $('#impF').onchange = function () {
    var f = this.files[0]; if (!f) return; var rd = new FileReader();
    rd.onload = function () {
      try {
        var wb = XLSX.read(rd.result, {type: 'array'}), rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {header: 1, raw: false, defval: ''}).slice(1).filter(function (r) { return r.join('').trim(); });
        var C = cfg(), ok = [], bad = [];
        rows.forEach(function (r, i) {
          var m = String(r[0]).trim().replace(/\//g, '-'), mm = /^(\d{4})-(\d{1,2})$/.exec(m) || /^(\d{1,2})-(\d{4})$/.exec(m);
          if (mm) m = mm[1].length === 4 ? mm[1] + '-' + String(mm[2]).padStart(2, '0') : mm[2] + '-' + String(mm[1]).padStart(2, '0');
          var sname = String(r[3]).trim(), s = C.subjects.filter(function (x) { return x.n === sname || x.id === sname || x.n.replace(/^ال/, '') === sname.replace(/^ال/, ''); })[0];
          var err = []; if (!/^\d{4}-\d{2}$/.test(m)) err.push('الشهر'); if (!s) err.push('المادة'); if (!num(r[1])) err.push('الصف'); if (!num(r[7])) err.push('المختبرون');
          if (err.length) { bad.push('الصف ' + (i + 2) + ': ' + err.join('، ')); return; }
          var x = {id: uid() + i, m: m, y: yearOf(m), sem: semOf(m), g: num(r[1]), sec: String(r[2] || '1').trim(), sub: s.id, t: String(r[4]).trim(), kind: String(r[5]).trim() || C.kinds[0], n: num(r[6]), nt: num(r[7]), avg: Math.round(num(r[8]) * 10) / 10, d: {a: num(r[9]), b: num(r[10]), c: num(r[11]), d: num(r[12]), e: num(r[13])}, note: String(r[14] || '').trim(), act: String(r[15] || '').trim(), cAt: Date.now(), cBy: ST.me.name, uAt: Date.now(), uBy: ST.me.name, src: 'excel'};
          if (!x.avg) { var t = 0, sm = 0; LV.forEach(function (l) { t += x.d[l.k]; sm += x.d[l.k] * l.mid; }); x.avg = t ? Math.round(sm / t * 10) / 10 : 0; }
          ok.push(x);
        });
        $('#impOut').innerHTML = '<div class="note ' + (ok.length ? 'ok' : 'bad') + '">' + ok.length + ' سجل جاهز للإضافة' + (bad.length ? ' · ' + bad.length + ' صف فيه نقص: ' + esc(bad.slice(0, 6).join(' | ')) : '') + '</div>' +
          (ok.length ? '<div class="row-btns"><button class="btn-gold" id="impGo">' + I('check') + 'إضافة ' + ok.length + ' سجل</button></div>' : '');
        if (ok.length) $('#impGo').onclick = function () { D.many(ok, 'import', 'استيراد ' + ok.length + ' سجل من ملف ' + f.name).then(function () {}, function () {}); closeModal(); toast('أُضيف ' + ok.length + ' سجل'); };
      } catch (e) { console.warn(e); $('#impOut').innerHTML = '<div class="note bad">تعذّرت قراءة الملف. تأكد أنه ملف Excel بصيغة القالب.</div>'; }
    };
    rd.readAsArrayBuffer(f);
  };
};
