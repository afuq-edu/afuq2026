/* الزيارات الإشرافية: الواجهة تعمل دون اتصال، والسجلات يحفظها store.js */
var V='ziyarat-v1';
var CORE=['./','index.html','app.css','js/forms.js','js/ui.js','js/demo.js','js/store.js','js/print.js','js/app.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/mark.svg','img/palm.svg','img/lattice.svg','img/arch.svg','img/bloom.svg','img/plaster.svg','img/frieze.svg'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(CORE)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V&&x.indexOf('ziyarat-')===0}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);
  var same=u.origin===location.origin,fresh=same&&(r.mode==='navigate'||/\.(html|js|css|webmanifest)$/.test(u.pathname))&&u.pathname.indexOf('/vendor/')<0;
  if(fresh){e.respondWith(fetch(r).then(function(res){if(res.ok){var c=res.clone();caches.open(V).then(function(x){x.put(r,c)})}return res}).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(m){return m||caches.match('index.html')})}));return}
  if(same||/(fonts\.(googleapis|gstatic)\.com|www\.gstatic\.com)$/.test(u.hostname)){e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){if(res.ok||res.type==='opaque'){var c=res.clone();caches.open(V).then(function(x){x.put(r,c)})}return res})}))}
});
