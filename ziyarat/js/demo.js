/* العرض التجريبي ?demo=1 : أسماء متخيَّلة في الذاكرة فقط، لا يُكتب شيء على الخادم */
var Demo = (function(){
  var code = '123456';
  function day(n){ var d=new Date(); d.setDate(d.getDate()+n); while (d.getDay()===5||d.getDay()===6) d.setDate(d.getDate()+(n<0?-1:1)); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
  var y = (function(){ var d=new Date(), v=d.getFullYear(); return d.getMonth()>=6 ? v+' / '+(v+1) : (v-1)+' / '+v; })();
  var cfg = {school:'مدرسة سَنا الغد (تجريبية)', stages:'للصفوف (1–4)', gov:'محافظة شمال الباطنة', year:y, forms:[]};
  var door = [
    {sid:'d1', name:'أ. سلمى الراشدية', title:'مديرة المدرسة', adm:false, lead:true},
    {sid:'d2', name:'أ. هدى المعمرية', title:'مساعدة المديرة', adm:false, lead:true},
    {sid:'d3', name:'أ. نورة الكندية', title:'معلمة أولى، مجال أول'},
    {sid:'d4', name:'أ. أمل السعدية', title:'معلمة أولى، مجال ثاني'},
    {sid:'d5', name:'أ. رحمة الهنائية', title:'معلمة أولى، لغة إنجليزية'}
  ].map(function(x,i){ return Object.assign({ord:i, photo:'', uid:'u'+x.sid}, x); });
  var T = {
    d3:[['أ. مريم الشقصية','لغة عربية','1/1، 1/2'],['أ. زهرة العبرية','لغة عربية','2/1، 2/3'],['أ. خلود الحارثية','تربية إسلامية','3/1'],['أ. أسماء الغافرية','لغة عربية','4/2']]
    , d5:[['أ. بشرى اللواتية','لغة إنجليزية','1/3، 2/1'],['أ. ريم المقبالية','لغة إنجليزية','3/2'],['أ. وفاء البلوشية','لغة إنجليزية','4/1']]
  };
  var list = ['مريم الشقصية','زهرة العبرية','خلود الحارثية','أسماء الغافرية','بشرى اللواتية','ريم المقبالية','وفاء البلوشية','ثريا الجابرية','منال الفارسية','جواهر الريامية','ابتسام السيابية','إيمان الكلبانية','آمنة الهاشمية','بدرية الرواحية','حليمة المعولية','رقية البوسعيدية','سارة الزدجالية','شيخة العامرية','عزة النبهانية','فاطمة الجهورية','ليلى الخروصية','ميمونة التوبية','نوال الحبسية','هاجر الشكيلية'].map(function(n){ return {n:'أ. '+n}; });
  var box = function(sid){
    var R = {}, team = T[sid] || (sid==='d1'||sid==='d2' ? [['أ. نورة الكندية','مجال أول','معلمة أولى'],['أ. أمل السعدية','مجال ثاني','معلمة أولى'],['أ. رحمة الهنائية','لغة إنجليزية','معلمة أولى']] : [['أ. ثريا الجابرية','رياضيات','2/2'],['أ. منال الفارسية','علوم','3/3'],['أ. جواهر الريامية','رياضيات','4/1']]);
    var lead = sid==='d1'||sid==='d2', n = 0;
    function add(k, d){ var id = sid+k+(++n); R[id] = {id:id, k:k, y:y, d:d, ut:Date.now()-(100-n)*3600e3}; return id; }
    team.forEach(function(t){ add('mem', {n:t[0], s:t[1], c:t[2]}); });
    var lessons = sid==='d4' ? ['الجمع ضمن 100','حالات المادة','الأشكال الهندسية'] : ['التاء المربوطة والهاء','نص: وطني عُمان','الجملة الاسمية','قصة: الراعي والذئب'];
    team.forEach(function(t,i){
      var r = {}, form = t[1]==='لغة إنجليزية' ? (lead ? 'f2' : 'f3') : 'f1', N = form==='f2' ? 15 : 13, les = form==='f3' ? ['My School Bag','At the Market','Animals Around Us'][i%3] : lessons[i%lessons.length]; for (var q=1;q<=N;q++) r[q] = ((q*7+i*3+sid.charCodeAt(1))%9<4)?1:((q*5+i)%7<5?2:3);
      var full = i < team.length-1;
      if (!full) { r = {1:2,2:2,3:3,4:1}; }
      var v = add('visit', {form:form, st:full?'done':'draft', h:{teacher:t[0], date:day(-24+i*8), no:'1', clsec:/\d/.test(t[2])?t[2].split('،')[0]:'3/1', cls:/\d/.test(t[2])?t[2].split('/')[0]:'3', sec:(t[2].split('،')[0].split('/')[1]||'1'), stage:'الحلقة الأولى', subj:t[1], per:String(i+2), lesson:les}, r:r,
        n: full ? {strong:'تمهيد جاذب ربط الدرس بواقع الطلبة، وتنويع واضح بين العمل الفردي والثنائي.\nالدليل: مشاركة معظم الطلبة في نشاط البطاقات وصحة إجاباتهم الشفوية.', dev:'منح الطلبة وقتًا أطول للتفكير قبل تلقي الإجابات.\nالدليل: الإجابات اقتصرت على عدد محدود في الأسئلة العليا.', notes:'سجل المتابعة مكتمل ومحدّث.', support:'مشاركة نموذج لاستراتيجية «فكّر، زاوج، شارك» وحضور حصة لزميلة.', recs:'تطبيق الاستراتيجية في حصتين قبل الزيارة القادمة.'} : {}, sg:{}, name:''});
      if (full && i===0) add('delib', {st:'done', visit:v, teacher:t[0], date:day(-23), time:'10:20', place:'مكتب المعلمة الأولى', dur:'25', n:{strong:'التمهيد، وضبط زمن الأنشطة، وعلاقتها الطيبة بالطلبة.', self:'ترى أن زمن التقويم الختامي كان قصيرًا.', points:'أسئلة التفكير العليا وزمن الانتظار.', dev:'زيادة زمن الانتظار إلى خمس ثوانٍ على الأقل.', support:'زيارة تبادلية وحقيبة أسئلة جاهزة.'}, acts:[{t:'زيارة تبادلية مع زميلة', by:day(4), ok:true},{t:'إعداد بطاقات أسئلة عليا للوحدة القادمة', by:day(9), ok:false}], follow:day(12), sg:{}});
      add('plan', {teacher:t[0], subj:t[1], form:form, date:day(-24+i*8), no:'1', style:'زيارة صفية', goal:'متابعة فاعلية استراتيجيات التدريس', visit:v});
      add('plan', {teacher:t[0], subj:t[1], form:form, date:day(3+i*7), no:'2', style:i===1?'زيارة تبادلية':'زيارة صفية', goal:'متابعة أثر الدعم المقدم', visit:''});
    });
    return R;
  };
  /* يبقى ما يُجرَّب على الجهاز نفسه حتى إعادة الضبط */
  var K = 'zyr_demo_', mem = {};
  function load(sid){ if (mem[sid]) return mem[sid]; try { mem[sid] = JSON.parse(localStorage.getItem(K+sid)); } catch(e){} return mem[sid] = mem[sid] || box(sid); }
  function save(sid, r){ try { localStorage.setItem(K+sid, JSON.stringify(r)); } catch(e){} }
  function reset(){ mem = {}; door.forEach(function(d){ localStorage.removeItem(K+d.sid); }); }
  return {code:code, load:load, save:save, reset:reset, cfg:cfg, door:door, list:list, box:box, user:function(sid){ var d=door.filter(function(x){return x.sid===sid})[0]; return {uid:d.uid, sid:sid, adm:!!d.adm}; }};
})();
