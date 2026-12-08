/* «دروب المستقبل» · أدوات الطالب داخل المنصة (2026-12-08)
   - مقياس السمات الريادية (٨–١٢): المواقف الثمانية والثلاثون ومفتاح التصحيح والرتب المئينية كما في
     «دليل تطبيق مقياس السمات الريادية لطلبة الصفوف (٨–١٢)» (وزارة التعليم).
   - مقياس الميول المهنية: مقياس استرشادي مبني على أنماط هولاند الستة، يربط النتيجة بالبرامج في أداة «اختر موادك».
   - لعبة «متاهة دروب المستقبل»: طالبات يجمعن موادهن الدراسية في المتاهة ويصلن إلى أحد أربعة دروب.
   كل شيء يُحسب على جهاز الطالب، ولا تُرسل الإجابات إلى أي مكان. */
(function(){
'use strict';
var X=window.ASILA_X={};
function A(){return window.ASILA_API;}
function esc(s){return A().esc(s);}
function ic(n){return A().ic(n);}
function lg(k,d){try{var v=localStorage.getItem('asila:'+k);return v==null?d:JSON.parse(v);}catch(e){return d;}}
function ls(k,v){try{localStorage.setItem('asila:'+k,JSON.stringify(v));}catch(e){}}
function bar(p,c){return '<div class="sx-bar"><i style="width:'+Math.max(2,Math.min(100,p))+'%;background:'+(c||'var(--d1)')+'"></i></div>';}

/* ===================================================================== مقياس السمات الريادية */
var RQ=[
['إذا لاحظت عدم رغبة زملائي في الصف المشاركة في الأنشطة المدرسية، وطُلب مني أن أعالج الأمر، فإني:','أنتظر شخصًا آخر يحل المشكلة.','أخبر أخصائي الأنشطة المدرسية بالأمر.','أختار أفضل الأساليب لإقناع الطلبة بالمشاركة.'],
['إذا دار حوار بين طلبة صفي وأخصائي التوجيه المهني حول أهمية إعداد جدول زمني للمذاكرة، فإني:','أؤجل الأمر لحين موعد الاختبارات.','أفكر في إعداد جدول زمني للمذاكرة.','أعدّ فورًا جدولًا زمنيًا للمذاكرة.'],
['إذا كُلّفت بكتابة تقرير عن ظاهرة معينة في إحدى المواد الدراسية، على أن يتم تسليمه خلال يومين، فإني:','أسلّم التقرير فور الانتهاء منه.','أحرص على تسليمه في الوقت المحدد.','أحرص على أن أكون أول من يسلّم التقرير.'],
['إذا حصل صفي على تقدير ضعيف في مسابقة «أنظف صف في المدرسة»، فإني:','أرى أن الأمر من اختصاص مجلس الصف.','أنتظر من زملائي ليخبروني بمهمتي في نظافة الصف.','أعدّ خطة واضحة مع زملائي للحصول على مركز متقدم في المرة القادمة.'],
['عندما يتم إجراء الانتخابات في بداية العام الدراسي لتشكيل مجلس الصف، فإني:','أترك إدارة الصف لغيري.','أترشح لأكون أحد أعضاء مجلس الصف.','أترشح لأكون رئيسًا للصف.'],
['إذا لاحظت حاجة زملائي في الصف إلى أدوات مكتبية؛ لعدم وجود مكتبة قريبة في المنطقة التي نسكن فيها، فإني في هذا الموقف:','أطرح المشكلة على معلم الصف.','أقترح على إدارة المدرسة توفير الأدوات المكتبية.','أؤسس مشروعي الخاص لتوفير الأدوات المكتبية.'],
['لو كنت بحالة صحية غير جيدة خلال فترة الاستعداد للاختبارات النهائية، فإني من أجل الحصول على نتائج جيدة:','أذاكر فقط إذا أحسست بتحسن.','أجتهد قدر استطاعتي.','أبذل قصارى جهدي في المذاكرة.'],
['إذا كنت أمتلك موهبة شعرية، وتم ترشيحي لتقديم قصيدة ضمن احتفالات المدرسة في يوم المعلم، فإني:','أعتذر عن التقديم.','أوافق وأقدم ما أستطيع القيام به.','أوافق وأقدم قصيدة جديدة.'],
['لو طُلب مني المشاركة في عملية البيع في الجمعية التعاونية في المدرسة؛ نظرًا لتغيب أحد زملائي في ذلك اليوم، فإني:','أعتذر عن القيام بمهمة البيع.','أعمل ما أستطيع فعله.','أنجز المهمة على أكمل وجه.'],
['لو أخبرنا معلم إحدى المواد الدراسية بأنه سيطبق يوم الغد اختبارًا قصيرًا في المادة، فإني:','أكتفي بمدى فهمي لشرح المعلم.','أستعد للاختبار بمذاكرة جميع الموضوعات المحددة.','أطلب من المعلم تأجيل الاختبار.'],
['إذا حصلت على تقدير أقل مما توقعت في نتيجة إحدى المواد الدراسية، فإني:','أستفسر عن أسباب حصولي على هذا التقدير.','أعدّ خطة مدروسة للارتقاء بمستواي في هذه المادة.','أتقبل النتيجة التي حصلت عليها.'],
['عندما يكون لديّ مجموعة من الأعمال المدرسية المطلوب إنجازها خلال فترة زمنية قصيرة، فإني في هذه الحالة:','أنجز ما أستطيع القيام به.','أنجز جميع الأعمال المطلوبة.','أطلب وقتًا إضافيًا لإنجاز الأعمال.'],
['إذا شاركت مع فريقي في مسابقة رياضية بالمدرسة، وكانت الفرق المنافسة قوية، فإني:','أحاول مع فريقي تحقيق أداء جيد.','أسعى مع فريقي جاهدًا من أجل الفوز.','أشارك مع فريقي لاكتساب الخبرة.'],
['إذا شاركت في مسابقة ثقافية ضمن فعاليات اليوم المفتوح الذي تنظمه المدرسة، فإني من أجل الحصول على مركز متقدم في المسابقة:','أكتفي بما لديّ من معلومات.','أستعد جيدًا للمسابقة.','أعتمد على الحظ للفوز بالمسابقة.'],
['لو طُلب مني إعداد عرض لتسويق وترويج منتج معين، فإني:','أقدم عرضًا قمت بتنفيذه سابقًا.','أقدم عرضًا بأفكار جديدة.','أعتذر عن تقديم العرض.'],
['إذا شاركت في معرض للشركات الطلابية، ولم أحقق الربح المتوقع، فإني في المعرض القادم:','أشارك وأخفض الأسعار.','أشارك وأغير طريقة تسويق المنتج.','أعتذر عن المشاركة.'],
['إذا دار حوار بين المعلم وطلبة الصف حول قضية معينة، ومعظم الأفكار التي طُرحت لحل القضية كانت مخالفة لرأيي، فإني في هذا الموقف:','أتحمس لفكرتي، وأحاول إقناع الآخرين بها.','أعدّل فكرتي بناءً على رأي الأغلبية.','أتنازل عن فكرتي إرضاءً للآخرين.'],
['لو اخترت أحد الأنشطة المدرسية التي أرغب في الالتحاق بها، وعارضني أهلي في ذلك، فإني:','أتحمل مسؤولية قراري وأستمر على اختياري.','أناقش أهلي في اختياري.','أغيّر رغبتي وفقًا لما يراه أهلي.'],
['لو كنت رئيسًا لجماعة مركز مصادر التعلم، ولاحظت عدم ارتياد الكثير من الطلبة للمركز، فإني:','أقترح حلولًا للمشكلة.','أنتظر مقترحات حل المشكلة من أعضاء الجماعة.','أترك الأمر لأخصائي مصادر التعلم.'],
['لو رُشّحت لدراسة اللغة الإنجليزية خلال الإجازة الصيفية خارج السلطنة، فإني:','أتشجع وأوافق على السفر.','أتشجع للسفر بشرط مرافقة أحد أقاربي.','لا أتقبل فكرة الدراسة بعيدًا عن أهلي.'],
['عندما أرافق والديّ إلى مركز تجاري، فإني في اختيار أغراضي الشخصية:','أعتمد على نفسي.','أطلب من والديّ مشاركتي.','أعتمد على والديّ.'],
['إذا حضرت ندوة عن المشاريع الرائدة في السلطنة تطرح أفكارًا جديدة لمشاريع تخدم المجتمع، وكانت لديّ الرغبة في اختيار إحدى الأفكار لتأسيس مشروعي الخاص، فإني:','أختار الفكرة التي أراها مناسبة.','أختار الفكرة التي يراها الآخرون مناسبة.','أؤجل الاختيار لحين حضوري ندوة أخرى.'],
['لو رشحني أخصائي التوجيه المهني لأكون قائدًا للمجموعة في رحلة مدرسية إلى جامعة السلطان قابوس للتعرف على التخصصات الجامعية لأول مرة، فإني:','أرشح قائدًا آخر للمجموعة.','أوافق بمساعدة أحد زملائي.','أوافق أن أكون قائدًا للمجموعة.'],
['لو حصلت على المركز الأول في إحدى المسابقات على مستوى السلطنة، ومُنحت جائزة مالية قدرها (١٠٠٠) ريال عماني، فإني:','أنفق المبلغ لشراء مواد استهلاكية.','أحتفظ بالمبلغ لحين حاجتي إليه.','أستثمر المبلغ في إنشاء مشروعي الخاص.'],
['إذا اقترح عليّ أحد زملائي في المدرسة الانضمام معه لتأسيس شركة طلابية، فإني:','أرفض المشاركة معه.','أتردد في المشاركة.','أوافق فورًا.'],
['إذا تغيّب أحد الطلبة المشاركين في تقديم كلمة في احتفال المدرسة بالعيد الوطني المجيد، وطُلب مني أن أحلّ بدلًا عنه، فإني:','أرشح طالبًا آخر بدلًا عني.','ألقي الكلمة بمشاركة أحد الزملاء.','أوافق وألقي الكلمة.'],
['بينما كنت أتنزه مع أصدقائي على شاطئ البحر، شاهدت إحدى الأسر وقد همّت بالذهاب تاركةً بقايا الطعام والمخلفات على الأرض، فإني أتصرف تجاه هذا الموقف بأن:','أتعاون مع أصدقائي في تنظيف المكان.','أنصح الأسرة وأتعاون معها في جمع المخلفات.','أترك التنظيف لعامل النظافة.'],
['عند بدء الإجازة الصيفية سمعت عن بعض البرامج الصيفية الهادفة التي ستنفذ في الولاية، فإني:','أبحث مع والديّ عن هذه البرامج.','أبحث بنفسي عن البرامج التي أحبها.','أختار برنامجًا اختاره أصدقائي.'],
['عندما تقام وليمة في منزل أحد أقاربي، وأثناء تقديم الضيافة للمدعوين، فإني:','أتشجع للمساعدة بمشاركة أحد أقاربي.','أسارع بنفسي لتقديم المساعدة في الضيافة.','أقدم المساعدة عندما يُطلب مني.'],
['إذا طُلب مني تصميم إعلان لمنتج جديد لإحدى الشركات؛ لعرضه في الوسائل الإعلامية لمدة دقيقة واحدة، فإني:','أطوّر إعلانًا رأيته.','أصمّم الإعلان بطريقة إبداعية.','أقلّد إعلانًا أعجبني.'],
['إذا نظمت المدرسة يومًا رياضيًا مفتوحًا، وأثناء استعدادي للمشاركة في هذه الفعالية تعرضت للإصابة بنزلة برد، فإني في هذه الحالة:','أكثّف التمارين الرياضية استعدادًا للمشاركة.','أشارك إذا شعرت بتحسن.','أتراجع على أمل أن أشارك في مسابقة أخرى.'],
['إذا كُلّفت بعمل معين يتطلب مني ساعات طويلة لإنجازه، فإني:','أسارع بإنجاز العمل المطلوب مني.','أتحمس للعمل بمساعدة شخص آخر.','أطلب القيام بعمل آخر.'],
['لو كان لديّ مشروعي الخاص، وأردت زيادة الربح السنوي له، فإني:','أزيد من ساعات عملي بالمشروع.','أستعين بشخص آخر ليساعدني.','أكتفي بالوقت الذي خصصته للمشروع.'],
['لو عُرض عليّ المشاركة في معسكر بإحدى المناطق الجبلية في السلطنة، فإني:','أتحمس للمشاركة في أنشطة المعسكر.','أشارك في المعسكر وأتجنب بعض الأنشطة.','أنتظر المشاركة في معسكر آخر.'],
['لو رغبت في أن أكون شخصًا محبوبًا ولديّ صداقات كثيرة مع طلبة صفي، فإني:','أتعامل معهم بأسلوب حسن.','أشترك معهم في الأنشطة المدرسية.','أعتمد على المكانة الاجتماعية لأسرتي.'],
['تُعد مهارة استخدام التقنيات الحديثة في الحاسوب من المهارات المطلوبة في سوق العمل، ومن أجل تنمية هذه المهارة لديّ فإني ألجأ إلى:','التعلم الذاتي في برامج الحاسوب.','الاستفادة من حصص الحاسوب في المدرسة.','تأجيل الأمر لحين اختيار التخصص الدراسي.'],
['إذا شاركت أحد أصدقائي في إنشاء شركة طلابية داخل المدرسة بإشراف أخصائي التوجيه المهني، وحققنا نجاحًا على مستوى المحافظة، فإن خطتي المستقبلية أن:','أؤسس بمفردي مشروعًا تجاريًا خارج المدرسة.','أؤسس مع صديقي مشروعًا تجاريًا خارج المدرسة.','أستمر مع صديقي في الشركة الطلابية داخل المدرسة.'],
['إذا كنت أمتلك مهارة في إنتاج بعض الأعمال اليدوية، وأُتيحت لي فرصة المشاركة في ورشة تدريبية في هذا المجال، فإني أشارك بهدف أن:','أنظم معرضًا خاصًا بي.','أطور مهاراتي الحالية.','أتعرف على أشخاص جدد.']];
/* مفتاح التصحيح (الجدول ٢ في الدليل): المجموعتان أ وب: أ=١ ب=٢ ج=٣، والمجموعتان ج ود: أ=٢ ب=٣ ج=١، والمجموعات هـ وو وز: أ=٣ ب=٢ ج=١ */
function rGroup(i){var n=i+1;if(n<=9||(n>=23&&n<=26))return 'm';if(n<=16||(n>=27&&n<=30))return 'c';return 'r';}
var RKEY={m:[1,2,3],c:[2,3,1],r:[3,2,1]};
var RTR=[['m','الدافعية','المخاطرة والدافع للإنجاز','#D9822B'],['c','الكفاءة','المبادرة والثقة بالنفس','#2E86AB'],['r','المسؤولية','الرؤية والاعتماد على النفس','#2E9E6B']];
var RLV={m:['لديك قدرة محدودة في إنجاز الأعمال وتتردد كثيرًا عند القيام بها.','لديك القدرة على إنجاز الأعمال مع التردد أحيانًا في القيام ببعضها.','لديك القدرة على إنجاز الأعمال دون تردد وتمتلك روح المخاطرة عند أدائها.'],
  c:['تحتاج إلى رفع ثقتك بنفسك بأن لديك القدرات والمهارات التي تؤهلك لأداء الأعمال.','لديك من الثقة ما يكفيك لأداء الأعمال، ولكن يلزمك السرعة والدقة عند القيام بها.','لديك ثقة عالية بامتلاكك لقدرات ومهارات تؤهلك لأداء الأعمال بسرعة ودقة.'],
  r:['تعتمد على الآخرين في اتخاذ قراراتك، وتشعر بالملل عند قيامك بالأعمال، وتحتاج إلى وضع أهداف واضحة.','تعتمد أحيانًا على نفسك في اتخاذ القرارات، وتنجز الأعمال قدر استطاعتك وفق أهدافك التي تسعى لتحقيقها.','تعتمد كثيرًا على نفسك في اتخاذ القرارات، وتنجز الأعمال بأقصى قدرة ممكنة وفق خطة مستقبلية واضحة.'],
  g:['السمات الريادية لم تظهر لديك بوضوح بعد، وقد يكون مجال ريادة الأعمال ليس من اهتماماتك الشخصية حاليًا.','تمتلك بعض السمات الريادية، ويلزمك تطويرها بالتعلم والتدريب والممارسة في الأنشطة الريادية.','تمتلك السمات الريادية التي تؤهلك لتكون رائد أعمال.']};
var LVN=['منخفض','متوسط','مرتفع'],LVC=['#C2413A','#D38A1F','#2E9E6B'];
function lvl(p){return p>=66?2:p>=33?1:0;}
function pct(tab,raw){if(!tab)return null;var ks=Object.keys(tab).map(Number).sort(function(a,b){return a-b;});if(!ks.length)return null;
  if(raw<=ks[0])return tab[ks[0]];if(raw>=ks[ks.length-1])return tab[ks[ks.length-1]];var best=ks[0];ks.forEach(function(k){if(k<=raw)best=k;});return tab[best];}
var R=lg('riy',{st:'intro',a:[],i:0,gr:'10',sx:'f'});
function rSave(){ls('riy',R);}
function rScore(){var s={m:0,c:0,r:0};R.a.forEach(function(v,i){if(v>=0&&v<3)s[rGroup(i)]+=RKEY[rGroup(i)][v];});s.g=s.m+s.c+s.r;return s;}
function rHTML(){var h='<div class="sx" data-x="riy">';
  if(R.st==='intro'){
    h+='<div class="sx-card rv in"><div class="sx-hero" style="--c:#D9822B">'+ic('spark')+'<div><h3>مقياس السمات الريادية</h3><p>للصفوف من الثامن إلى الثاني عشر · ٣٨ موقفًا · نحو ٢٠ دقيقة</p></div></div>'+
      '<p class="sx-p">أمامك مواقف من حياتك في المدرسة وخارجها، ولكل موقف ثلاثة بدائل. اختر البديل الذي يعبّر عنك فعلًا، لا ما تظن أنه الصحيح؛ فلا توجد إجابة صحيحة وأخرى خاطئة. تظهر لك في النهاية درجتك في السمات الثلاث: الدافعية والكفاءة والمسؤولية، ورتبتك المئينية مقارنةً بطلبة صفك.</p>'+
      '<div class="sx-row"><span class="sx-l">الصف</span><div class="chips">'+['8','9','10','11','12'].map(function(g){return '<button class="chip'+(R.gr===g?' on':'')+'" data-xa="rgr" data-v="'+g+'">'+({'8':'الثامن','9':'التاسع','10':'العاشر','11':'الحادي عشر','12':'الثاني عشر'})[g]+'</button>';}).join('')+'</div></div>'+
      '<div class="sx-row"><span class="sx-l">النوع</span><div class="chips"><button class="chip'+(R.sx==='f'?' on':'')+'" data-xa="rsx" data-v="f">طالبة</button><button class="chip'+(R.sx==='m'?' on':'')+'" data-xa="rsx" data-v="m">طالب</button></div></div>'+
      '<div class="sx-act"><button class="btn k" data-xa="rgo">'+ic('next')+(R.a.length?'أكمل من حيث توقفت':'ابدأ المقياس')+'</button>'+(R.a.length?'<button class="btn o" data-xa="rreset">ابدأ من جديد</button>':'')+'</div>'+
      '<p class="note-s">إجاباتك تبقى على جهازك فقط. المقياس من إعداد دائرة التوجيه والاستشارة المهنية بوزارة التعليم، ويفسّر أخصائي التوجيه المهني نتيجته معك.</p></div>';}
  else if(R.st==='q'){var i=R.i,q=RQ[i],done=R.a.filter(function(v){return v>=0;}).length;
    h+='<div class="sx-card"><div class="sx-top"><span>الموقف '+(i+1)+' من '+RQ.length+'</span><span>'+done+' إجابة</span></div>'+bar(done/RQ.length*100,'#D9822B')+
      '<h3 class="sx-q">'+esc(q[0])+'</h3><div class="sx-opts">'+[1,2,3].map(function(k){return '<button class="sx-o'+(R.a[i]===k-1?' on':'')+'" data-xa="rans" data-v="'+(k-1)+'"><b>'+['أ','ب','ج'][k-1]+'</b><span>'+esc(q[k])+'</span></button>';}).join('')+'</div>'+
      '<div class="sx-nav"><button class="btn o sm" data-xa="rprev"'+(i?'':' disabled')+'>'+ic('back')+'السابق</button>'+(done===RQ.length?'<button class="btn k sm" data-xa="rres">'+ic('chart')+'اعرض النتيجة</button>':'')+'<button class="btn o sm" data-xa="rnext"'+(i<RQ.length-1?'':' disabled')+'>التالي'+ic('next')+'</button></div></div>';}
  else{var s=rScore(),N=window.ASILA_NORMS||{},tb=(N.t||{})[R.sx+R.gr]||{},gt=((N.g||{})[R.sx]||{})[R.gr],mx={m:39,c:33,r:42,g:114},mn={m:13,c:11,r:14,g:38};
    var gp=pct(gt,s.g),gl=gp==null?null:lvl(gp);
    h+='<div class="sx-card"><div class="sx-hero" style="--c:#D9822B">'+ic('trophy')+'<div><h3>تقريرك الريادي</h3><p>'+({'8':'الصف الثامن','9':'الصف التاسع','10':'الصف العاشر','11':'الصف الحادي عشر','12':'الصف الثاني عشر'})[R.gr]+' · '+(R.sx==='f'?'طالبة':'طالب')+'</p></div></div>'+
      '<div class="sx-gen" style="--c:'+(gl==null?'var(--d1)':LVC[gl])+'"><div class="sx-big"><b>'+(gp==null?s.g:gp)+'</b><small>'+(gp==null?'الدرجة':'الرتبة المئينية')+'</small></div><div><h4>السمة الريادية العامة: '+(gl==null?'':LVN[gl])+'</h4><p>'+esc(gl==null?'':RLV.g[gl])+'</p><small>الدرجة الخام '+s.g+' من '+mx.g+'</small></div></div>'+
      '<div class="sx-traits">'+RTR.map(function(t){var p=pct(tb[{m:'m',c:'c',r:'r'}[t[0]]],s[t[0]]),l=p==null?null:lvl(p);
        return '<div class="sx-t" style="--c:'+t[3]+'"><div class="sx-th"><h4>'+t[1]+'</h4><small>'+t[2]+'</small><span class="pill" style="--c:'+(l==null?t[3]:LVC[l])+'">'+(l==null?'':LVN[l])+'</span></div>'+bar(p==null?(s[t[0]]-mn[t[0]])/(mx[t[0]]-mn[t[0]])*100:p,t[3])+
          '<div class="sx-tn"><span>الرتبة المئينية: <b>'+(p==null?'—':p)+'</b></span><span>الدرجة: '+s[t[0]]+' من '+mx[t[0]]+'</span></div><p>'+esc(l==null?'':RLV[t[0]][l])+'</p></div>';}).join('')+'</div>'+
      '<div class="sx-act"><button class="btn k" data-xa="rcopy">'+ic('copy')+'نسخ التقرير</button><button class="btn o" data-xa="rback">'+ic('edit')+'مراجعة إجاباتي</button><button class="btn o" data-xa="rreset">'+ic('restore')+'مقياس جديد</button></div>'+
      '<p class="note-s">الرتبة المئينية تعني نسبة طلبة صفك (في عينة تقنين المقياس) الذين حصلوا على درجة أقل من درجتك أو مساوية لها. النتيجة استرشادية؛ ناقشها مع أخصائي التوجيه المهني.</p></div>';}
  return h+'</div>';}
function rText(){var s=rScore(),N=window.ASILA_NORMS||{},tb=(N.t||{})[R.sx+R.gr]||{},gp=pct(((N.g||{})[R.sx]||{})[R.gr],s.g);
  return 'تقرير مقياس السمات الريادية\nالصف: '+R.gr+' · '+(R.sx==='f'?'طالبة':'طالب')+'\n'+RTR.map(function(t){var p=pct(tb[t[0]],s[t[0]]);return t[1]+': الدرجة '+s[t[0]]+'، الرتبة المئينية '+p+' ('+LVN[lvl(p)]+')';}).join('\n')+'\nالسمة الريادية العامة: الدرجة '+s.g+'، الرتبة المئينية '+gp+' ('+LVN[lvl(gp)]+')\n'+RLV.g[lvl(gp)];}
function rAct(a,v){
  if(a==='rgr')R.gr=v;else if(a==='rsx')R.sx=v;
  else if(a==='rgo'){R.st='q';var f=-1;for(var i=0;i<RQ.length;i++){if(!(R.a[i]>=0)){f=i;break;}}R.i=f<0?0:f;}
  else if(a==='rreset'){R={st:'intro',a:[],i:0,gr:R.gr,sx:R.sx};}
  else if(a==='rans'){R.a[R.i]=+v;A().tap('ok');var done=R.a.filter(function(x){return x>=0;}).length;
    if(done===RQ.length&&R.i===RQ.length-1){R.st='res';}else if(R.i<RQ.length-1)R.i++;else{for(var j=0;j<RQ.length;j++)if(!(R.a[j]>=0)){R.i=j;break;}}}
  else if(a==='rprev'){if(R.i>0)R.i--;}else if(a==='rnext'){if(R.i<RQ.length-1)R.i++;}
  else if(a==='rres')R.st='res';else if(a==='rback'){R.st='q';R.i=0;}
  else if(a==='rcopy'){A().copy(rText());return;}
  rSave();X.redraw('riy');}

/* ===================================================================== مقياس الميول المهنية */
var HT={R:['الواقعي','العمل باليدين والأدوات والآلات والطبيعة','#8C6D46','tool',['eng','voc'],'الفيزياء، الرياضيات، تقنية المعلومات','الهندسة بأنواعها، التقنية الصناعية والكهربائية، الطيران والملاحة، الزراعة والثروة السمكية، الكليات المهنية والعسكرية'],
  I:['الباحث','التفكير والتحليل والبحث العلمي','#2E86AB','flask',['med','sci','cs'],'الأحياء، الكيمياء، الفيزياء، الرياضيات المتقدمة','الطب والصيدلة والعلوم الصحية، العلوم الطبيعية، علوم الحاسوب والذكاء الاصطناعي، البحث العلمي'],
  A:['الفني','الإبداع والتعبير والتصميم','#B5487A','palette',['art','hum'],'الفنون التشكيلية، المهارات الموسيقية، اللغات','التصميم الجرافيكي والداخلي، العمارة، الإعلام والتصوير، الأدب واللغات، الفنون'],
  S:['الاجتماعي','مساعدة الناس وتعليمهم والعناية بهم','#2E9E6B','heart',['edu','med','hum'],'الأحياء، الحضارة الإسلامية، مهارات اللغة الإنجليزية','التربية والتعليم، التمريض والعلاج، علم النفس والاجتماع، الخدمة الاجتماعية، الإرشاد'],
  E:['المغامر','القيادة والإقناع والتجارة','#D9822B','flag',['biz','law'],'الجغرافيا الاقتصادية، الرياضيات، مهارات اللغة الإنجليزية','إدارة الأعمال والتسويق، ريادة الأعمال، القانون، العلاقات العامة، السياحة والضيافة'],
  C:['التقليدي','التنظيم والدقة والتعامل مع البيانات','#5B6BB5','table',['biz','cs'],'الرياضيات، تقنية المعلومات، الجغرافيا الاقتصادية','المحاسبة والمالية، نظم المعلومات، الإدارة المكتبية، الإحصاء، اللوجستيات']};
var HQ={R:['إصلاح جهاز أو دراجة عندما تتعطل.','استخدام الأدوات (المفك والمطرقة والمنشار) لصنع أشياء.','العناية بالنباتات أو الحيوانات في حديقة أو مزرعة.','تفكيك الأجهزة لأعرف كيف تعمل.','العمل في الهواء الطلق أكثر من الجلوس في مكتب.','تركيب نماذج أو مجسمات أو قطع إلكترونية.','تشغيل الآلات والمعدات وقيادتها.'],
  I:['حل مسائل الرياضيات والألغاز المنطقية.','إجراء التجارب العلمية في المختبر.','القراءة عن الاكتشافات العلمية والفضاء وجسم الإنسان.','البحث عن أسباب الظواهر التي أراها حولي.','تحليل الأرقام والبيانات للوصول إلى نتيجة.','تعلم البرمجة وكيف تعمل الحواسيب.','المشاركة في مسابقات العلوم والابتكار.'],
  A:['الرسم وتصميم الملصقات والشعارات.','كتابة القصص أو الشعر أو الخواطر.','التصوير وتحرير الصور أو الفيديو.','الإنشاد أو العزف أو التمثيل المسرحي.','تزيين المكان وتنسيق الألوان.','ابتكار أفكار جديدة غير مألوفة.','تصميم الأزياء أو الديكور أو الأعمال اليدوية الفنية.'],
  S:['مساعدة زملائي على فهم الدروس.','الاستماع إلى مشكلات الآخرين ومحاولة مساعدتهم.','المشاركة في الأعمال التطوعية وخدمة المجتمع.','العناية بالأطفال أو كبار السن أو المرضى.','العمل ضمن فريق أكثر من العمل وحدي.','شرح الأفكار للآخرين بأسلوب سهل.','تعلم الإسعافات الأولية ومساعدة المصابين.'],
  E:['قيادة فريق أو رئاسة جماعة مدرسية.','إقناع الآخرين بأفكاري.','البيع والمشاركة في معارض الشركات الطلابية.','التخطيط لمشروع تجاري صغير.','التحدث أمام الجمهور أو في الإذاعة المدرسية.','تنظيم فعالية أو رحلة وتوزيع المهام.','متابعة أخبار الاقتصاد والأعمال ورواد الأعمال.'],
  C:['ترتيب ملفاتي وأوراقي بدقة.','إعداد جداول وقوائم لتنظيم وقتي ومهامي.','إدخال البيانات في الحاسوب وتنظيمها.','حساب المصروفات وإدارة الميزانية.','اتباع التعليمات والخطوات بدقة.','مراجعة الأعمال لاكتشاف الأخطاء.','حفظ السجلات وتنظيم المكتبة أو الأرشيف.']};
var HK=['R','I','A','S','E','C'],HL=[];for(var hi=0;hi<7;hi++)HK.forEach(function(k){HL.push([k,HQ[k][hi]]);});
var H=lg('mayl',{st:'intro',a:[],i:0});
function hSave(){ls('mayl',H);}
function hScore(){var s={};HK.forEach(function(k){s[k]=0;});HL.forEach(function(x,i){var v=H.a[i];if(v>=0)s[x[0]]+=v;});return s;}
function hTop(){var s=hScore();return HK.slice().sort(function(a,b){return s[b]-s[a]||HK.indexOf(a)-HK.indexOf(b);});}
function catCount(cs){var P=window.ASILA_PROGS||[];return P.filter(function(p){return cs.indexOf(p.k)>=0;}).length;}
function hHTML(){var h='<div class="sx" data-x="mayl">';
  if(H.st==='intro'){
    h+='<div class="sx-card rv in"><div class="sx-hero" style="--c:#2E86AB">'+ic('compass')+'<div><h3>مقياس الميول المهنية</h3><p>٤٢ نشاطًا · ١٠ دقائق · على أنماط هولاند الستة</p></div></div>'+
      '<p class="sx-p">ستمر عليك أنشطة مختلفة. لكل نشاط اختر: «أحبه» أو «لا بأس» أو «لا أحبه»، بحسب ما تشعر به حقًا لا بحسب درجاتك في المواد. تظهر لك في النهاية أنماطك الثلاثة الأقوى، والمواد الدراسية والتخصصات التي تناسبها، مع رابط إلى البرامج الجامعية المرتبطة بها.</p>'+
      '<div class="sx-types">'+HK.map(function(k){return '<span style="--c:'+HT[k][2]+'">'+ic(HT[k][3])+HT[k][0]+'</span>';}).join('')+'</div>'+
      '<div class="sx-act"><button class="btn k" data-xa="hgo">'+ic('next')+(H.a.length?'أكمل من حيث توقفت':'ابدأ المقياس')+'</button>'+(H.a.length?'<button class="btn o" data-xa="hreset">ابدأ من جديد</button>':'')+'</div>'+
      '<p class="note-s">مقياس استرشادي للتعرّف على الذات، وإجاباتك تبقى على جهازك. مقياس الميول المهنية الرسمي يطبّقه أخصائي التوجيه المهني في المدرسة.</p></div>';}
  else if(H.st==='q'){var i=H.i,x=HL[i],done=H.a.filter(function(v){return v>=0;}).length;
    h+='<div class="sx-card"><div class="sx-top"><span>'+(i+1)+' من '+HL.length+'</span><span>'+done+' إجابة</span></div>'+bar(done/HL.length*100,'#2E86AB')+
      '<p class="sx-k">إلى أي حد تحب:</p><h3 class="sx-q big">'+esc(x[1])+'</h3><div class="sx-opts three">'+[[2,'أحبه','heart'],[1,'لا بأس','minus'],[0,'لا أحبه','x']].map(function(o){return '<button class="sx-o c'+o[0]+(H.a[i]===o[0]?' on':'')+'" data-xa="hans" data-v="'+o[0]+'">'+ic(o[2])+'<span>'+o[1]+'</span></button>';}).join('')+'</div>'+
      '<div class="sx-nav"><button class="btn o sm" data-xa="hprev"'+(i?'':' disabled')+'>'+ic('back')+'السابق</button>'+(done===HL.length?'<button class="btn k sm" data-xa="hres">'+ic('chart')+'اعرض النتيجة</button>':'')+'<button class="btn o sm" data-xa="hnext"'+(i<HL.length-1?'':' disabled')+'>التالي'+ic('next')+'</button></div></div>';}
  else{var s=hScore(),t=hTop(),code=t.slice(0,3).map(function(k){return HT[k][0];}).join(' · ');
    h+='<div class="sx-card"><div class="sx-hero" style="--c:'+HT[t[0]][2]+'">'+ic(HT[t[0]][3])+'<div><h3>ميولك: '+code+'</h3><p>رمز هولاند: '+t.slice(0,3).join('')+'</p></div></div>'+
      '<div class="sx-hx">'+HK.map(function(k){return '<div class="sx-hb" style="--c:'+HT[k][2]+'"><span>'+HT[k][0]+'</span>'+bar(s[k]/14*100,HT[k][2])+'<b>'+s[k]+'</b></div>';}).join('')+'</div>'+
      '<div class="sx-traits">'+t.slice(0,3).map(function(k,j){var T=HT[k],n=catCount(T[4]);
        return '<div class="sx-t" style="--c:'+T[2]+'"><div class="sx-th"><h4>'+(j+1)+'. النمط '+T[0]+'</h4><small>'+T[1]+'</small></div>'+
          '<p><b>مواد تناسبه:</b> '+esc(T[5])+'</p><p><b>مجالات وتخصصات:</b> '+esc(T[6])+'</p>'+
          (n?'<button class="btn o sm" data-xa="hpick" data-v="'+T[4][0]+'">'+ic('compass')+'اعرض البرامج المرتبطة ('+n+')</button>':'')+'</div>';}).join('')+'</div>'+
      '<div class="sx-act"><button class="btn k" data-xa="hcopy">'+ic('copy')+'نسخ النتيجة</button><button class="btn o" data-xa="hback">'+ic('edit')+'مراجعة إجاباتي</button><button class="btn o" data-xa="hreset">'+ic('restore')+'من جديد</button></div>'+
      '<p class="note-s">الميول تتغير وتنمو؛ استعن بها مع قدراتك ونتائجك عند اختيار موادك، وناقشها مع أخصائي التوجيه المهني.</p></div>';}
  return h+'</div>';}
function hAct(a,v){
  if(a==='hgo'){H.st='q';var f=-1;for(var i=0;i<HL.length;i++){if(!(H.a[i]>=0)){f=i;break;}}H.i=f<0?0:f;}
  else if(a==='hreset')H={st:'intro',a:[],i:0};
  else if(a==='hans'){H.a[H.i]=+v;A().tap('ok');var done=H.a.filter(function(x){return x>=0;}).length;
    if(done===HL.length&&H.i===HL.length-1)H.st='res';else if(H.i<HL.length-1)H.i++;else{for(var j=0;j<HL.length;j++)if(!(H.a[j]>=0)){H.i=j;break;}}}
  else if(a==='hprev'){if(H.i>0)H.i--;}else if(a==='hnext'){if(H.i<HL.length-1)H.i++;}
  else if(a==='hres')H.st='res';else if(a==='hback'){H.st='q';H.i=0;}
  else if(a==='hpick'){A().openPick(v);return;}
  else if(a==='hcopy'){var s=hScore(),t=hTop();A().copy('نتيجة مقياس الميول المهنية\nرمز هولاند: '+t.slice(0,3).join('')+'\n'+t.map(function(k){return HT[k][0]+': '+s[k]+' من 14';}).join('\n')+'\n\nالأنماط الأقوى:\n'+t.slice(0,3).map(function(k){return '- '+HT[k][0]+': '+HT[k][6];}).join('\n'));return;}
  hSave();X.redraw('mayl');}

/* ===================================================================== لعبة المتاهة */
var GIRLS=[['سلمى','#B5487A'],['ريم','#2E86AB'],['شهد','#D9822B'],['جود','#2E9E6B']];
var DEST={uni:['الجامعات والكليات','🎓','#5B6BB5','مواصلة الدراسة في الجامعات والكليات والبعثات بعد دبلوم التعليم العام.'],
  inst:['معاهد التدريب المهني','🛠️','#8C6D46','برامج الكليات المهنية ومعاهد التدريب التي تؤهلك لمهنة تطبيقية خلال مدة قصيرة.'],
  job:['التوظيف المباشر','💼','#2E9E6B','الدخول إلى سوق العمل بعد الدبلوم، مع تطوير مهاراتك بالتدريب أثناء العمل.'],
  biz:['مشروعك الريادي','🚀','#D9822B','تأسيس مشروعك الخاص وتحويل فكرتك إلى عمل يخدم المجتمع.']};
/* الرموز في المتاهة: مواد دراسية ومهارات */
var TOK=[['phy','الفيزياء','⚛️','s'],['chem','الكيمياء','🧪','s'],['bio','الأحياء','🧬','s'],['it','تقنية المعلومات','💻','s'],['geo','الجغرافيا الاقتصادية','🌍','s'],['his','الحضارة الإسلامية','🕌','s'],['eng2','مهارات اللغة الإنجليزية','🔤','s'],['art','الفنون التشكيلية','🎨','s'],['env','العلوم البيئية','🌿','s'],
  ['k-hand','مهارة يدوية','🔧','k'],['k-comm','مهارة التواصل','🗣️','k'],['k-idea','فكرة مشروع','💡','k'],['k-team','العمل في فريق','🤝','k'],['k-money','الثقافة المالية','💰','k']];
var MW=11,MH=13;
function rng(seed){var s=seed>>>0||1;return function(){s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
function buildMaze(seed){var r=rng(seed),W=MW,Hh=MH,cell=[],i,j;for(j=0;j<Hh;j++){cell.push([]);for(i=0;i<W;i++)cell[j].push({n:1,s:1,e:1,w:1,v:0});}
  var st=[[Math.floor(W/2),Hh-1]];cell[Hh-1][Math.floor(W/2)].v=1;
  while(st.length){var c=st[st.length-1],x=c[0],y=c[1],nb=[];
    if(y>0&&!cell[y-1][x].v)nb.push([x,y-1,'n','s']);if(y<Hh-1&&!cell[y+1][x].v)nb.push([x,y+1,'s','n']);if(x<W-1&&!cell[y][x+1].v)nb.push([x+1,y,'e','w']);if(x>0&&!cell[y][x-1].v)nb.push([x-1,y,'w','e']);
    if(!nb.length){st.pop();continue;}var n=nb[Math.floor(r()*nb.length)];cell[y][x][n[2]]=0;cell[n[1]][n[0]][n[3]]=0;cell[n[1]][n[0]].v=1;st.push([n[0],n[1]]);}
  /* فتحات إضافية حتى تتعدد الدروب */
  for(var k=0;k<Math.floor(W*Hh*0.12);k++){x=1+Math.floor(r()*(W-2));y=1+Math.floor(r()*(Hh-2));var d=['n','s','e','w'][Math.floor(r()*4)];
    var dx={e:1,w:-1}[d]||0,dy={s:1,n:-1}[d]||0,op={n:'s',s:'n',e:'w',w:'e'}[d];cell[y][x][d]=0;cell[y+dy][x+dx][op]=0;}
  var ex={uni:[0,0],inst:[W-1,0],job:[0,Math.floor(Hh/2)],biz:[W-1,Math.floor(Hh/2)]};
  /* الرموز في خلايا عشوائية بعيدة عن البداية والمخارج */
  var used={},toks=[],all=TOK.slice();for(i=all.length-1;i>0;i--){j=Math.floor(r()*(i+1));var t=all[i];all[i]=all[j];all[j]=t;}
  used[Math.floor(W/2)+','+(Hh-1)]=1;Object.keys(ex).forEach(function(e){used[ex[e].join(',')]=1;});
  all.forEach(function(t){for(var tries=0;tries<50;tries++){var px=Math.floor(r()*W),py=Math.floor(r()*(Hh-1));if(!used[px+','+py]){used[px+','+py]=1;toks.push({x:px,y:py,t:t});break;}}});
  return {c:cell,ex:ex,toks:toks,seed:seed};}
var G=lg('maze',null);
function gNew(n){var seed=Math.floor(Math.random()*1e9)+1;G={st:'play',seed:seed,pl:GIRLS.slice(0,n).map(function(g){return {n:g[0],c:g[1],m:'',bag:[],done:null,steps:0};}),cur:0,x:Math.floor(MW/2),y:MH-1,got:{},msg:''};gSave();}
function gSave(){ls('maze',G);}
var MZ=null;function maze(){if(!MZ||!G||MZ.seed!==G.seed)MZ=buildMaze(G.seed);return MZ;}
function P(){return G.pl[G.cur];}
function gHTML(){var h='<div class="sx mz" data-x="maze">';
  if(!G||G.st==='intro'){
    h+='<div class="sx-card rv in"><div class="sx-hero" style="--c:#5B6BB5">🧭<div><h3>متاهة دروب المستقبل</h3><p>لعبة جماعية · ١ إلى ٤ طالبات · كل طالبة تشق دربها</p></div></div>'+
      '<p class="sx-p">تبدأ كل طالبة من باب المدرسة أسفل المتاهة، وتختار أولًا نوع الرياضيات، ثم تجمع في طريقها حتى ثلاث مواد اختيارية ومهارات. في أطراف المتاهة أربعة أبواب: الجامعات والكليات، معاهد التدريب المهني، التوظيف المباشر، المشروع الريادي. عند الوصول إلى باب، تكتشف الطالبة ما يفتحه لها ما جمعته في حقيبتها.</p>'+
      '<div class="mz-dest">'+Object.keys(DEST).map(function(k){var d=DEST[k];return '<span style="--c:'+d[2]+'"><i>'+d[1]+'</i>'+d[0]+'</span>';}).join('')+'</div>'+
      '<div class="sx-row"><span class="sx-l">عدد الطالبات</span><div class="chips">'+[1,2,3,4].map(function(n){return '<button class="chip" data-xa="gnew" data-v="'+n+'">'+['طالبة واحدة','طالبتان','ثلاث طالبات','أربع طالبات'][n-1]+'</button>';}).join('')+'</div></div>'+
      (G&&G.st!=='intro'?'<div class="sx-act"><button class="btn o" data-xa="gcont">أكمل اللعبة السابقة</button></div>':'')+'</div>';}
  else if(G.st==='end'){h+=gEndHTML();}
  else{var p=P();
    h+='<div class="mz-hud"><div class="mz-pl">'+G.pl.map(function(q,i){return '<span class="'+(i===G.cur?'on':'')+(q.done?' done':'')+'" style="--c:'+q.c+'"><i>'+girl(q.c,18)+'</i>'+esc(q.n)+(q.done?' '+DEST[q.done][1]:'')+'</span>';}).join('')+'</div>'+
      '<div class="mz-bag"><b>حقيبة '+esc(p.n)+':</b> '+(p.m?'<em>'+esc(p.m==='adv'?'الرياضيات المتقدمة':'الرياضيات الأساسية')+'</em>':'')+p.bag.map(function(id){var t=tokOf(id);return '<em class="'+t[3]+'">'+t[2]+' '+esc(t[1])+'</em>';}).join('')+(p.bag.length?'':'<small>فارغة؛ اجمعي المواد والمهارات في الطريق</small>')+'</div></div>'+
      '<div class="mz-wrap"><canvas id="mzc" width="660" height="780"></canvas>'+(G.msg?'<div class="mz-msg">'+G.msg+'</div>':'')+'</div>'+
      '<div class="mz-pad"><button data-xa="gmv" data-v="n" aria-label="أعلى">▲</button><div><button data-xa="gmv" data-v="e" aria-label="يمين">▶</button><button data-xa="gmv" data-v="s" aria-label="أسفل">▼</button><button data-xa="gmv" data-v="w" aria-label="يسار">◀</button></div></div>'+
      '<div class="sx-act"><button class="btn o sm" data-xa="gquit">'+ic('x')+'إنهاء اللعبة</button></div>';}
  return h+'</div>';}
function tokOf(id){var r=null;TOK.forEach(function(t){if(t[0]===id)r=t;});return r||[id,id,'•','s'];}
function girl(c,s){return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7v4c0 2 1 3 2 4l-2 5h14l-2-5c1-1 2-2 2-4V9a7 7 0 0 0-7-7z" fill="'+c+'"/><circle cx="12" cy="10" r="4" fill="#F3D9C2"/></svg>';}
/* تقييم الوصول إلى باب */
function judge(p,d){var subs=p.bag.filter(function(id){return tokOf(id)[3]==='s';}),sk=p.bag.filter(function(id){return tokOf(id)[3]==='k';}),sel=[p.m||'bas'].concat(subs),out={stars:1,lines:[]};
  if(d==='uni'){var P=window.ASILA_PROGS||[],ok=0,cats={};P.forEach(function(q){if(A().pkEval(q,sel).need===0){ok++;cats[q.k]=(cats[q.k]||0)+1;}});
    out.n=ok;out.stars=ok>150?3:ok>60?2:1;out.lines.push('بموادك ('+sel.map(function(x){return A().PSUB[x]||tokOf(x)[1];}).join('، ')+') تستوفين شروط المواد في <b>'+ok+'</b> برنامجًا من برامج دليل القبول الموحد.');
    var top=Object.keys(cats).sort(function(a,b){return cats[b]-cats[a];}).slice(0,3);if(top.length)out.lines.push('أكثرها في: '+top.map(function(k){return A().catName(k)+' ('+cats[k]+')';}).join('، ')+'.');
    if(subs.length<3)out.lines.push('جمعتِ '+subs.length+' من ٣ مواد اختيارية؛ في الواقع تختارين ثلاث مواد، فكل مادة إضافية تفتح برامج أكثر.');
    out.pick=sel;}
  else if(d==='inst'){var hands=['phy','it','chem','k-hand','k-team'].filter(function(x){return p.bag.indexOf(x)>=0;}).length;out.stars=hands>=3?3:hands>=1?2:1;
    out.lines.push('المعاهد والكليات المهنية تحب المهارة العملية: جمعتِ '+hands+' من رموز العمل التطبيقي (الفيزياء، تقنية المعلومات، الكيمياء، المهارة اليدوية، العمل في فريق).');
    out.lines.push('مجالات مثل الكهرباء والتبريد والميكانيكا والتقنيات الطبية المساعدة والسياحة والضيافة تؤهلك لمهنة خلال سنتين تقريبًا.');}
  else if(d==='job'){var soft=['k-comm','k-team','eng2','it'].filter(function(x){return p.bag.indexOf(x)>=0;}).length;out.stars=soft>=3?3:soft>=1?2:1;
    out.lines.push('سوق العمل يطلب المهارات قبل الشهادات: جمعتِ '+soft+' من المهارات المطلوبة (التواصل، العمل في فريق، الإنجليزية، تقنية المعلومات).');
    out.lines.push('التوظيف المباشر بداية، ويمكنك مواصلة الدراسة لاحقًا أو التدريب على رأس العمل.');}
  else{var rd=['k-idea','k-money','k-comm','geo','k-team'].filter(function(x){return p.bag.indexOf(x)>=0;}).length;out.stars=rd>=3?3:rd>=1?2:1;
    out.lines.push('رائدة الأعمال تحتاج إلى فكرة وثقافة مالية وتواصل: جمعتِ '+rd+' من رموز الريادة (فكرة مشروع، الثقافة المالية، التواصل، الجغرافيا الاقتصادية، العمل في فريق).');
    out.lines.push('جربي «مقياس السمات الريادية» في المنصة لتعرفي مستوى سماتك الريادية.');}
  return out;}
function gEndHTML(){
  return '<div class="sx-card"><div class="sx-hero" style="--c:#5B6BB5">🏁<div><h3>انتهت الرحلة</h3><p>إلى أين قادت المواد والمهارات كل طالبة؟</p></div></div><div class="mz-res">'+G.pl.map(function(p){var d=DEST[p.done]||DEST.uni,j=judge(p,p.done||'uni');
    return '<div class="mz-r" style="--c:'+d[2]+'"><div class="mz-rh"><i>'+girl(p.c,30)+'</i><div><h4>'+esc(p.n)+' ← '+d[1]+' '+d[0]+'</h4><small>'+'★'.repeat(j.stars)+'☆'.repeat(3-j.stars)+' · '+p.steps+' خطوة</small></div></div><p>'+d[3]+'</p>'+j.lines.map(function(l){return '<p>'+l+'</p>';}).join('')+
      (j.pick?'<button class="btn o sm" data-xa="gpick" data-v="'+esc(j.pick.join(','))+'">'+ic('compass')+'اعرضي هذه البرامج في «اختر موادك»</button>':'')+'</div>';}).join('')+'</div>'+
    '<p class="sx-p">كل الدروب ناجحة إذا اخترناها عن وعي: الجامعة ليست الطريق الوحيد، والمعهد والوظيفة والمشروع الريادي دروب تبني مستقبلًا. المهم أن تختاري موادك وفق ميولك وقدراتك والطريق الذي تريدينه.</p>'+
    '<div class="sx-act"><button class="btn k" data-xa="gagain">'+ic('restore')+'متاهة جديدة</button></div></div>';}
function gDraw(){var cv=document.getElementById('mzc');if(!cv||!G||G.st!=='play')return;var m=maze(),ctx=cv.getContext('2d'),W=MW,Hh=MH,pad=18,cs=Math.min((cv.width-2*pad)/W,(cv.height-2*pad)/Hh),ox=(cv.width-cs*W)/2,oy=(cv.height-cs*Hh)/2;
  var st=getComputedStyle(document.body),ink=st.getPropertyValue('--text').trim()||'#24324a',bg=st.getPropertyValue('--paper').trim()||'#fff';
  ctx.clearRect(0,0,cv.width,cv.height);ctx.fillStyle=bg;ctx.fillRect(0,0,cv.width,cv.height);
  /* أرضية المسار */
  ctx.fillStyle='rgba(91,107,181,.06)';ctx.fillRect(ox,oy,cs*W,cs*Hh);
  var p=P();
  /* ما مشت عليه الطالبة الحالية */
  Object.keys(G.got).forEach(function(k){});
  /* المخارج */
  Object.keys(m.ex).forEach(function(k){var e=m.ex[k],d=DEST[k];ctx.fillStyle=d[2];ctx.globalAlpha=.18;ctx.fillRect(ox+e[0]*cs,oy+e[1]*cs,cs,cs);ctx.globalAlpha=1;
    ctx.font=Math.round(cs*.62)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(d[1],ox+e[0]*cs+cs/2,oy+e[1]*cs+cs/2+1);});
  /* الرموز */
  m.toks.forEach(function(t,i){if(p.bag.indexOf(t.t[0])>=0||(G.skip||{})[i+':'+G.cur])return;var cx=ox+t.x*cs+cs/2,cy=oy+t.y*cs+cs/2;
    ctx.fillStyle=t.t[3]==='s'?'rgba(46,134,171,.16)':'rgba(217,130,43,.18)';ctx.beginPath();ctx.arc(cx,cy,cs*.4,0,7);ctx.fill();
    ctx.font=Math.round(cs*.5)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t.t[2],cx,cy+1);});
  /* الجدران */
  ctx.strokeStyle=ink;ctx.lineWidth=Math.max(2,cs*.09);ctx.lineCap='round';ctx.beginPath();
  for(var y=0;y<Hh;y++)for(var x=0;x<W;x++){var c=m.c[y][x],X0=ox+x*cs,Y0=oy+y*cs;
    var isEx=Object.keys(m.ex).some(function(k){return m.ex[k][0]===x&&m.ex[k][1]===y;});
    if(c.n&&!(isEx&&y===0)){ctx.moveTo(X0,Y0);ctx.lineTo(X0+cs,Y0);}
    if(c.w&&!(isEx&&x===0)){ctx.moveTo(X0,Y0);ctx.lineTo(X0,Y0+cs);}
    if(y===Hh-1&&c.s&&!(x===Math.floor(W/2))){ctx.moveTo(X0,Y0+cs);ctx.lineTo(X0+cs,Y0+cs);}
    if(x===W-1&&c.e&&!isEx){ctx.moveTo(X0+cs,Y0);ctx.lineTo(X0+cs,Y0+cs);}}
  ctx.stroke();
  /* باب المدرسة */
  ctx.font=Math.round(cs*.5)+'px sans-serif';ctx.fillText('🏫',ox+Math.floor(W/2)*cs+cs/2,oy+Hh*cs+pad/2+2);
  /* الطالبة */
  var gx=ox+G.x*cs+cs/2,gy=oy+G.y*cs+cs/2;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(gx,gy-cs*.05,cs*.34,0,7);ctx.fill();ctx.fillStyle='#F3D9C2';ctx.beginPath();ctx.arc(gx,gy-cs*.03,cs*.17,0,7);ctx.fill();
  ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(gx,gy-cs*.05,cs*.34,0,7);ctx.stroke();}
function gMove(d){if(!G||G.st!=='play')return;var p=P();if(!p.m){mathDlg();return;}var m=maze(),c=m.c[G.y][G.x];if(c[d]){A().tap('');return;}
  var nx=G.x+({e:1,w:-1}[d]||0),ny=G.y+({s:1,n:-1}[d]||0);if(nx<0||ny<0||nx>=MW||ny>=MH)return;G.x=nx;G.y=ny;p.steps++;G.msg='';
  var ti=-1;m.toks.forEach(function(t,i){if(t.x===nx&&t.y===ny&&p.bag.indexOf(t.t[0])<0&&!(G.skip||{})[i+':'+G.cur])ti=i;});
  if(ti>=0){var t=m.toks[ti].t,subs=p.bag.filter(function(id){return tokOf(id)[3]==='s';}).length;
    if(t[3]==='s'&&subs>=3){G.msg='حقيبتك فيها ٣ مواد اختيارية. <button data-xa="gswap" data-v="'+ti+'">استبدليها بـ'+esc(t[1])+'</button> <button data-xa="gskip" data-v="'+ti+'">اتركيها</button>';}
    else{p.bag.push(t[0]);A().tap('ok');G.msg=t[2]+' أضفتِ «'+esc(t[1])+'» إلى حقيبتك';}}
  var hit=null;Object.keys(m.ex).forEach(function(k){if(m.ex[k][0]===nx&&m.ex[k][1]===ny)hit=k;});
  if(hit){p.done=hit;A().tap('ok');gSave();arrive(hit);return;}
  gSave();X.redraw('maze');}
function arrive(k){var p=P(),d=DEST[k],j=judge(p,k);
  A().dialog('mzd',d[1]+' '+esc(p.n)+' وصلت إلى: '+d[0],'<p class="sx-p">'+d[3]+'</p>'+j.lines.map(function(l){return '<p class="sx-p">'+l+'</p>';}).join('')+'<p class="mz-stars">'+'★'.repeat(j.stars)+'☆'.repeat(3-j.stars)+'</p>',
    function(){var nxt=-1;for(var i=1;i<=G.pl.length;i++){var q=(G.cur+i)%G.pl.length;if(!G.pl[q].done){nxt=q;break;}}
      if(nxt<0){G.st='end';}else{G.cur=nxt;G.x=Math.floor(MW/2);G.y=MH-1;G.msg='دور '+esc(G.pl[nxt].n)+'؛ ابدئي من باب المدرسة';}gSave();X.redraw('maze');},G.pl.filter(function(q){return !q.done;}).length?'دور الطالبة التالية':'النتائج');}
function mathDlg(){var p=P();A().choose('mzm','قبل الانطلاق: أي رياضيات تختار '+esc(p.n)+'؟','<p class="sx-p">الرياضيات مادة أساسية لكل طالب في الصفين الحادي عشر والثاني عشر، وتختار بين مستويين. الرياضيات المتقدمة تفتح أغلب برامج الهندسة والطب والعلوم، والأساسية تناسب كثيرًا من برامج الإنسانيات والأعمال.</p>',
  [['adv','الرياضيات المتقدمة'],['bas','الرياضيات الأساسية']],function(v){p.m=v;G.msg='انطلقي! اجمعي ثلاث مواد ومهارات، ثم اختاري بابك';gSave();X.redraw('maze');});}
function gAct(a,v){
  if(a==='gnew'){gNew(+v);X.redraw('maze');setTimeout(mathDlg,200);return;}
  if(a==='gcont'){X.redraw('maze');return;}
  if(a==='gagain'){G=null;ls('maze',null);X.redraw('maze');return;}
  if(a==='gquit'){if(G){G.pl.forEach(function(q){if(!q.done)q.done=null;});var any=G.pl.some(function(q){return q.done;});if(any){G.pl=G.pl.filter(function(q){return q.done;});G.st='end';}else{G=null;ls('maze',null);}}gSave();X.redraw('maze');return;}
  if(a==='gmv'){gMove(v);return;}
  if(a==='gswap'||a==='gskip'){var p=P(),t=maze().toks[+v].t;G.skip=G.skip||{};
    if(a==='gswap'){var subs=p.bag.filter(function(id){return tokOf(id)[3]==='s';});A().choose('mzs','أي مادة تُخرجين من الحقيبة؟','',subs.map(function(id){return [id,tokOf(id)[1]];}),function(out){p.bag.splice(p.bag.indexOf(out),1);p.bag.push(t[0]);G.msg=t[2]+' استبدلتِ «'+esc(tokOf(out)[1])+'» بـ«'+esc(t[1])+'»';gSave();X.redraw('maze');});return;}
    G.skip[v+':'+G.cur]=1;G.msg='تركتِ «'+esc(t[1])+'» في مكانها';gSave();X.redraw('maze');return;}
  if(a==='gpick'){A().openPick(null,v.split(','));return;}}
/* لوحة المفاتيح والسحب */
addEventListener('keydown',function(e){if(!document.getElementById('mzc')||document.querySelector('dialog[open]'))return;var d={ArrowUp:'n',ArrowDown:'s',ArrowLeft:'w',ArrowRight:'e'}[e.key];if(d){e.preventDefault();gMove(d);}});
var t0=null;document.addEventListener('touchstart',function(e){if(e.target&&e.target.id==='mzc'){t0=[e.touches[0].clientX,e.touches[0].clientY];}},{passive:true});
document.addEventListener('touchend',function(e){if(!t0||!e.changedTouches[0])return;var dx=e.changedTouches[0].clientX-t0[0],dy=e.changedTouches[0].clientY-t0[1];t0=null;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;
  gMove(Math.abs(dx)>Math.abs(dy)?(dx>0?'e':'w'):(dy>0?'s':'n'));});

/* ===================================================================== الربط بالمنصة */
X.kinds={riyada:{html:rHTML,n:RQ.length,l:'موقفًا'},mayl:{html:hHTML,n:HL.length,l:'نشاطًا'},maze:{html:gHTML,n:4,l:'دروب'}};
X.html=function(kind){return X.kinds[kind].html();};
X.redraw=function(k){var el=document.querySelector('.sx[data-x="'+k+'"]');if(!el)return;var y=scrollY,box=document.createElement('div');box.innerHTML=X.kinds[{riy:'riyada',mayl:'mayl',maze:'maze'}[k]].html();el.replaceWith(box.firstChild);if(k!=='maze')el=document.querySelector('.sx[data-x="'+k+'"]');
  if(k==='maze')gDraw();else{var c=document.querySelector('.sx[data-x="'+k+'"] .sx-card');if(c&&c.getBoundingClientRect().top<60)scrollTo({top:c.getBoundingClientRect().top+scrollY-80,behavior:'smooth'});else scrollTo(0,y);}};
X.after=function(){gDraw();};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-xa]');if(!b||b.disabled)return;var a=b.getAttribute('data-xa'),v=b.getAttribute('data-v');e.preventDefault();
  if(a[0]==='r')rAct(a,v);else if(a[0]==='h')hAct(a,v);else if(a[0]==='g')gAct(a,v);});
})();
