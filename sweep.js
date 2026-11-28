(function () {
  if (!window.CSS || !CSS.highlights) return;
  var highlight = new Highlight();
  CSS.highlights.set("sweep", highlight);

  document.querySelectorAll("h2").forEach(function (h2) {
    // The heading text is wrapped so only hovering the text itself, not the empty width of the heading, colours characters
    var target = document.createElement("span");
    target.append.apply(target, h2.childNodes);
    h2.append(target);
    var text = target.firstChild;
    if (!text || text.nodeType !== 3) return;
    var anchor = null;
    var colored = [];
    var range = null;

    function characterAt(x, y) {
      var r = document.createRange();
      for (var i = 0; i < text.data.length; i++) {
        r.setStart(text, i);
        r.setEnd(text, i + 1);
        var box = r.getBoundingClientRect();
        if (x >= box.left && x < box.right && y >= box.top && y <= box.bottom) return i;
      }
      return null;
    }

    function paint() {
      if (range) highlight.delete(range);
      range = null;
      if (!colored.length) return;
      range = document.createRange();
      range.setStart(text, Math.min.apply(null, colored));
      range.setEnd(text, Math.max.apply(null, colored) + 1);
      highlight.add(range);
    }

    target.addEventListener("mousemove", function (event) {
      var i = characterAt(event.clientX, event.clientY);
      if (i === null) return;
      // The first character touched is the anchor; touched characters stay coloured while within one of it.
      // Reaching two away makes the pointer's character the new anchor and clears anything more than one from it.
      if (anchor === null || Math.abs(i - anchor) >= 2) {
        anchor = i;
        colored = colored.filter(function (k) {
          return Math.abs(k - anchor) <= 1;
        });
      }
      if (colored.indexOf(i) === -1) colored.push(i);
      paint();
    });

    target.addEventListener("mouseleave", function () {
      anchor = null;
      colored = [];
      paint();
    });
  });
})();
