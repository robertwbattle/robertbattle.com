(function () {
  // With the system "reduce motion" setting on, links do not scramble
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Three symbols per letter, chosen from glyphs in Gilmer Regular that resemble the letter
  var lookalikes = {
    a: "@&∂",
    b: "6ß&",
    c: "(¢©",
    d: "∂ð&",
    e: "3£€",
    f: "ƒ†£",
    g: "9ğ&",
    h: "ħ#4",
    i: "!|¡",
    k: "<×«",
    l: "|¦!",
    m: "#%&",
    n: "∏π^",
    o: "0ø◊",
    p: "¶þ%",
    r: "¬ƒ®",
    s: "$5§",
    t: "+†7",
    u: "μ√ü",
    v: "√^¥",
    y: "¥ýÿ",
    C: "(©¢",
    D: "Ð)∂",
    H: "#Ħ4",
    K: "×<«",
    L: "£|¦",
    N: "№∏^",
    P: "¶Þ?",
    R: "®ß¬",
    S: "$5§",
    U: "μÜ√",
    V: "√^¥",
    ".": "·•,"
  };
  var fallback = "#%&";
  var swapMs = 65;

  document.querySelectorAll("a").forEach(function (link) {
    var original = link.textContent;
    var command = original.indexOf("$ ") === 0;
    var bracketed = original[0] === "[" && original[original.length - 1] === "]";
    if (!command && !bracketed && !link.closest(".prose")) return;
    // Only the text after "$ " or between the brackets is scrambled
    var first = command ? 2 : bracketed ? 1 : 0;
    var last = bracketed ? original.length - 1 : original.length;
    var text = link.firstChild;
    var layer = null;
    var cells = {};
    var busy = {};
    var running = 0;
    var inside = false;
    var anchor = null;
    var active = [];

    // While the pointer is over the link, every character is redrawn on a separate layer at its exact position and the link's
    // own text is made transparent; the link itself never changes size, wraps differently, or moves anything around it
    function open() {
      var style = getComputedStyle(link);
      var range = document.createRange();
      layer = document.createElement("span");
      layer.setAttribute("aria-hidden", "true");
      layer.style.position = "absolute";
      layer.style.left = "0";
      layer.style.top = "0";
      layer.style.pointerEvents = "none";
      layer.style.font = style.font;
      layer.style.color = style.color;
      cells = {};
      for (var i = 0; i < original.length; i++) {
        if (/\s/.test(original[i])) continue;
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        var r = range.getBoundingClientRect();
        var cell = document.createElement("span");
        cell.textContent = original[i];
        cell.style.position = "absolute";
        cell.style.left = r.left + window.scrollX + "px";
        cell.style.top = r.top + window.scrollY + "px";
        cell.style.width = r.width + "px";
        cell.style.lineHeight = r.height + "px";
        cell.style.textAlign = "center";
        cell.style.whiteSpace = "pre";
        layer.append(cell);
        cells[i] = cell;
      }
      document.body.append(layer);
      link.style.textDecorationColor = style.color;
      link.style.color = "transparent";
    }

    // The layer is removed once the pointer has left and every running scramble has finished
    function close() {
      if (!layer || inside || running) return;
      layer.remove();
      layer = null;
      link.style.color = "";
      link.style.textDecorationColor = "";
    }

    // Replaces character i with its three symbols in turn, then restores it
    function scramble(i) {
      var cell = cells[i];
      if (!cell || busy[i]) return;
      busy[i] = true;
      running++;
      var symbols = lookalikes[original[i]] || lookalikes[original[i].toLowerCase()] || fallback;
      for (var j = 0; j < 3; j++) {
        setTimeout(function (symbol) {
          cell.textContent = symbol;
        }, j * swapMs, symbols[j]);
      }
      setTimeout(function () {
        cell.textContent = original[i];
        delete busy[i];
        running--;
        close();
      }, 3 * swapMs);
    }

    function characterAt(x, y) {
      var range = document.createRange();
      for (var i = first; i < last; i++) {
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        var box = range.getBoundingClientRect();
        if (x >= box.left && x < box.right && y >= box.top && y <= box.bottom) return i;
      }
      return null;
    }

    // Touch is ignored: a tap has no pointer moving across the characters
    link.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      inside = true;
      if (!layer) open();
      var i = characterAt(event.clientX, event.clientY);
      if (i === null) return;
      // The same rule as the [ heading ] highlight: the first character touched is the anchor, and touched characters within
      // one of it count as active. Reaching two away makes the pointer's character the new anchor and drops anything more than
      // one from it. A character scrambles when it becomes active, and again only after it has been dropped and touched again.
      if (anchor === null || Math.abs(i - anchor) >= 2) {
        anchor = i;
        active = active.filter(function (k) {
          return Math.abs(k - anchor) <= 1;
        });
      }
      if (active.indexOf(i) === -1) {
        active.push(i);
        scramble(i);
      }
    });

    link.addEventListener("pointerleave", function () {
      inside = false;
      anchor = null;
      active = [];
      close();
    });
  });
})();