// There is no offline mode any more. A browser that opened an earlier version still has the service
// worker of that time, and only what it finds here can replace it: if this file were deleted, the old
// one would stay. This one deletes the copies that the old one kept and then removes itself.

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => event.waitUntil(leave()));

async function leave() {
  // Other applications can share the address, and their copies are not ours to delete
  const names = (await caches.keys()).filter((name) => name.startsWith('pointer-quest-'));
  await Promise.all(names.map((name) => caches.delete(name)));
  await self.registration.unregister();

  // The open pages can come from those copies, and the files that they have not loaded yet are gone.
  // Their address goes without the fragment (#main-content). With it, the standard asks for a jump
  // inside the page that is already open, and only Chromium loads it again
  for (const page of await self.clients.matchAll({ type: 'window' })) {
    page.navigate(page.url.split('#')[0]);
  }
}
