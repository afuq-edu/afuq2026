/* منصة واحة العلم · التقارير والإحصائيات (قسم ٣٤) والمساعد الإشرافي (قسم ٤٣) */
'use strict';
function paperHead(title, sub) {
  var l = C('logo');
  return '<div class="ph"><div class="pl">' + (l ? '<img src="' + l + '" alt="">' : emblem('#5B6B2A')) + '</div><div class="pc"><b>' + esc(C('platform')) + '</b><span>' + esc(C('school')) + '</span><span>' + esc(C('field')) + '</span></div><div class="pd"><b>' + esc(title) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '<span>تاريخ الإصدار: ' + fdate(td()) + '</span></div></div>';
}
function paperFoot() { return '<div class="psig"><div>' + esc(C('ownerTitle')) + ': <b>' + esc(C('owner')) + '</b></div><div>التوقيع: ..................</div><div>' + fdate(td()) + '</div></div>'; }
function ptable(head, rows) { return '<table class="pt2"><thead><tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + (rows.length ? rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') : '<tr><td colspan="' + head.length + '">لا توجد بيانات في هذه الفترة</td></tr>') + '</tbody></table>'; }
function periodOf(p) {
  var t = td(), d = new Date();
  if (p === 'week') { d.setDate(d.getDate() - 6); return {from:d.toISOString().slice(0, 10), to:t, l:'أسبوعي: ' + fdate(d.toISOString().slice(0, 10)) + ' — ' + fdate(t)}; }
  if (p === 'month') return {from:t.slice(0, 8) + '01', to:t.slice(0, 8) + '31', l:'شهري: ' + MONTHS[+t.slice(5, 7) - 1] + ' ' + t.slice(0, 4)};
  if (p === 'sem') return {sem:C('sem'), l:'فصلي: الفصل ' + C('sem') + ' ' + C('year')};
  if (p === 'year') return {year:C('year'), l:'سنوي: العام الدراسي ' + C('year')};
  return {l:'حسب التصفية العامة'};
}
function inRange(r, P) {
  if (!inPeriod(r) && !P.from && !P.sem && !P.year) return false;
  if (P.from) { var d = recDate(r); return d && d >= P.from && d <= P.to; }
  if (P.sem) return (r.s || C('sem')) === P.sem && (r.y || C('year')) === C('year');
  if (P.year) return (r.y || C('year')) === P.year;
  return inPeriod(r);
}
VIEWS.reports = function (s) {
  var q = S.q.reports || {}, kind = q.kind || 'period', per = q.per || 'month';
  var ctl = '<div class="card"><div class="fbar">' +
    '<select data-q="kind" data-s="reports">' + [['annual', 'التقرير السنوي للمجال'], ['period', 'تقرير دوري شامل'], ['pf', 'ملف إنجاز معلمة (المحاور الثمانية)'], ['teacher', 'تقرير إشرافي لمعلمة'], ['meetr', 'الاجتماعات وسجل الحضور'], ['plan', 'تنفيذ الخطة'], ['sec', 'تقرير قسم (الزيارات، الإنماء، المبادرات، التحصيل…)'], ['support', 'تقرير الدعم والتوصيات']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === kind ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' +
    (kind === 'teacher' || kind === 'pf' ? selF('t', 'اختاري المعلمة', optsOf('tc'), q.t, 'reports') : '') +
    (kind === 'sec' ? selF('sk', 'اختاري القسم', optsOf('secs'), q.sk, 'reports') : '') +
    '<select data-q="per" data-s="reports">' + [['week', 'أسبوعي'], ['month', 'شهري'], ['sem', 'فصلي'], ['year', 'سنوي'], ['flt', 'حسب التصفية العامة']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === per ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' +
    '<div class="qa"><button class="btn gold" data-a="pprint">' + I('print') + 'طباعة</button><button class="btn" data-a="ppdf">' + I('pdf') + 'PDF</button><button class="btn" data-a="pxls">' + I('xls') + 'Excel</button></div></div>';
  var P = periodOf(per), body;
  if (kind === 'teacher') body = q.t ? teacherReport(q.t, P) : '<p class="muted">اختاري المعلمة.</p>';
  else if (kind === 'sec') body = q.sk ? secReport(q.sk, P) : '<p class="muted">اختاري القسم.</p>';
  else if (kind === 'support') body = supportReport(P);
  else body = periodReport(P);
  return head(s, '', 'كل تقرير يحمل شعار المدرسة واسم المعلم الأول والتاريخ، ويُطبع أو يُصدَّر PDF وExcel') + ctl + '<div class="paper-wrap"><div id="paper" class="paper">' + body + paperFoot() + '</div></div>';
};
var REPX = [];
function periodReport(P) {
  var L = secs().filter(function (s) { return s.f; }), rows = [], T = teachers();
  REPX = [];
  L.forEach(function (s) { var a = recs(s.k).filter(function (r) { return inRange(r, P); }); if (a.length) rows.push([esc(s.t), a.length]); REPX.push({'القسم':s.t, 'عدد السجلات':a.length}); });
  var V = recs('visits').filter(function (r) { return inRange(r, P); }), PR = recs('prep').filter(function (r) { return inRange(r, P); }), RES = resRows().filter(function (r) { return inRange(r, P); }), R = allRecs().filter(function (x) { return inRange(x.r, P); });
  var tr = T.map(function (t) { var v = V.filter(function (r) { return r.tid === t.id; }), p = PR.filter(function (r) { return r.tid === t.id; }), rr = R.filter(function (x) { return x.tid === t.id; }); return [esc(t.d.name), v.length, avg(v.map(visitLv)) == null ? '—' : r1(avg(v.map(visitLv))), pc(prepPct(p)), rr.length, rr.filter(function (x) { return isLate(x.due, x.st); }).length]; });
  var gr = LISTS.g.map(function (g) { return LISTS.sb.map(function (sb) { var a = RES.filter(function (r) { return r.d.g === g && r.d.sb === sb; }); return a.length ? [esc('الصف ' + g), esc(sb), pc(wavg(a, 'avg')), pc(wavg(a, 'mast')), sum(a.map(function (r) { return num(r.d.n) || 0; }))] : null; }).filter(Boolean); }).reduce(function (a, b) { return a.concat(b); }, []);
  var late = dueItems().filter(function (x) { return isLate(x.due, x.st); });
  return paperHead('التقرير الإشرافي الدوري', P.l) +
    '<div class="pk">' + [['المعلمات', T.length], ['الزيارات', V.length], ['اكتمال التحضير', pc(prepPct(PR))], ['متوسط النتائج', pc(wavg(RES, 'avg'))], ['التوصيات', R.length], ['المتأخرات', late.length]].map(function (k) { return '<div><b>' + k[1] + '</b><small>' + k[0] + '</small></div>'; }).join('') + '</div>' +
    '<h4>أولًا: الإنجاز حسب الأقسام</h4>' + ptable(['القسم', 'عدد السجلات'], rows) +
    '<h4>ثانيًا: متابعة المعلمات</h4>' + ptable(['المعلمة', 'الزيارات', 'متوسط الأداء (من ٤)', 'اكتمال التحضير', 'التوصيات', 'المتأخرة'], tr) +
    '<h4>ثالثًا: النتائج حسب الصف والمادة (موزونة بعدد الطلبة)</h4>' + ptable(['الصف', 'المادة', 'المتوسط', 'الإتقان', 'عدد الطلبة'], gr) +
    '<h4>رابعًا: المتأخرات</h4>' + ptable(['البند', 'الموعد', 'الحالة'], late.slice(0, 30).map(function (x) { return [esc(x.t), fdate(x.due), esc(x.st || '—')]; }));
}
function teacherReport(id, P) {
  var t = D.rec[id]; if (!t) return '';
  var d = t.d, st = tStats(id), all = recs().filter(function (r) { return r.sec !== 'teachers' && (r.tid === id || (r.d.tcs || []).indexOf(id) >= 0) && inRange(r, P) && r.sec !== 'devfollow'; });
  var V = all.filter(function (r) { return r.sec === 'visits'; }), lvF = fieldsOf(sec('visits')).filter(function (x) { return x.t === 'lv'; });
  var R = allRecs().filter(function (x) { return x.tid === id && inRange(x.r, P); });
  var g = cnt(all, function (r) { return r.sec; });
  REPX = all.map(function (r) { return {'القسم':sec(r.sec) ? sec(r.sec).t : r.sec, 'السجل':recTitle(r), 'التاريخ':recDate(r), 'التوصية':r.d.rec || '', 'حالة التوصية':r.d.rst || ''}; });
  return paperHead('الملف الإشرافي للمعلمة', P.l) +
    ptable(['الاسم', 'المؤهل', 'التخصص', 'الخبرة', 'النصاب', 'الصفوف'], [[esc(d.name), esc(d.qual || '—'), esc(d.major || '—'), esc(d.exp || '—'), esc(d.load || '—'), esc([].concat(d.gr || []).join('، ') || '—')]]) +
    '<div class="pk">' + [['الزيارات', V.length], ['متوسط الأداء', avg(V.map(visitLv)) == null ? '—' : r1(avg(V.map(visitLv))) + '/٤'], ['اكتمال التحضير', pc(prepPct(all.filter(function (r) { return r.sec === 'prep'; })))], ['متوسط نتائج طلبتها', pc(st.res)], ['الإنماء المهني', st.pd], ['التوصيات المفتوحة', R.filter(function (x) { return !DONE_RX.test(x.st); }).length]].map(function (k) { return '<div><b>' + k[1] + '</b><small>' + k[0] + '</small></div>'; }).join('') + '</div>' +
    '<h4>الزيارات الإشرافية</h4>' + ptable(['التاريخ', 'الدرس'].concat(lvF.map(function (x) { return x.l; })), V.map(function (r) { return [fdate(r.d.date), esc(r.d.lesson || '—')].concat(lvF.map(function (x) { var n = lvNum(r.d[x.k]); return n ? LISTS.lv[n - 1] : '—'; })); })) +
    '<h4>التوصيات والدعم</h4>' + ptable(['التوصية', 'المصدر', 'الموعد', 'الحالة', 'الأثر'], R.map(function (x) { return [esc(x.rec), esc(sec(x.sec) ? sec(x.sec).t : ''), fdate(x.due), esc(x.st), esc(x.imp || '—')]; })) +
    '<h4>ملخص السجل التراكمي</h4>' + ptable(['القسم', 'العدد'], Object.keys(g).map(function (k) { return [esc(sec(k) ? sec(k).t : k), g[k]]; }));
}
function secReport(k, P) {
  var s = sec(k), f = fieldsOf(s), rows = recs(k).filter(function (r) { return inRange(r, P); }).sort(by(function (r) { return recDate(r) || ''; }));
  var cols = f.filter(function (x) { return x.t !== 'ta' && x.t !== 'u' && x.k !== 'rdue' && x.k !== 'rpri' && x.k !== 'rimp'; }).slice(0, 7);
  REPX = xlsRows(s, rows);
  return paperHead('تقرير: ' + s.t, P.l + ' · ' + rows.length + ' سجل') + secStats(s, rows).replace('kpis sm', 'pk') + ptable(cols.map(function (c) { return c.l; }), rows.map(function (r) { return cols.map(function (c) { return fmtVal(c, r.d[c.k]).replace(/<[^>]+>/g, ''); }); })) +
    (s.rec ? '<h4>التوصيات</h4>' + ptable(['السجل', 'التوصية', 'الحالة'], rows.filter(function (r) { return r.d.rec; }).map(function (r) { return [esc(recTitle(r)), esc(r.d.rec), esc(r.d.rst || 'جديدة')]; })) : '');
}
function supportReport(P) {
  var R = allRecs().filter(function (x) { return inRange(x.r, P); }).sort(by(function (x) { return x.tid; }));
  REPX = R.map(function (x) { return {'المعلمة':tname(x.tid), 'التوصية':x.rec, 'المصدر':sec(x.sec) ? sec(x.sec).t : '', 'الأولوية':x.pri, 'الموعد':x.due, 'الحالة':x.st, 'الأثر':x.imp}; });
  var c = cnt(R, function (x) { return x.st; });
  return paperHead('تقرير الدعم والتوصيات', P.l) + '<div class="pk">' + LISTS.rst.map(function (k) { return '<div><b>' + (c[k] || 0) + '</b><small>' + k + '</small></div>'; }).join('') + '<div><b>' + R.filter(function (x) { return isLate(x.due, x.st); }).length + '</b><small>متأخرة</small></div></div>' +
    ptable(['المعلمة', 'التوصية', 'المصدر', 'الأولوية', 'الموعد', 'الحالة', 'الأثر'], R.map(function (x) { return [esc(tname(x.tid) || 'عام'), esc(x.rec), esc(sec(x.sec) ? sec(x.sec).t : ''), esc(x.pri), fdate(x.due), esc(x.st), esc(x.imp || '—')]; }));
}
function recPaper(id) {
  var r = D.rec[id], s = sec(r.sec), f = fieldsOf(s);
  var h = paperHead(s.t, recTitle(r)) + '<table class="pt2 kv"><tbody>' + f.filter(function (x) { return r.d[x.k] != null && r.d[x.k] !== ''; }).map(function (x) { return '<tr><th>' + esc(x.l) + '</th><td>' + fmtVal(x, r.d[x.k]) + '</td></tr>'; }).join('') + '</tbody></table>' + paperFoot();
  var w = $('#printzone') || document.body.appendChild(Object.assign(document.createElement('div'), {id:'printzone'}));
  w.innerHTML = '<div class="paper">' + h + '</div>'; toArabicDigits(w); setTimeout(function () { window.print(); }, 200);
}
function printPaper() { var p = $('#paper'); if (!p) return; var w = $('#printzone') || document.body.appendChild(Object.assign(document.createElement('div'), {id:'printzone'})); w.innerHTML = '<div class="paper">' + p.innerHTML + '</div>'; setTimeout(function () { window.print(); }, 200); }
function toPDF(el, name) {
  if (!el) return;
  if (!window.html2canvas || !window.jspdf) { toast('جارٍ تجهيز ملف PDF…'); return needLib(['html2canvas.min.js', 'jspdf.umd.min.js']).then(function () { return toPDF(el, name); }, function () { toast('تعذّر تحميل مكتبة PDF، تحقّقي من الاتصال', 1); }); }
  toast('جارٍ إنشاء PDF…');
  var clone2 = el.cloneNode(true), box = document.createElement('div');
  box.className = 'pdf-stage'; clone2.className = el.className; clone2.removeAttribute('id'); box.appendChild(clone2); document.body.appendChild(box);
  var land = el.classList.contains('land'), pageW = land ? 1123 : 794, pageH = land ? 794 : 1123, pad2 = 40; clone2.style.width = pageW + 'px';
  return (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
    function pages(root) {
      Array.prototype.slice.call(root.children).forEach(function (b) { var top = b.offsetTop, h = b.offsetHeight + (b.tagName === 'H4' && b.nextElementSibling ? Math.min(b.nextElementSibling.offsetHeight, 420) + 12 : 0), pe = Math.floor(top / pageH) * pageH + pageH - pad2; if (h < pageH - 2 * pad2 && top + h > pe && top < pe) { var sp = root.ownerDocument.createElement('div'); sp.style.height = (pe - top + pad2 * 1.5) + 'px'; b.parentNode.insertBefore(sp, b); } });
    }
    return html2canvas(clone2, {scale:2, backgroundColor:'#ffffff', useCORS:true, logging:false, windowWidth:1200, onclone:function (d, r) { if (!land) pages(r); }});
  }).then(function (cv) {
    var pdf = new jspdf.jsPDF({unit:'pt', format:'a4', orientation:land ? 'landscape' : 'portrait'}), W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight(), pp = cv.width * (H / W), n = Math.ceil(cv.height / pp);
    for (var i = 0; i < n; i++) { var c = document.createElement('canvas'); c.width = cv.width; c.height = Math.min(pp, cv.height - i * pp); var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(cv, 0, -i * pp); if (i) pdf.addPage(); pdf.addImage(c.toDataURL('image/jpeg', .92), 'JPEG', 0, 0, W, c.height * W / c.width); if (!land) { pdf.setFontSize(8); pdf.setTextColor(140); pdf.text((i + 1) + ' / ' + n, W / 2, H - 14, {align:'center'}); } }
    pdf.save(name + '.pdf'); box.remove();
  }).catch(function (e) { box.remove(); toast('تعذّر إنشاء PDF', 1); });
}

/* ---------- المساعد الإشرافي: مسودات من البيانات الفعلية فقط، تراجعها المعلم الأول قبل الاعتماد ---------- */
var REC_LIB = {
  i1:'صياغة أهداف إجرائية قابلة للقياس وربطها بأسئلة التقويم الختامي، ومراجعة تحضيرين بعد أسبوعين.',
  i2:'تنويع استراتيجيات التعلم النشط (التعلم التعاوني، فكّر-زاوج-شارك) وحضور حصة تطبيقية لدى زميلة متمكنة.',
  i3:'توظيف قواعد صفية واضحة وتوزيع أدوار المجموعات وإدارة الوقت بمؤقت مرئي.',
  i4:'استخدام التقويم التكويني المستمر (بطاقات الخروج، الأسئلة السابرة) وتقديم تغذية راجعة مكتوبة محددة.',
  i5:'توظيف الوسائل والمحسوسات والتقنية (منصة نور، أوراق العمل التفاعلية) في عرض المفاهيم.',
  i6:'إعداد أنشطة متدرجة لثلاثة مستويات وخطة علاجية قصيرة للطلبة منخفضي التحصيل.'
};
VIEWS.assistant = function (s) {
  var q = S.q.assistant || {};
  return head(s, '', 'يقرأ بيانات المنصة ويقترح مسودة تقرير وتوصيات؛ لا يخترع أرقامًا، والقرار والاعتماد لكِ') +
    '<div class="card"><div class="fbar"><select data-q="scope" data-s="assistant"><option value="">تقرير عام عن المجال</option>' + optsOf('tc').map(function (o) { return '<option value="' + o.v + '"' + (q.scope === o.v ? ' selected' : '') + '>تقرير وتوصيات: ' + esc(o.l) + '</option>'; }).join('') + '</select>' +
    '<select data-q="per" data-s="assistant">' + [['flt', 'حسب التصفية العامة'], ['month', 'هذا الشهر'], ['sem', 'هذا الفصل'], ['year', 'هذا العام']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === (q.per || 'flt') ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' +
    '<button class="btn gold" data-a="agen">' + I('sparkle') + 'إنشاء المسودة</button></div>' +
    '<textarea id="adraft" class="draft" rows="18" placeholder="اضغطي «إنشاء المسودة» ليكتب المساعد ملخصًا من بياناتك، ثم عدّلي عليه بحرية.">' + esc(q.draft || '') + '</textarea>' +
    '<div class="qa"><button class="btn" data-a="acopy">' + I('copy') + 'نسخ</button><button class="btn gold" data-a="asave">' + I('check') + 'اعتماد وحفظ في «أعمال المعلم الأول»</button>' + (q.scope ? '<button class="btn" data-a="arec">' + I('hand') + 'اعتماد التوصيات في سجل الدعم</button>' : '') + '<button class="btn" data-a="aprint">' + I('print') + 'طباعة</button></div>' +
    '<p class="note">' + I('shield') + 'المساعد يعمل داخل المنصة بقواعد تحليل ثابتة، بلا إرسال بيانات المعلمات إلى أي خدمة خارجية وبلا رسوم ذكاء اصطناعي. كل جملة مبنية على سجل موجود، وإن لم توجد بيانات يقول ذلك صراحة.</p></div>';
};
function assistDraft(tid, P) {
  var L = [], inR = function (r) { return inRange(r, P); };
  if (tid) {
    var t = D.rec[tid], nm = t ? t.d.name : '', V = recs('visits').filter(function (r) { return r.tid === tid && inR(r); }), lvF = fieldsOf(sec('visits')).filter(function (x) { return x.t === 'lv'; });
    L.push('تقرير متابعة إشرافية: ' + nm + ' (' + P.l + ')', '');
    if (V.length) {
      var avgs = lvF.map(function (x) { return {k:x.k, l:x.l, v:avg(V.map(function (r) { return lvNum(r.d[x.k]); }))}; }).filter(function (x) { return x.v != null; });
      L.push('• نُفذت ' + V.length + ' زيارة إشرافية بمتوسط أداء عام ' + r1(avg(V.map(visitLv))) + ' من ٤.');
      var hi = avgs.filter(function (x) { return x.v >= 3; }), lo = avgs.filter(function (x) { return x.v < 2.5; }).sort(by(function (x) { return x.v; }));
      if (hi.length) L.push('• جوانب القوة: ' + hi.map(function (x) { return x.l + ' (' + r1(x.v) + ')'; }).join('، ') + '.');
      if (lo.length) L.push('• جوانب تحتاج تطويرًا: ' + lo.map(function (x) { return x.l + ' (' + r1(x.v) + ')'; }).join('، ') + '.');
      var strs = V.map(function (r) { return r.d.str; }).filter(Boolean); if (strs.length) L.push('• من ملاحظات الزيارات: ' + strs.slice(-2).join(' | '));
    } else L.push('• لا توجد زيارات إشرافية مسجلة في هذه الفترة.');
    var PR = recs('prep').filter(function (r) { return r.tid === tid && inR(r); }), pp = prepPct(PR);
    L.push(pp == null ? '• لا توجد متابعات للتحضير في هذه الفترة.' : '• نسبة اكتمال التحضير ' + pc(pp) + ' من ' + PR.length + ' متابعة.');
    var PA = recs('pace').filter(function (r) { return r.tid === tid && inR(r); }), lateP = PA.filter(function (r) { return r.d.st === 'متأخرة'; });
    if (PA.length) L.push('• سير الخطة: ' + (PA.length - lateP.length) + ' من ' + PA.length + ' متابعة وفق الخطة أو متقدمة' + (lateP.length ? '، والتأخر بسبب: ' + lateP.map(function (r) { return r.d.why; }).filter(Boolean).slice(0, 2).join('؛ ') : '') + '.');
    var RES = resRows().filter(function (r) { return r.tid === tid && inR(r); });
    if (RES.length) { var a = wavg(RES, 'avg'), n = sum(RES.map(function (r) { return num(r.d.n) || 0; })); L.push('• متوسط نتائج طلبتها ' + pc(a) + ' (عينة ' + n + ' طالبًا في ' + RES.length + ' اختبارًا)، ' + (a >= +C('target') ? 'وهو يحقق المستهدف.' : 'وهو دون المستهدف (' + C('target') + '٪) بـ ' + r1(C('target') - a) + ' نقطة.')); }
    var errs = topErrs(RES); if (errs.length) L.push('• أكثر الأخطاء الشائعة تكرارًا: ' + errs.join('، ') + '.');
    var R = allRecs().filter(function (x) { return x.tid === tid; }), lr = R.filter(function (x) { return isLate(x.due, x.st); });
    L.push('• التوصيات السابقة: ' + R.length + ' (المنفذة ' + R.filter(function (x) { return DONE_RX.test(x.st); }).length + '، المتأخرة ' + lr.length + ').');
    L.push('', 'التوصيات المقترحة (راجعيها قبل الاعتماد):');
    var rec = [];
    if (V.length) lvF.forEach(function (x) { var v = avg(V.map(function (r) { return lvNum(r.d[x.k]); })); if (v != null && v < 2.5) rec.push(REC_LIB[x.k] || ('دعم المعلمة في «' + x.l + '» بخطة قصيرة ومتابعة.')); });
    if (pp != null && pp < 80) rec.push('الالتزام برفع التحضير اليومي مكتملًا قبل الحصة، ومتابعته أسبوعيًا حتى تتجاوز النسبة ٨٠٪.');
    if (lateP.length) rec.push('وضع خطة تعويض للدروس المتأخرة وتحديد موعد متابعة لسير الخطة.');
    if (RES.length && wavg(RES, 'avg') < +C('target')) rec.push('تنفيذ خطة علاجية مركزة على المهارات الأقل إتقانًا وقياس الأثر باختبار بعدي.');
    if (lr.length) rec.push('إغلاق التوصيات المتأخرة (' + lr.length + ') أولًا قبل إضافة توصيات جديدة.');
    if (!rec.length) rec.push('لا تظهر البيانات الحالية حاجة لتوصية علاجية؛ يُقترح تعزيز الممارسات المتميزة ونقلها للزميلات عبر المجتمع المهني.');
    rec.forEach(function (x, i) { L.push((i + 1) + '. ' + x); });
  } else {
    var T = teachers(), V2 = recs('visits').filter(inR), RES2 = resRows().filter(inR), R2 = allRecs().filter(function (x) { return inR(x.r); });
    L.push('التقرير الإشرافي العام: ' + C('field') + ' (' + P.l + ')', '');
    L.push('• عدد المعلمات ' + T.length + '، ونُفذت ' + V2.length + ' زيارة إشرافية' + (V2.length ? ' بمتوسط أداء ' + r1(avg(V2.map(visitLv))) + ' من ٤' : '') + '.');
    var nov = T.filter(function (t) { return !V2.some(function (v) { return v.tid === t.id; }); }); if (nov.length) L.push('• معلمات بلا زيارة في الفترة: ' + nov.map(function (t) { return t.d.name; }).join('، ') + '.');
    var pp2 = prepPct(recs('prep').filter(inR)); if (pp2 != null) L.push('• نسبة اكتمال التحضير العامة ' + pc(pp2) + '.');
    if (RES2.length) { LISTS.sb.forEach(function (sb) { var a = RES2.filter(function (r) { return r.d.sb === sb; }); if (a.length) L.push('• متوسط ' + sb + ': ' + pc(wavg(a, 'avg')) + ' (عينة ' + sum(a.map(function (r) { return num(r.d.n) || 0; })) + ').'); }); var e2 = topErrs(RES2); if (e2.length) L.push('• أبرز الأخطاء الشائعة: ' + e2.join('، ') + '.'); } else L.push('• لا توجد نتائج اختبارات مسجلة في الفترة.');
    var ini = recs('init').filter(inR); if (ini.length) L.push('• المبادرات التحصيلية: ' + ini.length + '، المستفيدون ' + sum(ini.map(function (r) { return r.d.benef; })) + '.');
    L.push('• التوصيات: ' + R2.length + ' (المنفذة ' + R2.filter(function (x) { return DONE_RX.test(x.st); }).length + '، المتأخرة ' + R2.filter(function (x) { return isLate(x.due, x.st); }).length + ').');
    var nd = cnt(recs('needs').filter(inR), function (r) { return r.d.topic; }), topN = Object.keys(nd).sort(function (a, b) { return nd[b] - nd[a]; }).slice(0, 3); if (topN.length) L.push('• أكثر الاحتياجات التدريبية طلبًا: ' + topN.join('، ') + '.');
    L.push('', 'مقترحات للمرحلة القادمة (راجعيها قبل الاعتماد):');
    var k = 1; if (nov.length) L.push((k++) + '. جدولة زيارات للمعلمات اللاتي لم تُزرن.'); if (pp2 != null && pp2 < 80) L.push((k++) + '. متابعة أسبوعية للتحضير حتى تتجاوز النسبة ٨٠٪.'); if (topN.length) L.push((k++) + '. تحويل الاحتياج «' + topN[0] + '» إلى برنامج إنماء مهني وقياس أثره.'); if (RES2.length && wavg(RES2, 'avg') < +C('target')) L.push((k++) + '. خطة رفع تحصيل مركزة على المهارات الأقل إتقانًا.'); if (k === 1) L.push('1. الاستمرار في الخطة الحالية وتوثيق الممارسات المتميزة.');
  }
  return L.join('\n');
}
function topErrs(rows) { var e = {}; rows.forEach(function (r) { String(r.d.err || '').split(/\n|،|؛/).map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (x) { e[x] = (e[x] || 0) + 1; }); }); return Object.keys(e).sort(function (a, b) { return e[b] - e[a]; }).slice(0, 3); }
