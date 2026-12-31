/* «بوصلة مستقبلي» · الواجهة. كل الإجابات على جهاز المستخدم وحده. */
(function(){
'use strict';
var D=window.BD,P=window.PROGS,$=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
var view=$('#view'),RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function N(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];}).replace('.','٫');}
function cnt(n,one,two,few,many){return n===1?one:n===2?two:(n%100>=3&&n%100<=10)?N(n)+' '+few:N(n)+' '+many;}
function progs(n){return n===0?'لا برامج':cnt(n,'برنامج واحد','برنامجان','برامج','برنامجًا');}
function progA(n){return cnt(n,'برنامجًا واحدًا','برنامجين','برامج','برنامجًا');}
var I={next:'M14 6l-6 6 6 6',prev:'M10 6l6 6-6 6',check:'M5 12.5l4.5 4.5L19 7.5',x:'M6 6l12 12M18 6L6 18',lock:'M7 11V8a5 5 0 0110 0v3M5 11h14v9H5z',home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',comp:'M12 3a9 9 0 100 18 9 9 0 000-18zM15.5 8.5l-2 5-5 2 2-5z',fam:'M8 11a3 3 0 100-6 3 3 0 000 6zM17 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM2.500 20c0-4 2-6 5.500-6s5.500 2 5.500 6M15 15c3.500-.5 6 1.500 6 5',book:'M4 5c3-1 5.500-.5 8 1.500C14.500 4.500 17 4 20 5v14c-3-1-5.500-.5-8 1.500C9.500 18.500 7 18 4 19zM12 6.500v14',snd:'M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 010 6M19 6.500a8 8 0 010 11',mute:'M4 9v6h4l5 4V5L8 9zM17 10l4 4M21 10l-4 4',sea:'M2 9c2.500-2.500 4.500-2.500 7 0s4.500 2.500 7 0 4-2.300 6-.8M2 15c2.500-2.500 4.500-2.500 7 0s4.500 2.500 7 0 4-2.300 6-.8',sun:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300L19 19M19 5l-1.700 1.700M6.700 17.300L5 19',moon:'M20 14.500A8.500 8.500 0 019.500 4 8.500 8.500 0 1020 14.500z',print:'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z',copy:'M9 9h11v11H9zM15 9V4H4v11h5',send:'M21 4L3 11l7 3 3 7zM10 14l5-5',re:'M4 12a8 8 0 108-8c-3 0-5 1.500-6.500 3.500M5 3v5h5',search:'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5',swap:'M4 8h15l-4-4M20 16H5l4 4',plus:'M12 5v14M5 12h14',down:'M12 4v11M7 11l5 5 5-5M5 20h14',eye:'M2 12c3-5 6.500-7 10-7s7 2 10 7c-3 5-6.500 7-10 7s-7-2-10-7zM12 9a3 3 0 100 6 3 3 0 000-6z',flag:'M6 21V4h12l-3 4.500L18 13H6'};
function ic(n){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+I[n]+'"/></svg>';}
function snd(n){SND.play(n);}
function toast(t){var e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove('on');},3600);}

/* ---------- الحالة ---------- */
var K='bosla:v1',BLANK=function(){return {role:'',pre:[],preC:-1,hol:[],m11:'adv',s11:[],mode:'11',m12:'',s12:null,b80:false,e80:false,st:{},post:[],postC:-1,chg:-1,code:'',sent:false,talk:'',jid:''};};
var S=load();function load(){try{return Object.assign(BLANK(),JSON.parse(localStorage.getItem(K)||'{}'));}catch(e){return BLANK();}}
function save(){try{localStorage.setItem(K,JSON.stringify(S));}catch(e){}track();}
var INFO=Object.assign({},window.BOSLA_OWNER);try{var io0=JSON.parse(localStorage.getItem('bosla:info')||'{}');if(io0.name||io0.school)INFO=io0;}catch(e){}
function own(br){return (INFO.name?'مبادرة الأستاذة '+esc(INFO.name)+(br?'<br>':'، ')+'أخصائية التوجيه المهني':'مبادرة توعوية باختيار المواد الدراسية')+(INFO.school?'، '+esc(INFO.school):'');}
function applyInfo(o){if(o)INFO=o;$('#bSchool').textContent=INFO.school||'اختيار المواد الدراسية';$('#fOwner').innerHTML=own()+'.';$$('.own').forEach(function(e){e.innerHTML=own(1);});}

/* ---------- البرامج ---------- */
function has(g,sel){return g.of.filter(function(o){return o.some(function(x){return sel.indexOf(x)>=0;});}).length;}
function need(p,sel){var n=0;(p.g||[]).forEach(function(g){n+=Math.max(0,g.k-has(g,sel));});return n;}
function count(sel){var by={},all=0;P.forEach(function(p){if(!need(p,sel)){all++;by[p.k]=(by[p.k]||0)+1;}});return {all:all,by:by};}
var TOT={};P.forEach(function(p){TOT[p.k]=(TOT[p.k]||0)+1;});
var FACT=(function(){var el=Object.keys(D.SUB).filter(function(x){return x!=='adv'&&x!=='bas';}),V=[];
  for(var a=0;a<el.length;a++)for(var b=a+1;b<el.length;b++)for(var c=b+1;c<el.length;c++){var s=[el[a],el[b],el[c]];if(s.some(isSci)&&s.filter(isSkl).length<=1)V.push(s);}
  function reach(p,m){return V.some(function(s){return !need(p,[m].concat(s));});}
  var f={all:P.length,bas_open:0,adv_only:0,eng:TOT.eng,eng_adv:0,med:TOT.med,med_chem:0};
  P.forEach(function(p){var b=reach(p,'bas'),a=!b&&reach(p,'adv');if(b)f.bas_open++;if(a){f.adv_only++;if(p.k==='eng')f.eng_adv++;}
    if(p.k==='med'&&!need(p,['adv','bio','chem','phy'])&&need(p,['adv','bio','phy','geo']))f.med_chem++;});return f;})();
function fx(t){return t.replace(/\{\{(\w+)\}\}/g,function(_,k){return N(FACT[k]);});}
function isSci(x){return D.SCI.indexOf(x)>=0;}function isSkl(x){return D.SKL.indexOf(x)>=0;}function isLng(x){return D.LNG.indexOf(x)>=0;}

/* ---------- الضوابط ---------- */
function cur(){return S.mode==='12'?{m:S.m12||S.m11,s:S.s12||S.s11.slice()}:{m:S.m11,s:S.s11};}
function whyAdd(x,s){ /* سبب منع الإضافة أو '' */
  if(isSkl(x)&&s.some(isSkl))return 'يحق لك مادة واحدة فقط من المهارات الفردية (البند ٤).';
  if(S.mode==='12'&&S.s11.indexOf(x)<0){
    if(isSci(x))return 'لا تُختار في الثاني عشر مادة علوم لم تُدرس في الحادي عشر.';
    if(x==='it')return 'لا تُدرس تقنية المعلومات في الثاني عشر إلا إذا دُرست في الحادي عشر.';
    if(isLng(x))return 'لا تُبدأ هذه اللغة في الثاني عشر؛ يجب أن تكون قد دُرست في الحادي عشر.';
    if(x==='eng2'&&!S.e80)return 'تشترط ٨٠٪ فأعلى في اللغة الإنجليزية في الحادي عشر. فعّل الخيار إن حققتها.';}
  if(s.length>=3)return 'اخترت ثلاث مواد. ألغِ واحدة أولًا.';
  if(s.length===2&&!isSci(x)&&!s.some(isSci))return 'يجب أن تكون إحدى موادك الثلاث من مواد العلوم.';
  return '';}
function whyDrop(x,s){if(S.mode!=='12'||S.s11.indexOf(x)<0)return '';
  if(isLng(x))return 'من اختار هذه اللغة في الحادي عشر يلتزم بدراستها في الثاني عشر.';
  if(isSci(x)){var had=S.s11.filter(isSci);if(had.length===1)return 'درست مادة علوم واحدة، فتلتزم بها في الثاني عشر.';
    if(had.some(function(y){return y!==x&&s.indexOf(y)<0;}))return 'يمكنك تغيير مادة علوم واحدة فقط، وقد غيّرت واحدة.';}
  return '';}
function whyMath(m){return S.mode==='12'&&S.m11==='bas'&&m==='adv'&&!S.b80?'يشترط الانتقال إلى المتقدمة ٨٠٪ فأعلى في الرياضيات الأساسية. فعّل الخيار إن حققتها.':'';}

/* ---------- محطات الرحلة ---------- */
var STN=[['pre','صور','ما أعرفه الآن','ستة أسئلة قصيرة قبل أن تبدأ',[59.53,22.57]],['me','قريات','ميولي','أنشطة تكشف ما تميل إليه',[58.92,23.26]],
 ['sim','مسقط','موادي','اختر موادك وشاهد ما تفتحه',[58.60,23.62]],['cases','صحار','مواقف وقرارات','ثلاثة طلبة ينتظرون نصيحتك',[56.75,24.36]],['decide','خصب','قراري','ما تغيّر، وبطاقة تناقشها مع أسرتك',[56.25,26.18]]];
