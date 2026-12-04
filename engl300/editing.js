(function () {
  var panel = document.querySelector(".comparison");
  var links = document.querySelectorAll(".links a");
  var shown = null;

  // The last comparison stays until another highlight or tab is chosen, or the panel is closed
  function show(edit) {
    if (edit === shown) return;
    if (shown) shown.hidden = true;
    if (edit) edit.hidden = false;
    panel.classList.toggle("empty", !edit);
    panel.scrollTop = 0;
    shown = edit;
  }

  // On narrow screens the panel sits over the document: moves the highlight above it
  function uncover(spot) {
    var box = spot.getBoundingClientRect();
    var over = panel.getBoundingClientRect();
    // Near the top of the document the panel starts lower and rises to this point as the page scrolls
    var top = Math.min(over.top, window.innerHeight - over.height);
    if (over.left < box.right && box.bottom > top) window.scrollBy(0, box.bottom - top + 8);
  }

  document.querySelectorAll(".edit").forEach(function (spot) {
    var edit = document.getElementById("edit-" + spot.dataset.edit);
    var timer;
    // Waits for the pointer to pause, which keeps highlights crossed on the way to the panel from replacing its text
    ["mouseenter", "mousemove"].forEach(function (type) {
      spot.addEventListener(type, function () {
        clearTimeout(timer);
        timer = setTimeout(show, 80, edit);
      });
    });
    spot.addEventListener("mouseleave", function () {
      clearTimeout(timer);
    });
    spot.addEventListener("click", function () {
      show(edit);
      uncover(spot);
    });
    // Keyboard only: opening on a press would put the panel under the finger before the click lands
    spot.addEventListener("focus", function () {
      if (!spot.matches(":focus-visible")) return;
      show(edit);
      uncover(spot);
    });
  });

  // Highlights are only a few pixels tall on phones: a tap beside one chooses the nearest
  document.querySelectorAll(".page").forEach(function (page) {
    page.addEventListener("click", function (e) {
      if (e.target.classList.contains("edit")) return;
      var nearest = null;
      var least = 12;
      page.querySelectorAll(".edit").forEach(function (spot) {
        var box = spot.getBoundingClientRect();
        var x = Math.max(box.left - e.clientX, 0, e.clientX - box.right);
        var y = Math.max(box.top - e.clientY, 0, e.clientY - box.bottom);
        var distance = Math.hypot(x, y);
        if (distance <= least) {
          least = distance;
          nearest = spot;
        }
      });
      if (nearest) nearest.click();
    });
  });

  panel.querySelector("button").addEventListener("click", function () {
    show(null);
  });

  // The address names the open tab, which makes links, reloading, and the back button work
  function open() {
    var current = links[0];
    links.forEach(function (link) {
      if (link.hash === location.hash) current = link;
    });
    links.forEach(function (link) {
      if (link === current) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
    document.querySelectorAll("[data-tab]").forEach(function (part) {
      part.hidden = "#" + part.dataset.tab !== current.hash;
    });
    show(null);
  }

  window.addEventListener("hashchange", open);
  open();
})();
