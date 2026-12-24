/* الديوان: عمل دون اتصال + استقبال إشعارات Claude (Web Push) */
var V='diwan-v11';
var CORE=['./','index.html','app.css','app.js','manifest.webmanifest','icons/icon-192.png','icons/badge-96.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(CORE)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V&&x.indexOf('diwan-')===0}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);
  var same=u.origin===location.origin;
  if(same&&(r.mode==='navigate'||/\.(html|js|css|webmanifest)$/.test(u.pathname))){e.respondWith(fetch(r).then(function(res){if(res.ok){var c=res.clone();caches.open(V).then(function(x){x.put(r,c)})}return res}).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(m){return m||caches.match('index.html')})}));return}
  if(same||/(fonts\.(googleapis|gstatic)\.com|www\.gstatic\.com)$/.test(u.hostname)){e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){if(res.ok||res.type==='opaque'){var c=res.clone();caches.open(V).then(function(x){x.put(r,c)})}return res})}))}
});
self.addEventListener('push',function(e){
  var d={};try{d=e.data?e.data.json():{}}catch(x){d={title:'الديوان',body:e.data?e.data.text():''}}
  var p=self.registration.showNotification(d.title||'الديوان',{body:d.body||'',icon:'icons/icon-192.png',badge:'icons/badge-96.png',dir:'rtl',lang:'ar',tag:d.id||undefined,renotify:!!d.id,requireInteraction:!!d.pri,vibrate:[60,40,60],data:{id:d.id||''}});
  var b=self.navigator&&self.navigator.setAppBadge?self.navigator.setAppBadge().catch(function(){}):null;
  e.waitUntil(Promise.all([p,b]));
});
self.addEventListener('notificationclick',function(e){e.notification.close();var id=(e.notification.data||{}).id||'';var url='./'+(id?'#/item/'+encodeURIComponent(id):'');
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){for(var i=0;i<cs.length;i++){if('focus' in cs[i]){if(id)cs[i].postMessage({open:id});return cs[i].focus()}}return self.clients.openWindow(url)}))});
