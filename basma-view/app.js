/* «بصمة إبداع» · منصة المعلمة الأولى · المحرك
   أقسام ومحاور تضيفها المعلمة وتحذفها وترتبها، وتوثيقات (صور، ملفات، روابط، فيديو، ملاحظات)
   تظهر بالشكل نفسه للعناصر الجاهزة، بمزامنة آمنة (safe-sync.js).
   © 2026 جميع الحقوق محفوظة. */
(function(){
'use strict';
var D=window.BASMA,SEED=window.BASMA_SEED||{groups:[],secs:[],ev:[]},Z=window.SafeSync;
var K='basma',VER=1;
var VIEW=true,S=null,ED=false,ROUTE={v:'home'},FILT={g:'all',q:'',k:'all'};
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
function save(now){clearTimeout(saveT);if(now===true){persist();return;}saveT=setTimeout(persist,150);if(Z&&Z.changed)Z.changed();}
addEventListener('afuq:flush',function(){persist();if(Z&&Z.now)Z.now();});

/* ---------------- المحتوى الأصلي ---------------- */
function seedK(){return{cfg:clone(D.CFG),groups:clone(SEED.groups),secs:clone(SEED.secs)};}
function fresh(){var s=seedK();s.v=VER;s.ev=clone(SEED.ev||[]);return s;}
/* توثيقات جاهزة جديدة تُضاف للجهاز مرة واحدة فقط، فلا يعود ما حذفته المعلمة */
function addSeedEv(){var seen={};try{seen=JSON.parse(lsget('seeded','{}'))||{};}catch(e){}var have={};S.ev.forEach(function(e){have[e.id]=1;});var ch=false;
  (SEED.ev||[]).forEach(function(e){if(!seen[e.id]){seen[e.id]=1;if(!have[e.id]){S.ev.push(clone(e));ch=true;}}});lsset('seeded',JSON.stringify(seen));return ch;}

/* ---------------- استعلامات ---------------- */
function groups(all){return (S.groups||[]).filter(function(g){return all||!g.del;});}
function grp(id){var r=null;(S.groups||[]).forEach(function(g){if(g.id===id)r=g;});return r;}
function secs(gid,all){return (S.secs||[]).filter(function(s){return (all||!s.del)&&(!gid||s.g===gid)&&(all||!grp(s.g)||!grp(s.g).del);});}
function sec(id){var r=null;(S.secs||[]).forEach(function(s){if(s.id===id)r=s;});return r;}
function evOf(sid,all){return (S.ev||[]).filter(function(e){return (all||!e.del)&&(!sid||e.sec===sid);});}
function ev(id){var r=null;(S.ev||[]).forEach(function(e){if(e.id===id)r=e;});return r;}
function isDoc(e){return e.k!=='fol'&&e.k!=='tch';}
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
  $('#edBtn').classList.toggle('ed',ED);$('#edBtn').innerHTML=ic(ED?'unlock':'lock');$('#edBtn').title=ED?'وضع التحرير مفعّل':'دخول المعلمة للتحرير';
  $$('nav.main a').forEach(function(a){a.classList.toggle('on',a.getAttribute('data-go')===(ROUTE.v==='home'?(ROUTE.at||'top'):'x'));});}

/* ---------------- الصفحة الرئيسية ---------------- */
function counts(){var d=docs(),im=0,fl=0;d.forEach(function(e){if(e.k==='img')im+=(e.files||[]).length||1;else if(e.k==='file')fl+=(e.files||[]).length||1;});
  return{secs:secs().length,docs:d.length,img:im,files:fl,fol:(S.ev||[]).filter(function(e){return !e.del&&e.k==='fol';}).length};}
function stackItems(){return docs().filter(function(e){return cover(e)&&(e.k==='img'||e.k==='file');}).sort(byDate).slice(0,5);}
function heroHTML(){var c=S.cfg,w=words(c.name),n=counts(),st=stackItems(),i=0;
  var h1=w.map(function(x,j){return '<span class="w'+(j===w.length-1?' g':'')+'" style="--i:'+j+'">'+esc(x)+'</span> ';}).join('');
  var vis='';
  if(st.length>=2){vis='<div class="stack" id="stack">'+st.map(function(e,j){return '<figure class="p'+j+'" data-open="'+e.id+'"><img src="'+esc(cover(e))+'" alt="" loading="lazy"><figcaption>'+esc(e.t)+'</figcaption></figure>';}).join('')+'</div>';}
  else vis='<div class="emb"><span class="ring2"><i></i></span><span class="ring2 r2"></span><div class="core">'+logoTag()+'</div><small>'+esc(c.tag||'')+'</small></div>';
  return '<section class="hero" id="top"><div class="comb"></div><span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span><div class="ink">'+inkDots()+'</div>'+
    '<div class="wrap"><div><span class="kicker"><i></i>'+esc(c.sub)+'</span><h1>'+h1+'</h1>'+
    '<p class="meta">'+esc([c.teacher?(c.role?c.role+' ':'')+c.teacher:'',c.school].filter(Boolean).join(' · '))+'</p>'+(c.tag?'<p class="motto">'+esc(c.tag)+'</p>':'')+
    '<div class="pills"><span class="pill" style="--i:0">'+ic('folder')+num(n.secs)+' قسمًا</span><span class="pill" style="--i:1">'+ic('star')+num(n.docs)+' توثيقًا</span>'+(c.place?'<span class="pill" style="--i:2">'+ic('map')+esc(c.place)+'</span>':'')+'</div>'+
    '<div class="cta"><a class="btn p" href="#axes" data-go="axes">'+ic('grid')+'تصفّح الملف</a>'+(ED?'<button class="btn s" data-act="adddoc">'+ic('plus')+'أضيفي توثيقًا</button>':'<a class="btn s" href="#vm" data-go="vm">'+ic('eye')+'الرؤية والرسالة</a>')+'</div></div>'+vis+'</div>'+
    '<svg class="wave" viewBox="0 0 1440 70" preserveAspectRatio="none"><path fill="currentColor" d="M0 40c240 30 480 30 720 10s480-30 720 0v30H0z"/></svg></section>';}
function inkDots(){var h='';for(var i=0;i<14;i++)h+='<i style="right:'+(i*7+3)+'%;animation-duration:'+(9+(i*37)%9)+'s;animation-delay:-'+((i*53)%11)+'s;width:'+(3+(i%3)*2)+'px;height:'+(3+(i%3)*2)+'px"></i>';return h;}
function statsHTML(){var n=counts();var a=[['folder','الأقسام',n.secs,'--d1'],['star','التوثيقات',n.docs,'--d2'],['img','الصور',n.img,'--d3'],['doc','الملفات',n.files,'--d4']];
  return '<div class="wrap"><div class="stats">'+a.map(function(x,i){return '<div class="stat rv" style="--d:'+i+';--c:var('+x[3]+')"><span class="ic">'+ic(x[0])+'</span><div><b data-count="'+x[2]+'">0</b><span>'+x[1]+'</span></div></div>';}).join('')+'</div></div>';}
function vmHTML(){var c=S.cfg;if(!c.vision&&!c.mission&&!ED)return '';
  function sp(t){return words(t).map(function(w,i){return '<span style="--i:'+i+'">'+esc(w)+'</span>';}).join(' ');}
  return '<section class="blk" id="vm"><div class="wrap"><div class="vm"><div class="vmc v rv"><div class="q">“</div><h3>الرؤية</h3><p>'+(c.vision?sp(c.vision):'<span style="--i:0">تُكتب من الإعدادات</span>')+'</p></div>'+
    '<div class="vmc m rv" style="--d:2"><div class="q">“</div><h3>الرسالة</h3><p>'+(c.mission?sp(c.mission):'<span style="--i:0">تُكتب من الإعدادات</span>')+'</p></div></div>'+(ED?'<div style="margin-top:10px"><button class="btn o sm" data-act="cfg">'+ic('edit')+'تعديل الرؤية والرسالة</button></div>':'')+'</div></section>';}
function secCard(s,i){var c=scolor(s),es=evOf(s.id),n=es.length,kind=s.kind||'docs',th=es.filter(function(e){return e.th||e.cover;}).sort(byDate).slice(0,3);
  var lbl=kind==='follow'?'متابعة':kind==='teachers'?'معلمة':'توثيق',p=n?Math.min(1,.25+n*.15):0;
  return '<div class="sc rv'+(n?'':' empty')+'" style="--c:'+c+';--d:'+(i%8)+';--p:'+p+'" data-sec="'+s.id+'" role="button" tabindex="0">'+
    '<div class="etools"><button data-act="secup" data-id="'+s.id+'" title="تقديم">'+ic('up')+'</button><button data-act="secdown" data-id="'+s.id+'" title="تأخير">'+ic('down')+'</button><button data-act="secedit" data-id="'+s.id+'" title="تعديل">'+ic('edit')+'</button><button class="del" data-act="secdel" data-id="'+s.id+'" title="حذف">'+ic('trash')+'</button></div>'+
    '<div class="top"><span class="ic">'+ic(s.ic||'folder')+'</span><span class="ring"><svg viewBox="0 0 50 50"><circle class="bg" cx="25" cy="25" r="20"/><circle class="fg" cx="25" cy="25" r="20"/></svg><b>'+num(n)+'</b></span></div>'+
    '<h3>'+esc(s.t)+'</h3>'+(s.desc?'<p>'+esc(s.desc)+'</p>':'')+
    '<div class="ft">'+(th.length?'<span class="thumbs">'+th.map(function(e){return '<img src="'+esc(cover(e))+'" alt="" loading="lazy">';}).join('')+'</span>':'<span class="dm">'+(n?num(n)+' '+lbl:'بانتظار التوثيق')+'</span>')+'<span class="go">افتحي'+ic('next')+'</span></div></div>';}
function axesHTML(){var G=groups(),h='<section class="blk" id="axes"><div class="wrap"><div class="sh"><div><span class="ey">محاور الملف</span><h2>أقسام الملف وتوثيقاته</h2><p>'+esc(G.length+' محاور، وفي كل محور أقسامه. اضغطي أي قسم لتري توثيقاته.')+'</p></div>'+
  (ED?'<div class="pn"><button class="btn k sm" data-act="addsec">'+ic('plus')+'قسم جديد</button><button class="btn o sm" data-act="addgrp">'+ic('folder')+'محور جديد</button></div>':'')+'</div>'+
  '<div class="tools"><div class="chips" id="gchips"><button class="chip'+(FILT.g==='all'?' on':'')+'" data-g="all">الكل</button>'+G.map(function(g){return '<button class="chip'+(FILT.g===g.id?' on':'')+'" data-g="'+g.id+'" style="--c:'+gcolor(g)+'"><i></i>'+esc(g.t)+'</button>';}).join('')+'</div>'+
  '<label class="search">'+ic('search')+'<input id="q" type="search" placeholder="ابحثي في الأقسام والتوثيقات" value="'+esc(FILT.q)+'"></label></div><div id="axbody">'+axBody()+'</div></div></section>';return h;}
function axBody(){var G=groups().filter(function(g){return FILT.g==='all'||FILT.g===g.id;}),q=FILT.q.trim(),h='',any=false;
  if(q){var hs=secs().filter(function(s){return (s.t+' '+(s.desc||'')).indexOf(q)>=0;}),hd=docs().filter(function(e){return (e.t+' '+(e.d||'')+' '+(e.files||[]).map(function(f){return f.name;}).join(' ')).indexOf(q)>=0;});
    if(hs.length)h+='<div class="grp"><div class="gh2"><b>أقسام</b></div><div class="secs">'+hs.map(secCard).join('')+'</div></div>';
    if(hd.length)h+='<div class="grp"><div class="gh2"><b>توثيقات</b></div><div class="docs">'+hd.sort(byDate).map(docCard).join('')+'</div></div>';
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
  '<div class="fb"><button class="btn s sm" data-act="install">'+ic('install')+'ثبّتي التطبيق</button>'+(ED?'<button class="btn s sm" data-act="cfg">'+ic('gear')+'الإعدادات</button>':'<button class="btn s sm" data-act="login">'+ic('lock')+'دخول المعلمة</button>')+'</div>'+
  '<small>© '+new Date().getFullYear()+' '+esc(c.school||c.name)+'. جميع الحقوق محفوظة.</small></div></footer>';}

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
function secHTML(s){var c=scolor(s),g=grp(s.g),kind=s.kind||'docs',es=evOf(s.id);
  var head='<section class="shead" style="--c:'+c+'"><div class="comb"></div><span class="blob b1"></span><div class="wrap"><span class="bic">'+ic(s.ic||'folder')+'</span><div><a class="crumb" href="#" data-act="home">'+ic('back')+esc(g?g.t:'الرئيسية')+'</a><h1>'+esc(s.t)+'</h1>'+(s.desc?'<p>'+esc(s.desc)+'</p>':'')+
    '<div class="cnt"><span>'+num(es.length)+' '+(kind==='follow'?'متابعة':kind==='teachers'?'معلمة':'توثيق')+'</span>'+(ED?'<span style="cursor:pointer" data-act="secedit" data-id="'+s.id+'">تعديل القسم</span>':'')+'</div></div></div>'+
    '<svg class="wave" viewBox="0 0 1440 70" preserveAspectRatio="none"><path fill="currentColor" d="M0 40c240 30 480 30 720 10s480-30 720 0v30H0z"/></svg></section>';
  if(kind==='follow')return head+'<div class="wrap">'+followHTML(s)+'</div>';
  if(kind==='teachers')return head+'<div class="wrap">'+teachersHTML(s)+'</div>';
  var ks=['all'].concat(Object.keys(KN).filter(function(k){return es.some(function(e){return kindOf(e)===k;});}));
  var list=es.filter(function(e){return FILT.k==='all'||kindOf(e)===FILT.k;}).sort(byDate);
  var body='<div class="sbar">'+(ks.length>2?'<div class="chips">'+ks.map(function(k){return '<button class="chip'+(FILT.k===k?' on':'')+'" data-k="'+k+'" style="--c:'+c+'">'+(k==='all'?'الكل':KN[k])+'</button>';}).join('')+'</div>':'<span></span>')+
    (ED?'<button class="btn k" data-act="adddoc" data-sec="'+s.id+'">'+ic('plus')+'أضيفي توثيقًا</button>':'')+'</div>';
  body+=list.length?'<div class="docs">'+list.map(docCard).join('')+'</div>':
    '<div class="empty" style="--c:'+c+'"><div class="art"><i></i><i>'+ic(s.ic||'folder')+'</i></div><h3>هذا القسم ينتظر توثيقاته</h3><p>'+(ED?'أضيفي صورًا أو ملفات أو روابط أو فيديو أو ملاحظة.':'لم يُضف توثيق بعد.')+'</p>'+(ED?'<button class="btn k" data-act="adddoc" data-sec="'+s.id+'">'+ic('plus')+'أضيفي أول توثيق</button>':'')+'</div>';
  var sib=secs(s.g),ix=sib.indexOf(s),pv=sib[ix-1],nx=sib[ix+1];
  body+='<div class="secnav">'+(pv?'<button class="btn o sm" data-sec="'+pv.id+'">'+ic('back')+esc(pv.t)+'</button>':'<span></span>')+(nx?'<button class="btn o sm" data-sec="'+nx.id+'">'+esc(nx.t)+ic('next')+'</button>':'')+'</div>';
  return head+'<div class="wrap">'+body+'</div>';}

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

/* ---------------- الرسم ---------------- */
var stackT=null;
function render(){if(!S)return;document.body.classList.toggle('edit',ED);document.body.classList.toggle('inner',ROUTE.v==='sec');var m=$('#main'),h='';
  if(ROUTE.v==='sec'&&sec(ROUTE.id)&&!sec(ROUTE.id).del){h=secHTML(sec(ROUTE.id));}
  else{ROUTE={v:'home',at:ROUTE.at};h=heroHTML()+statsHTML()+vmHTML()+axesHTML()+latestHTML();}
  m.innerHTML=h+footHTML();header();after(m);}
function after(m){hydrate(m);reveal(m);bindTilt(m);countUp(m);clearInterval(stackT);var st=$('#stack');if(st&&lsget('motion','full')==='full')stackT=setInterval(function(){rot(st);},3400);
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
  if(m){if(ROUTE.v!=='sec'||ROUTE.id!==m[1]){FILT.k='all';FQ='';TQ='';}ROUTE={v:'sec',id:m[1]};render();scrollTo(0,0);return;}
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
    (id?'':'<label class="fl"><span>نوع القسم</span><select id="sK"><option value="docs">توثيقات (صور، ملفات، روابط، فيديو، ملاحظات)</option><option value="follow">سجل متابعة المعلمات</option><option value="teachers">قاعدة بيانات المعلمات</option></select></label>')+
    '<div class="fl"><span>الأيقونة</span><div class="icpick">'+D.ICON_PICK.map(function(n){return '<button type="button" data-ic="'+n+'" class="'+(n===cur?'on':'')+'">'+ic(n)+'</button>';}).join('')+'</div></div>',
    '<button class="btn k" id="sOk">'+ic('star')+'حفظ</button><button class="btn o" data-close>إلغاء</button>');
  $$('.icpick button',d).forEach(function(b){b.onclick=function(){cur=b.getAttribute('data-ic');$$('.icpick button',d).forEach(function(x){x.classList.toggle('on',x===b);});};});
  $('#sOk',d).onclick=function(){var t=fieldVal(d,'sT');if(!t){toast('اكتبي عنوان القسم');$('#sT',d).focus();return;}
    if(!groups().length){toast('أضيفي محورًا أولًا');return;}
    if(id){s.t=t;s.desc=fieldVal(d,'sD');var ng=fieldVal(d,'sG');if(ng!==s.g){S.secs.splice(S.secs.indexOf(s),1);s.g=ng;S.secs.push(s);}s.ic=cur;}
    else{s={id:uid('s'),t:t,desc:fieldVal(d,'sD'),g:fieldVal(d,'sG'),ic:cur,kind:fieldVal(d,'sK')||'docs',at:Date.now()};S.secs.push(s);}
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
  if(k==='link')b+='<a class="btn k" href="'+esc(e.url)+'" target="_blank" rel="noopener">'+ic('open')+'فتح الرابط</a><p class="rd-url" dir="ltr">'+esc(e.url)+'</p>';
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
function sha(s){s='basma|'+s;if(window.crypto&&crypto.subtle&&window.TextEncoder)return crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2);}).join('');});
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
function loginDlg(){if(VIEW){toast('هذا رابط للاطلاع فقط');return;}var d=dlg('dlog','دخول المعلمة','<p class="note-s" style="margin-bottom:12px">أدخلي رمز التحرير لتضيفي الأقسام والتوثيقات وتعدّليها. يُحفظ الدخول على هذا الجهاز حتى تخرجي.</p><label class="fl"><span>رمز التحرير</span><input id="pP" type="password" dir="ltr" autocomplete="current-password"></label>',
  '<button class="btn k" id="pOk">'+ic('unlock')+'دخول</button><button class="btn o" data-close>إلغاء</button>');var inp=$('#pP',d);setTimeout(function(){inp.focus();},80);
  var tries=+lsget('tries','0');
  function ok(){var v=inp.value.trim();if(!v)return;if(tries>=5&&Date.now()-(+lsget('triesAt','0'))<60000){toast('محاولات كثيرة؛ انتظري دقيقة');return;}
    sha(v).then(function(h){if(h===S.cfg.pin){lsset('ed','1');lsset('tries','0');ED=true;d.close();tap('ok');toast('مرحبًا، وضع التحرير مفعّل');live();}
      else{tries++;lsset('tries',String(tries));lsset('triesAt',String(Date.now()));inp.value='';toast('الرمز غير صحيح');}});}
  $('#pOk',d).onclick=ok;inp.onkeydown=function(ev2){if(ev2.key==='Enter')ok();};}
