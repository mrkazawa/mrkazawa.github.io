/* Patch or Panic? — live projector screen.
   State lives in localStorage, so a page reload keeps the clock.
   Rehearsal: live.html?speed=20 runs the clock 20x faster (separate saved state). */
function bootLive(NEWS) {
  const S = SCHEDULE;
  const TOTAL = S.totalMin * 60;
  const SHOW = S.newsShowSec;
  const NEWS_AT = S.newsAtMin.map((m) => m * 60);
  const FINAL = S.finalAtMin * 60;

  const params = new URLSearchParams(location.search);
  const SPEED = Math.max(1, Math.min(120, Number(params.get("speed")) || 1));
  const KEY = "pop-live-v1" + (SPEED > 1 ? "-x" + SPEED : "");

  const $ = (id) => document.getElementById(id);
  const fresh = () => ({ startedAt: null, pausedAt: null, pausedTotal: 0, fired: [], dismissed: [] });
  let st = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch { return fresh(); } })();
  const save = () => localStorage.setItem(KEY, JSON.stringify(st));
  let replay = null;      // index of a past news opened by hand
  let shownIdx = null;    // what the overlay currently renders ("live-i" / "replay-i")
  let pastCount = -1;

  const fmt = (sec) => {
    sec = Math.max(0, Math.ceil(sec));
    return String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0");
  };
  const fmtShort = (sec) => { sec = Math.max(0, Math.ceil(sec)); return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"); };
  const nowMs = () => st.pausedAt ?? Date.now();
  const elapsed = () => st.startedAt ? Math.max(0, ((nowMs() - st.startedAt - st.pausedTotal) * SPEED) / 1000) : 0;
  const jumpTo = (sec) => { st.startedAt = nowMs() - st.pausedTotal - (sec * 1000) / SPEED; save(); };

  /* ---------------- sound (Web Audio, no files) ---------------- */
  let ctx = null, master = null;
  let muted = localStorage.getItem("pop-mute") === "1";
  function audio() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function tone(f, at, dur, { type = "sine", vol = 0.25, to = null, filter = null } = {}) {
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.linearRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.setValueAtTime(vol, t + Math.max(0.03, dur - 0.06));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o;
    if (filter) { const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = filter; o.connect(lp); node = lp; }
    node.connect(g).connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }
  const SOUNDS = {
    alarm() { // siren sweeps, then a three-note news sting, twice
      for (let i = 0; i < 3; i++) {
        tone(620, i * 0.8, 0.4, { type: "sawtooth", vol: 0.16, to: 1240, filter: 2200 });
        tone(1240, i * 0.8 + 0.4, 0.4, { type: "sawtooth", vol: 0.16, to: 620, filter: 2200 });
      }
      [2.6, 4.0].forEach((s) => {
        tone(880, s, 0.16, { type: "triangle", vol: 0.32 });
        tone(880, s + 0.2, 0.16, { type: "triangle", vol: 0.32 });
        tone(587, s + 0.4, 0.75, { type: "triangle", vol: 0.34 });
        tone(293, s + 0.4, 0.75, { type: "sine", vol: 0.25 });
      });
    },
    chime() { tone(660, 0, 0.35, { vol: 0.22 }); tone(880, 0.3, 0.6, { vol: 0.22 }); },
    final() { tone(523, 0, 0.3, { vol: 0.24 }); tone(659, 0.25, 0.3, { vol: 0.24 }); tone(784, 0.5, 0.8, { vol: 0.24 }); },
    beep() { tone(1000, 0, 0.18, { type: "square", vol: 0.12, filter: 3000 }); tone(1000, 0.3, 0.18, { type: "square", vol: 0.12, filter: 3000 }); },
    end() { [0, 0.45, 0.9].forEach((s, i) => tone([784, 659, 523][i], s, 0.6, { type: "triangle", vol: 0.3 })); tone(262, 1.35, 1.4, { type: "triangle", vol: 0.3 }); },
  };
  function play(name) {
    if (muted) return;
    if (!audio() || ctx.state !== "running") { showUnlock(); return; }
    SOUNDS[name]();
  }
  function showUnlock() { if (!muted) $("unlock").hidden = false; }
  document.addEventListener("pointerdown", () => {
    if (!$("unlock").hidden) { audio(); $("unlock").hidden = true; }
  });

  /* ---------------- events ---------------- */
  const EVENTS = [];
  NEWS_AT.forEach((t, i) => {
    EVENTS.push({ key: "n" + i, t, sound: "alarm" });
    EVENTS.push({ key: "e" + i, t: t + SHOW, sound: "chime" });
  });
  EVENTS.push({ key: "final", t: FINAL, sound: "final" });
  EVENTS.push({ key: "min", t: TOTAL - 60, sound: "beep" });
  EVENTS.push({ key: "end", t: TOTAL, sound: "end" });
  EVENTS.sort((a, b) => a.t - b.t);
  const JUMP_POINTS = [...new Set(EVENTS.filter((e) => e.key !== "min").map((e) => e.t))].sort((a, b) => a - b);

  function fireDue(e) {
    const due = EVENTS.filter((ev) => ev.t <= e && !st.fired.includes(ev.key));
    if (!due.length) return;
    due.forEach((ev) => st.fired.push(ev.key));
    save();
    play(due[due.length - 1].sound);
  }

  /* ---------------- static UI ---------------- */
  $("qs").innerHTML = QUESTIONS.map(([s, q]) => `<li><b>${s}.</b> ${esc(q)}</li>`).join("");
  if (SPEED > 1) { $("speedTag").hidden = false; $("speedTag").textContent = "REHEARSAL ×" + SPEED; }
  $("clock").textContent = fmt(TOTAL);

  (function buildTimeline() {
    const tl = $("timeline"), pct = (t) => (t / TOTAL) * 100 + "%";
    NEWS_AT.forEach((t) => {
      const d = document.createElement("div");
      d.className = "seg"; d.style.left = pct(t); d.style.width = pct(SHOW);
      tl.insertBefore(d, $("now"));
    });
    const f = document.createElement("div");
    f.className = "seg final"; f.style.left = pct(FINAL); f.style.width = pct(TOTAL - FINAL);
    tl.insertBefore(f, $("now"));
    const labels = [[0, "Start", "00:00"], ...NEWS_AT.map((t, i) => [t, "News #" + (i + 1), fmt(t)]), [FINAL, "Final", fmt(FINAL)], [TOTAL, "End", fmt(TOTAL)]];
    $("tlabels").innerHTML = labels.map(([t, a, b]) => `<span data-t="${t}" style="left:${pct(t)}">${a}<br>${b}</span>`).join("");
  })();

  function newsHTML(n) {
    if (n.groupRows) {
      return {
        one: true,
        html: `<div class="n4lead">${n.lead.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
          <table class="ntab groups"><tbody>${n.groupRows.map(([g, a, s]) => `<tr><td><small>G${g}</small>${esc(a)}</td><td>${esc(s)}</td></tr>`).join("")}</tbody></table>`,
      };
    }
    const val = (k, v) => (k === "Affected component" ? `<code>${esc(v)}</code>` : esc(v));
    return {
      one: false,
      html: `<div>${n.lead.map((p) => `<p>${esc(p)}</p>`).join("")}
          <p class="nnote">${esc(n.note)}</p>
          <p class="nass"><b>Simulation assumption.</b> ${esc(n.assumption)}</p></div>
        <table class="ntab"><tbody>${n.rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${val(k, v)}</td></tr>`).join("")}</tbody></table>`,
    };
  }
  function renderNews(i) {
    const n = NEWS[i];
    $("nKick").textContent = n.kicker;
    $("nNum").textContent = `SECURITY ALERT ${n.n} OF ${NEWS.length}`;
    $("nTitle").textContent = n.title;
    $("nCve").textContent = n.cve || "";
    $("nCve").hidden = !n.cve;
    const b = newsHTML(n);
    $("nCols").className = "ncols" + (b.one ? " one" : "");
    $("nCols").innerHTML = b.html;
    const tk = (n.ticker + "  ●  ").repeat(3);
    $("nTicker").textContent = tk;
    const ov = $("news");
    ov.hidden = false;
    ov.style.animation = "none"; void ov.offsetWidth; ov.style.animation = "";
  }

  /* ---------------- render loop ---------------- */
  function tick() {
    const started = !!st.startedAt;
    const e = Math.min(elapsed(), TOTAL);
    const remaining = TOTAL - e;
    const ended = started && e >= TOTAL;
    if (started) fireDue(e);

    const live = NEWS_AT.findIndex((t) => e >= t && e < t + SHOW);
    const lastNews = NEWS_AT.reduce((acc, t, i) => (e >= t ? i : acc), -1);

    // controls
    $("bStart").hidden = started;
    $("bPause").hidden = !started || ended;
    $("bNext").hidden = !started || ended;
    $("bReset").hidden = !started;
    $("bPause").textContent = st.pausedAt ? "Resume ▶" : "Pause ❚❚";
    $("bSound").textContent = "Sound: " + (muted ? "off" : "on");

    // clock
    const clock = $("clock");
    clock.textContent = fmt(remaining);
    clock.classList.toggle("paused", !!st.pausedAt);
    clock.classList.toggle("low", started && !ended && remaining <= 120);
    clock.classList.toggle("out", ended);
    document.title = (started ? fmt(remaining) + " · " : "") + "Live session · Patch or Panic?";

    // phase + sub line
    let phase = "Ready", sub = "Press Start when every group has its fact sheet.", hot = false;
    if (started) {
      const next = (label, t) => `${label} in <b>${fmt(t - e)}</b>`;
      if (ended) { phase = "Time's up"; sub = "Lock in your final remediation plan."; hot = true; }
      else if (live >= 0) { phase = `Breaking News #${live + 1}`; hot = true; sub = `On screen for <b>${fmtShort(NEWS_AT[live] + SHOW - e)}</b> · copy what you need`; }
      else if (e >= FINAL) { phase = "Final assessment"; sub = next("Session ends", TOTAL); }
      else if (lastNews < 0) { phase = "Initial assessment"; sub = next("Breaking News #1", NEWS_AT[0]); }
      else {
        phase = `Respond to Breaking News #${lastNews + 1}`;
        sub = lastNews + 1 < NEWS_AT.length ? next(`Breaking News #${lastNews + 2}`, NEWS_AT[lastNews + 1]) : next("Final assessment", FINAL);
      }
      if (st.pausedAt) sub = "Paused · " + sub;
    }
    $("phase").textContent = phase;
    $("phase").classList.toggle("hot", hot);
    $("sub").innerHTML = sub;

    // timeline
    const p = (e / TOTAL) * 100 + "%";
    $("fill").style.width = p;
    $("now").style.left = `calc(${p} - 1px)`;
    document.querySelectorAll("#tlabels span").forEach((s) => s.classList.toggle("done", started && e >= Number(s.dataset.t)));

    // past announcements
    const count = started ? lastNews + 1 : 0;
    if (count !== pastCount) {
      pastCount = count;
      $("past").innerHTML = count
        ? NEWS.slice(0, count).map((n, i) => `<button data-i="${i}"><small>#${n.n}</small>${esc(n.title)}${n.cve ? " · " + n.cve : ""}</button>`).join("")
        : '<p class="none">None yet.</p>';
    }

    // overlay
    let want = null;
    if (replay !== null) want = "replay-" + replay;
    else if (live >= 0 && !st.dismissed.includes(live)) want = "live-" + live;
    if (want !== shownIdx) {
      shownIdx = want;
      if (want) renderNews(Number(want.split("-")[1])); else $("news").hidden = true;
    }
    if (want) {
      $("nClock").textContent = started ? fmt(remaining) : fmt(TOTAL);
      if (want.startsWith("live")) {
        const left = NEWS_AT[live] + SHOW - e;
        $("nLeftLbl").textContent = st.pausedAt ? "Paused" : "On screen";
        $("nLeft").textContent = fmtShort(left);
        $("nProg").style.transform = `scaleX(${Math.max(0, left / SHOW)})`;
      } else {
        $("nLeftLbl").textContent = "Replay";
        $("nLeft").textContent = "—";
        $("nProg").style.transform = "scaleX(0)";
      }
    }

    if (started && !muted && !st.pausedAt && !ended && (!ctx || ctx.state !== "running")) showUnlock();
  }

  /* ---------------- controls ---------------- */
  function start() { if (st.startedAt) return; audio(); st = fresh(); st.startedAt = Date.now(); save(); tick(); }
  function togglePause() {
    if (!st.startedAt || elapsed() >= TOTAL) return;
    if (st.pausedAt) { st.pausedTotal += Date.now() - st.pausedAt; st.pausedAt = null; }
    else st.pausedAt = Date.now();
    save(); tick();
  }
  function nextEvent() {
    if (!st.startedAt) return;
    const e = elapsed();
    const t = JUMP_POINTS.find((x) => x > e + 0.5);
    if (t === undefined) return;
    replay = null;
    jumpTo(t); tick();
  }
  function closeNews() {
    if (replay !== null) replay = null;
    else {
      const e = elapsed(), live = NEWS_AT.findIndex((t) => e >= t && e < t + SHOW);
      if (live >= 0 && !st.dismissed.includes(live)) { st.dismissed.push(live); save(); }
    }
    tick();
  }
  function toggleMute() { muted = !muted; localStorage.setItem("pop-mute", muted ? "1" : "0"); if (muted) $("unlock").hidden = true; else audio(); tick(); }
  function toggleFull() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); }

  $("bStart").onclick = start;
  $("bPause").onclick = togglePause;
  $("bNext").onclick = nextEvent;
  $("bReset").onclick = () => { if (confirm("Reset the session clock to 50:00?")) { st = fresh(); save(); replay = null; pastCount = -1; tick(); } };
  $("bSound").onclick = toggleMute;
  $("bTest").onclick = () => { audio(); if (ctx) { $("unlock").hidden = true; if (!muted) SOUNDS.alarm(); } };
  $("bFull").onclick = toggleFull;
  $("nClose").onclick = closeNews;
  $("past").addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (b) { replay = Number(b.dataset.i); tick(); } });
  document.addEventListener("keydown", (ev) => {
    if (ev.target.closest("input, textarea")) return;
    if (ev.code === "Space") { ev.preventDefault(); st.startedAt ? togglePause() : start(); }
    else if (ev.key === "n" || ev.key === "N") nextEvent();
    else if (ev.key === "m" || ev.key === "M") toggleMute();
    else if (ev.key === "f" || ev.key === "F") toggleFull();
    else if (ev.key === "Escape") closeNews();
  });

  // keep Space for the clock, not for re-clicking the last focused button
  document.addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (b) b.blur(); });

  tick();
  setInterval(tick, 200);
}

