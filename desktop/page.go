package main

// The local page. Styles are inline; the script is served separately at /app.js so the page
// keeps a strict content-security-policy (scripts only from this app).
const pageHTML = `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Safe Gamer — PC Check</title>
<style>
  :root { --bg:#0b1220; --panel:#121c2e; --ink:#e8eef7; --muted:#9db0c9; --line:#263447;
    --good:#35d08a; --warn:#ffb547; --bad:#ff6b6b; --info:#3aa0ff;
    color-scheme:dark; font:16px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif; }
  * { box-sizing:border-box; }
  body { margin:0; color:var(--ink); min-height:100vh;
    background:radial-gradient(900px 500px at 12% -5%,rgba(58,160,255,.18),transparent 60%),
      radial-gradient(800px 500px at 100% 0%,rgba(53,208,138,.16),transparent 60%),var(--bg); }
  .wrap { max-width:760px; margin:0 auto; padding:26px 16px 48px; }
  h1 { margin:0; font-size:26px; }
  .tag { color:var(--muted); margin:8px 0 2px; }
  .bar { display:flex; align-items:center; gap:12px; flex-wrap:wrap; margin:16px 0; }
  .btn { font:inherit; font-weight:700; cursor:pointer; color:#04121a; border:0; border-radius:12px;
    padding:10px 16px; background:linear-gradient(180deg,#46e49b,var(--good)); }
  .btn.ghost { background:transparent; color:var(--ink); border:1px solid var(--line); }
  .btn.small { padding:7px 12px; font-size:14px; }
  .summary { font-weight:800; }
  .cards { display:grid; gap:12px; margin-top:8px; }
  .card { border:1px solid var(--line); border-left-width:5px; border-radius:12px; padding:14px 16px; background:var(--panel); }
  .card.good { border-left-color:var(--good); }
  .card.warn { border-left-color:var(--warn); }
  .card.bad { border-left-color:var(--bad); }
  .card.info, .card.unknown { border-left-color:var(--info); }
  .chead { display:flex; align-items:center; gap:10px; }
  .pill { font-size:12px; font-weight:800; padding:3px 9px; border-radius:999px; }
  .pill.good { background:rgba(53,208,138,.18); color:var(--good); }
  .pill.warn { background:rgba(255,181,71,.18); color:var(--warn); }
  .pill.bad { background:rgba(255,107,107,.18); color:var(--bad); }
  .pill.info, .pill.unknown { background:rgba(58,160,255,.18); color:var(--info); }
  .ctitle { font-weight:700; font-size:17px; }
  .cdetail { margin:8px 0 0; }
  .cfix { margin:8px 0 0; color:var(--muted); font-size:14.5px; }
  .foot { color:var(--muted); font-size:13px; margin-top:20px; }
  .foot b { color:var(--ink); }
</style>
</head>
<body>
<div class="wrap">
  <h1>🛡️ Safe Gamer — PC Check</h1>
  <p class="tag">A quick, honest look at your Windows security settings. It only reads them — it never changes anything, and nothing leaves your PC.</p>
  <div class="bar">
    <button type="button" class="btn" id="scan">🔄 Scan my PC</button>
    <span class="summary" id="summary"></span>
  </div>
  <div class="cards" id="cards"></div>
  <p class="foot"><b>What this is:</b> a helper that checks your defences are switched on and guides you to Windows' own settings to fix anything. It doesn't replace your antivirus — Windows Defender does the real protecting; this makes sure it's on.</p>
</div>
<script src="/app.js"></script>
</body>
</html>`

const appJS = `"use strict";
(function () {
  var token = new URLSearchParams(location.search).get("t") || "";
  var meta = {
    good:    { pill: "Good",    emoji: "✅" },
    warn:    { pill: "Heads up", emoji: "⚠️" },
    bad:     { pill: "Fix this", emoji: "❌" },
    info:    { pill: "Info",    emoji: "ℹ️" },
    unknown: { pill: "Unknown", emoji: "❓" }
  };
  var $ = function (id) { return document.getElementById(id); };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function openSetting(target) {
    fetch("/api/open?t=" + encodeURIComponent(token) + "&target=" + encodeURIComponent(target)).catch(function(){});
  }

  function render(data) {
    var checks = (data && data.checks) || [];
    var counts = { good: 0, warn: 0, bad: 0, info: 0, unknown: 0 };
    var cards = $("cards");
    cards.replaceChildren();
    checks.forEach(function (c) {
      counts[c.status] = (counts[c.status] || 0) + 1;
      var m = meta[c.status] || meta.unknown;
      var card = el("div", "card " + c.status);
      var head = el("div", "chead");
      head.appendChild(el("span", "pill " + c.status, m.emoji + " " + m.pill));
      head.appendChild(el("span", "ctitle", c.title));
      card.appendChild(head);
      if (c.detail) card.appendChild(el("p", "cdetail", c.detail));
      if (c.fix) card.appendChild(el("p", "cfix", "What to do: " + c.fix));
      if (c.open) {
        var b = el("button", "btn ghost small", "Open the Windows setting ↗");
        b.type = "button";
        b.addEventListener("click", function () { openSetting(c.open); });
        card.appendChild(b);
      }
      cards.appendChild(card);
    });
    var s = $("summary");
    if (data && data.os && data.os !== "windows") {
      s.textContent = "Preview mode (the real checks run on Windows).";
    } else if (counts.bad > 0) {
      s.textContent = counts.bad + " thing(s) to fix, " + counts.warn + " to look at.";
      s.style.color = "var(--bad)";
    } else if (counts.warn > 0) {
      s.textContent = "Mostly good — " + counts.warn + " thing(s) worth a look.";
      s.style.color = "var(--warn)";
    } else {
      s.textContent = "All your main defences look good. 🛡️";
      s.style.color = "var(--good)";
    }
  }

  function scan() {
    $("summary").textContent = "Checking…";
    $("summary").style.color = "var(--muted)";
    fetch("/api/checks?t=" + encodeURIComponent(token))
      .then(function (r) { return r.json(); })
      .then(render)
      .catch(function () { $("summary").textContent = "Couldn't run the checks."; });
  }

  $("scan").addEventListener("click", scan);
  scan();
})();`
