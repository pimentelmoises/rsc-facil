// Mude o número da versão sempre que fizer uma grande atualização (ex: v2, v3, v4)
const CACHE_NAME = 'rsc-facil-v4'; 

const urlsToCache = [
    './',
    './index.html',
    './manifest.json',
    './icon-192.png',
    './icon-512.png'
];

// Instala o Service Worker e força ele a assumir o controle imediatamente
self.addEventListener('install', event => {
    self.skipWaiting(); 
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(urlsToCache);
        })
    );
});

// Ativa e apaga os caches de versões antigas (ex: apaga o v1 quando o v2 entra)
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

// Estratégia "Network First" (Tenta a internet primeiro. Se falhar/estiver offline, usa o Cache)
self.addEventListener('fetch', event => {
    event.respondWith(
        fetch(event.request)
            .then(response => {
                // Se a rede funcionou, atualiza o cache com o arquivo mais novo
                const responseClone = response.clone();
                caches.open(CACHE_NAME).then(cache => {
                    cache.put(event.request, responseClone);
                });
                return response;
            })
            .catch(() => {
                // Se estiver sem internet, busca no cache
                return caches.match(event.request);
            })
    );
});
