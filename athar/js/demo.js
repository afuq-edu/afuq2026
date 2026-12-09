/* منصة أثر · بيانات العرض التجريبي (?demo=1 فقط، مجموعات athard_ منفصلة تمامًا عن المنصة الحقيقية)
   الأسماء والأرقام افتراضية بالكامل لأغراض العرض. */
'use strict';
var _sd = 7;
function rnd() { _sd = (_sd * 9301 + 49297) % 233280; return _sd / 233280; }
function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
function pick(a) { return a[Math.floor(rnd() * a.length)]; }
function dday(m, d) { var y = m >= 8 ? 2026 : 2027; return y + '-' + pad(m) + '-' + pad(d); }
function demoSeedIfEmpty() {
  if (!DEMO || !isAdm()) return;
  col('cfg').doc('main').get({source:'server'}).then(function (d) {
    if (d.exists && d.data().seeded) return;
    return col('rec').limit(1).get({source:'server'}).then(function (q) { if (q.empty) demoSeed(); });
  }).catch(function () {});
}
function demoReset() {
  toast('جارٍ إعادة البيانات… لا تغلقي الصفحة');
  ['rec', 'srv', 'resp', 'ack'].reduce(function (p, c) { return p.then(function () { return col(c).get({source:'server'}).then(function (q) {
    var ch = []; for (var i = 0; i < q.docs.length; i += 400) ch.push(q.docs.slice(i, i + 400));
    return ch.reduce(function (pp, part) { return pp.then(function () { var bt = db.batch(); part.forEach(function (d) { bt.delete(d.ref); }); return bt.commit(); }); }, Promise.resolve());
  }); }); }, Promise.resolve())
    .then(function () { D.rec = {}; D.srv = {}; D.resp = {}; D.ack = {}; return col('cfg').doc('main').set({seeded:false}, {merge:true}); }).then(demoSeed)
    .catch(function (e) { toast('تعذّرت الإعادة: ' + (e.code || e.message), 1); });
}
function demoSeed() {
  _sd = 7; toast('جارٍ تجهيز البيانات التجريبية…');
  var W = [], now = Date.now(), T = [];
  function add(sec2, d, o) { var id = nid() + W.length; var s = sec(sec2), tid = sec2 === 'teachers' ? id : (d.tc || ''); var vis = (o && o.vis) || (s && s.vis) || 'admin'; if (vis === 'teacher' && !tid) vis = 'admin'; W.push(['rec', id, Object.assign({sec:sec2, d:d, tid:tid, vis:vis, st:'ok', by:S.uid, at:now - W.length * 60000, ut:now - W.length * 60000, y:'2026/2027', s:'الأول'}, o || {})]); return id; }
  var names = [['منى الكندية', ['الرياضيات'], ['الثالث', 'الرابع'], 'بكالوريوس', 9], ['أمل الحارثية', ['الرياضيات'], ['الأول', 'الثاني'], 'ماجستير', 14], ['سلمى الهنائية', ['العلوم'], ['الثالث', 'الرابع'], 'بكالوريوس', 6],
    ['نوال البلوشية', ['العلوم'], ['الأول', 'الثاني'], 'بكالوريوس', 11], ['شيخة العامرية', ['الرياضيات'], ['الثاني', 'الثالث'], 'دبلوم عالٍ', 4], ['ريم السيابية', ['العلوم', 'الرياضيات'], ['الرابع'], 'بكالوريوس', 2]];
  names.forEach(function (n) { T.push(add('teachers', {name:n[0], sb:n[1], gr:n[2], qual:n[3], exp:n[4], major:n[1][0] === 'العلوم' ? 'علوم عامة' : 'رياضيات', load:ri(18, 24), cls:'١، ٢', students:ri(48, 66)})); });
  var TN = T.map(function (id, i) { return {id:id, sb:names[i][1][0], gr:names[i][2]}; });
  var SK = {'الرياضيات':['القيمة المنزلية', 'الجمع مع إعادة التجميع', 'الطرح مع الاستلاف', 'الضرب', 'حل المسائل اللفظية', 'الكسور'], 'العلوم':['تصنيف الكائنات الحية', 'حالات المادة', 'الدورة المائية', 'القوة والحركة', 'مهارات الاستقصاء']};
  var ER = {'الرياضيات':['الخلط بين الآحاد والعشرات', 'إهمال الاستلاف', 'عدم فهم المسألة اللفظية', 'أخطاء في جدول الضرب', 'ترتيب الأعداد'], 'العلوم':['الخلط بين التبخر والتكاثف', 'ضعف قراءة الرسم البياني', 'عدم تفسير النتائج', 'خلط المصطلحات العلمية']};
  var REC = ['تنويع استراتيجيات التعلم النشط في عرض المفهوم', 'إعداد أنشطة متمايزة لثلاثة مستويات', 'تفعيل التقويم التكويني ببطاقات الخروج', 'توظيف المحسوسات في تقديم المفاهيم المجردة', 'رفع التحضير قبل الحصة بيوم على الأقل', 'إدارة الوقت وتوزيع الأدوار في المجموعات'];
  var RST = ['منفذة', 'قيد التنفيذ', 'جديدة', 'منفذة', 'تم قياس الأثر', 'قيد التنفيذ'];
  TN.forEach(function (t, i) {
    [10, 11].forEach(function (m) { add('noor', {tc:t.id, date:dday(m, ri(3, 26)), act:pick(['ممتاز', 'جيد جدًا', 'جيد']), prep:pick(['مكتمل', 'مكتمل', 'غير مكتمل']), hw:ri(3, 9), acts:ri(2, 7), tests:ri(0, 3)}); });
    [9, 10, 10, 11, 11, 12].forEach(function (m, j) { var st = rnd() < .72 + i * .02 ? 'مكتمل' : rnd() < .6 ? 'غير مكتمل' : 'لم يُحضَّر'; add('prep', {tc:t.id, date:dday(m, m === 12 ? ri(1, 8) : ri(2, 27)), sb:t.sb, g:pick(t.gr), unit:'الوحدة ' + (j + 1), lesson:pick(SK[t.sb]), st:st, obj:pick(LISTS.q), strat:pick(LISTS.q), res:pick(LISTS.q.slice(0, 3)), prior:'نعم', warm:pick(LISTS.q), learn:['تعاوني', pick(['فردي', 'تمايز', 'ذاتي'])], form:pick(LISTS.q), summ:pick(LISTS.q.slice(0, 3))}); });
    [10, 11].forEach(function (m) { var st = rnd() < .7 ? 'وفق الخطة' : rnd() < .5 ? 'متقدمة' : 'متأخرة'; add('pace', {tc:t.id, date:dday(m, ri(5, 25)), sb:t.sb, g:t.gr[0], planned:pick(SK[t.sb]), done:pick(SK[t.sb]), st:st, gap:st === 'وفق الخطة' ? 0 : ri(1, 3), why:st === 'متأخرة' ? pick(['إجازة مرضية', 'فعاليات مدرسية', 'احتاج الطلبة وقتًا إضافيًا للمفهوم']) : '', fix:st === 'متأخرة' ? 'حصة تعويضية ودمج نشاطين' : '', fdate:st === 'متأخرة' ? dday(12, ri(2, 20)) : ''}); });
    [10, 11].forEach(function (m, j) {
      var base = 2 + (i % 3 === 0 ? 1 : 0) + j * (rnd() < .6 ? 1 : 0), lv = function () { return Math.max(1, Math.min(4, base + ri(-1, 1))); };
      var d = {tc:t.id, date:dday(m, ri(4, 26)), vt:j ? 'متابعة' : 'تطويرية', sb:t.sb, g:pick(t.gr), cl:pick(['١', '٢']), lesson:pick(SK[t.sb]), i1:lv(), i2:lv(), i3:lv(), i4:lv(), i5:lv(), i6:lv(), str:pick(['تهيئة محفزة مرتبطة بحياة الطلبة', 'إدارة صفية متميزة', 'تنوع في الوسائل', 'لغة علمية دقيقة']), dev:pick(['مراعاة الفروق الفردية', 'التقويم التكويني أثناء الحصة', 'توزيع الوقت']), fdate:dday(m === 11 ? 12 : 11, ri(3, 20))};
      d.rec = REC[(i + j) % REC.length]; d.rpri = pick(LISTS.pri); d.rdue = j ? dday(12, ri(1, 25)) : dday(11, ri(5, 25)); d.rst = j ? pick(['جديدة', 'قيد التنفيذ']) : RST[i]; if (d.rst === 'تم قياس الأثر') d.rimp = 'تحسن مستوى المؤشر في الزيارة التالية';
      add('visits', d);
    });
    add('swork', {tc:t.id, date:dday(11, ri(2, 20)), g:t.gr[0], cl:'١', sb:t.sb, wt:pick(['دفاتر', 'أوراق عمل', 'واجبات']), n:ri(15, 28), corr:ri(70, 100), fb:pick(LISTS.q), pos:'انتظام التصحيح والتعزيز', err:pick(ER[t.sb])});
    t.gr.forEach(function (g) { ['١', '٢'].forEach(function (cl) {
      var pre = ri(44, 66), post = pre + ri(4, 16), n = ri(22, 30), sk = SK[t.sb].slice(0, 5).map(function (k) { return k + ' = ' + ri(32, 92); }).join('\n'), skp = function (a, b) { return SK[t.sb].slice(0, 5).map(function (k) { return k + ' = ' + ri(a, b); }).join('\n'); };
      add('diag', {tc:t.id, date:dday(9, ri(8, 20)), g:g, cl:cl, sb:t.sb, phase:'قبلي', n:n, avg:pre, mast:pre - ri(6, 14), skills:sk, err:ER[t.sb].slice(0, 3).join('\n'), plan:'مجموعات علاجية مرتين أسبوعيًا', rec:'خطة علاجية للمهارات الأقل من ٦٠٪', rpri:'عالية', rdue:dday(10, 30), rst:'منفذة'});
      add('diag', {tc:t.id, date:dday(11, ri(20, 28)), g:g, cl:cl, sb:t.sb, phase:'بعدي', n:n, avg:post, mast:post - ri(5, 12), skills:skp(50, 96), err:pick(ER[t.sb]), impact:'تحسن ' + (post - pre) + ' نقطة'});
      if (cl === '١' || rnd() < .6) add('short', {tc:t.id, date:dday(10, ri(10, 28)), g:g, cl:cl, sb:t.sb, skills:skp(40, 95), title:'سؤال قصير: ' + pick(SK[t.sb]), k1:ri(2, 4), k2:ri(2, 3), k3:ri(1, 2), spec:'نعم', n:ri(22, 30), avg:ri(58, 88), mast:ri(50, 82), err:ER[t.sb].slice(ri(0, 1), ri(2, 4)).join('\n')});
      add('achieve', {tc:t.id, date:dday(12, ri(1, 7)), sem:'الأول', g:g, cl:cl, sb:t.sb, skills:skp(48, 97), n:ri(22, 30), avg:ri(62, 90), mast:ri(55, 85), pass:ri(85, 100), err:pick(ER[t.sb])});
    }); });
    add('subjplan', {tc:t.id, sb:t.sb, g:t.gr[0], sem:'الأول', units:'٤ وحدات', lessons:ri(28, 36), weeks:16, appr:'نعم'});
  });
  add('devfollow', {tc:T[4], start:dday(10, 12), area:'إدارة الصف ومراعاة الفروق الفردية', plan:'حضور حصتين لدى زميلة متمكنة، وتطبيق قواعد صفية، ومتابعة كل أسبوعين', f1:'تحسن ملحوظ في بداية الحصة', f1d:dday(10, 26), f2:'', f2d:dday(12, 14), st:'قيد المتابعة', rec:'ورشة فردية عن التعلم المتمايز', rpri:'عالية', rdue:dday(12, 18), rst:'قيد التنفيذ'});
  [['إجازة مرضية', 2], ['تأخير', 1], ['إجازة اضطرارية', 1], ['مهمة رسمية', 1]].forEach(function (x, i) { var f = dday(10 + (i % 2), ri(3, 25)); add('leave', {tc:T[i + 1], type:x[0], from:f, to:f, days:x[1], sub:'جدول الاحتياط'}); });
  add('rounds', {date:dday(10, 15), focus:'التعلم النشط في الرياضيات', team:'المعلمة الأولى ومعلمتان', classes:'الثالث/١، الرابع/٢', obs:'مشاركة واسعة في المجموعات', pos:'استخدام المحسوسات', dev:'وقت التفكير بعد السؤال', rec:'تعميم استراتيجية فكّر-زاوج-شارك', rpri:'متوسطة', rdue:dday(11, 30), rst:'منفذة'});
  add('rounds', {date:dday(11, 19), focus:'الاستقصاء العلمي', team:'المعلمة الأولى وأخصائية المصادر', classes:'الرابع/١', obs:'تجارب جماعية منظمة', pos:'سجلات الملاحظة', dev:'تفسير النتائج كتابيًا', rec:'نموذج موحد لتقرير التجربة', rpri:'متوسطة', rdue:dday(12, 22), rst:'قيد التنفيذ'});
  ['spec', 'clar', 'bal'].forEach(function (k, i) { add('tquality', {tc:T[i], date:dday(10, 20 + i), tt:'سؤال قصير', g:TN[i].gr[0], sb:TN[i].sb, spec:pick(LISTS.q), clar:pick(LISTS.q), bal:pick(LISTS.q), disc:pick(LISTS.q), out:'ممتاز'}); });
  [0, 2, 4].forEach(function (i) { var pre = ri(30, 45); add('low', {tc:T[i], g:TN[i].gr[0], cl:'١', sb:TN[i].sb, count:ri(3, 6), skills:SK[TN[i].sb].slice(0, 2).join('، '), plan:'تعليم فردي ومجموعات صغيرة', pre:pre, post:pre + ri(10, 22), date:dday(10, 5), rec:'متابعة أسبوعية مع ولي الأمر', rpri:'عالية', rdue:dday(12, 10), rst:'قيد التنفيذ'}); });
  [1, 3, 5].forEach(function (i) { add('excel', {tc:T[i], g:TN[i].gr[0], cl:'٢', sb:TN[i].sb, count:ri(3, 7), prog:'نادي المفكر الصغير', ach:'المشاركة في مسابقة المحافظة', date:dday(11, 10)}); });
  add('raise', {goal:'رفع متوسط الرياضيات للصف الثالث إلى ٨٠٪', ind:'متوسط الاختبار التحصيلي', base:68, target:80, act:'حصص علاجية، بنك أسئلة، مسابقات أسبوعية', resp:'معلمات الرياضيات', from:dday(9, 15), to:dday(1, 30), st:'قيد التنفيذ', real:74});
  add('raise', {goal:'خفض نسبة منخفضي التحصيل في العلوم إلى ٥٪', ind:'نسبة الطلبة دون ٥٠٪', base:12, target:5, act:'خطط فردية وقراءة موجهة', resp:'معلمات العلوم', from:dday(9, 15), to:dday(12, 31), st:'قيد التنفيذ', real:8});
  [['تطوير التخطيط للتعلم', 'ورشة التخطيط بالأهداف الإجرائية', 'كل المعلمات', 'منجز', 100], ['تحسين التقويم التكويني', 'زيارات تبادلية وحصص تطبيقية', 'المعلمات الجديدات', 'قيد التنفيذ', 60], ['متابعة منصة نور', 'متابعة شهرية للتفعيل', 'كل المعلمات', 'قيد التنفيذ', 70], ['المجتمعات المهنية', 'لقاء شهري', 'كل المعلمات', 'لم يبدأ', 0]].forEach(function (x, i) { add('supplan', {goal:x[0], act:x[1], target:x[2], from:dday(9, 10), to:dday(i < 2 ? 12 : 1, 20), st:x[3], pct:x[4], ind:'تحقق ٨٠٪ من المستهدف'}); });
  [['مبادرة «أتقن جدول الضرب»', [T[0], T[4]], 52, 78], ['مبادرة «العالِم الصغير»', [T[2], T[3]], 60, 74], ['مبادرة «أقرأ المسألة»', [T[1], T[0], T[5]], 48, 63]].forEach(function (x) { add('init', {name:x[0], obj:'رفع إتقان المهارة المستهدفة', target:'طلبة الصفوف المعنية', tcs:x[1], from:dday(10, 1), to:dday(12, 30), times:ri(3, 8), benef:ri(40, 90), pre:x[2], post:x[3], st:'قيد التنفيذ', rec:'توثيق المبادرة ونقلها لبقية الصفوف', rpri:'منخفضة', rdue:dday(1, 15), rst:'جديدة'}); });
  [['التعلم المتمايز في الصف', 'ورشة', 3, 92, 75], ['التقويم من أجل التعلم', 'حصة تطبيقية', 2, 88, 70], ['توظيف منصة نور', 'لقاء افتراضي', 1.5, 95, null]].forEach(function (x, i) { add('pd', {title:x[0], type:x[1], date:dday(10 + i % 2, 10 + i * 5), by:'المعلمة الأولى', tcs:T.slice(0, 4 + i), hours:x[2], sat:x[3], impact:x[4], transfer:x[4] ? 'ظهر التطبيق في ' + ri(3, 5) + ' زيارات لاحقة' : ''}); });
  add('plc', {topic:'كيف نرفع إتقان المسائل اللفظية؟', date:dday(10, 22), tcs:[T[0], T[1], T[4]], q:'ما أثر استراتيجية «اقرأ-ارسم-اكتب» على حل المسائل؟', out:'اتفاق على تطبيقها ٤ أسابيع وقياس الأثر', next:'مقارنة نتائج السؤال القصير القادم'});
  add('plc', {topic:'الاستقصاء في العلوم', date:dday(11, 26), tcs:[T[2], T[3], T[5]], out:'نموذج موحد لسجل التجربة'});
  [['التعلم المتمايز', 'الفروق الفردية', T[4], 'عالية', 'معتمد'], ['التعلم المتمايز', 'الفروق الفردية', T[5], 'عالية', 'معتمد'], ['توظيف الذكاء الاصطناعي في إعداد الأنشطة', 'التقنية', T[1], 'متوسطة', 'قيد الدراسة'], ['بناء الاختبارات وجداول المواصفات', 'التقويم', T[2], 'عالية', 'مجدول'], ['بناء الاختبارات وجداول المواصفات', 'التقويم', T[5], 'متوسطة', 'جديد'], ['إدارة الصف', 'إدارة الصف', T[4], 'عالية', 'منفذ'], ['التعلم المتمايز', 'الفروق الفردية', T[3], 'متوسطة', 'جديد'], ['التجارب العلمية الآمنة', 'المحتوى العلمي', T[3], 'منخفضة', 'مؤجل']].forEach(function (x, i) { add('needs', {tc:x[2], topic:x[0], area:x[1], why:'لاحظتُ حاجة طلبتي لذلك', pri:x[3], period:'الفصل الثاني', st:x[4], date:dday(10, 5 + i)}, i === 6 ? {st:'pending', vis:'teacher'} : null); });
  [[T[0], 'تدريس الرياضيات بالمحسوسات', 'خبيرة'], [T[1], 'بناء الاختبارات', 'مدربة معتمدة'], [T[3], 'التجارب العلمية', 'متمكنة']].forEach(function (x) { add('experts', {tc:x[0], skill:x[1], level:x[2], can:'ورشة أو حصة تطبيقية'}); });
  var B1 = add('bulletin', {title:'نشرة: استراتيجيات التقويم التكويني', date:dday(10, 8), body:'تتضمن النشرة خمس أدوات سريعة للتقويم أثناء الحصة: بطاقات الخروج، الإبهام، اللوح الصغير، الأسئلة السابرة، والإشارات الملونة.'});
  var B2 = add('bulletin', {title:'نشرة: تحليل نتائج الاختبار التشخيصي', date:dday(10, 2), body:'ملخص لأبرز الأخطاء الشائعة في الرياضيات والعلوم مع مقترحات علاجية لكل صف.'});
  add('bulletin', {title:'نشرة: الاستعداد للاختبارات التحصيلية', date:dday(11, 25), body:'إرشادات بناء الاختبار ومطابقة جدول المواصفات ومراجعة الصياغة.'});
  [[0, 'رفع خطة المادة المعدلة', dday(11, 20), 'منجزة'], [1, 'إعداد سؤال قصير للصف الثاني', dday(12, 3), 'قيد التنفيذ'], [2, 'تحليل نتائج الاختبار التشخيصي', dday(11, 30), 'جديدة'], [3, 'توثيق مبادرة العالِم الصغير', dday(12, 16), 'قيد التنفيذ'], [4, 'حضور حصة تبادلية', dday(12, 11), 'جديدة'], [5, 'رفع شواهد منصة نور', dday(11, 28), 'منجزة'], [0, 'إعداد ورقة عمل علاجية', dday(12, 20), 'جديدة'], [2, 'تقرير الطلبة المجيدين', dday(12, 1), 'منجزة']].forEach(function (x) { add('tasks', {title:x[1], tc:T[x[0]], due:x[2], pri:pick(LISTS.pri), desc:'يُرفق الشاهد عند الإنجاز'}, {t_st:x[3], t_at:x[3] === 'منجزة' ? now - 86400000 : null, t_note:x[3] === 'منجزة' ? 'تم ورفعتُ الشاهد' : ''}); });
  add('news', {title:'تحديث دليل التقويم للصفوف ١–٤', date:dday(10, 1), src:'المديرية', body:'تعديل أوزان أدوات التقويم في الفصل الأول.'});
  add('news', {title:'إطلاق مسابقة الأولمبياد العلمي', date:dday(11, 12), src:'الوزارة', body:'التسجيل حتى نهاية ديسمبر.'});
  add('meet', {title:'مداولة نتائج الاختبار التشخيصي', type:'مداولة نتائج', date:dday(10, 3), att:T, agenda:'عرض النتائج، تحديد المهارات الأضعف، الخطط العلاجية', dec:'خطة علاجية لكل صف خلال أسبوع', rec:'متابعة تنفيذ الخطط العلاجية أسبوعيًا', rpri:'عالية', rdue:dday(10, 31), rst:'منفذة'});
  add('meet', {title:'اجتماع القسم الشهري', type:'اجتماع قسم', date:dday(11, 28), att:T.slice(0, 5), agenda:'سير الخطة، المبادرات، الاختبارات التحصيلية', dec:'اعتماد جدول الاختبارات'});
  add('honor', {tc:T[1], type:'إجادة', date:dday(11, 10), why:'تميز مبادرة «أقرأ المسألة»'}); add('honor', {tc:T[3], type:'شهادة شكر', date:dday(10, 28), why:'تنظيم يوم العلوم'});
  [[0, 'هاتف', 'تأخر في الواجبات'], [2, 'رسالة', 'تفوق في المسابقة'], [4, 'حضوري', 'خطة علاجية']].forEach(function (x, i) { add('parents', {tc:T[x[0]], date:dday(11, 5 + i * 6), g:TN[x[0]].gr[0], via:x[1], topic:x[2], res:'تعاون ولي الأمر'}); });
  add('suggest', {type:'مقترح', text:'تخصيص حصة نشاط أسبوعية للرياضيات الذهنية', tc:T[1], st:'قيد الدراسة', date:dday(11, 2)});
  add('suggest', {type:'تحدٍّ', text:'نقص الأدوات في مختبر العلوم للتجارب الجماعية', tc:T[3], st:'جديد', date:dday(11, 18), reply:'رُفع طلب للإدارة'});
  add('suggest', {type:'فكرة تطويرية', text:'بنك أسئلة مشترك للأسئلة القصيرة', tc:T[0], date:dday(12, 2)}, {st:'pending', vis:'teacher'});
  add('forms', {title:'استمارة الزيارة الإشرافية', cat:'زيارات', use:'تُعبأ أثناء الزيارة'}); add('forms', {title:'نموذج الخطة العلاجية', cat:'نتائج', use:'لمنخفضي التحصيل'}); add('forms', {title:'سجل متابعة التحضير', cat:'متابعة', use:'أسبوعي'});
  add('support', {tc:T[5], date:dday(11, 3), src:'لقاء فردي', rec:'مرافقة المعلمة الجديدة في التخطيط أسبوعيًا', rpri:'عالية', rdue:dday(11, 30), rst:'قيد التنفيذ'});
  add('myworks', {title:'إعداد الخطة الإشرافية للفصل الأول', date:dday(9, 5), cat:'إشرافي', st:'منجز'}); add('myworks', {title:'تقديم ورشة التعلم المتمايز', date:dday(10, 10), cat:'إنماء ذاتي', st:'منجز'}); add('myworks', {title:'تدريس حصص الصف الرابع', date:dday(9, 1), cat:'تدريسي', st:'قيد التنفيذ'});
  [['متابعة تحضير المعلمات أسبوعيًا', 'الإشراف الفني', 3], ['تحليل النتائج وبناء الخطط العلاجية', 'التقويم', 4], ['التواصل مع أولياء الأمور', 'الشراكة المجتمعية', 2]].forEach(function (x) { add('selfeval', {ind:x[0], dom:x[1], lv:x[2], evid:'سجلات المنصة', date:dday(11, 30)}); });
  add('improve', {issue:'ضعف حل المسائل اللفظية', src:'باريتو الأخطاء الشائعة', cause:'ضعف القراءة الفاهمة للمسألة', act:'استراتيجية اقرأ-ارسم-اكتب', resp:'معلمات الرياضيات', due:dday(12, 30), st:'قيد التنفيذ', before:48, after:63});
  add('improve', {issue:'تأخر سير الخطة في العلوم', src:'متابعة سير الخطة', cause:'فعاليات مدرسية متتالية', act:'حصص تعويضية', resp:'معلمات العلوم', due:dday(11, 25), st:'منجز', before:70, after:92});
  var EV = [['تقرير نتائج التشخيصي - الرياضيات', 'رابط Drive', ['diag', 'compare']], ['صور مبادرة العالِم الصغير', 'رابط Drive', ['init']], ['شاشة تفعيل منصة نور', 'رابط نور', ['noor']], ['خطة الصف الثالث المعتمدة', 'رابط Drive', ['subjplan']], ['محضر مداولة النتائج', 'رابط Drive', ['meet', 'diag']], ['القالب الرسمي لاستمارة الزيارة', 'رابط Drive', ['visits', 'forms']]].map(function (x, i) { return add('evidence', {title:x[0], ft:x[1], secs:x[2], link:x[1] === 'رابط نور' ? 'https://noor.moe.gov.om/' : 'https://drive.google.com/', tags:'تجريبي', date:dday(10 + (i % 2), 5 + i * 3), tc:i === 1 ? T[2] : ''}, i === 1 ? {tid:T[2]} : null); });
  add('evidence', {title:'ورقة العمل العلاجية - جدول الضرب', ft:'رابط Drive', secs:['low'], link:'https://drive.google.com/', date:dday(12, 3), tc:T[0]}, {st:'pending', vis:'teacher'});
  W.forEach(function (w) { if (w[2].sec === 'diag' && !w[2].d.ev && w[2].d.phase === 'قبلي' && rnd() < .3) w[2].d.ev = [EV[0], EV[4]]; if (w[2].sec === 'init' && !w[2].d.ev) w[2].d.ev = [EV[1]]; });
  add('anl', {kind:'swot', title:'المجال الثاني: الفصل الأول', date:dday(11, 30), s:'خبرة عالية لدى ثلاث معلمات\nتعاون في المجتمعات المهنية', w:'ضعف المسائل اللفظية\nتأخر سير الخطة في العلوم', o:'منصة نور وأدواتها الرقمية\nدعم الإدارة للمبادرات', t:'كثرة الفعاليات المدرسية\nنقص أدوات المختبر'}, {vis:'admin'});
  /* الاستبانات والردود */
  var sv1 = nid(), sv2 = nid() + 'b', sv3 = nid() + 'c';
  var mk = function (tpl) { return tpl.qs.map(function (q, i) { return {id:'q' + i, t:q[0], type:q[1], opts:q[2] ? q[2].slice() : [], req:i < 2}; }); };
  W.push(['srv', sv1, {title:SVT.parents.title, aud:'أولياء الأمور', anon:true, once:true, kind:'', qs:mk(SVT.parents), st:'open', at:now, ut:now}]);
  W.push(['srv', sv2, {title:SVT.workshop.title + ': التعلم المتمايز', aud:'المعلمات', anon:true, once:true, kind:'', qs:mk(SVT.workshop), st:'closed', at:now - 9e8, ut:now - 9e8}]);
  W.push(['srv', sv3, {title:SVT.needs.title, aud:'المعلمات', anon:false, once:true, kind:'needs', qs:mk(SVT.needs), st:'open', at:now, ut:now}]);
  var tips = ['زيادة الأنشطة العملية', 'إرسال ملخص أسبوعي لما تعلمه الطفل', 'واجبات أقل وأوضح', 'شكرًا للمعلمات على المتابعة', 'مسابقات تحفيزية', 'تواصل أسرع عبر واتساب'];
  for (var i = 0; i < 26; i++) W.push(['resp', sv1 + '_d' + i, {sid:sv1, at:now - i * 3600000, a:{q0:pick(LISTS.g), q1:ri(3, 5), q2:ri(2, 5), q3:ri(2, 5), q4:ri(3, 5), q5:rnd() < .6 ? pick(tips) : ''}}]);
  for (i = 0; i < 9; i++) W.push(['resp', sv2 + '_d' + i, {sid:sv2, at:now - 9e8 + i * 1e6, a:{q0:ri(4, 5), q1:ri(3, 5), q2:ri(4, 5), q3:pick(['المجموعات المرنة', 'بطاقات المستويات', 'أمثلة الصف الحقيقية'])}}]);
  [['نوال البلوشية', 'التعلم باللعب في العلوم', 'الاستراتيجيات', 'عالية'], ['أمل الحارثية', 'التعلم المتمايز', 'الفروق الفردية', 'متوسطة']].forEach(function (x, j) { W.push(['resp', sv3 + '_d' + j, {sid:sv3, nm:x[0], at:now - j * 7200000, a:{q0:x[1], q1:x[2], q2:'لتحسين تفاعل الطلبة', q3:x[3], q4:'يناير'}}]); });
  [B1, B2].forEach(function (b, k) { T.slice(0, 4 - k).forEach(function (t, j) { W.push(['ack', b + '_demo' + j, {rid:b, uid:'demo' + j, tid:t, name:names[j][0], at:now - j * 5e6}]); }); });
  /* تقييمي كمعلمة أولى: تقدم جزئي واقعي */
  if (window.MEV) MEV.forEach(function (x, j) { var k = [8, 7, 6, 5, 7, 8, 6, 4, 5, 7, 8, 3, 8, 6][j] || 4, ck = []; for (var q = 0; q < k; q++) ck.push(q);
    W.push(['rec', 'mev-2026-2027-' + x.n, {sec:'myeval', d:{it:x.n, ck:ck, lv:j === 0 ? 5 : 0, note:j < 3 ? 'نُفذ ووُثّق في ملف المجال، والشواهد في بنك الشواهد.' : '', plan:k < 6 ? 'استكمال المؤشرات المتبقية قبل نهاية الفصل الأول.' : ''}, tid:'', vis:'admin', st:'ok', by:S.uid, at:now, ut:now, y:'2026/2027', s:'الأول'}]); });
  W.push(['cfg', 'main', {seeded:true, year:'2026/2027', sem:'الأول', target:80}]);
  /* الكتابة على دفعات */
  var batches = [], b = db.batch(), n = 0;
  W.forEach(function (w) { b.set(col(w[0]).doc(w[1]), w[2], w[0] === 'cfg' ? {merge:true} : undefined); if (++n >= 400) { batches.push(b); b = db.batch(); n = 0; } });
  batches.push(b);
  return batches.reduce(function (p, bb) { return p.then(function () { return bb.commit(); }); }, Promise.resolve()).then(function () {
    return Promise.all([['mona', T[0], 't', 'منى الكندية'], ['idara', '', 'm', 'إدارة المدرسة']].map(function (u) { return createAccount(u[0], DEMO_PW[u[0]]).then(function (uid) { return col('users').doc(uid).set({u:u[0], name:u[3], role:u[2], tid:u[1], on:true, at:Date.now()}); }).catch(function (e) { console.warn('demo user', u[0], e.code); }); }));
  }).then(function () { toast('جُهّزت البيانات التجريبية (' + W.length + ' عنصرًا)'); logA('تجهيز العرض التجريبي', 'settings', '', W.length + ''); }).catch(function (e) { toast('تعذّر تجهيز البيانات: ' + (e.code || e.message), 1); });
}
