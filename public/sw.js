// Offline support. Pages and scripts are fetched from the network first (so a deploy shows up straight
// away) and fall back to the copy kept here when there's no signal. The API is never cached: offline
// reveal pages come from a copy the page itself saves for signed-in people.
const CACHE = "wichtle-v1";

// Everything in public/ except this file. test/sw.test.mjs checks the list stays complete.
const SHELL = [
  "/index.html", "/new.html", "/event.html", "/admin.html", "/login.html", "/account.html", "/site-admin.html", "/privacy.html",
  "/app.js", "/home.js", "/create.js", "/event.js", "/admin.js", "/login.js", "/account.js", "/site-admin.js", "/privacy.js",
  "/style.css", "/manifest.webmanifest", "/vendor/qrcode.js",
  "/fonts/instrument-serif.woff2", "/fonts/instrument-serif-italic.woff2", "/fonts/inter-tight.woff2", "/fonts/caveat.woff2", "/fonts/LICENSES.txt",
  "/icons/icon-192.png", "/icons/icon-512.png", "/icons/icon-maskable-512.png", "/icons/apple-touch-icon.png",
];

// The same rewrites as netlify.toml, so /e/abc can be served from the cached event.html.
function pageFor(pathname) {
  if (/^\/e\/[^/]+\/admin\/?$/.test(pathname)) return "/admin.html";
  if (/^\/e\/[^/]+\/?$/.test(pathname)) return "/event.html";
  if (pathname === "/") return "/index.html";
  const m = pathname.match(/^\/(new|login|account|site-admin|privacy)\/?$/);
  return m ? `/${m[1]}.html` : pathname;
}

// Browsers refuse to show a page from a redirected response, and hosts may redirect /page.html to
// /page, so store a plain copy.
const plain = async (res) => (res.redirected ? new Response(await res.blob(), { status: res.status, headers: res.headers }) : res);

if (typeof self !== "undefined" && "registration" in self) {
  self.addEventListener("install", (event) => {
    event.waitUntil(
      caches.open(CACHE)
        .then((c) => Promise.all(SHELL.map(async (path) => {
          const res = await fetch(path, { cache: "reload" });
          if (res.ok) await c.put(path, await plain(res));
        })))
        .then(() => self.skipWaiting()),
    );
  });

  self.addEventListener("activate", (event) => {
    event.waitUntil(
      caches.keys()
        .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
        .then(() => self.clients.claim()),
    );
  });

  self.addEventListener("fetch", (event) => {
    const req = event.request;
    const url = new URL(req.url);
    if (req.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
    const key = pageFor(url.pathname);
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            event.waitUntil(plain(copy).then((r) => caches.open(CACHE).then((c) => c.put(key, r))));
          }
          return res;
        })
        .catch(async () => (await caches.match(key)) ?? Response.error()),
    );
  });
}
