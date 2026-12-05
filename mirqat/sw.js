var V='mirqat-v1';
var CORE=['./','index.html','style.css','app.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png',
'data/g5.js','data/g6.js','data/g7.js','data/g8.js','data/g9.js','data/g10.js','data/g11.js','data/g12.js','data/library.js'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(CORE)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);
  var same=u.origin===location.origin,fresh=same&&(r.mode==='navigate'||/\.(html|js|css)$/.test(u.pathname));
  if(fresh){e.respondWith(fetch(r).then(function(res){var c=res.clone();caches.open(V).then(function(x){x.put(r,c)});return res}).catch(function(){return caches.match(r).then(function(m){return m||caches.match('index.html')})}));return}
  if(same||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){if(res.ok||res.type==='opaque'){var c=res.clone();caches.open(V).then(function(x){x.put(r,c)})}return res})}))}
});
