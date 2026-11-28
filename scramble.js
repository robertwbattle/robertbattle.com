(function () {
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
  var maxOffsetMs = 300;

  document.querySelectorAll("a").forEach(function (link) {
    var original = link.textContent;
    var command = original.indexOf("$ ") === 0;
    var bracketed = original[0] === "[" && original[original.length - 1] === "]";
    if (!command && !bracketed && !link.closest(".prose")) return;
    // Only the text after "$ " or between the brackets is scrambled
    var first = command ? 2 : bracketed ? 1 : 0;
    var last = bracketed ? original.length - 1 : original.length;
    var running = false;

    link.addEventListener("mouseenter", function () {
      if (running) return;
      running = true;
      var style = getComputedStyle(link);
      var text = link.firstChild;
      var range = document.createRange();

      // Every character is redrawn on a separate layer at its exact position while the link's own text is made transparent,
      // so the link never changes size, wraps differently, or moves anything around it
      var layer = document.createElement("span");
      layer.setAttribute("aria-hidden", "true");
      layer.style.position = "absolute";
      layer.style.left = "0";
      layer.style.top = "0";
      layer.style.pointerEvents = "none";
      layer.style.font = style.font;
      layer.style.color = style.color;

      var cells = [];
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
        if (i >= first && i < last) cells.push(cell);
      }
      document.body.append(layer);
      link.style.textDecorationColor = style.color;
      link.style.color = "transparent";

      var remaining = cells.length;
      cells.forEach(function (cell) {
        var letter = cell.textContent;
        var symbols = lookalikes[letter] || lookalikes[letter.toLowerCase()] || fallback;
        var start = Math.random() * maxOffsetMs;
        for (var j = 0; j < 3; j++) {
          setTimeout(function (symbol) {
            cell.textContent = symbol;
          }, start + j * swapMs, symbols[j]);
        }
        setTimeout(function () {
          cell.textContent = letter;
          remaining--;
          if (remaining === 0) {
            layer.remove();
            link.style.color = "";
            link.style.textDecorationColor = "";
            running = false;
          }
        }, start + 3 * swapMs);
      });
    });
  });
})();
