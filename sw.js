// 우리 집 찾기 - 앱 설치용 서비스 워커
// 화면 파일은 항상 인터넷에서 새로 받고(최신 버전 유지), 연결이 끊겼을 때만 저장해 둔 것을 씁니다.
// 매물 데이터(Apps Script 요청)는 건드리지 않습니다.
var CACHE = 'woorizip-v1';

self.addEventListener('install', function () { self.skipWaiting(); });

self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  var ours = url.origin === self.location.origin;
  var fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!ours && !fonts) return;
  event.respondWith(fetch(req).then(function (res) {
    if (res.ok || res.type === 'opaque') {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
    }
    return res;
  }).catch(function () {
    return caches.match(req).then(function (hit) {
      if (hit) return hit;
      if (req.mode !== 'navigate') return Response.error();
      return caches.match('./').then(function (page) { return page || Response.error(); });
    });
  }));
});
