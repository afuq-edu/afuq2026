/* منصة مدرسة العروة · الدخول بالرمز والمزامنة بين الأجهزة (Supabase، مخطط urwah مستقل)
   - التطبيق نفسه (assets/index-*.js) يحفظ على الجهاز كما كان، وهذا الملف ينقل ما حُفظ إلى السحابة ويعيد ما يصل منها.
   - كل استمارة سجل مستقل f:<id>. تعديلان من جهازين على الاستمارة نفسها يُدمجان حقلًا حقلًا (دمج ثلاثي بأساس محفوظ).
   - لا يُحذف شيء من السحابة إلا بزر الحذف نفسه (__urwahDel)، فلا يمسح جهاز فارغ أو نافذة قديمة عملًا محفوظًا.
   - الصور والفيديو تُرفع بمفتاح يتغير بتغير الملف، وتُنزَّل على الجهاز الآخر كاملة. */
(function(){
'use strict';
var C=window.URWAH,LS=localStorage,P='professional-program-impact-',FK=P+'saved-forms-v1',DK=P+'form-draft-v2';
var KS={'k:schema':P+'form-schema-v1','k:history':P+'form-schema-history-v1','k:archived':P+'archived-values-v1','k:lock':P+'admin-lock-v1'};
var WATCH={};WATCH[FK]=1;Object.keys(KS).forEach(function(k){WATCH[KS[k]]=1;});
var TK='urwah:token',token=LS.getItem(TK)||'',MAXF=47185920;
/* b: آخر نسخة مشتركة لكل سجل {j,rev}، del: ما حُذف بزر الحذف ولم يصل السحابة، have/up: الملفات الموجودة هنا والمرفوعة */
var M={rev:0,b:{},del:{},have:{},up:{},big:{}},started=false,running=null,again=false,timer=0,mute=false,failN=0;

/* ---------- أدوات ---------- */
function parse(s,d){try{var v=JSON.parse(s);return v==null?d:v;}catch(e){return d;}}
function isObj(x){return !!x&&typeof x==='object'&&!Array.isArray(x);}
function same(a,b){if(a===b)return true;if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every(function(x,i){return same(x,b[i]);});
  if(isObj(a)&&isObj(b)){var k=Object.keys(a),l=Object.keys(b);return k.length===l.length&&k.every(function(x){return x in b&&same(a[x],b[x]);});}return false;}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(36);}
function empty(x){return x===''||x==null||(Array.isArray(x)&&!x.length);}
function merge3(b,l,r){if(same(l,r))return l;if(b!==undefined){if(same(l,b))return r;if(same(r,b))return l;}
  if(isObj(l)&&isObj(r)){var o={},bb=isObj(b)?b:{};Object.keys(r).concat(Object.keys(l)).forEach(function(k){if(k in o)return;
      if(!(k in l)&&(k in bb)&&same(r[k],bb[k]))return;if(!(k in r)&&(k in bb)&&same(l[k],bb[k]))return;
      o[k]=(k in l)&&(k in r)?merge3(bb[k],l[k],r[k]):(k in l?l[k]:r[k]);});return o;}
  if(Array.isArray(l)&&Array.isArray(r)){var has=l.concat(r).every(function(x){return isObj(x)&&x.id;}),B=Array.isArray(b)?b:[];
    if(has){var bm={},lm={},rm={},out=[];B.forEach(function(x){if(isObj(x))bm[x.id]=x;});l.forEach(function(x){lm[x.id]=x;});r.forEach(function(x){rm[x.id]=x;});
      r.forEach(function(x){if(lm[x.id])out.push(merge3(bm[x.id],lm[x.id],x));else if(!bm[x.id]||!same(bm[x.id],x))out.push(x);});
      l.forEach(function(x){if(!rm[x.id]&&(!bm[x.id]||!same(bm[x.id],x)))out.push(x);});return out;}
    /* قوائم اختيارات نصية: إضافات الجهازين معًا، وما أزاله أحدهما يُزال */
    var s=function(x){return JSON.stringify(x);},bs=B.map(s),ls=l.map(s),rs=r.map(s),res=[];
    r.forEach(function(x,i){if(ls.indexOf(rs[i])>=0||bs.indexOf(rs[i])<0)res.push(x);});
    l.forEach(function(x,i){if(rs.indexOf(ls[i])<0&&bs.indexOf(ls[i])<0)res.push(x);});return res;}
  if(empty(l))return b===undefined?r:l;if(empty(r)&&b===undefined)return l;
  return l;}

/* ---------- مخزن حالة المزامنة ---------- */
function sdb(){return new Promise(function(ok,no){var q=indexedDB.open('urwah-sync',1);q.onupgradeneeded=function(){q.result.createObjectStore('s');};q.onsuccess=function(){ok(q.result);};q.onerror=function(){no(q.error);};});}
function loadM(){return sdb().then(function(d){return new Promise(function(ok){var q=d.transaction('s').objectStore('s').get('m');q.onsuccess=function(){d.close();ok(q.result);};q.onerror=function(){d.close();ok(null);};});}).then(function(v){if(v&&v.b)Object.keys(M).forEach(function(k){if(k in v)M[k]=v[k];});}).catch(function(){});}
function saveM(){return sdb().then(function(d){return new Promise(function(ok){var t=d.transaction('s','readwrite');t.objectStore('s').put(M,'m');t.oncomplete=t.onerror=t.onabort=function(){d.close();ok();};});}).catch(function(){});}

/* ---------- مخزن ملفات التطبيق ---------- */
function mdb(){return new Promise(function(ok,no){var q=indexedDB.open('professional-program-impact-media-db',1);
  q.onupgradeneeded=function(){var d=q.result;if(!d.objectStoreNames.contains(C.store))d.createObjectStore(C.store,{keyPath:'id'}).createIndex('formId','formId',{unique:false});};
  q.onsuccess=function(){ok(q.result);};q.onerror=function(){no(q.error);};});}
function mGet(id){return mdb().then(function(d){return new Promise(function(ok,no){var q=d.transaction(C.store).objectStore(C.store).get(id);q.onsuccess=function(){d.close();ok(q.result);};q.onerror=function(){d.close();no(q.error);};});});}
function mPut(v){return mdb().then(function(d){return new Promise(function(ok,no){var t=d.transaction(C.store,'readwrite');t.objectStore(C.store).put(v);t.oncomplete=function(){d.close();ok();};t.onerror=t.onabort=function(){d.close();no(t.error);};});});}

/* ---------- السجلات على هذا الجهاز ---------- */
function forms(){var a=parse(LS.getItem(FK),[]);return Array.isArray(a)?a.filter(function(x){return x&&x.id&&x.data;}):[];}
function local(){var r={};forms().forEach(function(x){r['f:'+x.id]=x;});Object.keys(KS).forEach(function(k){var v=parse(LS.getItem(KS[k]),undefined);if(v!==undefined)r[k]=v;});return r;}
/* وقت التعديل يتغير بمجرد فتح الاستمارة، فلا يُعدّ وحده تعديلًا */
function core(id,v){if(!v||id.indexOf('f:')!==0)return v;return {data:v.data};}
function base(id){var b=M.b[id];return b&&b.j!=null?parse(b.j,undefined):undefined;}
function dirty(id,v){var b=base(id);return b===undefined||!same(core(id,b),core(id,v));}
function mergeRec(id,b,l,r){if(l===undefined)return r;
  if(id==='k:schema'||id==='k:lock'){if(b!==undefined&&same(l,b))return r;if(b!==undefined&&same(r,b))return l;return (Date.parse(r.updatedAt)||0)>=(Date.parse(l.updatedAt)||0)?r:l;}
  if(id==='k:history')return merge3(b,l,r).sort(function(x,y){return (Date.parse(y.savedAt)||0)-(Date.parse(x.savedAt)||0);}).slice(0,10);
  if(id==='k:archived')return merge3(b,l,r);
  var lc=b!==undefined&&same(core(id,l),core(id,b));if(lc)return r;
  return {id:l.id,savedAt:l.savedAt<r.savedAt?l.savedAt:r.savedAt,updatedAt:l.updatedAt>r.updatedAt?l.updatedAt:r.updatedAt,data:merge3(b&&b.data,l.data,r.data)};}
function raw(k,s){mute=true;try{if(s==null)LS.removeItem(k);else LS.setItem(k,s);}finally{mute=false;}}
/* يكتب القادم من السحابة في مخزن التطبيق ثم يطلب من الواجهة إعادة القراءة. ch: {id: قيمة أو null للحذف} */
function write(ch){var ids=Object.keys(ch);if(!ids.length)return;var list=forms(),touched=false;
  ids.forEach(function(id){if(id.indexOf('f:')===0){var fid=id.slice(2);list=list.filter(function(x){return x.id!==fid;});if(ch[id])list.push(ch[id]);touched=true;}
    else if(KS[id])raw(KS[id],ch[id]==null?null:JSON.stringify(ch[id]));});
  if(touched){list.sort(function(a,b){return (Date.parse(b.updatedAt)||0)-(Date.parse(a.updatedAt)||0);});raw(FK,JSON.stringify(list));
    /* المسودة المفتوحة نسخة من إحدى الاستمارات، فتتبعها */
    if(!window.__urwahApply){var d=parse(LS.getItem(DK),null);if(d&&('f:'+d.formId) in ch){var v=ch['f:'+d.formId];raw(DK,v?JSON.stringify(v.data):null);}}}
  if(window.__urwahApply)window.__urwahApply(ids.filter(function(i){return i.indexOf('f:')===0&&!ch[i];}).map(function(i){return i.slice(2);}));}

/* ---------- الشبكة ---------- */
function req(url,opt,ms){var a=new AbortController(),t=setTimeout(function(){a.abort();},ms||25000);opt.signal=a.signal;return fetch(url,opt).finally(function(){clearTimeout(t);});}
function post(url,body){return req(url,{method:'POST',headers:{'Content-Type':'application/json',apikey:C.key},body:JSON.stringify(body)}).then(function(r){if(!r.ok)throw Error('http '+r.status);return r.json();})
  .then(function(j){if(j&&j.error==='auth'){signOut();throw Error('auth');}return j;});}
function rpc(f,b){return post(C.url+'/rest/v1/rpc/'+f,b);}
function file(b){b.token=token;return post(C.url+'/functions/v1/urwah-files',b);}
function signOut(){token='';LS.removeItem(TK);gate('انتهى دخول هذا الجهاز. اكتبي الرمز من جديد؛ وما كتبته محفوظ هنا.');}

/* ---------- دورة المزامنة ---------- */
function takeRemote(recs){var L=local(),ch={};
  recs.forEach(function(r){var id=r.id,l=L[id],b=base(id);if(M.b[id]&&M.b[id].rev>=r.rev)return;
    if(r.del){var changed=l!==undefined&&dirty(id,l);M.b[id]={j:null,rev:r.rev};delete M.del[id];if(l!==undefined&&!changed)ch[id]=null;return;}
    var v=parse(r.j,undefined);if(v===undefined)return;
    M.b[id]={j:r.j,rev:r.rev};if(M.del[id]){if(b!==undefined&&same(core(id,b),core(id,v)))return;delete M.del[id];}
    var m=mergeRec(id,b,l,v);if(l===undefined||!same(core(id,m),core(id,l)))ch[id]=m;});
  write(ch);}
function pull(){return rpc('urwah_pull',{p_token:token,p_since:M.rev}).then(function(j){if(!j||!Array.isArray(j.recs))throw Error('pull');takeRemote(j.recs);M.rev=Math.max(M.rev,j.rev||0);started=true;
    /* استمارة معروفة في السحابة واختفت من الجهاز دون حذف مقصود تُعاد */
    var L=local(),back={};Object.keys(M.b).forEach(function(id){if(id.indexOf('f:')===0&&!(id in L)&&!M.del[id]&&M.b[id].j!=null)back[id]=base(id);});write(back);return saveM();});}
function pushOne(id,n){markLocal();var L=local(),v=L[id],del=!!M.del[id],b=M.b[id];if(del){if(!b||b.j==null){delete M.del[id];return Promise.resolve();}}else if(v===undefined||!dirty(id,v))return Promise.resolve();
  var j=del?null:JSON.stringify(v);
  return rpc('urwah_push',{p_token:token,p_id:id,p_base:b?b.rev:0,p_j:j,p_del:del}).then(function(r){
    if(r.conflict){if(n>4)throw Error('conflict');takeRemote([r.conflict]);return pushOne(id,n+1);}
    if(!r.rev)throw Error(r.error||'push');M.b[id]={j:j,rev:r.rev};if(del)delete M.del[id];return saveM();});}
function pushAll(){var ids=Object.keys(M.del),L=local();Object.keys(L).forEach(function(id){if(!M.del[id]&&dirty(id,L[id]))ids.push(id);});
  return ids.reduce(function(p,id){return p.then(function(){return pushOne(id,0);});},Promise.resolve());}

/* ---------- الصور والفيديو ---------- */
function items(){var o={};forms().forEach(function(f){var d=f.data,ev=[d.impactDocumentation].concat((d.followUps||[]).map(function(x){return x.newEvidence;}));
  ev.forEach(function(e){if(!e)return;['images','videos'].forEach(function(k){(e[k]||[]).forEach(function(x){if(x&&x.id){var key=x.id.replace(/[^A-Za-z0-9_.-]/g,'_')+'~'+hash([x.name,x.size,x.mimeType].join('|'));o[key]={k:key,id:x.id,form:f.id,kind:k==='images'?'image':'video',mime:x.mimeType,name:x.name};}});});});});return o;}
/* ملف ذُكر في تعديل كُتب على هذا الجهاز موجود هنا؛ وما جاء ذكره من السحابة يُنزَّل */
function markLocal(){var rem={};Object.keys(M.b).forEach(function(id){if(id.indexOf('f:')===0){var j=M.b[id].j;if(j)rem[id.slice(2)]=j;}});
  var it=items();Object.keys(it).forEach(function(k){var x=it[k];if(M.have[k]||M.up[k])return;var b=rem[x.form]&&parse(rem[x.form],null);
    var known=b&&JSON.stringify(b).indexOf(JSON.stringify(x.id))>=0&&(function(){var f=false;[b.data.impactDocumentation].concat((b.data.followUps||[]).map(function(y){return y.newEvidence;})).forEach(function(e){if(e)(e.images||[]).concat(e.videos||[]).forEach(function(y){if(y.id===x.id&&y.name===x.name&&y.mimeType===x.mime&&k===y.id.replace(/[^A-Za-z0-9_.-]/g,'_')+'~'+hash([y.name,y.size,y.mimeType].join('|')))f=true;});});return f;})();
    if(!known)M.have[k]=1;});}
function toBlob(r){if(typeof r.dataUrl==='string'){var i=r.dataUrl.indexOf(','),m=/^data:([^;,]+)/.exec(r.dataUrl),s=atob(r.dataUrl.slice(i+1)),u=new Uint8Array(s.length);for(var n=0;n<s.length;n++)u[n]=s.charCodeAt(n);return new Blob([u],{type:m?m[1]:r.mimeType});}
  if(r.buffer)return new Blob([r.buffer],{type:r.mimeType});return r.blob||null;}
function dataUrl(b){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(r.result);};r.onerror=no;r.readAsDataURL(b);});}
function upFile(x){return mGet(x.id).then(function(r){var b=r&&toBlob(r);if(!b){delete M.have[x.k];return;}if(b.size>MAXF){M.big[x.k]=x.name||'فيديو';return;}
  return file({op:'put',k:x.k,size:b.size}).then(function(a){if(a.have){M.up[x.k]=1;return;}if(!a.url)throw Error(a.error||'put');
    return req(a.url,{method:'PUT',headers:{'Content-Type':b.type||'application/octet-stream'},body:b},600000).then(function(q){if(!q.ok)throw Error('upload '+q.status);return file({op:'done',k:x.k,size:b.size});}).then(function(d){if(!d.ok&&!d.have)throw Error(d.error||'done');M.up[x.k]=1;});});}).then(saveM);}
