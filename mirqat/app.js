/* مِرقاة الضاد — منطق المنصة (بلا خادم، التقدم محفوظ على الجهاز فقط) */
(function(){
'use strict';
var G=MQ.G, LIB=MQ.lib||{};
var GRADES=[5,6,7,8,9,10,11,12];
var ORD={5:'الخامس',6:'السادس',7:'السابع',8:'الثامن',9:'التاسع',10:'العاشر',11:'الحادي عشر',12:'الثاني عشر'};
var SECN={qira:'النصوص القرائية',adab:'النصوص الأدبية',nathr:'النصوص النثرية',hifz:'الحفظ',nahw:'النحو والصرف',imla:'الإملاء والترقيم',balagha:'البلاغة'};
var SECI={qira:'📖',adab:'✒',nathr:'📜',hifz:'❖',nahw:'⚙',imla:'✎',balagha:'✧'};
var SCOL=['--s1','--s2','--s3','--s4','--s5','--s6'];
var LET=['أ','ب','ج','د','هـ','و','ز','ح','ط','ي','ك','ل','م','ن'];
var KEY='mirqat-v1';
var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]}).replace(/\./g,'٫')}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function r1(x){return Math.round(x*10)/10}
function cnt(n,one,two,pl,sg){var r=n%100;return n===1?one:n===2?two:(r>=3&&r<=10)?ar(n)+' '+pl:ar(n)+' '+sg}
function qN(n){return cnt(n,'سؤال واحد','سؤالان','أسئلة','سؤالًا')}
function mN(n){return n===0.5?'نصف درجة':n%1?ar(n)+' درجة':cnt(n,'درجة واحدة','درجتان','درجات','درجة')}
function rich(s){return esc(s).replace(/__(.+?)__/g,'<u class="ul">$1</u>')}
function secN(k,g){if(g>=10){if(k==='qira')return 'المطالعة';if(k==='adab')return 'الأدب والنصوص: نص شعري';if(k==='nathr')return 'الأدب والنصوص: نص نثري'}return SECN[k]||''}
/* inp: الخانة الفارغة تصير حقل كتابة، والخانة التي تبدأ بعلامة + نصٌّ ثابت يُكمله الطالب */
function cellIn(x){return x===''||x.charAt(0)==='+'}
function tblIn(t){return !!t&&t.r.some(function(r){return r.some(cellIn)})}
function tblHTML(t,inp){return '<div class="qtw"><table class="qtbl'+(inp?' fillt':'')+'">'+(t.h?'<thead><tr>'+t.h.map(function(x){return '<th>'+rich(x)+'</th>'}).join('')+'</tr></thead>':'')+'<tbody>'+t.r.map(function(r){return '<tr>'+r.map(function(x,i){var hd=i===0&&t.rh,pre=x.charAt(0)==='+',c=rich(pre?x.slice(1):x);
  if(inp&&cellIn(x))c=(pre?'<span class="pre">'+c+'</span>':'')+'<textarea class="ta cell" rows="2" aria-label="'+esc((t.h&&t.h[i])||'خانة إجابة')+'"></textarea>';
  return (hd?'<th>':'<td>')+c+(hd?'</th>':'</td>')}).join('')+'</tr>'}).join('')+'</tbody></table></div>'}

/* ——— الحالة ——— */
var S=(function(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}})();
S.ans=S.ans||{}; S.exams=S.exams||{}; S.pts=S.pts||0; S.badges=S.badges||[]; S.ui=S.ui||{};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
/* مراجعة ديسمبر ٢٠٢٦: أسئلة تغيّر موضعها أو نوعها، فتُمسح إجاباتها المحفوظة مرة واحدة (النقاط تبقى) */
if(!S.rev2){(function(){var re=/^(5:|10:|8:1:[01]$|9:1:1$|11:5:[034]$)/,n={};Object.keys(S.ans).forEach(function(k){if(!re.test(k))n[k]=S.ans[k]});S.ans=n;S.rev2=1;save()})()}
/* مراجعة ثانية: أُعيد إلى نحو السابع سؤال (البريّة) بعد السؤال الرابع، فتُزاح إجابات ما بعده موضعًا واحدًا */
if(!S.rev3){(function(){for(var i=8;i>=4;i--){var k='7:3:'+i;if(S.ans[k]){S.ans['7:3:'+(i+1)]=S.ans[k];S.ans[k]=null}}S.rev3=1;save()})()}
/* الثاني عشر: سؤالا (الأصل الطيب) و(القدرة على التحمّل) صارا سؤالًا واحدًا عن ألفاظ العتاب، فتُزاح إجابات ما بعدهما */
if(!S.rev4){(function(){S.ans['12:1:1']=null;for(var i=3;i<=5;i++){S.ans['12:1:'+(i-1)]=S.ans['12:1:'+i]||null}S.ans['12:1:5']=null;
  var n={};Object.keys(S.ans).forEach(function(k){if(S.ans[k])n[k]=S.ans[k]});S.ans=n;S.rev4=1;save()})()}
/* تنقية: إجابة محفوظة لسؤال لم يعد موجودًا أو تغيّر نوعه لا تُعرض ولا تُحسب */
(function(){var n={},ch=0;Object.keys(S.ans).forEach(function(k){var a=S.ans[k],p=k.split(':'),e=G[p[0]]&&G[p[0]].exams[0],q=e&&e.parts[p[1]]&&e.parts[p[1]].qs[p[2]],ok=!!(a&&q);
  if(ok){if(q.t==='mcq')ok=typeof a.v==='number'&&a.v>=0&&a.v<q.o.length;else if(q.t==='fill')ok=Array.isArray(a.v)&&a.v.length===(q.tx.match(/\[\[/g)||[]).length;else ok=a.v==null||typeof a.v==='string';}
  if(ok&&typeof a.s!=='number')ok=false;
  if(ok)n[k]=a;else ch=1});if(ch){S.ans=n;save()}})();
S.tmp=S.tmp||{};

/* ——— المظهر ——— */
function applyUI(){var d=document.documentElement;d.dataset.theme=S.ui.theme||'ink';d.dataset.hf=S.ui.hf||'alex';d.dataset.shape=S.ui.shape||'soft';d.dataset.motion=S.ui.motion||'full';
  var m=$('meta[name=theme-color]');if(m)m.content=getComputedStyle(d).getPropertyValue('--navy').trim()||'#13233A';}
applyUI();

/* ——— النقاط والمستويات والأوسمة ——— */
var LEVELS=[[0,'مبتدئ'],[100,'مستكشف'],[350,'مثابر'],[800,'متمكّن'],[1600,'متميّز'],[3000,'فارس الضاد']];
function level(p){var i=0;for(var k=0;k<LEVELS.length;k++)if(p>=LEVELS[k][0])i=k;var nx=LEVELS[i+1];return {i:i,name:LEVELS[i][1],next:nx?nx[1]:null,from:LEVELS[i][0],to:nx?nx[0]:null}}
var BADGES=[
 {id:'first',ic:'✦',t:'الخطوة الأولى',d:'أجبت أول سؤال'},
 {id:'ten',ic:'❿',t:'عشرة أسئلة',d:'أجبت عن عشرة أسئلة'},
 {id:'station',ic:'◉',t:'محطة مكتملة',d:'أنهيت محطة كاملة'},
 {id:'perfect',ic:'★',t:'الدرجة الكاملة',d:'محطة بلا خطأ'},
 {id:'path',ic:'⟰',t:'صاعد المرقاة',d:'أنهيت كل محطات صفّك'},
 {id:'lvl3',ic:'❂',t:'متمكّن',d:'بلغت مستوى «متمكّن»'}
];
function award(id){if(S.badges.indexOf(id)>=0)return;S.badges.push(id);save();var b=BADGES.filter(function(x){return x.id===id})[0];if(b)setTimeout(function(){toast('وسام جديد: '+b.t+' '+b.ic)},700)}
function addPts(n,el){if(!n)return;S.pts=Math.round(S.pts+n);save();var e=$('#ptsNum');e.textContent=ar(S.pts);var p=e.parentNode;p.classList.remove('bump');void p.offsetWidth;p.classList.add('bump');
  if(el)sparks(el);if(level(S.pts).i>=3)award('lvl3');}
function sparks(el){if(S.ui.motion==='calm')return;var r=el.getBoundingClientRect();for(var i=0;i<7;i++){var s=document.createElement('span');s.className='spark';s.textContent='✦';s.style.left=(r.left+r.width/2)+'px';s.style.top=(r.top+r.height/2)+'px';var a=Math.random()*6.28,d=40+Math.random()*50;s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d+'px');document.body.appendChild(s);setTimeout(s.remove.bind(s),1000)}}
var tt;function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('show')},2600)}

