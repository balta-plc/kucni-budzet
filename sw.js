// Offline rad: prvo mreža, a ako nema interneta, zadnja sačuvana verzija.
const C = "budzet-v4";
const CORE = ["./", "index.html", "app.js", "i18n.js", "uvoz.js", "privacy.html", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png", "native.js", "lib/archivo.css", "lib/archivo-latin.woff2", "lib/archivo-latin-ext.woff2", "lib/qrcode.min.js", "lib/pdf.min.js", "lib/pdf.worker.min.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => {
    if (r && (r.ok || r.type === "opaque")) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
