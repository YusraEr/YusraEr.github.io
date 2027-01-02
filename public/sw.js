// Pencabut service worker situs lama: hapus cache-nya, cabut diri, lalu muat ulang tab yang masih memakai versi lama.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const nama of await caches.keys()) if (nama.startsWith("portfolio-cache-")) await caches.delete(nama);
  await self.registration.unregister();
  for (const tab of await self.clients.matchAll({ type: "window" })) tab.navigate(tab.url);
})()));
