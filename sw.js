// Guarda la página en el celular para que abra sin internet.
// Si cambiás los archivos, subí la versión: cambiá V (cafe-v2, cafe-v3...).
const V = "cafe-v1";
const ARCHIVOS = ["./", "index.html", "supabase.js", "manifest.webmanifest", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Primero lo guardado (rápido, funciona sin señal) y en segundo plano se actualiza.
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if(r.method !== "GET" || u.origin !== location.origin) return;   // Supabase no pasa por aquí
  e.respondWith((async () => {
    const guardado = await caches.match(r, {ignoreSearch: true});
    const red = fetch(r).then(res => {
      if(res.ok){ const copia = res.clone(); caches.open(V).then(c => c.put(r, copia)); }
      return res;
    });
    if(guardado){ red.catch(() => {}); return guardado; }
    try { return await red; }
    catch { return (r.mode === "navigate" && await caches.match("index.html")) || Response.error(); }
  })());
});
