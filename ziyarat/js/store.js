/* طبقة البيانات. قاعدتان:
   ١) الخصوصية في القواعد: كل موظفة صندوقها zyr_box/<sid>/rec، ولا يقرؤه غيرها.
   ٢) الحصة اليومية: لا قراءة دورية. مستمع واحد لكل صندوق يطلب ما تغيّر بعد آخر مزامنة فقط. */
var Store = (function(){
  var FB = {apiKey:"AIzaSyD36s5fxlmZG81sKmpcdBJM8OrTXd0_tYo",authDomain:"najm-alusbu-8613.firebaseapp.com",projectId:"najm-alusbu-8613",storageBucket:"najm-alusbu-8613.firebasestorage.app",messagingSenderId:"133814050788",appId:"1:133814050788:web:74fba9d603434670fb31f1"};
  var Q = new URLSearchParams(location.search), DEMO = Q.get('demo') === '1';
  var EMU = Q.get('emu') === '1' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var DOM = '@zyarat.ofuq.team', OVERLAP = 120000;
  if (EMU) FB = Object.assign({}, FB, {projectId:'demo-ziyarat'});
  var S = {demo:DEMO, door:null, cfg:{}, me:null, list:[], boxes:{}, sync:'idle', remember:false}, cb = function(){};
  var main, doorApp, stopDoor = [], timers = {};

  function digits(s){ return String(s||'').replace(/[٠-٩]/g,function(c){return '٠١٢٣٤٥٦٧٨٩'.indexOf(c)}).replace(/[۰-۹]/g,function(c){return '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)}).trim(); }
  /* النسخ من واتساب قد يحمل علامات اتجاه لا تُرى، فيُرفض الرمز الصحيح */
  function clean(s){ return digits(String(s||'').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\u061c\ufeff]/g,'')); }
  function signIn(a, em, code){ var c=clean(code), o=digits(code); return a.auth().signInWithEmailAndPassword(em+DOM, c).catch(function(e){ if (o===c || !/wrong-password|invalid-credential|invalid-login/.test(e.code)) throw e; return a.auth().signInWithEmailAndPassword(em+DOM, o); }); }
  function rid(n){ var a=new Uint8Array(n||12), s=''; crypto.getRandomValues(a); a.forEach(function(x){s+='abcdefghjkmnpqrstuvwxyz23456789'[x%31]}); return s; }
  function emit(w){ cb(w); }

  /* ---- مخزن الجهاز ---- */
  var idb = new Promise(function(ok){ if (DEMO) return ok(null); try { var r=indexedDB.open('ziyarat',1); r.onupgradeneeded=function(){r.result.createObjectStore('kv')}; r.onsuccess=function(){ok(r.result)}; r.onerror=function(){ok(null)}; } catch(e){ ok(null); } });
  function kv(mode, fn){ return idb.then(function(d){ if(!d) return null; return new Promise(function(ok){ var t=d.transaction('kv',mode), q=fn(t.objectStore('kv')); t.oncomplete=function(){ok(q&&q.result)}; t.onerror=t.onabort=function(){ok(null)}; }); }); }
  var kget=function(k){return kv('readonly',function(s){return s.get(k)})}, kset=function(k,v){return kv('readwrite',function(s){return s.put(v,k)})}, kdel=function(k){return kv('readwrite',function(s){return s.delete(k)})};
  function wipeBoxes(){ return kv('readonly',function(s){return s.getAllKeys()}).then(function(ks){ return Promise.all((ks||[]).filter(function(k){return /^box:/.test(k)}).map(kdel)); }); }

  /* ---- صندوق ---- */
  function box(sid){
    var b = S.boxes[sid]; if (b) return b;
    b = S.boxes[sid] = {sid:sid, recs:{}, pend:{}, last:0, ready:false, live:false, mine:{}};
    if (DEMO) { b.recs = Demo.load(sid); b.ready = b.live = true; return b; }
    var own = S.me && S.me.sid === sid;
    b.boot = Promise.all([S.remember ? kget('box:'+sid) : null, own ? kget('pend:'+sid) : null]).then(function(r){
      if (S.boxes[sid] !== b) return;
      if (r[0]) { b.recs = r[0].recs || {}; b.last = r[0].last || 0; b.ready = true; }
      if (r[1]) Object.keys(r[1]).forEach(function(id){ b.pend[id]=r[1][id]; b.mine[id]=(r[1][id].ws||[]).slice(); b.recs[id]=r[1][id].rec; });
      listen(b); emit('box');
    });
    return b;
  }
  function listen(b){
    var q = main.firestore().collection('zyr_box').doc(b.sid).collection('rec');
    if (b.last) q = q.where('ut','>', firebase.firestore.Timestamp.fromMillis(b.last - OVERLAP));
    b.stop = q.onSnapshot({includeMetadataChanges:true}, function(sn){
      var ch = false;
      sn.docChanges().forEach(function(c){
        if (c.type === 'removed' || c.doc.metadata.hasPendingWrites) return;
        var v = c.doc.data(), id = c.doc.id, ut = v.ut ? v.ut.toMillis() : 0, p = b.pend[id];
        if (ut > b.last) b.last = ut;
        if (p && (b.mine[id]||[]).indexOf(v.w) >= 0) { p.base = ut; if (p.w === v.w) { delete b.pend[id]; keepPend(b); } else return; }
        else if (p && p.base !== ut) { /* جهاز آخر عدّل السجل نفسه: تبقى النسختان */
          var nid = rid(); b.recs[nid] = p.rec = Object.assign({}, p.rec, {id:nid, d:Object.assign({}, p.rec.d, {copy:1})});
          delete b.pend[id]; b.pend[nid] = {rec:p.rec, base:0}; keepPend(b); emit({moved:[id,nid]}); push(b, nid);
        } else if (p) return;
        b.recs[id] = {id:id, k:v.k, y:v.y, d:v.d||{}, del:!!v.del, ut:ut}; ch = true;
      });
      if (!sn.metadata.fromCache) {
        var first = !b.live; b.live = b.ready = true; S.sync = 'ok';
        if (first) Object.keys(b.pend).forEach(function(id){ push(b,id); });
        if (ch || first) { keepBox(b); emit('box'); } else emit('sync');
      } else { S.sync = navigator.onLine ? 'wait' : 'off'; emit(ch ? 'box' : 'sync'); }
    }, function(e){ S.sync = e.code === 'resource-exhausted' ? 'quota' : 'err'; b.ready = true; console.warn('box', e.code); emit('box'); });
  }
  function keepBox(b){ if (!S.remember) return; clearTimeout(b.kt); b.kt=setTimeout(function(){ if (S.boxes[b.sid]===b) kset('box:'+b.sid,{recs:b.recs,last:b.last}); }, 400); }
  function keepPend(b){ return kset('pend:'+b.sid, b.pend); }
  function push(b, id){
    clearTimeout(timers[id]); var p = b.pend[id]; if (!p || !b.live) return Promise.resolve(false);
    var w = rid(8); p.w = w; (b.mine[id] = (b.mine[id]||[]).slice(-9)).push(w); p.ws = b.mine[id].slice(); keepPend(b); S.sync='wait'; emit('sync');
    var r = p.rec;
    return main.firestore().collection('zyr_box').doc(b.sid).collection('rec').doc(id)
      .set({k:r.k, y:r.y, d:r.del?{}:r.d, del:!!r.del, w:w, ut:firebase.firestore.FieldValue.serverTimestamp()})
      .then(function(){ return true; }, function(e){ S.sync = e.code==='resource-exhausted'?'quota':'err'; emit('sync'); return false; });
  }
  function put(rec, now){
    var b = box(S.me.sid); rec.y = rec.y || S.cfg.year; b.recs[rec.id] = rec;
    if (DEMO) { Demo.save(S.me.sid, b.recs); emit('box'); return Promise.resolve(true); }
    var old = b.pend[rec.id]; b.pend[rec.id] = {rec:JSON.parse(JSON.stringify(rec)), base: old ? old.base : (rec.ut||0), ws:(b.mine[rec.id]||[]).slice()};
    var k = keepPend(b); clearTimeout(timers[rec.id]);
    if (now) { push(b, rec.id); emit('box'); return k; }
    timers[rec.id] = setTimeout(function(){ push(b, rec.id); }, 12000); emit('sync'); return k;
  }
  function flush(){ var b = S.me && S.boxes[S.me.sid]; if (b && !DEMO) Object.keys(b.pend).forEach(function(id){ if (!b.pend[id].w || (b.mine[id]||[]).slice(-1)[0] !== b.pend[id].w) push(b,id); }); }

  /* ---- الباب والدخول ---- */
  function db(a){ return a.firestore(); }
  function mk(name){ var a = firebase.initializeApp(FB, name); if (EMU) { a.auth().useEmulator('http://127.0.0.1:9099',{disableWarnings:true}); a.firestore().useEmulator('127.0.0.1',8080); } return a; }
  function watchDoor(){
    stopDoor.forEach(function(f){f()});
    stopDoor = [db(doorApp).collection('zyr_door').onSnapshot(function(sn){
      S.door = sn.docs.map(function(d){return Object.assign({sid:d.id}, d.data())}).sort(function(a,b){return (a.ord||0)-(b.ord||0)});
      if (!sn.metadata.fromCache) kset('door', S.door);
      if (S.me && S.me.sid && !sn.metadata.fromCache) { var d = one(S.me.sid); if (!d || d.uid !== S.me.uid) { S.revoked = true; logout(); } }
      emit('door');
    }, function(e){ S.doorErr = e.code; emit('door'); }),
    db(doorApp).collection('zyr_cfg').doc('main').onSnapshot(function(d){ S.cfg = Object.assign({year:thisYear()}, d.data()||{}); kset('cfg', S.cfg); emit('door'); }, function(){})];
  }
  function thisYear(){ var d=new Date(), y=d.getFullYear(); return d.getMonth()>=6 ? y+' / '+(y+1) : (y-1)+' / '+y; }
  function one(sid){ return (S.door||[]).filter(function(x){return x.sid===sid})[0]; }
  function start(fn){
    cb = fn; S.cfg = {year:thisYear()};
    if (DEMO) { S.cfg = Demo.cfg; S.door = Demo.door; return Promise.resolve(); }
    main = mk('[DEFAULT]'); doorApp = mk('door');
    addEventListener('online', function(){ S.sync='wait'; emit('sync'); }); addEventListener('offline', function(){ S.sync='off'; emit('sync'); });
    return Promise.all([new Promise(function(ok){ var u=doorApp.auth().onAuthStateChanged(function(x){u();ok(x)}) }), new Promise(function(ok){ var u=main.auth().onAuthStateChanged(function(x){u();ok(x)}) })])
      .then(function(r){ if (!r[0]) return r; watchDoor(); return Promise.all([kget('door'),kget('cfg')]).then(function(c){ if (!S.door && c[0]) S.door = c[0]; if (c[1] && !S.cfg.school) S.cfg = c[1]; return r; }); })
      .then(function(r){ if (r[1]) { S.remember = localStorage.getItem('zyr_keep')==='1'; return enter(r[1]).then(watchList).catch(function(e){ if (e && e.code !== 'unavailable') return logout(); }); } return wipeBoxes(); });
  }
  function openDoor(code){
    if (DEMO) return Promise.resolve();
    return signIn(doorApp, 'door', code).then(watchDoor);
  }
  function enter(user){
    if (user.email === 'admin'+DOM) { S.me = {uid:user.uid, sid:null, adm:true, root:true}; if (!doorApp.auth().currentUser) rootDoor(); return Promise.resolve(); }
    var c = S.remember && localStorage.getItem('zyr_me');
    if (c) { c = JSON.parse(c); if (c.uid === user.uid) { S.me = c; box(c.sid); db(main).collection('zyr_users').doc(user.uid).get().then(function(d){ if (!d.exists) return logout(); setMe(user,d); emit('box'); },function(){}); return Promise.resolve(); } }
    return db(main).collection('zyr_users').doc(user.uid).get().then(function(d){ if (!d.exists) throw {code:'gone'}; setMe(user,d); box(S.me.sid); });
  }
  /* قائمة معلمات المدرسة: سجل واحد، يُحفظ على جهاز صاحبته ليعمل بلا إنترنت */
  var stopList;
  function watchList(){
    if (DEMO) { S.list = Demo.list; return; }
    if (stopList) stopList(); var me = S.me;
    if (S.remember) kget('box:~list').then(function(l){ if (l && S.me === me && !S.list.length) { S.list = l; emit('list'); } });
    stopList = db(main).collection('zyr_cfg').doc('teachers').onSnapshot(function(d){ if (d.metadata.fromCache && !d.exists) return; S.list = (d.data()||{}).l || []; if (S.remember) kset('box:~list', S.list); emit('list'); }, function(e){ console.warn('list', e.code); });
  }
  function saveList(l){ if (DEMO) { S.list = Demo.list = l; return Promise.resolve(); } return db(main).collection('zyr_cfg').doc('teachers').set({l:l}).then(function(){ S.list = l; }); }
  function setMe(u,d){ var v=d.data(); S.me={uid:u.uid, sid:v.sid, adm:!!v.adm}; if (S.remember) localStorage.setItem('zyr_me', JSON.stringify(S.me)); }
  function rootDoor(){ var keep = doorApp; doorApp = main; watchDoor(); doorApp = keep; }
  function login(who, code, remember){
    if (DEMO) { if (clean(code) !== Demo.code) return Promise.reject({code:'auth/wrong-password'}); S.me = who==='admin' ? {uid:'r',sid:null,adm:true,root:true} : Demo.user(who); if (S.me.sid) box(S.me.sid); watchList(); return Promise.resolve(); }
    S.remember = !!remember; localStorage.setItem('zyr_keep', remember?'1':'0');
    var P = firebase.auth.Auth.Persistence;
    return main.auth().setPersistence(remember ? P.LOCAL : P.SESSION)
      .then(function(){ return signIn(main, who==='admin'?'admin':one(who).em, code); })
      .then(function(r){ S.tmpCode = clean(code); return enter(r.user); }).then(watchList);
  }
  function logout(){
    Object.keys(S.boxes).forEach(function(k){ if (S.boxes[k].stop) S.boxes[k].stop(); clearTimeout(S.boxes[k].kt); });
    if (stopList) { stopList(); stopList = null; }
    S.boxes = {}; S.me = null; S.tmpCode = ''; S.list = []; localStorage.removeItem('zyr_me');
    if (DEMO) { emit('out'); return Promise.resolve(); }
    return main.auth().signOut().then(wipeBoxes).then(function(){ emit('out'); });
  }
  function pending(){ var b = S.me && S.boxes[S.me.sid]; return b ? Object.keys(b.pend).length : 0; }

  /* ---- الإدارة ---- */
  function newAccount(em, code){
    var a = mk('mk'+Date.now());
    return a.auth().setPersistence('none').then(function(){ return a.auth().createUserWithEmailAndPassword(em+DOM, digits(code)); })
      .then(function(r){ var id=r.user.uid; return a.auth().signOut().then(function(){ return a.delete(); }).then(function(){ return id; }); }, function(e){ a.delete(); throw e; });
  }
  /* الرمز الجديد = حساب جديد يرث الصندوق نفسه، فلا يلزم معرفة الرمز القديم */
  function saveStaff(p, code){
    var cur = p.sid && one(p.sid), sid = p.sid || 's'+rid(9);
    var v = {name:p.name, title:p.title, photo:p.photo||'', adm:!!p.adm, ord:p.ord!=null?p.ord:(cur&&cur.ord!=null?cur.ord:(S.door||[]).length), lead:!!p.lead, tmp:code?true:!!(cur&&cur.tmp)};
    if (DEMO) { if (cur) Object.assign(cur, v); else S.door.push(Object.assign({sid:sid},v)); emit('door'); return Promise.resolve(sid); }
    var em = cur && !code ? cur.em : 's'+rid(11);
    return (cur && !code ? Promise.resolve(cur.uid) : newAccount(em, code)).then(function(uid){
      var B = db(main).batch(); v.uid = uid; v.em = em;
      if (cur && cur.uid !== uid) B.delete(db(main).collection('zyr_users').doc(cur.uid));
      B.set(db(main).collection('zyr_users').doc(uid), {sid:sid, adm:v.adm});
      B.set(db(main).collection('zyr_door').doc(sid), v);
      return B.commit().then(function(){ return sid; });
    });
  }
  function dropStaff(sid){
    var c = one(sid); if (DEMO) { S.door.splice(S.door.indexOf(c),1); emit('door'); return Promise.resolve(); }
    var B = db(main).batch(); B.delete(db(main).collection('zyr_users').doc(c.uid)); B.delete(db(main).collection('zyr_door').doc(sid)); return B.commit();
  }
  function savePhoto(photo){ if (DEMO) { one(S.me.sid).photo = photo; emit('door'); return Promise.resolve(); } return db(main).collection('zyr_door').doc(S.me.sid).update({photo:photo}); }
  function saveCfg(p){ Object.assign(S.cfg, p); if (DEMO) { emit('door'); return Promise.resolve(); } return db(main).collection('zyr_cfg').doc('main').set(p,{merge:true}); }
  function changeCode(old, nw){
    if (DEMO) return Promise.resolve();
    var u = main.auth().currentUser;
    return u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, digits(old))).then(function(){ return u.updatePassword(clean(nw)); });
  }
  /* الدخول الأول برمز الإدارة المؤقت: تختار رمزها، فلا يعرفه بعدها أحد */
  function pickCode(nw){
    nw = clean(nw); if (nw === S.tmpCode) return Promise.reject({msg:'اختاري رمزًا غير الرمز المؤقت.'});
    return main.auth().currentUser.updatePassword(nw).then(function(){ return db(main).collection('zyr_door').doc(S.me.sid).update({tmp:false}); })
      .then(function(){ var d = one(S.me.sid); if (d) d.tmp = false; return kset('door', S.door); });
  }
  function changeDoor(old, nw){
    if (DEMO) return Promise.resolve();
    var a = mk('dr'+Date.now());
    return a.auth().setPersistence('none').then(function(){ return a.auth().signInWithEmailAndPassword('door'+DOM, digits(old)); }).then(function(r){ return r.user.updatePassword(digits(nw)); }).then(function(){ a.delete(); }, function(e){ a.delete(); throw e; });
  }
  return {S:S, start:start, openDoor:openDoor, login:login, logout:logout, box:box, put:put, flush:flush, pending:pending, one:one, rid:rid, digits:digits, thisYear:thisYear,
    saveStaff:saveStaff, dropStaff:dropStaff, savePhoto:savePhoto, saveCfg:saveCfg, saveList:saveList, changeCode:changeCode, pickCode:pickCode, changeDoor:changeDoor};
})();