function logout(){ED=false;lsset('ed','0');toast('خرجتِ من وضع التحرير');live();}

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
    '<div class="gh">'+ic('restore')+'المحذوفات</div>'+((trashG.length+trashS.length+trashE.length)?trashG.map(function(o){return row('g',o,'محور');}).join('')+trashS.map(function(o){return row('s',o,'قسم');}).join('')+trashE.map(function(o){return row('e',o,o.k==='fol'?'متابعة':o.k==='tch'?'معلمة':'توثيق');}).join(''):'<p class="note-s">لا يوجد شيء محذوف.</p>')+
    '<div class="gh">'+ic('dl')+'نسخة احتياطية</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn o sm" id="cEx">'+ic('dl')+'تنزيل نسخة (بلا الملفات)</button><label class="btn o sm">'+ic('restore')+'استرجاع نسخة<input type="file" accept=".json,application/json" id="cIm" hidden></label></div>',
    '<button class="btn k" id="cOk">'+ic('star')+'حفظ</button><button class="btn o" id="cOut">'+ic('lock')+'خروج من التحرير</button>');
  hydrate(d);
  $('#cL',d).onchange=function(){var f=this.files[0];if(!f)return;loadImg(f).then(function(o){var cv=canvasOf(o.im,600);URL.revokeObjectURL(o.u);return toBlob(cv,.9);}).then(function(b){var fid=uid('f');return fPut(fid,{blob:b,name:'logo',type:b.type}).then(function(){newLogo=fid;$('#lp',d).innerHTML='<img data-fid="'+fid+'" alt="">';hydrate($('#lp',d));});}).catch(function(){toast('تعذّر قراءة الصورة');});};
  if($('#cLx',d))$('#cLx',d).onclick=function(){newLogo='';$('#lp',d).innerHTML='<img class="df" src="icons/icon-192.png" alt="">';};
  $('#cPw',d).onclick=function(){var o=fieldVal(d,'cO'),n=fieldVal(d,'cW');if(n.length<4){toast('الرمز الجديد 4 أحرف على الأقل');return;}
    sha(o).then(function(h){if(h!==c.pin){toast('الرمز الحالي غير صحيح');return;}sha(n).then(function(h2){c.pin=h2;save();toast('تغيّر رمز التحرير على كل الأجهزة');$('#cO',d).value='';$('#cW',d).value='';});});};
  $$('[data-rs]',d).forEach(function(b){b.onclick=function(){var p=b.getAttribute('data-rs').split(':'),o=p[0]==='g'?grp(p[1]):p[0]==='s'?sec(p[1]):ev(p[1]);if(o){delete o.del;if(p[0]==='e'){var s=sec(o.sec);if(s&&s.del)delete s.del;if(s&&grp(s.g)&&grp(s.g).del)delete grp(s.g).del;}if(p[0]==='s'&&grp(o.g)&&grp(o.g).del)delete grp(o.g).del;}save();toast('استُعيد');b.closest('.tr').remove();live();};});
  $$('[data-pd]',d).forEach(function(b){b.onclick=function(){var p=b.getAttribute('data-pd').split(':');confirmBox('حذف نهائي لا يمكن التراجع عنه؟','حذف نهائي',function(){
    if(p[0]==='e'){S.ev=S.ev.filter(function(e){return e.id!==p[1];});}else if(p[0]==='s'){S.secs=S.secs.filter(function(s){return s.id!==p[1];});S.ev=S.ev.filter(function(e){return e.sec!==p[1];});}
    else{var ids=S.secs.filter(function(s){return s.g===p[1];}).map(function(s){return s.id;});S.groups=S.groups.filter(function(g){return g.id!==p[1];});S.secs=S.secs.filter(function(s){return s.g!==p[1];});S.ev=S.ev.filter(function(e){return ids.indexOf(e.sec)<0;});}
    save();toast('حُذف نهائيًا');cfgDlg();live();});};});
  $('#cEx',d).onclick=function(){var b=new Blob([JSON.stringify(S)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='basma-'+today()+'.json';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);};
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
  dlg('dins','تثبيت المنصة على الجهاز',ios?'<ol class="steps"><li>افتحي المنصة في <b>Safari</b>.</li><li>اضغطي زر <b>المشاركة</b> (مربع وسهم للأعلى) أسفل الشاشة.</li><li>اختاري <b>«إضافة إلى الشاشة الرئيسية»</b> ثم <b>«إضافة»</b>.</li></ol><p class="note-s">تظهر أيقونة «بصمة إبداع» بين تطبيقاتك وتفتح بلا شريط المتصفح.</p>':
    '<ol class="steps"><li>في Chrome اضغطي <b>⋮</b> أعلى الشاشة.</li><li>اختاري <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</li></ol><p class="note-s">تعمل المنصة بعدها كتطبيق، وتفتح حتى بلا إنترنت.</p>','<button class="btn k" data-close>حسنًا</button>');}

