"use strict";
/* Safe Gamer app logic. Everything runs in the browser; nothing is sent anywhere.
 * Progress (checklist ticks, platform choice) is kept in localStorage on this device only. */
(() => {
  const D = window.SG_DATA;
  const $ = (id) => document.getElementById(id);
  const el = (tag, attrs, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "text") e.textContent = v;
      else if (k === "class") e.className = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : String(v));
    }
    for (const k of kids.flat()) if (k != null && k !== false) e.append(k instanceof Node ? k : document.createTextNode(String(k)));
    return e;
  };
  const store = {
    get(k, d) { try { const v = localStorage.getItem("sg." + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("sg." + k, JSON.stringify(v)); } catch { /* private mode */ } },
  };

  /* ---------- tabs ---------- */
  function showTab(name) {
    for (const b of document.querySelectorAll(".tab")) b.setAttribute("aria-selected", String(b.dataset.tab === name));
    for (const id of ["check", "phish", "scam", "quiz", "pw", "acct", "vpn", "recover", "report"]) $("tab-" + id).hidden = id !== name;
    if (name === "quiz") startQuiz();
  }
  document.getElementById("tabs").addEventListener("click", (e) => {
    const b = e.target.closest(".tab"); if (b) showTab(b.dataset.tab);
  });

  /* ---------- checklist ---------- */
  let plat = store.get("plat", "pc");
  const ticked = () => store.get("ticks", {});
  const RING_C = 327; // circumference, 2·π·r with r=52
  // Honest protection meter: driven only by how many checklist steps the user has actually ticked.
  function updateMeter(done, total) {
    const dash = $("dash"); if (!dash) return;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const fg = $("ringFg"); if (fg) fg.setAttribute("stroke-dashoffset", String(RING_C * (1 - pct / 100)));
    $("ringPct").textContent = pct + "%";
    let level = "low", status = "Let's lock it down", sub = "Tick off your checklist below to raise your protection level.";
    if (pct === 100) { level = "high"; status = "Well protected 🛡️"; sub = `All ${total} steps done — you're a hard target now.`; }
    else if (pct >= 50) { level = "mid"; status = "Getting there"; sub = `${done} of ${total} steps done — keep going.`; }
    else if (pct > 0) { level = "low"; status = "Making a start"; sub = `${done} of ${total} steps done — a few quick wins left.`; }
    dash.className = "dash level-" + level;
    $("dashStatus").textContent = status;
    $("dashSub").textContent = sub;
  }
  function renderChecklist() {
    for (const b of document.querySelectorAll(".pbtn")) b.setAttribute("aria-pressed", String(b.dataset.plat === plat));
    const items = D.CHECKLIST.filter((it) => it.platforms.includes("all") || it.platforms.includes(plat));
    const marks = ticked();
    const done = items.filter((it) => marks[it.id]).length;
    $("progress").textContent = done === items.length
      ? `All ${items.length} done — nice work. You're a hard target now. 🛡️`
      : `${done} of ${items.length} done`;
    $("progress").className = "progress" + (done === items.length ? " all" : "");
    updateMeter(done, items.length);
    $("checklist").replaceChildren(...items.map((it) => {
      const on = !!marks[it.id];
      return el("li", { class: "citem" + (on ? " on" : "") },
        el("label", { class: "crow" },
          el("input", { type: "checkbox", checked: on || undefined, onchange: (e) => {
            const m = ticked(); if (e.target.checked) m[it.id] = 1; else delete m[it.id]; store.set("ticks", m); renderChecklist();
          } }),
          el("span", { class: "ctitle", text: it.title })),
        el("p", { class: "cwhy", text: it.why }),
        it.link ? el("p", { class: "clink" }, el("a", { href: it.link, target: "_blank", rel: "noopener noreferrer", text: (it.linkText || "Learn how") + " ↗" })) : null);
    }));
  }
  for (const b of document.querySelectorAll(".pbtn")) b.addEventListener("click", () => { plat = b.dataset.plat; store.set("plat", plat); renderChecklist(); });

  /* ---------- phishing / link inspector ---------- */
  // Work out the real destination of a link, and flag common tricks. All local string work.
  function inspect(raw) {
    const notes = [];
    let s = raw.trim();
    if (!s) return null;
    // An "@" in the authority sends you to whatever is AFTER it; the rest is a decoy.
    const hasAt = /^[a-z][a-z0-9+.-]*:\/\/[^/]*@/i.test(s) || /^[^/\s]*@[^/\s]+\.[^/\s]+/.test(s.replace(/^[a-z]+:\/\//i, ""));
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = "http://" + s; // assume http so we can parse a bare domain
    let u;
    try { u = new URL(s); } catch { return { ok: false, raw }; }
    const host = u.hostname.toLowerCase();
    const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(":");
    const labels = host.split(".");
    const tld = labels.slice(-1)[0];
    const registrable = labels.length >= 2 ? labels.slice(-2).join(".") : host;

    if (hasAt) notes.push({ bad: true, text: "This link has an “@” in it. Browsers ignore everything before the @ and send you to what comes after — a classic trick to hide the real address." });
    if (u.protocol === "http:") notes.push({ bad: false, text: "Not secure (http, not https). On its own that's just a warning, but never type a password on an http page." });
    if (isIp) notes.push({ bad: true, text: "This goes to a raw IP address, not a named website. Real services almost never ask you to log in at an IP." });
    if (/xn--/.test(host)) notes.push({ bad: true, text: "This uses “punycode” (xn--), which can make foreign letters look like normal ones to disguise a fake domain." });
    if (labels.length >= 4 && !isIp) notes.push({ bad: false, text: "Lots of dots. Remember: only the last two parts before the first single slash are the real site — the rest can be made up to look official." });
    if (/-/.test(registrable) && /(support|secure|login|verify|account|official|help)/.test(registrable))
      notes.push({ bad: true, text: `The real site here is “${registrable}”. Scammers bolt official-sounding words onto their own domain — the real company's login isn't on a separate “-support/-verify” address.` });

    return { ok: true, raw, registrable, host, tld, isIp, notes, secure: u.protocol === "https:" && !hasAt };
  }
  function renderInspect(r) {
    const box = $("phishResult"); box.hidden = false;
    if (!r || !r.ok) { box.className = "result bad"; box.replaceChildren(el("p", { text: "That doesn't look like a link. Paste something like example.com/login." })); return; }
    const anyBad = r.notes.some((n) => n.bad) || r.isIp;
    box.className = "result " + (anyBad ? "bad" : "ok");
    box.replaceChildren(
      el("p", { class: "realdom" }, "The real website this goes to is: ", el("b", { text: r.registrable })),
      el("p", { class: "verdictline", text: anyBad ? "⚠️ Be careful — this has warning signs:" : "No obvious tricks found. Still, only log in if you're sure it's the official site." }),
      el("ul", { class: "pnotes" }, (r.notes.length ? r.notes : [{ bad: false, text: "Nothing unusual in how the link is built." }]).map((n) =>
        el("li", { class: n.bad ? "pbad" : "pmild", text: (n.bad ? "❌ " : "• ") + n.text }))));
  }
  $("phishForm").addEventListener("submit", (e) => { e.preventDefault(); renderInspect(inspect($("urlInput").value)); });

  /* ---------- scam message check ---------- */
  // Pull any web addresses out of pasted text, so we can inspect the link too.
  function findUrls(text) {
    const m = text.match(/\b(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s]*)?/gi) || [];
    const out = [];
    for (let s of m) { s = s.replace(/[)\].,>"'!?]+$/, ""); if (/\.[a-z]{2,}/i.test(s) && !out.includes(s)) out.push(s); }
    return out;
  }
  // Match the pasted message against known scam playbooks, and inspect any link in it.
  function analyseScam(text) {
    const t = (text || "").trim();
    if (!t) return null;
    const matched = (D.SCAM_PATTERNS || []).filter((p) => p.match.some((re) => re.test(t)));
    const urls = findUrls(t);
    let link = null;
    for (const u of urls) { const r = inspect(u); if (r && r.ok) { link = r; if (r.notes.some((n) => n.bad) || r.isIp) break; } }
    return { matched, link, hadLink: urls.length > 0 };
  }
  function renderScam(res) {
    const box = $("scamResult"); box.hidden = false;
    if (!res) { box.className = "result"; box.replaceChildren(el("p", { text: "Paste a message to check it." })); return; }
    const linkBad = res.link && (res.link.notes.some((n) => n.bad) || res.link.isIp);
    const danger = res.matched.length > 0 || linkBad;
    box.className = "result " + (danger ? "bad" : "ok");
    const kids = [el("p", { class: "verdictline",
      text: danger ? "⚠️ This looks like a scam. Here's why:" : (res.hadLink ? "No known scam pattern spotted — but stay careful." : "No known scam pattern spotted.") })];
    for (const p of res.matched) {
      kids.push(el("div", { class: "scamhit" },
        el("p", { class: "realdom" }, (p.emoji ? p.emoji + " " : ""), el("b", { text: p.name })),
        el("p", { text: "What they're after: " + p.want }),
        el("ul", { class: "pnotes" }, p.flags.map((f) => el("li", { class: "pbad", text: "❌ " + f }))),
        el("p", { class: "scamtodo" }, el("b", { text: "What to do:" })),
        el("ul", { class: "pnotes" }, p.todo.map((d) => el("li", { class: "pmild", text: "• " + d })))));
    }
    if (res.link) {
      kids.push(el("div", { class: "scamhit" },
        el("p", { class: "realdom" }, "🔗 The link in this message really goes to: ", el("b", { text: res.link.registrable })),
        res.link.notes.length
          ? el("ul", { class: "pnotes" }, res.link.notes.map((n) => el("li", { class: n.bad ? "pbad" : "pmild", text: (n.bad ? "❌ " : "• ") + n.text })))
          : el("p", { class: "small", text: "Nothing unusual in how the link is built — but a tidy-looking link can still be a fake, so don't log in through it." })));
    }
    if (!danger) {
      kids.push(el("ul", { class: "pnotes" },
        el("li", { class: "pmild", text: "• No match doesn't mean it's safe — new scams appear all the time." }),
        el("li", { class: "pmild", text: "• Never log in through a link someone sent you. Open the official app or website yourself." })));
    }
    box.replaceChildren(...kids);
  }
  $("scamForm").addEventListener("submit", (e) => { e.preventDefault(); renderScam(analyseScam($("scamInput").value)); });

  /* ---------- quiz ---------- */
  let qOrder = [], qi = 0, qScore = 0, qAnswered = false;
  function startQuiz() {
    qOrder = D.QUIZ.map((_, i) => i).sort(() => Math.random() - 0.5);
    qi = 0; qScore = 0; qAnswered = false; $("quizRestart").hidden = true; renderQuiz();
  }
  function renderQuiz() {
    if (qi >= qOrder.length) {
      $("quizCard").replaceChildren(el("div", { class: "qdone" },
        el("p", { class: "qbig", text: `You scored ${qScore} / ${qOrder.length}` }),
        el("p", { text: qScore === qOrder.length ? "Perfect — you've got a sharp eye for fakes. 👏" : "Good practice. The trick every time: read the real domain (the part just before the first single slash), letter by letter." })));
      $("quizScore").textContent = ""; $("quizRestart").hidden = false; return;
    }
    const item = D.QUIZ[qOrder[qi]]; qAnswered = false;
    $("quizScore").textContent = `Question ${qi + 1} of ${qOrder.length} · Score ${qScore}`;
    $("quizCard").replaceChildren(
      el("p", { class: "qprompt", text: "Real and safe, or a scam?" }),
      el("div", { class: "qsample", text: item.text }),
      el("div", { class: "qbtns" },
        el("button", { type: "button", class: "btn ok", text: "✅ Looks real", onclick: () => answer(true) }),
        el("button", { type: "button", class: "btn danger", text: "🚩 It's a scam", onclick: () => answer(false) })),
      el("p", { class: "qexplain", id: "qexplain", hidden: true }));
  }
  function answer(guessSafe) {
    if (qAnswered) return; qAnswered = true;
    const item = D.QUIZ[qOrder[qi]];
    const right = guessSafe === item.safe; if (right) qScore++;
    const ex = $("qexplain"); ex.hidden = false;
    ex.className = "qexplain " + (right ? "right" : "wrong");
    ex.textContent = (right ? "✅ Correct. " : "❌ Not quite. ") + item.explain;
    $("quizCard").querySelectorAll(".qbtns .btn").forEach((b) => b.setAttribute("disabled", ""));
    $("quizCard").append(el("button", { type: "button", class: "btn next", text: qi + 1 >= qOrder.length ? "See my score" : "Next →", onclick: () => { qi++; renderQuiz(); } }));
  }
  $("quizRestart").addEventListener("click", startQuiz);

  /* ---------- password strength (on-device only) ---------- */
  function scorePw(pw) {
    const notes = []; let score = 0;
    const len = pw.length;
    if (len === 0) return { score: 0, label: "", notes: [] };
    if (D.COMMON_PASSWORDS.includes(pw.toLowerCase())) {
      return { score: 0, label: "Very weak", notes: [{ bad: true, text: "This is one of the most common passwords in the world — it would be guessed instantly. Pick something else." }] };
    }
    if (len < 8) notes.push({ bad: true, text: "Too short. Aim for at least 12 characters." });
    else if (len < 12) { score += 1; notes.push({ bad: false, text: "Okay length, but 12+ characters is much safer." }); }
    else if (len < 16) { score += 2; notes.push({ bad: false, text: "Good length." }); }
    else { score += 3; notes.push({ bad: false, text: "Great length — length matters more than anything." }); }
    const classes = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((re) => re.test(pw)).length;
    score += classes - 1;
    if (classes <= 2) notes.push({ bad: false, text: "Mix in capitals, numbers and symbols to make it harder." });
    if (/^[a-zA-Z]+\d{1,4}$/.test(pw)) notes.push({ bad: true, text: "“A word followed by a few numbers” is a pattern attackers try first." });
    if (/(.)\1\1/.test(pw)) notes.push({ bad: true, text: "Repeated characters (like aaa or 111) are easy to guess." });
    score = Math.max(0, Math.min(5, score));
    const labels = ["Very weak", "Weak", "Fair", "Good", "Strong", "Very strong"];
    if (notes.every((n) => !n.bad) && score >= 4)
      notes.push({ bad: false, text: "Even a strong password is best kept in a password manager, and used on only one account." });
    return { score, label: labels[score], notes };
  }
  function renderPw() {
    const pw = $("pwInput").value;
    const r = scorePw(pw);
    const pct = (r.score / 5) * 100;
    const bar = $("pwBar"); bar.style.width = pct + "%";
    bar.className = "bar s" + r.score;
    $("pwVerdict").textContent = pw ? r.label : "";
    $("pwVerdict").className = "verdict s" + r.score;
    $("pwNotes").replaceChildren(...r.notes.map((n) => el("li", { class: n.bad ? "pbad" : "pmild", text: (n.bad ? "❌ " : "• ") + n.text })));
  }
  $("pwInput").addEventListener("input", renderPw);
  $("pwShow").addEventListener("click", () => {
    const i = $("pwInput"); const show = i.type === "password";
    i.type = show ? "text" : "password"; $("pwShow").textContent = show ? "Hide" : "Show"; $("pwShow").setAttribute("aria-pressed", String(show));
  });

  /* ---------- accounts ---------- */
  $("accounts").replaceChildren(...D.ACCOUNTS.map((a) => el("div", { class: "acard" },
    el("h3", { text: a.name }),
    el("p", { class: "anote", text: a.note }),
    el("a", { class: "btn", href: a.twofa, target: "_blank", rel: "noopener noreferrer", text: "Set up 2FA ↗" }))));

  /* ---------- recover ---------- */
  $("recover").replaceChildren(...D.RECOVER.map((s) => el("li", { class: "step" },
    el("b", { text: s.title }), el("span", { text: " — " + s.detail }))));

  /* ---------- report an attack ---------- */
  let rSit = null; // selected situation id
  function channelCard(id) {
    const c = D.REPORT_CHANNELS[id]; if (!c) return null;
    return el("div", { class: "acard" },
      el("h3", { text: c.name }),
      el("p", { class: "awho", text: c.who }),
      el("p", { class: "anote", text: c.detail }),
      c.url ? el("a", { class: "btn", href: c.url, target: "_blank", rel: "noopener noreferrer", text: c.action + " ↗" })
            : el("p", { class: "aaction", text: c.action }));
  }
  function renderReportChannels() {
    const ids = rSit ? (D.REPORT_SITUATIONS.find((s) => s.id === rSit) || {}).channels || [] : Object.keys(D.REPORT_CHANNELS);
    $("rChannels").replaceChildren(...ids.map(channelCard).filter(Boolean));
  }
  function renderReport() {
    $("rSituations").replaceChildren(...D.REPORT_SITUATIONS.map((s) => el("button", {
      type: "button", class: "pbtn", "aria-pressed": String(rSit === s.id),
      text: s.label, onclick: () => { rSit = rSit === s.id ? null : s.id; renderReport(); } })));
    const s = rSit && D.REPORT_SITUATIONS.find((x) => x.id === rSit);
    $("rNote").hidden = !s; if (s) $("rNote").textContent = s.note;
    renderReportChannels();
  }
  function buildReport() {
    const v = (id) => $(id).value.trim();
    const s = rSit && D.REPORT_SITUATIONS.find((x) => x.id === rSit);
    const L = [];
    L.push("CYBER INCIDENT / SCAM REPORT", "(prepared with Safe Gamer — safe-gamer.ample.run)", "");
    L.push("What happened: " + (s ? s.label : "(not specified)"));
    if (v("rPlatform")) L.push("Platform or game: " + v("rPlatform"));
    if (v("rUser")) L.push("Their username/handle: " + v("rUser"));
    if (v("rWhen")) L.push("When: " + v("rWhen"));
    if (v("rAmount")) L.push("Amount lost: " + v("rAmount"));
    if (v("rWhat")) L.push("", "The scam link or message:", v("rWhat"));
    if (v("rMore")) L.push("", "Other details:", v("rMore"));
    L.push("", "Note: I could not obtain the attacker's IP address. Modern attacks route through botnets and VPNs, so a victim-visible IP is unreliable. I'm asking that the platform and ISP logs be checked through the proper legal process.");
    if (s && s.channels.length) L.push("", "Reporting to: " + s.channels.map((id) => (D.REPORT_CHANNELS[id] || {}).name).filter(Boolean).join(", ") + ".");
    L.push("", "Name: ____________________");
    const out = $("rOut");
    out.value = L.join("\n"); out.hidden = false; $("rCopy").hidden = false;
  }
  async function copyReport(btn) {
    const t = $("rOut"); if (t.hidden) return;
    let ok = false;
    try { await navigator.clipboard.writeText(t.value); ok = true; } catch { t.focus(); t.select(); }
    btn.textContent = ok ? "✓ Copied" : "Select all and copy";
    setTimeout(() => { btn.textContent = "📋 Copy report"; }, 2500);
  }
  $("rBuild").addEventListener("click", buildReport);
  $("rCopy").addEventListener("click", (e) => copyReport(e.currentTarget));
  renderReport();

  /* ---------- go ---------- */
  renderChecklist();
})();