/* true: نزل، false: لم يصل السحابة بعد من الجهاز الآخر */
function downFile(x){return file({op:'get',k:x.k}).then(function(a){if(!a.url){if(a.error==='none')return false;throw Error(a.error||'get');}
  return req(a.url,{method:'GET'},600000).then(function(q){if(!q.ok)throw Error('download '+q.status);return q.arrayBuffer();}).then(function(buf){var v={id:x.id,formId:x.form,kind:x.kind,mimeType:x.mime,updatedAt:Date.now()};
    if(x.kind==='video'){v.buffer=buf;return v;}return dataUrl(new Blob([buf],{type:x.mime})).then(function(u){v.dataUrl=u;return v;});}).then(mPut).then(function(){M.have[x.k]=1;M.up[x.k]=1;return saveM();}).then(function(){if(window.__urwahMedia)window.__urwahMedia(x.form);return true;});});}
function filesAll(){var it=items(),wait=0,full=false,p=Promise.resolve();
  Object.keys(M.big).forEach(function(k){if(!it[k])delete M.big[k];});
  Object.keys(it).forEach(function(k){var x=it[k];
    if(M.have[k]&&!M.up[k]&&!M.big[k])p=p.then(function(){return upFile(x);}).catch(function(e){if(e.message==='full')full=true;else throw e;});
    else if(!M.have[k])p=p.then(function(){return downFile(x);}).then(function(ok){if(ok===false)wait++;});});
  return p.then(function(){return {wait:wait,full:full};});}