/* ---------------- الأحداث ---------------- */
document.addEventListener('click',function(e){var t=e.target.closest('[data-act],[data-sec],[data-open],[data-g],[data-k],[data-go],[data-th],[data-fo],[data-mo],[data-sn]');
  var tp=$('#themes');if(tp.classList.contains('on')&&!e.target.closest('#themes')&&!e.target.closest('[data-act=theme]'))tp.classList.remove('on');
  if(!t)return;var a=t.getAttribute('data-act'),id=t.getAttribute('data-id');
  if(t.hasAttribute('data-th')){lsset('theme',t.getAttribute('data-th'));applyUI();themePanel();tap();return;}
  if(t.hasAttribute('data-fo')){lsset('font',t.getAttribute('data-fo'));applyUI();themePanel();tap();return;}
  if(t.hasAttribute('data-mo')){lsset('motion',t.getAttribute('data-mo'));applyUI();themePanel();tap();return;}
  if(t.hasAttribute('data-sn')){lsset('snd',t.getAttribute('data-sn'));themePanel();tap();return;}
  if(a){e.preventDefault();e.stopPropagation();tap();
    switch(a){case 'home':closeReader();go('');scrollTo(0,0);break;case 'theme':themePanel();tp.classList.toggle('on');break;
      case 'login':ED?cfgDlg():loginDlg();break;case 'cfg':cfgDlg();break;case 'install':install();break;
      case 'adddoc':if(!ED){loginDlg();break;}docDlg(null,t.getAttribute('data-sec'));break;case 'addsec':if(!ED){loginDlg();break;}secDlg(null,t.getAttribute('data-g'));break;case 'addgrp':grpDlg();break;
      case 'secedit':secDlg(id);break;case 'secdel':secDel(id);break;case 'secup':secMove(id,-1);break;case 'secdown':secMove(id,1);break;
      case 'grpedit':grpDlg(id);break;case 'grpdel':grpDel(id);break;case 'grpup':grpMove(id,-1);break;case 'grpdown':grpMove(id,1);break;
      case 'docedit':afterClose(function(){var x=ev(id);if(x&&x.k==='fol')folDlg(id);else if(x&&x.k==='tch')tchDlg(id);else docDlg(id);});break;
      case 'docdel':afterClose(function(){docDel(id);});break;case 'foledit':folDlg(id);break;case 'tchedit':tchDlg(id);break;
      case 'addfol':folDlg(null,t.getAttribute('data-sec'));break;case 'addtch':tchDlg(null,t.getAttribute('data-sec'));break;
      case 'print':window.print();break;case 'rclose':back();break;case 'lbx':back();break;case 'lbn':lbStep(-1);break;case 'lbp':lbStep(1);break;
      case 'edit':ED?cfgDlg():loginDlg();break;case 'top':scrollTo({top:0,behavior:'smooth'});break;case 'axes':if(ROUTE.v!=='home')go('#axes');else{var ax=$('#axes');if(ax)scrollTo({top:ax.getBoundingClientRect().top+scrollY-70,behavior:'smooth'});}break;}
    return;}
  if(t.hasAttribute('data-g')){FILT.g=t.getAttribute('data-g');$$('#gchips .chip').forEach(function(c){c.classList.toggle('on',c===t);});tap();rerenderAx();return;}
  if(t.hasAttribute('data-k')&&t.classList.contains('chip')){FILT.k=t.getAttribute('data-k');tap();live();return;}
  if(t.hasAttribute('data-go')){e.preventDefault();var g=t.getAttribute('data-go');if(ROUTE.v!=='home'){go('#'+g);return;}var el=$('#'+g);if(el)scrollTo({top:el.getBoundingClientRect().top+scrollY-70,behavior:'smooth'});return;}
  if(t.hasAttribute('data-open')){openDoc(t.getAttribute('data-open'));return;}
  if(t.hasAttribute('data-sec')&&!t.closest('.df')){tap();go('#s/'+t.getAttribute('data-sec'));return;}
});
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.matches&&e.target.matches('.sc[data-sec],.dc[data-open]'))e.target.click();
  if($('#lb').classList.contains('on')){if(e.key==='ArrowLeft')lbStep(1);else if(e.key==='ArrowRight')lbStep(-1);else if(e.key==='Escape')back();}
  else if(!$('#reader').hidden&&e.key==='Escape'&&!document.querySelector('dialog[open]'))back();});
