(function () {
  var groupLength = 5;
  var stepMs = 60;
  // With the system "reduce motion" setting on, the "~~~~~" stays where it starts
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Replaces a 1px border with a 1px-tall row of "-" characters in which one "~~~~~" group travels and wraps around
  function animate(owner, side, direction) {
    var color = getComputedStyle(owner)["border" + side + "Color"];
    var line = document.createElement("div");
    line.setAttribute("aria-hidden", "true");
    line.style.height = "1px";
    line.style.lineHeight = "1px";
    line.style.display = "flex";
    // Nudges the dashes down to where the 1px border was
    line.style.position = "relative";
    line.style.top = "0.1em";
    line.style.color = color;
    owner.style["border" + side] = "none";
    if (side === "Bottom") owner.after(line);
    else owner.before(line);

    var cells = [];
    var offset = null;

    function build() {
      var probe = document.createElement("span");
      probe.textContent = "----------";
      probe.style.whiteSpace = "nowrap";
      line.textContent = "";
      line.append(probe);
      var advance = probe.getBoundingClientRect().width / 10;
      var width = line.getBoundingClientRect().width;
      var count = Math.max(1, Math.floor(width / advance));
      line.textContent = "";
      cells = [];
      // Each character gets an equal-width cell: the row spans the full width and "~" (wider than "-") never shifts the others
      for (var i = 0; i < count; i++) {
        var cell = document.createElement("span");
        cell.textContent = "-";
        cell.style.flex = "1 1 0";
        cell.style.minWidth = "0";
        // Flex centring keeps "~" centred even though its advance is wider than the cell, which keeps its ink inside the line's ends
        cell.style.display = "flex";
        cell.style.justifyContent = "center";
        line.append(cell);
        cells.push(cell);
      }
      // The group starts at a random position the first time the line is built
      offset = offset === null ? Math.floor(Math.random() * count) : offset % count;
      draw();
    }

    function draw() {
      var count = cells.length;
      var tildes = {};
      for (var j = 0; j < groupLength; j++) tildes[(offset + j) % count] = true;
      cells.forEach(function (cell, i) {
        var symbol = tildes[i] ? "~" : "-";
        if (cell.textContent !== symbol) cell.textContent = symbol;
      });
    }

    var lastWidth = 0;
    new ResizeObserver(function () {
      var width = line.getBoundingClientRect().width;
      if (width !== lastWidth) {
        lastWidth = width;
        build();
      }
    }).observe(line);
    document.fonts.ready.then(build);

    if (still) return;
    setInterval(function () {
      if (!cells.length) return;
      offset = (offset + direction + cells.length) % cells.length;
      draw();
    }, stepMs);
  }

  animate(document.querySelector("header"), "Bottom", 1);
  animate(document.querySelector("footer"), "Top", -1);
})();
