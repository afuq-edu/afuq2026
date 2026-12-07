/* منصة أصيلة لحفظ وتحليل المواد الأساسية: يعمل دون اتصال (البيانات نفسها تحفظها Firestore على الجهاز وتُرفع عند الاتصال) */
var V='acore-v2';
var CORE=['./','index.html','theme.css','app.css','js/core.js','js/charts.js','js/app.js','js/reports.js','js/admin.js','js/life.js','life.css','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(CORE)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V&&x.indexOf('acore-')===0}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);
  var same=u.origin===location.origin,fresh=same&&(r.mode==='navigate'||/\.(html|js|css|webmanifest)$/.test(u.pathname))&&u.pathname.indexOf('/vendor/')<0;
  if(fresh){e.respondWith(fetch(r).then(function(res){if(res.ok){var c=res.clone();caches.open(V).then(function(x){x.put(r,c)})}return res}).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(m){return m||caches.match('index.html')})}));return}
  if(same||/(fonts\.(googleapis|gstatic)\.com|www\.gstatic\.com)$/.test(u.hostname)){e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){if(res.ok||res.type==='opaque'){var c=res.clone();caches.open(V).then(function(x){x.put(r,c)})}return res})}))}
});
