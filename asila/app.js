/* «دروب المستقبل» · منصة أخصائية التوجيه المهني · المحرك
   أقسام ومحاور تضيفها المعلمة وتحذفها وترتبها، وتوثيقات (صور، ملفات، روابط، فيديو، ملاحظات)
   تظهر بالشكل نفسه للعناصر الجاهزة، بمزامنة آمنة (safe-sync.js).
   © 2026 جميع الحقوق محفوظة. */
(function(){
'use strict';
var D=window.ASILA,SEED=window.ASILA_SEED||{groups:[],secs:[],ev:[]},Z=window.SafeSync;
var K='asila',VER=1;
var S=null,ED=false,ROUTE={v:'home'},FILT={g:'all',q:'',k:'all'};
var $=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function ic(n,c){return '<svg class="i'+(c?' '+c:'')+'" viewBox="0 0 24 24">'+(D.ICONS[n]||D.ICONS.folder)+'</svg>';}
function uid(p){return (p||'x')+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
function clone(o){return JSON.parse(JSON.stringify(o));}
var AR='٠١٢٣٤٥٦٧٨٩';function num(n){return String(n);}
function fdate(d){if(!d)return '';try{var x=new Date(d+(String(d).length===10?'T12:00:00':''));return x.toLocaleDateString('ar-OM-u-nu-latn',{day:'numeric',month:'long',year:'numeric'});}catch(e){return d;}}
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function words(s){return String(s||'').trim().split(/\s+/).filter(Boolean);}
function initials(s){var w=words(String(s||'').replace(/^(أ\/|أ\.|الأستاذة|المعلمة)\s*/,''));return w.length?w[0].charAt(0):'ب';}
function lsget(k,d){try{var v=localStorage.getItem(K+':'+k);return v==null?d:v;}catch(e){return d;}}
function lsset(k,v){try{localStorage.setItem(K+':'+k,v);}catch(e){}}

/* ---------------- التخزين المحلي ---------------- */
var DBP=null;
function idb(){if(DBP)return DBP;DBP=new Promise(function(res,rej){var q=indexedDB.open(K,1);q.onupgradeneeded=function(){var d=q.result;if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv');if(!d.objectStoreNames.contains('file'))d.createObjectStore('file');};q.onsuccess=function(){res(q.result);};q.onerror=function(){rej(q.error);};});return DBP;}
function iget(st,k){return idb().then(function(d){return new Promise(function(res){var t=d.transaction(st).objectStore(st).get(k);t.onsuccess=function(){res(t.result);};t.onerror=function(){res(undefined);};});}).catch(function(){return undefined;});}
function iset(st,k,v){return idb().then(function(d){return new Promise(function(res,rej){var tx=d.transaction(st,'readwrite');tx.objectStore(st).put(v,k);tx.oncomplete=function(){res();};tx.onerror=function(){rej(tx.error);};});});}
function idel(st,k){return idb().then(function(d){return new Promise(function(res){var tx=d.transaction(st,'readwrite');tx.objectStore(st).delete(k);tx.oncomplete=function(){res();};tx.onerror=function(){res();};});}).catch(function(){});}
function fGet(id){return iget('file',id);}
function fPut(id,rec){return iset('file',id,{id:id,name:rec.name||'',type:rec.type||'',size:rec.blob?rec.blob.size:0,blob:rec.blob,t:Date.now()});}
var saveT=null;
function persist(){return iset('kv','state',S).catch(function(){toast('تعذّر الحفظ على هذا الجهاز');});}
function save(now){if(!ED)return;clearTimeout(saveT);pubSoon();if(now===true){persist();return;}saveT=setTimeout(persist,150);if(Z&&Z.changed)Z.changed();}
addEventListener('afuq:flush',function(){persist();if(Z&&Z.now)Z.now();});

/* ---------------- المحتوى الأصلي ---------------- */
function seedK(){return{cfg:clone(D.CFG),groups:clone(SEED.groups),secs:clone(SEED.secs)};}
function fresh(){var s=seedK();s.v=VER;s.ev=clone(SEED.ev||[]);return s;}
/* توثيقات جاهزة جديدة تُضاف للجهاز مرة واحدة فقط، فلا يعود ما حذفته المعلمة */
function addSeedEv(){var seen={};try{seen=JSON.parse(lsget('seeded','{}'))||{};}catch(e){}var have={};S.ev.forEach(function(e){have[e.id]=1;});var ch=false;
  (SEED.ev||[]).forEach(function(e){if(!seen[e.id]){seen[e.id]=1;if(!have[e.id]){S.ev.push(clone(e));ch=true;}}});lsset('seeded',JSON.stringify(seen));return ch;}

/* تحديث ٢٠٢٦-١٢-٠٥: حذف روابط موقع «بوصلتك المهنية» (كانفا)، وإضافة قسم «اختر موادك» مرة واحدة */
function mig(){var ch=false,n=S.ev.length;S.ev=S.ev.filter(function(e){return ['l-q10','l-q11','l-q12'].indexOf(e.id)<0;});if(S.ev.length!==n)ch=true;
  S.ev.forEach(function(e){if(e.url&&/canva\.site/i.test(e.url)){e.url='';ch=true;}});
  (S.secs||[]).forEach(function(x){if(x.id==='res'&&/بوصلتك/.test(x.desc||'')){x.desc='مجلدات المصادر العامة وأدلة القبول.';ch=true;}if(x.id==='res'&&x.t==='مصادر ومسابقات'){x.t='مصادر الصفوف والقبول';ch=true;}});
  {if(!sec('pick')){ch=true;var sp=null;SEED.secs.forEach(function(x){if(x.id==='pick')sp=clone(x);});var i=-1;S.secs.forEach(function(x,j){if(x.id==='subjects')i=j;});
    if(sp){var su=sec('subjects');if(su)sp.g=su.g;if(i>=0)S.secs.splice(i+1,0,sp);else S.secs.push(sp);}}}
  /* تحديث ٢٠٢٦-١٢-٠٨ (مرة واحدة): حذف «السجل الرسمي والأدلة»، محوران جديدان في الخطة السنوية، المقياسان والمتاهة */
  if(!S.cfg.m1208){S.cfg.m1208=1;ch=true;
    S.secs=S.secs.filter(function(x){return x.id!=='official';});S.ev=S.ev.filter(function(e){return e.sec!=='official'&&e.id!=='l-f59';});
    var sa=seedSec('annual'),xa=sec('annual');if(sa&&xa){xa.tabs=xa.tabs||[];sa.tabs.forEach(function(t){var o=null;xa.tabs.forEach(function(y){if(y.id===t.id)o=y;});if(!o)xa.tabs.push(clone(t));else o.note=t.note;});xa.desc=sa.desc;}
    var sm=seedSec('monthly'),xm=sec('monthly');if(sm&&xm){var so=null;sm.cols.forEach(function(c){if(c.k==='ax')so=c.o;});(xm.cols||[]).forEach(function(c){if(c.k==='ax'&&so)c.o=clone(so);});}
    ['mayl','riyada','maze'].forEach(function(id){if(sec(id))return;var sp2=clone(seedSec(id));if(!sp2)return;var pk=sec('pick')||sec('subjects');var at=-1;S.secs.forEach(function(x,j){if(pk&&x.id===pk.id)at=j;});
      if(pk)sp2.g=pk.g;if(at>=0)S.secs.splice(at,0,sp2);else S.secs.push(sp2);});}
  return ch;}
function seedSec(id){var r=null;(SEED.secs||[]).forEach(function(x){if(x.id===id)r=x;});return r;}

/* ---------------- استعلامات ---------------- */
function groups(all){return (S.groups||[]).filter(function(g){return all||!g.del;});}
function grp(id){var r=null;(S.groups||[]).forEach(function(g){if(g.id===id)r=g;});return r;}
var PRIV=['prof','consult','borrow'];function isPriv(id){return PRIV.indexOf(id)>=0;}
function secs(gid,all){return (S.secs||[]).filter(function(s){return (ED||!isPriv(s.id))&&(all||!s.del)&&(!gid||s.g===gid)&&(all||!grp(s.g)||!grp(s.g).del);});}
function sec(id){var r=null;(S.secs||[]).forEach(function(s){if(s.id===id)r=s;});return r;}
function evOf(sid,all){return (S.ev||[]).filter(function(e){return (all||!e.del)&&(!sid||e.sec===sid);});}
function ev(id){var r=null;(S.ev||[]).forEach(function(e){if(e.id===id)r=e;});return r;}
function isDoc(e){return KN.hasOwnProperty(kindOf(e));}
function liveSec(e){var s=sec(e.sec);return s&&!s.del&&(!grp(s.g)||!grp(s.g).del);}
function docs(){return (S.ev||[]).filter(function(e){return !e.del&&isDoc(e)&&liveSec(e);});}
function gcolor(g){var i=Math.max(0,groups(true).indexOf(g));return g&&g.c?g.c:'var(--d'+((i%9)+1)+')';}
function scolor(s){return gcolor(grp(s.g));}
function byDate(a,b){return String(b.date||'').localeCompare(String(a.date||''))||(b.at||0)-(a.at||0);}
function cover(e){if(e.th)return e.th;if(e.cover)return e.cover;return '';}
function kindOf(e){if(e.k)return e.k;return 'file';}
var KN={img:'صور',file:'ملف',link:'رابط',video:'فيديو',note:'ملاحظة'};
var KI={img:'img',file:'file',link:'link',video:'play',note:'note'};
function ext(n){var m=/\.([a-z0-9]{2,5})$/i.exec(n||'');return m?m[1].toUpperCase():'';}

/* ---------------- الملفات ---------------- */
var URLS={};
function blobOf(fid){return fGet(fid).then(function(m){if(m&&m.blob)return m.blob;return Z&&Z.fetch?Z.fetch(fid).then(function(r){return r&&r.blob;}):null;});}
function urlOf(fid){if(URLS[fid])return Promise.resolve(URLS[fid]);return blobOf(fid).then(function(b){if(!b)return null;URLS[fid]=URL.createObjectURL(b);return URLS[fid];});}
function hydrate(root){$$('[data-fid]',root||document).forEach(function(el){var f=el.getAttribute('data-fid');el.removeAttribute('data-fid');urlOf(f).then(function(u){if(!u)return;if(el.tagName==='IMG'||el.tagName==='VIDEO')el.src=u;else if(el.tagName==='A')el.href=u;});});}
function fileIds(){var ids={};(S.ev||[]).forEach(function(e){(e.files||[]).forEach(function(f){if(f.id)ids[f.id]=1;});});if(S.cfg&&S.cfg.logo)ids[S.cfg.logo]=1;return ids;}
function canvasOf(img,max){var w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,r=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*r));c.height=Math.max(1,Math.round(h*r));c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c;}
function toBlob(c,q){return new Promise(function(res){c.toBlob(function(b){if(b&&b.type==='image/webp')return res(b);c.toBlob(function(b2){res(b2);},'image/jpeg',q);},'image/webp',q);});}
function loadImg(file){return new Promise(function(res,rej){var u=URL.createObjectURL(file),im=new Image();im.onload=function(){res({im:im,u:u});};im.onerror=function(){URL.revokeObjectURL(u);rej(new Error('img'));};im.src=u;});}
/* صورة: تُضغط إلى ٢٠٠٠ بكسل، وتُحفظ معها مصغّرة داخل السجل لتظهر فورًا على كل الأجهزة */
function addImage(file){return loadImg(file).then(function(o){var c=canvasOf(o.im,2000),t=canvasOf(o.im,420),th=t.toDataURL('image/jpeg',.72),w=c.width,h=c.height;URL.revokeObjectURL(o.u);
  return toBlob(c,.86).then(function(b){var fid=uid('f');return fPut(fid,{blob:b,name:file.name,type:b.type}).then(function(){return{f:{id:fid,name:file.name,type:b.type,size:b.size,w:w,h:h},th:th};});});});}
function addFile(file){var fid=uid('f');return fPut(fid,{blob:file,name:file.name,type:file.type||''}).then(function(){return{id:fid,name:file.name,type:file.type||'',size:file.size};});}
function size(n){if(!n)return '';if(n<1048576)return Math.max(1,Math.round(n/1024))+' ك.ب';return (n/1048576).toFixed(1)+' م.ب';}

/* ---------------- رسائل وأصوات ---------------- */
var tT=null;function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tT);tT=setTimeout(function(){t.classList.remove('on');},2600);}
var AC=null;function tap(kind){if(lsget('snd','1')!=='1')return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();var n=AC.createBufferSource(),len=kind==='ok'?.09:.035,b=AC.createBuffer(1,AC.sampleRate*len,AC.sampleRate),d=b.getChannelData(0);
  for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,kind==='ok'?3:6);n.buffer=b;var f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=kind==='ok'?900:2200;f.Q.value=.8;var g=AC.createGain();g.gain.value=kind==='ok'?.25:.16;n.connect(f);f.connect(g);g.connect(AC.destination);n.start();}catch(e){}}
function busy(on,m){var b=$('#busy');if(on){b.querySelector('span').textContent=m||'جارٍ الحفظ…';b.hidden=false;}else b.hidden=true;}

/* ---------------- المظهر ---------------- */
var THEMES=[['raheeq','رحيق',['#1E3B36','#B8893F','#F5F1E8']],['kuhli','كحلي',['#173F55','#D9A64E','#F4F1EA']],['bahr','بحر',['#0E4563','#E8973A','#EEF5F8']],['nakheel','نخيل',['#2F4A22','#C29A1F','#F3F5EC']],['banafsaj','بنفسج',['#43307A','#D96FA4','#F5F2FB']],['ward','ورد',['#A32A55','#E0902F','#FFF4F5']],['shurooq','شروق',['#A63D22','#E9A52B','#FFF6EC']],['layl','ليل',['#0D1418','#E3B565','#62C7AC'],1],['malaki','ملكي',['#0B0B0D','#D4AF37','#E8CF7A'],1]];
var FONTS=[['','عصري'],['kufi','كوفي'],['aneeq','أنيق'],['fanni','فنّي']];
function applyUI(){var h=document.documentElement,t=lsget('theme',D.CFG.theme||'raheeq'),f=lsget('font',''),m=lsget('motion','full');h.setAttribute('data-theme',t);
  var dk=THEMES.filter(function(x){return x[0]===t;})[0];if(dk&&dk[3])h.setAttribute('data-dark','');else h.removeAttribute('data-dark');
  if(f)h.setAttribute('data-font',f);else h.removeAttribute('data-font');h.setAttribute('data-motion',m);
  var mc=document.querySelector('meta[name=theme-color]');if(mc)mc.content=getComputedStyle(h).getPropertyValue('--hero1').trim()||'#122B26';}
function themePanel(){var p=$('#themes'),t=lsget('theme',D.CFG.theme||'raheeq'),f=lsget('font',''),m=lsget('motion','full'),s=lsget('snd','1');
  p.innerHTML='<h5>الألوان</h5><div class="tg">'+THEMES.map(function(x){return '<button data-th="'+x[0]+'" class="'+(x[0]===t?'on':'')+'"><span class="sw">'+x[2].map(function(c){return '<i style="background:'+c+'"></i>';}).join('')+'</span>'+x[1]+'</button>';}).join('')+'</div>'+
  '<h5>خط العناوين</h5><div class="seg">'+FONTS.map(function(x){return '<button data-fo="'+x[0]+'" class="'+(x[0]===f?'on':'')+'">'+x[1]+'</button>';}).join('')+'</div>'+
  '<h5>الحركة</h5><div class="seg"><button data-mo="full" class="'+(m==='full'?'on':'')+'">كاملة</button><button data-mo="calm" class="'+(m==='calm'?'on':'')+'">هادئة</button></div>'+
  '<h5>أصوات اللمس</h5><div class="seg" style="margin:0"><button data-sn="1" class="'+(s==='1'?'on':'')+'">مفعّلة</button><button data-sn="0" class="'+(s!=='1'?'on':'')+'">صامتة</button></div>';}

/* ---------------- الرأس والإطار ---------------- */
function logoTag(){var c=S.cfg;return c.logo?'<img data-fid="'+esc(c.logo)+'" alt="">':'<img class="df" src="icons/icon-192.png" alt="">';}
function brandHTML(){var c=S.cfg;return '<span class="lg">'+logoTag()+'</span><span>'+esc(c.name)+'<small>'+esc(c.sub)+'</small></span>';}
function header(){$('#brand').innerHTML=brandHTML();hydrate($('#brand'));document.title=S.cfg.name+' · '+S.cfg.sub;
  $('#edBtn').classList.toggle('ed',ED);$('#edBtn').innerHTML=ic(ED?'unlock':'lock');$('#edBtn').title=ED?'وضع التحرير مفعّل':'دخول التحرير';
  $$('nav.main a').forEach(function(a){a.classList.toggle('on',a.getAttribute('data-go')===(ROUTE.v==='home'?(ROUTE.at||'top'):'x'));});}

/* ---------------- الصفحة الرئيسية ---------------- */
function counts(){var d=docs(),im=0,fl=0;d.forEach(function(e){if(e.k==='img')im+=(e.files||[]).length||1;else if(e.k==='file')fl+=(e.files||[]).length||1;});
  var ac=0,rw=0;(S.ev||[]).forEach(function(e){if(e.del||!liveSec(e))return;if(e.k==='act')ac++;else if(e.k==='row')rw++;});
  return{secs:secs().length,docs:d.length,img:im,files:fl,acts:ac,rows:rw};}
function stackItems(){return docs().filter(function(e){return cover(e)&&(e.k==='img'||e.k==='file');}).sort(byDate).slice(0,5);}
function heroHTML(){var c=S.cfg,w=words(c.name),n=counts(),st=stackItems(),i=0;
  var h1=w.map(function(x,j){return '<span class="w'+(j===w.length-1?' g':'')+'" style="--i:'+j+'">'+esc(x)+'</span> ';}).join('');
  var vis='';
  if(st.length>=2){vis='<div class="stack" id="stack">'+st.map(function(e,j){return '<figure class="p'+j+'" data-open="'+e.id+'"><img src="'+esc(cover(e))+'" alt="" loading="lazy"><figcaption>'+esc(e.t)+'</figcaption></figure>';}).join('')+'</div>';}
  else vis='<div class="emb"><span class="ring2"><i></i></span><span class="ring2 r2"></span><div class="core">'+logoTag()+'</div><small>'+esc(c.tag||'')+'</small></div>';
  return '<section class="hero" id="top"><div class="comb"></div><span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span><div class="ink">'+inkDots()+'</div>'+
    '<div class="wrap"><div><span class="kicker"><i></i>'+esc(c.sub)+'</span><h1>'+h1+'</h1>'+
    '<p class="meta">'+esc([c.teacher?(c.role?c.role+' ':'')+c.teacher:'',c.school].filter(Boolean).join(' · '))+'</p>'+(c.tag?'<p class="motto">'+esc(c.tag)+'</p>':'')+
    '<div class="pills"><span class="pill" style="--i:0">'+ic('folder')+num(n.secs)+' قسمًا</span><span class="pill" style="--i:1">'+ic('spark')+num(n.acts)+' نشاطًا مهنيًا</span>'+(c.place?'<span class="pill" style="--i:2">'+ic('map')+esc(c.place)+'</span>':'')+'<span class="pill vispill" style="--i:3">'+ic('users')+'<b class="visN">'+(VIS==null?'…':VIS)+'</b> زيارة</span></div>'+
    '<div class="cta"><a class="btn p" href="#axes" data-go="axes">'+ic('grid')+'تصفّحي الأقسام</a>'+(ED?'<button class="btn s" data-act="adddoc">'+ic('plus')+'أضيفي توثيقًا</button>':'<a class="btn s" href="#s/subjects">'+ic('layers')+'توصيف المواد</a>')+'</div></div>'+vis+'</div>'+
    '<svg class="wave" viewBox="0 0 1440 70" preserveAspectRatio="none"><path fill="currentColor" d="M0 40c240 30 480 30 720 10s480-30 720 0v30H0z"/></svg></section>';}
function inkDots(){var h='';for(var i=0;i<14;i++)h+='<i style="right:'+(i*7+3)+'%;animation-duration:'+(9+(i*37)%9)+'s;animation-delay:-'+((i*53)%11)+'s;width:'+(3+(i%3)*2)+'px;height:'+(3+(i%3)*2)+'px"></i>';return h;}
function statsHTML(){var n=counts();var a=[['folder','الأقسام',n.secs,'--d1'],['spark','الأنشطة المهنية',n.acts,'--d2'],['table','بنود السجل',n.rows,'--d3'],['star','الملفات والتوثيقات',n.docs,'--d4']];
  return '<div class="wrap"><div class="stats">'+a.map(function(x,i){return '<div class="stat rv" style="--d:'+i+';--c:var('+x[3]+')"><span class="ic">'+ic(x[0])+'</span><div><b data-count="'+x[2]+'">0</b><span>'+x[1]+'</span></div></div>';}).join('')+'</div></div>';}
function vmHTML(){var c=S.cfg;if(!c.vision&&!c.mission&&!ED)return '';
  function sp(t){return words(t).map(function(w,i){return '<span style="--i:'+i+'">'+esc(w)+'</span>';}).join(' ');}
  return '<section class="blk" id="vm"><div class="wrap"><div class="vm"><div class="vmc v rv"><div class="q">“</div><h3>الرؤية</h3><p>'+(c.vision?sp(c.vision):'<span style="--i:0">تُكتب من الإعدادات</span>')+'</p></div>'+
    '<div class="vmc m rv" style="--d:2"><div class="q">“</div><h3>الرسالة</h3><p>'+(c.mission?sp(c.mission):'<span style="--i:0">تُكتب من الإعدادات</span>')+'</p></div></div>'+(ED?'<div style="margin-top:10px"><button class="btn o sm" data-act="cfg">'+ic('edit')+'تعديل الرؤية والرسالة</button></div>':'')+'</div></section>';}
var LBL={riyada:'موقفًا',mayl:'نشاطًا',maze:'دروب',docs:'توثيق',tbl:'بندًا',prep:'نشاطًا',subj:'مادة',pick:'برنامجًا',prof:'بطاقة',follow:'متابعة',teachers:'معلمة'};
function secItems(s){var k=s.kind||'docs',es=evOf(s.id);if(window.ASILA_X&&ASILA_X.kinds[k]){var xa=[];for(var xi=0;xi<ASILA_X.kinds[k].n;xi++)xa.push({t:''});return xa;}if(k==='tbl')return es.filter(function(e){return e.k==='row';});if(k==='prep')return es.filter(function(e){return e.k==='act';});if(k==='subj')return es.filter(function(e){return e.k==='subj';});if(k==='pick')return (window.ASILA_PROGS||[]).map(function(p){return {t:p.n};});return es;}
function secCard(s,i){var c=scolor(s),kind=s.kind||'docs',es=secItems(s),n=es.length,th=es.filter(function(e){return e.th||e.cover;}).sort(byDate).slice(0,3);
  var lbl=LBL[kind]||'توثيق',p=n?Math.min(1,.25+n*.15):0;
  return '<div class="sc rv'+(n?'':' empty')+'" style="--c:'+c+';--d:'+(i%8)+';--p:'+p+'" data-sec="'+s.id+'" role="button" tabindex="0">'+
    '<div class="etools"><button data-act="secup" data-id="'+s.id+'" title="تقديم">'+ic('up')+'</button><button data-act="secdown" data-id="'+s.id+'" title="تأخير">'+ic('down')+'</button><button data-act="secedit" data-id="'+s.id+'" title="تعديل">'+ic('edit')+'</button><button class="del" data-act="secdel" data-id="'+s.id+'" title="حذف">'+ic('trash')+'</button></div>'+
    '<div class="top"><span class="ic">'+ic(s.ic||'folder')+'</span><span class="ring"><svg viewBox="0 0 50 50"><circle class="bg" cx="25" cy="25" r="20"/><circle class="fg" cx="25" cy="25" r="20"/></svg><b>'+num(n)+'</b></span></div>'+
    '<h3>'+esc(s.t)+'</h3>'+(s.desc?'<p>'+esc(s.desc)+'</p>':'')+
    '<div class="ft">'+(th.length?'<span class="thumbs">'+th.map(function(e){return '<img src="'+esc(cover(e))+'" alt="" loading="lazy">';}).join('')+'</span>':'<span class="dm">'+(n?(kind==='prof'?'البيانات الشخصية':num(n)+' '+lbl):'بانتظار المحتوى')+'</span>')+'<span class="go">افتحي'+ic('next')+'</span></div></div>';}
function axesHTML(){var G=groups(),h='<section class="blk" id="axes"><div class="wrap"><div class="sh"><div><span class="ey">أقسام المنصة</span><h2>السجل والتحضير والأنشطة</h2><p>'+esc(G.length+' محاور، وفي كل محور أقسامه. اضغطي أي قسم لتفتحيه.')+'</p></div>'+
  (ED?'<div class="pn"><button class="btn k sm" data-act="addsec">'+ic('plus')+'قسم جديد</button><button class="btn o sm" data-act="addgrp">'+ic('folder')+'محور جديد</button></div>':'')+'</div>'+
  '<div class="tools"><div class="chips" id="gchips"><button class="chip'+(FILT.g==='all'?' on':'')+'" data-g="all">الكل</button>'+G.map(function(g){return '<button class="chip'+(FILT.g===g.id?' on':'')+'" data-g="'+g.id+'" style="--c:'+gcolor(g)+'"><i></i>'+esc(g.t)+'</button>';}).join('')+'</div>'+
  '<label class="search">'+ic('search')+'<input id="q" type="search" placeholder="ابحثي في الأقسام والتوثيقات" value="'+esc(FILT.q)+'"></label></div><div id="axbody">'+axBody()+'</div></div></section>';return h;}
function axBody(){var G=groups().filter(function(g){return FILT.g==='all'||FILT.g===g.id;}),q=FILT.q.trim(),h='',any=false;
  if(q){var hs=secs().filter(function(s){return (s.t+' '+(s.desc||'')).indexOf(q)>=0;}),hd=docs().filter(function(e){return (e.t+' '+(e.d||'')+' '+(e.files||[]).map(function(f){return f.name;}).join(' ')).indexOf(q)>=0;});
    if(hs.length)h+='<div class="grp"><div class="gh2"><b>أقسام</b></div><div class="secs">'+hs.map(secCard).join('')+'</div></div>';
    if(hd.length)h+='<div class="grp"><div class="gh2"><b>توثيقات</b></div><div class="docs">'+hd.sort(byDate).map(docCard).join('')+'</div></div>';
    var ha=(S.ev||[]).filter(function(e){return !e.del&&(e.k==='act'||e.k==='subj')&&liveSec(e)&&(e.t+' '+(e.o||[]).join(' ')+' '+(e.d||'')).indexOf(q)>=0;});
    if(ha.length)h+='<div class="grp"><div class="gh2"><b>أنشطة ومواد</b></div><div class="docs">'+ha.map(function(e,i){return e.k==='act'?actCard(e,i):subjCard(e,i);}).join('')+'</div></div>';
    return h||'<div class="empty"><h3>لا نتائج</h3><p>جرّبي كلمة أخرى.</p></div>';}
  G.forEach(function(g){var ss=secs(g.id);any=true;var c=gcolor(g);
    h+='<div class="grp" style="--c:'+c+'"><div class="gh2"><span class="gi">'+ic(g.ic||'folder')+'</span><b>'+esc(g.t)+'</b><small>'+ss.length+' أقسام</small>'+
      '<span class="etools gt"><button data-act="grpup" data-id="'+g.id+'" title="تقديم">'+ic('up')+'</button><button data-act="grpdown" data-id="'+g.id+'" title="تأخير">'+ic('down')+'</button><button data-act="grpedit" data-id="'+g.id+'" title="تعديل">'+ic('edit')+'</button><button class="del" data-act="grpdel" data-id="'+g.id+'" title="حذف المحور">'+ic('trash')+'</button></span></div>'+
      '<div class="secs">'+ss.map(secCard).join('')+(ED?'<div class="sc add" data-act="addsec" data-g="'+g.id+'" role="button"><span class="ic">'+ic('plus')+'</span><h3>قسم جديد في «'+esc(g.t)+'»</h3></div>':'')+'</div></div>';});
  if(!any)h='<div class="empty"><h3>لا توجد محاور بعد</h3><p>'+(ED?'أضيفي أول محور من الزر أعلاه.':'تظهر هنا حين تضيفها المعلمة.')+'</p></div>';
  return h;}
function latestHTML(){var d=docs().sort(byDate).slice(0,8);if(!d.length)return '';
  return '<section class="blk" id="latest"><div class="wrap"><div class="sh"><div><span class="ey">أحدث ما وُثّق</span><h2>آخر التوثيقات</h2></div></div><div class="docs">'+d.map(docCard).join('')+'</div></div></section>';}
function footHTML(){var c=S.cfg;return '<footer class="ft"><svg class="wv" viewBox="0 0 1440 60" preserveAspectRatio="none"><path fill="currentColor" d="M0 30c240 26 480 26 720 8s480-26 720 0v22H0z"/></svg><div class="comb"></div><div class="wrap"><span class="lg">'+logoTag()+'</span>'+
  '<div><h3>'+esc(c.name)+'</h3><p>'+esc([c.sub,c.school,c.place].filter(Boolean).join(' · '))+'</p>'+(c.tag?'<p>'+esc(c.tag)+'</p>':'')+'</div>'+
  '<div class="fb"><button class="btn s sm" data-act="install">'+ic('install')+'ثبّتي التطبيق</button>'+(ED?'<button class="btn s sm" data-act="cfg">'+ic('gear')+'الإعدادات</button>':'<button class="btn s sm" data-act="login">'+ic('lock')+'دخول التحرير</button>')+'</div>'+
  '<p class="visf">'+ic('users')+'عدد زيارات المنصة: <b class="visN">'+(VIS==null?'…':VIS)+'</b></p><small>© '+new Date().getFullYear()+' '+esc(c.school||c.name)+'. جميع الحقوق محفوظة.</small></div></footer>';}

/* ---------------- بطاقة التوثيق ---------------- */
function docCard(e,i){var s=sec(e.sec),c=s?scolor(s):'var(--d1)',k=kindOf(e),cv=cover(e),nf=(e.files||[]).length,top='';
  if(k==='note')top='<div class="cv"><div class="q">“</div><div class="nt">'+esc(e.d||e.t)+'</div></div>';
  else if(cv)top='<div class="im"><img src="'+esc(cv)+'" alt="" loading="lazy">'+(nf>1||k!=='img'?'<span class="badge">'+ic(KI[k]||'file')+(nf>1?num(nf)+' '+(k==='img'?'صور':'ملفات'):(ext((e.files[0]||{}).name)||KN[k]))+'</span>':'')+'</div>';
  else if(k==='link'||k==='video'){var host='';try{host=new URL(e.url).hostname.replace(/^www\./,'');}catch(x){}
    top='<div class="cv"><div class="lk"><span class="gl">'+ic(k==='video'?'play':'link')+'</span><small>'+esc(k==='video'&&/drive\.google/.test(e.url||'')?'فيديو':host||KN[k])+'</small></div></div>';}
  else{var f=(e.files||[])[0]||{};top='<div class="cv"><span class="sheet">'+ic(/video/.test(f.type||'')?'play':/image/.test(f.type||'')?'img':'doc')+'<b>'+esc(ext(f.name)||'ملف')+'</b></span>'+(nf>1?'<span class="badge" style="right:12px;top:12px">'+num(nf)+' ملفات</span>':'')+'</div>';}
  return '<div class="dc'+(k==='note'?' note':'')+'" style="--c:'+c+';--i:'+((i||0)%10)+'" data-open="'+e.id+'" role="button" tabindex="0">'+
    '<div class="etools"><button data-act="docedit" data-id="'+e.id+'" title="تعديل">'+ic('edit')+'</button><button class="del" data-act="docdel" data-id="'+e.id+'" title="حذف">'+ic('trash')+'</button></div>'+top+
    '<div class="tx"><div class="d">'+(e.date?'<span>'+esc(fdate(e.date))+'</span>':'')+(ROUTE.v!=='sec'&&s?'<span class="sn">'+esc(s.t)+'</span>':'')+'</div><h4>'+esc(e.t||'بلا عنوان')+'</h4>'+(k!=='note'&&e.d?'<p>'+esc(e.d)+'</p>':'')+'</div></div>';}

/* ---------------- صفحة القسم ---------------- */
function secHTML(s){var c=scolor(s),g=grp(s.g),kind=s.kind||'docs',es=secItems(s);
  var head='<section class="shead" style="--c:'+c+'"><div class="comb"></div><span class="blob b1"></span><div class="wrap"><span class="bic">'+ic(s.ic||'folder')+'</span><div><a class="crumb" href="#" data-act="home">'+ic('back')+esc(g?g.t:'الرئيسية')+'</a><h1>'+esc(s.t)+'</h1>'+(s.desc?'<p>'+esc(s.desc)+'</p>':'')+
    '<div class="cnt"><span>'+(kind==='prof'?esc(S.cfg.role):num(es.length)+' '+(LBL[kind]||'توثيق'))+'</span>'+(ED?'<span style="cursor:pointer" data-act="secedit" data-id="'+s.id+'">تعديل القسم</span>':'')+'</div></div></div>'+
    '<svg class="wave" viewBox="0 0 1440 70" preserveAspectRatio="none"><path fill="currentColor" d="M0 40c240 30 480 30 720 10s480-30 720 0v30H0z"/></svg></section>';
  if(kind==='follow')return head+'<div class="wrap">'+followHTML(s)+'</div>';
  if(kind==='teachers')return head+'<div class="wrap">'+teachersHTML(s)+'</div>';
  var nav=secNav(s);
  if(kind==='tbl')return head+'<div class="wrap">'+tblHTML(s)+attHTML(s)+nav+'</div>';
  if(kind==='prep')return head+'<div class="wrap">'+attHTML(s)+prepHTML(s)+nav+'</div>';
  if(kind==='subj')return head+'<div class="wrap">'+subjHTML(s)+nav+'</div>';
  if(kind==='pick')return head+'<div class="wrap">'+pickHTML(s)+nav+'</div>';
  if(window.ASILA_X&&ASILA_X.kinds[kind])return head+'<div class="wrap">'+ASILA_X.html(kind)+nav+'</div>';
  if(kind==='prof')return head+'<div class="wrap">'+profHTML(s)+nav+'</div>';
  var ks=['all'].concat(Object.keys(KN).filter(function(k){return es.some(function(e){return kindOf(e)===k;});}));
  var list=es.filter(function(e){return FILT.k==='all'||kindOf(e)===FILT.k;}).sort(byDate);
  var body='<div class="sbar">'+(ks.length>2?'<div class="chips">'+ks.map(function(k){return '<button class="chip'+(FILT.k===k?' on':'')+'" data-k="'+k+'" style="--c:'+c+'">'+(k==='all'?'الكل':KN[k])+'</button>';}).join('')+'</div>':'<span></span>')+
    (ED?'<button class="btn k" data-act="adddoc" data-sec="'+s.id+'">'+ic('plus')+'أضيفي توثيقًا</button>':'')+'</div>';
  body+=list.length?'<div class="docs">'+list.map(docCard).join('')+'</div>':
    '<div class="empty" style="--c:'+c+'"><div class="art"><i></i><i>'+ic(s.ic||'folder')+'</i></div><h3>هذا القسم ينتظر توثيقاته</h3><p>'+(ED?'أضيفي صورًا أو ملفات أو روابط أو فيديو أو ملاحظة.':'لم يُضف توثيق بعد.')+'</p>'+(ED?'<button class="btn k" data-act="adddoc" data-sec="'+s.id+'">'+ic('plus')+'أضيفي أول توثيق</button>':'')+'</div>';
  body+=secNav(s);
  return head+'<div class="wrap">'+body+'</div>';}
/* ملفات مرفقة بقسم جدول أو تحضير (سجل التحضير الرسمي، عرض تقديمي…) */
function attHTML(s){var es=evOf(s.id).filter(function(e){return isDoc(e);}).sort(byDate);if(!es.length&&!ED)return '';
  return '<div class="att"><div class="att-h"><h3>'+ic('folder')+'ملفات القسم</h3>'+(ED?'<button class="btn o sm" data-act="adddoc" data-sec="'+s.id+'">'+ic('plus')+'أضيفي ملفًا</button>':'')+'</div>'+(es.length?'<div class="docs">'+es.map(docCard).join('')+'</div>':'')+'</div>';}
function secNav(s){var sib=secs(s.g),ix=sib.indexOf(s),pv=sib[ix-1],nx=sib[ix+1];
  return '<div class="secnav">'+(pv?'<button class="btn o sm" data-sec="'+pv.id+'">'+ic('back')+esc(pv.t)+'</button>':'<span></span>')+(nx?'<button class="btn o sm" data-sec="'+nx.id+'">'+esc(nx.t)+ic('next')+'</button>':'')+'</div>';}

/* ---------------- ملف متابعة المعلمات ---------------- */
var FDOM=['التخطيط للتدريس','ممارسات التدريس','التقويم','متابعة تعلم الطلبة','النمو المهني','المبادرات والأنشطة'];
var FTOOL=['زيارة صفية','جولة تعلم','تحليل أعمال الطلبة','مراجعة الخطط','تحليل نتائج التقويم','مداولة إشرافية','أخرى'];
var FST=['لم ينفذ','جارٍ التنفيذ','تم التنفيذ'],FSC=['#C2413A','#D38A1F','#2E9E6B'];
var FQ='';
function followHTML(s){var all=evOf(s.id).filter(function(e){return e.k==='fol';}),done=all.filter(function(e){return e.st===2;}).length,prog=all.length-done;
  var dc=FDOM.map(function(d){return all.filter(function(e){return e.dom===d;}).length;}),mx=Math.max.apply(null,[1].concat(dc));
  var list=all.filter(function(e){return !FQ||(e.t+' '+(e.n||'')+' '+(e.r||'')).indexOf(FQ)>=0;}).sort(byDate);
  var h='<div class="fsum rv"><div class="stat" style="--c:var(--d1)"><span class="ic">'+ic('note')+'</span><div><b>'+all.length+'</b><span>إجمالي المتابعات</span></div></div><div class="stat" style="--c:#2E9E6B"><span class="ic">'+ic('star')+'</span><div><b>'+done+'</b><span>تم التنفيذ</span></div></div><div class="stat" style="--c:var(--d2)"><span class="ic">'+ic('clock')+'</span><div><b>'+prog+'</b><span>قيد المتابعة</span></div></div></div>';
  h+='<div class="fwrap"><div class="card fbars rv"><h4>مجالات المتابعة</h4>'+FDOM.map(function(d,i){return '<div class="fb2"><span>'+d+'</span><i><em style="width:'+Math.round(dc[i]/mx*100)+'%;--c:var(--d'+(i+1)+')"></em></i><b>'+dc[i]+'</b></div>';}).join('')+'</div>';
  h+='<div><div class="sbar" style="margin:0 0 14px"><label class="search">'+ic('search')+'<input id="fq" type="search" placeholder="ابحثي باسم المعلمة" value="'+esc(FQ)+'"></label><div class="pn">'+(all.length?'<button class="btn o sm" data-act="print">'+ic('doc')+'طباعة السجل</button>':'')+(ED?'<button class="btn k sm" data-act="addfol" data-sec="'+s.id+'">'+ic('plus')+'متابعة جديدة</button>':'')+'</div></div>';
  h+=list.length?'<div class="flist">'+list.map(function(e,i){return '<div class="fi rv" style="--d:'+(i%6)+'"><div class="fh"><b>'+esc(e.t)+'</b><span class="fst" style="--c:'+FSC[e.st||0]+'">'+FST[e.st||0]+'</span></div><div class="fm"><span>'+esc(fdate(e.date))+'</span><span>'+esc(e.dom||'')+'</span><span>'+esc(e.tool||'')+'</span></div>'+
      (e.n?'<p><b>الملاحظات:</b> '+esc(e.n)+'</p>':'')+(e.r?'<p><b>التوصيات والإجراءات:</b> '+esc(e.r)+'</p>':'')+
      '<div class="etools"><button data-act="foledit" data-id="'+e.id+'">'+ic('edit')+'</button><button class="del" data-act="docdel" data-id="'+e.id+'">'+ic('trash')+'</button></div></div>';}).join('')+'</div>':
    '<div class="empty"><h3>'+(FQ?'لا نتائج':'لا توجد متابعات بعد')+'</h3><p>'+(ED?'سجّلي أول متابعة: المعلمة، المجال، الأداة، التوصيات، وحالة تنفيذها.':'تظهر هنا متابعات المعلمة الأولى للمعلمات.')+'</p></div>';
  return h+'</div></div>';}
/* ---------------- قاعدة بيانات المعلمات ---------------- */
var TQ='';
function teachersHTML(s){var all=evOf(s.id).filter(function(e){return e.k==='tch';}).sort(function(a,b){return String(a.t).localeCompare(String(b.t),'ar');});
  var list=all.filter(function(e){return !TQ||(e.t+' '+(e.sub||'')+' '+(e.cls||'')).indexOf(TQ)>=0;});
  var h='<div class="sbar" style="margin-top:-30px"><label class="search" style="background:var(--paper);border-radius:30px;box-shadow:0 10px 30px rgb(var(--shadow) / .12)">'+ic('search')+'<input id="tq" type="search" placeholder="ابحثي بالاسم أو المادة أو الصف" value="'+esc(TQ)+'"></label>'+(ED?'<button class="btn k" data-act="addtch" data-sec="'+s.id+'">'+ic('plus')+'إضافة معلمة</button>':'')+'</div>';
  h+=list.length?'<div class="tgrid">'+list.map(function(e,i){return '<div class="tc rv" style="--d:'+(i%8)+';--c:var(--d'+((i%8)+1)+')"><span class="av">'+esc(initials(e.t))+'</span><div class="tb"><b>'+esc(e.t)+'</b><small>'+esc([e.sub,e.role].filter(Boolean).join(' · '))+'</small>'+
      '<div class="tt">'+(e.cls?'<span>'+ic('grid')+esc(e.cls)+'</span>':'')+(e.qual?'<span>'+ic('medal')+esc(e.qual)+'</span>':'')+(e.yrs?'<span>'+ic('clock')+esc(e.yrs)+' سنة خبرة</span>':'')+(e.load?'<span>'+ic('book')+esc(e.load)+' حصة</span>':'')+'</div>'+(e.n?'<p>'+esc(e.n)+'</p>':'')+'</div>'+
      '<div class="etools"><button data-act="tchedit" data-id="'+e.id+'">'+ic('edit')+'</button><button class="del" data-act="docdel" data-id="'+e.id+'">'+ic('trash')+'</button></div></div>';}).join('')+'</div>':
    '<div class="empty"><h3>'+(TQ?'لا نتائج':'لا توجد معلمات بعد')+'</h3><p>'+(ED?'أضيفي معلمات المجال: الاسم، المادة، الصفوف، المؤهل، الخبرة، النصاب.':'تظهر هنا بيانات معلمات المجال.')+'</p></div>';
  return h;}

/* ---------------- أدوات مشتركة للأنواع الخاصة ---------------- */
function copyText(t){function ok(){tap('ok');toast('نُسخ، الصقيه في نور');}
  if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t).then(ok,function(){fb();});fb();
  function fb(){var a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:-1000px;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy');ok();}catch(e){toast('تعذّر النسخ');}a.remove();}}
var CLIP={};function clipBtn(txt,lbl){var k='c'+Object.keys(CLIP).length;CLIP[k]=txt;return '<button class="cpb" data-act="clip" data-id="'+k+'" title="نسخ">'+ic('copy')+(lbl?'<span>'+lbl+'</span>':'')+'</button>';}
function lines(s){return String(s||'').split(/\n+/).map(function(x){return x.trim();}).filter(Boolean);}
var PILLC={'نُفّذ':'#2E9E6B','قيد التنفيذ':'#D38A1F','لم يُنفّذ':'#C2413A'};
function pill(v){return v?'<span class="fst" style="--c:'+(PILLC[v]||'var(--brand2)')+'">'+esc(v)+'</span>':'<span class="fst" style="--c:#9AA3A8">—</span>';}
var AMN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function rerenderReader(fn){var r=$('#reader'),b=r&&r.querySelector('.rd-b'),y=b?b.scrollTop:0;fn();var b2=$('#reader .rd-b');if(b2)b2.scrollTop=y;}
function showReader(html){var r=$('#reader'),was=!r.hidden;r.innerHTML=html;r.hidden=false;document.documentElement.classList.add('noscroll');hydrate(r);if(!was){r.querySelector('.rd-b').scrollTop=0;history.pushState({rd:1},'');}}

/* ---------------- جداول السجل (kind:tbl) ---------------- */
var TAB={},RQ='';
function rowsOf(sid){return evOf(sid).filter(function(e){return e.k==='row';});}
function rowSort(a,b){return (a.o==null?1e9:a.o)-(b.o==null?1e9:b.o)||(a.at||0)-(b.at||0);}
function curTab(s){var t=s.tabs||[];if(!t.length)return '';var c=TAB[s.id];if(t.some(function(x){return x.id===c;}))return c;
  var m=AMN[new Date().getMonth()],hit=t.filter(function(x){return x.t===m;})[0];return (hit||t[0]).id;}
function cellVal(c,v,rid){if(c.t==='date')return v?esc(fdate(v)):'';if(c.t==='url')return v?'<a href="'+esc(v)+'" target="_blank" rel="noopener" dir="ltr" class="ulk">'+ic('open')+'فتح</a>':'';
  if(c.pill)return ED?'<button class="pbtn" data-act="cyc" data-id="'+rid+'" data-k="'+c.k+'" title="غيّري الحالة">'+pill(v)+'</button>':pill(v);return esc(v||'');}
function rowText(s,r){return (s.cols||[]).map(function(c){var v=(r.c||{})[c.k];if(!v)return '';return c.l+': '+(c.t==='date'?fdate(v):v);}).filter(Boolean).join('\n');}
function tblHTML(s){var cols=s.cols||[],tabs=s.tabs||[],tb=curTab(s),all=rowsOf(s.id),c=scolor(s);
  var inTab=all.filter(function(r){return !tabs.length||r.tab===tb||(!tabs.some(function(x){return x.id===r.tab;})&&tb===tabs[0].id);});
  var q=RQ.trim(),rows=inTab.filter(function(r){return !q||JSON.stringify(r.c||{}).indexOf(q)>=0;}).sort(rowSort);
  var pc=cols.filter(function(x){return x.pill;})[0],done=pc?inTab.filter(function(r){var v=(r.c||{})[pc.k];return v==='نُفّذ';}).length:0;
  var h='<div class="sbar"><label class="search">'+ic('search')+'<input id="rq" type="search" placeholder="ابحثي في الجدول" value="'+esc(RQ)+'"></label><div class="pn">'+
    (all.length?'<button class="btn o sm" data-act="print">'+ic('print')+'طباعة</button>':'')+(ED?'<button class="btn k sm" data-act="addrow" data-sec="'+s.id+'" data-tab="'+esc(tb)+'">'+ic('plus')+'بند جديد</button>':'')+'</div></div>';
  if(tabs.length)h+='<div class="tabs" style="--c:'+c+'">'+tabs.map(function(t){var n=all.filter(function(r){return r.tab===t.id;}).length;return '<button class="tab'+(t.id===tb?' on':'')+'" data-tab="'+t.id+'" data-tsec="'+s.id+'">'+esc(t.t)+'<small>'+n+'</small></button>';}).join('')+'</div>';
  var tn=(tabs.filter(function(t){return t.id===tb;})[0]||{}).note;
  if(tn||pc&&inTab.length)h+='<div class="tnote">'+(tn?'<p>'+esc(tn)+'</p>':'')+(pc&&inTab.length?'<div class="tprog"><i><em style="width:'+Math.round(done/inTab.length*100)+'%"></em></i><b>'+done+' من '+inTab.length+' نُفّذ</b></div>':'')+'</div>';
  if(!rows.length)return h+'<div class="empty" style="--c:'+c+'"><div class="art"><i></i><i>'+ic(s.ic||'table')+'</i></div><h3>'+(q?'لا نتائج':'لا توجد بنود بعد')+'</h3><p>'+(ED?'أضيفي أول بند من زر «بند جديد».':'تظهر هنا البنود حين تضيفها الأخصائية.')+'</p>'+(ED&&!q?'<button class="btn k" data-act="addrow" data-sec="'+s.id+'" data-tab="'+esc(tb)+'">'+ic('plus')+'بند جديد</button>':'')+'</div>';
  h+='<div class="tblw rv"><table class="tbl" style="--c:'+c+'"><thead><tr><th class="n">م</th>'+cols.map(function(x){return '<th'+(x.main?' class="m"':'')+'>'+esc(x.l)+'</th>';}).join('')+'<th class="x"></th></tr></thead><tbody>'+
    rows.map(function(r,i){return '<tr><td class="n">'+(i+1)+'</td>'+cols.map(function(x){var v=(r.c||{})[x.k];return '<td data-l="'+esc(x.l)+'" class="'+(x.main?'m':'')+(v?'':' e')+(x.t==='area'?' ar':'')+'">'+cellVal(x,v,r.id)+'</td>';}).join('')+
      '<td class="x">'+clipBtn(rowText(s,r))+(ED?'<button class="cpb" data-act="docedit" data-id="'+r.id+'" title="تعديل">'+ic('edit')+'</button><button class="cpb del" data-act="docdel" data-id="'+r.id+'" title="حذف">'+ic('trash')+'</button>':'')+'</td></tr>';}).join('')+'</tbody></table></div>';
  return h;}
function rowDlg(id,sid,tab){var e=id?ev(id):null,s=sec(e?e.sec:sid);if(!s)return;var cols=s.cols||[],tabs=s.tabs||[],c=e?e.c||{}:{};
  var body=(tabs.length?'<label class="fl"><span>'+(s.id==='monthly'?'الشهر':'التبويب')+'</span><select id="rT">'+tabs.map(function(t){return '<option value="'+t.id+'"'+(t.id===(e?e.tab:tab||curTab(s))?' selected':'')+'>'+esc(t.t)+'</option>';}).join('')+'</select></label>':'')+
    cols.map(function(x){var v=c[x.k]||'',inp;
      if(x.t==='sel')inp='<select id="rc-'+x.k+'">'+(x.o||[]).concat(v&&(x.o||[]).indexOf(v)<0?[v]:[]).map(function(o){return '<option value="'+esc(o)+'"'+(o===v?' selected':'')+'>'+(o?esc(o):'—')+'</option>';}).join('')+'</select>';
      else if(x.t==='area')inp='<textarea id="rc-'+x.k+'">'+esc(v)+'</textarea>';
      else inp='<input id="rc-'+x.k+'" '+(x.t==='date'?'type="date"':x.t==='url'?'type="url" dir="ltr" placeholder="https://"':'')+' value="'+esc(v)+'">';
      return '<label class="fl"><span>'+esc(x.l)+'</span>'+inp+'</label>';}).join('');
  var d=dlg('drow',(id?'تعديل بند':'بند جديد')+' · '+esc(s.t),body,'<button class="btn k" id="rOk">'+ic('star')+'حفظ</button><button class="btn o" data-close>إلغاء</button>');
  $('#rOk',d).onclick=function(){var o={},any=false;cols.forEach(function(x){var v=fieldVal(d,'rc-'+x.k);o[x.k]=v;if(v&&!x.pill&&x.t!=='sel')any=true;});
    if(!any){toast('اكتبي محتوى البند');return;}var main=cols.filter(function(x){return x.t==='url';})[0];if(main&&o[main.k]&&!/^https?:\/\//i.test(o[main.k])){toast('اكتبي الرابط كاملًا يبدأ بـ https://');return;}
    var rec=e||{id:uid('r'),at:Date.now(),sec:s.id,k:'row'};rec.c=o;if(tabs.length){rec.tab=fieldVal(d,'rT');TAB[s.id]=rec.tab;}if(!e)S.ev.push(rec);
    d.close();save();tap('ok');toast(e?'حُفظ البند':'أُضيف البند ✓');live();};}
function cycRow(id,k){var e=ev(id),s=e&&sec(e.sec);if(!s)return;var x=(s.cols||[]).filter(function(c){return c.k===k;})[0];if(!x)return;var o=x.o||ST2,v=(e.c||{})[k]||'',i=o.indexOf(v);
  e.c=e.c||{};e.c[k]=o[(i+1)%o.length];save();tap();live();}
var ST2=['','نُفّذ','لم يُنفّذ'];

/* ---------------- البيانات الشخصية (kind:prof) ---------------- */
var PF=[['name','الاسم'],['school','المدرسة'],['grades','الصفوف'],['gov','المحافظة'],['qual','المؤهل الدراسي'],['year','العام الدراسي'],['exp','سنوات الخبرة في التوجيه المهني']];
function profOf(sid){return evOf(sid).filter(function(e){return e.k==='prof';})[0];}
function profHTML(s){var p=profOf(s.id),c=p?p.c||{}:{};
  var exe=0;(S.ev||[]).forEach(function(e){if(!e.del&&e.k==='act'&&liveSec(e))exe+=(e.exe||[]).length;});
  function cnt(id){return rowsOf(id).length;}
  var st=[['spark','حصص أنشطة منفّذة',exe],['chat','استشارات',cnt('consult')],['gift','فعاليات',cnt('events')],['trophy','منجزات',cnt('ach')]];
  return '<div class="prof rv"><div class="pav">'+esc(initials(c.name||S.cfg.teacher))+'</div><div class="pinfo"><h2>'+esc(c.name||'')+'</h2><p>'+esc(S.cfg.role||'')+'</p>'+
    '<dl>'+PF.slice(1).map(function(f){return '<div><dt>'+f[1]+'</dt><dd>'+(c[f[0]]?esc(c[f[0]]):'<span class="e">—</span>')+'</dd></div>';}).join('')+'</dl>'+
    (ED?'<button class="btn k sm" data-act="profedit" data-sec="'+s.id+'">'+ic('edit')+'تعديل البيانات</button>':'')+'</div></div>'+
    '<div class="stats pst">'+st.map(function(x,i){return '<div class="stat rv" style="--d:'+i+';--c:var(--d'+(i+1)+')"><span class="ic">'+ic(x[0])+'</span><div><b>'+x[2]+'</b><span>'+x[1]+'</span></div></div>';}).join('')+'</div>';}
function profDlg(sid){var p=profOf(sid),c=p?p.c||{}:{};
  var d=dlg('dprof','البيانات الشخصية',PF.map(function(f){return '<label class="fl"><span>'+f[1]+'</span><input id="pf-'+f[0]+'" value="'+esc(c[f[0]]||'')+'"></label>';}).join(''),'<button class="btn k" id="pfOk">'+ic('star')+'حفظ</button><button class="btn o" data-close>إلغاء</button>');
  $('#pfOk',d).onclick=function(){var o={};PF.forEach(function(f){o[f[0]]=fieldVal(d,'pf-'+f[0]);});if(!p){p={id:uid('e'),at:Date.now(),sec:sid,k:'prof'};S.ev.push(p);}p.c=o;d.close();save();tap('ok');toast('حُفظت البيانات');live();};}

/* ---------------- التحضير والأنشطة المهنية (kind:prep) ---------------- */
var PKEYS=['آية قرآنية / حديث شريف','النطق السامي','قصة','حدث مناسب لموضوع النشاط','صورة','قراءة نص','فيلم','أخرى'];
var PMETH=['المناقشة والحوار','استمطار الأفكار','التعلم التعاوني','لعب الأدوار','الخرائط المفاهيمية','حل المشكلات','أخرى'];
var PMED=['ملصقات','فيلم تعليمي','أجهزة عرض','حاسوب','كتب','رحلات','استضافة زائر','مطبوعات ونشرات','أخرى'];
var GRN={'5':'الخامس','6':'السادس','7':'السابع','8':'الثامن','9':'التاسع','10':'العاشر','11':'الحادي عشر','12':'الثاني عشر'};
var PERS=['الأولى','الثانية','الثالثة','الرابعة','الخامسة','السادسة','السابعة','الثامنة'];
var PG={};
function actsOf(sid){return evOf(sid).filter(function(e){return e.k==='act';}).sort(function(a,b){return (+(a.g||0)-+(b.g||0))||((a.n||99)-(b.n||99))||((a.at||0)-(b.at||0));});}
function actGrade(e){var s=sec(e.sec);return e.g||(s&&s.gr)||'';}
function grName(g){return GRN[g]?'الصف '+GRN[g]:g||'';}
function actCard(e,i){var s=sec(e.sec),c=s?scolor(s):'var(--d1)',g=actGrade(e),nex=(e.exe||[]).length,np=e.files&&e.files[0]&&e.files[0].pg?e.files[0].pg.length:0;
  var top=e.cover?'<div class="im"><img src="'+esc(e.cover)+'" alt="" loading="lazy"><span class="badge">'+ic('slides')+np+' شريحة</span></div>':
    '<div class="cv an"><span class="anum"><small>النشاط</small><b>'+esc(e.n||'')+'</b></span><small class="ag">'+esc(grName(g))+'</small></div>';
  return '<div class="dc ac" style="--c:'+c+';--i:'+((i||0)%10)+'" data-act="openact" data-id="'+e.id+'" role="button" tabindex="0">'+
    '<div class="etools"><button data-act="docedit" data-id="'+e.id+'" title="تعديل">'+ic('edit')+'</button><button class="del" data-act="docdel" data-id="'+e.id+'" title="حذف">'+ic('trash')+'</button></div>'+top+
    '<div class="tx"><div class="d"><span>'+esc(grName(g))+'</span>'+(e.n?'<span class="sn">النشاط '+esc(e.n)+'</span>':'')+'</div><h4>'+esc(e.t||'بلا عنوان')+'</h4>'+
    '<div class="atags"><span>'+ic('target')+(e.o||[]).length+' مخرجات</span>'+(e.url?'<span>'+ic('play')+'درس تفاعلي</span>':'')+(nex?'<span class="ok">'+ic('check')+'نُفّذ في '+nex+'</span>':'')+'</div></div></div>';}
function prepHTML(s){var all=actsOf(s.id),c=scolor(s),gs=[];all.forEach(function(e){var g=actGrade(e);if(g&&gs.indexOf(g)<0)gs.push(g);});
  var pg=gs.indexOf(PG[s.id])>=0?PG[s.id]:'all',list=all.filter(function(e){return pg==='all'||actGrade(e)===pg;});
  var exe=0;all.forEach(function(e){exe+=(e.exe||[]).length;});
  var h='<div class="sbar">'+(gs.length>1?'<div class="chips">'+['all'].concat(gs).map(function(g){return '<button class="chip'+(pg===g?' on':'')+'" data-pg="'+g+'" data-psec="'+s.id+'" style="--c:'+c+'">'+(g==='all'?'الكل':esc(grName(g)))+'</button>';}).join('')+'</div>':'<span class="pcount">'+all.length+' نشاطًا · '+exe+' حصة منفّذة</span>')+
    (ED?'<button class="btn k" data-act="addact" data-sec="'+s.id+'">'+ic('plus')+'نشاط جديد</button>':'')+'</div>';
  h+=list.length?'<div class="docs">'+list.map(actCard).join('')+'</div>':'<div class="empty" style="--c:'+c+'"><div class="art"><i></i><i>'+ic(s.ic||'spark')+'</i></div><h3>لا توجد أنشطة بعد</h3><p>'+(ED?'أضيفي أول نشاط.':'تظهر هنا الأنشطة حين تضيفها الأخصائية.')+'</p></div>';
  return h;}
function pdef(e,f){if(e[f])return e[f];var out=[];
  if(f==='meth'&&e.m){PMETH.forEach(function(x){if(e.m.indexOf(x)>=0)out.push(x);});if(/العصف|استمطار/.test(e.m)&&out.indexOf('استمطار الأفكار')<0)out.push('استمطار الأفكار');}
  if(f==='med'&&(e.files||[]).length)out.push('أجهزة عرض','حاسوب');return out;}
function pdefx(e,f){if(e[f+'x']!=null)return e[f+'x'];if(f==='meth'&&e.m){var r=e.m.split(/[،,]/).map(function(x){return x.trim();}).filter(function(x){return x&&PMETH.indexOf(x)<0&&!/العصف|استمطار/.test(x);});return r.join('، ');}
  if(f==='med'&&e.md)return e.md;return '';}
function ckList(e,f,opts){var sel=pdef(e,f),x=pdefx(e,f);
  var h='<div class="cks">'+opts.map(function(o){var on=sel.indexOf(o)>=0;if(!ED&&!on)return '';return '<button class="ck'+(on?' on':'')+'"'+(ED?' data-act="pfck" data-id="'+e.id+'" data-f="'+f+'" data-v="'+esc(o)+'"':' disabled')+'><i>'+ic('check')+'</i>'+esc(o)+'</button>';}).join('')+'</div>';
  if(!ED&&!sel.length&&!x)h='<p class="e">لم يُحدَّد بعد</p>';
  h+=ED?'<textarea class="pfx" data-pft="'+f+'x" data-id="'+e.id+'" placeholder="تفاصيل أو «أخرى» (اختياري)">'+esc(x)+'</textarea>':(x?'<p class="pxx">'+esc(x)+'</p>':'');return h;}
function ckText(e,f){var a=pdef(e,f).filter(function(o){return o!=='أخرى';}),x=pdefx(e,f);return a.concat(x?[x]:[]).join('، ');}
function pblock(t,ico,inner,txt){return '<section class="pb"><div class="pbh"><span class="pi">'+ic(ico)+'</span><h4>'+t+'</h4>'+(txt?clipBtn(txt,'نسخ'):'')+'</div><div class="pbb">'+inner+'</div></section>';}
function actFull(e){var g=actGrade(e),o=e.o||[],t=[];t.push(grName(g)+' · النشاط '+(e.n||'')+': '+e.t);
  t.push('المخرجات:\n'+o.map(function(x,i){return (i+1)+'- '+x;}).join('\n'));
  if(e.f)t.push('ملفي المهني: '+e.f);if(e.h)t.push('خذ بيدي: '+e.h);
  [['keys','مفاتيح التفكير'],['meth','الأساليب'],['med','الوسائل']].forEach(function(p){var v=ckText(e,p[0]);if(v)t.push(p[1]+': '+v);});
  if(e.s)t.push('المهارات: '+e.s);var en=e.en!=null?e.en:e.e;if(en)t.push('أنشطة إثرائية: '+en);return t.join('\n\n');}
function actBody(e){var s=sec(e.sec),c=s?scolor(s):'var(--d1)',g=actGrade(e),o=e.o||[],f0=(e.files||[])[0],exe=(e.exe||[]).slice().sort(function(a,b){return String(a.date||'').localeCompare(String(b.date||''));});CLIP={};
  var b='<div class="ptop" style="--c:'+c+'"><div><span class="ey">'+esc(grName(g))+(e.n?' · النشاط '+esc(e.n):'')+'</span><h2>'+esc(e.t)+'</h2></div><div class="pacts">'+clipBtn(actFull(e),'نسخ التحضير كاملًا')+
    (e.url?'<a class="btn o sm" href="'+esc(e.url)+'" target="_blank" rel="noopener">'+ic('play')+'الدرس التفاعلي</a>':'')+(f0&&f0.pg?'<button class="btn o sm" data-act="slides" data-id="'+e.id+'">'+ic('slides')+'العرض ('+f0.pg.length+')</button>':'')+
    (f0&&f0.src?'<a class="btn o sm" href="'+esc(f0.src)+'" download="'+esc(e.t)+'.pptx">'+ic('dl')+'تنزيل العرض</a>':'')+'<button class="btn o sm" data-act="printr">'+ic('print')+'طباعة</button></div></div>';
  b+='<section class="pb exe"><div class="pbh"><span class="pi">'+ic('cal')+'</span><h4>تنفيذ النشاط في الشعب</h4>'+(ED?'<button class="btn k sm" data-act="addexe" data-id="'+e.id+'">'+ic('plus')+'سجّلي تنفيذًا</button>':'')+'</div><div class="pbb">'+
    (exe.length?'<table class="tbl mini"><thead><tr><th>الشعبة</th><th>اليوم والتاريخ</th><th>الحصة</th><th>ملاحظة</th>'+(ED?'<th class="x"></th>':'')+'</tr></thead><tbody>'+exe.map(function(x){var dd=x.date?new Date(x.date+'T12:00:00'):null;
      return '<tr><td data-l="الشعبة"><b>'+esc(x.cls||'')+'</b></td><td data-l="اليوم والتاريخ">'+(dd?esc(dd.toLocaleDateString('ar-OM-u-nu-latn',{weekday:'long'})+' '+fdate(x.date)):'')+'</td><td data-l="الحصة">'+esc(x.per||'')+'</td><td data-l="ملاحظة" class="'+(x.n?'':'e')+'">'+esc(x.n||'')+'</td>'+
      (ED?'<td class="x"><button class="cpb" data-act="exeedit" data-id="'+e.id+'" data-x="'+x.id+'">'+ic('edit')+'</button><button class="cpb del" data-act="exedel" data-id="'+e.id+'" data-x="'+x.id+'">'+ic('trash')+'</button></td>':'')+'</tr>';}).join('')+'</tbody></table>':'<p class="e">'+(ED?'سجّلي كل شعبة نُفّذ فيها النشاط: الشعبة واليوم والحصة.':'لم يُسجَّل تنفيذ بعد.')+'</p>')+'</div></section>';
  b+=pblock('المخرجات','target','<ol class="po">'+o.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol>',o.map(function(x,i){return (i+1)+'- '+x;}).join('\n'));
  if(e.f)b+=pblock('ملفي المهني','folder','<p>'+esc(e.f)+'</p>',e.f);
  if(e.h)b+=pblock('خذ بيدي (مع ولي الأمر)','heart','<p>'+esc(e.h)+'</p>',e.h);
  b+='<div class="pgrid">'+pblock('مفاتيح التفكير','bulb',ckList(e,'keys',PKEYS),ckText(e,'keys'))+pblock('الأساليب','users',ckList(e,'meth',PMETH),ckText(e,'meth'))+pblock('الوسائل','device',ckList(e,'med',PMED),ckText(e,'med'))+'</div>';
  if(e.s)b+=pblock('المهارات','spark','<p>'+esc(e.s)+'</p>',e.s);
  var en=e.en!=null?e.en:(e.e||'');
  if(en||ED)b+=pblock('أنشطة إثرائية','star',ED?'<textarea class="pfx" data-pft="en" data-id="'+e.id+'" placeholder="نشاط إثرائي أو واجب (اختياري)">'+esc(en)+'</textarea>':'<p>'+esc(en)+'</p>',en);
  if(f0&&f0.pg)b+='<section class="pb"><div class="pbh"><span class="pi">'+ic('slides')+'</span><h4>شرائح العرض</h4></div><div class="pbb"><div class="strip">'+f0.pg.map(function(p,i){return '<img src="'+esc(p)+'" alt="شريحة '+(i+1)+'" loading="lazy" data-act="slides" data-id="'+e.id+'" data-i="'+i+'">';}).join('')+'</div></div></section>';
  b+='<div class="psig"><span>توقيع أخصائي التوجيه المهني</span><span>توقيع المشرف</span><span>توقيع مدير المدرسة</span></div>';
  return b;}
function openAct(id){var e=ev(id);if(!e)return;var s=sec(e.sec),c=s?scolor(s):'var(--d1)';tap();
  showReader('<div class="rd-h" style="--c:'+c+'"><button class="rb" data-act="rclose">'+ic('x')+'</button><h3>'+esc(e.t)+'</h3>'+(ED?'<button class="rb" data-act="docedit" data-id="'+e.id+'">'+ic('edit')+'</button><button class="rb" data-act="docdel" data-id="'+e.id+'">'+ic('trash')+'</button>':'')+'</div><div class="rd-b"><div class="wrap pform" data-aid="'+e.id+'">'+actBody(e)+'</div></div>');}
function refreshAct(id){var w=$('#reader .pform');if(!w||w.getAttribute('data-aid')!==id)return;var e=ev(id);if(!e)return;rerenderReader(function(){w.innerHTML=actBody(e);hydrate(w);});}
function pfToggle(id,f,v){var e=ev(id);if(!e)return;var a=pdef(e,f).slice(),i=a.indexOf(v);if(i>=0)a.splice(i,1);else a.push(v);e[f]=a;if(e[f+'x']==null)e[f+'x']=pdefx(e,f);save();tap();refreshAct(id);}
function slides(id,i){var e=ev(id),f=e&&(e.files||[])[0];if(!f||!f.pg)return;openLB(f.pg.map(function(p){return{src:p,cap:e.t};}),i||0);}
function exeDlg(aid,xid){var e=ev(aid);if(!e)return;var x=xid?(e.exe||[]).filter(function(r){return r.id===xid;})[0]:{cls:'',date:today(),per:'',n:''};if(!x)return;
  var g=actGrade(e),known={};(S.ev||[]).forEach(function(a){if(a.k==='act')(a.exe||[]).forEach(function(r){if(r.cls)known[r.cls]=1;});});
  var d=dlg('dexe',xid?'تعديل التنفيذ':'تنفيذ النشاط في شعبة',
    '<p class="note-s" style="margin-bottom:10px">'+esc(grName(g)+' · '+e.t)+'</p><div class="row2"><label class="fl"><span>الشعبة</span><input id="xC" list="xcl" value="'+esc(x.cls)+'" placeholder="'+esc((/^\d+$/.test(g)?g:'١٠')+' / ١')+'"><datalist id="xcl">'+Object.keys(known).map(function(k){return '<option value="'+esc(k)+'">';}).join('')+'</datalist></label>'+
    '<label class="fl"><span>الحصة</span><select id="xP"><option value="">—</option>'+PERS.map(function(p){return '<option'+(p===x.per?' selected':'')+'>'+p+'</option>';}).join('')+'</select></label></div>'+
    '<label class="fl"><span>التاريخ</span><input id="xD" type="date" value="'+esc(x.date||'')+'"></label><label class="fl"><span>ملاحظة (اختياري)</span><textarea id="xN">'+esc(x.n||'')+'</textarea></label>',
    '<button class="btn k" id="xOk">'+ic('star')+'حفظ</button><button class="btn o" data-close>إلغاء</button>');
  $('#xOk',d).onclick=function(){var cl=fieldVal(d,'xC');if(!cl){toast('اكتبي الشعبة');return;}x.cls=cl;x.per=fieldVal(d,'xP');x.date=fieldVal(d,'xD');x.n=fieldVal(d,'xN');
    if(!xid){x.id=uid('x');e.exe=(e.exe||[]).concat([x]);}else e.exe=e.exe.slice();d.close();save();tap('ok');toast('سُجّل التنفيذ ✓');refreshAct(aid);live();};}
function exeDel(aid,xid){var e=ev(aid);if(!e)return;confirmBox('حذف هذا التنفيذ؟','حذف',function(){e.exe=(e.exe||[]).filter(function(r){return r.id!==xid;});save();toast('حُذف');refreshAct(aid);live();});}
function actDlg(id,sid){var e=id?ev(id):null,s=sec(e?e.sec:sid);if(!s)return;var g=e?actGrade(e):(s.gr==='5-9'?(PG[s.id]&&PG[s.id]!=='all'?PG[s.id]:'5'):s.gr),many=s.gr==='5-9'||!GRN[s.gr];
  var nx=actsOf(s.id).filter(function(a){return actGrade(a)===g;}).length+1;
  var d=dlg('dact',id?'تعديل النشاط':'نشاط جديد · '+esc(s.t),
    '<label class="fl"><span>عنوان النشاط</span><input id="aT" maxlength="120" value="'+esc(e?e.t:'')+'"></label>'+
    '<div class="row2"><label class="fl"><span>رقم النشاط</span><input id="aN" inputmode="numeric" value="'+esc(e?e.n:nx)+'"></label>'+(many?'<label class="fl"><span>الصف</span><select id="aG">'+Object.keys(GRN).map(function(k){return '<option value="'+k+'"'+(k===g?' selected':'')+'>'+GRN[k]+'</option>';}).join('')+'</select></label>':'<span></span>')+'</div>'+
    '<label class="fl"><span>المخرجات (مخرج في كل سطر)</span><textarea id="aO" style="min-height:110px">'+esc((e?e.o||[]:[]).join('\n'))+'</textarea></label>'+
    '<label class="fl"><span>ملفي المهني (اختياري)</span><textarea id="aF">'+esc(e&&e.f||'')+'</textarea></label>'+
    '<label class="fl"><span>خذ بيدي، مع ولي الأمر (اختياري)</span><textarea id="aH">'+esc(e&&e.h||'')+'</textarea></label>'+
    '<label class="fl"><span>المهارات (اختياري)</span><input id="aS" value="'+esc(e&&e.s||'')+'"></label>'+
    '<label class="fl"><span>رابط الدرس التفاعلي (اختياري)</span><input id="aU" type="url" dir="ltr" placeholder="https://" value="'+esc(e&&e.url||'')+'"></label>',
    '<button class="btn k" id="aOk">'+ic('star')+'حفظ</button><button class="btn o" data-close>إلغاء</button>');
  $('#aOk',d).onclick=function(){var t=fieldVal(d,'aT'),u=fieldVal(d,'aU');if(!t){toast('اكتبي عنوان النشاط');return;}if(u&&!/^https?:\/\//i.test(u)){toast('اكتبي الرابط كاملًا يبدأ بـ https://');return;}
    var rec=e||{id:uid('a'),at:Date.now(),sec:s.id,k:'act',exe:[]};rec.t=t;rec.n=fieldVal(d,'aN');rec.o=lines(fieldVal(d,'aO'));rec.f=fieldVal(d,'aF');rec.h=fieldVal(d,'aH');rec.s=fieldVal(d,'aS');rec.url=u;
    if(many)rec.g=fieldVal(d,'aG');if(!e)S.ev.push(rec);d.close();save();tap('ok');toast(e?'حُفظ النشاط':'أُضيف النشاط ✓');live();refreshAct(rec.id);};}

/* ---------------- توصيف المواد (kind:subj) ---------------- */
var SG={};
function subjOf(sid){return evOf(sid).filter(function(e){return e.k==='subj';}).sort(function(a,b){return (a.o==null?1e9:a.o)-(b.o==null?1e9:b.o)||(a.at||0)-(b.at||0);});}
function ytId(u){var m=/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/.exec(u||'');return m?m[1]:'';}
function subjCard(e,i){var y=ytId(e.url),gs=[];subjOf(e.sec).forEach(function(x){if(x.gp&&gs.indexOf(x.gp)<0)gs.push(x.gp);});var gi=Math.max(0,gs.indexOf(e.gp)),c='var(--d'+((gi%9)+1)+')';
  return '<div class="dc sj" style="--c:'+c+';--i:'+((i||0)%10)+'" data-act="opensubj" data-id="'+e.id+'" role="button" tabindex="0">'+
    '<div class="etools"><button data-act="docedit" data-id="'+e.id+'" title="تعديل">'+ic('edit')+'</button><button class="del" data-act="docdel" data-id="'+e.id+'" title="حذف">'+ic('trash')+'</button></div>'+
    '<div class="cv sjv">'+(y?'<img src="https://i.ytimg.com/vi/'+y+'/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()"><span class="play">'+ic('play')+'</span>':'')+'<span class="sji">'+ic(e.ic||'book')+'</span></div>'+
    '<div class="tx"><div class="d"><span class="sn">'+esc(e.gp||'')+'</span>'+(e.h?'<span>'+esc(e.h)+' حصص أسبوعيًا</span>':'')+'</div><h4>'+esc(e.t)+'</h4>'+(e.en?'<small class="en" dir="ltr">'+esc(e.en)+'</small>':'')+(e.d?'<p>'+esc(e.d)+'</p>':'')+'</div></div>';}
function subjHTML(s){var all=subjOf(s.id),c=scolor(s),gs=[];all.forEach(function(e){if(e.gp&&gs.indexOf(e.gp)<0)gs.push(e.gp);});
  var g=gs.indexOf(SG[s.id])>=0?SG[s.id]:'all',list=all.filter(function(e){return g==='all'||e.gp===g;}),notes=evOf(s.id).filter(function(e){return isDoc(e);}).sort(byDate);
  var h='<div class="sbar">'+(gs.length>1?'<div class="chips">'+['all'].concat(gs).map(function(x){return '<button class="chip'+(g===x?' on':'')+'" data-sg="'+esc(x)+'" data-ssec="'+s.id+'" style="--c:'+c+'">'+(x==='all'?'كل المواد':esc(x))+'</button>';}).join('')+'</div>':'<span></span>')+
    (ED?'<div class="pn"><button class="btn o" data-act="adddoc" data-sec="'+s.id+'">'+ic('note')+'ملاحظة أو ملف</button><button class="btn k" data-act="addsubj" data-sec="'+s.id+'">'+ic('plus')+'مادة جديدة</button></div>':'')+'</div>';
  if(notes.length&&g==='all')h+='<div class="snotes">'+notes.map(function(e){return e.k==='note'?'<div class="snote rv"><h4>'+ic('table')+esc(e.t)+'</h4><p>'+esc(e.d)+'</p>'+(ED?'<div class="etools" style="display:flex"><button data-act="docedit" data-id="'+e.id+'">'+ic('edit')+'</button><button class="del" data-act="docdel" data-id="'+e.id+'">'+ic('trash')+'</button></div>':'')+'</div>':'';}).join('')+'</div>'+
    (notes.some(function(e){return e.k!=='note';})?'<div class="docs" style="margin-bottom:22px">'+notes.filter(function(e){return e.k!=='note';}).map(docCard).join('')+'</div>':'');
  if(sec('pick')&&!sec('pick').del)h+='<a class="pk-link rv" href="#s/pick" style="--c:'+c+'">'+ic('compass')+'<span><b>اختر موادك… واكتشف تخصصاتك</b><small>اختر موادك الثلاث وشاهد البرامج الجامعية التي تفتحها لك.</small></span></a>';
  h+=list.length?'<div class="docs">'+list.map(subjCard).join('')+'</div>':'<div class="empty"><h3>لا توجد مواد بعد</h3></div>';return h;}
function openSubj(id){var e=ev(id);if(!e)return;var y=ytId(e.url),s=sec(e.sec),c=s?scolor(s):'var(--d1)';tap();CLIP={};
  var b='<div class="ptop" style="--c:'+c+'"><div><span class="ey">'+esc(e.gp||'')+(e.h?' · '+esc(e.h)+' حصص أسبوعيًا':'')+'</span><h2>'+esc(e.t)+'</h2>'+(e.en?'<small dir="ltr" class="en">'+esc(e.en)+'</small>':'')+'</div><div class="pacts">'+clipBtn([e.t,e.d,(e.u||[]).length?'المحتوى: '+(e.u||[]).join('، '):'',e.w?'الارتباط بالتخصصات: '+e.w:'',e.tn?'ملاحظة: '+e.tn:''].filter(Boolean).join('\n'),'نسخ التوصيف')+'</div></div>';
  if(y)b+='<div class="rd-vid"><iframe src="https://www.youtube.com/embed/'+y+'" allow="autoplay; fullscreen" allowfullscreen loading="lazy" title="'+esc(e.vt||e.t)+'"></iframe></div>'+(e.vt?'<p class="note-s" style="margin:-8px 0 14px">'+esc(e.vt)+'</p>':'');
  else if(e.url)b+='<a class="btn k" href="'+esc(e.url)+'" target="_blank" rel="noopener" style="margin-bottom:14px">'+ic('play')+'فيديو التوصيف</a>';
  if(e.d)b+='<p class="rd-d">'+esc(e.d)+'</p>';
  if((e.u||[]).length)b+=pblock('محتوى المادة','book','<ul class="po">'+e.u.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>');
  if(e.w)b+=pblock('الارتباط بالتخصصات الجامعية','compass','<p>'+esc(e.w)+'</p>');
  if(e.tn)b+='<div class="warnb">'+ic('flag')+'<p>'+esc(e.tn)+'</p></div>';
  showReader('<div class="rd-h" style="--c:'+c+'"><button class="rb" data-act="rclose">'+ic('x')+'</button><h3>'+esc(e.t)+'</h3>'+(ED?'<button class="rb" data-act="docedit" data-id="'+e.id+'">'+ic('edit')+'</button><button class="rb" data-act="docdel" data-id="'+e.id+'">'+ic('trash')+'</button>':'')+'</div><div class="rd-b"><div class="wrap pform">'+b+'</div></div>');}
function subjDlg(id,sid){var e=id?ev(id):null,s=sec(e?e.sec:sid);if(!s)return;var gs=[];subjOf(s.id).forEach(function(x){if(x.gp&&gs.indexOf(x.gp)<0)gs.push(x.gp);});
  var d=dlg('dsubj',id?'تعديل المادة':'مادة جديدة',
    '<div class="row2"><label class="fl"><span>اسم المادة</span><input id="jT" value="'+esc(e?e.t:'')+'"></label><label class="fl"><span>الاسم بالإنجليزية (اختياري)</span><input id="jE" dir="ltr" value="'+esc(e&&e.en||'')+'"></label></div>'+
    '<div class="row2"><label class="fl"><span>المجموعة</span><input id="jG" list="jgl" value="'+esc(e?e.gp:(SG[s.id]&&SG[s.id]!=='all'?SG[s.id]:''))+'"><datalist id="jgl">'+gs.map(function(x){return '<option value="'+esc(x)+'">';}).join('')+'</datalist></label><label class="fl"><span>الحصص الأسبوعية</span><input id="jH" inputmode="numeric" value="'+esc(e?e.h:'5')+'"></label></div>'+
    '<label class="fl"><span>وصف المادة</span><textarea id="jD">'+esc(e&&e.d||'')+'</textarea></label>'+
    '<label class="fl"><span>محتوى المادة (موضوع في كل سطر)</span><textarea id="jU">'+esc((e&&e.u||[]).join('\n'))+'</textarea></label>'+
    '<label class="fl"><span>الارتباط بالتخصصات</span><textarea id="jW">'+esc(e&&e.w||'')+'</textarea></label>'+
    '<label class="fl"><span>ملاحظة مهمة (اختياري)</span><input id="jN" value="'+esc(e&&e.tn||'')+'"></label>'+
    '<label class="fl"><span>رابط فيديو التوصيف (يوتيوب أو Drive)</span><input id="jV" type="url" dir="ltr" placeholder="https://" value="'+esc(e&&e.url||'')+'"></label>',
    '<button class="btn k" id="jOk">'+ic('star')+'حفظ</button><button class="btn o" data-close>إلغاء</button>');
  $('#jOk',d).onclick=function(){var t=fieldVal(d,'jT'),u=fieldVal(d,'jV');if(!t){toast('اكتبي اسم المادة');return;}if(u&&!/^https?:\/\//i.test(u)){toast('اكتبي الرابط كاملًا يبدأ بـ https://');return;}
    var rec=e||{id:uid('j'),at:Date.now(),sec:s.id,k:'subj',ic:'book',o:subjOf(s.id).length+1};rec.t=t;rec.en=fieldVal(d,'jE');rec.gp=fieldVal(d,'jG');rec.h=fieldVal(d,'jH');rec.d=fieldVal(d,'jD');rec.u=lines(fieldVal(d,'jU'));rec.w=fieldVal(d,'jW');rec.tn=fieldVal(d,'jN');rec.url=u;
    if(!e)S.ev.push(rec);d.close();save();tap('ok');toast(e?'حُفظت المادة':'أُضيفت المادة ✓');live();};}

/* ---------------- الرسم ---------------- */
var stackT=null;
function render(){if(!S)return;document.body.classList.toggle('edit',ED);document.body.classList.toggle('inner',ROUTE.v==='sec');var m=$('#main'),h='';
  if(ROUTE.v==='sec'&&sec(ROUTE.id)&&!sec(ROUTE.id).del&&(ED||!isPriv(ROUTE.id))){h=secHTML(sec(ROUTE.id));}
  else{ROUTE={v:'home',at:ROUTE.at};h=heroHTML()+statsHTML()+vmHTML()+axesHTML()+latestHTML();}
  m.innerHTML=h+footHTML();header();after(m);}
function after(m){if(window.ASILA_X)setTimeout(ASILA_X.after,0);hydrate(m);reveal(m);bindTilt(m);countUp(m);clearInterval(stackT);var st=$('#stack');if(st&&lsget('motion','full')==='full')stackT=setInterval(function(){rot(st);},3400);
  $$('.dock button').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-act')==='home'&&ROUTE.v==='home');});}
function rerenderAx(){var b=$('#axbody');if(b){b.innerHTML=axBody();hydrate(b);reveal(b);bindTilt(b);}}
function live(){var y=scrollY;render();scrollTo(0,y);}
function rot(st){var f=$$('figure',st);if(f.length<2)return;var top=f.filter(function(x){return x.classList.contains('p0');})[0];if(!top)return;top.classList.add('out');
  setTimeout(function(){f.forEach(function(x){var n=+(/p(\d)/.exec(x.className)||[0,0])[1];x.classList.remove('p'+n,'out');x.classList.add('p'+((n-1+f.length)%f.length));});},700);}
var IO=null;
function reveal(r){if(!('IntersectionObserver' in window)){$$('.rv,.sc,.vmc',r).forEach(function(x){x.classList.add('in');});return;}
  IO=IO||new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');IO.unobserve(x.target);}});},{rootMargin:'0px 0px -6% 0px'});
  $$('.rv,.sc,.vmc',r).forEach(function(x){IO.observe(x);});}
function countUp(r){$$('[data-count]',r).forEach(function(el){var n=+el.getAttribute('data-count');if(lsget('motion','full')!=='full'||!n){el.textContent=n;return;}var t0=null;
  function step(t){t0=t0||t;var p=Math.min(1,(t-t0)/1200);el.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step);}requestAnimationFrame(step);});}
var FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
function bindTilt(r){if(!FINE)return;$$('.sc:not(.add)',r).forEach(function(el){el.addEventListener('pointermove',function(e){var b=el.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
  el.style.setProperty('--mx',x*100+'%');el.style.setProperty('--my',y*100+'%');if(lsget('motion','full')==='full'){el.style.setProperty('--ry',((x-.5)*8)+'deg');el.style.setProperty('--rx',((.5-y)*8)+'deg');}});
  el.addEventListener('pointerleave',function(){el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg');});});}

/* ---------------- التنقل ---------------- */
function go(h){if(location.hash!==h)location.hash=h;else route();}
function route(){var h=decodeURIComponent(location.hash||'');var m=/^#s\/(.+)$/.exec(h);
  if(m){if(ROUTE.v!=='sec'||ROUTE.id!==m[1]){FILT.k='all';FQ='';TQ='';RQ='';}ROUTE={v:'sec',id:m[1]};render();scrollTo(0,0);return;}
  var was=ROUTE.v;ROUTE={v:'home',at:h.slice(1)||''};if(was!=='home'||!$('.hero'))render();
  if(h&&h.length>1&&$(h)){setTimeout(function(){var t=$(h);if(t)scrollTo({top:t.getBoundingClientRect().top+scrollY-70,behavior:'smooth'});},40);}else if(was!=='home')scrollTo(0,0);}
addEventListener('hashchange',route);

/* ---------------- النوافذ ---------------- */
function dlg(id,title,body,foot){var d=$('#'+id);if(!d){d=document.createElement('dialog');d.id=id;d.className='dlg';document.body.appendChild(d);
    d.addEventListener('click',function(e){if(e.target===d)d.close();});}
  d.innerHTML='<div class="dh"><h3>'+title+'</h3><button class="rb" data-x>'+ic('x')+'</button></div><div class="db">'+body+'</div>'+(foot?'<div class="df">'+foot+'</div>':'');
  $('[data-x]',d).onclick=function(){d.close();};$$('[data-close]',d).forEach(function(b){b.onclick=function(){d.close();};});
  if(!d.open){try{d.showModal();}catch(e){d.setAttribute('open','');}}return d;}
function confirmBox(msg,yes,cb){var d=dlg('dconf','تأكيد','<p style="font-size:16.5px">'+msg+'</p>','<button class="btn dg" id="cYes">'+yes+'</button><button class="btn o" data-close>إلغاء</button>');$('#cYes',d).onclick=function(){d.close();cb();};}
function fieldVal(d,id){var x=$('#'+id,d);return x?x.value.trim():'';}

/* --- القسم --- */
function secDlg(id,g){var s=id?sec(id):{id:'',t:'',desc:'',g:g||(FILT.g!=='all'?FILT.g:(groups()[0]||{}).id),ic:'folder',kind:'docs'},cur=s.ic||'folder';
  var d=dlg('dsec',id?'تعديل القسم':'قسم جديد',
    '<label class="fl"><span>عنوان القسم</span><input id="sT" value="'+esc(s.t)+'" maxlength="80" placeholder="مثال: ورش المجال"></label>'+
    '<label class="fl"><span>وصف قصير (اختياري)</span><textarea id="sD" maxlength="300">'+esc(s.desc||'')+'</textarea></label>'+
    '<label class="fl"><span>المحور</span><select id="sG">'+groups().map(function(x){return '<option value="'+x.id+'"'+(x.id===s.g?' selected':'')+'>'+esc(x.t)+'</option>';}).join('')+'</select></label>'+
    (id?'':'<label class="fl"><span>نوع القسم</span><select id="sK"><option value="docs">توثيقات (صور، ملفات، روابط، فيديو، ملاحظات)</option><option value="tbl">جدول (أعمدة تختارينها)</option><option value="prep">أنشطة مهنية بالتحضير</option><option value="subj">توصيف مواد</option></select></label>')+
    '<div id="sTbl"'+((s.kind||'docs')==='tbl'?'':' hidden')+'><label class="fl"><span>أعمدة الجدول (عمود في كل سطر)</span><textarea id="sC" placeholder="البند&#10;التاريخ&#10;ملاحظات">'+esc((s.cols||[]).map(function(c){return c.l;}).join('\n'))+'</textarea></label><label class="fl"><span>تبويبات (اختياري، تبويب في كل سطر)</span><textarea id="sB">'+esc((s.tabs||[]).map(function(c){return c.t;}).join('\n'))+'</textarea></label></div>'+
    '<div class="fl"><span>الأيقونة</span><div class="icpick">'+D.ICON_PICK.map(function(n){return '<button type="button" data-ic="'+n+'" class="'+(n===cur?'on':'')+'">'+ic(n)+'</button>';}).join('')+'</div></div>',
    '<button class="btn k" id="sOk">'+ic('star')+'حفظ</button><button class="btn o" data-close>إلغاء</button>');
  $$('.icpick button',d).forEach(function(b){b.onclick=function(){cur=b.getAttribute('data-ic');$$('.icpick button',d).forEach(function(x){x.classList.toggle('on',x===b);});};});
  if($('#sK',d))$('#sK',d).onchange=function(){$('#sTbl',d).hidden=this.value!=='tbl';};
  $('#sOk',d).onclick=function(){var t=fieldVal(d,'sT');if(!t){toast('اكتبي عنوان القسم');$('#sT',d).focus();return;}
    var kk=id?(s.kind||'docs'):(fieldVal(d,'sK')||'docs'),cl=lines(fieldVal(d,'sC')),tl=lines(fieldVal(d,'sB'));if(kk==='tbl'&&!cl.length){toast('اكتبي أعمدة الجدول، عمودًا في كل سطر');return;}
    if(!groups().length){toast('أضيفي محورًا أولًا');return;}
    if(id){s.t=t;s.desc=fieldVal(d,'sD');var ng=fieldVal(d,'sG');if(ng!==s.g){S.secs.splice(S.secs.indexOf(s),1);s.g=ng;S.secs.push(s);}s.ic=cur;}
    else{s={id:uid('s'),t:t,desc:fieldVal(d,'sD'),g:fieldVal(d,'sG'),ic:cur,kind:kk,at:Date.now()};if(kk==='prep')s.gr='';S.secs.push(s);}
    if(kk==='tbl'){var oc=s.cols||[];s.cols=cl.map(function(l,i){var o=oc[i]?clone(oc[i]):{k:'c'+uid('').slice(-5)+i,t:i===0?'area':'text'};o.l=l;if(i===0)o.main=1;return o;});
      var ot=s.tabs||[];s.tabs=tl.map(function(l,i){var o=ot[i]?clone(ot[i]):{id:'t'+uid('').slice(-5)+i};o.t=l;return o;});if(!s.tabs.length)delete s.tabs;}
    d.close();save();tap('ok');toast(id?'حُفظ القسم':'أُضيف القسم «'+t+'»');if(!id){go('#s/'+s.id);}else live();};}
function moveIn(arr,item,dir,same){var i=arr.indexOf(item),j=i;do{j+=dir;}while(j>=0&&j<arr.length&&!same(arr[j]));if(j<0||j>=arr.length)return false;arr.splice(i,1);arr.splice(j,0,item);return true;}
function secMove(id,dir){var s=sec(id);if(moveIn(S.secs,s,dir,function(x){return x.g===s.g&&!x.del;})){save();tap();rerenderAx();}}
function secDel(id){var s=sec(id),n=evOf(id).length;confirmBox('حذف القسم «'+esc(s.t)+'»'+(n?' وما فيه من توثيقات ('+n+')':'')+'؟ يمكن استعادته من الإعدادات ← المحذوفات.','حذف القسم',function(){s.del=Date.now();save();toast('حُذف القسم، ويمكن استعادته من الإعدادات');if(ROUTE.v==='sec')go('#axes');else live();});}
/* --- المحور --- */
function grpDlg(id){var g=id?grp(id):{t:'',ic:'folder'},cur=g.ic||'folder';
  var d=dlg('dgrp',id?'تعديل المحور':'محور جديد','<label class="fl"><span>اسم المحور</span><input id="gT" value="'+esc(g.t)+'" maxlength="60" placeholder="مثال: الشراكة المجتمعية"></label>'+
    '<div class="fl"><span>الأيقونة</span><div class="icpick">'+D.ICON_PICK.map(function(n){return '<button type="button" data-ic="'+n+'" class="'+(n===cur?'on':'')+'">'+ic(n)+'</button>';}).join('')+'</div></div>',
    '<button class="btn k" id="gOk">'+ic('star')+'حفظ</button><button class="btn o" data-close>إلغاء</button>');
  $$('.icpick button',d).forEach(function(b){b.onclick=function(){cur=b.getAttribute('data-ic');$$('.icpick button',d).forEach(function(x){x.classList.toggle('on',x===b);});};});
  $('#gOk',d).onclick=function(){var t=fieldVal(d,'gT');if(!t){toast('اكتبي اسم المحور');return;}if(id){g.t=t;g.ic=cur;}else{g={id:uid('g'),t:t,ic:cur,at:Date.now()};S.groups.push(g);FILT.g=g.id;}
    d.close();save();tap('ok');toast(id?'حُفظ المحور':'أُضيف المحور، أضيفي أقسامه الآن');live();if(!id)setTimeout(function(){secDlg(null,g.id);},350);};}
function grpMove(id,dir){var g=grp(id);if(moveIn(S.groups,g,dir,function(x){return !x.del;})){save();tap();live();}}
function grpDel(id){var g=grp(id),n=secs(id).length;confirmBox('حذف المحور «'+esc(g.t)+'»'+(n?' وأقسامه ('+n+')':'')+'؟ يمكن استعادته من الإعدادات ← المحذوفات.','حذف المحور',function(){g.del=Date.now();if(FILT.g===id)FILT.g='all';save();toast('حُذف المحور، ويمكن استعادته من الإعدادات');live();});}

/* --- التوثيق --- */
function docDlg(id,sid){var e=id?ev(id):null,k=e?kindOf(e):'img',pend=[],keep=e?clone(e.files||[]):[],sId=e?e.sec:(sid||(ROUTE.v==='sec'?ROUTE.id:''));
  var opts=groups().map(function(g){var ss=secs(g.id).filter(function(s){return (s.kind||'docs')==='docs';});return ss.length?'<optgroup label="'+esc(g.t)+'">'+ss.map(function(s){return '<option value="'+s.id+'"'+(s.id===sId?' selected':'')+'>'+esc(s.t)+'</option>';}).join('')+'</optgroup>':'';}).join('');
  var d=dlg('ddoc',id?'تعديل التوثيق':'توثيق جديد',
    '<div class="kinds">'+['img','file','link','video','note'].map(function(x){return '<button type="button" data-k="'+x+'" class="'+(x===k?'on':'')+'">'+ic(KI[x])+KN[x]+'</button>';}).join('')+'</div>'+
    '<label class="fl"><span>القسم</span><select id="dS">'+(sId?'':'<option value="">اختاري القسم…</option>')+opts+'</select></label>'+
    '<label class="fl"><span>العنوان</span><input id="dT" maxlength="120" value="'+esc(e?e.t:'')+'" placeholder="مثال: ورشة استراتيجيات التدريس"></label>'+
    '<div id="kFiles"><label class="drop" id="drop">'+ic('dl')+'<b id="dropT"></b><small>من الجهاز أو الكاميرا، ويمكن اختيار أكثر من ملف</small><input type="file" id="dF" multiple></label><div class="prev" id="prev"></div></div>'+
    '<label class="fl" id="kUrl"><span>الرابط</span><input id="dU" type="url" dir="ltr" value="'+esc(e&&e.url||'')+'" placeholder="https://"></label>'+
    '<label class="fl"><span id="dDl">وصف قصير (اختياري)</span><textarea id="dD" maxlength="2000">'+esc(e?e.d||'':'')+'</textarea></label>'+
    '<label class="fl"><span>التاريخ</span><input id="dA" type="date" value="'+esc(e&&e.date||today())+'"></label>',
    '<button class="btn k" id="dOk">'+ic('star')+(id?'حفظ':'إضافة التوثيق')+'</button><button class="btn o" data-close>إلغاء</button>');
  function sync(){$$('.kinds button',d).forEach(function(b){b.classList.toggle('on',b.getAttribute('data-k')===k);});
    $('#kFiles',d).hidden=!(k==='img'||k==='file'||k==='video');$('#kUrl',d).hidden=!(k==='link'||k==='video');
    $('#dF',d).accept=k==='img'?'image/*':k==='video'?'video/*':'';$('#dropT',d).textContent=k==='img'?'اختاري الصور':k==='video'?'أو ارفعي ملف الفيديو (حتى 50 م.ب)':'اختاري الملفات (PDF، Word، PowerPoint، Excel…)';
    $('#dDl',d).textContent=k==='note'?'نص الملاحظة':'وصف قصير (اختياري)';$('#kUrl span',d).textContent=k==='video'?'رابط الفيديو (يوتيوب أو Drive)':'الرابط';prev();}
  function prev(){var p=$('#prev',d);p.innerHTML=keep.map(function(f,i){return '<div class="pi">'+(/image/.test(f.type||'')||f.pg?'<img '+(f.pg?'src="'+esc(f.pg[0])+'"':f.id?'data-fid="'+esc(f.id)+'"':'')+' alt="">':esc(f.name))+'<button type="button" data-rk="'+i+'">'+ic('x')+'</button></div>';}).join('')+
      pend.map(function(f,i){return '<div class="pi">'+(f.u?'<img src="'+f.u+'" alt="">':esc(f.file.name))+'<button type="button" data-rp="'+i+'">'+ic('x')+'</button></div>';}).join('');hydrate(p);
    $$('[data-rk]',p).forEach(function(b){b.onclick=function(){keep.splice(+b.getAttribute('data-rk'),1);prev();};});$$('[data-rp]',p).forEach(function(b){b.onclick=function(){pend.splice(+b.getAttribute('data-rp'),1);prev();};});}
  function addF(list){Array.prototype.forEach.call(list,function(f){if(k==='img'&&!/^image\//.test(f.type))return;pend.push({file:f,u:/^image\//.test(f.type)?URL.createObjectURL(f):''});});
    if(!$('#dT',d).value&&pend[0])$('#dT',d).value=pend[0].file.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ');prev();}
  $$('.kinds button',d).forEach(function(b){b.onclick=function(){k=b.getAttribute('data-k');pend=pend.filter(function(p){return k!=='img'||/^image\//.test(p.file.type);});sync();};});
  $('#dF',d).onchange=function(){addF(this.files);this.value='';};
  var dr=$('#drop',d);['dragover','dragenter'].forEach(function(t){dr.addEventListener(t,function(ev2){ev2.preventDefault();dr.classList.add('ov');});});dr.addEventListener('dragleave',function(){dr.classList.remove('ov');});
  dr.addEventListener('drop',function(ev2){ev2.preventDefault();dr.classList.remove('ov');addF(ev2.dataTransfer.files);});
  sync();
  $('#dOk',d).onclick=function(){var s2=fieldVal(d,'dS'),t=fieldVal(d,'dT'),u=fieldVal(d,'dU'),txt=fieldVal(d,'dD');
    if(!s2){toast('اختاري القسم');return;}if(!t&&k!=='note'){toast('اكتبي عنوان التوثيق');$('#dT',d).focus();return;}
    if((k==='img'||k==='file')&&!pend.length&&!keep.length){toast(k==='img'?'اختاري صورة واحدة على الأقل':'اختاري ملفًا واحدًا على الأقل');return;}
    if(k==='link'&&!/^https?:\/\//i.test(u)){toast('اكتبي الرابط كاملًا يبدأ بـ https://');return;}
    if(k==='video'&&!pend.length&&!keep.length&&!/^https?:\/\//i.test(u)){toast('ضعي رابط الفيديو أو ارفعي ملفه');return;}
    if(k==='note'&&!txt){toast('اكتبي نص الملاحظة');return;}
    var big=pend.filter(function(p){return p.file.size>50*1048576;});if(big.length){toast('«'+big[0].file.name+'» أكبر من 50 م.ب؛ ضعيه رابطًا');return;}
    busy(true,pend.length?'جارٍ تجهيز الملفات… (0/'+pend.length+')':'جارٍ الحفظ…');var out=keep.slice(),th=e&&k===kindOf(e)?e.th:'',i=0;
    (function nx(){if(i>=pend.length)return fin();var p=pend[i++];$('#busy span').textContent='جارٍ تجهيز الملفات… ('+i+'/'+pend.length+')';
      var pr=/^image\//.test(p.file.type)&&!/gif|svg/.test(p.file.type)?addImage(p.file).then(function(r){if(!th)th=r.th;out.push(r.f);}):addFile(p.file).then(function(f){out.push(f);});
      pr.catch(function(){toast('تعذّر قراءة «'+p.file.name+'»');}).then(nx);})();
    function fin(){busy(false);pend.forEach(function(p){if(p.u)URL.revokeObjectURL(p.u);});
      if(k==='img'&&!th&&out[0]&&out[0].pg)th='';
      var rec=e||{id:uid('e'),at:Date.now()};rec.sec=s2;rec.k=k;rec.t=t||(txt.slice(0,40)+(txt.length>40?'…':''));rec.d=txt;rec.date=fieldVal(d,'dA');rec.files=(k==='img'||k==='file'||k==='video')?out:[];rec.url=(k==='link'||k==='video')?u:'';
      if(k==='img'){rec.th=th||'';}else if(k!=='file')delete rec.th;else if(!rec.cover&&th)rec.th=th;
      if(!(k==='img'||k==='file'))delete rec.cover;else if(rec.cover&&!out.some(function(f){return f.pg;}))delete rec.cover;
      if(!e)S.ev.push(rec);d.close();save();tap('ok');toast(e?'حُفظ التوثيق':'أُضيف التوثيق ✓');if(ROUTE.v==='sec'&&ROUTE.id!==s2)go('#s/'+s2);else live();}};}
function docDel(id){var e=ev(id);confirmBox('حذف «'+esc(e.t||'هذا العنصر')+'»؟ يمكن استعادته من الإعدادات ← المحذوفات.','حذف',function(){e.del=Date.now();save();toast('حُذف، ويمكن استعادته من الإعدادات');live();});}

/* --- متابعة --- */
function tnames(){return (S.ev||[]).filter(function(e){return !e.del&&e.k==='tch';}).map(function(e){return e.t;}).sort();}
function folDlg(id,sid){var e=id?ev(id):{t:'',date:today(),dom:FDOM[0],tool:FTOOL[0],st:0,n:'',r:''},tn=tnames();
  var d=dlg('dfol',id?'تعديل المتابعة':'متابعة جديدة',
    '<label class="fl"><span>اسم المعلمة</span><input id="fT" list="tnl" value="'+esc(e.t)+'"><datalist id="tnl">'+tn.map(function(n){return '<option value="'+esc(n)+'">';}).join('')+'</datalist></label>'+
    '<div class="row2"><label class="fl"><span>تاريخ المتابعة</span><input id="fA" type="date" value="'+esc(e.date)+'"></label><label class="fl"><span>حالة تنفيذ التوصية</span><select id="fS">'+FST.map(function(x,i){return '<option value="'+i+'"'+(i===(e.st||0)?' selected':'')+'>'+x+'</option>';}).join('')+'</select></label></div>'+
    '<div class="row2"><label class="fl"><span>مجال المتابعة</span><select id="fD">'+FDOM.map(function(x){return '<option'+(x===e.dom?' selected':'')+'>'+x+'</option>';}).join('')+'</select></label><label class="fl"><span>أداة المتابعة</span><select id="fO">'+FTOOL.map(function(x){return '<option'+(x===e.tool?' selected':'')+'>'+x+'</option>';}).join('')+'</select></label></div>'+
    '<label class="fl"><span>الملاحظات</span><textarea id="fN">'+esc(e.n||'')+'</textarea></label><label class="fl"><span>التوصيات والإجراءات المتفق عليها</span><textarea id="fR">'+esc(e.r||'')+'</textarea></label>',
    '<button class="btn k" id="fOk">'+ic('star')+'حفظ المتابعة</button><button class="btn o" data-close>إلغاء</button>');
  $('#fOk',d).onclick=function(){var t=fieldVal(d,'fT');if(!t){toast('اكتبي اسم المعلمة');return;}if(!id){e.id=uid('e');e.at=Date.now();e.sec=sid;e.k='fol';S.ev.push(e);}
    e.t=t;e.date=fieldVal(d,'fA');e.st=+fieldVal(d,'fS');e.dom=fieldVal(d,'fD');e.tool=fieldVal(d,'fO');e.n=fieldVal(d,'fN');e.r=fieldVal(d,'fR');d.close();save();tap('ok');toast('حُفظت المتابعة');live();};}
function tchDlg(id,sid){var e=id?ev(id):{t:'',sub:'',role:'معلمة',cls:'',qual:'',yrs:'',load:'',n:''};
  var d=dlg('dtch',id?'تعديل بيانات المعلمة':'إضافة معلمة',
    '<label class="fl"><span>الاسم</span><input id="tT" value="'+esc(e.t)+'"></label>'+
    '<div class="row2"><label class="fl"><span>المادة</span><input id="tS" value="'+esc(e.sub)+'" placeholder="الرياضيات"></label><label class="fl"><span>المسمى</span><input id="tR" value="'+esc(e.role)+'"></label></div>'+
    '<div class="row2"><label class="fl"><span>الصفوف والشعب</span><input id="tC" value="'+esc(e.cls)+'" placeholder="الثالث ١، ٢"></label><label class="fl"><span>المؤهل</span><input id="tQ" value="'+esc(e.qual)+'" placeholder="بكالوريوس"></label></div>'+
    '<div class="row2"><label class="fl"><span>سنوات الخبرة</span><input id="tY" inputmode="numeric" value="'+esc(e.yrs)+'"></label><label class="fl"><span>النصاب (حصص)</span><input id="tL" inputmode="numeric" value="'+esc(e.load)+'"></label></div>'+
    '<label class="fl"><span>ملاحظات</span><textarea id="tN">'+esc(e.n||'')+'</textarea></label>',
    '<button class="btn k" id="tOk">'+ic('star')+'حفظ</button><button class="btn o" data-close>إلغاء</button>');
  $('#tOk',d).onclick=function(){var t=fieldVal(d,'tT');if(!t){toast('اكتبي الاسم');return;}if(!id){e.id=uid('e');e.at=Date.now();e.sec=sid;e.k='tch';S.ev.push(e);}
    e.t=t;e.sub=fieldVal(d,'tS');e.role=fieldVal(d,'tR');e.cls=fieldVal(d,'tC');e.qual=fieldVal(d,'tQ');e.yrs=fieldVal(d,'tY');e.load=fieldVal(d,'tL');e.n=fieldVal(d,'tN');d.close();save();tap('ok');toast('حُفظت البيانات');live();};}

/* ---------------- عرض التوثيق ---------------- */
function embedUrl(u){var m=/drive\.google\.com\/file\/d\/([^/?#]+)/.exec(u||'');if(m)return 'https://drive.google.com/file/d/'+m[1]+'/preview';
  m=/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/.exec(u||'');if(m)return 'https://www.youtube.com/embed/'+m[1];return '';}
function openDoc(id){var e=ev(id);if(!e)return;var k=kindOf(e),s=sec(e.sec),c=s?scolor(s):'var(--d1)',r=$('#reader'),b='';tap();
  if(k==='img'){openLB((e.files||[]).map(function(f,i){return{fid:f.id,src:f.pg?f.pg[0]:'',th:i===0?e.th:'',cap:e.t,sub:e.d};}),0);return;}
  if(k==='link'&&!e.d){window.open(e.url,'_blank','noopener');return;}
  b+='<div class="rd-meta">'+(s?'<span class="sn" style="--c:'+c+'">'+esc(s.t)+'</span>':'')+(e.date?'<span>'+esc(fdate(e.date))+'</span>':'')+'</div>';
  if(e.d&&k!=='note')b+='<p class="rd-d">'+esc(e.d)+'</p>';
  if(k==='note')b+='<div class="rd-note">'+esc(e.d)+'</div>';
  if(k==='link'){var dfo=/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([\w-]+)/.exec(e.url||''),dfi=/drive\.google\.com\/file\/d\/([\w-]+)/.exec(e.url||'');
    if(dfo)b+='<div class="dvw"><iframe src="https://drive.google.com/embeddedfolderview?id='+dfo[1]+'#grid" title="'+esc(e.t)+'" loading="lazy"></iframe></div>';
    else if(dfi)b+='<div class="dvw"><iframe src="https://drive.google.com/file/d/'+dfi[1]+'/preview" title="'+esc(e.t)+'" loading="lazy" allow="autoplay"></iframe></div>';
    b+='<a class="btn k" href="'+esc(e.url)+'" target="_blank" rel="noopener">'+ic('open')+(dfo||dfi?'فتح في Google Drive':'فتح الرابط')+'</a><p class="rd-url" dir="ltr">'+esc(e.url)+'</p>';}
  if(k==='video'){var em=embedUrl(e.url);if(em)b+='<div class="rd-vid"><iframe src="'+esc(em)+'" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>';else if(e.url)b+='<a class="btn k" href="'+esc(e.url)+'" target="_blank" rel="noopener">'+ic('play')+'تشغيل الفيديو</a>';}
  (e.files||[]).forEach(function(f){var vid=/^video\//.test(f.type||''),im=/^image\//.test(f.type||'');
    b+='<div class="rd-f"><div class="rd-fh"><span class="sheet-s" style="--c:'+c+'">'+esc(ext(f.name)||'ملف')+'</span><div><b>'+esc(f.name)+'</b><small>'+esc([f.pg?f.pg.length+' صفحات':'',size(f.size)].filter(Boolean).join(' · '))+'</small></div>'+
      (f.src?'<a class="btn o sm" href="'+esc(f.src)+'" target="_blank" rel="noopener" download="'+esc(f.name)+'">'+ic('dl')+'الملف الأصلي</a>':f.id?'<a class="btn o sm" data-fid="'+esc(f.id)+'" target="_blank" rel="noopener" download="'+esc(f.name)+'">'+ic('open')+'فتح</a>':'')+'</div>';
    if(f.pg)b+='<div class="rd-pages">'+f.pg.map(function(p,i){return '<img src="'+esc(p)+'" alt="صفحة '+(i+1)+'" loading="lazy" data-pgi="'+i+'">';}).join('')+'</div>';
    else if(vid&&f.id)b+='<video controls playsinline preload="metadata" data-fid="'+esc(f.id)+'"></video>';
    else if(im&&f.id)b+='<div class="rd-pages"><img data-fid="'+esc(f.id)+'" alt=""></div>';
    b+='</div>';});
  r.innerHTML='<div class="rd-h" style="--c:'+c+'"><button class="rb" data-act="rclose">'+ic('x')+'</button><h3>'+esc(e.t)+'</h3>'+(ED?'<button class="rb" data-act="docedit" data-id="'+e.id+'">'+ic('edit')+'</button><button class="rb" data-act="docdel" data-id="'+e.id+'">'+ic('trash')+'</button>':'')+'</div><div class="rd-b"><div class="wrap">'+b+'</div></div>';
  r.hidden=false;document.documentElement.classList.add('noscroll');hydrate(r);r.querySelector('.rd-b').scrollTop=0;
  $$('[data-pgi]',r).forEach(function(im){im.onclick=function(){var pf=im.closest('.rd-f'),imgs=$$('[data-pgi]',pf);openLB(imgs.map(function(x){return{src:x.getAttribute('src'),cap:e.t};}),+im.getAttribute('data-pgi'));};});
  history.pushState({rd:1},'');}
function closeReader(){var r=$('#reader');if(r.hidden)return;r.hidden=true;r.innerHTML='';document.documentElement.classList.remove('noscroll');}

/* العارض المكبّر */
var LB={list:[],i:0};
function openLB(list,i){LB.list=list;LB.i=i||0;var l=$('#lb');l.classList.add('on');document.documentElement.classList.add('noscroll');showLB();history.pushState({lb:1},'');}
function showLB(){var l=$('#lb'),it=LB.list[LB.i];if(!it)return;var im=$('img',l);im.style.opacity=.3;
  var set=function(u){im.onload=function(){im.style.opacity=1;};im.src=u;};if(it.src)set(it.src);else{if(it.th)set(it.th);if(it.fid)urlOf(it.fid).then(function(u){if(u&&LB.list[LB.i]===it)set(u);});}
  $('.cap',l).innerHTML='<b>'+esc(it.cap||'')+'</b>'+(it.sub?'<small>'+esc(it.sub)+'</small>':'');$('.num',l).textContent=LB.list.length>1?(LB.i+1)+' / '+LB.list.length:'';
  $$('.nv',l).forEach(function(b){b.hidden=LB.list.length<2;});}
function lbStep(d){if(LB.list.length<2)return;LB.i=(LB.i+d+LB.list.length)%LB.list.length;tap();showLB();}
function closeLB(){var l=$('#lb');if(!l.classList.contains('on'))return;l.classList.remove('on');if($('#reader').hidden)document.documentElement.classList.remove('noscroll');}
var PEND=null;
addEventListener('popstate',function(){if($('#lb').classList.contains('on')){closeLB();}else if(!$('#reader').hidden){closeReader();}if(PEND){var f=PEND;PEND=null;setTimeout(f,30);}});
function back(){history.back();}
/* إغلاق العارض (إن كان مفتوحًا) ثم تنفيذ خطوة */
function afterClose(f){if(!$('#reader').hidden||$('#lb').classList.contains('on')){PEND=f;back();}else f();}

/* ---------------- دخول المعلمة ---------------- */
function sha(s){s='asila|'+s;if(window.crypto&&crypto.subtle&&window.TextEncoder)return crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2);}).join('');});
  return Promise.resolve(sha256(unescape(encodeURIComponent(s))));}
/* SHA-256 احتياطي للمتصفحات التي لا تتيح crypto.subtle */
function sha256(m){function r(n,x){return (x>>>n)|(x<<(32-n));}var K2=[],H=[],p=2,i,j,w=[],l=m.length*8;
  for(var c=0;c<64;p++){var pr=true;for(j=2;j*j<=p;j++)if(p%j===0){pr=false;break;}if(pr){if(c<8)H[c]=(Math.pow(p,.5)*4294967296)|0;K2[c++]=(Math.pow(p,1/3)*4294967296)|0;}}
  m+='\x80';while(m.length%64-56)m+='\x00';var W=[];for(i=0;i<m.length;i++)W[i>>2]|=m.charCodeAt(i)<<((3-i)%4)*8;W[W.length]=(l/4294967296)|0;W[W.length]=l;
  for(j=0;j<W.length;j+=16){var a=H.slice(0,8);for(i=0;i<64;i++){var w15=w[i-15],w2=w[i-2],a0=a[0],a4=a[4];
      var t1=a[7]+(r(6,a4)^r(11,a4)^r(25,a4))+((a4&a[5])^(~a4&a[6]))+K2[i]+(w[i]=i<16?W[i+j]|0:(w[i-16]+(r(7,w15)^r(18,w15)^(w15>>>3))+w[i-7]+(r(17,w2)^r(19,w2)^(w2>>>10)))|0);
      var t2=(r(2,a0)^r(13,a0)^r(22,a0))+((a0&a[1])^(a0&a[2])^(a[1]&a[2]));a=[(t1+t2)|0].concat(a);a[4]=(a[4]+t1)|0;a.length=8;}
    for(i=0;i<8;i++)H[i]=(H[i]+a[i])|0;}
  var o='';for(i=0;i<8;i++)for(j=3;j+1;j--){var b2=(H[i]>>(j*8))&255;o+=(b2<16?'0':'')+b2.toString(16);}return o;}
/* المنصة عامة: التحرير بحساب السحابة الخاص، وكلمته مشتقة من رمز التحرير ولا تُحفظ في الملفات */
function fbpw(code){return sha('fb|'+code).then(function(h){return 'Dr-'+h.slice(0,32);});}
function cloudEmail(){return (window.SAFE_SYNC||{}).email||'';}
function loginDlg(){var d=dlg('dlog','دخول التحرير','<p class="note-s" style="margin-bottom:12px">أدخل رمز التحرير لتضيف وتعدّل وتطّلع على البيانات الشخصية والاستشارات. يبقى الدخول على هذا الجهاز حتى تخرج.</p><label class="fl"><span>رمز التحرير</span><input id="pP" type="password" dir="ltr" autocomplete="current-password"></label>',
  '<button class="btn k" id="pOk">'+ic('unlock')+'دخول</button><button class="btn o" data-close>إلغاء</button>');var inp=$('#pP',d),btn=$('#pOk',d);setTimeout(function(){inp.focus();},80);
  function ok(){var v=inp.value.trim();if(!v||btn.disabled)return;if(!navigator.onLine){toast('الدخول يحتاج الإنترنت');return;}if(!Z||!Z.verify){toast('تعذّر الدخول الآن');return;}
    btn.disabled=true;btn.innerHTML=ic('clock')+'جارٍ الدخول…';
    fbpw(v).then(function(pw){return Z.verify(cloudEmail(),pw);}).then(function(){lsset('ed','1');tap('ok');toast('مرحبًا، وضع التحرير مفعّل');setTimeout(function(){location.reload();},500);},
      function(e){var c=(e&&e.code)||'';btn.disabled=false;btn.innerHTML=ic('unlock')+'دخول';inp.value='';
        toast(/too-many/.test(c)?'محاولات كثيرة؛ انتظر قليلًا ثم أعد المحاولة':/network|unavailable/.test(c)?'تعذّر الاتصال؛ تأكد من الإنترنت':'الرمز غير صحيح');});}
  btn.onclick=ok;inp.onkeydown=function(ev2){if(ev2.key==='Enter')ok();};}
function logout(){persist();lsset('ed','0');toast('خرجت من وضع التحرير');var p=Z&&Z.signOut?Z.signOut():Promise.resolve();
  Promise.resolve(p).catch(function(){}).then(function(){setTimeout(function(){location.reload();},400);});}

/* ---------------- الإعدادات ---------------- */
function cfgDlg(){var c=S.cfg,logo=c.logo,newLogo=null;
  var trashG=(S.groups||[]).filter(function(g){return g.del;}),trashS=(S.secs||[]).filter(function(s){return s.del;}),trashE=(S.ev||[]).filter(function(e){return e.del;});
  function row(kind,o,lbl){return '<div class="tr"><div><b>'+esc(o.t||'بلا عنوان')+'</b><small>'+lbl+'</small></div><button class="btn o sm" data-rs="'+kind+':'+o.id+'">'+ic('restore')+'استعادة</button><button class="rb" data-pd="'+kind+':'+o.id+'" title="حذف نهائي">'+ic('trash')+'</button></div>';}
  var fl=function(id,l,v,ph,ta){return '<label class="fl"><span>'+l+'</span>'+(ta?'<textarea id="'+id+'">'+esc(v||'')+'</textarea>':'<input id="'+id+'" value="'+esc(v||'')+'" placeholder="'+esc(ph||'')+'">')+'</label>';};
  var d=dlg('dcfg','الإعدادات',
    '<div class="gh">'+ic('star')+'هوية المنصة</div><div class="logo-ed"><span class="lp" id="lp">'+logoTag()+'</span><div style="display:flex;gap:6px;flex-wrap:wrap"><label class="btn o sm">'+ic('img')+'تغيير الشعار<input type="file" accept="image/*" id="cL" hidden></label>'+(logo?'<button class="btn o sm" id="cLx">إزالة</button>':'')+'</div></div>'+
    fl('cN','اسم المنصة',c.name)+fl('cU','العنوان الفرعي',c.sub)+fl('cG','العبارة',c.tag)+
    '<div class="row2">'+fl('cTe','اسم المعلمة الأولى',c.teacher)+fl('cR','المسمى',c.role,'المعلمة الأولى')+'</div>'+
    '<div class="row2">'+fl('cS','المدرسة',c.school)+fl('cP','المحافظة',c.place)+'</div>'+
    fl('cV','الرؤية',c.vision,'',1)+fl('cM','الرسالة',c.mission,'',1)+
    '<div class="gh">'+ic('lock')+'رمز التحرير</div><div class="row2"><label class="fl"><span>الرمز الحالي</span><input id="cO" type="password" dir="ltr" autocomplete="off"></label><label class="fl"><span>الرمز الجديد</span><input id="cW" type="password" dir="ltr" autocomplete="new-password"></label></div><button class="btn o sm" id="cPw">تغيير الرمز</button>'+
    '<div class="gh">'+ic('cloud')+'المزامنة</div><div class="syncbox" data-sync data-st="'+(Z?Z.state():'off')+'"><span class="sdot"></span><span id="sMsg">'+esc(Z?Z.msg():'')+'</span></div><p class="note-s" style="margin-top:6px">كل ما تضيفينه يُحفظ على هذا الجهاز ويُرفع تلقائيًا، فيظهر على أي جهاز تُفتح منه المنصة.</p>'+
    '<div class="gh">'+ic('restore')+'المحذوفات</div>'+((trashG.length+trashS.length+trashE.length)?trashG.map(function(o){return row('g',o,'محور');}).join('')+trashS.map(function(o){return row('s',o,'قسم');}).join('')+trashE.map(function(o){return row('e',o,({row:'بند جدول',act:'نشاط',subj:'مادة',prof:'بيانات'})[o.k]||'توثيق');}).join(''):'<p class="note-s">لا يوجد شيء محذوف.</p>')+
    '<div class="gh">'+ic('dl')+'نسخة احتياطية</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn o sm" id="cEx">'+ic('dl')+'تنزيل نسخة (بلا الملفات)</button><label class="btn o sm">'+ic('restore')+'استرجاع نسخة<input type="file" accept=".json,application/json" id="cIm" hidden></label></div>',
    '<button class="btn k" id="cOk">'+ic('star')+'حفظ</button><button class="btn o" id="cOut">'+ic('lock')+'خروج من التحرير</button>');
  hydrate(d);
  $('#cL',d).onchange=function(){var f=this.files[0];if(!f)return;loadImg(f).then(function(o){var cv=canvasOf(o.im,600);URL.revokeObjectURL(o.u);return toBlob(cv,.9);}).then(function(b){var fid=uid('f');return fPut(fid,{blob:b,name:'logo',type:b.type}).then(function(){newLogo=fid;$('#lp',d).innerHTML='<img data-fid="'+fid+'" alt="">';hydrate($('#lp',d));});}).catch(function(){toast('تعذّر قراءة الصورة');});};
  if($('#cLx',d))$('#cLx',d).onclick=function(){newLogo='';$('#lp',d).innerHTML='<img class="df" src="icons/icon-192.png" alt="">';};
  $('#cPw',d).onclick=function(){var o=fieldVal(d,'cO'),n=fieldVal(d,'cW');if(n.length<4){toast('الرمز الجديد 4 أحرف على الأقل');return;}
    if(!Z||!Z.changePw){toast('تغيير الرمز يحتاج الإنترنت');return;}
    Promise.all([fbpw(o),fbpw(n)]).then(function(p2){return Z.changePw(p2[0],p2[1]);}).then(function(){toast('تغيّر رمز التحرير، واستعمله من الآن على كل الأجهزة');$('#cO',d).value='';$('#cW',d).value='';},
      function(e){toast(/wrong-password|invalid/.test((e&&e.code)||'')?'الرمز الحالي غير صحيح':'تعذّر تغيير الرمز؛ تأكد من الإنترنت');});};
  $$('[data-rs]',d).forEach(function(b){b.onclick=function(){var p=b.getAttribute('data-rs').split(':'),o=p[0]==='g'?grp(p[1]):p[0]==='s'?sec(p[1]):ev(p[1]);if(o){delete o.del;if(p[0]==='e'){var s=sec(o.sec);if(s&&s.del)delete s.del;if(s&&grp(s.g)&&grp(s.g).del)delete grp(s.g).del;}if(p[0]==='s'&&grp(o.g)&&grp(o.g).del)delete grp(o.g).del;}save();toast('استُعيد');b.closest('.tr').remove();live();};});
  $$('[data-pd]',d).forEach(function(b){b.onclick=function(){var p=b.getAttribute('data-pd').split(':');confirmBox('حذف نهائي لا يمكن التراجع عنه؟','حذف نهائي',function(){
    if(p[0]==='e'){S.ev=S.ev.filter(function(e){return e.id!==p[1];});}else if(p[0]==='s'){S.secs=S.secs.filter(function(s){return s.id!==p[1];});S.ev=S.ev.filter(function(e){return e.sec!==p[1];});}
    else{var ids=S.secs.filter(function(s){return s.g===p[1];}).map(function(s){return s.id;});S.groups=S.groups.filter(function(g){return g.id!==p[1];});S.secs=S.secs.filter(function(s){return s.g!==p[1];});S.ev=S.ev.filter(function(e){return ids.indexOf(e.sec)<0;});}
    save();toast('حُذف نهائيًا');cfgDlg();live();});};});
  $('#cEx',d).onclick=function(){var b=new Blob([JSON.stringify(S)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='asila-'+today()+'.json';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);};
  $('#cIm',d).onchange=function(){var f=this.files[0];if(!f)return;var rd=new FileReader();rd.onload=function(){try{var x=JSON.parse(rd.result);if(!x||!x.cfg||!x.secs)throw 0;
    confirmBox('استرجاع هذه النسخة؟ تُضاف عناصرها إلى ما هو موجود ولا يُحذف شيء.','استرجاع',function(){var have={};['groups','secs','ev'].forEach(function(k){have={};S[k].forEach(function(o){have[o.id]=1;});(x[k]||[]).forEach(function(o){if(!have[o.id])S[k].push(o);});});save();toast('استُرجعت النسخة');d.close();live();});}catch(e){toast('الملف ليس نسخة صحيحة');}};rd.readAsText(f);};
  $('#cOut',d).onclick=function(){d.close();logout();};
  $('#cOk',d).onclick=function(){c.name=fieldVal(d,'cN')||c.name;c.sub=fieldVal(d,'cU');c.tag=fieldVal(d,'cG');c.teacher=fieldVal(d,'cTe');c.role=fieldVal(d,'cR');c.school=fieldVal(d,'cS');c.place=fieldVal(d,'cP');c.vision=fieldVal(d,'cV');c.mission=fieldVal(d,'cM');
    if(newLogo!==null)c.logo=newLogo||'';d.close();save();tap('ok');toast('حُفظت الإعدادات');live();};}

/* ---------------- التثبيت ---------------- */
var deferred=null;addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;});
function install(){if(deferred){deferred.prompt();deferred.userChoice.then(function(){deferred=null;});return;}
  var ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  if(standalone){toast('المنصة مثبّتة على هذا الجهاز ✓');return;}
  dlg('dins','تثبيت المنصة على الجهاز',ios?'<ol class="steps"><li>افتحي المنصة في <b>Safari</b>.</li><li>اضغطي زر <b>المشاركة</b> (مربع وسهم للأعلى) أسفل الشاشة.</li><li>اختاري <b>«إضافة إلى الشاشة الرئيسية»</b> ثم <b>«إضافة»</b>.</li></ol><p class="note-s">تظهر أيقونة المنصة بين تطبيقاتك وتفتح بلا شريط المتصفح.</p>':
    '<ol class="steps"><li>في Chrome اضغطي <b>⋮</b> أعلى الشاشة.</li><li>اختاري <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</li></ol><p class="note-s">تعمل المنصة بعدها كتطبيق، وتفتح حتى بلا إنترنت.</p>','<button class="btn k" data-close>حسنًا</button>');}

/* ---------------- الأحداث ---------------- */
document.addEventListener('click',function(e){var t=e.target.closest('[data-act],[data-sec],[data-open],[data-g],[data-k],[data-go],[data-th],[data-fo],[data-mo],[data-sn],[data-tab],[data-pg],[data-sg]');
  var tp=$('#themes');if(tp.classList.contains('on')&&!e.target.closest('#themes')&&!e.target.closest('[data-act=theme]'))tp.classList.remove('on');
  if(!t)return;var a=t.getAttribute('data-act'),id=t.getAttribute('data-id');
  if(t.hasAttribute('data-th')){lsset('theme',t.getAttribute('data-th'));applyUI();themePanel();tap();return;}
  if(t.hasAttribute('data-fo')){lsset('font',t.getAttribute('data-fo'));applyUI();themePanel();tap();return;}
  if(t.hasAttribute('data-mo')){lsset('motion',t.getAttribute('data-mo'));applyUI();themePanel();tap();return;}
  if(t.hasAttribute('data-sn')){lsset('snd',t.getAttribute('data-sn'));themePanel();tap();return;}
  if(a){e.preventDefault();e.stopPropagation();tap();
    switch(a){case 'home':closeReader();go('');scrollTo(0,0);break;case 'theme':themePanel();tp.classList.toggle('on');break;
      case 'login':ED?cfgDlg():loginDlg();break;case 'cfg':cfgDlg();break;case 'install':install();break;
      case 'adddoc':if(!ED){loginDlg();break;}(function(){var ss=t.getAttribute('data-sec')||(ROUTE.v==='sec'?ROUTE.id:''),sx=sec(ss),k=sx&&sx.kind;if(k==='tbl')rowDlg(null,ss);else if(k==='prep')actDlg(null,ss);else if(k==='prof')profDlg(ss);else docDlg(null,ss);})();break;case 'addsec':if(!ED){loginDlg();break;}secDlg(null,t.getAttribute('data-g'));break;case 'addgrp':grpDlg();break;
      case 'secedit':secDlg(id);break;case 'secdel':secDel(id);break;case 'secup':secMove(id,-1);break;case 'secdown':secMove(id,1);break;
      case 'grpedit':grpDlg(id);break;case 'grpdel':grpDel(id);break;case 'grpup':grpMove(id,-1);break;case 'grpdown':grpMove(id,1);break;
      case 'docedit':(function(){var x=ev(id);if(x&&x.k==='act'){actDlg(id);return;}afterClose(function(){if(!x)return;if(x.k==='fol')folDlg(id);else if(x.k==='tch')tchDlg(id);else if(x.k==='row')rowDlg(id);else if(x.k==='subj')subjDlg(id);else if(x.k==='prof')profDlg(x.sec);else docDlg(id);});})();break;
      case 'openact':openAct(id);break;case 'opensubj':openSubj(id);break;case 'pkm':case 'pks':case 'pkv':case 'pkc':case 'pkx':case 'pkreset':case 'pkopen':pkAct(a,id);break;case 'clip':if(CLIP[id]!=null)copyText(CLIP[id]);break;case 'cyc':cycRow(id,t.getAttribute('data-k'));break;
      case 'addrow':rowDlg(null,t.getAttribute('data-sec'),t.getAttribute('data-tab'));break;case 'addact':actDlg(null,t.getAttribute('data-sec'));break;case 'addsubj':subjDlg(null,t.getAttribute('data-sec'));break;case 'profedit':profDlg(t.getAttribute('data-sec'));break;
      case 'addexe':exeDlg(id);break;case 'exeedit':exeDlg(id,t.getAttribute('data-x'));break;case 'exedel':exeDel(id,t.getAttribute('data-x'));break;case 'pfck':pfToggle(id,t.getAttribute('data-f'),t.getAttribute('data-v'));break;
      case 'slides':slides(id,+(t.getAttribute('data-i')||0));break;case 'printr':document.documentElement.classList.add('prtr');setTimeout(function(){window.print();},60);break;
      case 'docdel':afterClose(function(){docDel(id);});break;case 'foledit':folDlg(id);break;case 'tchedit':tchDlg(id);break;
      case 'addfol':folDlg(null,t.getAttribute('data-sec'));break;case 'addtch':tchDlg(null,t.getAttribute('data-sec'));break;
      case 'print':window.print();break;case 'rclose':back();break;case 'lbx':back();break;case 'lbn':lbStep(-1);break;case 'lbp':lbStep(1);break;
      case 'edit':ED?cfgDlg():loginDlg();break;case 'top':scrollTo({top:0,behavior:'smooth'});break;case 'axes':if(ROUTE.v!=='home')go('#axes');else{var ax=$('#axes');if(ax)scrollTo({top:ax.getBoundingClientRect().top+scrollY-70,behavior:'smooth'});}break;}
    return;}
  if(t.hasAttribute('data-tsec')){TAB[t.getAttribute('data-tsec')]=t.getAttribute('data-tab');tap();live();return;}
  if(t.hasAttribute('data-psec')){PG[t.getAttribute('data-psec')]=t.getAttribute('data-pg');tap();live();return;}
  if(t.hasAttribute('data-ssec')){SG[t.getAttribute('data-ssec')]=t.getAttribute('data-sg');tap();live();return;}
  if(t.hasAttribute('data-g')){FILT.g=t.getAttribute('data-g');$$('#gchips .chip').forEach(function(c){c.classList.toggle('on',c===t);});tap();rerenderAx();return;}
  if(t.hasAttribute('data-k')&&t.classList.contains('chip')){FILT.k=t.getAttribute('data-k');tap();live();return;}
  if(t.hasAttribute('data-go')){e.preventDefault();var g=t.getAttribute('data-go');if(ROUTE.v!=='home'){go('#'+g);return;}var el=$('#'+g);if(el)scrollTo({top:el.getBoundingClientRect().top+scrollY-70,behavior:'smooth'});return;}
  if(t.hasAttribute('data-open')){openDoc(t.getAttribute('data-open'));return;}
  if(t.hasAttribute('data-sec')&&!t.closest('.df')){tap();go('#s/'+t.getAttribute('data-sec'));return;}
});
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.matches&&e.target.matches('.sc[data-sec],.dc[data-open],.dc[data-act]'))e.target.click();
  if($('#lb').classList.contains('on')){if(e.key==='ArrowLeft')lbStep(1);else if(e.key==='ArrowRight')lbStep(-1);else if(e.key==='Escape')back();}
  else if(!$('#reader').hidden&&e.key==='Escape'&&!document.querySelector('dialog[open]'))back();});
document.addEventListener('input',function(e){if(e.target.id==='q'){FILT.q=e.target.value;rerenderAx();}
  else if(e.target.id==='fq'||e.target.id==='tq'||e.target.id==='rq'){if(e.target.id==='fq')FQ=e.target.value;else if(e.target.id==='rq')RQ=e.target.value;else TQ=e.target.value;var p=e.target.selectionStart;live();var n=$('#'+e.target.id);if(n){n.focus();try{n.setSelectionRange(p,p);}catch(x){}}}});
/* السحب في العارض */
(function(){var x0=null,y0=0;var l=$('#lb');l.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY;},{passive:true});
  l.addEventListener('touchend',function(e){if(x0==null)return;var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))lbStep(dx>0?-1:1);else if(dy>90)back();},{passive:true});})();
/* شريط التقدم والرأس */
var ticking=false;addEventListener('scroll',function(){if(ticking)return;ticking=true;requestAnimationFrame(function(){ticking=false;var h=document.documentElement,p=h.scrollHeight-innerHeight;$('.prog').style.transform='scaleX('+(p>0?scrollY/p:0)+')';$('header.top').classList.toggle('solid',scrollY>40);});},{passive:true});

/* ---------------- اختر موادك… واكتشف تخصصاتك ---------------- */
var PROGS=window.ASILA_PROGS||[];
var PSUB={adv:'الرياضيات المتقدمة',bas:'الرياضيات الأساسية',bio:'الأحياء',chem:'الكيمياء',phy:'الفيزياء',env:'العلوم البيئية',his:'الحضارة الإسلامية',geo:'الجغرافيا الاقتصادية',it:'تقنية المعلومات',art:'الفنون التشكيلية',spo:'الرياضة المدرسية',mus:'المهارات الموسيقية',eng2:'مهارات اللغة الإنجليزية',fr:'اللغة الفرنسية',de:'اللغة الألمانية',zh:'اللغة الصينية'};
var PGRP=[['العلوم','flask',['bio','chem','phy','env']],['الإنسانيات والتقنية','globe',['his','geo','it']],['الفنون والمهارات','palette',['art','spo','mus']],['اللغات','lang',['eng2','fr','de','zh']]];
var PSCI=['bio','chem','phy','env'];
var PCAT=[['med','الطب والعلوم الصحية','flask'],['eng','الهندسة','layers'],['cs','الحاسوب والتقنية','device'],['sci','العلوم الطبيعية','leaf'],['edu','التربية والتعليم','book'],['biz','الأعمال والإدارة','chart'],['law','القانون والشريعة','book'],['hum','الآداب واللغات والإعلام','chat'],['art','الفنون والتصميم','palette'],['voc','التدريب المهني والعسكري','flag'],['oth','برامج أخرى','compass']];
var PTYP={all:'كل الجهات',gov:'الجامعات والكليات الحكومية',int:'البعثات والمنح الداخلية',ext:'البعثات الخارجية'};
var PK=(function(){var o={};try{o=JSON.parse(lsget('pick','{}'))||{};}catch(e){}return {m:o.m==='bas'?'bas':'adv',s:Array.isArray(o.s)?o.s.filter(function(x){return PSUB[x]&&x!=='adv'&&x!=='bas';}).slice(0,3):[],v:o.v==='near'?'near':'ok',f:PTYP[o.f]?o.f:'all',c:o.c||'all',q:'',x:{}};})();
function pkSave(){lsset('pick',JSON.stringify({m:PK.m,s:PK.s,v:PK.v,f:PK.f,c:PK.c}));}
function pkSel(){return [PK.m].concat(PK.s);}
/* تقييم برنامج: كم مادة تنقص الطالب ليستوفي شروطه */
function pkEval(p,sel){var need=0,miss=[];(p.g||[]).forEach(function(g){var got=g.of.filter(function(it){return it.some(function(x){return sel.indexOf(x)>=0;});}).length;
    if(got<g.k){need+=g.k-got;miss.push(g);}});return {need:need,miss:miss};}
function pkItem(it){return it.map(function(x){return PSUB[x]||x;}).join(' أو ');}
function pkGrp(g){if(g.of.length===1&&g.k===1)return pkItem(g.of[0]);var n=g.k===2?'مادتان':g.k===3?'ثلاث مواد':'مادة';return n+' من: '+g.of.map(pkItem).join('، ');}
function pkReqChips(p,sel){if(!(p.g||[]).length)return '<span class="pkr any">'+ic('check')+'لا يشترط مواد اختيارية</span>';
  return p.g.map(function(g){var got=g.of.filter(function(it){return it.some(function(x){return sel.indexOf(x)>=0;});}).length,ok=got>=g.k;
    return '<span class="pkr'+(ok?' ok':' no')+'">'+ic(ok?'check':'x')+esc(pkGrp(g))+'</span>';}).join('');}
function pkList(){var sel=pkSel(),q=(PK.q||'').trim(),ok=[],near=[];
  PROGS.forEach(function(p,i){if(PK.f!=='all'&&p.t!==PK.f)return;if(q&&(p.n+' '+p.i+' '+p.a+' '+p.c.join(' ')).indexOf(q)<0)return;var r=pkEval(p,sel);if(r.need===0)ok.push(i);else if(r.need===1)near.push(i);});
  return {ok:ok,near:near};}
function pickHTML(s){var c=scolor(s),n=PK.s.length,sci=PK.s.some(function(x){return PSCI.indexOf(x)>=0;});
  var h='<div class="pk" style="--c:'+c+'"><div class="pk-in rv">'+
    '<div class="pk-st"><span class="pk-n">١</span><div><h3>رياضياتك</h3><p>مادة إلزامية تختار مستواها.</p></div></div>'+
    '<div class="pk-ch">'+['adv','bas'].map(function(x){return '<button class="pkb'+(PK.m===x?' on':'')+'" data-act="pkm" data-id="'+x+'">'+ic(x==='adv'?'sigma':'pi')+esc(PSUB[x])+'</button>';}).join('')+'</div>'+
    '<div class="pk-st"><span class="pk-n">٢</span><div><h3>موادك الاختيارية</h3><p>اختر ثلاث مواد، إحداها على الأقل من العلوم.</p></div><b class="pk-cnt'+(n===3?' full':'')+'">'+num(n)+' / 3</b></div>'+
    PGRP.map(function(gr){return '<div class="pk-g"><small>'+ic(gr[1])+esc(gr[0])+'</small><div class="pk-ch">'+gr[2].map(function(x){var on=PK.s.indexOf(x)>=0;return '<button class="pkb'+(on?' on':'')+(!on&&n>=3?' off':'')+'" data-act="pks" data-id="'+x+'">'+(on?ic('check'):'')+esc(PSUB[x])+'</button>';}).join('')+'</div></div>';}).join('')+
    (n===3&&!sci?'<div class="warnb">'+ic('flag')+'<p>يشترط أن تكون إحدى موادك الثلاث مادة علوم (الأحياء أو الكيمياء أو الفيزياء أو العلوم البيئية).</p></div>':'')+
    (n?'<button class="pk-reset" data-act="pkreset">'+ic('x')+'بدء اختيار جديد</button>':'')+
    '</div><div id="pkR">'+pickRes()+'</div>'+
    '<p class="note-s pk-src">'+ic('book')+'المصدر: «دليل الطالب للالتحاق بمؤسسات التعليم العالي ٢٠٢٧/٢٠٢٦» من مركز القبول الموحد. الأداة تقارن المواد فقط؛ النسب المطلوبة والمعدل التنافسي وشروط المقابلات تجدها في تفاصيل كل برنامج وفي الدليل نفسه.</p></div>';
  return h;}
function pickRes(){var L=pkList(),sel=pkSel(),v=PK.v,ids=v==='near'?L.near:L.ok,cnt={};
  ids.forEach(function(i){var k=PROGS[i].k;cnt[k]=(cnt[k]||0)+1;});var cat=cnt[PK.c]?PK.c:'all';
  var h='<div class="pk-sum rv"><div class="pk-big"><b>'+num(L.ok.length)+'</b><span>برنامجًا تفتحه اختياراتك'+(PK.s.length<3?'<small>حتى الآن، أكمل اختيار موادك</small>':'')+'</span></div>'+
    '<div class="pk-big alt"><b>'+num(L.near.length)+'</b><span>برنامجًا تنقصه مادة واحدة</span></div></div>'+
    '<div class="pk-bar"><div class="tabs">'+[['ok','متاحة لك',L.ok.length],['near','تنقصها مادة',L.near.length]].map(function(x){return '<button class="tab'+(v===x[0]?' on':'')+'" data-act="pkv" data-id="'+x[0]+'">'+x[1]+' <span>'+num(x[2])+'</span></button>';}).join('')+'</div>'+
    '<div class="pk-tools"><select id="pkF" aria-label="الجهة">'+Object.keys(PTYP).map(function(k){return '<option value="'+k+'"'+(PK.f===k?' selected':'')+'>'+PTYP[k]+'</option>';}).join('')+'</select>'+
    '<label class="pk-q">'+ic('search')+'<input id="pkQ" type="search" placeholder="ابحث عن تخصص أو جامعة" value="'+esc(PK.q)+'"></label></div></div>'+
    '<div class="chips pk-cats"><button class="chip'+(cat==='all'?' on':'')+'" data-act="pkc" data-id="all">كل المجالات <span>'+num(ids.length)+'</span></button>'+PCAT.filter(function(x){return cnt[x[0]];}).map(function(x){return '<button class="chip'+(cat===x[0]?' on':'')+'" data-act="pkc" data-id="'+x[0]+'">'+esc(x[1])+' <span>'+num(cnt[x[0]])+'</span></button>';}).join('')+'</div>';
  if(!ids.length)return h+'<div class="empty"><h3>'+(PK.q?'لا نتائج لهذا البحث':v==='near'?'لا توجد برامج تنقصها مادة واحدة':'لا توجد برامج مطابقة بعد')+'</h3><p>'+(PK.q?'جرّب كلمة أخرى.':'غيّر موادك أو الجهة لترى برامج أخرى.')+'</p></div>';
  PCAT.forEach(function(x){if(cat!=='all'&&cat!==x[0])return;var arr=ids.filter(function(i){return PROGS[i].k===x[0];});if(!arr.length)return;
    var lim=PK.x[x[0]]||cat!=='all'?arr.length:6;
    h+='<div class="pk-cat rv"><h3>'+ic(x[2])+esc(x[1])+'<span>'+num(arr.length)+'</span></h3><div class="pk-list">'+arr.slice(0,lim).map(function(i){return pkCard(i,sel);}).join('')+'</div>'+
      (arr.length>lim?'<button class="btn o sm pk-more" data-act="pkx" data-id="'+x[0]+'">عرض الكل ('+num(arr.length)+')</button>':'')+'</div>';});
  return h;}
function pkCard(i,sel){var p=PROGS[i],r=pkEval(p,sel);
  return '<button class="pkc" data-act="pkopen" data-id="'+i+'"><span class="pkc-t">'+esc(p.n)+'</span><span class="pkc-i">'+esc(p.a||p.i)+'</span>'+
    (r.need?'<span class="pkc-m">'+ic('flag')+'ينقصك: '+esc(r.miss.map(pkGrp).join('، '))+'</span>':'<span class="pkc-r">'+pkReqChips(p,sel)+'</span>')+
    '<span class="pkc-c" dir="ltr">'+esc(p.c.join(' · '))+'</span></button>';}
function pkOpen(i){var p=PROGS[+i];if(!p)return;var sel=pkSel(),r=pkEval(p,sel),s=sec('pick'),c=s?scolor(s):'var(--d1)';tap();CLIP={};
  var b='<div class="ptop" style="--c:'+c+'"><div><span class="ey">'+esc(PTYP[p.t]||'')+'</span><h2>'+esc(p.n)+'</h2><small class="en">'+esc(p.a||p.i)+'</small></div><div class="pacts">'+clipBtn([p.n,(p.a||p.i),'الرمز: '+p.c.join('، '),p.q].join('\n'),'نسخ الشروط')+'</div></div>';
  b+='<div class="'+(r.need?'warnb':'pk-okb')+'">'+ic(r.need?'flag':'check')+'<p>'+(r.need?'ينقصك لهذا البرنامج: '+esc(r.miss.map(pkGrp).join('، '))+'.':'اختياراتك تستوفي مواد هذا البرنامج. راجع النسب المطلوبة أدناه.')+'</p></div>';
  b+=pblock('المواد المطلوبة','compass','<div class="pkc-r">'+pkReqChips(p,sel)+'</div>');
  b+=pblock('الحد الأدنى للتقدم كما في الدليل','book','<ul class="po">'+p.q.split('•').map(function(x){return x.trim();}).filter(Boolean).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>');
  b+=pblock('رمز البرنامج','table','<p dir="ltr" style="text-align:right">'+esc(p.c.join(' · '))+'</p><p class="note-s">'+esc(p.i)+' · صفحة '+num(p.p)+' في دليل القبول الموحد.</p>');
  showReader('<div class="rd-h" style="--c:'+c+'"><button class="rb" data-act="rclose">'+ic('x')+'</button><h3>'+esc(p.n)+'</h3></div><div class="rd-b"><div class="wrap pform">'+b+'</div></div>');}
function pkRe(all){if(all){live();return;}var r=$("#pkR");if(r){r.innerHTML=pickRes();hydrate(r);reveal(r);}}
document.addEventListener('input',function(e){if(e.target&&e.target.id==='pkQ'){PK.q=e.target.value;clearTimeout(pkRe.t);pkRe.t=setTimeout(function(){var y=scrollY;var r=$('#pkR');if(!r)return;var st=e.target.selectionStart;r.innerHTML=pickRes();hydrate(r);reveal(r);var q=$('#pkQ');if(q){q.focus();try{q.setSelectionRange(st,st);}catch(x){}}scrollTo(0,y);},220);}});
document.addEventListener('change',function(e){if(e.target&&e.target.id==='pkF'){PK.f=e.target.value;pkSave();pkRe();}});
function pkAct(a,id){
  if(a==='pkm'){PK.m=id;}
  else if(a==='pks'){var i=PK.s.indexOf(id);if(i>=0)PK.s.splice(i,1);else if(PK.s.length<3)PK.s.push(id);else{toast('اخترت ثلاث مواد؛ ألغِ واحدة أولًا');return;}}
  else if(a==='pkv'){PK.v=id;PK.c='all';}
  else if(a==='pkc'){PK.c=id;}
  else if(a==='pkx'){PK.x[id]=1;pkRe();return;}
  else if(a==='pkreset'){PK.s=[];PK.m='adv';PK.c='all';PK.x={};}
  else if(a==='pkopen'){pkOpen(id);return;}
  pkSave();pkRe(a==='pkm'||a==='pks'||a==='pkreset');}

/* ---------------- البدء ---------------- */
function intro(){var c=S.cfg;if(sessionStorage.getItem(K+':intro')||lsget('motion','full')!=='full')return;try{sessionStorage.setItem(K+':intro','1');}catch(e){}
  var el=document.createElement('div');el.className='intro';el.innerHTML='<span class="h r"></span><span class="h l"></span><div class="in"><div class="mk">'+logoTag()+'</div><h2>'+esc(c.name)+'</h2><p>'+esc(c.sub)+'</p><small>اضغطي للدخول</small></div>';
  document.body.appendChild(el);hydrate(el);var done=false;function go2(){if(done)return;done=true;el.classList.add('go');setTimeout(function(){el.remove();},1100);}el.onclick=go2;setTimeout(go2,2300);}
function boot(){applyUI();ED=lsget('ed','0')==='1';
  if(!ED){/* الزائر: يرى المحتوى المنشور فقط، ولا يُحفظ شيء ولا يُرفع */
    S=fresh();mig();try{applyPub(localStorage.getItem(K+':pub'));}catch(e){}
    route();if(ROUTE.v==='home'&&!location.hash)render();intro();
    if(Z&&Z.pubFetch)Z.fetch=function(fid){return Z.pubFetch(fid).then(function(r){if(r&&r.blob)fPut(fid,r);return r;});};
    pubLoad();visitCount(true);setInterval(function(){if(document.visibilityState==='visible')pubLoad();},180000);
    if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(function(){});return;}
  iget('kv','state').then(function(st){
    if(st&&st.cfg&&st.secs){S=st;}else S=fresh();
    if(!S.ev)S.ev=[];if(!S.groups)S.groups=[];if(!S.secs)S.secs=[];
    Object.keys(D.CFG).forEach(function(k){if(S.cfg[k]===undefined)S.cfg[k]=D.CFG[k];});
    var ch=addSeedEv();if(mig())ch=true;S.v=VER;if(ch||!st)persist();
    route();if(ROUTE.v==='home'&&!location.hash)render();intro();
    if(Z)Z.start({S:function(){return S;},seed:seedK,save:function(){persist();},rerender:function(){if(mig())save();live();pubSoon();},live:function(){if(mig())save();live();pubSoon();},fGet:fGet,fPut:fPut,fileIds:fileIds,
      onAuth:function(e){if(!e&&ED&&navigator.onLine){toast('انتهت جلسة التحرير؛ ادخل برمز التحرير من جديد');setTimeout(logout,1500);}if(e)pubSoon();}});
    visitCount(false);setTimeout(pubSoon,6000);setInterval(pubSoon,120000);
    if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(function(){});});}

/* ---------------- النسخة العامة ----------------
   صاحب رمز التحرير ينشر بعد كل تعديل نسخة عامة بلا الأقسام الخاصة (البيانات الشخصية، الاستشارات، الاستعارة):
   الأقسام والإعدادات كاملة، وما تغيّر من العناصر عن المحتوى الأصلي، وما حُذف منه. والزائر يبني منها المنصة. */
function buildPub(){var sd={};(SEED.ev||[]).forEach(function(e){sd[e.id]=JSON.stringify(e);});var ev=[],have={};
  S.ev.forEach(function(e){if(isPriv(e.sec))return;have[e.id]=1;if(sd[e.id]!==JSON.stringify(e))ev.push(e);});
  var cfg=clone(S.cfg);delete cfg.pin;
  return {v:1,cfg:cfg,groups:S.groups,secs:S.secs.filter(function(x){return !isPriv(x.id);}),ev:ev,gone:Object.keys(sd).filter(function(id){return !have[id];})};}
function applyPub(js){if(!js)return false;var o=JSON.parse(js);if(!o||!o.secs)return false;
  var gone={},ov={};(o.gone||[]).forEach(function(id){gone[id]=1;});(o.ev||[]).forEach(function(e){ov[e.id]=e;});
  var seen={};S.ev=S.ev.filter(function(e){return !gone[e.id];}).map(function(e){seen[e.id]=1;return ov[e.id]||e;});
  (o.ev||[]).forEach(function(e){if(!seen[e.id])S.ev.push(e);});
  S.groups=o.groups||S.groups;S.secs=o.secs;Object.keys(o.cfg||{}).forEach(function(k){S.cfg[k]=o.cfg[k];});return true;}
var pubT=null,pubBusy=false;
function pubSoon(){if(!ED||!Z||!Z.pubPut)return;clearTimeout(pubT);pubT=setTimeout(function(){if(pubBusy||!Z.email||!Z.email())return;var js=JSON.stringify(buildPub()),h=js.length+':'+strHash(js);
    if(lsget('pubh','')===h)return;pubBusy=true;Z.pubPut(js).then(function(){lsset('pubh',h);},function(){}).then(function(){pubBusy=false;});},4000);}
function strHash(t){var h=2166136261;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(36);}
function pubLoad(){if(!Z||!Z.pubGet||!navigator.onLine)return;Z.pubGet().then(function(js){if(!js)return;var old=null;try{old=localStorage.getItem(K+':pub');}catch(e){}if(old===js)return;
  try{localStorage.setItem(K+':pub',js);}catch(e){}S=fresh();mig();applyPub(js);live();}).catch(function(){});}
/* عدد الزيارات: زيارة واحدة لكل جهاز في اليوم */
var VIS=null;
function visitCount(inc){if(!Z||!Z.visit)return;var d=today(),add=inc&&lsget('vday','')!==d;
  Z.visit(add).then(function(n){if(add)lsset('vday',d);if(n==null)return;VIS=n;$$('.visN').forEach(function(b){b.textContent=n;});}).catch(function(){});}

/* ---------------- واجهة للأدوات (المقاييس واللعبة) ---------------- */
window.ASILA_API={esc:esc,ic:ic,toast:toast,tap:tap,PSUB:PSUB,pkEval:pkEval,
  catName:function(k){var r=k;PCAT.forEach(function(c){if(c[0]===k)r=c[1];});return r;},
  copy:function(t){function ok(){tap('ok');toast('نُسخ');}if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(t).then(ok,function(){toast('تعذّر النسخ');});return;}
    var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;top:-1000px;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy');ok();}catch(e){toast('تعذّر النسخ');}a.remove();},
  openPick:function(cat,sel){PK.c=cat||'all';if(sel&&sel.length){PK.m=sel[0]==='adv'?'adv':'bas';PK.s=sel.slice(1).filter(function(x){return PSUB[x]&&x!=='adv'&&x!=='bas';}).slice(0,3);}pkSave();go('#s/pick');},
  dialog:function(id,title,body,onDone,btn){var d=dlg(id,title,body,'<button class="btn k" id="'+id+'Ok">'+(btn||'متابعة')+'</button>'),done=false;
    function fin(){if(done)return;done=true;d.removeEventListener('close',fin);if(onDone)onDone();}$('#'+id+'Ok',d).onclick=function(){d.close();};d.addEventListener('close',fin);},
  choose:function(id,title,body,opts,cb){var d=dlg(id,title,body+'<div class="sx-opts">'+opts.map(function(o){return '<button class="sx-o" data-cv="'+esc(o[0])+'"><span>'+esc(o[1])+'</span></button>';}).join('')+'</div>');
    $$('[data-cv]',d).forEach(function(b){b.onclick=function(){d.close();cb(b.getAttribute('data-cv'));};});}};

/* حقول التحضير النصية: تُحفظ عند الخروج من الحقل */
document.addEventListener('change',function(e){var x=e.target;if(!x.matches||!x.matches('[data-pft]'))return;var o=ev(x.getAttribute('data-id'));if(!o)return;o[x.getAttribute('data-pft')]=x.value.trim();save();toast('حُفظ');});
addEventListener('afterprint',function(){document.documentElement.classList.remove('prtr');});
boot();
})();
