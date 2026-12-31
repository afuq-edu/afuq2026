/* المزامنة عبر Firestore REST. لا يُرسل من الطالب إلا رمز مجهول من ٨ خانات، ولا يُنشأ له حساب.
   الأخصائي وحده يدخل بكلمته فيقرأ الرموز ويحفظ شواهده وإعداداته. كل عنصر مستند مستقل، فلا يمسح جهازٌ عملَ آخر. */
window.CLOUD=(function(){
var F=window.BOSLA_FB,MAIL='desk@bosla.ofuq.team',tok=null,exp=0;
var B=F&&'https://firestore.googleapis.com/v1/projects/'+F.project+'/databases/(default)/documents';
function ls(k,v){try{if(v===undefined)return localStorage.getItem('bosla:'+k);if(v===null)localStorage.removeItem('bosla:'+k);else localStorage.setItem('bosla:'+k,v);}catch(e){return null;}}
function j(r){return r.json().catch(function(){return {};}).then(function(d){if(!r.ok){var e=new Error((d.error&&(d.error.message||d.error.status))||r.status);e.code=r.status;throw e;}return d;});}
function post(u,b,h){return fetch(u,{method:'POST',headers:Object.assign({'Content-Type':'application/json'},h||{}),body:JSON.stringify(b)}).then(j);}
function enc(o){var f={};Object.keys(o).forEach(function(k){var v=o[k];f[k]=typeof v==='boolean'?{booleanValue:v}:typeof v==='number'?{integerValue:String(Math.round(v))}:{stringValue:String(v)};});return {fields:f};}
function dec(d){var o={},f=d.fields||{};Object.keys(f).forEach(function(k){var v=f[k];o[k]='integerValue' in v?+v.integerValue:'booleanValue' in v?v.booleanValue:'timestampValue' in v?Date.parse(v.timestampValue):v.stringValue;});o.id=d.name.split('/').pop();return o;}
function auth(){if(!F)return Promise.reject(new Error('off'));if(tok&&Date.now()<exp)return Promise.resolve(tok);var r=ls('rt');if(!r)return Promise.reject(new Error('login'));
  return fetch('https://securetoken.googleapis.com/v1/token?key='+F.key,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(r)}).then(j).then(function(d){tok=d.id_token;exp=Date.now()+(+d.expires_in-120)*1000;ls('rt',d.refresh_token);return tok;},function(e){if(e.code===400)ls('rt',null);throw e;});}
function H(t){return {Authorization:'Bearer '+t,'Content-Type':'application/json'};}
/* الوقت من الخادم لا من ساعة الجهاز، فلا تضيع نتيجة جهازٍ ساعته خاطئة */
function commit(path,o,h,once){var w={update:Object.assign({name:B.split('/v1/')[1]+'/'+path},enc(o)),updateTransforms:[{fieldPath:'t',setToServerValue:'REQUEST_TIME'}]};if(once)w.currentDocument={exists:false};return fetch(B+':commit?key='+F.key,{method:'POST',headers:h,body:JSON.stringify({writes:[w]})}).then(j);}
return {on:!!F,signed:function(){return !!(F&&ls('rt'));},
 login:function(w){return post('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+F.key,{email:MAIL,password:'bosla·'+w,returnSecureToken:true}).then(function(d){tok=d.idToken;exp=Date.now()+(+d.expiresIn-120)*1000;ls('rt',d.refreshToken);});},
 logout:function(){tok=null;ls('rt',null);},
 sendCode:function(c){return commit('codes/'+c,{del:false},{'Content-Type':'application/json'},true).catch(function(e){if(e.code===409)return;throw e;});},
 /* عدّاد مجهول: معرّف عشوائي والمحطة والفئة */
 visit:function(id,k,r){return commit('visits/'+id,{k:k,r:r},{'Content-Type':'application/json'},true).catch(function(e){if(e.code===409)return;throw e;});},
 info:function(){return fetch(B+'/pub/info?key='+F.key).then(j).then(dec);},
 put:function(path,o){return auth().then(function(t){return commit(path,o,H(t));});},
 /* ما كُتب بعد وقت الخادم t0، مع دقيقة تداخل */
 since:function(col,t0){return auth().then(function(t){return fetch(B+':runQuery',{method:'POST',headers:H(t),body:JSON.stringify({structuredQuery:{from:[{collectionId:col}],where:{fieldFilter:{field:{fieldPath:'t'},op:'GREATER_THAN',value:{timestampValue:new Date(Math.max(0,(t0||0)-60000)).toISOString()}}},orderBy:[{field:{fieldPath:'t'}}]}})}).then(j);}).then(function(a){return a.filter(function(x){return x.document;}).map(function(x){return dec(x.document);});});}};
})();