/* ——— بنية البيانات ——— */
function exam(g){return G[g]&&G[g].exams[0]}
function qid(g,pi,qi){return g+':'+pi+':'+qi}
function partStat(g,pi){var e=exam(g),p=e.parts[pi],n=p.qs.length,done=0,sc=0,mx=0,tot=0;p.qs.forEach(function(q,qi){var a=S.ans[qid(g,pi,qi)];tot+=q.m;if(a)done++;if(q.free)return;mx+=q.m;if(a)sc+=a.s*q.m});return {n:n,done:done,sc:r1(sc),mx:r1(mx),tot:r1(tot),pct:n?done/n:0}}
function gradeStat(g){var e=exam(g),n=0,d=0;e.parts.forEach(function(p,pi){var s=partStat(g,pi);n+=s.n;d+=s.done});return {n:n,done:d,pct:n?d/n:0}}
function totalAnswered(){return Object.keys(S.ans).length}

/* ——— التوجيه ——— */
var view=$('#view'), timerId=null;
function go(h){location.hash=h}
function route(){clearInterval(timerId);if(EX&&EX.live){saveDraft();EX.live=false}var h=location.hash.replace(/^#\/?/,'').split('/');var r=h[0]||'';
  $$('[data-nav]').forEach(function(a){a.classList.toggle('on',a.dataset.nav===(r||'home')||(r==='g'&&a.dataset.nav==='grade'))});
  if(r==='grade'){if(S.grade)return go('#/g/'+S.grade);return render(pickGrade())}
  if(r==='g'){var g=+h[1];if(!G[g])return go('#/');if(S.grade!==g){S.grade=g;save()}navName();
    if(h[2]==='p')return render(playPart(g,+h[3]));
    if(h[2]==='exam')return go('#/g/'+g);
    return render(gradePage(g,h[2]||'path'))}
  if(r==='me')return render(mePage());
  if(r==='guide')return render(guidePage());
  if(r==='about')return render(aboutPage());
  render(home());}
function render(html){view.innerHTML=html;view.classList.remove('fade');void view.offsetWidth;view.classList.add('fade');window.scrollTo(0,0);bind()}
function navName(){var a=$('#navGrade');if(a)a.textContent=S.grade?('الصف '+ORD[S.grade]):'صفّي'}
addEventListener('hashchange',route);
addEventListener('pagehide',function(){if(EX&&!EX.sub)saveDraft()});document.addEventListener('visibilitychange',function(){if(document.hidden&&EX&&!EX.sub)saveDraft()});

/* ——— حلقة التقدم ——— */
function ring(p,label){var C=2*Math.PI*16,o=C*(1-p);return '<svg class="ring" viewBox="0 0 40 40"><circle class="bg" cx="20" cy="20" r="16"/><circle class="fg" cx="20" cy="20" r="16" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+o.toFixed(1)+'" transform="rotate(-90 20 20)"/><text x="20" y="24" text-anchor="middle">'+label+'</text></svg>'}

/* ——— الرئيسة ——— */
function home(){
  var nq=0,nl=0;GRADES.forEach(function(g){gradeStat(g);nq+=exam(g).parts.reduce(function(a,p){return a+p.qs.length},0);nl+=(LIB[g]||[]).length});
  return '<section class="hero"><div><span class="kick">مبادرة في اللغة العربية · الصفوف ٥–١٢</span>'+
  '<h1>مِرقاة <em>الضاد</em></h1>'+
  '<p class="lead">مواصفات الورقة الامتحانية في اللغة العربية ونماذج اختبارية تفاعلية من امتحانات الوزارة. اختر صفّك، واصعد محطات المسار، واجمع النقاط مع كل إجابة.</p>'+
  '<div class="cta"><a class="btn gold" href="#/'+(S.grade?'g/'+S.grade:'grade')+'">'+(S.grade?'أكمل مسار الصف '+ORD[S.grade]:'اختر صفّك وابدأ')+' ←</a><a class="btn line" href="#/guide">دليل أولياء الأمور</a></div>'+
  '<div class="who"><span class="av">س</span><span><b>أ. سالم بن عبدالله الهنائي</b>معلم أول لغة عربية · مدرسة أبو الدرداء للبنين (٥–١٢)<br>المديرية العامة للتعليم بمحافظة الظاهرة</span></div></div>'+
  '<div class="stack" aria-hidden="true">'+sheet('الصف العاشر','٦٠')+sheet('الصف الثامن','٤٠')+sheet('الصف الثاني عشر','٧٠',1)+'</div></section>'+
  '<div class="stats"><div class="stat" data-n="٨"><b>'+ar(8)+'</b><span>صفوف من الخامس إلى الثاني عشر</span></div><div class="stat" data-n="'+ar(nq)+'"><b>'+ar(nq)+'</b><span>سؤالًا تفاعليًّا من الامتحانات الرسمية</span></div><div class="stat" data-n="'+ar(nl)+'"><b>'+ar(nl)+'</b><span>ورقة رسمية في الأرشيف للتنزيل</span></div><div class="stat" data-n="✦"><b>'+ar(S.pts)+'</b><span>نقطة جمعتها حتى الآن</span></div></div>'+
  '<section class="sec"><div class="sec-h"><div><div class="eyebrow">الخطوة الأولى</div><h2>اختر صفّك</h2></div><p>يُحفظ اختيارك على جهازك، ويمكنك تغييره متى شئت.</p></div>'+gradeGrid()+'</section>'+
  '<section class="sec"><div class="sec-h"><div><div class="eyebrow">كيف تعمل المنصة</div><h2>ثلاث درجات في المرقاة</h2></div></div><div class="how">'+
  '<div class="card"><span class="n">١</span><h3>اعرف المواصفات</h3><p>لكل صف بطاقة تبيّن مجموع الدرجات والزمن، وتوزيع الدرجات على الأسئلة، والمخرجات التي يقيسها كل سؤال ومستوياتها، كما وردت في وثيقة التقويم الرسمية.</p></div>'+
  '<div class="card"><span class="n">٢</span><h3>تدرّب محطةً محطة</h3><p>كل محطة جزء من الورقة الامتحانية بنصّه الأصلي وأسئلته. الاختيار من متعدد يُصحَّح فورًا، والأسئلة المقالية تقارن إجابتك فيها بالإجابة النموذجية.</p></div>'+
  '<div class="card"><span class="n">٣</span><h3>تابع تقدّمك</h3><p>تُحسب لك النقاط مع كل إجابة، وتظهر درجتك في كل محطة، وتنال الأوسمة كلما أتممت محطةً أو مسارًا.</p></div></div></section>';
}
function sheet(t,m,front){return '<div class="sheet"><h4>امتحان اللغة العربية</h4><div class="sub">'+t+' · الفصل الدراسي الأول</div>'+
  [1,2,3,4,5,6].map(function(i){var f=(i*7+m.length)%4;return '<div class="q">'+ar(i)+'. <span class="bub">'+[0,1,2,3].map(function(k){return '<i'+(k===f?' class="f"':'')+'></i>'}).join('')+'</span></div>'}).join('')+
  (front?'<div class="stamp"><span><b>'+m+'</b>درجة</span></div>':'')+'</div>'}
function gradeGrid(){return '<div class="grades">'+GRADES.map(function(g){var d=G[g],st=gradeStat(g);
  return '<a class="gcard'+(S.grade===g?' on':'')+'" href="#/g/'+g+'">'+ring(st.pct,ar(Math.round(st.pct*100))+'٪')+'<div class="stage">'+(g<=9?'التعليم الأساسي':'التعليم ما بعد الأساسي')+'</div><div class="num">'+ar(g)+'</div><div class="nm">الصف '+ORD[g]+'</div><div class="meta">'+ar(d.total)+' درجة، '+esc(d.time||'')+'</div></a>'}).join('')+'</div>'}
function pickGrade(){return '<div class="sec-h"><div><div class="eyebrow">صفّي</div><h2>اختر صفّك الدراسي</h2></div></div>'+gradeGrid()}

/* ——— صفحة الصف ——— */
function gradePage(g,tab){var d=G[g],e=exam(g),st=gradeStat(g);
  var h='<section class="ghead"><div><div class="eyebrow" style="color:var(--gold2)">مواصفات الورقة الامتحانية · '+(g===12?'دبلوم التعليم العام':'الفصل الدراسي الأول')+'</div><h1>اللغة العربية · الصف '+ORD[g]+'</h1>'+
  '<div class="gsel">'+GRADES.map(function(x){return '<a href="#/g/'+x+'"'+(x===g?' class="on"':'')+'>'+ar(x)+'</a>'}).join('')+'</div></div>'+
  '<div class="kpis"><div class="kpi"><b>'+ar(d.total)+'</b><span>درجة</span></div><div class="kpi"><b>'+esc(d.time||'—')+'</b><span>زمن الامتحان</span></div>'+(d.pages?'<div class="kpi"><b>'+ar(d.pages)+'</b><span>صفحات</span></div>':'')+'<div class="kpi"><b>'+ar(Math.round(st.pct*100))+'٪</b><span>تقدّمك</span></div></div></section>'+
  '<div class="tabs" role="tablist"><button data-tab="path"'+(tab==='path'?' class="on"':'')+'>مسار التقدّم</button><button data-tab="spec"'+(tab==='spec'?' class="on"':'')+'>المواصفات</button><button data-tab="arch"'+(tab==='arch'?' class="on"':'')+'>أرشيف الامتحانات</button></div><div id="tabBody">';
  h+= tab==='spec'?specTab(g):tab==='arch'?archTab(g):pathTab(g);
  return h+'</div>';}
function specTab(g){var d=G[g],tot=d.spec.reduce(function(a,s){return a+s.m},0);
  var bar='<div class="bar">'+d.spec.map(function(s,i){return '<span style="flex-grow:'+s.m+';background:var('+SCOL[i%6]+')" title="'+esc(s.t)+'">'+ar(s.m)+'</span>'}).join('')+'</div>';
  var leg='<div class="legend">'+d.spec.map(function(s,i){return '<span><i style="background:var('+SCOL[i%6]+')"></i>'+esc(s.t)+' ('+ar(s.m)+')</span>'}).join('')+'</div>';
  return '<div class="card"><h2 style="font-size:20px">توزيع الدرجات على أسئلة الورقة</h2>'+bar+leg+'</div>'+
  '<div class="specs">'+d.spec.map(function(s,i){
    var o=s.out||[],ob=0,es=0;o.forEach(function(r){ob+=r[1]||0;es+=r[2]||0});
    var tb=o.length?'<div class="qtw"><table class="otbl"><thead><tr><th>المخرج</th><th>موضوعي</th><th>مقالي</th><th>المستوى</th></tr></thead><tbody>'+o.map(function(r){return '<tr><td>'+esc(r[0])+'</td><td>'+(r[1]?ar(r[1]):'–')+'</td><td>'+(r[2]?ar(r[2]):'–')+'</td><td>'+esc(r[3])+'</td></tr>'}).join('')+'</tbody><tfoot><tr><td>المجموع</td><td>'+(ob?ar(ob):'–')+'</td><td>'+(es?ar(es):'–')+'</td><td>'+mN(ob+es)+'</td></tr></tfoot></table></div>':'';
    return '<div class="spec" style="--c:var('+SCOL[i%6]+')"><div class="mk"><span><b>'+ar(s.m)+'</b><small>درجة</small></span></div><h3>'+esc(s.t)+' <small>'+esc(s.q||'')+'</small></h3><p>'+esc(s.d)+'</p>'+tb+(s.n?'<p class="sn">'+esc(s.n)+'</p>':'')+'</div>'}).join('')+'</div>'+
  '<div class="note">الأعداد في الجداول درجات. «موضوعي» أي اختيار من متعدد بأربعة بدائل، و«مقالي» أي إجابة يكتبها الطالب.</div>'+
  (d.note?'<div class="note">'+esc(d.note)+'</div>':'')+
  '<div class="note">المصدر: مواصفات الورقة الامتحانية النهائية في «وثيقة تقويم تعلّم الطلبة في مادة اللغة العربية للصفوف (٥–١٢)» الصادرة عن وزارة التعليم، للفصلين الدراسيين وللدورين الأول والثاني. والمرجع النهائي ما تعلنه الوزارة والمعلم.</div>';}
function archTab(g){var L=LIB[g]||[];if(!L.length)return '<p class="empty">لا توجد ملفات.</p>';var by={},ys=[];L.forEach(function(x){if(!by[x.y]){by[x.y]=[];ys.push(x.y)}by[x.y].push(x)});
  return '<p style="color:var(--ink2);margin-top:0">أوراق الامتحانات الرسمية ونماذج إجاباتها من مكتبة «زاويتي» بوزارة التعليم، تُفتح في موقع الوزارة.</p><div class="arch">'+ys.map(function(y){return '<div class="yr">العام الدراسي '+ar(y)+'</div>'+by[y].map(function(x){return '<a href="'+esc(x.u)+'" target="_blank" rel="noopener"><span class="pdf">PDF</span><span><b>'+esc(x.t)+'</b><small>الفصل الدراسي '+esc(x.s)+'، '+ar(x.y)+'</small></span></a>'}).join('')}).join('')+'</div>';}
function pathTab(g){var e=exam(g),cur=-1,html='';
  e.parts.forEach(function(p,pi){var s=partStat(g,pi);if(cur<0&&s.done<s.n)cur=pi});
  html+='<p style="color:var(--ink2);margin-top:0;text-align:center">أسئلة المسار من امتحان '+esc(ar(e.t).replace(/ · /g,'، '))+'.</p><div class="path">';
  e.parts.forEach(function(p,pi){var s=partStat(g,pi),done=s.done===s.n;
    html+='<div class="station'+(done?' done':'')+(pi===cur?' cur':'')+'"><a class="dot" href="#/g/'+g+'/p/'+pi+'" aria-label="المحطة '+ar(pi+1)+'"><span>'+(done?'✓':ar(pi+1))+'</span></a><a class="sbox" href="#/g/'+g+'/p/'+pi+'"><div class="m"><span class="tag" style="color:var(--gold);font-weight:800">'+(SECI[p.k]||'')+' '+esc(secN(p.k,g))+'</span><span>'+qN(s.n)+'، '+mN(s.tot)+'</span></div><h3>'+esc(p.title)+'</h3><div class="m"><span>'+(s.done?('أجبت عن '+ar(s.done)+' من '+ar(s.n)+'، ودرجتك '+ar(s.sc)+' من '+ar(s.mx)):'لم تبدأ بعد')+'</span></div><div class="prog"><i style="width:'+Math.round(s.pct*100)+'%"></i></div></a></div>';});
  html+='</div>';
  return html;}

/* ——— عرض النص ——— */
function textHTML(p){var h='<h2>'+esc(p.title)+'</h2>';
  if(p.text)h+=p.text.map(function(t,i){return '<p class="para">'+(p.text.length>1?'<span class="pn">'+ar(i+1)+'</span>':'')+esc(t)+'</p>'}).join('');
  if(p.quran)h+='<div class="quran">'+esc(p.quran)+'</div>';
  if(p.poem)h+='<div class="poem">'+p.poem.map(function(b,i){return '<div class="bt"><span class="bn">'+(p.vl?LET[i]:ar(i+1))+'</span><span>'+esc(b[0])+'</span><span>'+esc(b[1]||'')+'</span></div>'}).join('')+'</div>';
  if(p.gloss)h+='<div class="gloss"><b>إضاءة: </b>'+esc(p.gloss)+'</div>';
  if(p.cite)h+='<div class="cite">'+esc(p.cite)+'</div>';
  return h;}
function hasText(p){return !!(p.text||p.quran||p.poem)}

/* ——— بطاقات الأسئلة ——— */
var PUN=['،','؛',':','.','؟','!','«','»','(',')','-'];
function qCard(g,pi,qi,q,n,mode){var id=qid(g,pi,qi),a=mode==='exam'?null:S.ans[id];
  var h='<div class="qc" id="q-'+pi+'-'+qi+'" data-pi="'+pi+'" data-qi="'+qi+'"><div class="qh"><span class="qn">'+ar(n)+'</span><div class="qt">'+(q.memo?'<span class="tag">من المحفوظ: </span>':'')+rich(q.q)+'</div><span class="qm">'+mN(q.m)+'</span></div>';
  var tin=q.t==='open'&&tblIn(q.tbl);
  if(q.tbl)h+=tblHTML(q.tbl,tin);
  if(q.t==='mcq'){var long=q.o.some(function(o){return o.length>34});h+='<div class="opts'+(long?'':' c2')+'">'+q.o.map(function(o,i){return '<button type="button" class="opt" data-o="'+i+'"><span class="b">'+LET[i]+'</span><span>'+rich(o)+'</span></button>'}).join('')+'</div><div class="fb"></div>';}
  else if(q.t==='fill'){var opts=PUN.slice();var k=0;h+='<div class="ftx">'+esc(q.tx).replace(/\[\[(.+?)\]\]/g,function(_,c){return '<select data-k="'+(k++)+'" data-c="'+c+'" aria-label="علامة ترقيم"><option value="">؟</option>'+opts.map(function(o){return '<option>'+o+'</option>'}).join('')+'</select>'})+'</div>'+(mode==='exam'?'':'<div class="row"><button type="button" class="btn sm" data-act="fill">تحقّق</button></div>')+'<div class="fb"></div>';}
  else {
    if(q.items)h+=q.items.map(function(it,i){return '<div class="sub"><div class="sc"><span class="sl">'+LET[i]+'</span><span>'+rich(it.c)+'</span></div><textarea class="ta sm" placeholder="'+esc(it.ph||'اكتب إجابتك هنا')+'"></textarea><div class="smd"></div></div>'}).join('');
    else if(tin)h+='<p class="tnote">اكتب في خانات الجدول (اختياري)، ثم قارن جدولك بالإجابة النموذجية.</p>';
    else h+='<textarea class="ta" placeholder="'+(q.free?'اكتب رأيك أو مقترحك هنا (اختياري)':'اكتب إجابتك هنا (اختياري)، ثم قارنها بالإجابة النموذجية')+'"></textarea>';
    h+=(mode==='exam'?'':'<div class="row"><button type="button" class="btn sm" data-act="reveal">'+(q.free?'أظهر إجابة مقترحة':q.items?'أظهر الإجابات النموذجية':'أظهر الإجابة النموذجية')+'</button></div>')+'<div class="mdl"></div>';}
  return h+'</div>';}
function fillTa(card,v){var vs=String(v).split('\u0001');$$('.ta',card).forEach(function(t,i){t.value=vs[i]||''})}
function restore(card,g,pi,qi,q){var id=qid(g,pi,qi),a=S.ans[id];if(!a){if(q.t==='open'&&S.tmp[id])fillTa(card,S.tmp[id]);return}
  if(q.t==='mcq')showMcq(card,q,a.v,false);
  else if(q.t==='fill')showFill(card,q,a.v,false);
  else {if(a.v)fillTa(card,a.v);showModel(card,q,a.s,false,g,pi,qi);}}
function showMcq(card,q,v,anim){$$('.opt',card).forEach(function(b,i){b.disabled=true;if(i===q.a)b.classList.add('right');else if(i===v)b.classList.add('wrong')});
  var ok=v===q.a,fb=$('.fb',card);card.classList.add(ok?'ok':'bad');fb.className='fb show '+(ok?'ok':'bad');fb.textContent=ok?pick(['أحسنت! إجابة صحيحة.','إجابة موفّقة.','صحيح، بارك الله فيك.']):'الإجابة الصحيحة: ('+LET[q.a]+') '+q.o[q.a];}
function showFill(card,q,v,anim){var sel=$$('select',card),c=0;sel.forEach(function(s,i){s.value=v[i]||'';s.disabled=true;var ok=s.value===s.dataset.c;if(ok)c++;s.classList.add(ok?'right':'wrong');if(!ok){s.title='الصحيح: '+s.dataset.c}});
  var fb=$('.fb',card),all=c===sel.length;card.classList.add(all?'ok':c?'part':'bad');fb.className='fb show '+(all?'ok':'bad');
  fb.textContent=all?'كل العلامات في مواضعها. أحسنت!':'أصبت '+ar(c)+' من '+ar(sel.length)+'. الصحيح بالترتيب: '+sel.map(function(s){return s.dataset.c}).join('  ');
  var b=$('[data-act=fill]',card);if(b)b.remove();}
function showModel(card,q,rated,anim,g,pi,qi){var m=$('.mdl',card);var b=$('[data-act=reveal]',card);if(b)b.parentNode.remove();
  if(q.items)$$('.sub',card).forEach(function(x,i){$('.smd',x).innerHTML='<div class="model"><span class="h">الإجابة النموذجية</span>'+rich(q.items[i].ans)+'</div>'});
  var body=q.items?'':'<div class="model"><span class="h">'+(q.free?'إجابة مقترحة للاستئناس':'الإجابة النموذجية')+'</span>'+(q.anst?tblHTML(q.anst):'')+rich(q.ans||'')+'</div>';
  m.innerHTML=body+(q.free?'<p class="freen">سؤال مفتوح: تُقبل كل إجابة مناسبة معلّلة، لذلك لا يُقيَّم هنا ولا يدخل في درجتك. اعرض إجابتك على معلمك.</p>':'<div class="rate"><span>قيّم إجابتك بصدق:</span><button type="button" data-r="1">أصبت كلها</button><button type="button" data-r="0.5">أصبت بعضها</button><button type="button" data-r="0">لم أُصب</button></div>');
  if(q.free){card.classList.add('seen');return}
  if(rated!=null&&rated!==undefined){markRate(card,rated)}}
function taVal(c){return $$('.ta',c).map(function(t){return t.value.trim()}).join('\u0001').slice(0,900)}
function doReveal(c,q,g,pi,qi){showModel(c,q,null,true);if(q.free)record(g,pi,qi,q,0,taVal(c),c);else bindRate(c,q,g,pi,qi)}
function markRate(card,r){$$('.rate button',card).forEach(function(b){b.classList.toggle('on',+b.dataset.r===r)});card.classList.remove('ok','bad','part');card.classList.add(r===1?'ok':r===0?'bad':'part')}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
/* s الدرجة المعروضة، v الإجابة التي نالتها، b أعلى درجة صُرفت نقاطها (فلا تُصرف مرتين) */
function record(g,pi,qi,q,s,v,el){var id=qid(g,pi,qi),o=S.ans[id],first=!o,best=first?0:(o.b!=null?o.b:o.s);
  /* الاختيار والترقيم: تبقى أفضل محاولة مع إجابتها. المقالي: آخر تقييم للطالب هو المعتمد */
  var keep=!first&&q.t!=='open'&&s<o.s;
  S.ans[id]=keep?{s:o.s,v:o.v,b:best}:{s:s,v:v,b:Math.max(best,s)};if(S.tmp[id])S.tmp[id]=null;save();
  var gain=0;if(first){gain=Math.round(10*q.m*s)+2;}else if(s>best&&q.t==='open'){gain=Math.round(10*q.m*(s-best))}
  if(gain)addPts(gain,el);
  if(totalAnswered()>=1)award('first');if(totalAnswered()>=10)award('ten');
  checkPart(g,pi,first);updateBar(g,pi);}
function checkPart(g,pi,first){var s=partStat(g,pi);if(s.done!==s.n)return;if(first){var bonus=20,perfect=s.sc>=s.mx;if(perfect)bonus+=20;addPts(bonus);award('station');if(perfect)award('perfect');
  setTimeout(function(){toast(perfect?'محطة كاملة بلا خطأ! +'+ar(bonus)+' نقطة':'أنهيت المحطة! +'+ar(bonus)+' نقطة')},300);
  var gs=gradeStat(g);if(gs.done===gs.n)award('path');}
  var nb=$('#nextBox');if(nb){nb.innerHTML=nextHTML(g,pi);bindNext()}}
function updateBar(g,pi){var s=partStat(g,pi),b=$('#pbar');if(!b)return;$('.prog i',b).style.width=Math.round(s.pct*100)+'%';$('.cnt',b).textContent=pbTxt(s);}
function pbTxt(s){return 'أجبت عن '+ar(s.done)+' من '+ar(s.n)+'، ودرجتك '+ar(s.sc)+' من '+ar(s.mx)}
function nextHTML(g,pi){var e=exam(g),last=pi+1>=e.parts.length;var s=partStat(g,pi);
  return '<div class="card" style="text-align:center"><h3>'+(s.done===s.n?'أنهيت هذه المحطة: '+ar(s.sc)+' من '+ar(s.mx):'تابع الإجابة لإكمال المحطة')+'</h3><div class="row" style="justify-content:center">'+(last?'<a class="btn gold" href="#/g/'+g+'">العودة إلى المسار</a>':'<a class="btn gold" href="#/g/'+g+'/p/'+(pi+1)+'">المحطة التالية ←</a><a class="btn line" href="#/g/'+g+'">المسار</a>')+(s.done?'<button type="button" class="btn line" data-act="retry">أعد المحاولة</button>':'')+'</div><p style="font-size:13px;color:var(--ink2);margin:.6em 0 0">النقاط تُحسب في المحاولة الأولى لكل سؤال، والإعادة للتدريب.</p></div>';}

/* ——— مشغّل المحطة ——— */
var CUR=null;
function playPart(g,pi){var e=exam(g),p=e.parts[pi];if(!p)return home();CUR={g:g,pi:pi,mode:'part'};var s=partStat(g,pi);
  var h='<div class="crumb"><a href="#/g/'+g+'">الصف '+ORD[g]+'</a><span>›</span><span>المحطة '+ar(pi+1)+' من '+ar(e.parts.length)+'</span><span>›</span><span>'+esc(secN(p.k,g))+'</span></div>'+
  '<div class="pbar" id="pbar"><span class="cnt">'+pbTxt(s)+'</span><div class="prog"><i style="width:'+Math.round(s.pct*100)+'%"></i></div></div>';
  var tx=hasText(p);
  h+='<div class="play'+(tx?' two':'')+'">';
  if(tx)h+='<div class="textwrap"><details class="textm" open><summary>النص</summary><div class="textp">'+textHTML(p)+'</div></details></div>';
  h+='<div><div class="qs">'+p.qs.map(function(q,qi){return qCard(g,pi,qi,q,qi+1,'part')}).join('')+'</div><div id="nextBox" style="margin-top:16px">'+nextHTML(g,pi)+'</div></div></div>';
  return h;}

/* ——— الاختبار الشامل ——— */
var EX=null;
function playExam(g){var e=exam(g),d=G[g];CUR={g:g,mode:'exam'};var dr=(S.draft||{})[g];EX={g:g,t0:Date.now()-(dr?dr.el*1000:0),sub:false,mcq:dr?JSON.parse(JSON.stringify(dr.mcq||{})):{},rate:{},dr:dr,live:true};var n=0;
  var mins=/ثلاث/.test(d.time||'')?180:/ساعتان/.test(d.time||'')?120:90;EX.lim=mins*60;
  var h='<div class="crumb"><a href="#/g/'+g+'">الصف '+ORD[g]+'</a><span>›</span><span>الاختبار الشامل</span></div>'+
  '<div class="card" style="margin-bottom:14px"><h2 style="font-size:22px">امتحان اللغة العربية · الصف '+ORD[g]+'</h2><p style="margin:0;color:var(--ink2)">'+esc(e.t)+'. الزمن '+esc(d.time||'')+'، والدرجة الكلية للورقة '+ar(d.total)+'. أجب عن الأسئلة كلها ثم اضغط «سلّم الورقة» لترى التصحيح.</p></div>'+
  (dr?'<div class="note" style="margin:0 0 12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:space-between"><span>أكمل من حيث توقفت: إجاباتك السابقة محفوظة، والوقت يكمل من حيث وقف.</span><button type="button" class="btn line sm" data-act="fresh">ابدأ من جديد</button></div>':'')+'<div class="pbar" id="xbar"><span class="timer" id="timer">'+fmt(EX.lim-(dr?dr.el:0))+'</span><div class="prog"><i style="width:0"></i></div><span class="cnt"></span></div>';
  e.parts.forEach(function(p,pi){h+='<section class="sec" style="margin:18px 0"><div class="sec-h"><div><div class="eyebrow">السؤال '+ar(pi+1)+' · '+esc(SECN[p.k]||'')+'</div><h2 style="font-size:20px">'+esc(p.title)+'</h2></div></div>';
    if(hasText(p))h+='<details class="textm" open style="margin-bottom:12px"><summary>النص</summary><div class="textp">'+textHTML(p)+'</div></details>';
    h+='<div class="qs">'+p.qs.map(function(q,qi){n++;return qCard(g,pi,qi,q,n,'exam')}).join('')+'</div></section>';});
  h+='<div class="card" id="exEnd" style="text-align:center"><button type="button" class="btn gold" data-act="submit">سلّم الورقة ✓</button></div><div id="exSum"></div>';
  return h;}
function fmt(s){s=Math.max(0,s|0);var m=Math.floor(s/60),x=s%60;return ar((m<10?'0':'')+m)+':'+ar((x<10?'0':'')+x)}
function saveDraft(){if(!EX||EX.sub||!EX.live)return;var f={},o={},any=Object.keys(EX.mcq).length;$$('#view .qc').forEach(function(c){var q=qOf(c);if(q.t==='fill'){var v=$$('select',c).map(function(x){return x.value});if(v.some(Boolean)){f[c.id]=v;any++}}else if(q.t==='open'){var t=$('.ta',c).value;if(t.trim()){o[c.id]=t.slice(0,1500);any++}}});
  if(!any)return;S.draft=S.draft||{};S.draft[EX.g]={el:Math.round((Date.now()-EX.t0)/1000),mcq:EX.mcq,fill:f,open:o,ts:Date.now()};save()}
function dropDraft(g){if(S.draft&&S.draft[g]){S.draft[g]=null;save()}}
function restoreDraft(){var d=EX.dr;if(!d)return;$$('#view .qc').forEach(function(c){var v=d.mcq&&d.mcq[c.id];if(v!=null){var b=$$('.opt',c)[v];if(b)b.classList.add('sel')}if(d.fill&&d.fill[c.id])$$('select',c).forEach(function(x,i){x.value=d.fill[c.id][i]||''});if(d.open&&d.open[c.id])$('.ta',c).value=d.open[c.id]})}
function exProgress(){saveDraft();var tot=0,dn=0;$$('#view .qc').forEach(function(c){tot++;var q=qOf(c);if(q.t==='mcq'?EX.mcq[c.id]!=null:q.t==='fill'?$$('select',c).every(function(s){return s.value}):$('.ta',c).value.trim())dn++});
  var b=$('#xbar');if(b){$('.prog i',b).style.width=Math.round(dn/tot*100)+'%';$('.cnt',b).textContent=ar(dn)+' / '+ar(tot)}}
function qOf(c){var e=exam(CUR.g);return e.parts[+c.dataset.pi].qs[+c.dataset.qi]}
function submitExam(){if(EX.sub)return;EX.sub=true;clearInterval(timerId);dropDraft(EX.g);EX.used=Math.round((Date.now()-EX.t0)/1000);
  $$('#view .qc').forEach(function(c){var q=qOf(c);if(q.t==='mcq'){var v=EX.mcq[c.id];showMcq(c,q,v==null?-1:v);if(v==null)$('.fb',c).textContent='لم تُجب. '+$('.fb',c).textContent}
    else if(q.t==='fill'){showFill(c,q,$$('select',c).map(function(s){return s.value}))}
    else {$('.ta',c).readOnly=true;showModel(c,q,null)}});
  $('#exEnd').remove();exSummary();toast('سُلّمت الورقة. قيّم إجاباتك المقالية لتكتمل درجتك.');
  var first=$('#view .qc .rate');if(first)first.closest('.qc').scrollIntoView({behavior:'smooth',block:'center'});}
function exScore(){var e=exam(EX.g),by={},tot=0,mx=0,pend=0;
  $$('#view .qc').forEach(function(c){var q=qOf(c),p=e.parts[+c.dataset.pi],k=p.k,s=0;
    if(q.t==='mcq')s=EX.mcq[c.id]===q.a?1:0;
    else if(q.t==='fill'){var sel=$$('select',c);s=sel.filter(function(x){return x.value===x.dataset.c}).length/sel.length}
    else {var r=EX.rate[c.id];if(r==null){pend++;r=0}s=r}
    by[k]=by[k]||{s:0,m:0};by[k].s+=s*q.m;by[k].m+=q.m;tot+=s*q.m;mx+=q.m});
  return {by:by,tot:r1(tot),mx:mx,pend:pend};}
function exSummary(){var r=exScore(),g=EX.g,pct=r.mx?r.tot/r.mx:0;
  var h='<div class="card sum fade" style="margin-top:18px"><div class="score"><div class="big">'+ar(r.tot)+'<small> / '+ar(r.mx)+'</small></div><div><b>'+(pct>=.9?'ممتاز، مستوى رفيع!':pct>=.75?'جيد جدًا، واصل!':pct>=.5?'جيد، وبقي القليل.':'بداية، والتدريب يصنع الفرق.')+'</b><br><span style="color:var(--ink2);font-size:14px">الزمن المستغرق '+fmt(EX.used)+'. '+(r.pend?'بقي '+ar(r.pend)+' سؤالًا مقاليًّا لم تقيّمه.':'اكتمل التقييم.')+'</span></div></div>'+
  '<div class="brk">'+Object.keys(r.by).map(function(k,i){var b=r.by[k];return '<div class="r"><span>'+esc(SECN[k]||k)+'</span><div class="prog"><i style="width:'+Math.round(b.s/b.m*100)+'%;background:var('+SCOL[i%6]+')"></i></div><b>'+ar(r1(b.s))+' / '+ar(b.m)+'</b></div>'}).join('')+'</div>'+
  '<p style="font-size:13px;color:var(--ink2);margin:0">الدرجة محسوبة على الأسئلة المتاحة تفاعليًّا من الورقة ('+ar(r.mx)+' من '+ar(G[g].total)+')، والدرجة الرسمية للورقة '+ar(G[g].total)+'.</p>'+
  '<div class="row"><button type="button" class="btn gold" data-act="saveExam"'+(r.pend?' disabled':'')+'>احفظ النتيجة واجمع النقاط</button><a class="btn line" href="#/g/'+g+'">المسار</a></div></div>';
  $('#exSum').innerHTML=h;}
function saveExam(){var r=exScore(),g=EX.g;if(EX.saved)return;EX.saved=true;var old=S.exams[g],pct=r.mx?r.tot/r.mx:0;
  var gain=50+Math.round(Math.max(0,r.tot-(old?old.best:0))*5);
  S.exams[g]={best:Math.max(r.tot,old?old.best:0),max:r.mx,last:r.tot,n:(old?old.n:0)+1,ts:Date.now()};save();addPts(old?Math.round(Math.max(0,r.tot-old.best)*5)+10:gain,$('[data-act=saveExam]'));
  award('exam');if(pct>=.9)award('exam90');toast('حُفظت النتيجة: '+ar(r.tot)+' من '+ar(r.mx));var b=$('[data-act=saveExam]');if(b){b.disabled=true;b.textContent='حُفظت ✓'}}

/* ——— تقدّمي ——— */
function mePage(){var L=level(S.pts),pct=L.to?(S.pts-L.from)/(L.to-L.from):1;
  var h='<div class="sec-h"><div><div class="eyebrow">تقدّمي</div><h2>نقاطك وأوسمتك</h2></div><p>يُحفظ التقدّم على هذا الجهاز فقط، ولا نطلب اسمًا ولا بريدًا.</p></div>'+
  '<div class="lvl"><div class="card"><div class="score"><div class="big">'+ar(S.pts)+'<small> نقطة</small></div><div><b>المستوى: '+L.name+'</b><br><span style="color:var(--ink2);font-size:14px">'+(L.next?'بقي '+ar(L.to-S.pts)+' نقطة لمستوى «'+L.next+'»':'بلغت أعلى مستوى!')+'</span></div></div><div class="prog" style="height:10px;margin-top:12px"><i style="width:'+Math.round(pct*100)+'%"></i></div>'+
  '<div class="legend" style="margin-top:10px">'+LEVELS.map(function(l,i){return '<span style="'+(i<=L.i?'color:var(--ink);font-weight:700':'')+'">'+(i<=L.i?'✦ ':'')+l[1]+' ('+ar(l[0])+')</span>'}).join('')+'</div></div>'+
  '<div class="card"><h3 style="font-size:18px">كيف تُحسب النقاط؟</h3><ul style="margin:0;padding-inline-start:18px;color:var(--ink2);font-size:15px"><li>عشر نقاط لكل درجة تحصّلها في السؤال، ونقطتان للمحاولة.</li><li>عشرون نقطة لإنهاء محطة، وعشرون أخرى إن كانت بلا خطأ.</li><li>أسئلة الرأي والمقترحات مفتوحة، فلا تُقيَّم ولا تدخل في الدرجة، ولها نقطتا المحاولة.</li><li>النقاط تُحسب في المحاولة الأولى لكل سؤال.</li></ul></div></div>'+
  '<section class="sec"><h2 style="font-size:22px">الأوسمة</h2><div class="badges">'+BADGES.map(function(b){var got=S.badges.indexOf(b.id)>=0;return '<div class="badge'+(got?' got':'')+'"><div class="ic">'+b.ic+'</div><b>'+b.t+'</b>'+b.d+'</div>'}).join('')+'</div></section>'+
  '<section class="sec"><h2 style="font-size:22px">تقدّمك في الصفوف</h2>'+gradeGrid()+'</section>'+
  '<div class="row" style="justify-content:center"><button type="button" class="btn line sm" data-act="reset">مسح تقدّمي من هذا الجهاز</button></div>';
  return h;}

/* ——— الإرشادات ——— */
function guidePage(){return '<div class="sec-h"><div><div class="eyebrow">لأولياء الأمور والطلبة</div><h2>كيف نستعدّ لامتحان اللغة العربية؟</h2></div></div>'+
 '<div class="card prose"><p>تعرض «مِرقاة الضاد» لكل صف من الخامس إلى الثاني عشر <b>مواصفات الورقة الامتحانية</b>: مجموع الدرجات، والزمن، وتوزيع الدرجات على الأسئلة، والمخرجات التي يقيسها كل سؤال ومستوياتها كما في وثيقة التقويم الرسمية، مع <b>نموذج تفاعلي</b> من امتحان رسمي حديث، و<b>أرشيف</b> بالأوراق الرسمية ونماذج إجاباتها.</p>'+
 '<h3>خطوات مقترحة لابنكم</h3><ul><li>اختاروا الصف من الصفحة الرئيسة، واقرؤوا بطاقة المواصفات معًا قبل البدء.</li><li>محطة واحدة في الجلسة تكفي (عشرون دقيقة تقريبًا)، مع مراجعة الأخطاء بعدها.</li><li>في الأسئلة المقالية اطلبوا منه كتابة إجابته قبل إظهار النموذج، ثم يقيّم نفسه بصدق.</li><li>أسئلة الرأي والمقترحات مفتوحة: يكتب رأيه معلّلًا ثم يطّلع على الإجابة المقترحة، ويعرض ما كتب على معلمه.</li><li>قبل الامتحان بأسبوع: إعادة المحطات الأضعف، ثم حلّ ورقة كاملة من الأرشيف بوقتها.</li><li>افتحوا ورقة سابقة من الأرشيف واطبعوها للتدريب الورقي.</li></ul></div>'+
 '<section class="sec"><div class="tips">'+
 tip('📖','النصوص القرائية والمطالعة',['اقرأ النص كاملًا قبل الأسئلة، ثم ارجع إلى الفقرة المطلوبة.','المخرجات المقيسة: معالجة اللغويات، وتحديد العلاقات، وتحديد الأفكار، وتحليل المعارف والمعلومات، وإبداء الرأي، وتقديم المقترحات.','في الرأي والمقترحات اكتب جملة واضحة وعلّلها.'])+
 tip('✒','النصوص الأدبية',['المخرجات المقيسة: معالجة التراكيب، وبيان المعنى الإجمالي، وتوضيح الصور، وتحديد السمات العامة، وبيان دور العاطفة.','إذا طُلبت لفظة أو تركيب فاكتب المطلوب نفسه لا البيت كاملًا.'])+
 tip('❖','الحفظ',['اكتب المحفوظ بترتيبه كما في الكتاب.','أكثر من خطأين في البيت أو السطر يُسقط درجته.'])+
 tip('⚙','النحو والصرف',['المخرجات المقيسة: معالجة الموضوعات المقررة، والاستخراج، والإعراب، وضبط أواخر الكلمات.','في الإعراب اذكر الموقع وعلامته، وقد تأتي كلمة من موضوعات صفوف سابقة.'])+
 tip('✎','الإملاء والترقيم (٥–٧ و٩)',['المخرجات المقيسة: توظيف علامات الترقيم، ومعالجة موضوعات الإملاء المقررة.','الأسئلة مبنية على دروس الفصل الدراسي نفسه.'])+
 tip('✧','البلاغة (١٠–١٢)',['المخرج المقيس: معالجة موضوعات البلاغة المقررة في الفصل، معرفةً وتطبيقًا وتحليلًا.','تدرّب على الأسئلة المقالية التطبيقية كما تتدرّب على الاختيار من متعدد.'])+
 '</div></section><p class="note">أسماء المخرجات من وثيقة تقويم تعلّم الطلبة في مادة اللغة العربية (وزارة التعليم)، وبقية الإرشادات من إعداد المنصة للتيسير، والمرجع هو المعلم والوزارة.</p>';}
function tip(i,t,l){return '<div class="card"><h3><i>'+i+'</i>'+t+'</h3><ul>'+l.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul></div>'}
function aboutPage(){return '<div class="sec-h"><div><div class="eyebrow">عن المصادر</div><h2>ما المنقول وما المُعدّ</h2></div></div><div class="card prose">'+
 '<h3>منقول من مصادر الوزارة</h3><ul><li>بطاقات المواصفات (الدرجات، والزمن، والمخرجات ومستوياتها ونوع المفردات): من مواصفات الورقة الامتحانية النهائية في «وثيقة تقويم تعلّم الطلبة في مادة اللغة العربية للصفوف (٥–١٢)» الصادرة عن وزارة التعليم.</li><li>نصوص المحطات وأسئلتها وإجاباتها النموذجية: من امتحانات اللغة العربية الرسمية للفصل الدراسي الأول ونماذج إجاباتها (٢٠٢٣–٢٠٢٦) في مكتبة <a href="https://home.moe.gov.om/ar/zawity" target="_blank" rel="noopener">«زاويتي»</a>.</li><li>روابط الأرشيف: ملفات PDF على موقع وزارة التعليم مباشرة.</li></ul>'+
 '<h3>مُعدّ أو معدَّل في المنصة</h3><ul><li>بعض الأسئلة أُعيدت صياغتها أو عُدّلت بدائلها بعد مراجعة معلمي اللغة العربية، لتوافق المخرجات الواردة في وثيقة التقويم.</li><li>بعض الأسئلة المقالية في الأصل حُوّلت إلى اختيار من متعدد ليمكن تصحيحها آليًّا، وبعض المفردات التي يتعذّر عرضها تفاعليًّا حُذفت، لذا قد يختلف مجموع الدرجات في المحطة عن درجة السؤال في الورقة الرسمية.</li><li>أسئلة الرأي والمقترحات تُعرض لها إجابة مقترحة دون تقييم.</li><li>الإرشادات، ورسائل التشجيع، والنقاط والأوسمة.</li></ul>'+
 '<h3>الخصوصية</h3><p>لا تطلب المنصة اسمًا ولا هاتفًا ولا بريدًا، والتقدّم والنقاط محفوظة على جهاز الطالب وحده.</p></div>';}

/* ——— الربط ——— */
function bind(){
  $$('[data-tab]').forEach(function(b){b.onclick=function(){var g=CURG();history.replaceState(null,'','#/g/'+g+(b.dataset.tab==='path'?'':'/'+b.dataset.tab));$$('[data-tab]').forEach(function(x){x.classList.toggle('on',x===b)});var t=b.dataset.tab;$('#tabBody').innerHTML=t==='spec'?specTab(g):t==='arch'?archTab(g):pathTab(g);}});
  if(!CUR)return;
  var isEx=location.hash.indexOf('/exam')>0, isP=location.hash.indexOf('/p/')>0;
  if(!isEx&&!isP)return;
  var mob=matchMedia('(max-width:979px)').matches;if(isP&&mob){var dt=$('details.textm');if(dt&&dt.open&&totalPartDone())dt.open=false}
  $$('#view .qc').forEach(function(c){var q=qOf(c),pi=+c.dataset.pi,qi=+c.dataset.qi,g=CUR.g;
    if(isP)restore(c,g,pi,qi,q);
    $$('.opt',c).forEach(function(b){b.onclick=function(){var v=+b.dataset.o;
      if(isEx){if(EX.sub)return;EX.mcq[c.id]=v;$$('.opt',c).forEach(function(x){x.classList.toggle('sel',x===b)});exProgress();return}
      showMcq(c,q,v,true);record(g,pi,qi,q,v===q.a?1:0,v,b)}});
    $$('select',c).forEach(function(s){s.onchange=function(){if(isEx)exProgress()}});
    var f=$('[data-act=fill]',c);if(f)f.onclick=function(){var v=$$('select',c).map(function(s){return s.value});if(v.some(function(x){return !x})){toast('اختر علامة لكل فراغ أولًا');return}var sel=$$('select',c),ok=sel.filter(function(s){return s.value===s.dataset.c}).length;showFill(c,q,v,true);record(g,pi,qi,q,ok/sel.length,v,f.parentNode)};
    var rv=$('[data-act=reveal]',c);if(rv)rv.onclick=function(){doReveal(c,q,g,pi,qi)};
    if(isP&&S.ans[qid(g,pi,qi)]&&q.t==='open')bindRate(c,q,g,pi,qi);
    if(isP&&q.t==='open')$$('.ta',c).forEach(function(t){t.onchange=function(){var id=qid(g,pi,qi),a=S.ans[id],v=taVal(c);if(a){a.v=v}else{S.tmp[id]=v.replace(/\u0001/g,'')?v:null}save()}});
    var ta=$('.ta',c);if(ta&&isEx)ta.oninput=exProgress;});
  var sb=$('[data-act=submit]');if(sb)sb.onclick=function(){var r=exScore();var un=$$('#view .qc').filter(function(c){var q=qOf(c);return q.t==='mcq'&&EX.mcq[c.id]==null}).length;if(un&&!confirmSoft(sb,un))return;submitExam();bindExamRates()};
  if(isEx){restoreDraft();var fr=$('[data-act=fresh]');if(fr)fr.onclick=function(){if(!fr.dataset.sure){fr.dataset.sure=1;fr.textContent='متأكد؟ تُمسح إجاباتك في هذه الورقة';return}dropDraft(EX.g);route()};var tm=$('#timer'),tk=0;timerId=setInterval(function(){if(++tk%5===0)saveDraft();var left=EX.lim-(Date.now()-EX.t0)/1000;if(tm)tm.textContent=fmt(left);if(left<=0){clearInterval(timerId);toast('انتهى الوقت، سُلّمت الورقة.');submitExam();bindExamRates()}},1000);exProgress()}
  bindNext();}
function bindNext(){var r=$('[data-act=retry]');if(r)r.onclick=function(){$$('#view .qc').forEach(function(c){var q=qOf(c),n=+$('.qn',c).textContent.replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)});var t=document.createElement('div');t.innerHTML=qCard(CUR.g,+c.dataset.pi,+c.dataset.qi,q,n,'retry');c.replaceWith(t.firstChild)});
  // في الإعادة: لا نسترجع الإجابات المحفوظة، والنقاط لا تتكرر
  $$('#view .qc').forEach(function(c){var q=qOf(c),pi=+c.dataset.pi,qi=+c.dataset.qi,g=CUR.g;
    $$('.opt',c).forEach(function(b){b.onclick=function(){var v=+b.dataset.o;showMcq(c,q,v,true);record(g,pi,qi,q,v===q.a?1:0,v,b)}});
    var f=$('[data-act=fill]',c);if(f)f.onclick=function(){var v=$$('select',c).map(function(s){return s.value});if(v.some(function(x){return !x})){toast('اختر علامة لكل فراغ أولًا');return}var sel=$$('select',c),ok=sel.filter(function(s){return s.value===s.dataset.c}).length;showFill(c,q,v,true);record(g,pi,qi,q,ok/sel.length,v,f.parentNode)};
    var rv=$('[data-act=reveal]',c);if(rv)rv.onclick=function(){doReveal(c,q,g,pi,qi)};});
  window.scrollTo({top:$('.play').offsetTop-70,behavior:'smooth'});toast('محاولة جديدة للتدريب')};}
