const CACHE_NAME = 'tucao-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon.svg'
];

// 安装：缓存核心资源
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// 激活：清理旧缓存
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// 请求策略：网络优先，失败用缓存
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // API 请求不缓存
  if (url.hostname === 'api.jsonbin.io') return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        // 缓存成功的响应
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