function preDone(){return S.pre.length===6&&S.preC>=0&&S.pre.every(function(x){return x>=0;});}
function postDone(){return S.post.length===6&&S.postC>=0&&S.chg>=0&&S.post.every(function(x){return x>=0;});}
function holDone(){return S.hol.length===18&&S.hol.every(function(x){return x>=0;});}
function simDone(){var c=cur();return c.s.length===3&&c.s.some(isSci);}
function casesDone(){return D.ST.filter(function(c){return (S.st[c.id]||[]).length===c.s.length;}).length;}
function done(k){return {pre:preDone,me:holDone,sim:simDone,cases:function(){return casesDone()===3;},decide:postDone}[k]();}
/* عدّاد الزوار: لا اسم ولا إجابات. معرّف عشوائي والمحطة والفئة، مرة واحدة لكل منها */
function rid(){var s='',b=crypto.getRandomValues(new Uint8Array(12));for(var i=0;i<12;i++)s+='0123456789abcdefghijklmnopqrstuv'[b[i]&31];return s;}
var VT=(function(){try{return Object.assign({dev:'',q:{},ok:[]},JSON.parse(localStorage.getItem('bosla:vis')||'{}'));}catch(e){return {dev:'',q:{},ok:[]};}})();
function vOn(){var f=false;try{f=!!localStorage.getItem('bosla:vt');}catch(e){}return CLOUD.on&&!CLOUD.signed()&&(f||!(navigator.webdriver||/^(localhost|127\.)/.test(location.hostname)));}
function vSave(){try{localStorage.setItem('bosla:vis',JSON.stringify(VT));}catch(e){}}
function visit(id,k,r){if(!vOn()||VT.q[id]||VT.ok.indexOf(id)>=0)return;if(Object.keys(VT.q).length>40)return;VT.q[id]=[k,r];vSave();vSend(id);}
var VF={};
function vSend(id){var v=VT.q[id];if(VF[id])return;VF[id]=1;CLOUD.visit(id,v[0],v[1]).then(function(){delete VT.q[id];VT.ok.push(id);VT.ok=VT.ok.slice(-80);vSave();},function(){VF[id]=0;});}
function vDay(k){if(!vOn())return;if(!VT.dev){VT.dev=rid();vSave();}var d=new Date(),p=function(n){return ('0'+n).slice(-2);};visit(VT.dev+'-'+k[0]+String(d.getFullYear()).slice(2)+p(d.getMonth()+1)+p(d.getDate()),k,k==='parents'?'p':'');}
function track(){if(!vOn())return;var l=STN.map(function(s){return s[0];}).filter(done);if(S.role)l.unshift('start');if(!l.length)return;if(!S.jid){S.jid=rid();try{localStorage.setItem(K,JSON.stringify(S));}catch(e){}}l.forEach(function(k){visit(S.jid+'-'+k,k,S.role);});}
function firstOpen(){for(var i=0;i<STN.length;i++)if(!done(STN[i][0]))return i;return 4;}

