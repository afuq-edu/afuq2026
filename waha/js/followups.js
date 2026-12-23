/* منصة واحة العلم · قسمان من طلب المعلم الأول (2026-12-22):
   ١) «استمارة متابعة التحاضير في منصة نور» (npf): لكل معلمة سجل واحد في العام، فيه ٤ متابعات بتواريخها،
      و١٦ بندًا، والتوصيات والإجراءات المقترحة (٤ نقاط)، وخانات التوقيع، وطباعة لكل معلمة.
   ٢) «متابعة إنجاز المهام لدى المعلمات» (tdone): مهمة = سجل، وفيه اختيار كل معلمة (سريع/ملائم/متأخر) مع توصية وملاحظة،
      وملخص تلقائي لكل معلمة ولكل مهمة.
   الكتابة دائمًا جزئية (set مع merge أو update بمسار الحقل)، فلا يمحو جهازٌ ما كتبه جهاز آخر في السجل نفسه. */
'use strict';

/* ========================= أدوات مشتركة ========================= */
function fuY() { return String(C('year')).replace(/[^0-9A-Za-z]+/g, '-'); }
function fuDeep(t, s) { Object.keys(s).forEach(function (k) { var v = s[k]; if (v && typeof v === 'object' && !Array.isArray(v)) { if (!t[k] || typeof t[k] !== 'object' || Array.isArray(t[k])) t[k] = {}; fuDeep(t[k], v); } else t[k] = v; }); return t; }
function fuTone(v) { return /^(ممتاز|يوجد|مكتمل|مساير للخطة|متقدم|سريع)$/.test(v) ? 'l5' : /^(جيد)$/.test(v) ? 'l4' : /^(ملائم)$/.test(v) ? 'l3' : /^(يحتاج متابعة|لا يوجد|ناقص|متأخر)$/.test(v) ? 'l1' : ''; }
function fuPrint(h) { var w = $('#printzone') || document.body.appendChild(Object.assign(document.createElement('div'), {id:'printzone'})); w.innerHTML = '<div class="paper">' + h + '</div>'; toArabicDigits(w); setTimeout(function () { window.print(); }, 200); }
function fuGr(t) { return [].concat(t && t.d.gr || []).join('، '); }
function fuPct(a, b) { return b ? a / b * 100 : null; }

/* ========================= ١) متابعة التحاضير في نور ========================= */
var NPF_Q4 = ['ممتاز', 'جيد', 'ملائم', 'يحتاج متابعة'], NPF_YN = ['يوجد', 'لا يوجد'];
var NPF_IT = [
  {k:'fmt', t:'تنسيق التحضير', o:NPF_Q4},
  {k:'can', t:'أهداف «أنا أستطيع»', o:NPF_YN},
  {k:'wk', t:'عدد الحصص الأسبوعية', o:['مكتمل', 'ناقص']},
  {k:'strat', t:'استراتيجيات التدريس', o:NPF_YN},
  {k:'res', t:'المصادر والوسائل', o:NPF_YN},
  {k:'ind', t:'تفريد التعليم', o:NPF_YN},
  {k:'self', t:'التعلم الذاتي', o:NPF_YN},
  {k:'summ', t:'التقويم الختامي (بصمة ختامية أو أداة مناسبة)', o:NPF_YN},
  {k:'con', t:'المفاهيم', o:NPF_YN},
  {k:'prior', t:'التعلم القبلي والتمهيد', o:NPF_YN},
  {k:'dist', t:'توزيع الحصص', o:NPF_YN},
  {k:'tsk', t:'مهام', o:NPF_YN},
  {k:'att', t:'مرفقات', o:NPF_YN},
  {k:'form', t:'التقويم التكويني', m:['معرفة', 'تطبيق', 'استدلال واستقصاء']},
  {k:'pace', t:'التحضير', o:['مساير للخطة', 'متقدم', 'متأخر']},
  {k:'com', t:'مستوى الالتزام', o:NPF_Q4}
];
var NPF_N = [1, 2, 3, 4];
function npfId(tid) { return 'npf-' + fuY() + '-' + tid; }
function npfRec(tid) { return D.rec[npfId(tid)] || null; }
function npfD(tid) { var r = npfRec(tid); return r ? r.d || {} : {}; }
function npfV(tid, n) { return ((npfD(tid).v || {})[n]) || {}; }
function npfFilled(v) { return NPF_IT.some(function (it) { var x = v[it.k]; return Array.isArray(x) ? x.length : !!x; }); }
function npfDone(tid) { return NPF_N.filter(function (n) { var v = npfV(tid, n); return v.date || npfFilled(v); }).length; }
/* نسبة البنود الإيجابية في متابعة واحدة (من البنود التي اختير لها شيء) */
function npfScore(v) { var a = 0, b = 0; NPF_IT.forEach(function (it) { var x = v[it.k]; if (it.m) { if (x && x.length) { b++; a += x.length / it.m.length; } return; } if (!x) return; b++; a += fuTone(x) === 'l5' ? 1 : fuTone(x) === 'l4' ? .75 : fuTone(x) === 'l3' ? .5 : 0; }); return b ? a / b * 100 : null; }
function npfLast(tid) { for (var i = 4; i >= 1; i--) { var v = npfV(tid, i); if (v.date || npfFilled(v)) return {n:i, v:v}; } return null; }
function npfSet(tid, patch) {
  var id = npfId(tid), r = D.rec[id], now = Date.now();
  if (!r) r = D.rec[id] = {id:id, sec:'npf', d:{tc:tid}, tid:tid, vis:'teacher', st:'ok', by:S.uid, at:now, y:C('year'), s:C('sem')};
  fuDeep(r.d, patch); r.ut = now; scheduleRender();
  var o = {sec:'npf', tid:tid, vis:'teacher', st:'ok', by:r.by || S.uid, at:r.at || now, y:r.y || C('year'), s:r.s || C('sem'), ut:now, d:Object.assign({tc:tid}, patch)};
  return col('rec').doc(id).set(o, {merge:true}).catch(function (e) { toast('تعذّر الحفظ: ' + (e.code || e.message), 1); });
}

