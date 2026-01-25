// Service Worker for Compliance Document Reader
// BUMP THIS VERSION when you deploy changes!
const CACHE_NAME = 'compliance-reader-v2';

// Use relative paths for GitHub Pages compatibility
const STATIC_ASSETS = [
    './',
    './index.html',
    './css/styles.css',
    './js/storage.js',
    './js/app.js',
    './manifest.json',
    'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Source+Sans+3:wght@300;400;500;600&display=swap'
];

const CDN_ASSETS = [
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/fabric.js/5.3.1/fabric.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                return cache.addAll(STATIC_ASSETS)
                    .then(() => {
                        return Promise.allSettled(
                            CDN_ASSETS.map(url => 
                                cache.add(url).catch(err => {
                                    console.log('Could not cache:', url);
                                })
                            )
                        );
                    });
            })
            .then(() => self.skipWaiting())
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames
                        .filter((name) => name !== CACHE_NAME)
                        .map((name) => caches.delete(name))
                );
            })
            .then(() => self.clients.claim())
    );
});

// Fetch event - NETWORK-FIRST for app shell, cache-first for others
self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;
    if (!event.request.url.startsWith('http')) return;

    const url = new URL(event.request.url);
    
    // Check if this is an app shell file (HTML, JS, CSS)
    const isAppShell =
        url.pathname.endsWith('/') ||
        url.pathname.endsWith('/index.html') ||
        url.pathname.endsWith('index.html') ||
        url.pathname.endsWith('/js/app.js') ||
        url.pathname.endsWith('/js/storage.js') ||
        url.pathname.endsWith('/css/styles.css') ||
        url.pathname.endsWith('/manifest.json') ||
        url.pathname.endsWith('.js') ||
        url.pathname.endsWith('.css') ||
        url.pathname.endsWith('.html');

    if (isAppShell) {
        // NETWORK-FIRST: Always try to get fresh version, fall back to cache
        event.respondWith(
            fetch(event.request)
                .then((response) => {
                    // Cache the fresh response
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
                    return response;
                })
                .catch(() => {
                    // Network failed, try cache
                    return caches.match(event.request);
                })
        );
        return;
    }

    // CACHE-FIRST for everything else (images, fonts, CDN libs)
    event.respondWith(
        caches.match(event.request)
            .then((cachedResponse) => {
                if (cachedResponse) {
                    return cachedResponse;
                }

                return fetch(event.request)
                    .then((response) => {
                        if (!response || response.status !== 200) {
                            return response;
                        }

                        const responseToCache = response.clone();
                        caches.open(CACHE_NAME)
                            .then((cache) => {
                                cache.put(event.request, responseToCache);
                            });

                        return response;
                    })
                    .catch(() => {
                        // Offline fallback for HTML
                        if (event.request.headers.get('accept')?.includes('text/html')) {
                            return caches.match('./index.html');
                        }
                    });
            })
    );
});
