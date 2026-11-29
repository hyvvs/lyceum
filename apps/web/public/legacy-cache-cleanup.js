/* Once during browser SW activation, retire only the old Lyceum Cache Storage
 * names. Do not touch OPFS, IndexedDB, unrelated origin caches or current
 * Workbox revisioned precaches. */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) =>
            /^lyceum-(?:precache|old-shell|deprecated-shell|offline-shell)(?:-|$)/.test(name),
          )
          .map((name) => caches.delete(name)),
      );
    })(),
  );
});
