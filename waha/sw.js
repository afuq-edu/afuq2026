/* منصة أعمال المعلم الأول: تعمل دون اتصال (Firestore تحفظ على الجهاز وترفع عند الاتصال) */
var V='waha-v7';
var CORE=['./','index.html','app.css','js/icons.js','js/schema.js','js/charts.js','js/core.js','js/views.js','js/survey.js','js/reports.js','js/demo.js','js/tests.js','js/life.js','js/myeval.js','js/followups.js','js/waha.js','js/tatweer.js', 'js/istimara.js','js/app.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','img/logo-school.png','img/logo-mark.png','img/logo-moe.png','img/logo-2040.png','img/hero.jpg','img/hero-sm.jpg','img/science.jpg','img/desk.jpg','vendor/qrcode.js'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(CORE)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V&&x.indexOf('waha-')===0}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);
  var same=u.origin===location.origin,fresh=same&&(r.mode==='navigate'||/\.(html|js|css|webmanifest)$/.test(u.pathname))&&u.pathname.indexOf('/vendor/')<0;
  if(fresh){e.respondWith(fetch(r).then(function(res){if(res.ok){var c=res.clone();caches.open(V).then(function(x){x.put(r,c)})}return res}).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(m){return m||caches.match('index.html')})}));return}
  if(same||/(fonts\.(googleapis|gstatic)\.com|www\.gstatic\.com)$/.test(u.hostname)){e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){if(res.ok||res.type==='opaque'){var c=res.clone();caches.open(V).then(function(x){x.put(r,c)})}return res})}))}
});
self.addEventListener('notificationclick',function(e){e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(function(cs){for(var i=0;i<cs.length;i++){if('focus' in cs[i])return cs[i].focus()}return self.clients.openWindow('./#/center')}))});
