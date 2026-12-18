/* Pop-up explanations, quick checks and the SQL demo. No libraries. */
(function () {
  "use strict";

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  /* --- Pop-ups. The text comes from the glossary page, so it is written only once. --- */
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
    var head = el("div", "lab-modal__head");
    back = el("button", "", "Back"); back.type = "button";
    title = el("h2"); title.id = "lab-modal-title";
    var close = el("button", "", "Close"); close.type = "button";
    head.append(back, title, close);
    body = el("div", "lab-modal__body md-typeset");
    var foot = el("div", "lab-modal__foot md-typeset");
    more = el("a", "", "Open the full glossary");
    foot.append(more);
    dialog.append(head, body, foot);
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

  /* --- SQL demo: shows which part of the input the database reads as text, and which as code. --- */
  document.querySelectorAll(".sqldemo").forEach(function (box) {
    var input = box.querySelector("input"), joined = box.querySelector(".joined"), safe = box.querySelector(".safe");
    var res = box.querySelector(".joined-result"), BEFORE = "SELECT * FROM Products WHERE name LIKE '%", AFTER = "%'";

    function draw() {
      var v = input.value, sql = BEFORE + v + AFTER, from = BEFORE.length, to = from + v.length;
      var inText = false, kinds = [], i, code = false;
      for (i = 0; i < sql.length; i++) {
        if (sql[i] === "'") {
          if (inText && sql[i + 1] === "'") { kinds[i] = kinds[i + 1] = "astext"; i++; continue; }
          kinds[i] = "ascode"; inText = !inText;
        } else kinds[i] = inText ? "astext" : "ascode";
      }
      joined.replaceChildren(BEFORE);
      for (i = from; i < to; i++) {
        if (kinds[i] === "ascode") code = true;
        joined.append(el("span", "user " + kinds[i], sql[i]));
      }
      joined.append(AFTER);
      res.textContent = inText ? "The last piece of text never ends, so the database reports a syntax error."
        : code ? "The query is complete, but part of your input is now SQL code. This is injection."
        : "All of your input is still text. The search works normally.";
      safe.replaceChildren("SELECT * FROM Products WHERE name LIKE :term\n:term = ", el("span", "user astext", "%" + v + "%"));
    }
    input.addEventListener("input", draw);
    box.querySelectorAll(".try button").forEach(function (b) {
      b.onclick = function () { input.value = b.textContent; draw(); input.focus(); };
    });
    draw();
  });
})();