function cycle(){if(!token)return Promise.resolve();if(running){again=true;return running;}
  if(!navigator.onLine){show('off','بلا إنترنت · التعديلات محفوظة على هذا الجهاز');return Promise.resolve();}
  running=pull().then(function(){markLocal();var L=local(),n=Object.keys(M.del).length+Object.keys(L).filter(function(i){return dirty(i,L[i]);}).length;if(n)show('wait','جارٍ الحفظ في السحابة');return pushAll();})
    .then(filesAll).then(function(f){failN=0;var big=Object.keys(M.big);
      if(f.full)show('err','امتلأت مساحة الملفات في السحابة · بعض الملفات على هذا الجهاز فقط');
      else if(big.length)show('err','«'+M.big[big[0]]+'» أكبر من 45 ميجابايت، فبقي على هذا الجهاز فقط');
      else if(f.wait)show('wait','بانتظار '+f.wait+' من الملفات من الجهاز الآخر');else show('ok','محفوظ في السحابة');})
    .catch(function(e){if(!token)return;failN++;show('err',navigator.onLine?'تعذّر الاتصال بالسحابة · تُعاد المحاولة، وعملك محفوظ هنا':'بلا إنترنت · التعديلات محفوظة على هذا الجهاز');if(window.console)console.warn('urwah sync',e&&e.message);soon(Math.min(60000,4000*Math.pow(2,failN-1)));})
    .then(function(){running=null;if(again){again=false;soon(300);}});
  return running;}
