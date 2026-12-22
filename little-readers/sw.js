/* Little Readers: يحفظ واجهة المنصة للعمل السريع، والصوت يُطلب من الشبكة (حتى يعمل التقديم داخل الملف) */
var V = 'lr-art-v2';
var SHELL = ['./', 'index.html', 'css/app.css', 'js/data.js', 'js/voice.js', 'js/core.js', 'js/art.js', 'js/reader.js', 'js/student.js', 'js/teacher.js', 'js/parent.js', 'js/main.js', 'manifest.webmanifest', 'icons/icon-192.png', 'art/readers-mobile.webp', 'art/readers.webp', 'art/interface/student.webp', 'art/interface/parent.webp', 'art/interface/teacher.webp'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('lr-') === 0 && x !== V; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf('/audio/') >= 0) return;
  e.respondWith(fetch(e.request).then(function (r) { if (r.ok) { var c = r.clone(); caches.open(V).then(function (x) { x.put(e.request, c); }); } return r; }).catch(function () { return caches.match(e.request, {ignoreSearch: true}); }));
});