/* ---------------- lecturer unlock ----------------
   The news text ships only as AES-GCM ciphertext (assets/news.enc.js).
   It is decrypted in this browser with the lecturer passphrase and kept
   in sessionStorage, so a reload in the same tab does not ask again. */
(() => {
  const SKEY = "pop-news-v1";
  const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function decrypt(pass) {
    const E = NEWS_ENC;
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: fromB64(E.salt), iterations: E.iter }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(E.iv) }, key, fromB64(E.ct));
    return JSON.parse(new TextDecoder().decode(pt));
  }
  const lock = document.getElementById("lock");
  const go = (news) => { lock.hidden = true; bootLive(news); };
  try { const saved = JSON.parse(sessionStorage.getItem(SKEY)); if (saved) return go(saved); } catch {}
  lock.hidden = false;
  const form = document.getElementById("lockForm"), input = document.getElementById("lockPass"), msg = document.getElementById("lockMsg");
  input.focus();
  form.onsubmit = async (ev) => {
    ev.preventDefault();
    msg.textContent = "Checking…";
    try {
      const news = await decrypt(input.value.trim());
      sessionStorage.setItem(SKEY, JSON.stringify(news));
      input.value = "";
      go(news);
    } catch { msg.textContent = "Wrong passphrase."; input.select(); }
  };
})();
