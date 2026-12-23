/* ملف إنجاز المعلم الأول ، لغة إنجليزية ، مدرسة قدى · المحرك
   أربعة محاور بأقسامها كما طلبتها المعلمة، ومبادرة Spelling Bee بثلاث مراحل لكل منها تواريخ وشواهد،
   وأعمال (صور، ملفات، روابط، وصف) تظهر فورًا بالشكل نفسه، ومزامنة آمنة (safe-sync.js)،
   ورابط مشاهدة للإدارة (?view=1) لا يعدّل شيئًا.
   © 2026 جميع الحقوق محفوظة. */
(function(){
'use strict';
var Z=window.SafeSync,K='qada',VER=1,WRITER=(window.SAFE_SYNC&&window.SAFE_SYNC.email)||'';
var VIEW=/[?&]view=1/.test(location.search),S=null,ED=false,ROUTE={v:'home'},FIRST=true,Q='',SELY='',FIRSTY='2026 / 2027';
var $=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function uid(p){return (p||'x')+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
function clone(o){return JSON.parse(JSON.stringify(o));}
function fdate(d,short){if(!d)return '';try{var x=new Date(d+(String(d).length===10?'T12:00:00':''));return x.toLocaleDateString('ar-OM-u-nu-latn',short?{day:'numeric',month:'short'}:{day:'numeric',month:'long',year:'numeric'});}catch(e){return d;}}
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function lsget(k,d){try{var v=localStorage.getItem(K+':'+k);return v==null?d:v;}catch(e){return d;}}
function lsset(k,v){try{localStorage.setItem(K+':'+k,v);}catch(e){}}
function plural(n,one,two,few,many){n=+n||0;if(n===0)return 'لا '+many;if(n===1)return one;if(n===2)return two;if(n<=10)return n+' '+few;return n+' '+many;}

/* ---------------- الأيقونات ---------------- */
var IC={
  plus:'<path d="M12 5v14M5 12h14"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  img:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  file:'<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5"/>',
  pdf:'<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M8.5 15.5h1.2a1.3 1.3 0 000-2.6H8.5V17M13 12.9V17h1a2 2 0 000-4.1z"/>',
  link:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  play:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/>',
  note:'<path d="M5 4h14v12l-4 4H5z"/><path d="M15 20v-4h4M8 9h8M8 13h5"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  copy:'<rect x="9" y="9" width="12" height="12" rx="3"/><path d="M5 15V5a2 2 0 012-2h10"/>',
  wa:'<path d="M3.5 20.5l1.3-4A8.5 8.5 0 1112 20.5a8.6 8.6 0 01-4.3-1.2z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .8a4.5 4.5 0 01-2.2-2.2l.8-1-1-2z"/>',
  back:'<path d="M9 6l6 6-6 6"/>',
  arrow:'<path d="M15 6l-6 6 6 6"/>',
  dl:'<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z"/><path d="M17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  folder:'<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  check:'<path d="M5 12l5 5 9-10"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  lock:'<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 018 0v3"/>',
  out:'<path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3M10 17l-5-5 5-5M5 12h11"/>',
  star:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0M16 4.5a3.5 3.5 0 010 7M18 14a5.5 5.5 0 013.5 6"/>',
  chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0012 3z"/>',
  heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>',
  grow:'<path d="M12 21v-9M12 12c0-4 3-7 8-7 0 5-3 7-8 7zM12 15c0-3-2.5-5-6.5-5 0 3.5 2.5 5 6.5 5z"/>',
  flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  bee:'<ellipse cx="12" cy="14" rx="5" ry="6"/><path d="M7.5 12h9M7.3 15.5h9.4M9 8.5C7 6 4 6 3.5 8s2 3.5 5 3M15 8.5c2-2.5 5-2.5 5.5-.5s-2 3.5-5 3M10 5l-1-2M14 5l1-2"/>'
};
function ic(n,c){return '<svg class="i'+(c?' '+c:'')+'" viewBox="0 0 24 24">'+(IC[n]||IC.folder)+'</svg>';}
var STAR='<svg class="wm" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2"><rect x="20" y="20" width="60" height="60"/><rect x="20" y="20" width="60" height="60" transform="rotate(45 50 50)"/><circle cx="50" cy="50" r="14"/></svg>';
var FLYER='<svg class="flyer" viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="22" cy="20" rx="12" ry="9" fill="#fff" opacity=".85" transform="rotate(-25 22 20)"/><ellipse cx="40" cy="18" rx="11" ry="8" fill="#fff" opacity=".7" transform="rotate(20 40 18)"/><ellipse cx="32" cy="38" rx="16" ry="12" fill="#E2AE52"/><path d="M24 28c-2 6-2 14 0 20M32 26v24M40 28c2 6 2 14 0 20" stroke="#1C1F3F" stroke-width="4"/><circle cx="48" cy="34" r="6" fill="#1C1F3F"/></svg>';

/* ---------------- المحتوى الأصلي (كما طلبته المعلمة) ---------------- */
var AR=['','١','٢','٣','٤'];
var DOMS=[null,
  {n:1,t:'القيادة والإدارة والحوكمة',lat:'Leadership & Governance',img:'img/lead.jpg',c:'var(--d1)',h:'التخطيط للمادة، والإنماء المهني، وبيانات المعلمات، والاجتماعات، والإشراف.'},
  {n:2,t:'الإنجاز الدراسي',lat:'Student Achievement',img:'img/bee.jpg',c:'var(--d2)',h:'التحصيل الدراسي بخططه العلاجية والإثرائية، ومبادرة Spelling Bee.',f:'sepia(.55) saturate(1.5) brightness(1.2)'},
  {n:3,t:'التدريس والتقويم',lat:'Teaching & Assessment',img:'img/assess.jpg',c:'var(--d3)',h:'التقويم والاختبارات، وتحليل النتائج.'},
  {n:4,t:'النمو الشخصي والمناخ المدرسي',lat:'Growth & School Climate',img:'img/growth.jpg',c:'var(--d4)',h:'المشاريع التعليمية، والفعاليات.'}];
var SEED_SECS=[
  {id:'plan',g:1,i:'cal',t:'خطة المادة',h:'الخطط السنوية والفصلية وتوزيع المنهج'},
  {id:'pd',g:1,i:'grow',t:'خطة الإنماء المهني',h:'برامج ومشاغل الإنماء المهني للمعلمات'},
  {id:'staff',g:1,i:'users',t:'بيانات المعلمات',h:'سجل المعلمات ومؤهلاتهن وأنصبتهن'},
  {id:'meet',g:1,i:'chat',t:'الاجتماعات',h:'المحاضر والقرارات ومتابعتها'},
  {id:'sup',g:1,i:'eye',t:'الأساليب الإشرافية',h:'الزيارات الصفية وتبادل الزيارات والدروس التطبيقية'},
  {id:'rem',g:2,i:'heart',grp:'أ. التحصيل الدراسي',t:'الخطط العلاجية',h:'خطط دعم الطلبة ذوي التحصيل المنخفض'},
  {id:'enr',g:2,i:'star',grp:'أ. التحصيل الدراسي',t:'الخطط الإثرائية',h:'برامج رعاية الطلبة المجيدين'},
  {id:'exam',g:3,i:'check',t:'التقويم والاختبارات',h:'الاختبارات وأدوات التقويم ومراجعتها'},
  {id:'res',g:3,i:'chart',t:'تحليل النتائج',h:'نتائج الصفوف ونسب النجاح والجودة'},
  {id:'proj',g:4,i:'bulb',t:'المشاريع التعليمية',h:'مشاريع المادة وأثرها في الطلبة'},
  {id:'evt',g:4,i:'flag',t:'الفعاليات',h:'الأنشطة والمناسبات والمسابقات'}];
var STAGES=[{id:'bee1',n:'١',t:'المرحلة الأولى',lat:'First Round'},{id:'bee2',n:'٢',t:'المرحلة الثانية',lat:'Second Round'},{id:'bee3',n:'٣',t:'المرحلة النهائية',lat:'The Final',fin:1}];
function seedK(){return{cfg:{name:'الريم',year:'2026 / 2027',term:'الفصل الدراسي الأول',hero:'',heroTh:''},secs:clone(SEED_SECS),bee:{}};}
function fresh(){var s=seedK();s.v=VER;s.ev=[];return s;}

/* ---------------- التخزين المحلي ---------------- */
var DBP=null;
function idb(){if(DBP)return DBP;DBP=new Promise(function(res,rej){var q=indexedDB.open(K,1);q.onupgradeneeded=function(){var d=q.result;if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv');if(!d.objectStoreNames.contains('file'))d.createObjectStore('file');};q.onsuccess=function(){res(q.result);};q.onerror=function(){rej(q.error);};});return DBP;}
function iget(st,k){return idb().then(function(d){return new Promise(function(res){var t=d.transaction(st).objectStore(st).get(k);t.onsuccess=function(){res(t.result);};t.onerror=function(){res(undefined);};});}).catch(function(){return undefined;});}
function iset(st,k,v){return idb().then(function(d){return new Promise(function(res,rej){var tx=d.transaction(st,'readwrite');tx.objectStore(st).put(v,k);tx.oncomplete=function(){res();};tx.onerror=function(){rej(tx.error);};});});}
function fGet(id){return iget('file',id);}
function fPut(id,rec){return iset('file',id,{id:id,name:rec.name||'',type:rec.type||'',size:rec.blob?rec.blob.size:0,blob:rec.blob,t:Date.now()});}
var saveT=null;
function persist(){return iset('kv','state',S).catch(function(){toast('تعذّر الحفظ على هذا الجهاز');});}
function save(now){clearTimeout(saveT);if(now===true){persist();return;}saveT=setTimeout(persist,150);if(Z&&Z.changed)Z.changed();}
addEventListener('afuq:flush',function(){persist();if(Z&&Z.now)Z.now();});

/* ---------------- الملفات ---------------- */
var URLS={};
function blobOf(fid){return fGet(fid).then(function(m){if(m&&m.blob)return m.blob;return Z&&Z.fetch?Z.fetch(fid).then(function(r){return r&&r.blob;}):null;});}
function urlOf(fid){if(URLS[fid])return Promise.resolve(URLS[fid]);return blobOf(fid).then(function(b){if(!b)return null;URLS[fid]=URL.createObjectURL(b);return URLS[fid];});}
function hydrate(root){$$('[data-fid]',root||document).forEach(function(el){var f=el.getAttribute('data-fid');el.removeAttribute('data-fid');urlOf(f).then(function(u){if(!u)return;if(el.tagName==='IMG'||el.tagName==='VIDEO')el.src=u;else if(el.tagName==='A')el.href=u;else el.style.backgroundImage='url("'+u+'")';});});}
function fileIds(){var ids={};(S.ev||[]).forEach(function(e){(e.files||[]).forEach(function(f){if(f.id)ids[f.id]=1;});});if(S.cfg&&S.cfg.hero)ids[S.cfg.hero]=1;return ids;}
function canvasOf(img,max){var w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,r=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*r));c.height=Math.max(1,Math.round(h*r));c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c;}
function toBlob(c,q){return new Promise(function(res){c.toBlob(function(b){if(b&&b.type==='image/webp')return res(b);c.toBlob(function(b2){res(b2);},'image/jpeg',q);},'image/webp',q);});}
function loadImg(file){return new Promise(function(res,rej){var u=URL.createObjectURL(file),im=new Image();im.onload=function(){res({im:im,u:u});};im.onerror=function(){URL.revokeObjectURL(u);rej(new Error('img'));};im.src=u;});}
function addImage(file,max){return loadImg(file).then(function(o){var c=canvasOf(o.im,max||2000),t=canvasOf(o.im,480),th=t.toDataURL('image/jpeg',.72),w=c.width,h=c.height;URL.revokeObjectURL(o.u);
  return toBlob(c,.86).then(function(b){var fid=uid('f');return fPut(fid,{blob:b,name:file.name,type:b.type}).then(function(){return{f:{id:fid,name:file.name,type:b.type,size:b.size,w:w,h:h,img:1},th:th};});});});}
function addFile(file){var fid=uid('f');return fPut(fid,{blob:file,name:file.name,type:file.type||''}).then(function(){return{id:fid,name:file.name,type:file.type||'',size:file.size};});}
function fsize(n){if(!n)return '';if(n<1048576)return Math.max(1,Math.round(n/1024))+' ك.ب';return (n/1048576).toFixed(1)+' م.ب';}
function ext(n){var m=/\.([a-z0-9]{2,5})$/i.exec(n||'');return m?m[1].toUpperCase():'';}
function ftype(f){var t=(f.type||'')+' '+(f.name||'');if(f.img||/^image\//.test(f.type||''))return 'img';if(/pdf/i.test(t))return 'pdf';if(/^video\//.test(f.type||'')||/\.(mp4|mov|m4v|webm)$/i.test(f.name||''))return 'play';return 'file';}

/* ---------------- استعلامات ---------------- */
function secs(g){return (S.secs||[]).filter(function(s){return !s.del&&(!g||s.g===g);});}
function sec(id){var r=null;(S.secs||[]).forEach(function(s){if(s.id===id)r=s;});return r;}
function stage(id){var r=null;STAGES.forEach(function(s){if(s.id===id)r=s;});return r;}
function yOf(e){return e.y||FIRSTY;}
function years(){var o={};o[S.cfg.year]=1;(S.cfg.years||[]).forEach(function(y){o[y]=1;});(S.ev||[]).forEach(function(e){if(!e.del)o[yOf(e)]=1;});Object.keys(S.bee||{}).forEach(function(y){o[y]=1;});return Object.keys(o).sort().reverse();}
function yCount(y){return (S.ev||[]).filter(function(e){return !e.del&&yOf(e)===y;}).length;}
function yr(y){return '<bdi dir="ltr">'+esc(y)+'</bdi>';}
function past(){return SELY!==S.cfg.year;}
function beeOf(id){return ((S.bee||{})[SELY]||{})[id]||{};}
function evs(sid){return (S.ev||[]).filter(function(e){return !e.del&&yOf(e)===SELY&&(!sid||e.sec===sid)&&(e.sec.indexOf('bee')===0||(sec(e.sec)&&!sec(e.sec).del));}).sort(byDate);}
function ev(id){var r=null;(S.ev||[]).forEach(function(e){if(e.id===id)r=e;});return r;}
function byDate(a,b){return String(b.date||'').localeCompare(String(a.date||''))||(b.at||0)-(a.at||0);}
function byAdded(a,b){return (b.at||0)-(a.at||0);}
function domOf(sid){if(sid.indexOf('bee')===0)return DOMS[2];var s=sec(sid);return s?DOMS[s.g]:DOMS[1];}
function secName(sid){var st=stage(sid);if(st)return 'Spelling Bee ، '+st.t;var s=sec(sid);return s?s.t:'';}
function domCount(g){var n=0;secs(g).forEach(function(s){n+=evs(s.id).length;});if(g===2)STAGES.forEach(function(st){n+=evs(st.id).length;});return n;}
function stStatus(id){var b=beeOf(id),t=today();if(!b.a&&!b.b)return{k:'none',t:'لم يُحدَّد موعدها'};if(b.a&&t<b.a)return{k:'soon',t:'قادمة'};if(b.b&&t>b.b)return{k:'done',t:'اكتملت'};if(b.a&&t>=b.a)return{k:'now',t:'جارية الآن'};return{k:'soon',t:'قادمة'};}

/* ---------------- واجهة عامة ---------------- */
var toastT=null;
function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('on');},2600);}
function can(){return ED&&!VIEW;}
function needEd(){if(VIEW){toast('هذا رابط للمشاهدة فقط');return false;}if(!ED){loginDlg();return false;}return true;}
function dlg(id,title,body,foot,cls){var old=document.getElementById(id);if(old)old.remove();var d=document.createElement('dialog');d.id=id;d.className='dg '+(cls||'');
  d.innerHTML='<form method="dialog" class="dgf"><header class="dgh"><h3>'+title+'</h3><button type="button" class="dx" data-close aria-label="إغلاق">'+ic('x')+'</button></header><div class="dgb">'+body+'</div>'+(foot?'<footer class="dgfo">'+foot+'</footer>':'')+'</form>';
  document.body.appendChild(d);d.addEventListener('click',function(e){if(e.target===d||e.target.closest('[data-close]')){e.preventDefault();close(d);}});d.addEventListener('cancel',function(e){e.preventDefault();close(d);});
  if(d.showModal)d.showModal();else d.setAttribute('open','');return d;}
function close(d){if(!d)return;d.classList.add('out');setTimeout(function(){try{d.close();}catch(e){}d.remove();},180);}
function ask(title,msg,ok,danger){return new Promise(function(res){var d=dlg('dask',title,'<p class="dmsg">'+msg+'</p>','<button type="button" class="b2" data-close>تراجع</button><button type="button" class="b1'+(danger?' red':'')+'" id="aOk">'+(ok||'تأكيد')+'</button>','sm');
  $('#aOk',d).onclick=function(){close(d);res(true);};d.addEventListener('close',function(){res(false);});});}

/* ---------------- البطاقات ---------------- */
function cover(e,big){var c=domOf(e.sec).c;if(e.th)return '<div class="cv" style="--c:'+c+'"><img src="'+e.th+'" alt="" loading="lazy" decoding="async"></div>';
  var f=(e.files||[])[0],k=f?ftype(f):(e.link?'link':'note');return '<div class="cv ph" style="--c:'+c+'">'+ic(k)+(f&&ext(f.name)?'<em>'+esc(ext(f.name))+'</em>':'')+'</div>';}
function meta(e){var n=(e.files||[]).length,im=(e.files||[]).filter(function(f){return ftype(f)==='img';}).length,o=[];
  if(im)o.push(ic('img')+im);if(n-im)o.push(ic('file')+(n-im));if(e.link)o.push(ic('link'));return o.join('');}
function card(e,showSec){var c=domOf(e.sec).c;return '<article class="wk" data-rv data-open="'+e.id+'" style="--c:'+c+'" tabindex="0">'+cover(e)+
  '<div class="wb">'+(showSec?'<span class="ws">'+esc(secName(e.sec))+'</span>':'')+'<h4>'+esc(e.title||'بلا عنوان')+'</h4>'+(e.desc?'<p>'+esc(e.desc)+'</p>':'')+
  '<div class="wm2"><span>'+ic('cal')+(e.date?fdate(e.date):'بلا تاريخ')+'</span><span class="wf">'+meta(e)+'</span></div></div></article>';}
function empty(msg,sid){return '<div class="empty" data-rv><div class="ei">'+ic('folder')+'</div><b>'+msg+'</b><p>'+(VIEW?'ستظهر الأعمال هنا حين تضيفها المعلمة الأولى.':'أضيفي أول عمل، فيظهر هنا فورًا ويُحفظ ويتزامن.')+'</p>'+(VIEW?'':'<button class="btn g" data-act="add" data-sec="'+(sid||'')+'">'+ic('plus')+'أضيفي عملًا</button>')+'</div>';}

/* ---------------- الصفحة الرئيسية ---------------- */
function heroBg(){var c=S.cfg||{};return c.heroTh?' style="background-image:url('+c.heroTh+')"':'';}
function viewUrl(){return location.origin+location.pathname.replace(/index\.html$/,'')+'?view=1';}
function home(){
  var all=evs(),files=0,done=0;all.forEach(function(e){files+=(e.files||[]).length;});STAGES.forEach(function(s){if(stStatus(s.id).k==='done')done++;});
  var filled=0;secs().forEach(function(s){if(evs(s.id).length)filled++;});
  var h='<section class="hero"><div class="ph'+(S.cfg.hero?' own':'')+'"'+heroBg()+(S.cfg.hero?' data-fid="'+S.cfg.hero+'"':'')+'></div><div class="tint"></div><div class="wrap"><div>'+
    '<span class="badge"><i></i><span>'+greet()+'</span> ، مدرسة قدى</span>'+
    '<h1 class="ruqaa">ملف إنجاز <em>المعلم الأول</em></h1><div class="sub">لغة إنجليزية</div><div class="lat">Senior English Teacher Portfolio</div>'+
    '<div class="meta"><button class="ych" data-act="year">'+ic('cal')+'العام الدراسي '+yr(SELY)+(years().length>1?' ▾':'')+'</button>'+(past()?'':'<span>'+esc(S.cfg.term)+'</span>')+'<span class="today">'+todayStr()+'</span></div>'+
    '<div class="cta"><a class="btn g" href="#/d/1">'+ic('grid')+'تصفّحي المحاور</a>'+(VIEW?'<a class="btn o" href="#/latest">'+ic('clock')+'آخر الإضافات</a>':'<button class="btn o" data-act="add">'+ic('plus')+'أضيفي عملًا</button>')+'</div>'+
    '</div></div>'+(can()?'<button class="heroed" data-act="hero" title="تغيير صورة الواجهة">'+ic('camera')+'<span>صورة الواجهة</span></button>':'')+'<div class="curve"><svg viewBox="0 0 1440 120" preserveAspectRatio="none"><path d="M0 120V70C240 20 480 0 720 0s480 20 720 70v50z" fill="currentColor"/></svg></div></section>';
  h+='<div class="wrap"><section class="stats">'+
    stat('d1','folder',all.length,'عملًا موثّقًا')+stat('d3','grid',filled,'من '+secs().length+' أقسام فيها أعمال')+stat('d2','img',files,'صورة وملفًا')+stat('d4','trophy',done,'من 3 مراحل للمبادرة اكتملت')+'</section>';
  h+='<section class="vm"><div class="q dark" data-rv>'+STAR+'<span class="qm">“</span><h3>الرؤية</h3><p>بيئة تعليمية رائدة توظف التقانة بفاعلية وترسخ القيم والأخلاق؛ لإعداد متعلم متمكن ومعتز بهويته.</p></div>'+
    '<div class="q light" data-rv="1">'+STAR+'<span class="qm">“</span><h3>الرسالة</h3><p>توفير بيئة تعليمية محفزة توظف التقانة الحديثة بفاعلية، وتعزز القيم والأخلاق في نفوس الطلبة، وتنمي قدراتهم الإبداعية ومهاراتهم الحياتية، من خلال شراكة فاعلة بين المدرسة والأسرة والمجتمع؛ لإعداد جيل واعٍ ومسؤول وقادر على مواكبة متطلبات المستقبل.</p></div></section>';
  if(can()&&!all.length&&!past())h+='<section class="qs" data-rv><div class="qsh"><span class="k">ابدئي من هنا</span><h3>ثلاث خطوات ويكتمل ملفك</h3></div><div class="qsl"><button data-act="hero"><b>١</b><span>ضعي صورة مدرستك في الواجهة</span></button><button data-act="add"><b>٢</b><span>أضيفي أول عمل في أي قسم</span></button><button data-act="copyview"><b>٣</b><span>انسخي رابط الإدارة وأرسليه</span></button></div></section>';
  h+='<div data-rv class="sh" id="d"><div><span class="k">محاور الملف</span><h2>أربعة محاور</h2></div><p>اضغطي على أي قسم لتري أعماله أو تضيفي إليه، وتظهر الإضافة فورًا بالشكل نفسه.</p></div><section class="doms">';
  for(var g=1;g<=4;g++)h+=domCard(g);
  h+='</section></div>';
  h+=beeBlock(true);
  var lt=evs().sort(byAdded).slice(0,6);
  h+='<div class="wrap"><div data-rv class="sh"><div><span class="k">أولًا بأول</span><h2>آخر الإضافات</h2></div>'+(lt.length?'<a class="more" href="#/latest">عرض الكل '+ic('arrow')+'</a>':'<p>أحدث ما أُضيف إلى الملف يظهر هنا.</p>')+'</div>'+
    (lt.length?'<div class="wks">'+lt.map(function(e){return card(e,true);}).join('')+'</div>':empty('لا إضافات بعد'));
  h+=VIEW?'':'<section data-rv class="pr" id="pr"><div class="pi">'+ic('eye')+'</div><div><b>رابط الإدارة للمشاهدة</b><p>رابط خاص ترسلينه للإدارة، فتشاهد كل ما تضيفينه أولًا بأول دون أن تستطيع التعديل.</p></div><div class="prb"><button class="btn" data-act="copyview">'+ic('copy')+'نسخ الرابط</button><button class="btn wa" data-act="waview">'+ic('wa')+'واتساب</button></div></section>';
  h+=foot()+'</div>';
  return h;}
function stat(c,i,n,l){return '<div data-rv class="st" style="--c:var(--'+c+')"><div class="ic">'+ic(i)+'</div><div><b data-count="'+n+'">'+n+'</b><small>'+l+'</small></div></div>';}
function domCard(g){var D=DOMS[g],ss=secs(g),lis='',lastGrp='',last=null;
  ss.forEach(function(s){if(s.grp&&s.grp!==lastGrp){lis+='<li class="grp">'+esc(s.grp)+'</li>';lastGrp=s.grp;}var n=evs(s.id).length;evs(s.id).forEach(function(e){if(!last||(e.at||0)>(last.at||0))last=e;});
    lis+='<li><a href="#/s/'+s.id+'"><div><b>'+esc(s.t)+'</b><small>'+esc(s.h||'')+'</small></div><span class="'+(n?'has':'')+'">'+n+'</span></a></li>';});
  if(g===2){var bn=0;STAGES.forEach(function(st){bn+=evs(st.id).length;});lis+='<li class="star"><a href="#/bee"><div><b>ب. مبادرة Spelling Bee</b><small>ثلاث مراحل بتواريخها وشواهدها</small></div><span>'+(bn?bn+' شاهدًا':'3 مراحل')+'</span></a></li>';
    STAGES.forEach(function(st){evs(st.id).forEach(function(e){if(!last||(e.at||0)>(last.at||0))last=e;});});}
  return '<article data-rv class="dm" style="--c:'+D.c+'"><a class="im" href="#/d/'+g+'"><img loading="lazy" decoding="async" src="'+D.img+'" alt=""'+(D.f?' style="filter:'+D.f+'"':'')+'><span class="num">'+AR[g]+'</span><h3>'+D.t+'</h3></a><ul>'+lis+'</ul>'+
    '<div class="ft"><small>'+(last?'آخر إضافة: '+esc(last.title||'')+'':'لا أعمال بعد')+'</small>'+(VIEW?'<a class="go" href="#/d/'+g+'">عرض المحور</a>':'<button data-act="add" data-dom="'+g+'">'+ic('plus')+'أضيفي عملًا</button>')+'</div></article>';}
function greet(){var h=new Date().getHours(),g=h<12?'صباح الخير':(h<18?'طاب يومكِ':'مساء الخير');return VIEW?'ملف إنجاز أستاذة '+esc(S.cfg.name):g+'، أستاذة '+esc(S.cfg.name);}
function todayStr(){try{var d=new Date();return d.toLocaleDateString('ar-OM-u-nu-latn',{weekday:'long',day:'numeric',month:'long'})+' ، '+d.toLocaleDateString('ar-SA-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'long',year:'numeric'});}catch(e){return '';}}
function foot(){return '<footer><div class="fm"><i></i>مدرسة قدى ، قسم اللغة الإنجليزية<i></i></div><br>ملف إنجاز المعلم الأول ، العام الدراسي '+yr(SELY)+'</footer>';}

/* ---------------- Spelling Bee ---------------- */
function beeBlock(onHome){var h='<section class="bee" id="bee"><div class="bg"></div><div class="comb"></div><div class="wrap">'+
  '<div data-rv class="sh" style="margin-top:0"><div><span class="k">ب. مبادرة الإنجاز الدراسي</span><h2><span class="lat ttl">Spelling Bee</span></h2></div><p>ثلاث مراحل منفصلة، لكل مرحلة تاريخ بدايتها ونهايتها وشواهدها الخاصة بها.</p></div>'+
  '<div class="line">'+FLYER;
  STAGES.forEach(function(st,i){var b=beeOf(st.id),ss=stStatus(st.id),es=evs(st.id),th='';
    var imgs=es.filter(function(e){return e.th;}).slice(0,3);
    if(es.length){es.slice(0,3).forEach(function(e){th+='<button class="tb" data-open="'+e.id+'" title="'+esc(e.title)+'">'+(e.th?'<img src="'+e.th+'" alt="">':ic((e.files||[])[0]?ftype(e.files[0]):'note'))+'</button>';});
      for(var k=es.length;k<3;k++)th+=(can()&&k===es.length?'<button class="tb add" data-act="add" data-sec="'+st.id+'">'+ic('plus')+'</button>':'<div class="tb"></div>');}
    else th=can()?'<div class="tb add" data-act="add" data-sec="'+st.id+'" role="button">'+ic('plus')+'</div><div class="tb">'+ic('camera')+'</div><div class="tb">'+ic('file')+'</div>':'<div class="tb wait">'+ic('img')+'<span>ستظهر شواهد المرحلة هنا</span></div>';
    h+='<div data-rv="'+i+'" class="stg'+(st.fin?' fin':'')+' s-'+ss.k+'"><span class="chip">'+(st.fin&&ss.k==='done'?'التتويج ، ':'')+ss.t+'</span>'+
      '<div class="n">'+(st.fin?ic('trophy'):st.n)+'</div><h3>'+st.t+'</h3><div class="lat">'+st.lat+'</div>'+
      '<div class="dt"><button '+(can()?'data-act="stage" data-st="'+st.id+'"':'disabled')+'>تبدأ<b>'+(b.a?ic('cal')+fdate(b.a):(VIEW?'لم يُحدَّد':'أضيفي التاريخ'))+'</b></button><button '+(can()?'data-act="stage" data-st="'+st.id+'"':'disabled')+'>تنتهي<b>'+(b.b?ic('cal')+fdate(b.b):(VIEW?'لم يُحدَّد':'أضيفي التاريخ'))+'</b></button></div>'+
      (b.note?'<p class="snote">'+esc(b.note)+'</p>':'')+
      '<div class="ev">شواهد المرحلة <a href="#/bee/'+st.id+'">'+(es.length?plural(es.length,'شاهد واحد','شاهدان','شواهد','شاهدًا')+' '+ic('arrow'):'لا شواهد بعد')+'</a></div>'+
      '<div class="thumbs">'+th+'</div>'+(VIEW?'':'<button class="addev" data-act="add" data-sec="'+st.id+'">'+ic('plus')+'إضافة شاهد</button>')+'</div>';});
  h+='</div></div></section>';return h;}
function beePage(sid){var st=stage(sid);if(!st){return '<div class="page bee-page">'+beeBlock(false)+'<div class="wrap">'+foot()+'</div></div>';}
  var es=evs(sid),b=beeOf(sid),ss=stStatus(sid);
  return phead(DOMS[2],'Spelling Bee ، '+st.t,st.lat,'#/bee','مبادرة Spelling Bee',[(b.a?'تبدأ '+fdate(b.a):'البداية لم تُحدَّد'),(b.b?'تنتهي '+fdate(b.b):'النهاية لم تُحدَّد'),ss.t],'img/bee.jpg')+
    '<div class="wrap"><div class="tool">'+(can()?'<button class="btn o2" data-act="stage" data-st="'+sid+'">'+ic('cal')+'تواريخ المرحلة</button><button class="btn g" data-act="add" data-sec="'+sid+'">'+ic('plus')+'إضافة شاهد</button>':'')+'</div>'+
    (b.note?'<div class="noteb" data-rv>'+ic('note')+esc(b.note)+'</div>':'')+
    (es.length?'<div class="wks">'+es.map(function(e){return card(e);}).join('')+'</div>':empty('لا شواهد لهذه المرحلة بعد',sid))+
    '<div class="stnav">'+STAGES.map(function(x){return '<a href="#/bee/'+x.id+'" class="'+(x.id===sid?'on':'')+'">'+x.t+'<small>'+evs(x.id).length+'</small></a>';}).join('')+'</div>'+foot()+'</div>';}

/* ---------------- المحور والقسم ---------------- */
function phead(D,title,lat,back,backT,chips,img){return '<section class="phd" style="--c:'+D.c+'"><div class="pbg" style="background-image:url('+(img||D.img)+')'+(D.f&&!img?';filter:'+D.f:'')+'"></div><div class="ptint"></div><div class="wrap">'+
  '<a class="bk" href="'+back+'">'+ic('back')+backT+'</a><h1>'+esc(title)+'</h1>'+(lat?(/[\u0600-\u06FF]/.test(lat)?'<div class="psub">'+esc(lat)+'</div>':'<div class="lat">'+lat+'</div>'):'')+
  (chips&&chips.length?'<div class="meta">'+chips.map(function(c){return '<span>'+c+'</span>';}).join('')+'</div>':'')+'</div></section>';}
function domPage(g){var D=DOMS[g];if(!D)return home();var ss=secs(g),h='',lastGrp='';
  h+=phead(D,AR[g]+'. '+D.t,D.lat,'#/','الرئيسية',[plural(ss.length+(g===2?1:0),'قسم واحد','قسمان','أقسام','قسمًا'),plural(domCount(g),'عمل واحد','عملان','أعمال','عملًا')]);
  h+='<div class="wrap"><p class="lead" data-rv>'+D.h+'</p><div class="dtabs">'+[1,2,3,4].map(function(x){return '<a href="#/d/'+x+'" class="'+(x===g?'on':'')+'" style="--c:'+DOMS[x].c+'"><span>'+AR[x]+'</span>'+DOMS[x].t+'</a>';}).join('')+'</div><div class="secs">';
  ss.forEach(function(s,i){if(s.grp&&s.grp!==lastGrp){h+='<div class="sgrp" data-rv>'+esc(s.grp)+'</div>';lastGrp=s.grp;}h+=secCard(s,D,i);});
  if(g===2){h+='<div class="sgrp" data-rv>ب. مبادرة Spelling Bee</div><a data-rv class="sc beec" href="#/bee"><div class="sct"><span class="sci">'+ic('bee')+'</span><div><h3>مبادرة Spelling Bee</h3><p>المرحلة الأولى ، المرحلة الثانية ، المرحلة النهائية</p></div></div><div class="scs">'+
    STAGES.map(function(st){var ss2=stStatus(st.id);return '<span class="sp2 s-'+ss2.k+'">'+st.t+' ، '+ss2.t+'</span>';}).join('')+'</div></a>';}
  h+='</div>'+(can()?'<button class="addsec" data-act="newsec" data-dom="'+g+'">'+ic('plus')+'إضافة قسم جديد لهذا المحور</button>':'')+foot()+'</div>';return h;}
function secCard(s,D,i){var es=evs(s.id),th=es.filter(function(e){return e.th;}).slice(0,3);
  return '<a data-rv="'+(i%3)+'" class="sc" href="#/s/'+s.id+'" style="--c:'+D.c+'"><div class="sct"><span class="sci">'+ic(s.i||secIcon(s.id))+'</span><div><h3>'+esc(s.t)+'</h3><p>'+esc(s.h||'')+'</p></div><span class="scn'+(es.length?' has':'')+'">'+es.length+'</span></div>'+
    (th.length?'<div class="scth">'+th.map(function(e){return '<img src="'+e.th+'" alt="" loading="lazy">';}).join('')+'</div>':'')+
    '<div class="scf">'+(es.length?'آخر عمل: '+esc(es[0].title||'')+(es[0].date?' ، '+fdate(es[0].date,1):''):'لا أعمال بعد')+ic('arrow')+'</div></a>';}
function secPage(id){var s=sec(id);if(!s||s.del)return domPage(1);var D=DOMS[s.g],es=evs(id);
  var h=phead(D,s.t,s.h,'#/d/'+s.g,AR[s.g]+'. '+D.t,[(s.grp?esc(s.grp):''),plural(es.length,'عمل واحد','عملان','أعمال','عملًا')].filter(Boolean));
  h+='<div class="wrap"><div class="tool">'+(es.length>3?'<label class="srch">'+ic('search')+'<input type="search" id="q" placeholder="ابحثي في أعمال القسم" value="'+esc(Q)+'"></label>':'')+'<span class="sp"></span>'+
    (can()?'<button class="btn o2" data-act="editsec" data-sec="'+id+'">'+ic('edit')+'تعديل القسم</button><button class="btn g" data-act="add" data-sec="'+id+'">'+ic('plus')+'أضيفي عملًا</button>':'')+'</div>';
  var list=es.filter(match);
  h+=es.length?(list.length?'<div class="wks">'+list.map(function(e){return card(e);}).join('')+'</div>':'<p class="nores">لا نتائج للبحث.</p>'):empty('لم يُضف عمل لهذا القسم بعد',id);
  var sib=secs(s.g);h+='<div class="stnav">'+sib.map(function(x){return '<a href="#/s/'+x.id+'" class="'+(x.id===id?'on':'')+'">'+esc(x.t)+'<small>'+evs(x.id).length+'</small></a>';}).join('')+'</div>';
  return h+foot()+'</div>';}
function secIcon(id){var r='folder';SEED_SECS.forEach(function(x){if(x.id===id)r=x.i;});return r;}
function match(e){if(!Q)return true;var q=Q.toLowerCase();return [e.title,e.desc,secName(e.sec)].join(' ').toLowerCase().indexOf(q)>=0;}
function latestPage(){var es=evs().sort(byAdded),list=es.filter(match);
  return phead(DOMS[1],'آخر الإضافات','Latest Additions','#/','الرئيسية',[plural(es.length,'عمل واحد','عملان','أعمال','عملًا')],S.cfg.heroTh||'img/school.jpg')+
    '<div class="wrap"><div class="tool"><label class="srch">'+ic('search')+'<input type="search" id="q" placeholder="ابحثي في كل الأعمال" value="'+esc(Q)+'"></label><span class="sp"></span><button class="btn o2" data-act="year">'+ic('cal')+'العام الدراسي '+yr(SELY)+'</button></div>'+
    (es.length?(list.length?'<div class="wks">'+list.map(function(e){return card(e,true);}).join('')+'</div>':'<p class="nores">لا نتائج للبحث.</p>'):empty('لا إضافات بعد'))+foot()+'</div>';}

/* ---------------- التوجيه ---------------- */
function parse(){var h=(location.hash||'').replace(/^#\/?/,''),p=h.split('/');
  if(p[0]==='d')return{v:'d',g:+p[1]||1};if(p[0]==='s')return{v:'s',id:p[1]};if(p[0]==='bee')return{v:'bee',id:p[1]||''};if(p[0]==='latest')return{v:'latest'};return{v:'home'};}
function route(){var r=parse(),changed=JSON.stringify(r)!==JSON.stringify(ROUTE);if(changed)Q='';ROUTE=r;render(changed);}
function render(top){var app=$('#app'),y=scrollY,h;
  if(ROUTE.v==='d')h=domPage(ROUTE.g);else if(ROUTE.v==='s')h=secPage(ROUTE.id);else if(ROUTE.v==='bee')h=beePage(ROUTE.id);else if(ROUTE.v==='latest')h=latestPage();else h=home();
  if(past())h='<div class="pastbar">'+ic('clock')+'<span>تعرضين أعمال العام الدراسي '+yr(SELY)+'</span><button data-act="ycur">العودة إلى العام الحالي</button></div>'+h;
  app.innerHTML=h;document.body.dataset.v=ROUTE.v;document.body.classList.toggle('past',past());
  $$('[data-r]').forEach(function(a){a.classList.toggle('on',a.dataset.r===ROUTE.v||(ROUTE.v==='s'&&a.dataset.r==='d'));});
  hydrate(app);reveal(top);
  var q=$('#q');if(q){q.oninput=function(){Q=q.value.trim();var pos=q.selectionStart;render(false);var q2=$('#q');if(q2){q2.focus();try{q2.setSelectionRange(pos,pos);}catch(e){}}};}
  if(top)scrollTo(0,0);else scrollTo(0,y);
  document.title=(ROUTE.v==='home'?'':titleOf()+' | ')+'ملف إنجاز المعلم الأول | لغة إنجليزية ، مدرسة قدى';}
function titleOf(){if(ROUTE.v==='d')return DOMS[ROUTE.g]?DOMS[ROUTE.g].t:'';if(ROUTE.v==='s'){var s=sec(ROUTE.id);return s?s.t:'';}if(ROUTE.v==='bee')return 'Spelling Bee';if(ROUTE.v==='latest')return 'آخر الإضافات';return '';}
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches,IO=null;
function reveal(anim){var els=$$('[data-rv]');if(RM||!('IntersectionObserver' in window)||!anim){els.forEach(function(e){e.classList.add('in');});}
  else{if(IO)IO.disconnect();IO=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');IO.unobserve(x.target);}});},{threshold:.08,rootMargin:'0px 0px -30px 0px'});
    els.forEach(function(e){e.style.transitionDelay=((+e.dataset.rv||0)*90)+'ms';IO.observe(e);});}
  if(anim&&FIRST&&!RM){$$('[data-count]').forEach(function(e){var t=+e.dataset.count;if(!t)return;var s=null;e.textContent=0;function st(ts){if(!s)s=ts;var p=Math.min(1,(ts-s)/1100);e.textContent=Math.round(t*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(st);}requestAnimationFrame(st);});}
  FIRST=false;}
function live(){if(document.querySelector('dialog[open]'))return;if(SELY===CURY||years().indexOf(SELY)<0)SELY=S.cfg.year;CURY=S.cfg.year;render(false);}

/* ---------------- عرض العمل ---------------- */
function openItem(id){var e=ev(id);if(!e)return;var D=domOf(e.sec),fs=e.files||[],ims=fs.filter(function(f){return ftype(f)==='img';}),ot=fs.filter(function(f){return ftype(f)!=='img';});
  var b='<div class="vw" style="--c:'+D.c+'"><div class="vsec">'+esc(secName(e.sec))+'</div><h2>'+esc(e.title||'بلا عنوان')+'</h2><div class="vmeta">'+ic('cal')+(e.date?fdate(e.date):'بلا تاريخ')+'</div>'+
    (ims.length?'<div class="gal g'+Math.min(ims.length,3)+'">'+ims.map(function(f,i){return '<button type="button" class="gi" data-lb="'+i+'"><img data-fid="'+f.id+'" alt=""'+(i===0&&e.th?' src="'+e.th+'"':'')+'></button>';}).join('')+'</div>':'')+
    (e.desc?'<div class="vdesc">'+esc(e.desc).replace(/\n/g,'<br>')+'</div>':'')+
    (ot.length?'<div class="vfiles">'+ot.map(function(f){var k=ftype(f);return k==='play'?'<video controls preload="metadata" data-fid="'+f.id+'"></video>':'<a class="vf" data-fid="'+f.id+'" target="_blank" rel="noopener" download="'+esc(f.name)+'"><span class="vfi">'+ic(k)+'</span><span><b>'+esc(f.name)+'</b><small>'+(ext(f.name)||'ملف')+(f.size?' ، '+fsize(f.size):'')+'</small></span>'+ic('dl')+'</a>';}).join('')+'</div>':'')+
    (e.link?'<a class="vlink" href="'+esc(safeUrl(e.link))+'" target="_blank" rel="noopener">'+ic('link')+'<span>'+esc(e.link)+'</span></a>':'')+'</div>';
  var d=dlg('dview',esc(D.t),b,can()?'<button type="button" class="b2 red" id="vDel">'+ic('trash')+'حذف</button><span class="sp"></span><button type="button" class="b1" id="vEd">'+ic('edit')+'تعديل</button>':'','wide');
  hydrate(d);$$('[data-lb]',d).forEach(function(x){x.onclick=function(){lightbox(ims,+x.dataset.lb,e.title);};});
  if(can()){$('#vEd',d).onclick=function(){close(d);setTimeout(function(){editItem(id);},200);};
    $('#vDel',d).onclick=function(){ask('حذف العمل','سيُحذف «'+esc(e.title)+'» من الملف على كل الأجهزة.','حذف',true).then(function(ok){if(!ok)return;S.ev=S.ev.filter(function(x){return x.id!==id;});save();close(d);render(false);toast('حُذف العمل');});};}}
function safeUrl(u){u=String(u||'').trim();if(!/^https?:\/\//i.test(u))u='https://'+u;return u;}
var LB={list:[],i:0};
function lightbox(list,i,cap){LB={list:list,i:i,cap:cap};var lb=$('#lb');lb.classList.add('on');lbShow();}
function lbShow(){var lb=$('#lb'),f=LB.list[LB.i];if(!f)return;var im=$('img',lb);im.removeAttribute('src');urlOf(f.id).then(function(u){if(u)im.src=u;});$('.cap',lb).textContent=(LB.cap||'')+(LB.list.length>1?'  ('+(LB.i+1)+' / '+LB.list.length+')':'');
  $$('.nv',lb).forEach(function(b){b.style.display=LB.list.length>1?'':'none';});}

/* ---------------- إضافة عمل وتعديله ---------------- */
function secOptions(cur){var o='';for(var g=1;g<=4;g++){o+='<optgroup label="'+AR[g]+'. '+DOMS[g].t+'">';secs(g).forEach(function(s){o+='<option value="'+s.id+'"'+(s.id===cur?' selected':'')+'>'+(s.grp?esc(s.grp)+' ، ':'')+esc(s.t)+'</option>';});
  if(g===2)STAGES.forEach(function(st){o+='<option value="'+st.id+'"'+(st.id===cur?' selected':'')+'>ب. Spelling Bee ، '+st.t+'</option>';});o+='</optgroup>';}return o;}
function editItem(id,sid,dom){if(!needEd())return;var e=id?clone(ev(id)):{id:uid('e'),y:SELY,sec:sid||'',title:'',date:today(),desc:'',link:'',files:[]};
  if(!e.sec&&dom){var f0=secs(dom)[0];e.sec=f0?f0.id:'';}
  var isBee=e.sec.indexOf('bee')===0,files=(e.files||[]).slice(),th=e.th||'',busy=0;
  var b='<label class="fl"><span>القسم</span><select id="eS">'+secOptions(e.sec)+'</select></label>'+
    '<label class="fl"><span>'+(isBee?'عنوان الشاهد':'عنوان العمل')+' <em>*</em></span><input id="eT" maxlength="140" value="'+esc(e.title)+'" placeholder="مثال: محضر الاجتماع الأول للقسم"></label>'+
    '<div class="row2"><label class="fl"><span>التاريخ</span><input id="eD" type="date" value="'+esc(e.date||'')+'"></label><label class="fl"><span>رابط (اختياري)</span><input id="eL" dir="ltr" inputmode="url" value="'+esc(e.link||'')+'" placeholder="https://"></label></div>'+
    '<label class="fl"><span>وصف مختصر (اختياري)</span><textarea id="eX" rows="3" maxlength="2000" placeholder="ماذا تم؟ ومن استفاد؟ وما الأثر؟">'+esc(e.desc||'')+'</textarea></label>'+
    '<div class="fl"><span>الصور والملفات</span><label class="drop" id="eDrop">'+ic('camera')+'<b>اختاري صورًا أو ملفات</b><small>صور، PDF، Word، Excel، PowerPoint، فيديو قصير (حتى 50 م.ب للملف)</small><input type="file" id="eF" multiple accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,video/*,.txt"></label><div class="flist" id="eFl"></div></div>';
  var d=dlg('dedit',id?'تعديل العمل':(isBee?'إضافة شاهد':'إضافة عمل'),b,'<button type="button" class="b2" data-close>إلغاء</button><button type="button" class="b1" id="eOk">'+ic('check')+'حفظ</button>','wide');
  function drawF(){$('#eFl',d).innerHTML=files.map(function(f,i){var k=ftype(f);return '<div class="fi">'+(k==='img'?'<img data-fid="'+f.id+'" alt="">':'<span class="fic">'+ic(k)+'</span>')+'<span class="fn">'+esc(f.name)+'<small>'+fsize(f.size)+'</small></span><button type="button" class="fx" data-rm="'+i+'" aria-label="إزالة">'+ic('x')+'</button></div>';}).join('')+(busy?'<div class="fi busy"><span class="spin"></span><span class="fn">جارٍ تجهيز '+busy+' ملف…</span></div>':'');hydrate($('#eFl',d));
    $$('[data-rm]',d).forEach(function(x){x.onclick=function(){var f=files.splice(+x.dataset.rm,1)[0];if(f&&ftype(f)==='img'&&!files.some(function(y){return ftype(y)==='img';}))th='';drawF();};});}
  drawF();
  function take(list){Array.prototype.forEach.call(list,function(file){if(file.size>50*1048576){toast('«'+file.name+'» أكبر من 50 ميجابايت');return;}busy++;drawF();
    var p=/^image\//.test(file.type)&&!/svg|gif/.test(file.type)?addImage(file).then(function(o){if(!th)th=o.th;return o.f;}):addFile(file);
    p.then(function(f){files.push(f);},function(){toast('تعذّرت قراءة «'+file.name+'»');}).then(function(){busy--;drawF();});});}
  $('#eF',d).onchange=function(){take(this.files);this.value='';};
  var dr=$('#eDrop',d);['dragover','dragenter'].forEach(function(t){dr.addEventListener(t,function(x){x.preventDefault();dr.classList.add('ov');});});dr.addEventListener('dragleave',function(){dr.classList.remove('ov');});dr.addEventListener('drop',function(x){x.preventDefault();dr.classList.remove('ov');take(x.dataTransfer.files);});
  $('#eS',d).onchange=function(){var bee=this.value.indexOf('bee')===0;$('#eT',d).previousElementSibling.innerHTML=(bee?'عنوان الشاهد':'عنوان العمل')+' <em>*</em>';};
  setTimeout(function(){if(!id)$('#eT',d).focus();},60);
  $('#eOk',d).onclick=function(){var t=$('#eT',d).value.trim();if(!t){$('#eT',d).classList.add('bad');$('#eT',d).focus();toast('اكتبي عنوانًا للعمل');return;}if(busy){toast('انتظري حتى تجهز الملفات');return;}
    e.sec=$('#eS',d).value;e.title=t;e.date=$('#eD',d).value;e.desc=$('#eX',d).value.trim();e.link=$('#eL',d).value.trim();e.files=files;
    var fi=files.filter(function(f){return ftype(f)==='img';});if(!fi.length)th='';e.th=th||undefined;if(!e.th)delete e.th;e.up=Date.now();if(!e.at)e.at=Date.now();
    var i=-1;S.ev.forEach(function(x,j){if(x.id===e.id)i=j;});if(i>=0)S.ev[i]=e;else S.ev.push(e);save();close(d);render(false);toast(id?'حُفظ التعديل':'أُضيف العمل ويظهر الآن في ملفك');
    if(!id)setTimeout(function(){var c=document.querySelector('[data-open="'+e.id+'"]');if(c){c.classList.add('flash');}},120);};}

/* ---------------- مراحل المبادرة ---------------- */
function stageDlg(sid){if(!needEd())return;var st=stage(sid),b=clone(beeOf(sid));
  var d=dlg('dstage','تواريخ '+st.t,'<p class="note-s">تظهر حالة المرحلة تلقائيًا من تاريخيها: قادمة، جارية الآن، اكتملت.</p><div class="row2"><label class="fl"><span>تبدأ</span><input type="date" id="sA" value="'+esc(b.a||'')+'"></label><label class="fl"><span>تنتهي</span><input type="date" id="sB" value="'+esc(b.b||'')+'"></label></div>'+
    '<label class="fl"><span>ملاحظة عن المرحلة (اختياري)</span><textarea id="sN" rows="3" maxlength="600" placeholder="مثال: الصفوف المشاركة، عدد المتسابقين، مكان المسابقة">'+esc(b.note||'')+'</textarea></label>',
    '<button type="button" class="b2" data-close>إلغاء</button><button type="button" class="b1" id="sOk">'+ic('check')+'حفظ</button>','sm');
  $('#sOk',d).onclick=function(){var a=$('#sA',d).value,z=$('#sB',d).value;if(a&&z&&z<a){toast('تاريخ النهاية قبل البداية');return;}S.bee=S.bee||{};S.bee[SELY]=S.bee[SELY]||{};S.bee[SELY][sid]={a:a,b:z,note:$('#sN',d).value.trim()};save();close(d);render(false);toast('حُفظت تواريخ '+st.t);};}

/* ---------------- الأقسام ---------------- */
function secDlg(id,g){if(!needEd())return;var s=id?clone(sec(id)):{id:uid('s'),g:g,t:'',h:'',c:1};
  var d=dlg('dsec',id?'تعديل القسم':'قسم جديد في '+DOMS[s.g].t,'<label class="fl"><span>اسم القسم <em>*</em></span><input id="cT" maxlength="80" value="'+esc(s.t)+'"></label><label class="fl"><span>وصف قصير</span><input id="cH" maxlength="120" value="'+esc(s.h||'')+'"></label>'+(id&&!s.c?'<p class="note-s">هذا من أقسام الملف الأساسية، يمكن تعديل اسمه ووصفه.</p>':''),
    (id&&s.c?'<button type="button" class="b2 red" id="cDel">'+ic('trash')+'حذف القسم</button><span class="sp"></span>':'')+'<button type="button" class="b2" data-close>إلغاء</button><button type="button" class="b1" id="cOk">'+ic('check')+'حفظ</button>','sm');
  $('#cOk',d).onclick=function(){var t=$('#cT',d).value.trim();if(!t){toast('اكتبي اسم القسم');return;}s.t=t;s.h=$('#cH',d).value.trim();var i=-1;S.secs.forEach(function(x,j){if(x.id===s.id)i=j;});if(i>=0)S.secs[i]=s;else S.secs.push(s);save();close(d);render(false);toast('حُفظ القسم');};
  var dl=$('#cDel',d);if(dl)dl.onclick=function(){var n=evs(s.id).length;ask('حذف القسم',n?'في القسم '+n+' من الأعمال، وستُخفى معه.':'سيُحذف القسم من المحور.','حذف',true).then(function(ok){if(!ok)return;s.del=true;var i=-1;S.secs.forEach(function(x,j){if(x.id===s.id)i=j;});S.secs[i]=s;save();close(d);location.hash='#/d/'+s.g;toast('حُذف القسم');});};}

/* ---------------- الأعوام الدراسية ---------------- */
var CURY='';
function setY(y){SELY=y;CURY=S.cfg.year;render(true);}
function yearDlg(){var ys=years();var d=dlg('dyear','الأعوام الدراسية','<p class="note-s">كل عام دراسي يحتفظ بأعماله ومراحل مبادرته، ويمكن الرجوع إليه في أي وقت.</p><div class="ylist">'+ys.map(function(y){return '<button type="button" class="yi'+(y===SELY?' on':'')+'" data-y="'+esc(y)+'"><span class="yn">'+yr(y)+'</span><small>'+(y===S.cfg.year?'العام الحالي ، ':'')+plural(yCount(y),'عمل واحد','عملان','أعمال','عملًا')+'</small>'+(y===SELY?ic('check'):'')+'</button>';}).join('')+'</div>',
  can()?'<button type="button" class="b2" id="yNew">'+ic('plus')+'بدء عام دراسي جديد</button>':'','sm');
  $$('[data-y]',d).forEach(function(b){b.onclick=function(){close(d);setY(b.dataset.y);};});var n=$('#yNew',d);if(n)n.onclick=function(){close(d);setTimeout(newYearDlg,200);};}
function nextY(y){var m=/(\d{4})\s*\/\s*(\d{4})/.exec(y||'');return m?(+m[1]+1)+' / '+(+m[2]+1):'';}
function newYearDlg(){if(!needEd())return;var ny=nextY(S.cfg.year);
  var d=dlg('dnewy','بدء عام دراسي جديد','<p class="note-s">يبدأ الملف عامًا جديدًا بأقسام فارغة ومراحل مبادرة جديدة. أعمال '+yr(S.cfg.year)+' تبقى محفوظة كما هي، وترينها من زر العام الدراسي في الواجهة.</p><label class="fl"><span>العام الدراسي الجديد</span><input id="nY" dir="ltr" value="'+esc(ny)+'" placeholder="2027 / 2028"></label><label class="fl"><span>الفصل الدراسي</span><input id="nT" value="الفصل الدراسي الأول"></label>',
    '<button type="button" class="b2" data-close>إلغاء</button><button type="button" class="b1" id="nOk">'+ic('check')+'بدء العام</button>','sm');
  $('#nOk',d).onclick=function(){var y=$('#nY',d).value.trim().replace(/\s*\/\s*/,' / ');if(!/^\d{4} \/ \d{4}$/.test(y)){toast('اكتبي العام هكذا: 2027 / 2028');return;}if(years().indexOf(y)>=0&&y!==S.cfg.year){S.cfg.year=y;}
    S.cfg.years=S.cfg.years||[];if(S.cfg.years.indexOf(S.cfg.year)<0)S.cfg.years.push(S.cfg.year);S.cfg.year=y;S.cfg.term=$('#nT',d).value.trim()||'الفصل الدراسي الأول';save();close(d);setY(y);toast('بدأ العام الدراسي '+y+'، وأعمال الأعوام السابقة محفوظة');};}

/* ---------------- الدخول والإعدادات ---------------- */
function setEd(v){ED=!!v&&!VIEW;document.documentElement.toggleAttribute('data-ed',ED);lsset('ed',ED?'1':'0');}
function loginDlg(){if(VIEW){toast('هذا رابط للمشاهدة فقط');return;}if(ED){settingsDlg();return;}
  var d=dlg('dlog','دخول المعلمة','<div class="lgi">'+ic('lock')+'</div><p class="note-s c">أدخلي رمز التحرير لتضيفي أعمالك وتعدّليها. يبقى الدخول محفوظًا على هذا الجهاز.</p><label class="fl"><span>رمز التحرير</span><input id="pP" type="password" dir="ltr" autocomplete="current-password" enterkeyhint="go"></label>',
    '<button type="button" class="b1 wide" id="pOk">دخول</button>','sm');
  var go=function(){var p=$('#pP',d).value.trim();if(!p)return;var b=$('#pOk',d);b.disabled=true;b.textContent='جارٍ الدخول…';
    if(!Z||!Z.signIn){toast('الدخول يحتاج الإنترنت');b.disabled=false;b.textContent='دخول';return;}
    Z.signIn(WRITER,p).then(function(){close(d);setEd(true);render(false);toast('أهلًا أستاذة '+S.cfg.name+'، يمكنكِ الإضافة الآن');},function(e){b.disabled=false;b.textContent='دخول';var c=(e&&e.code)||'';
      toast(/network/.test(c)?'لا يوجد اتصال بالإنترنت':/too-many/.test(c)?'محاولات كثيرة؛ انتظري قليلًا':'رمز التحرير غير صحيح');});};
  $('#pOk',d).onclick=go;$('#pP',d).onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();go();}};setTimeout(function(){$('#pP',d).focus();},60);}
function settingsDlg(){if(!can())return loginDlg();var c=S.cfg;
  var d=dlg('dset','الإعدادات',
    '<div class="sblk"><h4>'+ic('camera')+'صورة الواجهة</h4><div class="hprev"'+heroBg()+(c.hero?' data-fid="'+c.hero+'"':'')+'>'+(c.hero?'':'<span>الصورة الحالية: صورة افتراضية</span>')+'</div><div class="brow"><label class="b2">'+ic('img')+'اختاري صورة مدرستك<input type="file" id="hF" accept="image/*" hidden></label>'+(c.hero?'<button type="button" class="b2" id="hR">إرجاع الصورة الافتراضية</button>':'')+'</div></div>'+
    '<div class="sblk"><h4>'+ic('note')+'بيانات الملف</h4><div class="row2"><label class="fl"><span>الاسم في التحية</span><input id="gN" value="'+esc(c.name)+'"></label><label class="fl"><span>الفصل الدراسي</span><input id="gT" value="'+esc(c.term)+'"></label></div></div>'+
    '<div class="sblk"><h4>'+ic('cal')+'العام الدراسي</h4><p class="note-s">العام الحالي '+yr(S.cfg.year)+'. عند بداية عام جديد تبدأ أقسامه فارغة، وتبقى أعمال الأعوام السابقة محفوظة.</p><div class="brow"><button type="button" class="b2" id="yN2">'+ic('plus')+'بدء عام دراسي جديد</button><button type="button" class="b2" data-act="year">الأعوام السابقة</button></div></div>'+
    '<div class="sblk"><h4>'+ic('eye')+'رابط الإدارة</h4><div class="vlinkbox" dir="ltr">'+esc(viewUrl())+'</div><div class="brow"><button type="button" class="b2" data-act="copyview">'+ic('copy')+'نسخ</button><button type="button" class="b2" data-act="waview">'+ic('wa')+'إرسال بواتساب</button></div></div>'+
    '<div class="sblk"><h4>'+ic('lock')+'رمز التحرير</h4><div class="row2"><label class="fl"><span>الرمز الحالي</span><input id="pC" type="password" dir="ltr" autocomplete="current-password"></label><label class="fl"><span>الرمز الجديد (6 أحرف على الأقل)</span><input id="pN" type="password" dir="ltr" autocomplete="new-password"></label></div><button type="button" class="b2" id="pSet">تغيير الرمز</button></div>'+
    '<div class="sblk"><h4>'+ic('dl')+'نسخة احتياطية</h4><p class="note-s">ملف بكل نصوص الملف وتواريخه (الصور والملفات محفوظة في المزامنة).</p><div class="brow"><button type="button" class="b2" id="bkE">'+ic('dl')+'تنزيل نسخة</button></div></div>'+
    '<div class="sblk sync"><span class="sync-st" data-st="'+(Z&&Z.state?Z.state():'off')+'"><i></i><span>'+esc(Z&&Z.msg?Z.msg():'')+'</span></span></div>',
    '<button type="button" class="b2" id="sOut">'+ic('out')+'خروج من هذا الجهاز</button><span class="sp"></span><button type="button" class="b1" id="sOk">'+ic('check')+'حفظ</button>','wide');
  hydrate(d);$('#yN2',d).onclick=function(){close(d);setTimeout(newYearDlg,200);};
  $('#hF',d).onchange=function(){var f=this.files[0];if(!f)return;toast('جارٍ تجهيز الصورة…');addImage(f,2000).then(function(o){S.cfg.hero=o.f.id;S.cfg.heroTh=o.th;save();close(d);render(false);toast('تغيّرت صورة الواجهة');},function(){toast('تعذّرت قراءة الصورة');});};
  var hr=$('#hR',d);if(hr)hr.onclick=function(){S.cfg.hero='';S.cfg.heroTh='';save();close(d);render(false);toast('عادت الصورة الافتراضية');};
  $('#pSet',d).onclick=function(){var a=$('#pC',d).value,b=$('#pN',d).value;if(b.length<6){toast('الرمز الجديد 6 أحرف على الأقل');return;}if(!Z||!Z.changePw){toast('يحتاج الإنترنت');return;}
    Z.changePw(a,b).then(function(){toast('تغيّر رمز التحرير');$('#pC',d).value='';$('#pN',d).value='';},function(e){toast(/wrong|invalid/.test((e&&e.code)||'')?'الرمز الحالي غير صحيح':'تعذّر التغيير، تأكدي من الاتصال');});};
  $('#bkE',d).onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,1)],{type:'application/json'}));a.download='qada-backup-'+today()+'.json';a.click();};
  $('#sOut',d).onclick=function(){ask('خروج','ستبقى أعمالك محفوظة، وتحتاجين رمز التحرير للدخول مرة أخرى.','خروج').then(function(ok){if(!ok)return;var p=Z&&Z.signOut?Z.signOut():Promise.resolve();p.then(function(){setEd(false);close(d);render(false);toast('خرجتِ من وضع التحرير');if(Z&&Z.start)location.reload();});});};
  $('#sOk',d).onclick=function(){S.cfg.name=$('#gN',d).value.trim()||'الريم';S.cfg.term=$('#gT',d).value.trim()||S.cfg.term;save();close(d);render(false);toast('حُفظت الإعدادات');};}
function copyText(t){if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t).then(function(){toast('نُسخ الرابط، أرسليه للإدارة');},function(){prompt('انسخي الرابط:',t);});prompt('انسخي الرابط:',t);}
function installDlg(){dlg('dinst','ثبّتي المنصة على جوالك','<div class="iic">'+'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg></div><p class="note-s c">تفتح كتطبيق من الشاشة الرئيسية، بلا متصفح.</p><ol class="iol"><li><b>آيفون وآيباد:</b> افتحي الرابط في Safari، ثم زر المشاركة <span>⬆︎</span> ثم «إضافة إلى الشاشة الرئيسية».</li><li><b>أندرويد:</b> من قائمة Chrome <span>⋮</span> اختاري «تثبيت التطبيق».</li></ol>',
  (BIP?'<button type="button" class="b1 wide" id="iGo">'+ic('dl')+'تثبيت الآن</button>':'<button type="button" class="b1 wide" data-close>حسنًا</button>'),'sm');var g=document.getElementById('iGo');if(g)g.onclick=function(){BIP.prompt();BIP=null;close(document.getElementById('dinst'));};}
var BIP=null;addEventListener('beforeinstallprompt',function(e){e.preventDefault();BIP=e;});

/* ---------------- الأحداث ---------------- */
document.addEventListener('click',function(e){var t=e.target.closest('[data-act],[data-open]');var tp=$('#tp');if(!e.target.closest('#tp')&&!e.target.closest('[data-act=theme]'))tp.classList.remove('open');if(!t)return;
  if(t.dataset.open&&!t.dataset.act){e.preventDefault();openItem(t.dataset.open);return;}
  var a=t.dataset.act;
  if(a==='add'){e.preventDefault();editItem(null,t.dataset.sec||(ROUTE.v==='s'?ROUTE.id:(ROUTE.v==='bee'&&ROUTE.id?ROUTE.id:'')),+t.dataset.dom||(ROUTE.v==='d'?ROUTE.g:0));}
  else if(a==='stage')stageDlg(t.dataset.st);
  else if(a==='newsec')secDlg(null,+t.dataset.dom);
  else if(a==='editsec')secDlg(t.dataset.sec);
  else if(a==='settings')settingsDlg();
  else if(a==='year'){var od=document.getElementById('dset');if(od)close(od);setTimeout(yearDlg,od?200:0);}
  else if(a==='ycur')setY(S.cfg.year);
  else if(a==='login')loginDlg();
  else if(a==='install')installDlg();
  else if(a==='hero')settingsDlg();
  else if(a==='theme')tp.classList.toggle('open');
  else if(a==='copyview')copyText(viewUrl());
  else if(a==='waview')window.open('https://wa.me/?text='+encodeURIComponent('ملف إنجاز المعلم الأول ، لغة إنجليزية ، مدرسة قدى\n'+viewUrl()),'_blank');
  else if(a==='lbx')$('#lb').classList.remove('on');
  else if(a==='lbn'){LB.i=(LB.i+1)%LB.list.length;lbShow();}
  else if(a==='lbp'){LB.i=(LB.i-1+LB.list.length)%LB.list.length;lbShow();}
});
document.addEventListener('keydown',function(e){var lb=$('#lb');if(lb.classList.contains('on')){if(e.key==='Escape')lb.classList.remove('on');if(e.key==='ArrowLeft'){LB.i=(LB.i+1)%LB.list.length;lbShow();}if(e.key==='ArrowRight'){LB.i=(LB.i-1+LB.list.length)%LB.list.length;lbShow();}}
  if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.open)openItem(e.target.dataset.open);});
$('#lb').addEventListener('click',function(e){if(e.target.id==='lb'||e.target.classList.contains('st'))this.classList.remove('on');});
(function(){var k='qada:theme';function ap(v){if(v)document.documentElement.dataset.th=v;else delete document.documentElement.dataset.th;$$('#tp button').forEach(function(b){b.classList.toggle('on',b.dataset.t===v);});var m=document.querySelector('meta[name=theme-color]');if(m)m.content=getComputedStyle(document.documentElement).getPropertyValue('--night').trim();}
  ap(lsget('theme',''));$$('#tp button').forEach(function(b){b.onclick=function(){ap(b.dataset.t);lsset('theme',b.dataset.t);$('#tp').classList.remove('open');};});})();
var pg=$('#prog'),nav=$('#nav');addEventListener('scroll',function(){var h=document.documentElement.scrollHeight-innerHeight;pg.style.transform='scaleX('+(h>0?scrollY/h:0)+')';nav.classList.toggle('solid',scrollY>60);},{passive:true});
addEventListener('hashchange',route);

/* ---------------- التشغيل ---------------- */
iget('kv','state').then(function(s){S=s&&s.v?s:fresh();var sd=seedK();['cfg','bee'].forEach(function(k){if(!S[k])S[k]=sd[k];});if(!S.secs)S.secs=sd.secs;if(!S.ev)S.ev=[];
  /* أقسام أساسية جديدة تُضاف لمن فتح نسخة أقدم */
  SEED_SECS.forEach(function(x){if(!sec(x.id))S.secs.push(clone(x));});
  if(!S.cfg.year)S.cfg.year=FIRSTY;if(S.bee&&S.bee.bee1){var ob=S.bee;S.bee={};S.bee[FIRSTY]=ob;}
  SELY=CURY=S.cfg.year;
  setEd(!VIEW&&lsget('ed','0')==='1');ROUTE=parse();render(true);
  if(VIEW)setTimeout(function(){var v=$('.viewbar');if(v)v.classList.add('gone');},7000);
  if(Z)Z.start({S:function(){return S;},seed:seedK,save:function(){persist();},rerender:live,live:live,fGet:fGet,fPut:fPut,fileIds:fileIds,
    onAuth:function(em){var was=ED;if(em===WRITER)setEd(true);else if(em)setEd(false);if(was!==ED)render(false);}});
  if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(function(){});});
})();