function soon(ms){clearTimeout(timer);timer=setTimeout(cycle,ms);}

/* ---------- ربط التطبيق ---------- */
window.__urwahDel=function(fid){var id='f:'+fid;if(M.b[id]&&M.b[id].j!=null)M.del[id]=1;else delete M.b[id];saveM();soon(300);};
var SP=Storage.prototype,set0=SP.setItem,rem0=SP.removeItem;
SP.setItem=function(k,v){set0.call(this,k,v);if(this===LS&&!mute&&WATCH[k])soon(1200);};
SP.removeItem=function(k){rem0.call(this,k);if(this===LS&&!mute&&WATCH[k])soon(1200);};
addEventListener('storage',function(e){if(e.key===FK&&window.__urwahApply)window.__urwahApply([]);if(e.key===TK&&!e.newValue&&token)location.reload();});
addEventListener('online',function(){soon(200);});addEventListener('offline',function(){show('off','بلا إنترنت · التعديلات محفوظة على هذا الجهاز');});
addEventListener('focus',function(){soon(200);});
document.addEventListener('visibilitychange',function(){if(token)cycle();});
setInterval(function(){if(document.visibilityState==='visible'&&token&&!running)cycle();},20000);

/* ---------- الواجهة: شاشة الرمز وحالة المزامنة ---------- */
var pill;
function show(s,t){if(!pill){pill=document.createElement('button');pill.type='button';pill.className='uw-pill print-hidden';pill.setAttribute('aria-live','polite');pill.innerHTML='<i></i><span></span>';pill.addEventListener('click',function(){show('wait','جارٍ المزامنة');cycle();});document.body.appendChild(pill);}
  pill.setAttribute('data-s',s);pill.lastChild.textContent=t;pill.title=t;}
