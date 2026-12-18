/* Pop-up explanations, enlarged images and quick checks. No libraries. */
(function () {
  "use strict";

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  var ICONS = {
    back: "M19 12H5M12 19l-7-7 7-7",
    close: "M18 6L6 18M6 6l12 12",
    plus: "M12 5v14M5 12h14",
    minus: "M5 12h14",
    fit: "M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"
  };

  function icon(name, label) {
    var b = el("button", "lab-icon"), ns = "http://www.w3.org/2000/svg";
    b.type = "button"; b.title = label; b.setAttribute("aria-label", label);
    var s = document.createElementNS(ns, "svg"), p = document.createElementNS(ns, "path");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
    p.setAttribute("d", ICONS[name]); s.append(p); b.append(s);
    return b;
  }

  /* --- Explanations. The text comes from the glossary page, so it is written only once. --- */
  var glossary = null, dialog, title, body, back, more, trail = [];

  function loadGlossary(url) {
    if (!glossary) {
      glossary = fetch(url).then(function (r) {
        if (!r.ok) throw new Error("Glossary not available");
        return r.text();
      }).then(function (html) {
        return new DOMParser().parseFromString(html, "text/html");
      });
      glossary.catch(function () { glossary = null; });
    }
    return glossary;
  }

  function build() {
    dialog = el("dialog", "lab-modal");
    dialog.setAttribute("aria-labelledby", "lab-modal-title");
    var bar = el("div", "lab-bar"), close = icon("close", "Close");
    back = icon("back", "Back");
    title = el("h2"); title.id = "lab-modal-title";
    bar.append(back, title, close);
    body = el("div", "lab-modal__body md-typeset");
    var foot = el("div", "lab-modal__foot md-typeset");
    more = el("a", "", "Open the full glossary");
    foot.append(more);
    dialog.append(bar, body, foot);
    document.body.append(dialog);
    close.onclick = function () { dialog.close(); };
    back.onclick = function () { trail.pop(); show(trail.pop()); };
    dialog.onclick = function (e) { if (e.target === dialog) dialog.close(); };
    dialog.addEventListener("close", function () { trail = []; });
  }

  function show(href) {
    var url = new URL(href, location.href), id = decodeURIComponent(url.hash.slice(1));
    var page = url.origin + url.pathname;
    return loadGlossary(page).then(function (doc) {
      var h = doc.getElementById(id);
      if (!h) throw new Error("Unknown term");
      if (!dialog) build();
      var name = h.cloneNode(true);
      name.querySelectorAll(".headerlink").forEach(function (a) { a.remove(); });
      title.textContent = name.textContent.trim();
      body.replaceChildren();
      for (var n = h.nextElementSibling; n && n.tagName !== "H2"; n = n.nextElementSibling) {
        var c = document.importNode(n, true);
        c.querySelectorAll("a[href]").forEach(function (a) {
          var raw = a.getAttribute("href");
          a.href = new URL(raw, page).href;
          if (raw.charAt(0) === "#") a.classList.add("term");
        });
        body.append(c);
      }
      trail.push(url.href);
      back.hidden = trail.length < 2;
      more.href = url.href;
      if (!dialog.open) dialog.showModal();
      body.scrollTop = 0;
    });
  }

  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a.term");
    if (!a || !window.HTMLDialogElement) return;
    e.preventDefault();
    show(a.href).catch(function () { location.href = a.href; });
  });

  /* --- Enlarged images: buttons, mouse wheel, pinch, drag and keyboard. --- */
  var viewer, view, big, caption, percent, scale = 1, fitScale = 1, x = 0, y = 0, touches = new Map();

  function place() {
    var w = big.naturalWidth * scale, h = big.naturalHeight * scale, vw = view.clientWidth, vh = view.clientHeight;
    x = w <= vw ? (vw - w) / 2 : Math.min(0, Math.max(vw - w, x));
    y = h <= vh ? (vh - h) / 2 : Math.min(0, Math.max(vh - h, y));
    big.style.transform = "translate(" + x + "px," + y + "px) scale(" + scale + ")";
    percent.textContent = Math.round(scale * 100) + "%";
  }

  function zoom(factor, cx, cy) {
    if (cx === undefined) { cx = view.clientWidth / 2; cy = view.clientHeight / 2; }
    var next = Math.min(6, Math.max(Math.min(fitScale, 1) / 2, scale * factor));
    x = cx - (cx - x) * next / scale;
    y = cy - (cy - y) * next / scale;
    scale = next;
    place();
  }

  function fit() {
    fitScale = Math.min(view.clientWidth / big.naturalWidth, view.clientHeight / big.naturalHeight, 2);
    scale = fitScale;
    place();
  }

  function buildViewer() {
    viewer = el("dialog", "lab-image");
    viewer.setAttribute("aria-label", "Enlarged image");
    var bar = el("div", "lab-bar"), out = icon("minus", "Zoom out"), inn = icon("plus", "Zoom in");
    var all = icon("fit", "Fit to window"), close = icon("close", "Close");
    caption = el("p"); percent = el("output");
    bar.append(caption, out, percent, inn, all, close);
    view = el("div", "lab-image__view");
    big = el("img"); big.draggable = false;
    view.append(big);
    viewer.append(bar, view);
    document.body.append(viewer);
    out.onclick = function () { zoom(1 / 1.3); };
    inn.onclick = function () { zoom(1.3); };
    all.onclick = fit;
    close.onclick = function () { viewer.close(); };
    big.onload = fit;
    window.addEventListener("resize", function () { if (viewer.open) fit(); });

    function at(e) { var r = view.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    view.addEventListener("wheel", function (e) {
      e.preventDefault();
      var p = at(e);
      zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, p[0], p[1]);
    }, { passive: false });
    view.ondblclick = function (e) {
      var p = at(e);
      if (scale > fitScale * 1.05) fit(); else zoom(2, p[0], p[1]);
    };
    view.onpointerdown = function (e) {
      view.setPointerCapture(e.pointerId);
      touches.set(e.pointerId, at(e));
      view.classList.add("dragging");
    };
    view.onpointermove = function (e) {
      if (!touches.has(e.pointerId)) return;
      var old = touches.get(e.pointerId), now = at(e);
      if (touches.size === 2) {
        var other;
        touches.forEach(function (p, id) { if (id !== e.pointerId) other = p; });
        var before = Math.hypot(old[0] - other[0], old[1] - other[1]);
        var after = Math.hypot(now[0] - other[0], now[1] - other[1]);
        if (before > 0) zoom(after / before, (now[0] + other[0]) / 2, (now[1] + other[1]) / 2);
      } else {
        x += now[0] - old[0]; y += now[1] - old[1];
        place();
      }
      touches.set(e.pointerId, now);
    };
    view.onpointerup = view.onpointercancel = function (e) {
      touches.delete(e.pointerId);
      if (!touches.size) view.classList.remove("dragging");
    };
    viewer.addEventListener("close", function () { touches.clear(); view.classList.remove("dragging"); });
    viewer.onkeydown = function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var move = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key];
      if (e.key === "+" || e.key === "=") zoom(1.3);
      else if (e.key === "-") zoom(1 / 1.3);
      else if (e.key === "0") fit();
      else if (move) { x += move[0]; y += move[1]; place(); }
      else return;
      e.preventDefault();
    };
  }

  function enlarge(img) {
    if (!viewer) buildViewer();
    caption.textContent = big.alt = img.alt;
    viewer.showModal();
    if (big.src === img.src && big.complete) fit(); else big.src = img.src;
  }

  if (window.HTMLDialogElement) {
    document.querySelectorAll("article img").forEach(function (img) {
      if (img.closest("a")) return;
      img.classList.add("zoomable");
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", "Enlarge image: " + img.alt);
      img.title = "Click to enlarge";
      img.onclick = function () { enlarge(img); };
      img.onkeydown = function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); enlarge(img); }
      };
    });
  }

  /* --- Quick checks --- */
  document.querySelectorAll(".quiz").forEach(function (q) {
    var why = el("p", "why");
    why.setAttribute("role", "status");
    q.append(why);
    q.querySelectorAll("button").forEach(function (b) {
      b.onclick = function () {
        var ok = b.hasAttribute("data-ok");
        b.classList.add(ok ? "right" : "wrong");
        why.textContent = (ok ? "Correct. " : "Not quite. ") + b.getAttribute("data-why");
      };
    });
  });
})();