/* ---------- التوجيه والانتقال ---------- */
var R='',ROUTES={};
function go(h){location.hash=h;}
function route(){var h=(location.hash||'#/').replace(/^#\/?/,'').split('?')[0]||'home';var k=h.split('/')[0];if(!ROUTES[k])k='home';var same=R===h;R=h;if(k!=='desk')vDay('open');if(k==='parents')vDay('parents');
  function paint(){$('#toast').classList.remove('on');document.documentElement.setAttribute('data-r',k);view.innerHTML=ROUTES[k](h.split('/')[1]);after(k);if(!same){scrollTo(0,0);view.focus({preventScroll:true});}}
  $$('[data-n]').forEach(function(a){var on=a.getAttribute('data-n')===k||(a.getAttribute('data-n')==='home'&&['pre','me','cases','decide'].indexOf(k)>=0);a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  if(same||RM||!route.once){route.once=1;paint();return;}
  var s=$('#sail');s.className='go';snd('sail');setTimeout(paint,330);setTimeout(function(){s.className='';},860);}
addEventListener('hashchange',route);
function re(){view.innerHTML=ROUTES[R.split('/')[0]](R.split('/')[1]);after(R.split('/')[0],1);}
var HOOK={};
function after(k,quiet){if(HOOK[k])HOOK[k]();if(quiet||RM||!('IntersectionObserver' in window)){$$('.rv').forEach(function(e){e.classList.add('in');});return;}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px'});$$('.rv').forEach(function(e){io.observe(e);});}

/* ---------- البوصلة ---------- */
var CX=230,R0=50,R1=135;
function sector(i,r){var a=(i*36-108)*Math.PI/180,b=a+36*Math.PI/180,g=.018;a+=g;b-=g;return 'M'+(CX+R0*Math.cos(a)).toFixed(1)+' '+(CX+R0*Math.sin(a)).toFixed(1)+'L'+(CX+r*Math.cos(a)).toFixed(1)+' '+(CX+r*Math.sin(a)).toFixed(1)+'A'+r+' '+r+' 0 0 1 '+(CX+r*Math.cos(b)).toFixed(1)+' '+(CX+r*Math.sin(b)).toFixed(1)+'L'+(CX+R0*Math.cos(b)).toFixed(1)+' '+(CX+R0*Math.sin(b)).toFixed(1)+'A'+R0+' '+R0+' 0 0 0 '+(CX+R0*Math.cos(a)).toFixed(1)+' '+(CX+R0*Math.sin(a)).toFixed(1)+'z';}
function dial(id){var t='';for(var i=0;i<72;i++){var a=i*5*Math.PI/180,r=i%6?197:192;t+='<path d="M'+(CX+202*Math.cos(a)).toFixed(1)+' '+(CX+202*Math.sin(a)).toFixed(1)+'L'+(CX+r*Math.cos(a)).toFixed(1)+' '+(CX+r*Math.sin(a)).toFixed(1)+'"/>';}
  return '<svg class="dial" id="'+id+'" viewBox="0 0 460 460" role="group" aria-label="بوصلة المجالات"><circle class="d-r1" cx="230" cy="230" r="222"/><circle class="d-r2" cx="230" cy="230" r="207"/><circle class="d-f" cx="230" cy="230" r="203"/><g class="d-t">'+t+'</g>'+
  D.CAT.map(function(c,i){var m=(i*36-90)*Math.PI/180,x=CX+169*Math.cos(m),y=CX+171*Math.sin(m);
    return '<g class="d-s" data-cat="'+c[0]+'" tabindex="0" role="button" style="--c:'+c[3]+'"><path class="bg" d="'+sector(i,R1)+'"/><path class="fg" d="'+sector(i,R0)+'"/><text x="'+x.toFixed(1)+'" y="'+(y-1).toFixed(1)+'">'+c[2]+'</text><text class="n" x="'+x.toFixed(1)+'" y="'+(y+14).toFixed(1)+'"></text></g>';}).join('')+
  '<g class="needle"><path d="M230 176l11 54h-22z" class="nn"/><path d="M230 284l11-54h-22z" class="ns"/></g><circle class="d-c" cx="230" cy="230" r="37"/><text class="d-n" x="230" y="236">٠</text><text class="d-l" x="230" y="252">برنامجًا</text></svg>';}
var DST={};
function setDial(id,c,star){var el=$('#'+id);if(!el)return;var from=DST[id]||{r:D.CAT.map(function(){return R0;}),n:0,a:0},to={r:D.CAT.map(function(x){return R0+(R1-R0)*Math.sqrt((c.by[x[0]]||0)/TOT[x[0]]);}),n:c.all,a:from.a};
  var best=0,bi=0;D.CAT.forEach(function(x,i){var v=(c.by[x[0]]||0)/TOT[x[0]]+(star&&star.indexOf(x[0])>=0?1:0);if(v>best+.0001){best=v;bi=i;}});
  var d=((bi*36-from.a)%360+540)%360-180;to.a=best?from.a+d:from.a;DST[id]=to;
  $$('.d-s',el).forEach(function(g,i){var k=D.CAT[i][0],n=c.by[k]||0;$('.n',g).textContent=N(n)+' من '+N(TOT[k]);g.classList.toggle('star',!!star&&star.indexOf(k)>=0);g.classList.toggle('zero',!n);g.setAttribute('aria-label',D.CAT[i][1]+': '+n+' من '+TOT[k]);});
  $('.needle',el).style.transform='rotate('+to.a+'deg)';
  function fr(q){$$('.fg',el).forEach(function(p,i){p.setAttribute('d',sector(i,+(from.r[i]+(to.r[i]-from.r[i])*q).toFixed(1)));});$('.d-n',el).textContent=N(Math.round(from.n+(to.n-from.n)*q));}
  if(RM){fr(1);return;}var t0=performance.now(),tk=el._tk=(el._tk||0)+1;(function step(t){if(el._tk!==tk)return;var q=Math.max(0,Math.min(1,(t-t0)/650));fr(1-Math.pow(1-q,3));if(q<1)requestAnimationFrame(step);})(t0);}

/* ---------- الرئيسة ---------- */
var COAST=[[55.8,25.62],[56.0,25.95],[56.12,26.12],[56.25,26.18],[56.36,26.36],[56.48,26.24],[56.42,25.95],[56.27,25.62],[56.36,25.13],[56.40,24.92],[56.47,24.74],[56.62,24.52],[56.75,24.36],[56.89,24.17],[57.09,23.98],[57.44,23.85],[57.89,23.71],[58.18,23.68],[58.44,23.62],[58.60,23.62],[58.74,23.5],[58.92,23.26],[59.0,23.08],[59.26,22.82],[59.53,22.57],[59.80,22.53],[59.82,22.42],[59.70,22.22],[59.62,22.0]];
function xy(p){return [(p[0]-55.6)*165,(26.7-p[1])*165];}
function smooth(ps){var d='M'+ps[0].map(function(v){return v.toFixed(0);}).join(' ');for(var i=1;i<ps.length-1;i++){var mx=(ps[i][0]+ps[i+1][0])/2,my=(ps[i][1]+ps[i+1][1])/2;d+='Q'+ps[i][0].toFixed(0)+' '+ps[i][1].toFixed(0)+' '+mx.toFixed(0)+' '+my.toFixed(0);}return d+'L'+ps[ps.length-1].map(function(v){return v.toFixed(0);}).join(' ');}
function mapSVG(){var c=smooth(COAST.map(xy)),land=c+'L-20 780L-20 178z';
  var off=[[36,-30],[42,-34],[34,-46],[44,-46],[64,-10]],pt=STN.map(function(s,i){var p=xy(s[4]);return [p[0]+off[i][0],p[1]+off[i][1]];});
  var rt='M'+pt[0]+'C'+[pt[0][0]-30,pt[0][1]-60]+' '+[pt[1][0]+50,pt[1][1]+30]+' '+pt[1]+'S'+[pt[2][0]+40,pt[2][1]+10]+' '+pt[2]+'C'+[pt[2][0]-90,pt[2][1]-70]+' '+[pt[3][0]+120,pt[3][1]+20]+' '+pt[3]+'C'+[pt[3][0]+10,pt[3][1]-130]+' '+[pt[4][0]+70,pt[4][1]+110]+' '+pt[4];
  return '<svg class="map" viewBox="0 0 760 760" role="img" aria-label="رسم تخطيطي لساحل عُمان من صور إلى خصب"><g class="rh">'+[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(function(i){var a=i*22.5*Math.PI/180;return '<path d="M560 230L'+(560+900*Math.cos(a)).toFixed(0)+' '+(230+900*Math.sin(a)).toFixed(0)+'"/>';}).join('')+'</g><path class="sh3" d="'+c+'"/><path class="sh2" d="'+c+'"/><path class="land" d="'+land+'"/><g class="mt"><path d="M150 470l34-44 30 38 26-30 40 50zM300 560l40-52 34 44 28-34 44 56zM470 660l30-38 26 32 22-24 34 40zM70 560l26-34 24 28 18-20 28 32z"/></g>'+
   '<text class="omn" x="430" y="215" transform="rotate(38 430 215)">بحر عُمان</text><g class="wvs">'+[[420,90],[610,150],[520,60],[680,330],[640,560],[300,250],[560,400]].map(function(q){return '<path d="M'+q[0]+' '+q[1]+'q9-9 18 0t18 0 18 0"/>';}).join('')+'</g><path class="rt" id="rt" d="'+rt+'"/><path class="rt go" id="rtg" d="'+rt+'"/>'+
   STN.map(function(s,i){var p=xy(s[4]);return '<a href="#/'+s[0]+'" class="pt'+(done(s[0])?' ok':'')+(i===firstOpen()&&!done(s[0])?' now':'')+'" aria-label="'+s[2]+'"><circle cx="'+p[0].toFixed(0)+'" cy="'+p[1].toFixed(0)+'" r="19"/><text x="'+p[0].toFixed(0)+'" y="'+(p[1]+7).toFixed(0)+'">'+N(i+1)+'</text><text class="cn" x="'+(p[0]-(i===4?-30:30)).toFixed(0)+'" y="'+(p[1]+(i===4?-22:34)).toFixed(0)+'" text-anchor="'+(i===4?'end':'start')+'">'+s[1]+'</text></a>';}).join('')+
   '<g id="boat"><g class="bob"><path d="M-30 6q30 16 62-4l-6 18q-24 10-46 0z" class="hl"/><path d="M-2 6V-42" class="ms"/><path d="M-30 -2L30 -48Q34 -14 4 2z" class="sl"/></g></g></svg>';}
ROUTES.home=function(){var f=firstOpen(),st=S.role||preDone();
  return '<section class="hero"><picture><source media="(max-width:760px),(max-width:1100px) and (orientation:portrait)" srcset="img/cover-tall.webp"><img src="img/cover-wide.webp" alt="طالب وطالبة عُمانيان أمام بوصلة نحاسية في فناء مدرسة عُمانية" width="1536" height="1024" fetchpriority="high"></picture>'+
   '<div class="hero-t"><p class="own">'+own(1)+'</p><h1>اختر موادك<br>وأنت تعرف وجهتك</h1><p>منصة إرشادية لطلبة الصفين العاشر والحادي عشر وأسرهم، تجمع ضوابط اختيار المواد لعام ٢٠٢٧/٢٠٢٨ وشروط '+N(P.length)+' برنامجًا بعد الدبلوم.</p><div class="acts"><a class="btn big" href="#/'+STN[f][0]+'">'+(postDone()?'افتح بطاقة قراري':st?'أكمل الرحلة':'ابدأ الرحلة')+ic('next')+'</a><a class="btn big gl" href="#/parents">أنا ولي أمر</a></div><p class="pv">'+ic('lock')+'بلا تسجيل ولا أسماء. إجاباتك تبقى على جهازك.</p></div></section>'+
  '<section class="voy wrap"><div class="voy-t rv"><h2>من صور إلى خصب، خمس محطات</h2><p>نحو ٢٠ دقيقة. توقف متى شئت، وعُد من حيث انتهيت.</p><ol class="stn">'+STN.map(function(s,i){var ok=done(s[0]);return '<li><a href="#/'+s[0]+'" class="'+(ok?'ok':i===f?'now':'')+'"><span class="num">'+(ok?ic('check'):N(i+1))+'</span><span><b>'+s[2]+'</b><small>'+s[3]+'</small></span><em>'+s[1]+'</em></a></li>';}).join('')+'</ol></div><div class="voy-m rv">'+mapSVG()+'</div></section>'+
  '<section class="try"><div class="wrap try-g"><div class="try-d rv">'+dial('dH')+'</div><div class="rv"><h2>مادة واحدة تغيّر الاتجاه</h2><p>بدّل بين هذه الاختيارات وراقب البوصلة: كل قطاع مجال جامعي، وامتداده هو نسبة البرامج التي تستوفي موادك شروطها.</p><div class="seg" id="tryS">'+TRY.map(function(t,i){return '<button type="button" data-a="try" data-v="'+i+'"'+(i===TI?' class="on" aria-pressed="true"':' aria-pressed="false"')+'><b>'+D.SUB[t[0]]+'</b><small>'+t.slice(1).map(function(x){return D.SUB[x];}).join('، ')+'</small></button>';}).join('')+'</div><a class="lnk" href="#/sim">جرّب موادك أنت'+ic('next')+'</a></div></div></section>'+
  '<section class="schl"><img src="img/school.webp" alt="طلبة وطالبات في فناء مدرسة عُمانية بأقواس بيضاء" loading="lazy" width="1536" height="1024"><div class="wrap"><div class="schl-t rv"><h2>صُممت لمدارس عُمان</h2><p>تطبَّق في حصة واحدة، من المتصفح مباشرة. يجيب الطلبة قبل الرحلة وبعدها، فيرى أخصائي التوجيه المهني ما تغيّر في فهمهم للضوابط، دون اسم أي طالب.</p><a class="btn big" href="#/school">طبّقها في مدرستك'+ic('next')+'</a></div></div></section>'+
  '<section class="fam wrap"><figure class="rv"><img src="img/family.webp" alt="أب وأم وابنتهما يناقشون ورقة اختيار المواد" loading="lazy" width="1536" height="1024"></figure><div class="rv"><h2>قرار يُصنع في البيت أيضًا</h2><p>لأولياء الأمور ركن خاص: ما تقوله الضوابط باختصار، وأفكار شائعة نراجعها بالأرقام، وأسئلة تفتح الحوار دون ضغط.</p><a class="btn" href="#/parents">ركن ولي الأمر'+ic('next')+'</a></div></section><section class="end"><img src="img/road.webp" alt="سفينة خشبية تدخل خور صور عند الفجر" loading="lazy" width="1536" height="1024"><div class="wrap rv"><h2>كل رحلة بحرية تبدأ بقراءة البوصلة</h2><a class="btn big" href="#/'+(postDone()?'decide':STN[f][0])+'">'+(st?'تابع رحلتك':'ابدأ الرحلة')+ic('next')+'</a></div></section>';};
var TRY=[['adv','phy','chem','bio'],['bas','phy','chem','bio'],['bas','geo','his','env']],TI=0;
HOOK.home=function(){DST.dH=null;setDial('dH',count(TRY[TI]));var p=$('#rt'),b=$('#boat'),g=$('#rtg');if(!p||!b)return;var L=p.getTotalLength(),pos=[0,.13,.235,.66,1],k=firstOpen(),t=pos[postDone()?4:k];g.style.strokeDasharray=L;
  function at(q){var o=p.getPointAtLength(L*q);b.setAttribute('transform','translate('+o.x.toFixed(1)+' '+(o.y-8).toFixed(1)+')');g.style.strokeDashoffset=L*(1-q);}
  if(RM||!t){at(t);return;}at(0);var io=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;io.disconnect();var t0=performance.now();(function s(n){var q=Math.max(0,Math.min(1,(n-t0)/2200));q=q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2;at(t*q);if(n-t0<2200)requestAnimationFrame(s);})(t0);},{threshold:.35});io.observe($('.map'));};

/* ---------- رأس المحطة ---------- */
var BOAT='<svg class="bt" viewBox="-36 -52 72 80" aria-hidden="true"><g class="bob"><path d="M-30 6q30 16 62-4l-6 18q-24 10-46 0z" class="hl"/><path d="M-2 6V-42" class="ms"/><path d="M-30 -2L30 -48Q34 -14 4 2z" class="sl"/></g></svg>';
function head(i,extra){var s=STN[i];return '<header class="sh st"><div class="sky"><img src="img/st-'+(i+1)+'.webp" alt="" width="1536" height="1024"><div class="glint" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></div><div class="wrap"><p class="pl">'+['من خور صور','على شاطئ قريات','في ميناء مسقط','أمام قلعة صحار','بين جبال خصب'][i]+'</p><h1>'+s[2]+'</h1>'+(extra?'<p>'+extra+'</p>':'')+'<div class="trail" aria-label="المحطة '+N(i+1)+' من ٥">'+STN.map(function(x,j){return '<a href="#/'+x[0]+'" class="'+(done(x[0])?'ok ':'')+(j===i?'me':'')+'" title="'+x[2]+'">'+(j===i?BOAT:'')+'<i>'+(done(x[0])&&j!==i?ic('check'):N(j+1))+'</i><span>'+x[2]+'</span></a>';}).join('<u></u>')+'</div></div></header>';}
function nextBtn(i){var n=STN[i+1];return '<a class="btn big" href="#/'+n[0]+'">المحطة التالية: '+n[2]+ic('next')+'</a>';}
function guard(){return '<div class="wrap nar"><div class="sheet cen"><h2>ابدأ من محطة صور</h2><p>هذه المحطة تقارن معرفتك بعد الرحلة بما كانت عليه قبلها، فلا بد من الأسئلة الستة الأولى.</p><a class="btn big" href="#/pre">إلى المحطة الأولى'+ic('next')+'</a></div></div>';}

/* ---------- القياس القبلي والبعدي ---------- */
var QI={pre:0,post:0};
function quiz(k){var A=S[k],v=k==='pre'?'a':'b',i=QI[k],c=k==='pre'?S.preC:S.postC,n=k==='pre'?7:8;
  var bar='<div class="qb"><span style="width:'+(i/n*100)+'%"></span></div><p class="qn">'+N(i+1)+' من '+N(n)+'</p>',o,q;
  if(i<6){q=D.Q[i][v];o=q[1].concat('لا أعرف').map(function(t,j){return '<button type="button" class="op'+(A[i]===j?' on':'')+(j===3?' idk':'')+'" data-a="ans" data-k="'+k+'" data-v="'+j+'">'+esc(t)+'</button>';}).join('');q=q[0];}
  else if(i===6){q='ما مدى ثقتك بقدرتك على اختيار موادك الآن؟';if(S.role==='p')q='ما مدى ثقتك بقدرتك على مساعدة ابنك في اختيار مواده الآن؟';o='<div class="cf">'+D.CONF.map(function(t,j){return '<button type="button" class="op'+(c===j?' on':'')+'" data-a="conf" data-k="'+k+'" data-v="'+j+'"><b>'+N(j+1)+'</b>'+t+'</button>';}).join('')+'</div>';}
  else{q='هل غيّرت الرحلة شيئًا في اختيارك؟';o=['نعم، سأعدّل اختياري','لا، وصرت أوثق في اختياري السابق','ما زلت أفكر'].map(function(t,j){return '<button type="button" class="op'+(S.chg===j?' on':'')+'" data-a="chg" data-v="'+j+'">'+t+'</button>';}).join('');}
  return '<div class="wrap nar"><div class="sheet q" id="qz">'+bar+'<h2>'+esc(q)+'</h2><div class="ops">'+o+'</div>'+(i?'<button type="button" class="lnk bk" data-a="qback" data-k="'+k+'">'+ic('prev')+'السؤال السابق</button>':'')+'</div></div>';}
ROUTES.pre=function(){var h=head(0,'أجب بما تعرفه الآن. لا درجات هنا، و«لا أعرف» إجابة مفيدة.');
  if(!S.role)return h+'<div class="wrap nar"><div class="sheet"><h2>من يبدأ الرحلة؟</h2><div class="ops who">'+[['10','طالب أو طالبة في الصف العاشر','أختار مواد الصف الحادي عشر','salim'],['11','طالب أو طالبة في الصف الحادي عشر','أراجع اختياري للصف الثاني عشر','maryam'],['p','ولي أمر','أساعد ابني أو ابنتي في الاختيار','parents-night']].map(function(r){return '<button type="button" class="op role" data-a="role" data-v="'+r[0]+'"><img src="img/'+r[3]+'.webp" alt="" width="800" height="800"><span><b>'+r[1]+'</b><small>'+r[2]+'</small></span></button>';}).join('')+'</div></div></div>';
  if(preDone())return h+'<div class="wrap nar"><div class="sheet cen stampd">'+stamp(0)+'<h2>سُجّلت نقطة انطلاقك</h2><p>لن نعرض الإجابات الصحيحة الآن. ستكتشفها في الطريق، ثم نقارن في المحطة الأخيرة.</p>'+nextBtn(0)+'<button type="button" class="lnk" data-a="fresh">'+ic('re')+'بدء رحلة جديدة لشخص آخر</button></div></div>';
  return h+quiz('pre');};
function stamp(i){var s=STN[i];return '<svg class="stamp" viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="62"/><circle cx="70" cy="70" r="54"/><text x="70" y="58">'+s[1]+'</text><path d="M38 84q32 18 64-2l-7 16q-24 9-48 0zM68 82V66"/></svg>';}

/* ---------- الميول ---------- */
var HI=0,HS=false;
function holScore(){var s={R:0,I:0,A:0,S:0,E:0,C:0};D.HQ.forEach(function(q,i){if(S.hol[i]>0)s[q[0]]+=S.hol[i];});return s;}
function holTop(){var s=holScore();return Object.keys(s).sort(function(a,b){return s[b]-s[a];});}
function starCats(){return holDone()&&holScore()[holTop()[0]]?D.HT[holTop()[0]][3]:null;}
ROUTES.me=function(){var h=head(1,S.role==='p'?'أجب كما تظن أن ابنك سيجيب، ثم دعه يجيب بنفسه وقارنا.':'ثمانية عشر نشاطًا. اختر بحسب ما تحبه، لا بحسب درجاتك.');
  if(!holDone()||HS){var q=D.HQ[HI],n=S.hol.filter(function(x){return x>=0;}).length;
    return h+'<div class="wrap nar"><div class="sheet q hq" id="qz"><div class="qb"><span style="width:'+(n/18*100)+'%"></span></div><p class="qn">'+N(HI+1)+' من ١٨</p><p class="hk">إلى أي حد تحب</p><h2 class="big">'+q[1]+'؟</h2><div class="tri">'+[[2,'أحبه كثيرًا'],[1,'لا بأس به'],[0,'لا أحبه']].map(function(o){return '<button type="button" class="op'+(S.hol[HI]===o[0]?' on':'')+'" data-a="hol" data-v="'+o[0]+'">'+o[1]+'</button>';}).join('')+'</div>'+(HI?'<button type="button" class="lnk bk" data-a="hback">'+ic('prev')+'النشاط السابق</button>':'')+'</div></div>';}
  var s=holScore(),t=holTop();if(!s[t[0]])return h+'<div class="wrap nar"><div class="sheet cen"><h2>لم يظهر ميل واضح</h2><p>لم تختر أي نشاط تحبه. أعد المحاولة على مهل، أو تحدث مع أخصائي التوجيه المهني.</p><button type="button" class="btn" data-a="hagain">أعد المحاولة</button></div></div>';
  var ty=t.slice(0,3).filter(function(k){return s[k];});
  return h+'<div class="wrap"><div class="hr"><div class="hr-m"><img src="img/type-'+t[0].toLowerCase()+'.webp" alt="" width="800" height="800"><div><h2>ميلك الأقرب: '+D.HT[t[0]][0]+'</h2><p>'+D.HT[t[0]][1]+'.</p></div></div><div class="hr-s">'+hex(s)+'</div></div><div class="hr-t">'+ty.map(function(k,i){var T=D.HT[k];return '<article class="rv"><h3 style="--c:'+T[2]+'">'+N(i+1)+'. '+T[0]+'</h3><p>'+T[1]+'.</p><p><b>مجالات قريبة:</b> '+T[3].map(function(c){return cat(c)[1];}).join('، ')+'.</p><p><b>مواد تستحق النظر:</b> '+T[4].map(function(x){return D.SUB[x];}).join('، ')+'.</p></article>';}).join('')+'</div><p class="note">مؤشر استرشادي مبني على أنماط هولاند الستة. المقياس الرسمي يطبّقه أخصائي التوجيه المهني في المدرسة، والميول تنمو وتتغير.</p><div class="acts cen">'+nextBtn(1)+'<button type="button" class="lnk" data-a="hagain">'+ic('re')+'أعد الإجابة</button></div></div>';};
function cat(k){return D.CAT.filter(function(c){return c[0]===k;})[0];}
function hex(s){var o=['R','I','A','S','E','C'],p=function(i,r){var a=(i*60-90)*Math.PI/180;return [(150+r*Math.cos(a)).toFixed(1),(150+r*Math.sin(a)).toFixed(1)];};
  return '<svg class="hex" viewBox="-20 0 340 300" role="img" aria-label="مخطط الميول">'+[1,.66,.33].map(function(f){return '<polygon class="hg" points="'+o.map(function(_,i){return p(i,105*f);}).join(' ')+'"/>';}).join('')+'<polygon class="hv" points="'+o.map(function(k,i){return p(i,12+93*s[k]/6);}).join(' ')+'"/>'+o.map(function(k,i){var q=p(i,12+93*s[k]/6),l=p(i,128);return '<circle cx="'+q[0]+'" cy="'+q[1]+'" r="5" fill="'+D.HT[k][2]+'"/><text x="'+l[0]+'" y="'+(+l[1]+5)+'">'+D.HT[k][0]+'</text>';}).join('')+'</svg>';}

/* ---------- المحاكي ---------- */
var CATF='',NEAR=false,QS='',LIM=12,E11=true;
ROUTES.sim=function(){var c=cur(),m12=S.mode==='12',set11=m12&&(E11||S.s11.length<3||!S.s11.some(isSci));
  var h=head(2,'كل اختيار يُفحص فورًا على ضوابط ٢٠٢٧/٢٠٢٨، والبوصلة تريك أثره.');
  h+='<div class="wrap sim"><div class="sim-p"><div class="seg two"><button type="button" data-a="mode" data-v="11" class="'+(m12?'':'on')+'" aria-pressed="'+!m12+'"><b>أختار للحادي عشر</b></button><button type="button" data-a="mode" data-v="12" class="'+(m12?'on':'')+'" aria-pressed="'+m12+'"><b>أختار للثاني عشر</b></button></div>';
  if(set11)h+='<div class="step"><h2>ما تدرسه الآن في الحادي عشر</h2><p>نحتاجه لأن ضوابط الثاني عشر مبنية عليه.</p>'+picker(S.m11,S.s11,'11')+(S.s11.length===3&&S.s11.some(isSci)?'<button type="button" class="btn" data-a="to12">التالي: مواد الثاني عشر'+ic('next')+'</button>':'')+'</div>';
  else{if(m12)h+='<div class="had"><span><b>تدرس الآن:</b> '+D.SUB[S.m11]+'، '+S.s11.map(function(x){return D.SUB[x];}).join('، ')+'</span><button type="button" class="lnk" data-a="ed11">تعديل</button></div><div class="tgs">'+(S.m11==='bas'?tg('b80',S.b80,'حصلت على ٨٠٪ فأعلى في الرياضيات الأساسية'):'')+(S.s11.indexOf('eng2')<0?tg('e80',S.e80,'حصلت على ٨٠٪ فأعلى في اللغة الإنجليزية'):'')+'</div>';
    h+='<div class="step">'+picker(c.m,c.s,S.mode)+'</div>';}
  h+='</div><div class="sim-d"><div class="stick">'+dial('dS')+'<div id="verd">'+verdict()+'</div></div></div></div><section class="wrap plist" id="pl">'+plist()+'</section><div class="wrap acts cen">'+nextBtn(2)+'</div><a href="#dS" class="mini" data-a="mini" aria-hidden="true" tabindex="-1">'+mini()+'</a>';return h;};
function mini(){var c=cur(),n=count([c.m].concat(c.s)).all;return '<b>'+N(n)+'</b><span>من '+N(P.length)+' برنامجًا</span><i><u style="width:'+(n/P.length*100)+'%"></u></i><span>'+N(c.s.length)+'/٣</span>';}
function tg(k,v,t){return '<button type="button" class="tg'+(v?' on':'')+'" data-a="tg" data-v="'+k+'" role="switch" aria-checked="'+v+'"><i></i>'+t+'</button>';}
function picker(m,s,md){var base=count([m].concat(s)).all,sv=S.mode;S.mode=md;
  var h='<fieldset><legend>الرياضيات <small>مادة واحدة</small></legend><div class="chs">'+['adv','bas'].map(function(x){var w=whyMath(x);return '<button type="button" class="ch'+(m===x?' on':'')+(w?' no':'')+'" data-a="math" data-md="'+md+'" data-v="'+x+'" aria-pressed="'+(m===x)+'">'+(w?ic('lock'):m===x?ic('check'):'')+D.SUB[x]+'</button>';}).join('')+'</div></fieldset><p class="ct" data-c="'+s.length+'">المواد الاختيارية <b>'+N(s.length)+' من ٣</b></p>';
  h+=D.GRP.map(function(g){return '<fieldset><legend>'+g[0]+(g[1]?' <small>'+g[1]+'</small>':'')+'</legend><div class="chs">'+g[2].map(function(x){var on=s.indexOf(x)>=0,w=on?whyDrop(x,s):whyAdd(x,s),full=!on&&s.length>=3,d=!on&&!w?count([m].concat(s,x)).all-base:0;
    return '<button type="button" class="ch'+(on?' on':'')+(w?(full&&!isHard(x,s)?' full':' no'):'')+'" data-a="sub" data-md="'+md+'" data-v="'+x+'" aria-pressed="'+on+'">'+(w&&!(full&&!isHard(x,s))?ic('lock'):on?ic('check'):'')+D.SUB[x]+(d>0?'<em>+'+N(d)+'</em>':'')+'</button>';}).join('')+'</div></fieldset>';}).join('');
  S.mode=sv;return h;}
function isHard(x,s){return !!whyAdd(x,s.filter(isSkl).slice(0,1));}
function verdict(){var c=cur(),n=c.s.length;if(n<3)return '<p class="vd">بقي '+cnt(3-n,'مادة واحدة','مادتان','مواد','مادة')+'. الرقم بجانب كل مادة هو ما تضيفه من برامج.</p>';
  return '<p class="vd ok">'+ic('check')+'اختيار مطابق للضوابط'+(S.mode==='12'?' للصف الثاني عشر':'')+'، يفتح '+progA(count([c.m].concat(c.s)).all)+'.</p>';}
function plist(){var c=cur(),sel=[c.m].concat(c.s),q=QS.trim(),L=P.map(function(p,i){return [p,i,need(p,sel)];}).filter(function(x){return x[2]===(NEAR?1:0)&&(!CATF||x[0].k===CATF)&&(!q||(x[0].n+' '+x[0].i+' '+x[0].a).indexOf(q)>=0);});
  var h='<div class="pl-h"><h2>'+(NEAR?'برامج تنقصها مادة واحدة':'برامج تفتحها موادك')+(CATF?' في '+cat(CATF)[1]:'')+' <span>'+N(L.length)+'</span></h2><div class="pl-t"><button type="button" class="tg'+(NEAR?' on':'')+'" data-a="near" role="switch" aria-checked="'+NEAR+'"><i></i>ما تنقصه مادة</button><label class="srch">'+ic('search')+'<input id="pq" type="search" placeholder="تخصص أو جامعة" value="'+esc(QS)+'" aria-label="بحث في البرامج"></label></div></div>';
  h+=fields(sel)+(CATF?'<div class="acts"><button type="button" class="btn sm gl" data-a="cat" data-v="">'+ic('x')+'كل المجالات</button></div>':'');
  if(!L.length)return h+'<p class="note">'+(q?'لا نتائج لهذا البحث. جرّب كلمة أقصر.':NEAR?'لا توجد برامج تنقصها مادة واحدة هنا.':'لا تفتح موادك الحالية برامج هنا. فعّل «ما تنقصه مادة» لترى القريب منها.')+'</p>';
  return h+'<div class="pls">'+L.slice(0,LIM).map(function(x){var p=x[0];return '<button type="button" class="pr" data-a="prog" data-v="'+x[1]+'" style="--c:'+cat(p.k)[3]+'"><b>'+esc(p.n)+'</b><small>'+esc(p.a||p.i)+'</small>'+(NEAR?'<em>تنقصك: '+esc(miss(p,sel))+'</em>':'')+'</button>';}).join('')+'</div>'+(L.length>LIM?'<button type="button" class="btn gl mid" data-a="more">اعرض المزيد ('+N(L.length-LIM)+')</button>':'');}
/* كل مجال: كم فُتح منه، وأي مادة واحدة تزيده */
function fields(sel){var c=count(sel),F=D.CAT.map(function(x){var n=c.by[x[0]]||0,T=TOT[x[0]],b='',bn=0;if(n<T){var Pk=P.filter(function(p){return p.k===x[0]&&need(p,sel)===1;});Object.keys(D.SUB).forEach(function(s){if(sel.indexOf(s)>=0||s==='bas')return;var m=s==='adv'?['adv'].concat(sel.slice(1)):sel.concat(s),g=Pk.filter(function(p){return !need(p,m);}).length;if(g>bn){bn=g;b=s;}});}return {x:x,n:n,T:T,b:b,bn:bn};}).sort(function(p,q){return q.n/q.T-p.n/p.T||q.T-p.T;});
  return '<div class="fds" role="group" aria-label="المجالات مرتبة بحسب ما تفتحه موادك">'+F.map(function(f){return '<button type="button" class="fd'+(CATF===f.x[0]?' on':'')+'" data-a="cat" data-v="'+(CATF===f.x[0]?'':f.x[0])+'" aria-pressed="'+(CATF===f.x[0])+'" style="--c:'+f.x[3]+'"><b>'+f.x[1]+'</b><span>'+N(f.n)+' من '+N(f.T)+'</span><i><u style="width:'+(f.n/f.T*100)+'%"></u></i><small>'+(f.n===f.T?'كل برامجه متاحة لك':f.b?D.SUB[f.b]+' وحدها تضيف '+progA(f.bn):'يحتاج إلى أكثر من مادة أخرى')+'</small></button>';}).join('')+'</div>';}
function gtxt(g){var o=g.of.map(function(a){return a.map(function(x){return D.SUB[x]||x;}).join(' أو ');});return o.length===1?o[0]:(g.k===1?'مادة':g.k===2?'مادتان':N(g.k)+' مواد')+' من: '+o.join('، ');}
function miss(p,sel){return p.g.filter(function(g){return has(g,sel)<g.k;}).map(gtxt).join('؛ ');}
function dlg(h){var d=$('#dlg');d.innerHTML='<button type="button" class="ib cl" data-a="close" aria-label="إغلاق">'+ic('x')+'</button>'+h;if(!d.open)d.showModal();snd('page');}
$('#dlg').addEventListener('click',function(e){if(e.target===this)this.close();});
function openProg(i){var p=P[i],c=cur(),sel=[c.m].concat(c.s);dlg('<h2>'+esc(p.n)+'</h2><p class="mu">'+esc(p.i)+(p.a&&p.a!==p.i?'، '+esc(p.a):'')+'</p>'+((p.g||[]).length?'<h3>المواد المطلوبة</h3><ul class="rq">'+p.g.map(function(g){var ok=has(g,sel)>=g.k;return '<li class="'+(ok?'ok':'no')+'">'+ic(ok?'check':'x')+esc(gtxt(g))+'</li>';}).join('')+'</ul>':'<p>لا يشترط الدليل مواد اختيارية محددة.</p>')+'<h3>الشروط كما وردت في الدليل</h3><ul class="gd">'+p.q.split('•').map(function(x){return x.trim();}).filter(Boolean).map(function(x){return '<li>'+esc(x.replace(/:?\s*-\s*-\s*/g,': ').replace(/:\s*-\s*/g,': ').replace(/\s*\.\s*-\s+/g,'، ').replace(/\s+\./g,'.'))+'</li>';}).join('')+'</ul><p class="note">رمز البرنامج: <bdi>'+esc(p.c.join(' · '))+'</bdi>. دليل الطالب ٢٠٢٧/٢٠٢٦، صفحة '+N(p.p)+'. راجع دليل عام التحاقك.</p>');}
function miniOn(){var d=$('#dS'),m=$('.mini');if(!d||!m)return;var r=d.getBoundingClientRect(),e=$('#pl').getBoundingClientRect();m.classList.toggle('on',(r.bottom<120||r.top>innerHeight-160)&&e.bottom>300);}
addEventListener('scroll',miniOn,{passive:true});
HOOK.sim=function(){miniOn();DST.dS=DST.dS||null;var o=DST.dS;setDial('dS',count([cur().m].concat(cur().s)),starCats());if(!o)DST.dS=DST.dS;};

/* ---------- المواقف ---------- */
ROUTES.cases=function(id){var c=D.ST.filter(function(x){return x.id===id;})[0];
  if(!c)return head(3,'ثلاثة مواقف واقعية بأسماء متخيَّلة. اقرأ، وانصح، وشاهد ما تقوله الضوابط والأرقام.')+'<div class="wrap ppl">'+D.ST.map(function(c){var a=S.st[c.id]||[],ok=a.length===c.s.length;return '<a class="pp rv" href="#/cases/'+c.id+'"><img src="img/'+c.img+'.webp" alt="" width="800" height="800"><div><h2>'+c.n+'</h2><small>'+c.g+'</small><p>'+c.t+'</p><span class="lnk">'+(ok?ic('check')+'راجع نصائحك':a.length?'أكمل الموقف':'اقرأ الموقف')+(ok?'':ic('next'))+'</span></div></a>';}).join('')+'</div>'+(casesDone()===3?'<div class="wrap acts cen">'+nextBtn(3)+'</div>':'');
  var a=S.st[c.id]||[],h='<div class="wrap cs"><aside><img src="img/'+c.img+'.webp" alt="" width="800" height="800"><h1>'+c.n+'</h1><p>'+c.g+'. '+c.t+'</p><a class="lnk" href="#/cases">'+ic('prev')+'كل المواقف</a></aside><div class="cs-b">';
  c.s.forEach(function(s,i){if(i>a.length)return;var v=a[i],an=v!==undefined;h+='<section class="sheet cq'+(an?' an':'')+'" id="cq'+i+'"><p class="qn">القرار '+N(i+1)+' من '+N(c.s.length)+'</p><h2>'+s.q+'</h2><div class="ops">'+s.o.map(function(o,j){return '<button type="button" class="op'+(an?(j===v?' on':'')+(o[1]===2?' good':'')+(j===v&&o[1]===0?' bad':''):'')+'" '+(an?'disabled':'data-a="case" data-c="'+c.id+'" data-v="'+j+'"')+'>'+o[0]+'</button>';}).join('')+'</div>'+(an?'<div class="fb '+['bad','mid','good'][s.o[v][1]]+'"><p>'+fx(s.o[v][2])+'</p>'+(s.o[v][1]<2?'<p class="mu"><b>الأنسب:</b> '+s.o.filter(function(o){return o[1]===2;})[0][0]+'. '+fx(s.o.filter(function(o){return o[1]===2;})[0][2])+'</p>':'')+'</div>':'')+'</section>';});
  if(a.length===c.s.length){var nx=D.ST.filter(function(x){return (S.st[x.id]||[]).length<x.s.length;})[0];h+='<div class="acts">'+(nx?'<a class="btn big" href="#/cases/'+nx.id+'">الموقف التالي: '+nx.n+ic('next')+'</a>':nextBtn(3))+'<button type="button" class="lnk" data-a="cagain" data-v="'+c.id+'">'+ic('re')+'أعد الموقف</button></div>';}
  return h+'</div></div>';};

/* ---------- القرار والبطاقة ---------- */
var AB='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
function bits(n,l){var s=n.toString(2);while(s.length<l)s='0'+s;return s.slice(-l);}
function crc(b){var c=21;for(var i=0;i<b.length;i++){c=((c<<1)^((c>>5&1)^(+b[i])?0x2D:0))&63;}return c;}
function mkCode(){var ok=function(A,v){return D.Q.map(function(q,i){return A[i]===q[v][2]?1:0;}).join('');};
  var b='01'+bits({'10':0,'11':1,p:2}[S.role]||0,2)+ok(S.pre,'a')+ok(S.post,'b')+bits(S.preC,3)+bits(S.postC,3)+bits(S.chg,2)+bits(Math.floor(Math.random()*1024),10);b+=bits(crc(b),6);var o='';for(var i=0;i<40;i+=5)o+=AB[parseInt(b.slice(i,i+5),2)];return o;}
function rdCode(t){t=String(t).toUpperCase().replace(/[^0-9A-Z]/g,'').replace(/O/g,'0').replace(/[IL]/g,'1');if(t.length!==8)return null;var b='';for(var i=0;i<8;i++){var x=AB.indexOf(t[i]);if(x<0)return null;b+=bits(x,5);}
  if(b.slice(0,2)!=='01'||crc(b.slice(0,34))!==parseInt(b.slice(34),2))return null;var A=function(s){return s.split('').map(Number);},n=function(a,l){return parseInt(b.substr(a,l),2);};
  var r=n(2,2),pc=n(16,3),qc=n(19,3),g=n(22,2);if(r>2||pc>4||qc>4||g>2)return null;return {code:t,role:['10','11','p'][r],pre:A(b.slice(4,10)),post:A(b.slice(10,16)),pc:pc+1,qc:qc+1,chg:g};}
function sum(a){return a.reduce(function(x,y){return x+y;},0);}
ROUTES.decide=function(){if(!preDone())return head(4)+guard();var h;
  if(!postDone())return head(4,'ستة أسئلة مكافئة للأولى، ثم بطاقة قرارك.')+quiz('post');
  if(!S.code){S.code=mkCode();save();}
  var r=rdCode(S.code),a=sum(r.pre),b=sum(r.post),c=cur(),sel=[c.m].concat(c.s),n=count(sel),tops=D.CAT.filter(function(x){return n.by[x[0]];}).sort(function(x,y){return n.by[y[0]]/TOT[y[0]]-n.by[x[0]]/TOT[x[0]];}).slice(0,4),full=simDone();
  h=head(4,b>a?'وصلت إلى خصب، ومعرفتك بالضوابط أوسع مما كانت في صور.':'وصلت إلى خصب. راجع الإجابات أدناه، فهي أهم ما في هذه المحطة.')+'<div class="wrap dc"><section class="sheet ba"><div class="ba-n"><span><small>في صور</small><b>'+N(a)+'<i>من ٦</i></b></span>'+ic('next')+'<span class="to"><small>في خصب</small><b>'+N(b)+'<i>من ٦</i></b></span></div><ul class="rv6">'+D.Q.map(function(q,i){var ok=r.post[i];return '<li class="'+(ok?'ok':'no')+'">'+ic(ok?'check':'x')+'<div><b>'+q.c+'</b><p>'+q.why+'</p></div></li>';}).join('')+'</ul></section>'+
  '<section class="pass" id="card"><header><div><b>بطاقة قراري</b><small>بوصلة مستقبلي'+(INFO.school?' · '+esc(INFO.school):'')+'</small></div>'+stamp(4)+'</header>'+
  (full?'<dl><div><dt>مواد الصف '+(S.mode==='12'?'الثاني عشر':'الحادي عشر')+'</dt><dd class="sb">'+sel.map(function(x){return '<span>'+D.SUB[x]+'</span>';}).join('')+'</dd></div><div><dt>ما تفتحه هذه المواد</dt><dd>'+progs(n.all)+' من '+N(P.length)+'<ul class="tp">'+tops.map(function(x){var p=n.by[x[0]]/TOT[x[0]]*100;return '<li><span>'+x[1]+'</span><i><u style="width:'+p+'%;background:'+x[3]+'"></u></i><em>'+N(n.by[x[0]])+' من '+N(TOT[x[0]])+'</em></li>';}).join('')+'</ul></dd></div>':'<dl><div><dt>موادي</dt><dd>لم تكتمل بعد. <a href="#/sim">أكملها في محطة مسقط</a>.</dd></div>')+
  '<div><dt>ميولي</dt><dd>'+(holDone()&&holScore()[holTop()[0]]?holTop().slice(0,2).map(function(k){return D.HT[k][0];}).join('، ثم '):'لم تُقَس بعد. <a href="#/me">محطة قريات</a>')+'</dd></div></dl><div class="tk"><h3>نناقشه في البيت</h3><ol>'+D.PAR.talk.slice(0,3).map(function(t){return '<li>'+t+'</li>';}).join('')+'</ol><div class="ln" aria-hidden="true"><span>ملاحظات ولي الأمر</span><u></u><u></u></div></div></section>'+
  '<section class="sheet cd"><div><h2>رمز نتيجتك</h2><p>يحمل عدد إجاباتك الصحيحة ومستوى ثقتك وفئتك (العاشر أو الحادي عشر أو ولي أمر)، ولا يحمل اسمًا ولا موادك. يستعمله أخصائي التوجيه المهني لقياس أثر المبادرة.</p></div><div class="cd-b"><bdi class="code">'+S.code.slice(0,4)+'-'+S.code.slice(4)+'</bdi><div class="acts">'+(CLOUD.on?'<button type="button" class="btn" data-a="send"'+(S.sent?' disabled':'')+'>'+ic(S.sent?'check':'send')+(S.sent?'وصل إلى الأخصائي':'أرسل الرمز إلى الأخصائي')+'</button>':'')+'<button type="button" class="btn gl" data-a="copy" data-v="'+S.code+'">'+ic('copy')+'نسخ</button></div></div></section><div class="acts cen np"><button type="button" class="btn big" data-a="print">'+ic('print')+'اطبع البطاقة أو احفظها PDF</button><button type="button" class="lnk" data-a="fresh">'+ic('re')+'بدء رحلة جديدة لشخص آخر</button></div></div>';return h;};

/* ---------- ولي الأمر، الضوابط، الخصوصية ---------- */
/* دليل المدرسة: تطبيق المبادرة في أي مدرسة */
ROUTES.school=function(){var T=[['٥','التهيئة','اعرض الغلاف على الشاشة، واسأل: من يعرف كم مادة سيختار؟'],['٥','ما أعرفه الآن','يجيب كل طالب وحده. لا تصحح شيئًا.'],['٥','ميولي','ثمانية عشر نشاطًا، ثم يقارن كل طالبين نتيجتيهما.'],['١٢','موادي','يجرّب كل طالب ثلاثة اختيارات مختلفة، ويلاحظ أي المجالات تتسع.'],['١٠','مواقف وقرارات','مجموعات من أربعة، ولكل مجموعة طالب من الثلاثة.'],['٨','قراري','القياس البعدي، ثم تُطبع البطاقة أو تُحفظ وتذهب إلى البيت.']];
  return '<section class="band"><div class="wrap band-g"><div><h1>في مدرستك</h1><p>حصة واحدة وجهاز لكل طالب أو طالبين. لا حسابات ولا تجهيز، ويرى أخصائي التوجيه المهني الأثر في اليوم نفسه.</p><div class="acts"><button type="button" class="btn big" data-a="print">'+ic('print')+'اطبع خطة الحصة</button><a class="btn big gl" href="#/desk">مكتب الأخصائي</a></div></div><img src="img/lab.webp" alt="طالبة وطالب في مختبر العلوم بمدرسة عُمانية" width="1536" height="1024"></div></section>'+
  '<section class="wrap nar2 sec"><h2>خطة الحصة، ٤٥ دقيقة</h2><ol class="pln">'+T.map(function(t){return '<li class="rv"><b>'+t[0]+'<small>'+(t[0].length>1&&t[0]!=='١٠'?'دقيقة':'دقائق')+'</small></b><div><h3>'+t[1]+'</h3><p>'+t[2]+'</p></div></li>';}).join('')+'</ol></section>'+
  '<section class="tint"><div class="wrap sec"><img class="wide" src="img/counselor.webp" alt="أخصائية توجيه مهني مع طلبة حول جهاز لوحي" loading="lazy" width="1536" height="1024"><div class="do2"><div><h2>لقاء أولياء الأمور</h2><p>ابدأ بالأفكار الشائعة في «ركن ولي الأمر»، ثم افتحوا البوصلة على الشاشة وجرّبوا اختيارًا يقترحه الحضور. ولي الأمر الذي يُتم الرحلة يُحسب في القياس بفئته.</p></div><div><h2>جمع الأثر دون أسماء</h2><p>بعد المحطة الأخيرة يظهر لكل مشارك رمز من ثماني خانات. اجمع الرموز في ورقة أو رسالة والصقها في مكتب الأخصائي، فتظهر المقارنة بين ما قبل الرحلة وما بعدها.</p></div></div></div></section>';};
ROUTES.parents=function(){return '<section class="band"><div class="wrap band-g"><div><h1>ركن ولي الأمر</h1><p>عشر دقائق تكفي لتعرف ما تقوله الضوابط، وكيف تفتح مع ابنك حوارًا هادئًا قبل موعد الاختيار.</p><div class="acts"><a class="btn big" href="#/pre">ابدأ رحلتك'+ic('next')+'</a><a class="btn big gl" href="#/sim">افتحا البوصلة معًا</a></div></div><img src="img/family.webp" alt="أسرة عُمانية تناقش اختيار المواد" width="1536" height="1024"></div></section>'+
  '<section class="wrap sec"><h2>كيف تساعد دون أن تختار عنه</h2><ol class="do">'+D.PAR.do.map(function(x,i){return '<li class="rv"><span>'+N(i+1)+'</span><div><h3>'+x[0]+'</h3><p>'+x[1]+'</p></div></li>';}).join('')+'</ol></section>'+
  '<section class="tint"><div class="wrap sec"><h2>أفكار شائعة، وما تقوله الأرقام</h2><div class="my">'+D.PAR.myth.map(function(m,i){return '<details class="rv"'+(i?'':' open')+'><summary>'+m[0]+'<i>'+ic('plus')+'</i></summary><p>'+fx(m[1])+'</p></details>';}).join('')+'</div></div></section>'+
  '<section class="wrap sec cnsl"><div><h2>أسئلة تفتح الحوار</h2><ul class="tkq">'+D.PAR.talk.map(function(t){return '<li>'+t+'</li>';}).join('')+'</ul><p>وإذا بقي الخلاف، فأخصائي التوجيه المهني في المدرسة طرف محايد يعرف الضوابط ويسمعكما معًا.</p><a class="lnk" href="#/rules">الضوابط كاملة'+ic('next')+'</a></div><img src="img/parents-night.webp" alt="أب وابنته يقرآن بطاقة المواد مساءً وبينهما دلة القهوة" loading="lazy" width="800" height="800"></section>';};
var RG='11';
ROUTES.rules=function(){var L=D.RULES[RG==='12'?'g12':'g11'];return '<header class="sh wrap"><h1>ضوابط اختيار المواد '+D.RULES.year+'</h1><p>صياغة ميسّرة لبنود الوثيقة. عند أي اختلاف فالمرجع هو الوثيقة الرسمية وما تبلّغك به المدرسة.</p></header><div class="wrap nar2"><div class="seg two"><button type="button" data-a="rg" data-v="11" class="'+(RG==='11'?'on':'')+'"><b>لطلبة العاشر</b><small>مواد الصف الحادي عشر</small></button><button type="button" data-a="rg" data-v="12" class="'+(RG==='12'?'on':'')+'"><b>لطلبة الحادي عشر</b><small>مواد الصف الثاني عشر</small></button></div><dl class="rl">'+L.map(function(r){return '<div class="rv"><dt>'+r[0]+'</dt><dd>'+r[1]+(r[2].length?'<ul>'+r[2].map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul>':'')+'</dd></div>';}).join('')+'</dl><blockquote>'+D.RULES.note+'<cite>'+D.RULES.src+'</cite></blockquote><div class="acts cen"><a class="btn big gl" href="docs/dawabit-2027-2028.pdf" target="_blank" rel="noopener">'+ic('book')+'الوثيقة الرسمية PDF</a><a class="btn big" href="#/sim">طبّقها على موادك'+ic('next')+'</a></div></div>';};
ROUTES.privacy=function(){return '<header class="sh wrap"><h1>الخصوصية</h1><p>لا نجمع بيانات شخصية للطلبة.</p></header><div class="wrap nar2"><dl class="rl"><div><dt>ما يبقى على جهازك</dt><dd>إجاباتك وميولك وموادك وبطاقة قرارك. تُحذف كلها عند «بدء رحلة جديدة».</dd></div><div><dt>ما قد يصل إلى الأخصائي</dt><dd>رمز من ثماني خانات، ولا يُرسل إلا إذا ضغطت زر الإرسال. يحمل عدد الإجابات الصحيحة قبل الرحلة وبعدها، ومستوى الثقة، والفئة. لا اسم فيه ولا مدرسة ولا مواد.</dd></div><div><dt>ما يُحسب للإحصاء</dt><dd>عدد الزيارات، وبدء الرحلة، والمحطات المكتملة، والفئة (العاشر أو الحادي عشر أو ولي أمر). تُرسل تلقائيًا برقم عشوائي لا يدل على صاحبه، ولا تتضمن أي إجابة.</dd></div><div><dt>ما لا نطلبه أبدًا</dt><dd>الاسم، والهاتف، والبريد، والرقم المدني، والصورة، والدرجات.</dd></div></dl><div class="acts"><button type="button" class="btn gl" data-a="fresh">'+ic('re')+'احذف بياناتي من هذا الجهاز</button></div></div>';};

/* ---------- الأفعال ---------- */
function turn(f){var q=$('#qz');if(!q||RM){f();re();return;}q.classList.add('out');setTimeout(function(){f();re();var n=$('#qz');if(n)n.classList.add('inn');},210);}
var ACT={
 role:function(v){S.role=v;S.mode=v==='11'?'12':'11';E11=true;save();snd('on');re();},
 ans:function(v,b){var k=b.dataset.k;S[k][QI[k]]=+v;save();mark(b);snd('tap');turn(function(){QI[k]++;});},
 conf:function(v,b){var k=b.dataset.k;S[k+'C']=+v;save();mark(b);snd('tap');if(k==='pre'){snd('stamp');turn(function(){QI.pre=0;});}else turn(function(){QI.post=7;});},
 chg:function(v,b){S.chg=+v;save();mark(b);snd('stamp');turn(function(){QI.post=0;});setTimeout(function(){scrollTo(0,0);},260);},
 qback:function(v,b){snd('page');turn(function(){QI[b.dataset.k]--;});},
 hol:function(v,b){S.hol[HI]=+v;save();mark(b);snd('tap');turn(function(){if(HI<17)HI++;else{HS=false;HI=0;snd('ok');}});},
 hback:function(){snd('page');HS=true;turn(function(){HI--;});},
 hagain:function(){S.hol=[];HI=0;HS=false;save();re();},
 mode:function(v){S.mode=v;if(v==='12')E11=true;save();snd('page');re();},
 to12:function(){E11=false;if(!S.s12||bad12()){S.m12=S.m11;S.s12=S.s11.slice();}save();snd('ok');re();},
 ed11:function(){E11=true;S.s12=null;S.m12='';save();re();},
 tg:function(v){S[v]=!S[v];if(v==='b80'&&!S.b80&&S.m11==='bas'&&S.m12==='adv')S.m12='bas';if(v==='e80'&&!S.e80&&S.s12&&S.s11.indexOf('eng2')<0)S.s12=S.s12.filter(function(x){return x!=='eng2';});save();snd(S[v]?'on':'off');re();},
 math:function(v,b){var in11=b.dataset.md==='11';if(in11&&S.mode==='12'){S.m11=v;}else{var w=whyMath(v);if(w){no(b,w);return;}if(S.mode==='12')S.m12=v;else S.m11=v;}save();snd('on');re();},
 sub:function(v,b){var sv=S.mode;if(b.dataset.md==='11')S.mode='11';var c=cur(),i=c.s.indexOf(v),w=i>=0?whyDrop(v,c.s):whyAdd(v,c.s);if(w){S.mode=sv;no(b,w);return;}
   if(i>=0)c.s.splice(i,1);else c.s.push(v);if(S.mode==='12')S.s12=c.s;else S.s11=c.s;S.mode=sv;save();LIM=12;snd(i>=0?'off':c.s.length===3?'ok':'on');re();},
 cat:function(v){CATF=v;LIM=12;snd('tap');pl();},near:function(){NEAR=!NEAR;LIM=12;snd('tap');pl();},more:function(){LIM+=24;snd('page');pl();},prog:function(v){openProg(+v);},
 close:function(){$('#dlg').close();},
 case:function(v,b){var id=b.dataset.c,a=S.st[id]=S.st[id]||[],c=D.ST.filter(function(x){return x.id===id;})[0],o=c.s[a.length].o[+v];a.push(+v);save();snd(['no','tap','ok'][o[1]]);re();var f=$('#cq'+(a.length-1)+' .fb');if(f)f.scrollIntoView({behavior:RM?'auto':'smooth',block:'center'});},
 cagain:function(v){S.st[v]=[];save();re();scrollTo(0,0);},
 try:function(v){TI=+v;$$('#tryS button').forEach(function(b,i){b.classList.toggle('on',i===TI);b.setAttribute('aria-pressed',i===TI);});snd('on');setDial('dH',count(TRY[TI]));},
 rg:function(v){RG=v;snd('page');re();},
 fresh:function(){dlg('<h2>بدء رحلة جديدة؟</h2><p>ستُحذف إجابات هذه الرحلة وبطاقتها من الجهاز.</p><div class="acts"><button type="button" class="btn" data-a="fresh2">نعم، ابدأ من جديد</button><button type="button" class="btn gl" data-a="close">تراجع</button></div>');},
 fresh2:function(){$('#dlg').close();S=BLANK();QI={pre:0,post:0};HI=0;HS=false;DST={};save();if(R==='pre')re();else go('#/pre');},
 send:function(v,b){b.disabled=true;CLOUD.sendCode(S.code).then(function(){S.sent=true;save();snd('ok');re();toast('وصل الرمز. شكرًا لمشاركتك.');},function(){b.disabled=false;toast('تعذّر الإرسال. تحقق من الاتصال، أو سلّم الرمز مكتوبًا.');});},
 copy:function(v){var ok=function(){snd('ok');toast('نُسخ');};if(navigator.clipboard&&isSecureContext)navigator.clipboard.writeText(v).then(ok,function(){toast('تعذّر النسخ');});},
 print:function(){print();}
};
function bad12(){return S.s12.length!==3;}
function mark(b){$$('.op',b.parentNode).forEach(function(x){x.classList.toggle('on',x===b);});}
function no(b,w){snd('no');b.classList.remove('shk');void b.offsetWidth;b.classList.add('shk');toast(w);}
function pl(){var x=$('#pl'),f=document.activeElement&&document.activeElement.id==='pq';x.innerHTML=plist();if(f){var q=$('#pq');q.focus();q.setSelectionRange(q.value.length,q.value.length);}}
document.addEventListener('click',function(e){var s=e.target.closest('.d-s');if(s){pick(s);return;}var b=e.target.closest('[data-a]');if(b&&ACT[b.dataset.a]){ACT[b.dataset.a](b.dataset.v,b);return;}if(e.target.closest('a[href^="#"]'))snd('tap');});
function pick(s){var k=s.dataset.cat;if(s.closest('#dS')){CATF=k;LIM=12;pl();$('#pl').scrollIntoView({behavior:RM?'auto':'smooth'});snd('tap');}else{go('#/sim');CATF=k;}}
document.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.closest('.d-s')){e.preventDefault();pick(e.target.closest('.d-s'));}});
document.addEventListener('input',function(e){if(e.target.id==='pq'){QS=e.target.value;LIM=12;pl();}});

/* ---------- الشريط العلوي ---------- */
function tools(){var s=$('#bSnd'),d=document.documentElement.getAttribute('data-theme')==='night';s.innerHTML=ic(SND.isOn()?'snd':'mute');s.setAttribute('aria-pressed',SND.isOn());s.setAttribute('aria-label','أصوات التفاعل');$('#bSea').innerHTML=ic('sea');$('#bSea').setAttribute('aria-label','صوت البحر');$('#bThm').innerHTML=ic(d?'sun':'moon');$('#bThm').setAttribute('aria-label',d?'وضع النهار':'وضع الليل');}
$('#bSnd').onclick=function(){SND.toggle();tools();};$('#bSea').onclick=function(){this.setAttribute('aria-pressed',SND.sea());};
$('#bThm').onclick=function(){var n=document.documentElement.getAttribute('data-theme')==='night'?'day':'night';document.documentElement.setAttribute('data-theme',n);try{localStorage.setItem('bosla:theme',n);}catch(e){}snd('page');tools();};
[['home','home','الرحلة'],['sim','comp','موادي'],['parents','fam','ولي الأمر'],['rules','book','الضوابط']].forEach(function(x){$('.tabs [data-n='+x[0]+']').innerHTML=ic(x[1])+'<span>'+x[2]+'</span>';});
addEventListener('scroll',function(){$('#top').classList.toggle('solid',scrollY>30);},{passive:true});
var DP=null;addEventListener('beforeinstallprompt',function(e){e.preventDefault();DP=e;});
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)$('#bIns').hidden=true;
$('#bIns').onclick=function(){if(DP){DP.prompt();DP=null;return;}dlg('<h2>تثبيت المنصة على جهازك</h2><ul class="gd"><li><b>آيفون وآيباد (Safari):</b> اضغط زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية».</li><li><b>ماك (Safari):</b> قائمة ملف، ثم «إضافة إلى Dock».</li><li><b>أندرويد وكروم:</b> قائمة المتصفح، ثم «تثبيت التطبيق».</li></ul>');};

window.APP={S:function(){return S;},routes:ROUTES,hook:HOOK,act:ACT,re:re,esc:esc,N:N,cnt:cnt,ic:ic,snd:snd,toast:toast,dlg:dlg,rd:rdCode,sum:sum,$:$,$$:$$,info:function(){return INFO;},setInfo:function(o){try{localStorage.setItem('bosla:info',JSON.stringify(o));}catch(e){}applyInfo(o);},route:route};
applyInfo();tools();
if(CLOUD.on)CLOUD.info().then(function(d){if(d&&(d.school||d.name))window.APP.setInfo({name:d.name||'',school:d.school||''});},function(){});
document.addEventListener('DOMContentLoaded',function(){route();track();if(vOn())Object.keys(VT.q).forEach(vSend);});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(function(){});
})();
