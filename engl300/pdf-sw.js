// Serves the decrypted PDFs that pdf.js puts in the cache, so the viewer loads them from a real path with a readable file name.
// Nothing is fetched from the network: the PDFs exist only inside the encrypted pages.

self.addEventListener("install", function () {
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", function (event) {
  var path = new URL(event.request.url).pathname;
  if (path.indexOf("/engl300/pdf/") === -1) return;
  event.respondWith(
    caches.open("engl300-pdf").then(function (store) {
      return store.match(event.request).then(function (response) {
        return response || new Response("Reopen the page to view this PDF.", { status: 404 });
      });
    })
  );
});