VIEWS.npf = function (s) {
  S.npf = S.npf || {t:''};
  if (S.role === 't') return npfForm(s, S.tid, 1);
  if (S.npf.t && D.rec[S.npf.t]) return npfForm(s, S.npf.t, !canEdit());
  var T = teachers(), tot = T.length * 4, done = 0, sc = [];
  T.forEach(function (t) { done += npfDone(t.id); var l = npfLast(t.id); if (l) { var x = npfScore(l.v); if (x != null) sc.push(x); } });
  var tools = '<button class="btn gold" data-a="npfpall">' + I('print') + 'طباعة كل الاستمارات</button>';
  if (!T.length) return head(s, '', 'أربع متابعات لكل معلمة') + '<div class="empty">' + I('users') + '<b>لا توجد معلمات بعد</b><span>أضيفي المعلمات من «بيانات المعلمات والملف الإشرافي» وتظهر استماراتهن هنا تلقائيًا.</span></div>';
  return head(s, tools, 'أربع متابعات لكل معلمة · العام ' + C('year')) +
    '<div class="kpis">' +
      '<div class="kpi">' + I('users') + '<b>' + T.length + '</b><small>معلمة</small></div>' +
      '<div class="kpi">' + I('check') + '<b>' + done + ' / ' + tot + '</b><small>متابعات منفذة</small></div>' +
      '<div class="kpi">' + I('gauge') + '<b>' + pc(fuPct(done, tot)) + '</b><small>نسبة التنفيذ</small></div>' +
      '<div class="kpi">' + I('star') + '<b>' + pc(avg(sc)) + '</b><small>جودة آخر متابعة (متوسط)</small></div></div>' +
    '<div class="npfg">' + T.map(function (t, i) {
      var d = npfD(t.id), l = npfLast(t.id), com = l && l.v.com, sb = d.sb || [].concat(t.d.sb || []).join('، ');
      return '<button class="npfc rvl" data-a="npfo" data-id="' + t.id + '" style="animation-delay:' + (i * 30) + 'ms"><span class="av">' + esc((t.d.name || '؟').charAt(0)) + '</span>' +
        '<span class="npft"><b>' + esc(t.d.name || '—') + '</b><small>' + esc(sb || 'المادة غير محددة') + '</small></span>' +
        '<span class="npfdots">' + NPF_N.map(function (n) { var v = npfV(t.id, n), on = v.date || npfFilled(v); return '<i class="' + (on ? 'on' : '') + '" title="المتابعة ' + n + (v.date ? ' · ' + fdate(v.date) : '') + '">' + n + '</i>'; }).join('') + '</span>' +
        (com ? '<span class="npfl ' + fuTone(com) + '">' + esc(com) + '</span>' : '<span class="npfl l0">لم تبدأ</span>') + I('back') + '</button>';
    }).join('') + '</div>';
};
function npfCell(tid, n, it, v, ro) {
  var x = v[it.k];
  if (it.m) { x = [].concat(x || []); return '<div class="npfm">' + it.m.map(function (o) { var on = x.indexOf(o) >= 0; return '<label class="' + (on ? 'on' : '') + '"><input type="checkbox" data-np="m" data-t="' + tid + '" data-n="' + n + '" data-k="' + it.k + '" value="' + esc(o) + '"' + (on ? ' checked' : '') + (ro ? ' disabled' : '') + '><span>' + esc(o) + '</span></label>'; }).join('') + '</div>'; }
  if (ro) return x ? '<span class="npfl ' + fuTone(x) + '">' + esc(x) + '</span>' : '<span class="muted">—</span>';
  return '<select class="npfs ' + fuTone(x || '') + '" data-np="s" data-t="' + tid + '" data-n="' + n + '" data-k="' + it.k + '"><option value="">—</option>' + it.o.map(function (o) { return '<option' + (o === x ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
}
function npfForm(s, tid, ro) {
  var t = D.rec[tid]; if (!t) return '<div class="empty">' + I('user') + 'لم يُربط حسابك بملف معلمة بعد.</div>';
  var d = npfD(tid), V = NPF_N.map(function (n) { return npfV(tid, n); }), rr = d.r || {}, sg = d.sig || {};
  var sb = d.sb != null ? d.sb : [].concat(t.d.sb || []).join('، ');
  var tools = (S.role !== 't' ? '<button class="btn" data-a="npfback">' + I('next') + 'كل المعلمات</button>' : '') + '<button class="btn gold" data-a="npfp" data-id="' + tid + '">' + I('print') + 'طباعة الاستمارة</button>';
  return head(s, tools, esc(t.d.name || '') + ' · العام ' + C('year')) +
    '<div class="card npfhd"><div class="fg">' +
      '<div class="fi"><label>اسم المعلمة</label><input value="' + esc(t.d.name || '') + '" disabled></div>' +
      '<div class="fi"><label>المادة</label><input data-np="f" data-t="' + tid + '" data-k="sb" value="' + esc(sb) + '"' + (ro ? ' disabled' : '') + '></div></div></div>' +
    '<div class="tw npfw"><table class="tb npft2"><thead><tr><th>البند</th>' + NPF_N.map(function (n, i) {
      return '<th><div class="npfth"><b>المتابعة ' + n + '</b>' + (ro ? '<small>' + (V[i].date ? fdate(V[i].date) : '—') + '</small>' : '<input type="date" data-np="d" data-t="' + tid + '" data-n="' + n + '" value="' + esc(V[i].date || '') + '" title="تاريخ المتابعة ' + n + '">') + '</div></th>';
    }).join('') + '</tr></thead><tbody>' +
    NPF_IT.map(function (it, j) { return '<tr><td class="npfk"><span>' + (j + 1) + '</span>' + esc(it.t) + '</td>' + NPF_N.map(function (n, i) { return '<td>' + npfCell(tid, n, it, V[i], ro) + '</td>'; }).join('') + '</tr>'; }).join('') +
    '<tr class="tot"><td>نسبة الجوانب الإيجابية</td>' + V.map(function (v) { var x = npfScore(v); return '<td>' + (x == null ? '—' : '<span class="npfbar"><i style="width:' + x + '%"></i></span>' + pc(x)) + '</td>'; }).join('') + '</tr>' +
    '</tbody></table></div>' +
    '<div class="card"><h3>' + I('hand') + 'التوصيات والإجراءات المقترحة</h3><div class="npfr">' + NPF_N.map(function (n) { return '<div><span>' + n + '</span><textarea rows="2" data-np="r" data-t="' + tid + '" data-n="' + n + '" placeholder="التوصية أو الإجراء المقترح ' + n + '"' + (ro ? ' disabled' : '') + '>' + esc(rr[n] || '') + '</textarea></div>'; }).join('') + '</div></div>' +
    '<div class="card"><h3>' + I('pen') + 'التوقيعات</h3><div class="npfsig">' +
      '<div><small>المعلمة</small><b>' + esc(t.d.name || '') + '</b><i></i></div>' +
      '<div><small>المشرفة</small><input data-np="g" data-t="' + tid + '" data-k="sup" value="' + esc(sg.sup != null ? sg.sup : C('owner')) + '"' + (ro ? ' disabled' : '') + '><i></i></div>' +
      '<div><small>مديرة المدرسة</small><input data-np="g" data-t="' + tid + '" data-k="pr" value="' + esc(sg.pr != null ? sg.pr : (D.cfg.principal || '')) + '" placeholder="اسم مديرة المدرسة"' + (ro ? ' disabled' : '') + '><i></i></div></div>' +
      '<p class="muted npfnote">' + I('info') + 'كل تغيير يُحفظ فورًا ويصل إلى كل الأجهزة. التوقيع يكون على الورقة المطبوعة.</p></div>';
}
function npfPaper(tid) {
  var t = D.rec[tid], d = npfD(tid), V = NPF_N.map(function (n) { return npfV(tid, n); }), rr = d.r || {}, sg = d.sig || {};
  var sb = d.sb != null ? d.sb : [].concat(t.d.sb || []).join('، ');
  return '<div class="npfpp">' + paperHead('استمارة متابعة التحاضير في منصة نور', 'العام الدراسي ' + C('year')) +
    '<table class="pt2 kv"><tbody><tr><th>اسم المعلمة</th><td>' + esc(t.d.name || '') + '</td><th>المادة</th><td>' + esc(sb) + '</td></tr></tbody></table>' +
    ptable(['م', 'البند'].concat(NPF_N.map(function (n, i) { return 'المتابعة ' + n + (V[i].date ? ' (' + fdate(V[i].date) + ')' : ''); })), NPF_IT.map(function (it, j) {
      return [j + 1, esc(it.t)].concat(V.map(function (v) { var x = v[it.k]; return esc(Array.isArray(x) ? x.join('، ') : x || ''); }));
    })) +
    '<h4>التوصيات والإجراءات المقترحة</h4><ol class="npfol">' + NPF_N.map(function (n) { return '<li>' + (esc(rr[n] || '') || '<span class="npfln"></span>') + '</li>'; }).join('') + '</ol>' +
    '<div class="npfps"><div>المعلمة<b>' + esc(t.d.name || '') + '</b><span>التوقيع: ..................</span></div><div>المشرفة<b>' + esc(sg.sup != null ? sg.sup : C('owner')) + '</b><span>التوقيع: ..................</span></div><div>مديرة المدرسة<b>' + esc(sg.pr != null ? sg.pr : (D.cfg.principal || '')) + '&nbsp;</b><span>التوقيع: ..................</span></div></div></div>';
}
document.addEventListener('change', function (e) {
  var t = e.target, a = t.dataset && t.dataset.np; if (!a || !canEdit()) return;
  var tid = t.dataset.t, n = t.dataset.n, k = t.dataset.k, p = {}, v = t.value;
  if (a === 's' || a === 'd') { p.v = {}; p.v[n] = {}; p.v[n][a === 'd' ? 'date' : k] = v; }
  else if (a === 'm') { p.v = {}; p.v[n] = {}; p.v[n][k] = $$('input[data-np="m"][data-t="' + tid + '"][data-n="' + n + '"][data-k="' + k + '"]:checked').map(function (i) { return i.value; }); }
  else if (a === 'r') { p.r = {}; p.r[n] = v.trim(); }
  else if (a === 'g') { p.sig = {}; p.sig[k] = v.trim(); if (k === 'pr' && v.trim() && !D.cfg.principal) saveCfg({principal:v.trim()}); }
  else if (a === 'f') p[k] = v.trim();
  if (t.tagName === 'SELECT' || t.type === 'checkbox') t.blur();
  npfSet(tid, p);
});

/* ========================= ٢) متابعة إنجاز المهام ========================= */
var TDN_O = ['سريع', 'ملائم', 'متأخر'];
function tdnTasks() { return recs('tdone').filter(function (r) { return (r.y || C('year')) === C('year'); }).sort(by(function (r) { return (+r.d.ord || 0) * 1e13 + (r.at || 0); })); }
function tdnM(r, tid) { return ((r.d.m || {})[tid]) || {}; }
function tdnLocal(r, path, v) { var o = r.d, p = path.split('.'); for (var i = 0; i < p.length - 1; i++) { if (!o[p[i]] || typeof o[p[i]] !== 'object') o[p[i]] = {}; o = o[p[i]]; } o[p[p.length - 1]] = v; }
function tdnUpd(id, path, v) { var r = D.rec[id]; if (!r) return; tdnLocal(r, path, v); r.ut = Date.now(); scheduleRender(); var o = {ut:r.ut}; o['d.' + path] = v; return col('rec').doc(id).update(o).catch(function (e) { toast('تعذّر الحفظ: ' + (e.code || e.message), 1); }); }
function tdnNew(ord, title) {
  var id = 'tdt-' + fuY() + '-' + (title == null ? ord : nid()), now = Date.now();
  var o = {sec:'tdone', tid:'', vis:'admin', st:'ok', by:S.uid, at:now, ut:now, y:C('year'), s:C('sem'), d:{ord:ord}};
  if (title != null) o.d.title = title;
  if (!D.rec[id]) D.rec[id] = Object.assign({id:id}, JSON.parse(JSON.stringify(o)));
  scheduleRender();
  /* merge: لا يمحو عنوانًا أو اختيارات كتبها جهاز آخر في المهمة نفسها */
  return col('rec').doc(id).set(title == null ? {sec:'tdone', tid:'', vis:'admin', st:'ok', by:S.uid, at:now, ut:now, y:C('year'), s:C('sem'), d:{ord:ord}} : o, {merge:true}).then(function () { return id; });
}
/* ست مهام مبدئية بمعرّفات ثابتة: تُنشأ مرة واحدة بعد أن تؤكد السحابة أنه لا توجد مهام لهذا العام */
function tdnSeed() {
  if (!canEdit() || S.tdnSeeded || !S.ready || S.fromCache || tdnTasks().length) return;
  S.tdnSeeded = 1; [1, 2, 3, 4, 5, 6].forEach(function (i) { tdnNew(i); });
}
function tdnStats(T, K) {
  var tS = T.map(function (t) { var c = {سريع:0, ملائم:0, متأخر:0}; K.forEach(function (r) { var v = tdnM(r, t.id).v; if (c[v] != null) c[v]++; }); var done = c['سريع'] + c['ملائم']; return {t:t, c:c, done:done, p:fuPct(done, K.length), late:fuPct(c['متأخر'], K.length)}; });
  var kS = K.map(function (r) { var c = {سريع:0, ملائم:0, متأخر:0}; T.forEach(function (t) { var v = tdnM(r, t.id).v; if (c[v] != null) c[v]++; }); var done = c['سريع'] + c['ملائم']; return {r:r, c:c, done:done, p:fuPct(done, T.length), late:fuPct(c['متأخر'], T.length)}; });
  return {t:tS, k:kS};
}
function tdnTitle(r, i) { return r.d.title || ('المهمة ' + (i + 1)); }
VIEWS.tdone = function (s) {
  S.tdn = S.tdn || {tab:'grid'};
  setTimeout(tdnSeed, 0);
  var T = teachers(), K = tdnTasks(), st = tdnStats(T, K), tab = S.tdn.tab;
  var all = 0, late = 0; st.t.forEach(function (x) { all += x.done; late += x.c['متأخر']; });
  var cells = T.length * K.length;
  var tools = '<button class="btn" data-a="tdnxls">' + I('xls') + 'Excel</button><button class="btn gold" data-a="tdnp">' + I('print') + 'طباعة ' + (tab === 'sum' ? 'الملخص' : 'الجدول') + '</button>';
  var h = head(s, tools, K.length + ' مهمة · ' + T.length + ' معلمة · العام ' + C('year')) +
    '<div class="kpis">' +
      '<div class="kpi">' + I('tasks') + '<b>' + K.length + '</b><small>مهمة</small></div>' +
      '<div class="kpi">' + I('check') + '<b>' + pc(fuPct(all, cells)) + '</b><small>نسبة الإنجاز العامة</small></div>' +
      '<div class="kpi">' + I('clock') + '<b>' + pc(fuPct(late, cells)) + '</b><small>نسبة التأخر العامة</small></div>' +
      '<div class="kpi">' + I('star') + '<b>' + st.t.filter(function (x) { return K.length && x.done === K.length; }).length + '</b><small>معلمات أنجزن كل المهام</small></div></div>' +
    '<div class="mevbar"><div class="ttabs"><button class="tt' + (tab === 'grid' ? ' on' : '') + '" data-a="tdntab" data-v="grid">' + I('table') + 'جدول المتابعة</button><button class="tt' + (tab === 'sum' ? ' on' : '') + '" data-a="tdntab" data-v="sum">' + I('chart') + 'الملخص</button></div>' +
      (tab === 'grid' && canEdit() ? '<div class="qa"><button class="btn gold" data-a="tdnadd">' + I('plus') + 'إضافة مهمة</button></div>' : '') + '</div>';
  if (!T.length) return h + '<div class="empty">' + I('users') + '<b>لا توجد معلمات بعد</b><span>أضيفي المعلمات من «بيانات المعلمات والملف الإشرافي» ويظهرن هنا تلقائيًا.</span></div>';
  if (tab === 'sum') return h + tdnSum(T, K, st);
  return h + '<div class="tw tdnw"><table class="tb tdnt"><thead><tr><th>م</th><th>الاسم</th><th>الصف</th>' + K.map(function (r, i) {
      return '<th class="tdnh"><div>' + (canEdit() ? '<input data-tdn="title" data-id="' + r.id + '" value="' + esc(r.d.title || '') + '" placeholder="المهمة ' + (i + 1) + '" title="عنوان المهمة"><button class="tdnx" title="حذف المهمة" data-a="tdndel" data-id="' + r.id + '">' + I('close') + '</button>' : '<b>' + esc(tdnTitle(r, i)) + '</b>') + '</div></th>';
    }).join('') + '</tr></thead><tbody>' +
    T.map(function (t, j) {
      return '<tr><td>' + (j + 1) + '</td><td class="tdnn">' + esc(t.d.name || '') + '</td><td class="tdng">' + esc(fuGr(t) || '—') + '</td>' + K.map(function (r) {
        var m = tdnM(r, t.id), has = m.rec || m.note;
        return '<td><div class="tdnc">' + (canEdit() ? '<select class="npfs ' + fuTone(m.v || '') + '" data-tdn="v" data-id="' + r.id + '" data-t="' + t.id + '"><option value="">—</option>' + TDN_O.map(function (o) { return '<option' + (o === m.v ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select>' : (m.v ? '<span class="npfl ' + fuTone(m.v) + '">' + m.v + '</span>' : '—')) +
          '<button class="tdnnote' + (has ? ' on' : '') + '" title="' + esc(has ? [m.rec ? 'التوصية: ' + m.rec : '', m.note ? 'الملاحظة: ' + m.note : ''].filter(Boolean).join(' · ') : 'إضافة توصية وملاحظة') + '" data-a="tdnn" data-id="' + r.id + '" data-v="' + t.id + '">' + I('pen') + '</button></div></td>';
      }).join('') + '</tr>';
    }).join('') + '</tbody></table></div>' +
    (K.length ? '' : '<div class="empty">' + I('tasks') + '<b>لا توجد مهام</b><span>اضغطي «إضافة مهمة» واكتبي عنوانها في رأس العمود.</span></div>') +
    '<p class="muted npfnote">' + I('info') + 'اكتبي عنوان كل مهمة في رأس عمودها، ثم اختاري لكل معلمة: سريع أو ملائم أو متأخر. زر القلم لكتابة التوصية والملاحظة. «المنجز» في الملخص = سريع + ملائم.</p>';
};
function tdnSum(T, K, st) {
  var bar = function (x, c) { return x == null ? '—' : '<span class="npfbar ' + (c || '') + '"><i style="width:' + x + '%"></i></span>' + pc(x); };
  var tot = {سريع:0, ملائم:0, متأخر:0, done:0}; st.t.forEach(function (x) { tot['سريع'] += x.c['سريع']; tot['ملائم'] += x.c['ملائم']; tot['متأخر'] += x.c['متأخر']; tot.done += x.done; });
  return '<div class="g2"><div class="card"><h3>' + I('users') + 'نسبة الإنجاز لكل معلمة</h3>' + hbars(st.t.map(function (x) { return {l:x.t.d.name, v:x.p || 0}; }), {max:100, unit:'%', tone:1}) + '</div>' +
    '<div class="card"><h3>' + I('tasks') + 'نسبة الإنجاز لكل مهمة</h3>' + hbars(st.k.map(function (x, i) { return {l:tdnTitle(x.r, i), v:x.p || 0}; }), {max:100, unit:'%', tone:1}) + '</div></div>' +
    '<div class="card"><h3>' + I('users') + 'ملخص المعلمات <small>(النسب على عدد المهام: ' + K.length + ')</small></h3><div class="tw"><table class="tb"><thead><tr><th>م</th><th>الاسم</th><th>الصف</th><th>سريع</th><th>ملائم</th><th>متأخر</th><th>المنجز</th><th>نسبة الإنجاز</th><th>نسبة التأخر</th></tr></thead><tbody>' +
      st.t.map(function (x, j) { return '<tr><td>' + (j + 1) + '</td><td>' + esc(x.t.d.name || '') + '</td><td>' + esc(fuGr(x.t) || '—') + '</td><td>' + x.c['سريع'] + '</td><td>' + x.c['ملائم'] + '</td><td>' + x.c['متأخر'] + '</td><td><b>' + x.done + '</b></td><td>' + bar(x.p) + '</td><td>' + bar(x.late, 'late') + '</td></tr>'; }).join('') +
      '<tr class="tot"><td></td><td>المجموع</td><td></td><td>' + tot['سريع'] + '</td><td>' + tot['ملائم'] + '</td><td>' + tot['متأخر'] + '</td><td>' + tot.done + '</td><td>' + pc(fuPct(tot.done, T.length * K.length)) + '</td><td>' + pc(fuPct(tot['متأخر'], T.length * K.length)) + '</td></tr></tbody></table></div></div>' +
    '<div class="card"><h3>' + I('tasks') + 'ملخص المهام <small>(النسب على عدد المعلمات: ' + T.length + ')</small></h3><div class="tw"><table class="tb"><thead><tr><th>م</th><th>المهمة</th><th>سريع</th><th>ملائم</th><th>متأخر</th><th>المنجز</th><th>نسبة الإنجاز</th><th>نسبة التأخر</th></tr></thead><tbody>' +
      st.k.map(function (x, j) { return '<tr><td>' + (j + 1) + '</td><td>' + esc(tdnTitle(x.r, j)) + '</td><td>' + x.c['سريع'] + '</td><td>' + x.c['ملائم'] + '</td><td>' + x.c['متأخر'] + '</td><td><b>' + x.done + '</b></td><td>' + bar(x.p) + '</td><td>' + bar(x.late, 'late') + '</td></tr>'; }).join('') +
      (K.length ? '' : '<tr><td colspan="8">لا توجد مهام بعد</td></tr>') + '</tbody></table></div></div>';
}
function tdnNoteBox(id, tid) {
  var r = D.rec[id], t = D.rec[tid]; if (!r || !t) return;
  var m = tdnM(r, tid), i = tdnTasks().indexOf(r);
  var md = modal('<h3>' + esc(tdnTitle(r, i)) + ' · ' + esc(t.d.name || '') + '</h3>',
    '<div class="fg"><div class="fi"><label>الإنجاز</label><select id="tdnv"><option value="">—</option>' + TDN_O.map(function (o) { return '<option' + (o === m.v ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></div>' +
    '<div class="fi w"><label>التوصية</label><textarea id="tdnr" rows="3">' + esc(m.rec || '') + '</textarea></div><div class="fi w"><label>الملاحظة</label><textarea id="tdnno" rows="3">' + esc(m.note || '') + '</textarea></div></div>',
    canEdit() ? '<button class="btn gold" data-ok>' + I('check') + 'حفظ</button><button class="btn" data-a="close">إلغاء</button>' : '<button class="btn" data-a="close">إغلاق</button>', 'form');
  var ok = $('[data-ok]', md); if (ok) ok.onclick = function () {
    var o = {v:$('#tdnv', md).value, rec:$('#tdnr', md).value.trim(), note:$('#tdnno', md).value.trim()};
    closeModal(true); tdnUpd(id, 'm.' + tid, Object.assign({}, tdnM(r, tid), o)); toast('حُفظ');
  };
}
function tdnPaper(tab) {
  var T = teachers(), K = tdnTasks(), st = tdnStats(T, K);
  if (tab === 'sum') return paperHead('متابعة إنجاز المهام لدى المعلمات · الملخص', 'العام الدراسي ' + C('year')) +
    '<h4>ملخص المعلمات (النسب على عدد المهام: ' + K.length + ')</h4>' + ptable(['م', 'الاسم', 'الصف', 'سريع', 'ملائم', 'متأخر', 'المنجز', 'نسبة الإنجاز', 'نسبة التأخر'], st.t.map(function (x, j) { return [j + 1, esc(x.t.d.name || ''), esc(fuGr(x.t)), x.c['سريع'], x.c['ملائم'], x.c['متأخر'], x.done, pc(x.p), pc(x.late)]; })) +
    '<h4>ملخص المهام (النسب على عدد المعلمات: ' + T.length + ')</h4>' + ptable(['م', 'المهمة', 'سريع', 'ملائم', 'متأخر', 'المنجز', 'نسبة الإنجاز', 'نسبة التأخر'], st.k.map(function (x, j) { return [j + 1, esc(tdnTitle(x.r, j)), x.c['سريع'], x.c['ملائم'], x.c['متأخر'], x.done, pc(x.p), pc(x.late)]; })) + paperFoot();
  return paperHead('متابعة إنجاز المهام لدى المعلمات', 'العام الدراسي ' + C('year')) +
    ptable(['م', 'الاسم', 'الصف'].concat(K.map(tdnTitle)), T.map(function (t, j) { return [j + 1, esc(t.d.name || ''), esc(fuGr(t))].concat(K.map(function (r) { return esc(tdnM(r, t.id).v || ''); })); })) +
    (function () {
      var n = []; K.forEach(function (r, i) { T.forEach(function (t) { var m = tdnM(r, t.id); if (m.rec || m.note) n.push([esc(tdnTitle(r, i)), esc(t.d.name || ''), esc(m.v || ''), esc(m.rec || ''), esc(m.note || '')]); }); });
      return n.length ? '<h4>التوصيات والملاحظات</h4>' + ptable(['المهمة', 'المعلمة', 'الإنجاز', 'التوصية', 'الملاحظة'], n) : '';
    })() + paperFoot();
}
document.addEventListener('change', function (e) {
  var t = e.target, a = t.dataset && t.dataset.tdn; if (!a || !canEdit()) return;
  if (a === 'title') tdnUpd(t.dataset.id, 'title', t.value.trim());
  if (a === 'v') { t.blur(); tdnUpd(t.dataset.id, 'm.' + t.dataset.t + '.v', t.value); }
});
document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.tdn === 'title') e.target.blur(); });

/* ========================= الأحداث والعناوين ========================= */
Object.assign(ACT, {
  npfo:function (b, id) { S.npf.t = id; var v = $('#view'); renderView(); if (v) v.scrollTop = 0; window.scrollTo(0, 0); },
  npfback:function () { S.npf.t = ''; renderView(); },
  npfp:function (b, id) { fuPrint(npfPaper(id)); },
  npfpall:function () { var T = teachers(); if (!T.length) return toast('لا توجد معلمات', 1); fuPrint(T.map(function (t) { return npfPaper(t.id); }).join('')); },
  tdntab:function (b, id, s, v) { S.tdn.tab = v; renderView(); },
  tdnadd:function () { var K = tdnTasks(), ord = K.reduce(function (m, r) { return Math.max(m, +r.d.ord || 0); }, 0) + 1; tdnNew(ord, '').then(function (nid2) { setTimeout(function () { var i = $('input[data-tdn="title"][data-id="' + nid2 + '"]'); if (i) i.focus(); }, 250); }); },
  tdndel:function (b, id) { var r = D.rec[id], i = tdnTasks().indexOf(r); confirmBox('حذف «' + esc(tdnTitle(r, i)) + '» واختيارات المعلمات فيها؟', function () { delRec(id); }); },
  tdnn:function (b, id, s, v) { tdnNoteBox(id, v); },
  tdnp:function () { fuPrint(tdnPaper(S.tdn.tab)); },
  tdnxls:function () {
    var T = teachers(), K = tdnTasks(), st = tdnStats(T, K);
    saveXls([
      {name:'جدول المتابعة', rows:T.map(function (t, j) { var o = {'م':j + 1, 'الاسم':t.d.name || '', 'الصف':fuGr(t)}; K.forEach(function (r, i) { var m = tdnM(r, t.id), h = tdnTitle(r, i); o[h] = m.v || ''; o[h + ' · توصية'] = m.rec || ''; o[h + ' · ملاحظة'] = m.note || ''; }); return o; })},
      {name:'ملخص المعلمات', rows:st.t.map(function (x, j) { return {'م':j + 1, 'الاسم':x.t.d.name || '', 'الصف':fuGr(x.t), 'سريع':x.c['سريع'], 'ملائم':x.c['ملائم'], 'متأخر':x.c['متأخر'], 'المنجز':x.done, 'نسبة الإنجاز %':x.p == null ? '' : r1(x.p), 'نسبة التأخر %':x.late == null ? '' : r1(x.late)}; })},
      {name:'ملخص المهام', rows:st.k.map(function (x, j) { return {'م':j + 1, 'المهمة':tdnTitle(x.r, j), 'سريع':x.c['سريع'], 'ملائم':x.c['ملائم'], 'متأخر':x.c['متأخر'], 'المنجز':x.done, 'نسبة الإنجاز %':x.p == null ? '' : r1(x.p), 'نسبة التأخر %':x.late == null ? '' : r1(x.late)}; })}
    ], 'waha-tasks-' + td());
  }
});
(function () {
  var base = recTitle;
  recTitle = function (r) {
    if (r && r.sec === 'npf') return 'استمارة متابعة التحاضير في نور · ' + tname(r.tid);
    if (r && r.sec === 'tdone') return 'متابعة إنجاز: ' + (r.d && r.d.title || 'مهمة');
    return base(r);
  };
})();
(function () {
  var base = openRec;
  openRec = function (id) {
    var r = D.rec[id];
    if (r && r.sec === 'npf') { S.npf = S.npf || {}; S.npf.t = r.tid; closeModal(true); location.hash = '#/npf'; return; }
    if (r && r.sec === 'tdone') { closeModal(true); location.hash = '#/tdone'; return; }
    return base(id);
  };
})();
