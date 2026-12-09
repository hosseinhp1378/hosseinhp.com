// Retires the service worker the old Flutter site registered at this path.
// When a returning visitor's browser checks it for updates, this version
// installs, clears the old caches, unregisters itself and reloads open tabs
// onto the new site. Keep it for a few months after the cutover.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) await caches.delete(key);
      await self.registration.unregister();
      for (const client of await self.clients.matchAll({ type: "window" })) client.navigate(client.url);
    })(),
  );
});
