/* S&R Lab · IRB 커맨드 센터 — PWA 정적 셸 Service Worker
 *
 * - GitHub Pages 의 정적 파일(index.html·manifest·아이콘)만 캐시한다.
 * - Apps Script(/exec) API 요청은 외부 출처라 fetch 핸들러에서 그대로 통과시킨다
 *   (로그인·연구 데이터 응답을 절대 캐시하지 않는다).
 * - 화면(index.html)은 네트워크 우선 → 배포 직후에도 옛 화면이 남지 않고,
 *   오프라인일 때만 마지막 셸로 폴백한다(로그인은 네트워크가 필요하므로 잠금 화면까지).
 * - 새 배포(sw.js 의 VERSION 변경) 시 skipWaiting + clients.claim 으로 즉시 교체한다.
 */
var VERSION = '2026-12-01a';
var PREFIX = 'irb-command-center-';
var CACHE = PREFIX + VERSION;
var BASE = self.location.pathname.replace(/sw\.js$/, '');   /* 예: /irb-command-center/ */
var SHELL = [
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './icon-180.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      /* HTTP 캐시에 남은 옛 파일을 피하려고 cache:'reload' 로 받는다 */
      return Promise.all(SHELL.map(function (url) {
        return fetch(new Request(url, { cache: 'reload' })).then(function (res) {
          if (res && res.ok) return cache.put(url, res);
        }).catch(function () { /* 오프라인 설치 등은 무시하고 진행 */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE && k.indexOf(PREFIX) === 0) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function putInCache(request, response) {
  var copy = response.clone();
  caches.open(CACHE).then(function (c) { c.put(request, copy); }).catch(function () {});
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }

  /* 외부 출처(Apps Script API 등)는 건드리지 않는다 — 인증·데이터 응답 캐시 금지 */
  if (url.origin !== self.location.origin) return;
  /* 이 사이트(스코프) 밖 경로도 그대로 통과 */
  if (url.pathname.indexOf(BASE) !== 0) return;

  /* 1) 화면 이동: 네트워크 우선, 실패하면 마지막 셸로 오프라인 폴백 */
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req, { cache: 'reload' }).then(function (res) {
        if (res && res.ok && res.type === 'basic') putInCache('./index.html', res);
        return res;
      }).catch(function () {
        return caches.match('./index.html').then(function (hit) {
          return hit || new Response(
            '<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
            '<title>IRB 커맨드 센터</title><body style="font-family:system-ui;padding:40px;text-align:center;background:#080d18;color:#e8eefb">' +
            '<h1>IRB 커맨드 센터</h1><p style="color:#8fa1c0">오프라인입니다. 연결 후 다시 열어 주세요.</p></body></html>',
            { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          );
        });
      })
    );
    return;
  }

  /* 2) 정적 자산(아이콘·manifest 등): 캐시 먼저 응답하고 뒤에서 갱신 */
  event.respondWith(
    caches.match(req).then(function (hit) {
      var network = fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') putInCache(req, res);
        return res;
      }).catch(function () { return hit || new Response('', { status: 504, statusText: 'Offline' }); });
      return hit || network;
    })
  );
});
