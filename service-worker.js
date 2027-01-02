const CACHE_NAME = "stips-shell-v1";
const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./supabase-config.js",
  "./manifest.webmanifest",
  "./images/sti_shs_necktie_U.jpg",
  "./images/sti_shs_pe_U.jpg",
  "./images/sti_shs_pepants_U.jpg",
  "./images/sti_shs_unif_F.jpg",
  "./images/sti_shs_unif_M.jpg",
  "./images/sti_shs_uniform_F.jpg",
  "./images/sti_washday.jpg",
  "./images/sts_shs_pants_M.jpg",
  "./images/sti_tertiary_blazer.jpg",
  "./images/sti_tertiary_bsitPants.jpg",
  "./images/sti_tertiary_bsitTop.jpg",
  "./images/sti_tertiary_skirtTourism_F.jpg",
  "./images/sti_tertiary_tourismCap_F.jpg",
  "./images/sti_tertiary_tourismTop_F.jpg",
  "./icons/stips-180.png",
  "./icons/stips-192.png",
  "./icons/stips-512.png",
];
const SHELL_URL = new URL("./index.html", self.registration.scope).href;
const SHELL_PATHS = new Set(
  SHELL_ASSETS.map((asset) => new URL(asset, self.registration.scope).pathname),
);

async function networkFirst(request, cacheKey) {
  let response;
  try {
    response = await fetch(request);
  } catch (networkError) {
    const cachedResponse = await caches.match(cacheKey);
    if (cachedResponse) return cachedResponse;
    throw networkError;
  }

  if (response.ok) {
    try {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(cacheKey, response.clone());
    } catch (cacheError) {
      console.error("Could not update the STIPS offline cache:", cacheError);
    }
  }
  return response;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter(
              (cacheName) =>
                cacheName.startsWith("stips-shell-") &&
                cacheName !== CACHE_NAME,
            )
            .map((cacheName) => caches.delete(cacheName)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, SHELL_URL));
    return;
  }

  if (!SHELL_PATHS.has(url.pathname)) return;
  event.respondWith(networkFirst(request, request));
});
