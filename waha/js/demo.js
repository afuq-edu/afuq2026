/* منصة أعمال المعلم الأول · بيانات العرض التجريبي (?demo=1 فقط، مجموعات wahad_ منفصلة تمامًا عن المنصة الحقيقية)
   الأسماء والأرقام افتراضية بالكامل لأغراض العرض. */
'use strict';
var _sd = 11;
function rnd() { _sd = (_sd * 9301 + 49297) % 233280; return _sd / 233280; }
function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
function pick(a) { return a[Math.floor(rnd() * a.length)]; }
/* تاريخ داخل العام الدراسي: من سبتمبر إلى يونيو. off = -1 للعام السابق */
function dday(m, d, off) { var y = (m >= 8 ? 2026 : 2027) + (off || 0); return y + '-' + pad(m) + '-' + pad(d); }
function demoSeedIfEmpty() {
  if (!DEMO || !isAdm()) return;
  col('cfg').doc('main').get({source:'server'}).then(function (d) {
    if (d.exists && d.data().seeded) return;
    return col('rec').limit(1).get({source:'server'}).then(function (q) { if (q.empty) demoSeed(); });
  }).catch(function () {});
}
function demoReset() {
  toast('جارٍ إعادة البيانات… لا تغلق الصفحة');
  ['rec', 'srv', 'resp', 'ack', 'req'].reduce(function (p, c) { return p.then(function () { return col(c).get({source:'server'}).then(function (q) {
    var ch = []; for (var i = 0; i < q.docs.length; i += 400) ch.push(q.docs.slice(i, i + 400));
    return ch.reduce(function (pp, part) { return pp.then(function () { var bt = db.batch(); part.forEach(function (d) { bt.delete(d.ref); }); return bt.commit(); }); }, Promise.resolve());
  }).catch(function () {}); }); }, Promise.resolve())
    .then(function () { D.rec = {}; D.srv = {}; D.resp = {}; D.ack = {}; D.req = {}; return col('cfg').doc('main').set({seeded:false, seed2:false, seed3:false, closed:[]}, {merge:true}); }).then(demoSeed).then(function () { S.seed2 = 0; S.seed3 = 0; })
    .catch(function (e) { toast('تعذّرت الإعادة: ' + (e.code || e.message), 1); });
}
function demoSeed() {
  _sd = 11; toast('جارٍ تجهيز البيانات التجريبية…');
  var W = [], now = Date.now(), T = [], CUR = '2026-2027', PREV = '2025-2026';
  function add(sk, d, o) {
    var id = nid() + W.length, s = sec(sk), tid = sk === 'teachers' ? id : (d.tc || '');
    var vis = (o && o.vis) || (s && s.vis) || 'admin'; if (vis === 'teacher' && !tid) vis = 'all';
    var r = Object.assign({sec:sk, d:d, tid:tid, vis:vis, st:'ok', by:S.uid, at:now - W.length * 60000, ut:now - W.length * 60000, y:CUR, s:'الأول'}, o || {});
    r.tids = r.st === 'pending' ? [tid] : tidsOf(sk, d, tid);
    W.push(['rec', id, r]); return id;
  }
  function prev(sk, d, o) { return add(sk, d, Object.assign({y:PREV, at:now - 4e10 - W.length * 60000, ut:now - 4e10 - W.length * 60000}, o || {})); }
  function pr(list) { var o = {}; list.forEach(function (x) { if (x[0]) o[x[0]] = x[1]; }); return o; }

  var names = [
    ['منى الكندية', ['الرياضيات'], ['الثالث', 'الرابع'], 'بكالوريوس', 9],
    ['أمل الحارثية', ['الرياضيات'], ['الأول', 'الثاني'], 'ماجستير', 14],
    ['سلمى الهنائية', ['العلوم'], ['الثالث', 'الرابع'], 'بكالوريوس', 6],
    ['نوال البلوشية', ['العلوم'], ['الأول', 'الثاني'], 'بكالوريوس', 11],
    ['شيخة العامرية', ['الرياضيات'], ['الثاني', 'الثالث'], 'دبلوم عالٍ', 4],
    ['ريم السيابية', ['العلوم', 'الرياضيات'], ['الرابع'], 'بكالوريوس', 2]
  ];
  names.forEach(function (n, i) { T.push(add('teachers', {name:n[0], sb:n[1], gr:n[2], qual:n[3], exp:n[4], major:n[1][0] === 'العلوم' ? 'علوم عامة' : 'رياضيات', load:ri(18, 24), cls:'١، ٢', students:ri(48, 66), roles:['منسقة المجتمع المهني', 'مسؤولة نبض المجال', 'منسقة المبادرات', 'عضوة لجنة الاختبارات', '', 'معلمة جديدة'][i]})); });
  var TN = T.map(function (id, i) { return {id:id, sb:names[i][1][0], gr:names[i][2]}; });
  var SK = {'الرياضيات':['القيمة المنزلية', 'الجمع مع إعادة التجميع', 'الطرح مع الاستلاف', 'الضرب', 'حل المسائل اللفظية', 'الكسور'], 'العلوم':['تصنيف الكائنات الحية', 'حالات المادة', 'الدورة المائية', 'أجزاء النبات', 'القوى والحركة', 'الضوء والظل']};
  var ER = {'الرياضيات':['الخلط بين الآحاد والعشرات', 'إهمال الاستلاف', 'عدم فهم المسألة اللفظية', 'أخطاء في جدول الضرب', 'ترتيب الأعداد'], 'العلوم':['الخلط بين التبخر والتكاثف', 'ضعف قراءة الرسم البياني', 'تصنيف الكائنات حسب الشكل فقط', 'الخلط بين المادة والجسم', 'ضعف كتابة الاستنتاج']};

  /* ٠٢ هويتنا: الأهداف الاستراتيجية */
  [['رفع مستوى التحصيل الدراسي في الرياضيات والعلوم', 'التحصيل', 'متوسط التحصيل', 72, 80, 76, 'قيد التنفيذ'],
   ['تطوير الممارسات التدريسية للمعلمات', 'الممارسات الصفية', 'متوسط مؤشرات الزيارة', 2.8, 3.4, 3.1, 'قيد التنفيذ'],
   ['تعزيز التنمية المهنية المستدامة', 'الإنماء المهني', 'ساعات تدريب لكل معلمة', 10, 20, 14, 'قيد التنفيذ'],
   ['تفعيل الشراكة مع أولياء الأمور', 'الشراكة', 'نسبة التواصل', 50, 80, 64, 'قيد التنفيذ']].forEach(function (x) { add('goals', {goal:x[0], dom:x[1], ind:x[2], base:x[3], target:x[4], real:x[5], st:x[6]}); });

  /* ٠٣ التخطيط */
  add('fieldplan', {ptype:'خطة سنوية', goal:'خطة المجال الثاني للعام ٢٠٢٦/٢٠٢٧', sem:'الأول', sb:'الرياضيات', acts:'تحليل النتائج، خطط علاجية، زيارات تطويرية، ورش ومجتمعات مهنية', resp:'المعلم الأول', from:dday(9, 1), to:dday(6, 15), ind:'نسبة تنفيذ البرامج', st:'قيد التنفيذ', real:45, notes:'تسير الخطة وفق الجدول.'});
  add('fieldplan', {ptype:'خطة فصلية', goal:'خطة الفصل الأول', sem:'الأول', sb:'العلوم', acts:'اختبار تشخيصي، مختبر مفتوح، أسبوع العلوم', resp:'معلمات العلوم', from:dday(9, 1), to:dday(1, 15), ind:'نسبة الإنجاز', st:'قيد التنفيذ', real:70});
  add('fieldplan', {ptype:'خطة علاجية', goal:'علاج ضعف المسائل اللفظية', sem:'الأول', sb:'الرياضيات', acts:'استراتيجية اقرأ-ارسم-اكتب', resp:'معلمات الرياضيات', from:dday(10, 5), to:dday(12, 20), ind:'نسبة إتقان المهارة', st:'قيد التنفيذ', real:60});
  add('fieldplan', {ptype:'خطة إثرائية', goal:'نادي المفكر الصغير', sem:'الأول', sb:'الرياضيات', acts:'ألغاز ومسابقات أسبوعية', resp:'أمل الحارثية', from:dday(10, 1), to:dday(5, 30), ind:'عدد المشاركين', st:'قيد التنفيذ', real:40});
  add('supplan', {goal:'تجويد الأداء التدريسي', act:'زيارات تطويرية لكل معلمة مرتين في الفصل', target:'كل المعلمات', from:dday(9, 15), to:dday(12, 30), ind:'نسبة تنفيذ الزيارات', st:'قيد التنفيذ'});
  add('supplan', {goal:'دعم المعلمات الجديدات', act:'مرافقة أسبوعية وحصص مشاهدة', target:'ريم السيابية', from:dday(9, 10), to:dday(1, 10), ind:'تحسن مؤشرات الزيارة', st:'قيد التنفيذ'});
  add('raise', {goal:'رفع متوسط الرياضيات للصف الثالث إلى ٨٠٪', ind:'متوسط الاختبار التحصيلي', base:68, target:80, act:'حصص علاجية، بنك أسئلة، مسابقات أسبوعية', resp:'معلمات الرياضيات', from:dday(9, 15), to:dday(1, 30), st:'قيد التنفيذ', real:74});
  add('raise', {goal:'خفض نسبة منخفضي التحصيل في العلوم إلى ٥٪', ind:'نسبة الطلبة دون ٥٠٪', base:12, target:5, act:'خطط فردية وقراءة موجهة', resp:'معلمات العلوم', from:dday(9, 15), to:dday(12, 31), st:'قيد التنفيذ', real:8});

  /* ٠٤ و٠٥ و٠٧: لكل معلمة */
  var VT = LISTS.vtype;
  TN.forEach(function (t, i) {
    add('subjplan', {tc:t.id, sb:t.sb, g:t.gr[0], sem:'الأول', units:'٤ وحدات', lessons:ri(28, 36), weeks:16});
    [10, 11].forEach(function (m) { add('noor', {tc:t.id, date:dday(m, ri(3, 26)), act:pick(['ممتاز', 'جيد جدًا', 'جيد']), prep:pick(['مكتمل', 'مكتمل', 'غير مكتمل']), hw:ri(3, 9), acts:ri(2, 7), tests:ri(0, 3)}); });
    [9, 10, 11, 12].forEach(function (m, j) { add('prep', {tc:t.id, date:dday(m, m === 12 ? ri(1, 8) : ri(2, 27)), sb:t.sb, g:pick(t.gr), unit:'الوحدة ' + (j + 1), lesson:pick(SK[t.sb]), st:rnd() < .78 ? 'مكتمل' : 'غير مكتمل', obj:pick(LISTS.q), strat:pick(LISTS.q), res:pick(LISTS.q), warm:pick(LISTS.q), form:pick(LISTS.q), summ:pick(LISTS.q)}); });
    var pst = rnd() < .7 ? 'وفق الخطة' : 'متأخرة';
    add('pace', {tc:t.id, date:dday(11, ri(5, 25)), sb:t.sb, g:t.gr[0], planned:pick(SK[t.sb]), done:pick(SK[t.sb]), st:pst, gap:pst === 'وفق الخطة' ? 0 : ri(1, 3), why:pst === 'متأخرة' ? 'فعاليات مدرسية متتالية' : ''});
    add('swork', {tc:t.id, date:dday(11, ri(2, 20)), g:t.gr[0], cl:'١', sb:t.sb, wt:pick(['دفاتر', 'أوراق عمل', 'واجبات']), n:ri(15, 28), corr:ri(70, 100), fb:pick(LISTS.q), pos:'انتظام التصحيح والتعزيز', err:pick(ER[t.sb])});
    /* زيارتان لكل معلمة: المعلم الأول أشرف، والمعلمة نفذت */
    [10, 11].forEach(function (m, j) {
      var base = 2 + (i % 3 === 0 ? 1 : 0) + j * (rnd() < .6 ? 1 : 0), lv = function () { return Math.max(1, Math.min(4, base + ri(-1, 1))); };
      var vt = j ? 'زيارة متابعة' : (i % 2 ? 'زيارة إشرافية تطويرية' : 'زيارة إشرافية تقويمية');
      add('visits', {vt:vt, tc:t.id, date:dday(m, ri(4, 26)), sb:t.sb, g:pick(t.gr), cl:pick(['١', '٢']), lesson:pick(SK[t.sb]), pr:pr([[t.id, 'نفذت']]), i1:lv(), i2:lv(), i3:lv(), i4:lv(), i5:lv(), i6:lv(), str:pick(['تهيئة محفزة مرتبطة بحياة الطلبة', 'إدارة صفية متميزة', 'تنويع أدوات التقويم']), dev:pick(['وقت التفكير بعد السؤال', 'ربط المفهوم بالمحسوسات', 'غلق الحصة بتقويم ختامي']), rec:pick(['تنويع استراتيجيات التعلم النشط', 'إعداد أنشطة متمايزة لثلاثة مستويات', 'تفعيل بطاقات الخروج']), rpri:pick(LISTS.pri), rst:j ? 'قيد التنفيذ' : 'منفذة'});
    });
    /* الاختبارات */
    t.gr.forEach(function (g) {
      var skp = function (a, b) { return SK[t.sb].slice(0, 5).map(function (k) { return k + ' = ' + ri(a, b); }).join('\n'); }, pre = ri(44, 66), post = pre + ri(4, 16), n = ri(22, 30);
      add('diag', {tc:t.id, date:dday(9, ri(8, 20)), g:g, cl:'١', sb:t.sb, phase:'قبلي', n:n, avg:pre, mast:pre - ri(6, 14), skills:skp(32, 92), err:ER[t.sb].slice(0, 3).join('\n')});
      add('diag', {tc:t.id, date:dday(11, ri(20, 28)), g:g, cl:'١', sb:t.sb, phase:'بعدي', n:n, avg:post, mast:post - ri(5, 12), skills:skp(50, 96), err:pick(ER[t.sb])});
      add('short', {tc:t.id, date:dday(10, ri(10, 28)), g:g, cl:'١', sb:t.sb, title:'سؤال قصير: ' + pick(SK[t.sb]), k1:ri(2, 4), k2:ri(2, 3), k3:ri(1, 2), spec:'نعم', n:ri(22, 30), avg:ri(58, 88), mast:ri(50, 82), skills:skp(40, 95), err:pick(ER[t.sb])});
      add('achieve', {tc:t.id, date:dday(12, ri(1, 7)), sem:'الأول', g:g, cl:'١', sb:t.sb, n:ri(22, 30), avg:ri(62, 90), mast:ri(55, 85), pass:ri(85, 100), skills:skp(48, 97), err:pick(ER[t.sb])});
      /* العام السابق للمقارنة */
      prev('achieve', {tc:t.id, date:dday(12, ri(1, 7), -1), sem:'الأول', g:g, cl:'١', sb:t.sb, n:ri(22, 30), avg:ri(56, 84), mast:ri(48, 78), pass:ri(80, 98)});
    });
    prev('visits', {vt:'زيارة إشرافية تقويمية', tc:t.id, date:dday(11, ri(4, 26), -1), sb:t.sb, g:t.gr[0], cl:'١', lesson:pick(SK[t.sb]), pr:pr([[t.id, 'نفذت']]), i1:2, i2:ri(2, 3), i3:2, i4:ri(2, 3), i5:2, i6:ri(2, 3)});
  });
  /* حصص المشاهدة والتطبيقية: معلمة تقدم والباقيات يحضرن */
  add('visits', {vt:'حصة مشاهدة', tc:T[0], date:dday(10, 21), sb:'الرياضيات', g:'الثالث', cl:'٢', lesson:'حل المسائل اللفظية باستراتيجية اقرأ-ارسم-اكتب', pr:pr([[T[0], 'قدمت'], [T[4], 'حضرت'], [T[5], 'حضرت'], [T[1], 'حضرت']]), i1:4, i2:4, i3:4, i4:3, i5:4, i6:4, str:'نمذجة واضحة للاستراتيجية', notes:'حصة نموذجية للمعلمات الجديدات'});
  add('visits', {vt:'حصة تطبيقية', tc:T[5], date:dday(11, 12), sb:'العلوم', g:'الرابع', cl:'١', lesson:'الضوء والظل', pr:pr([[T[5], 'نفذت'], [T[2], 'أشرفت'], [T[3], 'حضرت']]), i1:3, i2:3, i3:3, i4:3, i5:2, i6:3, str:'تطبيق الاستقصاء الموجه', dev:'إدارة وقت التجربة'});
  add('visits', {vt:'حصة مشاهدة', tc:T[2], date:dday(11, 25), sb:'العلوم', g:'الثالث', cl:'١', lesson:'حالات المادة بالتجربة', pr:pr([[T[2], 'قدمت'], [T[3], 'حضرت'], [T[5], 'حضرت']]), i1:4, i2:4, i3:3, i4:4, i5:4, i6:4});
  add('visits', {vt:'زيارة تبادلية', tc:T[1], date:dday(12, 2), sb:'الرياضيات', g:'الثاني', cl:'١', lesson:'الجمع مع إعادة التجميع', pr:pr([[T[1], 'نفذت'], [T[4], 'حضرت']]), i1:3, i2:4, i3:3, i4:3, i5:3, i6:4});
  add('rounds', {date:dday(10, 15), focus:'التعلم النشط في الرياضيات', pr:pr([[T[0], 'شاركت'], [T[4], 'شاركت']]), classes:'الثالث/١، الرابع/٢', obs:'مشاركة واسعة في المجموعات', pos:'استخدام المحسوسات', dev:'وقت التفكير بعد السؤال'});
  add('rounds', {date:dday(11, 19), focus:'الاستقصاء العلمي', pr:pr([[T[2], 'شاركت']]), classes:'الرابع/١', obs:'تجارب جماعية منظمة', pos:'سجلات الملاحظة', dev:'تفسير النتائج كتابيًا'});

  add('devfollow', {tc:T[5], start:dday(10, 12), area:'إدارة الصف ومراعاة الفروق الفردية', plan:'حضور حصتين لدى زميلة متمكنة، وتطبيق قواعد صفية، ومتابعة كل أسبوعين', f1:'تحسن ملحوظ في بداية الحصة', f1d:dday(10, 26), st:'قيد التنفيذ'});
  add('support', {tc:T[5], date:dday(11, 3), src:'لقاء فردي', rec:'مرافقة المعلمة الجديدة في التخطيط أسبوعيًا', rpri:'عالية', rdue:dday(11, 30), rst:'قيد التنفيذ'});
  [['إجازة مرضية', 2], ['تأخير', 1], ['مهمة رسمية', 1]].forEach(function (x, i) { var f = dday(10 + (i % 2), ri(3, 25)); add('leave', {tc:T[i + 1], type:x[0], from:f, to:f, days:x[1], sub:'جدول الاحتياط'}); });
  add('tach', {tc:T[1], title:'المركز الأول في مسابقة الأولمبياد على مستوى المحافظة (طالبتها)', type:'إنجاز طلابي', date:dday(11, 14), by:'المديرية'}, {vis:'all'});
  add('tach', {tc:T[0], title:'إعداد بنك أسئلة الرياضيات للصف الثالث', type:'إنجاز مهني', date:dday(10, 30), by:'ذاتي'});
  add('tach', {tc:T[0], title:'شهادة تدريب: التقويم من أجل التعلم', type:'شهادة', date:dday(12, 3), by:'ذاتي'}, {st:'pending'});
  [0, 2, 4].forEach(function (i) { var pre = ri(30, 45); add('low', {tc:T[i], g:TN[i].gr[0], cl:'١', sb:TN[i].sb, count:ri(3, 6), skills:SK[TN[i].sb].slice(0, 2).join('، '), plan:'تعليم فردي ومجموعات صغيرة', pre:pre, post:pre + ri(10, 22), date:dday(10, 5)}); });
  [1, 3].forEach(function (i) { add('excel', {tc:T[i], g:TN[i].gr[0], cl:'٢', sb:TN[i].sb, count:ri(3, 7), prog:'نادي المفكر الصغير', ach:'المشاركة في مسابقة المحافظة', date:dday(11, 10)}); });
  [[0, 'هاتف', 'تأخر في الواجبات'], [2, 'رسالة', 'تفوق في المسابقة'], [4, 'حضوري', 'خطة علاجية']].forEach(function (x, i) { add('parents', {tc:T[x[0]], date:dday(11, 5 + i * 6), g:TN[x[0]].gr[0], via:x[1], topic:x[2], res:'تعاون ولي الأمر'}); });
  [0, 2].forEach(function (i) { add('tquality', {tc:T[i], date:dday(10, 20 + i), tt:'سؤال قصير', g:TN[i].gr[0], sb:TN[i].sb, spec:pick(LISTS.q), clar:pick(LISTS.q), bal:pick(LISTS.q), disc:pick(LISTS.q), out:'ممتاز'}); });

  /* ٠٨ الإنماء المهني */
  add('pd', {title:'التعلم المتمايز في الصف', type:'ورشة', date:dday(10, 10), place:'مركز مصادر التعلم', hours:3, pr:pr([[T[1], 'قدمت'], [T[0], 'حضرت'], [T[2], 'حضرت'], [T[3], 'حضرت'], [T[4], 'حضرت'], [T[5], 'حضرت']]), by:'أمل الحارثية', sat:92, impact:75, transfer:'تطبيق بطاقات المستويات في الحصص'});
  add('pd', {title:'التقويم من أجل التعلم', type:'مشغل', date:dday(11, 4), place:'قاعة الاجتماعات', hours:2, pr:pr([[T[0], 'قدمت'], [T[4], 'حضرت'], [T[5], 'حضرت']]), by:'منى الكندية', sat:88, impact:70});
  add('pd', {title:'توظيف منصة نور في المتابعة', type:'لقاء افتراضي', date:dday(11, 20), place:'Teams', hours:1.5, pr:pr([[T[2], 'نظمت'], [T[3], 'حضرت'], [T[5], 'حضرت']]), by:'المعلم الأول', sat:95});
  add('pd', {title:'برنامج إعداد المعلمين الجدد', type:'برنامج تدريبي', date:dday(9, 22), place:'المديرية', hours:12, pr:pr([[T[5], 'حضرت']]), by:'المديرية', sat:90}, {tid:T[5]});
  prev('pd', {title:'استراتيجيات التعلم النشط', type:'ورشة', date:dday(10, 15, -1), place:'المدرسة', hours:3, pr:pr([[T[0], 'حضرت'], [T[1], 'حضرت'], [T[2], 'حضرت']]), by:'المعلم الأول', sat:85});
  var B1 = add('bulletin', {title:'نشرة: استراتيجيات التقويم التكويني', date:dday(10, 8), body:'خمس أدوات سريعة للتقويم أثناء الحصة: بطاقات الخروج، الإبهام، اللوح الصغير، الأسئلة السابرة، والإشارات الملونة.'});
  add('bulletin', {title:'نشرة: تحليل نتائج الاختبار التشخيصي', date:dday(10, 2), body:'ملخص لأبرز الأخطاء الشائعة في الرياضيات والعلوم مع مقترحات علاجية لكل صف.'});
  [['التعلم المتمايز', T[4], 'عالية', 'معتمد'], ['توظيف الذكاء الاصطناعي في إعداد الأنشطة', T[1], 'متوسطة', 'قيد الدراسة'], ['إدارة الصف', T[5], 'عالية', 'منفذ']].forEach(function (x, i) { add('needs', {tc:x[1], topic:x[0], area:'الممارسات', why:'من نتائج الزيارات', pri:x[2], st:x[3], date:dday(9, 20 + i)}); });
  [[T[0], 'تدريس الرياضيات بالمحسوسات', 'خبيرة'], [T[1], 'بناء الاختبارات', 'مدربة معتمدة'], [T[2], 'التجارب العلمية', 'متمكنة']].forEach(function (x) { add('experts', {tc:x[0], skill:x[1], level:x[2], can:'ورشة أو حصة تطبيقية'}); });

  /* ٠٩ مجتمعات التعلم */
  add('plc', {topic:'كيف نرفع إتقان المسائل اللفظية؟', date:dday(10, 22), kind:'مجتمع مهني', pr:pr([[T[0], 'نسقت'], [T[1], 'شاركت'], [T[4], 'شاركت'], [T[5], 'شاركت']]), q:'ما أثر استراتيجية «اقرأ-ارسم-اكتب» على حل المسائل؟', out:'اتفاق على تطبيقها ٤ أسابيع وقياس الأثر', next:'مقارنة نتائج السؤال القصير'});
  add('plc', {topic:'الاستقصاء في العلوم', date:dday(11, 26), kind:'مجتمع مهني', pr:pr([[T[2], 'قدمت'], [T[3], 'شاركت'], [T[5], 'شاركت']]), out:'نموذج موحد لسجل التجربة'});

  /* ١٠ الاجتماعات */
  add('meet', {title:'اجتماع المجال الثاني: خطة العام', type:'اجتماع المجال الدوري', date:dday(9, 3), place:'قاعة الاجتماعات', pr:pr(T.map(function (t) { return [t, 'حضرت']; })), agenda:'اعتماد خطة المجال، توزيع المهام، مؤشرات الأداء', minutes:'عرض المعلم الأول خطة العام، ونوقشت المؤشرات ووزعت المهام.', dec:'اعتماد الخطة السنوية\nتوزيع المسؤوليات', next:dday(10, 3)});
  add('meet', {title:'مداولة نتائج الاختبار التشخيصي', type:'مداولة نتائج', date:dday(10, 3), place:'قاعة الاجتماعات', pr:pr([[T[0], 'قدمت'], [T[1], 'حضرت'], [T[2], 'قدمت'], [T[3], 'حضرت'], [T[5], 'حضرت']]), absent:'شيخة العامرية (إجازة)', agenda:'عرض النتائج، تحديد المهارات الأضعف، الخطط العلاجية', minutes:'عرضت منى وسلمى تحليل النتائج، واتفق على خطط علاجية.', dec:'خطة علاجية لكل صف خلال أسبوع', rec:'متابعة تنفيذ الخطط العلاجية أسبوعيًا', rpri:'عالية', rst:'منفذة', next:dday(11, 3)});
  add('meet', {title:'اجتماع المجال الشهري', type:'اجتماع المجال الدوري', date:dday(11, 28), place:'قاعة الاجتماعات', pr:pr([[T[0], 'حضرت'], [T[1], 'حضرت'], [T[2], 'حضرت'], [T[4], 'أعدت']]), absent:'نوال البلوشية، ريم السيابية', agenda:'سير الخطة، المبادرات، الاختبارات التحصيلية', dec:'اعتماد جدول الاختبارات', next:dday(12, 28)});
  prev('meet', {title:'اجتماع ختام العام', type:'اجتماع المجال الدوري', date:dday(6, 10, -1), pr:pr([[T[0], 'حضرت'], [T[1], 'حضرت'], [T[2], 'حضرت'], [T[3], 'حضرت']]), dec:'رفع التقرير السنوي'});

  /* ١١ المبادرات */
  add('init', {name:'مبادرة «أتقن جدول الضرب»', type:'مبادرة', sb:'الرياضيات', obj:'رفع إتقان جدول الضرب للصفين الثالث والرابع', target:'الثالث والرابع', pr:pr([[T[0], 'نفذت'], [T[4], 'شاركت']]), from:dday(10, 1), to:dday(12, 15), phases:'قياس قبلي، تحدٍّ يومي، لوحة أبطال، قياس بعدي', benef:96, pre:52, post:78, st:'قيد التنفيذ'});
  add('init', {name:'مبادرة «العالِم الصغير»', type:'مشروع', sb:'العلوم', obj:'تنمية مهارات الاستقصاء', target:'الصفوف ١–٤', pr:pr([[T[2], 'نظمت'], [T[3], 'نفذت'], [T[5], 'شاركت']]), from:dday(10, 15), to:dday(3, 30), phases:'تجربة أسبوعية، معرض نهاية الفصل', benef:140, pre:60, post:74, st:'قيد التنفيذ'});
  add('init', {name:'أسبوع العلوم والرياضيات', type:'فعالية', sb:'العلوم', obj:'إبراز مواهب الطلبة', target:'كل المدرسة', pr:pr([[T[1], 'نسقت'], [T[2], 'نفذت'], [T[3], 'شاركت'], [T[0], 'شاركت']]), from:dday(11, 16), to:dday(11, 20), benef:260, st:'منجز'});

  /* ١٢ نبض المجال الثاني */
  add('pulse', {title:'انطلاق مبادرة «أتقن جدول الضرب»', plat:'Instagram', kind:'صورة', date:dday(10, 2), link:'https://instagram.com/', body:'انطلقت اليوم مبادرة أتقن جدول الضرب بمشاركة طلبة الصفين الثالث والرابع.', pr:pr([[T[0], 'نفذت'], [T[1], 'أعدت']]), tags:'#واحة_العلم #المجال_الثاني'});
  add('pulse', {title:'أسبوع العلوم والرياضيات', plat:'X (تويتر)', kind:'فيديو', date:dday(11, 18), link:'https://x.com/', body:'تجارب وألغاز ومعرض لأعمال الطلبة في أسبوع العلوم والرياضيات.', pr:pr([[T[1], 'أعدت'], [T[2], 'نفذت']]), tags:'#أسبوع_العلوم'});
  add('pulse', {title:'حصة مشاهدة في حل المسائل اللفظية', plat:'X (تويتر)', kind:'منشور', date:dday(10, 21), link:'https://x.com/', body:'حصة مشاهدة نموذجية قدمتها إحدى معلمات الرياضيات.', pr:pr([[T[0], 'قدمت'], [T[1], 'أعدت']])});
  add('pulse', {title:'تكريم الفائزات في الأولمبياد', plat:'موقع المدرسة', kind:'خبر', date:dday(11, 22), link:'https://example.com/', body:'كرّمت المدرسة طالبات المجال الثاني الفائزات في أولمبياد المحافظة.', pr:pr([[T[1], 'أعدت']])});

  /* ١٣ المهام والتنبيهات */
  [[0, 'رفع خطة المادة المعدلة', dday(11, 20), 'منجزة'], [1, 'إعداد سؤال قصير للصف الثاني', dday(12, 3), 'قيد التنفيذ'], [2, 'تحليل نتائج الاختبار التشخيصي', dday(11, 30), 'جديدة'], [3, 'توثيق مبادرة العالِم الصغير', dday(12, 10), 'جديدة'], [5, 'حضور حصة مشاهدة وكتابة تأمل', dday(11, 28), 'منجزة']].forEach(function (x) { add('tasks', {title:x[1], tc:T[x[0]], due:x[2], pri:pick(LISTS.pri), desc:'يُرفق الشاهد عند الإنجاز'}, {t_st:x[3], t_at:x[3] === 'منجزة' ? now - 86400000 : null, t_note:x[3] === 'منجزة' ? 'تم ورفعتُ الشاهد' : ''}); });
  add('news', {title:'تحديث دليل التقويم للصفوف ١–٤', date:dday(10, 1), src:'المديرية', body:'تعديل أوزان أدوات التقويم في الفصل الأول.'});
  add('news', {title:'إطلاق مسابقة الأولمبياد العلمي', date:dday(11, 12), src:'الوزارة', body:'التسجيل حتى نهاية ديسمبر.'});
  add('suggest', {type:'مقترح', text:'تخصيص حصة نشاط أسبوعية للرياضيات الذهنية', tc:T[1], st:'قيد الدراسة', date:dday(11, 2)});
  add('suggest', {type:'تحدٍّ', text:'نقص الأدوات في مختبر العلوم للتجارب الجماعية', tc:T[3], st:'جديد', date:dday(11, 18), reply:'رُفع طلب للإدارة'});
  add('suggest', {type:'فكرة تطويرية', text:'بنك أسئلة مشترك للأسئلة القصيرة', tc:T[0], date:dday(12, 2)}, {st:'pending', vis:'teacher'});

  /* ١٤ و١٥ */
  add('myworks', {title:'إعداد خطة المجال السنوية', date:dday(9, 5), cat:'تخطيط', st:'منجز'});
  add('myworks', {title:'تنفيذ زيارات الفصل الأول', date:dday(11, 30), cat:'إشراف', st:'قيد التنفيذ'});
  [['دليل معلم الرياضيات - الصف الثالث', 'دليل معلم', 'الرياضيات', 'الثالث'], ['أوراق عمل الكسور', 'أوراق عمل', 'الرياضيات', 'الرابع'], ['نماذج اختبارات العلوم', 'اختبارات ونماذج', 'العلوم', 'الرابع'], ['لائحة تقويم تعلم الطلبة', 'تعاميم ولوائح', '', '']].forEach(function (x) { add('library', {title:x[0], cat:x[1], sb:x[2], g:x[3], link:'https://drive.google.com/'}); });
  add('forms', {title:'استمارة الزيارة الإشرافية', cat:'زيارات', use:'تُعبأ أثناء الزيارة'}); add('forms', {title:'نموذج الخطة العلاجية', cat:'نتائج', use:'لمنخفضي التحصيل'});
  add('evidence', {title:'تقرير نتائج التشخيصي - الرياضيات', ft:'رابط Drive', secs:['diag'], link:'https://drive.google.com/', date:dday(10, 4)});
  add('evidence', {title:'ورقة العمل العلاجية - جدول الضرب', ft:'رابط Drive', secs:['low'], link:'https://drive.google.com/', date:dday(12, 3), tc:T[0]}, {st:'pending', vis:'teacher'});

  /* الاستبانات */
  if (window.SVT) {
    var sv1 = nid() + 'a', mk = function (tpl) { return tpl.qs.map(function (q, i) { return {id:'q' + i, t:q[0], type:q[1], opts:q[2] ? q[2].slice() : [], req:i < 2}; }); };
    var k0 = Object.keys(SVT)[0];
    W.push(['srv', sv1, {title:SVT[k0].title, aud:'أولياء الأمور', anon:true, once:true, kind:'', qs:mk(SVT[k0]), st:'open', at:now, ut:now}]);
  }
  [B1].forEach(function (b) { T.slice(0, 4).forEach(function (t, j) { W.push(['ack', b + '_demo' + j, {rid:b, uid:'demo' + j, tid:t, name:names[j][0], at:now - j * 5e6}]); }); });
  if (window.MEV) MEV.forEach(function (x, j) { var k = [8, 7, 6, 5, 7, 8, 6, 4, 5, 7, 8, 3, 8, 6][j] || 4, ck = []; for (var q = 0; q < k; q++) ck.push(q);
    W.push(['rec', 'mev-2026-2027-' + x.n, {sec:'myeval', d:{it:x.n, ck:ck, lv:0, note:j < 3 ? 'نُفذ ووُثّق في ملف المجال.' : ''}, tid:'', tids:[], vis:'admin', st:'ok', by:S.uid, at:now, ut:now, y:CUR, s:'الأول'}]); });
  /* طلب انضمام تجريبي ينتظر الموافقة */
  W.push(['req', 'demo-req-1', {name:'هدى الراشدية', phone:'90000001', role:'t', st:'pending', at:now - 3600000, dv:'iPhone · Safari'}]);
  W.push(['cfg', 'main', {seeded:true, year:CUR, years:['2024-2025', '2025-2026', '2026-2027'], closed:[PREV], sem:'الأول', target:80}]);

  var batches = [], b = db.batch(), n = 0;
  W.forEach(function (w) { b.set(col(w[0]).doc(w[1]), w[2], w[0] === 'cfg' ? {merge:true} : undefined); if (++n >= 400) { batches.push(b); b = db.batch(); n = 0; } });
  batches.push(b);
  return batches.reduce(function (p, bb) { return p.then(function () { return bb.commit(); }); }, Promise.resolve()).then(function () {
    return Promise.all([['mona', T[0], 't', 'منى الكندية'], ['idara', '', 'm', 'إدارة المدرسة'], ['zaira', '', 'v', 'زائرة معتمدة']].map(function (u) {
      return createAccount(u[0], DEMO_PW[u[0]]).then(function (uid) { return col('users').doc(uid).set({u:u[0], name:u[3], role:u[2], tid:u[1], on:true, at:Date.now()}); }).catch(function (e) { console.warn('demo account', u[0], e && e.code); });
    }));
  }).then(function () { toast('جُهّزت البيانات التجريبية (' + W.length + ' عنصرًا)'); logA('تجهيز العرض التجريبي', 'settings', '', W.length + ''); }).catch(function (e) { toast('تعذّر تجهيز البيانات: ' + (e.code || e.message), 1); });
}
/* إضافة على العرض التجريبي للأقسام الجديدة: معرّفات ثابتة، ولا تمس ما سبق من سجلات */
function demoPlus() {
  if (!DEMO || !isAdm() || D.cfg.seed2 || !D.cfg.seeded || S.seed2) return; S.seed2 = 1;
  var CUR = '2026-2027', PREV = '2025-2026', b = db.batch(), now = Date.now(), n = 0, id = function (nm) { var t = teachers().filter(function (x) { return x.d.name === nm; })[0]; return t ? t.id : ''; };
  var mo = id('منى الكندية'), am = id('أمل الحارثية'), sa = id('سلمى الهنائية'), na = id('نوال البلوشية'), sh = id('شيخة العامرية'), ri2 = id('ريم السيابية'), all = [mo, am, sa, na, sh, ri2].filter(Boolean);
  if (all.length < 6) return;
  var pr = function (l, h) { var o = {}; l.forEach(function (t, i) { o[t] = i === 0 && h ? h : 'حضرت'; }); return o; };
  function put(k, d, o) { var s = sec(k), rid = 'dp-' + (++n), vis = o && o.vis || s.vis || 'admin', tid = d.tc || ''; if (D.rec[rid]) return rid; b.set(col('rec').doc(rid), Object.assign({sec:k, d:d, tid:tid, tids:tidsOf(k, d, tid), vis:vis, st:'ok', by:S.uid, at:now - n * 60000, ut:now - n * 60000, y:CUR, s:'الأول'}, o || {})); return rid; }
  /* خطة المجالات الخمسة */
  [['الإنجاز الدراسي', 'رفع متوسط التحصيل في الرياضيات والعلوم إلى ٨٠٪', 'اختبارات قصيرة، خطط علاجية وإثرائية، بنك أسئلة', 5, 30, 62],
   ['الإنجاز الدراسي', 'خفض نسبة منخفضي التحصيل إلى أقل من ٥٪', 'حصص دعم أسبوعية ومتابعة فردية', 3, 30, 48],
   ['التدريس والتقويم', 'توظيف استراتيجيات التعلم النشط في كل حصة', 'زيارات صفية، حصص مشاهدة، تبادل خبرات', 4, 15, 70],
   ['التدريس والتقويم', 'توحيد أدوات التقويم التكويني بين الصفوف', 'بطاقات خروج موحدة ونماذج أسئلة', 1, 20, 55],
   ['القيادة والإدارة والحوكمة', 'توثيق أعمال المجال في سجل رقمي واحد', 'محاضر رقمية، متابعة التوصيات، تقارير فصلية', 6, 10, 85],
   ['النمو الشخصي', 'عشرون ساعة إنماء مهني لكل معلمة', 'ورش داخلية ومجتمعات ممارسة ودورات عن بُعد', 5, 15, 58],
   ['مناخ المدرسة وبيئة التعلم', 'بيئة صفية جاذبة وأركان تعلم للرياضيات والعلوم', 'أركان تعلم، معرض علمي، مسابقات صفية', 4, 25, 40]
  ].forEach(function (x) { put('fieldplan', {dom:x[0], goal:x[1], ptype:'خطة سنوية', sb:'المجال كاملًا', acts:x[2], resp:'المعلم الأول ومعلمات المجال', from:dday(9, 1), to:dday(x[3], x[4]), real:x[5], st:'قيد التنفيذ'}); });
  /* إكمال خطط المواد: سبع خطط من ثمانٍ ليظهر شكل الخانة الناقصة */
  [['الرابع', 'الرياضيات', mo]].forEach(function (x) { put('subjplan', {g:x[0], sb:x[1], title:'خطة ' + x[1] + ' للصف ' + x[0], tc:x[2], sem:'الأول', units:'٤ وحدات', lessons:32, weeks:16}, {vis:'all'}); });
  /* المتابعة بالمعايير */
  [['noor', [[mo, 8], [am, 7], [sa, 7], [sh, 5], [ri2, 5]]]].forEach(function (k) { k[1].forEach(function (x, i) { var A = CRIT[k[0]], skip = i, on = A.filter(function (c, j) { return j !== skip || x[1] === 8; }).slice(0, x[1]), low = x[1] < 5; var d = {tc:x[0], date:dday(12, 2 + i), ck:{all:A, on:on}, notes:low ? 'تحتاج إلى متابعة قريبة وتنويع الأعمال' : 'ملتزمة ومنتظمة، والتغذية الراجعة واضحة'}; if (low) { d.rec = 'مراعاة الفروق الفردية بأنشطة علاجية وإثرائية'; d.rpri = 'مرتفعة'; d.rdue = td(9); d.rst = 'قيد التنفيذ'; } put(k[0], d); }); });
  /* حلقات النقاش */
  put('circle', {title:'توجيهات المدرسة حول تنظيم اختبارات منتصف العام', kind:LISTS.circ[0], date:td(-6), aud:LISTS.caud[0], pr:pr(all), points:'مواعيد الاختبارات القصيرة، وآلية رصد الدرجات، وتنظيم المراقبة.', out:'جدول موحد للاختبارات لدى جميع المعلمات', src:'إدارة المدرسة', rec:'رفع جدول الاختبارات القصيرة قبل نهاية الأسبوع', rpri:'مرتفعة', rdue:td(4), rst:'جديدة'});
  put('circle', {title:'مستجدات دليل التقويم في الرياضيات والعلوم', kind:LISTS.circ[1], date:dday(12, 9), aud:LISTS.caud[0], pr:pr([mo, am, sa, na, ri2]), points:'قراءة في التعديلات وأثرها على بناء الاختبارات القصيرة.', out:'نموذج اختبار قصير مشترك لكل صف'});
  put('circle', {title:'متابعة المعلمة الجديدة ومرافقتها مهنيًا', kind:LISTS.circ[2], date:dday(11, 24), aud:LISTS.caud[5], pr:pr([ri2, mo]), points:'مراجعة خطة المرافقة وحصص المشاهدة.', out:'حصتان للمشاهدة خلال أسبوعين', next:td(10)});
  /* مجتمعات الممارسة والتخصص */
  [[2, 0, 'محضر لقاء: الاستقصاء في وحدة الكائنات الحية', [sa], 'سجل تجربة موحد للصف الثالث'], [2, 2, 'تطبيق نشاط «أين تعيش؟» في الصف الثالث', [sa], ''], [3, 0, 'محضر لقاء: المسائل اللفظية في الصف الثالث', [mo, sh], 'تطبيق استراتيجية «اقرأ وارسم واكتب» أربعة أسابيع'], [3, 1, 'ارتفاع إتقان المسائل اللفظية إلى ٧٦٪', [mo, sh], ''], [4, 0, 'محضر لقاء: جدول الضرب والقسمة', [mo, ri2], 'تحدٍّ يومي من خمس دقائق'], [5, 2, 'مختبر مفتوح لطلبة الصف الرابع', [sa, ri2], ''], [0, 0, 'محضر لقاء: مفهوم العدد في الصف الأول', [am, na], 'محسوسات موحدة لكل صف'], [1, 0, 'محضر لقاء: الجمع مع إعادة التجميع', [am, na, sh], 'بطاقات متدرجة لثلاثة مستويات'], [6, 0, 'محضر مجتمع التخصص: تحليل نتائج منتصف العام', all, 'خطة علاجية موحدة وتوزيع المهارات على الصفوف'], [6, 4, 'ملف نماذج أوراق العمل المشتركة', all, ''], [6, 1, 'بنك أسئلة مشترك يضم ١٢٠ سؤالًا', all, '']].forEach(function (x, i) {
    var d = {com:LISTS.com[x[0]], cx:LISTS.comtype[x[1]], topic:x[2], date:dday(i % 2 ? 11 : 12, 3 + i), pr:pr(x[3])}; if (x[4]) d.out = x[4]; if (x[0] === 6 && x[1] === 0) { d.rec = 'تنفيذ الخطة العلاجية لكل صف خلال أسبوعين'; d.rpri = 'مرتفعة'; d.rdue = td(7); d.rst = 'قيد التنفيذ'; } if (i === 2) { d.rec = 'قياس أثر الاستراتيجية بعد أربعة أسابيع'; d.rst = 'منفذة'; d.rdue = dday(12, 20); } put('plc', d); });
  /* إنجازات المعلم الأول */
  [['cert', 'شهادة شكر وتقدير', 'شهادة شكر على قيادة المجال الثاني', dday(10, 5), 'مدرسة واحة العلم', 'المدرسة'], ['cert', 'شهادة مهنية أو تخصصية', 'شهادة في تصميم التعلم الرقمي', dday(11, 12), 'جهة تدريب مهني', 'عن بُعد'], ['in', 'تنظيم فعالية أو ملتقى', 'ملتقى أفضل الممارسات الصفية', dday(12, 1), 'مدرسة واحة العلم', 'المدرسة'], ['out', 'على مستوى المديرية التعليمية', 'مشاركة في لقاء المعلمين الأوائل', dday(11, 18), 'المديرية التعليمية', 'المديرية التعليمية'], ['remote', 'دورة تدريبية', 'دورة تحليل نتائج الطلبة عن بُعد', dday(10, 22), 'منصة تدريب إلكترونية', 'عن بُعد'], ['prod', 'مورد تعليمي رقمي', 'حقيبة رقمية لدروس الكسور', dday(12, 7), 'مدرسة واحة العلم', 'المدرسة'], ['research', 'ورقة عمل', 'ورقة عمل: التقويم من أجل التعلم في الصفوف الأولى', dday(11, 27), 'ملتقى تربوي', 'المديرية التعليمية'], ['init', 'مبادرة أعددتها', 'مبادرة «دقيقة تفكير»', dday(10, 14), 'مدرسة واحة العلم', 'المدرسة']].forEach(function (x) { put('myach', {file:x[0], type:x[1], title:x[2], date:x[3], org:x[4], level:x[5], desc:''}); });
  [['cert', 'شهادة تميز أو جائزة', 'تكريم المعلم الأول المتميز', '2026-04-20', 'المديرية التعليمية'], ['out', 'مؤتمر أو ملتقى أو ورشة', 'ملتقى الرياضيات والعلوم', '2026-02-11', 'المديرية التعليمية']].forEach(function (x) { put('myach', {file:x[0], type:x[1], title:x[2], date:x[3], org:x[4], desc:''}, {y:PREV, s:'الثاني'}); });
  put('pd', {title:'تحليل نتائج الطلبة وبناء الخطة العلاجية', type:'ورشة', date:dday(12, 15), place:'مركز مصادر التعلم', hours:2, pr:pr(all), me:'قدمتُ', by:'المعلم الأول', sat:94});
  put('visits', {vt:'زيارة إشرافية', tc:ri2, date:td(5), sb:'العلوم', g:'الرابع'});
  b.set(col('cfg').doc('main'), {seed2:true}, {merge:true});
  b.commit().catch(function (e) { S.seed2 = 0; console.warn('demoPlus', e.code || e.message); });
}
/* متابعات بشكل استمارة المعلم الأول. الأسماء افتراضية */
function demoForm() {
  if (!DEMO || !isAdm() || D.cfg.seed3 || !D.cfg.seed2 || S.seed3) return; var id = function (nm) { var t = teachers().filter(function (x) { return x.d.name === nm; })[0]; return t && t.id; }; S.seed3 = 1;
  var b = db.batch(), A = CRIT.swork, P = LISTS.per4, F = LISTS.sfiles, now = Date.now();
  [['منى الكندية', 11, 25, 'الثالث', '١', 'الرياضيات', [0], [0, 1, 2], [0, 1, 2], 'طالب (أ)\nطالبة (ب)\nطالب (ج)', 'تنويع الأسئلة القصيرة', 'نفّذ'], ['منى الكندية', 12, 21, 'الثالث', '٢', 'الرياضيات', [1], [0, 2, 5], [0, 1, 2, 3], 'طالبة (د)\nطالب (هـ)', '', 'نفّذ'], ['أمل الحارثية', 12, 20, 'الأول', '١', 'الرياضيات', [1], [1, 2, 4], [0, 1, 3], 'طالب (و)\nطالبة (ز)', 'استكمال رصد الدرجات في السجل المصاحب', 'نفّذ'], ['سلمى الهنائية', 12, 22, 'الثالث', '١', 'العلوم', [1], [0, 3, 5], [0, 1, 2, 3], 'طالبة (ح)\nطالب (ط)', '', 'نفّذ'], ['ريم السيابية', 12, 23, 'الرابع', '٢', 'العلوم', [1], [1, 5], [1], 'طالب (ي)\nطالبة (ك)', 'تنظيم ملفات الطلبة حسب قائمة الأسماء\nاستكمال رصد الدرجات', 'لم ينفّذ']].forEach(function (x, i) {
    var t = id(x[0]); if (!t) return; var ix = function (L) { return function (n) { return L[n]; }; }, d = {tc:t, date:dday(x[1], x[2]), g:x[3], cl:x[4], sb:x[5], per:x[6].map(ix(P)), files:x[7].map(ix(F)), ck:{all:A, on:x[8].map(ix(A))}, studs:x[9], exec:x[11]}; if (x[10]) d.dev = x[10];
    b.set(col('rec').doc('df-' + (i + 1)), {sec:'swork', d:d, tid:t, tids:tidsOf('swork', d, t), vis:'teacher', st:'ok', by:S.uid, at:now, ut:now, y:'2026-2027', s:'الأول'});
  });
  var cr = Object.assign({}, D.cfg.crit || {}); if (cr.swork) cr.swork = {l:A};
  b.set(col('cfg').doc('main'), {seed3:true, crit:cr}, {merge:true}); b.commit().catch(function (e) { S.seed3 = 0; console.warn('demoForm', e.code || e.message); });
}
setInterval(function () { if (DEMO && S.ready && !S.fromCache && isAdm()) { demoPlus(); demoForm(); } }, 3000);
