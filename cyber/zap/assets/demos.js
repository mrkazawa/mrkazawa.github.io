/* Interactive demos for the "Learn the ideas" pages. Everything runs in the page; nothing is sent anywhere. */
(function () {
  "use strict";

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function button(text, fn, cls) {
    var b = el("button", cls, text);
    b.type = "button"; b.onclick = fn;
    return b;
  }
  function row() {
    var r = el("div", "row");
    r.append.apply(r, arguments);
    return r;
  }
  function live(cls) {
    var n = el("div", cls);
    n.setAttribute("role", "status");
    return n;
  }
  function choose(buttons, picked) {
    buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === picked)); });
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* Colours an HTTP message with the same classes as the code blocks on the page. */
  function http(node, text) {
    node.replaceChildren();
    var inBody = false;
    text.split("\n").forEach(function (line, i) {
      if (i) node.append("\n");
      var m;
      if (i === 0 && (m = line.match(/^(HTTP\/1\.1) (\d+) (.*)$/))) node.append(el("span", "c-key", m[1]), " ", el("span", "c-num", m[2]), " ", el("span", "c-name", m[3]));
      else if (i === 0 && (m = line.match(/^([A-Z]+) (\S+) (.*)$/))) node.append(el("span", "c-name", m[1]), " ", el("span", "c-str", m[2]), " ", el("span", "c-key", m[3]));
      else if (line === "") inBody = true;
      else if (!inBody && (m = line.match(/^([\w-]+:)(.*)$/))) node.append(el("span", "c-key", m[1]), m[2]);
      else line.split(/("[^"]*"|-?\d+)/).forEach(function (p) { node.append(/^"/.test(p) ? el("span", "c-str", p) : /^-?\d+$/.test(p) ? el("span", "c-num", p) : p); });
    });
  }

  var demos = {};

  /* --- The audit process, following one case --- */
  demos.process = function (box) {
    var steps = [
      ["Scope", "The library owns its loan website, so it can give permission. You agree in writing: the loan website only, on Tuesday, with test accounts.",
        "Scope: loan website only. Permission signed by the library.",
        "Your scanner follows a link to the payment provider and attacks it. The library does not own that system, so nobody gave you permission."],
      ["Criteria", "You agree on the rules. One of them: a member may only see their own loans.",
        "Rule: members see only their own loans.",
        "You report that members can see each other's loans. The library answers: \"Is that wrong?\" Without a rule, it is only your opinion."],
      ["Scan", "A tool checks many pages quickly and gives 40 alerts. By hand, you look at what a tool cannot judge, such as who may open the address /loans/1001.",
        "40 alerts, and one address to check by hand.",
        "You only look where you happen to click. Simple problems on other pages stay hidden."],
      ["Verify", "You log in as test member A and open the address of member B's loan. It opens. Then you check the alerts, and most of them turn out to be harmless.",
        "Confirmed: A can read B's loans (screenshot). 37 alerts dismissed, with reasons.",
        "You send all 40 alerts. The developers spend days on problems that do not exist, and stop trusting your reports."],
      ["Rate", "Who could do it? Any member. What would they get? Everyone's reading history. That is serious for a library.",
        "Rating: High.",
        "Every problem looks equally important. The library fixes an easy one first and leaves this one open."],
      ["Recommend", "You name the cause: the server never checks who owns the loan. So the fix is to check it on the server, for every loan.",
        "Fix: the server checks that the loan belongs to the logged-in member.",
        "The developers only hide the link. Anyone who types the address can still read the loan."],
      ["Retest", "You repeat the same test. A can no longer open B's loan, and A can still open their own.",
        "Retest passed. Finding closed.",
        "The fix had a typing mistake and does nothing. Everyone believes that the problem is gone."]
    ];
    var at = 0, skipped = false, tabs = row(), text = live("note"), file = el("ol", "log"), skip, prev, next;
    steps.forEach(function (s, i) {
      tabs.append(button((i + 1) + ". " + s[0], function () { at = i; skipped = false; draw(); }));
    });
    prev = button("Previous", function () { at--; skipped = false; draw(); });
    next = button("Next step", function () { at++; skipped = false; draw(); }, "main");
    skip = button("", function () { skipped = !skipped; draw(); });
    function draw() {
      Array.from(tabs.children).forEach(function (b, i) {
        b.className = i < at ? "done" : "";
        if (i === at) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      });
      text.className = "note" + (skipped ? " bad" : "");
      text.textContent = skipped ? "Without this step: " + steps[at][3] : steps[at][1];
      skip.textContent = skipped ? "Do the step" : "What if you skip this step?";
      prev.disabled = at === 0; next.disabled = at === steps.length - 1;
      var keep = at + (skipped ? 0 : 1);
      while (file.children.length > keep) file.lastChild.remove();
      for (var i = file.children.length; i < keep; i++) file.append(el("li", "", steps[i][2]));
    }
    box.append(el("p", "", "The case: a library asks you to audit its loan website. Walk through the audit, and try skipping a step."),
      tabs, text, row(prev, next, skip), el("h4", "", "Your audit notes"), file);
    draw();
  };

  /* --- Same weakness, different risk --- */
  demos.risk = function (box) {
    var places = [["An empty shed", 0], ["A family home", 1], ["A bank vault", 2]];
    var reach = [["Inside a guarded yard", 0], ["On the second floor", 1], ["On the street", 2]];
    var levels = [["Low", "Low", "Medium"], ["Low", "Medium", "High"], ["Medium", "High", "High"]];
    var place = 0, how = 2, cells = [], says = live("note"), grid = el("div", "riskgrid");
    function picker(label, list, set) {
      var r = row(el("strong", "", label)), bs = [];
      list.forEach(function (o) {
        var b = button(o[0], function () { set(o[1]); choose(bs, b); draw(); });
        bs.push(b); r.append(b);
      });
      box.append(r);
      return bs;
    }
    box.append(el("p", "", "The weakness never changes: one unlocked window. Change the situation and watch the risk."));
    var where = picker("Where is it?", places, function (v) { place = v; });
    var ease = picker("How easy is it to reach?", reach, function (v) { how = v; });
    choose(where, where[place]); choose(ease, ease[how]);
    grid.append(el("span"), el("strong", "", "Small harm"), el("strong", "", "Some harm"), el("strong", "", "Great harm"));
    [2, 1, 0].forEach(function (l) {
      grid.append(el("strong", "", ["Unlikely", "Possible", "Likely"][l]));
      [0, 1, 2].forEach(function (i) {
        var c = el("div", "cell " + levels[l][i], levels[l][i]);
        c.dataset.at = l + "," + i; cells.push(c); grid.append(c);
      });
    });
    function draw() {
      cells.forEach(function (c) { c.classList.toggle("on", c.dataset.at === how + "," + place); });
      says.textContent = "Risk: " + levels[how][place] + ". " +
        ["There is almost nothing to take", "People could lose things they care about", "The loss would be very large"][place] + ", and " +
        ["few people can get to the window.", "someone needs a ladder.", "anyone who walks by can try it."][how];
    }
    box.append(grid, says);
    draw();
  };

  /* --- The journey of one request --- */
  demos.journey = function (box) {
    var cases = [
      { name: "Search for apple", req: "GET /products?q=apple HTTP/1.1\nHost: bookshop.example",
        steps: [[0, "The browser writes a request: give me products, where q is apple."],
          [1, "The server receives it and runs the search function. It takes the value of q from the request."],
          [2, "The database looks for matching rows and finds one."],
          [1, "The server packs the row into a response.", 1],
          [0, "The browser receives the data and draws the page.", 1]],
        res: "HTTP/1.1 200 OK\nContent-Type: application/json\n\n[{\"title\": \"The Apple Tree\", \"price\": 15}]", say: "200 means success." },
      { name: "Search for zebra", req: "GET /products?q=zebra HTTP/1.1\nHost: bookshop.example",
        steps: [[0, "The browser writes the same request with another value."],
          [1, "The server runs the same function. Only the value of q is different."],
          [2, "The database finds no matching rows."],
          [1, "The server packs an empty list.", 1],
          [0, "The browser shows \"No results\".", 1]],
        res: "HTTP/1.1 200 OK\nContent-Type: application/json\n\n[]", say: "An empty answer is still a success, so the code is 200." },
      { name: "Wrong address", req: "GET /prodcuts HTTP/1.1\nHost: bookshop.example",
        steps: [[0, "Someone types the address wrongly. The browser sends it anyway."],
          [1, "The server has no function with this name. It does not ask the database."],
          [0, "The browser shows an error page.", 1]],
        res: "HTTP/1.1 404 Not Found", say: "Codes that start with 4 mean that the request was wrong." },
      { name: "Buy −3 books", req: "POST /basket HTTP/1.1\nHost: bookshop.example\nContent-Type: application/json\n\n{\"book\": 7, \"quantity\": -3}",
        rule: true }
    ];
    function attack(checked) {
      return checked ? {
        steps: [[0, "The form on the page only allows 1 to 10. This user skips the form and sends the request with a small program."],
          [1, "The server checks the quantity again. It must be at least 1, so the server stops here."],
          [0, "The user gets an error. Nothing was saved.", 1]],
        res: "HTTP/1.1 400 Bad Request\n\n{\"error\": \"Quantity must be at least 1\"}", say: "The server did not trust the request. This is how it should be.", good: true
      } : {
        steps: [[0, "The form on the page only allows 1 to 10. This user skips the form and sends the request with a small program."],
          [1, "The server believes that the form has checked everything, so it does not check the quantity."],
          [2, "The database stores minus three books."],
          [1, "The server calculates the total: −3 × 15 = −45.", 1],
          [0, "The shop now owes the user money.", 1]],
        res: "HTTP/1.1 200 OK\n\n{\"total\": -45}", say: "The code is 200 and nothing crashed, but the shop has a serious problem. A scanner would probably not notice it.", bad: true
      };
    }
    var now = cases[0], run = null, at = -1, token = 0, pick = row(), bs = [];
    var stage = el("div", "journey"), nodes = ["Browser", "Server", "Database"].map(function (n) { return el("div", "", n); });
    var packet = el("div", "packet", "request"), says = live("note");
    var req = el("pre", "mono query"), res = el("pre", "mono query"), check = el("input"), rule = el("label", "row");
    check.type = "checkbox"; check.onchange = function () { reset(); };
    rule.append(check, " The server checks the quantity");
    stage.append.apply(stage, nodes); stage.append(packet);
    cases.forEach(function (c) {
      var b = button(c.name, function () { now = c; choose(bs, b); reset(); });
      bs.push(b); pick.append(b);
    });
    var send = button("Send the request", play, "main"), step = button("One step at a time", function () { token++; advance(); });
    function reset() {
      token++; at = -1;
      run = now.rule ? attack(check.checked) : now;
      rule.hidden = !now.rule; rule.style.display = now.rule ? "" : "none";
      nodes.forEach(function (n) { n.className = ""; });
      packet.className = "packet"; packet.textContent = "request"; packet.style.left = "12.6%";
      http(req, now.req); res.textContent = "(not sent yet)";
      says.className = "note"; says.textContent = "Choose a request and send it.";
      step.disabled = false;
    }
    function advance() {
      if (at >= run.steps.length - 1) { var keep = token; reset(); token = keep; }
      at++;
      var s = run.steps[at], last = at === run.steps.length - 1;
      nodes.forEach(function (n, i) { n.className = i === s[0] ? "on" : ""; });
      packet.style.left = ["12.6%", "50%", "87.4%"][s[0]];
      packet.className = "packet" + (s[2] ? " back" : "");
      packet.textContent = s[2] ? "response" : "request";
      says.className = "note" + (last ? (run.bad ? " bad" : run.good ? " good" : "") : "");
      says.textContent = (at + 1) + ". " + s[1] + (last ? " " + run.say : "");
      if (last) http(res, run.res);
      return !last;
    }
    async function play() {
      reset();
      var mine = token;
      while (token === mine && advance()) await wait(2600);
    }
    var left = el("div"), right = el("div"), cols = el("div", "cols");
    left.append(el("h4", "", "Request"), req); right.append(el("h4", "", "Response"), res); cols.append(left, right);
    box.append(el("p", "", "Choose a request and follow it through an imaginary bookshop."), pick, rule, stage, says, row(send, step), cols);
    choose(bs, bs[0]); reset();
  };

  /* --- SQL: which part of the input is read as text, and which as code --- */
  demos.sql = function (box) {
    var BEFORE = "SELECT * FROM Products WHERE name LIKE '%", AFTER = "%'";
    var products = ["Apple Juice", "Apple Pomace", "Banana Juice", "Lemon Juice"];
    var label = el("label", "", "Search for a product"), input = el("input"), tries = row(), token = 0;
    input.type = "text"; input.value = "apple"; input.maxLength = 60; input.id = "sqldemo-input";
    input.spellcheck = false; input.autocomplete = "off"; label.htmlFor = input.id;
    tries.classList.add("try");
    ["apple", "apple'", "apple''", "O'Brien", "' OR '1'='1"].forEach(function (t) {
      tries.append(button(t, function () { input.value = t; draw(); }));
    });
    var joined = el("div", "query mono"), verdict = live("result"), rows = el("p"), safe = el("div", "query mono"), safeRows = el("p"), spans = [], kinds = [];
    var slow = button("Read it like the database", read, "main");

    function parse(sql) {
      var k = [], text = false, comment = false;
      for (var i = 0; i < sql.length; i++) {
        if (comment) { k[i] = "ascode"; continue; }
        if (sql[i] === "'") {
          if (text && sql[i + 1] === "'") { k[i] = k[i + 1] = "astext"; i++; continue; }
          k[i] = "ascode"; text = !text;
        } else {
          if (!text && sql[i] === "-" && sql[i + 1] === "-") comment = true;
          k[i] = text ? "astext" : "ascode";
        }
      }
      return { kinds: k, open: text };
    }
    function found(term) {
      var list = products.filter(function (p) { return p.toLowerCase().includes(term.toLowerCase()); });
      return list.length ? "Products found: " + list.join(", ") : "Products found: none";
    }
    function draw() {
      token++;
      var v = input.value, sql = BEFORE + v + AFTER, r = parse(sql), from = BEFORE.length, to = from + v.length;
      kinds = r.kinds;
      spans = Array.from(sql, function (ch, i) {
        return el("span", i >= from && i < to ? "user " + kinds[i] : "", ch);
      });
      joined.replaceChildren.apply(joined, spans);
      var code = kinds.slice(from, to).includes("ascode");
      verdict.textContent = r.open ? "The last piece of text never ends, so the database reports a syntax error."
        : code ? "Part of your input is now outside the quotes, so the database reads it as SQL code. This is injection."
        : "All of your input is still text. The search works normally.";
      rows.textContent = r.open ? "Products found: none, only an error"
        : !code ? found(v.replace(/''/g, "'"))
        : v === "' OR '1'='1" ? "Products found: all of them, whatever was searched for"
        : "What you get now depends on the SQL that you wrote.";
      safe.replaceChildren("SELECT * FROM Products WHERE name LIKE :term\n:term = ", el("span", "user astext", "%" + v + "%"));
      safeRows.textContent = found(v);
    }
    async function read() {
      draw();
      var mine = token, text = false;
      rows.textContent = "Products found: …";
      spans.forEach(function (s) { s.classList.add("later"); });
      for (var i = 0; i < spans.length; i++) {
        if (i) spans[i - 1].classList.remove("now");
        spans[i].classList.remove("later"); spans[i].classList.add("now");
        var isText = kinds[i] === "astext", user = spans[i].classList.contains("user");
        if (i === 0 || isText !== text || spans[i].textContent === "'") {
          text = isText;
          verdict.textContent = isText ? "Reading text…" : spans[i].textContent === "'" ? "A quote: text starts or ends here." : "Reading SQL code…";
        }
        await wait(user ? 420 : i > BEFORE.length - 4 ? 260 : 35);
        if (token !== mine) return;
      }
      draw();
    }
    input.oninput = draw;
    var key = el("p");
    key.append("Your input: ", el("span", "key astext", "read as text"), " ", el("span", "key ascode", "read as SQL code"));
    box.append(label, input, tries, key, el("h4", "", "Joined text (unsafe)"), joined, verdict, rows, row(slow),
      el("h4", "", "Parameterised query (safe)"), safe, el("p", "result", "The value travels separately, so it is always text."), safeRows);
    draw();
  };

  /* --- A tiny scanner --- */
  demos.scanner = function (box) {
    var site = [
      { path: "/", links: "Home page" },
      { path: "/help", links: "Linked from the home page" },
      { path: "/search?q=…", links: "Linked from the home page", input: true },
      { path: "/profile?id=…", links: "Linked from the home page", input: true },
      { path: "/old-admin", links: "No page links to it", hidden: true }
    ];
    var map = el("div", "sitemap"), log = el("ol", "log"), alerts = el("ol", "log"), judge = el("div"), busy = false, phase = 0;
    site.forEach(function (s) {
      s.node = el("div", "", "?"); map.append(s.node);
    });
    function say(t) { log.append(el("li", "", t)); while (log.children.length > 6) log.firstChild.remove(); }
    function alert_(t) { alerts.append(el("li", "", t)); }
    function tag(s, t) { s.node.querySelector(".tag").textContent = t; }
    async function touch(s, t) {
      s.node.classList.add("hit"); say(t);
      await wait(900);
      s.node.classList.remove("hit");
    }
    var b = [
      button("1. Map", async function () {
        for (var s of site) {
          if (s.hidden) continue;
          s.node.replaceChildren(el("code", "", s.path), el("span", "tag"));
          s.node.classList.add("found");
          await touch(s, "Found " + s.path + (s.input ? " (it accepts input)" : ""));
        }
        say("No more links to follow. The map is finished.");
      }, "main"),
      button("2. Listen", async function () {
        for (var s of site) {
          if (s.hidden) continue;
          await touch(s, "Reading the normal response of " + s.path);
          if (s.path === "/") { alert_("Low: a security header is missing on /"); tag(s, "header"); }
        }
        say("Finished, without sending anything unusual.");
      }, "main"),
      button("3. Poke", async function () {
        for (var s of site) {
          if (s.hidden) continue;
          if (!s.input) { await touch(s, s.path + " has no input. Skipped."); continue; }
          await touch(s, "Sending ' to " + s.path);
          await touch(s, "The reply is 500. Suspicious.");
          alert_("High: possible SQL injection in " + s.path); tag(s, "SQL injection?");
        }
        say("The scan is finished. Now it is your turn.");
        judgeNow();
      }, "main")
    ];
    var again = button("Start again", function () { box.replaceChildren(); demos.scanner(box); });
    b.forEach(function (x, i) {
      var go = x.onclick;
      x.onclick = async function () {
        if (busy || i !== phase) return;
        busy = true; again.disabled = true; b.forEach(function (y) { y.disabled = true; });
        await go();
        busy = false; again.disabled = false; phase++; b.forEach(function (y, j) { y.disabled = j !== phase; });
      };
      x.disabled = i !== 0;
    });
    function judgeNow() {
      var done = 0;
      function one(path, evidence, real, right, wrong) {
        var d = el("div"), a = live("note"), t = el("pre", "mono query", evidence), answered = false;
        a.style.display = "none";
        function answer(v) {
          a.style.display = ""; a.className = "note " + (v === real ? "good" : "bad");
          a.textContent = v === real ? "Correct. " + right : "Look again. " + wrong;
          if (v === real && !answered) { answered = true; if (++done === 2) missed(); }
        }
        d.append(el("h4", "", "Is the alert for " + path + " real?"), t,
          row(button("Real", function () { answer(true); }), button("False alarm", function () { answer(false); })), a);
        return d;
      }
      var cols = el("div", "cols");
      cols.append(
        one("/search", "q=apple   → 200\nq='       → 500\nq=''      → 200", true,
          "One quote breaks it and two quotes repair it. That is the rule of SQL, so the input reaches the query.",
          "Why would two quotes work when one quote fails?"),
        one("/profile", "id=1      → 200\nid='      → 500\nid=''     → 500\nid=hello  → 500", false,
          "Everything that is not a number fails, even the word hello. The server expects a number and crashes. That is poor, but these tests show no injection.",
          "The word hello has no quote in it, and it fails too. What do the failing values have in common?"));
      judge.append(el("p", "", "You test both High alerts by hand. Here are your results:"), cols);
    }
    function missed() {
      var p = el("div", "note");
      p.append(el("strong", "", "What the scanner never told you"), el("p", "", "/old-admin is open to everyone. No page links to it, so the scanner never found it."),
        el("p", "", "/profile?id=2 shows another person's profile. The reply was a normal 200, so nothing looked wrong."));
      var last = site[4]; last.node.classList.add("found");
      last.node.replaceChildren(el("code", "", last.path), el("span", "tag", "missed"));
      tag(site[3], "missed: shows other people");
      judge.append(p);
    }
    var left = el("div"), right = el("div"), cols = el("div", "cols");
    left.append(el("h4", "", "Its map of the site"), map);
    right.append(el("h4", "", "What it is doing"), log, el("h4", "", "Alerts"), alerts);
    cols.append(left, right);
    log.append(el("li", "", "Ready. The scanner knows nothing about the site yet."));
    box.append(el("p", "", "Run this tiny scanner on an imaginary site with five pages. Do the three jobs in order."), row(b[0], b[1], b[2], again), cols, judge);
  };

  document.querySelectorAll(".demo[data-demo]").forEach(function (box) {
    var make = demos[box.dataset.demo];
    if (make) { box.replaceChildren(); make(box); }
  });
})();
