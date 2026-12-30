const VERSION = "guardianes-5.10.1-r01";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./juego.css",
  "./art/portada.webp",
  "./art/reinos.webp",
  "./audio/batalla.mp3",
  "./art/titulo.webp",
  "./art/icon-192.png",
  "./art/icon-512.png",
  "./art/ines.webp",
  "./art/retratos.webp",
  "./art/rangos.webp",
  "./art/criaturas.webp",
  "./art/cielo.webp",
  ...Array.from({ length: 8 }, (_, i) => "./art/city/tile" + i + ".webp"),
  "./fonts/lora.woff",
  "./fonts/nunito.woff",
  "./lib/three.module.min.js",
  "./lib/three.core.min.js",
  "./audio/fx.mp3",
  "./audio/lumaria.mp3",
  ...[
    "actors",
    "atlas",
    "realms",
    "journey",
    "lands",
    "city",
    "metropolis",
    "urban",
    "models",
    "app",
    "data",
    "game",
    "guide",
    "icons",
    "places",
    "shapes",
    "sound",
    "view",
  ].map((x) => "./src/" + x + ".js"),
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const c = await caches.open(VERSION);
      await c.addAll(ASSETS.map((p) => new Request(p, { cache: "reload" })));
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (let k of await caches.keys())
        if (/^guardianes-[1-5]\./.test(k) && k !== VERSION)
          await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope))
    return;
  e.respondWith(
    (async () => {
      const c = await caches.open(VERSION);
      // Only our immutable public assets are in this cache. Media requests can
      // change Accept-Encoding when seeking on GitHub Pages.
      const file = await c.match(req, { ignoreSearch: true, ignoreVary: true });
      if (!file) return fetch(req);
      // Safari and mobile Chromium can request media in byte ranges even when offline.
      const range = req.headers.get("range")?.match(/^bytes=(\d+)-(\d*)$/);
      if (!range) return file;
      const data = await file.arrayBuffer(),
        a = Number(range[1]),
        z = range[2]
          ? Math.min(data.byteLength - 1, +range[2])
          : data.byteLength - 1;
      if (a > z)
        return new Response(null, {
          status: 416,
          headers: { "Content-Range": "bytes */" + data.byteLength },
        });
      return new Response(data.slice(a, z + 1), {
        status: 206,
        headers: {
          "Content-Type": req.url.includes(".mp3")
            ? "audio/mpeg"
            : file.headers.get("content-type"),
          "Content-Range": `bytes ${a}-${z}/${data.byteLength}`,
          "Content-Length": String(z - a + 1),
          "Accept-Ranges": "bytes",
        },
      });
    })(),
  );
});
