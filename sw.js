const CACHE_NAME = 'offline-alarm-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './alarm1.mp3',
  './alarm2.mp3',
  './alarm3.mp3'
];

// تثبيت وتخزين كل الملفات والنغمات
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // نستخدم addAll مع تجاهل أي ملف صوتي ناقص عشان مايعطلش التثبيت
      return Promise.allSettled(
        ASSETS_TO_CACHE.map(url => cache.add(url))
      );
    })
  );
  self.skipWaiting();
});

// تفعيل الكاش الجديد ومسح القديم
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// جلب الملفات من الكاش أولاً (أوفلاين 100%)
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      return cachedResponse || fetch(event.request);
    })
  );
});

// فتح التطبيق عند الضغط على الإشعار
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then((clientList) => {
      if (clientList.length > 0) {
        return clientList[0].focus();
      }
      return clients.openWindow('./index.html');
    })
  );
});
