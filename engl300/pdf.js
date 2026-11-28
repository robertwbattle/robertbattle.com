(function () {
  // The PDF travels inside the encrypted page as base64 text; once decrypted it becomes a local file URL for the viewer and the link.
  // The viewer's own download button names the file after the URL's random id; the link's download attribute gives it a readable name.
  var data = atob(document.getElementById("pdf-data").textContent.trim());
  var bytes = new Uint8Array(data.length);
  for (var i = 0; i < data.length; i++) bytes[i] = data.charCodeAt(i);
  var url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  document.getElementById("pdf-link").href = url;
  document.getElementById("pdf-view").src = url;

  // An earlier version served the PDF through a service worker, which broke the viewer's download button; remove it where it was installed
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.getRegistrations().then(function (registrations) {
      registrations.forEach(function (registration) {
        if (registration.scope.indexOf("/engl300/") !== -1) registration.unregister();
      });
    });
  }
  if (window.caches) caches.delete("engl300-pdf");
})();