document.addEventListener('input',function(e){if(e.target.id==='q'){FILT.q=e.target.value;rerenderAx();}
  else if(e.target.id==='fq'||e.target.id==='tq'){if(e.target.id==='fq')FQ=e.target.value;else TQ=e.target.value;var p=e.target.selectionStart;live();var n=$('#'+e.target.id);if(n){n.focus();try{n.setSelectionRange(p,p);}catch(x){}}}});
/* السحب في العارض */
(function(){var x0=null,y0=0;var l=$('#lb');l.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY;},{passive:true});
  l.addEventListener('touchend',function(e){if(x0==null)return;var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))lbStep(dx>0?-1:1);else if(dy>90)back();},{passive:true});})();
/* شريط التقدم والرأس */
var ticking=false;addEventListener('scroll',function(){if(ticking)return;ticking=true;requestAnimationFrame(function(){ticking=false;var h=document.documentElement,p=h.scrollHeight-innerHeight;$('.prog').style.transform='scaleX('+(p>0?scrollY/p:0)+')';$('header.top').classList.toggle('solid',scrollY>40);});},{passive:true});

/* ---------------- البدء ---------------- */
function intro(){var c=S.cfg;if(sessionStorage.getItem(K+':intro')||lsget('motion','full')!=='full')return;try{sessionStorage.setItem(K+':intro','1');}catch(e){}
  var el=document.createElement('div');el.className='intro';el.innerHTML='<span class="h r"></span><span class="h l"></span><div class="in"><div class="mk">'+logoTag()+'</div><h2>'+esc(c.name)+'</h2><p>'+esc(c.sub)+'</p><small>اضغطي للدخول</small></div>';
  document.body.appendChild(el);hydrate(el);var done=false;function go2(){if(done)return;done=true;el.classList.add('go');setTimeout(function(){el.remove();},1100);}el.onclick=go2;setTimeout(go2,2300);}
function boot(){applyUI();iget('kv','state').then(function(st){
    if(st&&st.cfg&&st.secs){S=st;}else S=fresh();
    if(!S.ev)S.ev=[];if(!S.groups)S.groups=[];if(!S.secs)S.secs=[];if(!S.cfg.pin)S.cfg.pin=D.CFG.pin;
    Object.keys(D.CFG).forEach(function(k){if(S.cfg[k]===undefined)S.cfg[k]=D.CFG[k];});
    var ch=addSeedEv();S.v=VER;if(ch||!st)persist();
    ED=!VIEW&&lsget('ed','0')==='1';route();if(ROUTE.v==='home'&&!location.hash)render();intro();
    if(Z)Z.start({S:function(){return S;},seed:seedK,save:function(){persist();},rerender:function(){live();},live:function(){live();},fGet:fGet,fPut:fPut,fileIds:fileIds});
    if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(function(){});});}
boot();
})();
