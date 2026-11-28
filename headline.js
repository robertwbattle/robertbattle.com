(function () {
  var h1 = document.querySelector(".hero h1");
  var hero = h1.parentNode;
  var text = h1.textContent;
  // Milliseconds to wait before each character
  var delays = [0, 109, 109, 142, 125, 59, 67, 17, 225, 59, 67, 67, 25, 92, 50, 59, 50, 17, 50, 34, 41, 100, 59, 34, 100, 92, 75, 150];
  // With the system "reduce motion" setting on, the headline appears fully typed and the cursor does not blink
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var typed = document.createElement("span");
  var rest = document.createElement("span");
  var bar = document.createElement("span");
  // The untyped remainder stays in the layout, hidden, which keeps the heading from shifting or rewrapping while typing
  rest.style.visibility = "hidden";
  typed.setAttribute("aria-hidden", "true");
  rest.setAttribute("aria-hidden", "true");
  bar.setAttribute("aria-hidden", "true");
  h1.setAttribute("aria-label", text);
  rest.textContent = text;
  h1.textContent = "";
  h1.append(typed, rest);
  // The cursor sits outside the heading and is positioned over it, which keeps it from changing where the heading wraps
  hero.style.position = "relative";
  bar.textContent = "|";
  bar.style.position = "absolute";
  hero.append(bar);

  // Places the cursor at the left edge of the next untyped character, or after the last character once typing is done
  function place() {
    var range = document.createRange();
    var x;
    if (rest.textContent) {
      range.setStart(rest.firstChild, 0);
      range.setEnd(rest.firstChild, 1);
      x = range.getBoundingClientRect().left;
    } else {
      range.setStart(typed.firstChild, text.length - 1);
      range.setEnd(typed.firstChild, text.length);
      x = range.getBoundingClientRect().right;
    }
    var box = range.getBoundingClientRect();
    var origin = hero.getBoundingClientRect();
    var style = getComputedStyle(h1);
    bar.style.font = style.font;
    bar.style.color = style.color;
    bar.style.lineHeight = box.height + "px";
    bar.style.left = x - origin.left + "px";
    bar.style.top = box.top - origin.top + "px";
  }

  function countLines() {
    var range = document.createRange();
    range.selectNodeContents(h1);
    var tops = {};
    Array.prototype.forEach.call(range.getClientRects(), function (box) {
      if (box.width > 1) tops[Math.round(box.top)] = true;
    });
    return Object.keys(tops).length;
  }

  // Browsers without text-wrap: balance get the same even lines by narrowing the headline as far as it goes without adding a line
  function balance() {
    if (CSS.supports("text-wrap", "balance")) return;
    h1.style.maxWidth = "";
    var lines = countLines();
    if (lines < 2) return;
    var style = getComputedStyle(h1);
    var low = 0;
    var high = h1.getBoundingClientRect().width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    while (high - low > 1) {
      var mid = (low + high) / 2;
      h1.style.maxWidth = mid + "px";
      if (countLines() > lines) low = mid;
      else high = mid;
    }
    h1.style.maxWidth = high + "px";
  }

  var lastWidth = 0;
  new ResizeObserver(function () {
    var width = hero.getBoundingClientRect().width;
    if (width !== lastWidth) {
      lastWidth = width;
      balance();
    }
    place();
  }).observe(hero);
  new ResizeObserver(place).observe(h1);
  document.fonts.ready.then(function () {
    balance();
    place();
  });

  var i = still ? text.length - 1 : 0;
  function step() {
    i++;
    typed.textContent = text.slice(0, i);
    rest.textContent = text.slice(i);
    place();
    if (i < text.length) {
      setTimeout(step, delays[i]);
    } else if (!still) {
      setInterval(function () {
        bar.style.visibility = bar.style.visibility === "hidden" ? "" : "hidden";
      }, 530);
    }
  }
  if (still) step();
  else setTimeout(step, delays[0]);
})();
