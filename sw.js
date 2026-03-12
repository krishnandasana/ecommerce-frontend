const CACHE_NAME = "shopease-static-v7";
const ASSETS_TO_CACHE = [
    "/",
    "/index.html",
    "/login.html",
    "/cart.html",
    "/product.html",
    "/checkout.html",
    "/styles/main.css",
    "/scripts/app.js",
    "/scripts/auth.js",
    "/scripts/cart.js",
    "/scripts/checkout.js",
    "/scripts/product.js",
    // Google Fonts caching
    "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap"
];

// Install Event
self.addEventListener("install", (event) => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log("Service Worker: Caching Files");
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
});

// Activate Event
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cache) => {
                    if (cache !== CACHE_NAME) {
                        console.log("Service Worker: Clearing Old Cache");
                        return caches.delete(cache);
                    }
                })
            );
        }).then(() => {
            return self.clients.claim();
        })
    );
});

// Fetch Event
self.addEventListener("fetch", (event) => {
    // We only cache GET requests
    if (event.request.method !== "GET") return;

    // Do not intercept or mock fakestore API calls, let the app handle network failure natively
    if (event.request.url.includes("fakestoreapi.com")) {
        return;
    }

    event.respondWith(
        caches.match(event.request, { ignoreSearch: true }).then((response) => {
            // Return cached asset if found, else fetch from network
            return response || fetch(event.request).then((fetchRes) => {
                return fetchRes;
            });
        }).catch(() => {
            return new Response("Offline", { status: 503, statusText: "Offline" });
        })
    );
});
