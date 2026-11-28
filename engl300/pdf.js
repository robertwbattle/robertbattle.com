(function () {
  // The PDF travels inside the encrypted page as base64 text and is turned back into a file once the page is decrypted
  var data = atob(document.getElementById("pdf-data").textContent.trim());
  var bytes = new Uint8Array(data.length);
  for (var i = 0; i < data.length; i++) bytes[i] = data.charCodeAt(i);
  var blob = new Blob([bytes], { type: "application/pdf" });
  var view = document.getElementById("pdf-view");
  var name = view.getAttribute("data-filename");

  // Fallback: a blob URL works everywhere, but the viewer's download button names the file after the blob's random id
  function useBlob() {
    view.src = URL.createObjectURL(blob);
  }

  if (!("serviceWorker" in navigator) || !window.caches) return useBlob();

  // pdf-sw.js serves the decrypted file at engl300/pdf/<name>, so the viewer suggests that name when downloading.
  // The copy lives in this browser's cache only while the page is open.
  var url = new URL("pdf/" + name, location.href).href;
  var cache = "engl300-pdf";
  navigator.serviceWorker
    .register("pdf-sw.js")
    .then(function () {
      return navigator.serviceWorker.ready;
    })
    .then(function () {
      return caches.open(cache);
    })
    .then(function (store) {
      return store.put(
        url,
        new Response(blob, {
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": 'inline; filename="' + name + '"'
          }
        })
      );
    })
    .then(function () {
      view.src = url;
      addEventListener("pagehide", function () {
        caches.open(cache).then(function (store) {
          store.delete(url);
        });
      });
    }, useBlob);
})();
