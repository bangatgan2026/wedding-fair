/* 전국 웨딩박람회 가이드 서비스워커 — 정적 파일만 network-first, 실패 시 캐시 */
const CACHE = "wedding-sw-v1";

self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener("fetch", function (e) {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  const isStatic = url.pathname === "/" || /\.(html|css|js|png|jpg|jpeg|webp|svg|webmanifest|json)$/i.test(url.pathname);
  if (!isStatic) return;
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () { return caches.match(req); })
  );
});
