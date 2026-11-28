(function () {
  // Browsers with the CSS Custom Highlight API colour a range of the heading text; older ones colour per-character spans instead
  var highlight = window.CSS && CSS.highlights && window.Highlight ? new Highlight() : null;
  if (highlight) CSS.highlights.set("sweep", highlight);

  document.querySelectorAll("h2").forEach(function (h2) {
    // The heading text is wrapped in a span: only hovering the text itself, not the empty width of the heading, colours characters
    var target = document.createElement("span");
    target.append.apply(target, h2.childNodes);
    h2.append(target);
    var text = target.firstChild;
    if (!text || text.nodeType !== 3) return;
    var length = text.data.length;
    var cells = null;
    if (!highlight) {
      cells = text.data.split("").map(function (character) {
        var cell = document.createElement("span");
        cell.textContent = character;
        return cell;
      });
      target.textContent = "";
      target.append.apply(target, cells);
    }
    var anchor = null;
    var colored = [];
    var range = null;

    function boxAt(i) {
      if (cells) return cells[i].getBoundingClientRect();
      var r = document.createRange();
      r.setStart(text, i);
      r.setEnd(text, i + 1);
      return r.getBoundingClientRect();
    }

    function characterAt(x, y) {
      for (var i = 0; i < length; i++) {
        var box = boxAt(i);
        if (x >= box.left && x < box.right && y >= box.top && y <= box.bottom) return i;
      }
      return null;
    }

    function paint() {
      var first = Math.min.apply(null, colored);
      var last = Math.max.apply(null, colored);
      if (cells) {
        cells.forEach(function (cell, i) {
          cell.classList.toggle("sweep", i >= first && i <= last);
        });
        return;
      }
      if (range) highlight.delete(range);
      range = null;
      if (!colored.length) return;
      range = document.createRange();
      range.setStart(text, first);
      range.setEnd(text, last + 1);
      highlight.add(range);
    }

    // Touch is ignored: a tap has no pointer leaving the heading afterward to clear the colour
    target.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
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

    target.addEventListener("pointerleave", function () {
      anchor = null;
      colored = [];
      paint();
    });
  });
})();
