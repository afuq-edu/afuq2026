/* المنصة تفتح دون إنترنت؛ والبيانات يزامنها sync.js */
var V='urwah-v1',A='assets/';
var CORE=['./','sync.js','sync.css','manifest.webmanifest','icons/icon-192.png',A+'index-DGMTzRAj.js',A+'index-BUkxW-zn.css',A+'html2canvas-Dz0IaZ2-.js',A+'purify.es-tjoRqKlB.js',A+'index.es-DEkuVamw.js',A+'aistudio/ce5ac305-0cf4-4076-b8e3-d3879b6d88db_d14b342f.jpeg'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(CORE.map(function(u){return new Request(u,{cache:'reload'});}));}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V&&x.indexOf('urwah-')===0;}).map(function(x){return caches.delete(x);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){var r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  var font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(u.origin!==location.origin&&!font)return;
  function put(res){if(res.ok||res.type==='opaque'){var c=res.clone();caches.open(V).then(function(x){x.put(r,c);});}return res;}
  if(font){e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(put);}));return;}
  e.respondWith(fetch(r).then(put).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(m){return m||(r.mode==='navigate'?caches.match('./'):Response.error());});}));});