function confirmSoft(btn,un){if(btn.dataset.sure)return true;btn.dataset.sure=1;btn.textContent='بقي '+ar(un)+' سؤال اختيار بلا إجابة. اضغط مرة أخرى للتسليم';return false}
function bindRate(c,q,g,pi,qi){$$('.rate button',c).forEach(function(b){b.onclick=function(){var r=+b.dataset.r;markRate(c,r);record(g,pi,qi,q,r,taVal(c),b)}})}
function bindExamRates(){$$('#view .qc').forEach(function(c){$$('.rate button',c).forEach(function(b){b.onclick=function(){var r=+b.dataset.r;EX.rate[c.id]=r;markRate(c,r);exSummary();bindSum()}})});bindSum()}
function bindSum(){var s=$('[data-act=saveExam]');if(s)s.onclick=saveExam}
function totalPartDone(){var s=partStat(CUR.g,CUR.pi);return s.done===s.n}
function CURG(){var m=location.hash.match(/#\/g\/(\d+)/);return m?+m[1]:S.grade}
document.addEventListener('click',function(e){var r=e.target.closest('[data-act=reset]');if(!r)return;if(!r.dataset.sure){r.dataset.sure=1;r.textContent='متأكد؟ اضغط مرة أخرى للمسح';return}S.ans={};S.exams={};S.draft={};S.pts=0;S.badges=[];save();$('#ptsNum').textContent=ar(0);toast('مُسح التقدّم');route()});

/* ——— المظهر ——— */
var THEMES=[['ink','حبر وذهب','#13233A','#B98A2E'],['night','ليل المداد','#0D1726','#D9B565'],['olive','زيتونة','#2D3B28','#A8822C']];
$('#themeBtn').onclick=function(){openDlg('<div class="dlg"><button class="x" data-close aria-label="إغلاق">×</button><h3>المظهر</h3><b>الألوان</b><div class="swatches">'+THEMES.map(function(t){return '<button class="sw'+((S.ui.theme||'ink')===t[0]?' on':'')+'" data-th="'+t[0]+'"><i style="background:linear-gradient(135deg,'+t[2]+' 55%,'+t[3]+' 55%)"></i>'+t[1]+'</button>'}).join('')+'</div>'+
 '<b>خط العناوين</b><div class="seg" data-k="hf">'+[['alex','الإسكندرية'],['kufi','كوفي'],['amiri','أميري'],['tajawal','تجوال']].map(function(x){return '<button data-v="'+x[0]+'"'+((S.ui.hf||'alex')===x[0]?' class="on"':'')+'>'+x[1]+'</button>'}).join('')+'</div>'+
 '<b>شكل البطاقات</b><div class="seg" data-k="shape">'+[['sharp','حادّة'],['soft','ناعمة'],['round','مستديرة']].map(function(x){return '<button data-v="'+x[0]+'"'+((S.ui.shape||'soft')===x[0]?' class="on"':'')+'>'+x[1]+'</button>'}).join('')+'</div>'+
 '<b>الحركة</b><div class="seg" data-k="motion">'+[['full','كاملة'],['calm','هادئة']].map(function(x){return '<button data-v="'+x[0]+'"'+((S.ui.motion||'full')===x[0]?' class="on"':'')+'>'+x[1]+'</button>'}).join('')+'</div></div>');
 $$('#dlg [data-th]').forEach(function(b){b.onclick=function(){S.ui.theme=b.dataset.th;save();applyUI();$$('#dlg [data-th]').forEach(function(x){x.classList.toggle('on',x===b)})}});
 $$('#dlg .seg').forEach(function(sg){$$('button',sg).forEach(function(b){b.onclick=function(){S.ui[sg.dataset.k]=b.dataset.v;save();applyUI();$$('button',sg).forEach(function(x){x.classList.toggle('on',x===b)})}})});};
function openDlg(h){var d=$('#dlg');d.innerHTML=h;$$('[data-close]',d).forEach(function(b){b.onclick=function(){d.close()}});d.onclick=function(e){if(e.target===d)d.close()};if(d.showModal)d.showModal();else d.setAttribute('open','')}

/* ——— التثبيت ——— */
var deferred=null;addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e});
var standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;if(standalone)$('#installBtn').style.display='none';
$('#installBtn').onclick=function(){if(deferred){deferred.prompt();deferred.userChoice.then(function(){deferred=null});return}
  var ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  openDlg('<div class="dlg"><button class="x" data-close aria-label="إغلاق">×</button><h3>تثبيت «مِرقاة الضاد»</h3>'+(ios?
   '<p>على iPhone وiPad من متصفح Safari:</p><ol><li>اضغط زر المشاركة <b>⬆︎</b> أسفل الشاشة.</li><li>اختر <b>«إضافة إلى الشاشة الرئيسية»</b>.</li><li>اضغط <b>«إضافة»</b>، فتظهر الأيقونة مع تطبيقاتك.</li></ol>':
   '<p>من Chrome أو Edge:</p><ol><li>افتح القائمة <b>⋮</b> أعلى المتصفح.</li><li>اختر <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</li></ol>')+'<p style="color:var(--ink2);font-size:14px">بعد التثبيت تعمل المنصة حتى دون إنترنت، عدا روابط الأرشيف.</p></div>');};
if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});

/* ——— البدء ——— */
$('#ptsNum').textContent=ar(S.pts);navName();route();
})();