var loaded=false;
function openApp(){if(loaded)return;loaded=true;var g=document.getElementById('uwGate');if(g)g.remove();import(C.app).catch(function(){loaded=false;gate('تعذّر تحميل المنصة. تأكدي من الإنترنت ثم أعيدي فتح الصفحة.');});}
function gate(msg){var old=document.getElementById('uwGate');if(old)old.remove();
  var st=(/[#&]setup=([0-9a-f]{20,})/.exec(location.hash)||[])[1],g=document.createElement('main');g.id='uwGate';g.className='uw-gate';
  g.innerHTML='<form class="uw-card"><img src="icons/icon-192.png" alt="" width="84" height="84"><h1></h1><p class="uw-sub"></p><label for="uwPin"></label><input id="uwPin" type="password" dir="ltr" required minlength="'+(st?6:1)+'" maxlength="72" autocomplete="'+(st?'new-password':'current-password')+'">'+
    (st?'<label for="uwPin2">أعيدي كتابة الرمز</label><input id="uwPin2" type="password" dir="ltr" required maxlength="72" autocomplete="new-password">':'')+'<label class="uw-eye"><input type="checkbox" id="uwEye"> إظهار الرمز</label><button type="submit"></button><p class="uw-msg" role="alert"></p></form>';
  g.querySelector('h1').textContent='مدرسة العروة للتعليم الأساسي';g.querySelector('.uw-sub').textContent='استمارة متابعة أثر البرنامج المهني';
  g.querySelector('label').textContent=st?'اختاري رمزًا للمنصة (6 أحرف أو أرقام فأكثر)':'رمز المنصة';
  var btn=g.querySelector('button'),m=g.querySelector('.uw-msg'),a=g.querySelector('#uwPin'),b=g.querySelector('#uwPin2');btn.textContent=st?'حفظ الرمز وفتح المنصة':'فتح المنصة';m.textContent=msg||'';
  g.querySelector('#uwEye').addEventListener('change',function(){a.type=this.checked?'text':'password';if(b)b.type=a.type;});
  g.querySelector('form').addEventListener('submit',function(e){e.preventDefault();var pin=a.value.trim();if(b&&pin!==b.value.trim()){m.textContent='الرمزان غير متطابقين.';return;}
    btn.disabled=true;m.textContent='';(st?rpc('urwah_setup',{p_setup:st,p_pin:pin}):rpc('urwah_login',{p_pin:pin})).then(function(r){
      if(!r.token){btn.disabled=false;m.textContent={pin:'الرمز غير صحيح.',locked:'محاولات كثيرة. انتظري 10 دقائق ثم أعيدي المحاولة.',unset:'لم يُختر رمز المنصة بعد. افتحي رابط التجهيز أولًا.',setup:'رابط التجهيز استُعمل من قبل. افتحي المنصة بالرمز الذي اخترتِه.','short':'الرمز قصير. اكتبي 6 أحرف أو أرقام فأكثر.'}[r.error]||'تعذّر الدخول.';if(r.error==='setup')history.replaceState(null,'',location.pathname);return;}
      token=r.token;LS.setItem(TK,token);history.replaceState(null,'',location.pathname+location.search);g.remove();if(loaded){show('wait','جارٍ المزامنة');cycle();}else first();
    }).catch(function(){btn.disabled=false;m.textContent='تعذّر الاتصال. تأكدي من الإنترنت ثم أعيدي المحاولة.';});});
  document.body.appendChild(g);a.focus();}
/* أول فتح على جهاز ينتظر بيانات السحابة قليلًا قبل عرض التطبيق */
function first(){show('wait','جارٍ جلب الاستمارات');var done=false,go=function(){if(!done){done=true;openApp();}};
  if(M.rev)go();var p=cycle();var t=setInterval(function(){if(started){clearInterval(t);go();}},80);setTimeout(function(){clearInterval(t);go();},9000);return p;}
loadM().then(function(){if(/[#&]setup=/.test(location.hash)||!token)gate();else first();});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(function(){});
})();
