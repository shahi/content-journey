// Version 2, part 1: home dashboard, board, thumbnails + hover preview, search palette, YouTube matching,
// weekly target, scripts, settings. Loaded before app.js; helpers such as $, T and DB come from there.

const L = (bn, en) => (LANG === "bn" ? bn : en);
Object.assign(I18N.bn, {
  navHome: "হোম", navBoard: "বোর্ড", navReport: "সাপ্তাহিক রিপোর্ট", navScripts: "স্ক্রিপ্ট", navRivals: "প্রতিযোগী", navMore: "আরও",
  pageHome: "🏠 হোম", subHome: "আজকের কাজ, পরের আপলোড আর চ্যানেলের অবস্থা এক জায়গায়",
  pageBoard: "🗂️ কন্টেন্ট বোর্ড", subBoard: "কার্ড টেনে এক ধাপ থেকে আরেক ধাপে নিন",
  pageReport: "🧾 সাপ্তাহিক রিপোর্ট", subReport: "কী ভালো গেল, কী বাদ পড়ল, সামনে কী করবেন",
  pageScripts: "✍️ স্ক্রিপ্ট", subScripts: "এখানে লিখুন, পড়তে কত মিনিট লাগবে সাথে সাথে দেখুন",
  pageRivals: "🔭 প্রতিযোগী চ্যানেল", subRivals: "অন্য বাংলা চ্যানেলের গ্রোথ আর হিট ভিডিও",
  pageSettings: "⚙️ সেটিংস", subSettings: "লক্ষ্য, নোটিফিকেশন আর ফোনে দেখা",
  palBtn: "খুঁজুন", palPh: "ভিডিও, পেজ, আইডিয়া বা কাজ খুঁজুন…", calThumbs: "🖼️ থাম্বনেইল", matchTitle: "▶️ YouTube ভিডিও মেলান",
});
Object.assign(I18N.en, {
  navHome: "Home", navBoard: "Board", navReport: "Weekly report", navScripts: "Scripts", navRivals: "Competitors", navMore: "More",
  pageHome: "🏠 Home", subHome: "Today's work, the next upload and the channel in one place",
  pageBoard: "🗂️ Content board", subBoard: "Drag a card from one step to the next",
  pageReport: "🧾 Weekly report", subReport: "What went well, what slipped, what to do next",
  pageScripts: "✍️ Scripts", subScripts: "Write here and see the reading time as you type",
  pageRivals: "🔭 Competitor channels", subRivals: "Growth and hit videos of other Bangla channels",
  pageSettings: "⚙️ Settings", subSettings: "Targets, notifications and phone view",
  palBtn: "Search", palPh: "Search videos, pages, ideas or actions…", calThumbs: "🖼️ Thumbnails", matchTitle: "▶️ Match YouTube videos",
});

let READONLY = false, CONFIG = null;
let calThumbs = localStorage.getItem("cj-calthumbs") !== "0";
const KPI_VIEWS = ["calendar", "list", "stats"];
const STATS_VIEWS = ["home", "calendar", "board", "list", "stats", "report", "rivals"];
const DAY = 864e5, HOUR = 36e5;
const setting = (k, dflt) => ({ ...dflt, ...((DB.settings || {})[k] || {}) });
const weekTarget = () => setting("weekTarget", { long: 1, short: 3 });
const weekStart = (d = new Date()) => { const x = addDays(d, -wdIdx(d)); x.setHours(0, 0, 0, 0); return x; };

async function loadConfig() {
  try { const r = await fetch("/api/config"); if (r.ok) CONFIG = await r.json(); } catch { /* an older server has no config */ }
  READONLY = !!CONFIG?.readonly;
  document.body.classList.toggle("ro", READONLY);
}

/* ================= video facts ================= */
const ytList = () => (STATS && STATS.ytVideos) || [];
const ytPub = (id) => { const p = STATS?.ytMeta?.[id]?.pub; return p ? new Date(p) : null; };
const ytIdOf = (url) => (String(url || "").match(/(?:shorts\/|v=|youtu\.be\/|live\/|embed\/)([\w-]{11})/) || [])[1] || null;
const itemYt = (it) => ytIdOf(it.platforms?.youtube?.url) || ytFor(it)?.id || null;
const ytUrl = (v) => `https://www.youtube.com/${v.kind === "short" ? "shorts/" : "watch?v="}${v.id}`;
const ytImg = (id) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
const timeOf = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

/* Views history of one video as [[ms, views]…], starting from 0 at publish time when that is known. */
function ptsOf(id) {
  const raw = (STATS?.ytVideoPts?.[id] || []).map(([s, v]) => [new Date(s).getTime(), v]);
  const days = new Set((STATS?.ytVideoPts?.[id] || []).map(([s]) => s.slice(0, 10)));
  for (const [d, v] of Object.entries(STATS?.ytVideoHist?.[id] || {})) if (!days.has(d)) raw.push([parse(d).getTime() + 12 * HOUR, v]);
  const pub = ytPub(id);
  const pts = raw.filter((p) => !pub || p[0] > pub.getTime()).sort((a, b) => a[0] - b[0]);
  if (pub) pts.unshift([pub.getTime(), 0]);
  let top = 0;
  return pts.map(([t, v]) => [t, (top = Math.max(top, v))]);
}
/* Views at a moment, or null when no stored point is close enough to say. */
function viewsAt(id, ms, tol) {
  const pts = ptsOf(id);
  if (!pts.length || !pts.some((p) => Math.abs(p[0] - ms) <= tol)) return null;
  const after = pts.findIndex((p) => p[0] >= ms);
  if (after === 0) return pts[0][1];
  if (after < 0) return pts[pts.length - 1][1];
  const [a, b] = [pts[after - 1], pts[after]];
  return Math.round(a[1] + ((b[1] - a[1]) * (ms - a[0])) / (b[0] - a[0] || 1));
}
const AGES = [[1, 12 * HOUR], [7, 1.5 * DAY], [30, 4 * DAY]];
function viewsAfter(id, days) {
  const pub = ytPub(id), tol = AGES.find((a) => a[0] === days)[1];
  if (!pub) return null;
  const at = pub.getTime() + days * DAY;
  return at > Date.now() ? null : viewsAt(id, at, tol);
}
/* Views gained between two moments; null when the history does not cover them. */
function gained(id, from, to) {
  const pub = ytPub(id), end = viewsAt(id, Math.min(to, Date.now()), 1.5 * DAY);
  if (end == null) return null;
  if (pub && pub.getTime() >= from) return pub.getTime() < to ? end : 0;
  const start = viewsAt(id, from, 1.5 * DAY);
  return start == null ? null : Math.max(0, end - start);
}

/* ================= thumbnails ================= */
function thumbErr(img) { const alt = img.dataset.alt; if (alt) { img.dataset.alt = ""; img.src = alt; } else img.remove(); }
function thumbBox(it, cls = "") {
  const yt = itemYt(it), local = it.folder ? `/api/thumb?dir=${encodeURIComponent(it.folder)}` : "", src = local || (yt ? ytImg(yt) : "");
  let h = 0; for (const c of it.title || "") h = (h * 31 + c.charCodeAt(0)) % 360;
  return `<span class="tb ${cls}" style="--h:${h}"><b>${esc(it.emoji || "🎬")}</b>${src ? `<img loading="lazy" src="${esc(src)}" data-alt="${local && yt ? ytImg(yt) : ""}" onload="this.classList.add('in')" onerror="thumbErr(this)" alt="">` : ""}</span>`;
}
const vidThumb = (v, cls = "") => `<span class="tb ${cls}" style="--h:18"><b>▶️</b><img loading="lazy" src="${ytImg(esc(v.id))}" onload="this.classList.add('in')" onerror="this.remove()" alt=""></span>`;

let popT;
function showPop(el) {
  const it = DB.items.find((i) => i.id === el.dataset.pop), pop = $("#pop"); if (!it) return;
  const v = ytFor(it);
  pop.innerHTML = `${thumbBox(it, "xl")}<div class="pop-t">${esc(it.title)}</div>
    <div class="meta">${T().types[it.type] || ""} · ${fmtDate(it.date)}${it.time ? " · " + num(it.time) : ""}${v ? ` · 👁️ ${fmtN(v.views)}` : ""}</div>
    <div class="pop-p">${active(it).map((p) => `<span><span class="pb ${p.cls}">${p.s}</span>${T().st[pState(it, p.k)]}</span>`).join("")}</div>`;
  pop.classList.remove("hidden");
  const r = el.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
  pop.style.left = Math.max(8, r.right + 10 + w > innerWidth ? r.left - w - 10 : r.right + 10) + "px";
  pop.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.top - 20)) + "px";
}
function hidePop() { clearTimeout(popT); $("#pop").classList.add("hidden"); }

/* ================= count-up numbers ================= */
function animateNumbers() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden) return;
  const view$ = [$("#kpis"), $("#view-" + view)];
  for (const el of view$.flatMap((r) => $$(".kpi-v, .cu", r))) {
    if (el.children.length) continue;
    const text = el.textContent, m = text.replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d)).match(/^(\D*)(\d[\d,]*)(\.\d+)?(\D*)$/);
    if (!m) continue;
    const target = +(m[2].replace(/,/g, "") + (m[3] || "")), dec = (m[3] || ".").length - 1, t0 = performance.now();
    if (!target) continue;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / 650), v = target * (1 - (1 - k) ** 3);
      if (!el.isConnected || k >= 1) return void (el.textContent = text);
      const body = m[2].includes(",") || target < 1000 ? Number(v.toFixed(dec)).toLocaleString("en-US", { minimumFractionDigits: dec }) : v.toFixed(dec);
      el.textContent = m[1] + num(body) + m[4];
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setTimeout(() => (el.textContent = text), 900);   // final value even if frames are paused
  }
}

/* ================= weekly target ================= */
function weekStats(start) {
  const end = addDays(start, 7), a = ymd(start), b = ymd(end), out = { long: [], short: [] };
  for (const v of ytList()) { const p = ytPub(v.id); if (p && p >= start && p < end) out[v.kind].push({ title: v.title, v }); }
  // Content that went out somewhere other than YouTube counts too; YouTube posts are already in the list above.
  for (const i of DB.items) {
    if (!out[i.type] || i.date < a || i.date >= b || !PLATS.some((p) => pState(i, p.k) === "posted")) continue;
    if (pState(i, "youtube") !== "posted" || !ytList().length) out[i.type].push({ title: i.title, i });
  }
  const t = weekTarget();
  return { ...out, met: out.long.length >= t.long && out.short.length >= t.short };
}
function weekStreak() {
  let n = 0, s = weekStart();
  const t = weekTarget(); if (!t.long && !t.short) return 0;
  if (weekStats(s).met) n++;
  for (let k = 0; k < 104; k++) { s = addDays(s, -7); if (!weekStats(s).met) break; n++; }
  return n;
}
function targetCard() {
  const t = weekTarget(), w = weekStats(weekStart()), streak = weekStreak(), left = 7 - wdIdx(new Date());
  const ring = (got, goal, color, label) => `<div class="ring">${Charts.donut([{ v: Math.min(got, goal), color }, { v: Math.max(0, goal - got), color: "transparent" }], { size: 92, stroke: 10, label: `${num(got)}/${num(goal)}` })}<span>${label}</span></div>`;
  return `<div class="sec-head"><h3>🎯 ${L("এই সপ্তাহের লক্ষ্য", "This week's target")}</h3><span class="r muted small">${L(`${num(left)} দিন বাকি`, `${left} days left`)}</span></div>
    <div class="rings">${ring(w.long.length, t.long, "var(--c3)", L("লম্বা ভিডিও", "Long video"))}${ring(w.short.length, t.short, "var(--c2)", L("শর্টস", "Shorts"))}
    <div class="streak"><b class="cu">${num(streak)}</b><span>${streak ? "🔥 " : ""}${L("সপ্তাহের স্ট্রিক", "week streak")}</span></div></div>
    <div class="muted small">${w.met ? L("🎉 এই সপ্তাহের লক্ষ্য পূরণ!", "🎉 This week's target is met!") : L("আপলোড হলে YouTube থেকে নিজে গুনে নেয়", "Counted from YouTube once a video is out")}</div>`;
}

/* ================= YouTube matching ================= */
function bigrams(s) { const t = normT(s), m = new Map(); for (let i = 0; i < t.length - 1; i++) { const g = t.slice(i, i + 2); m.set(g, (m.get(g) || 0) + 1); } return m; }
function similarity(a, b) {
  const A = bigrams(a), B = bigrams(b); let hit = 0, n = 0;
  A.forEach((c, g) => { hit += Math.min(c, B.get(g) || 0); n += c; }); B.forEach((c) => (n += c));
  return n ? (2 * hit) / n : 0;
}
const linkedYt = () => new Set(DB.items.map((i) => ytIdOf(i.platforms?.youtube?.url)).filter(Boolean));
const freeVideos = () => { const l = linkedYt(); return ytList().filter((v) => !l.has(v.id)); };
const unmatchedItems = () => ytList().length ? DB.items.filter((i) => (i.type === "short" || i.type === "long") && !i.platforms?.youtube?.url && !i.noYt && rawState(i, "youtube") !== "skip" && isPast(i)) : [];
function linkVideo(it, v, auto) {
  it.platforms ||= {};
  it.platforms.youtube = { ...(it.platforms.youtube || {}), s: "posted", url: ytUrl(v), ...(auto ? { auto: true } : {}) };
  const pub = ytPub(v.id);
  if (pub && !auto) { it.date = ymd(pub); it.time = timeOf(pub); }
}
/* Only a near-identical title of the same type is linked without asking. */
function autoMatch() {
  if (READONLY || !STATS) return;
  const free = freeVideos(), hits = [];
  for (const it of DB.items) {
    if (it.platforms?.youtube?.url || it.noYt || rawState(it, "youtube") === "skip") continue;
    const r = free.filter((v) => v.kind === it.type).map((v) => ({ v, s: similarity(it.title, v.title) })).sort((a, b) => b.s - a.s);
    if (r[0]?.s >= 0.75 && (r[1]?.s || 0) < r[0].s - 0.1) hits.push({ it, v: r[0].v });
  }
  const once = hits.filter((h) => hits.filter((x) => x.v.id === h.v.id).length === 1);
  if (!once.length) return;
  once.forEach(({ it, v }) => linkVideo(it, v, true));
  persist();
  toast(L(`▶️ ${num(once.length)}টা কন্টেন্টে YouTube লিঙ্ক নিজে বসেছে`, `▶️ YouTube link filled in for ${once.length} item(s)`));
}
function renderMatch() {
  const items = unmatchedItems(), free = freeVideos().sort((a, b) => (ytPub(b.id) || 0) - (ytPub(a.id) || 0));
  const row = (it) => {
    const r = free.map((v) => ({ v, s: similarity(it.title, v.title) + (v.kind === it.type ? 0.15 : 0) })).sort((a, b) => b.s - a.s);
    const sure = r[0]?.s >= 0.5 ? r[0].v.id : "";
    return `<div class="mt">${thumbBox(it, "sm")}<div class="grow" style="min-width:0"><b>${esc(it.title)}</b><div class="muted small">${T().types[it.type]} · ${fmtDate(it.date)}</div>
      <select data-mtsel="${it.id}"><option value="">${L("কোন ভিডিওটা?", "Which video?")}</option>${r.map(({ v }) => `<option value="${esc(v.id)}" ${v.id === sure ? "selected" : ""}>${v.kind === "short" ? T().ytShort : T().ytLong} · ${ytPub(v.id) ? fmtDate(ymd(ytPub(v.id))) + " · " : ""}${esc(v.title)}</option>`).join("")}</select></div>
      <button class="btn primary small" data-mtok="${it.id}">${L("মেলান", "Match")}</button><button class="btn ghost small" data-mtno="${it.id}" title="${L("আর জিজ্ঞেস করবে না", "Won't ask again")}">${L("YouTube-এ নেই", "Not on YouTube")}</button></div>`;
  };
  $("#matchBody").innerHTML = `<h3>${L("পোর্টালের কন্টেন্ট", "Content in the portal")} (${num(items.length)})</h3>
    ${items.map(row).join("") || `<div class="empty">${L("সব মেলানো আছে", "Everything is matched")}</div>`}
    <p class="muted small">${L("মেলালে লিঙ্ক, ভিউ আর আসল প্রকাশের তারিখ কন্টেন্টে বসে যায়।", "Matching fills in the link, the views and the real publish date.")}</p>
    <div class="sec-head"><h3>${L("পোর্টালে নেই এমন YouTube ভিডিও", "YouTube videos not in the portal")} (${num(free.length)})</h3>
      ${free.length ? `<button class="btn ghost small r" data-mtall="1">${L("সবগুলো যোগ করুন", "Add all")}</button>` : ""}</div>
    ${free.map((v) => `<div class="mt">${vidThumb(v, "sm")}<div class="grow" style="min-width:0"><b>${esc(v.title)}</b><div class="muted small">${v.kind === "short" ? T().ytShort : T().ytLong}${ytPub(v.id) ? " · " + fmtDate(ymd(ytPub(v.id))) : ""} · 👁️ ${fmtN(v.views || 0)}</div></div>
      <button class="btn ghost small" data-mtadd="${esc(v.id)}">${L("যোগ করুন", "Add")}</button></div>`).join("")}`;
}
function itemFromVideo(v) {
  const pub = ytPub(v.id);
  const it = { id: uid(), title: v.title, emoji: "🎬", type: v.kind, stage: "ready", date: pub ? ymd(pub) : today(), time: pub ? timeOf(pub) : "", folder: "", note: "", tags: "", desc: "", checks: {},
    platforms: Object.fromEntries(PLATS.map((p) => [p.k, { s: "skip" }])) };
  linkVideo(it, v);
  return it;
}

/* ================= home ================= */
function untilText(d) {
  const m = Math.round((d - new Date()) / 6e4);
  if (m < 60) return L(`${num(m)} মিনিট পর`, `in ${m} min`);
  if (m < 1440) return L(`${num(Math.floor(m / 60))} ঘণ্টা ${num(m % 60)} মিনিট পর`, `in ${Math.floor(m / 60)} h ${m % 60} min`);
  return L(`${num(Math.round(m / 1440))} দিন পর`, `in ${Math.round(m / 1440)} days`);
}
const whenOf = (i) => { const d = parse(i.date); const [h, m] = (i.time || "23:59").split(":"); d.setHours(+h, +m); return d; };
function homeTasks() {
  const t = today(), out = [];
  const add = (ico, text, attr, tone = "") => out.push(`<button class="task ${tone}" ${attr}><span>${ico}</span><span class="grow">${text}</span><em>→</em></button>`);
  sorted().filter((i) => i.date === t).forEach((i) => {
    const left = PLATS.filter((p) => ["planned", "missed"].includes(pState(i, p.k)));
    if (left.length) add("🚀", `<b>${esc(i.title)}</b> ${L("আপলোড করুন", "to upload")}: ${left.map((p) => p.name).join(", ")}${i.time ? ` · ${num(i.time)}` : ""}`, `data-id="${i.id}"`, "hot");
  });
  const miss = missedCount(); if (miss) add("⚠️", L(`${num(miss)}টা পোস্ট মিস হয়েছে`, `${miss} post(s) missed`), 'data-go="missing"', "bad");
  sorted().filter((i) => !isPast(i) && i.date <= ymd(addDays(new Date(), 3)) && i.stage !== "ready").forEach((i) =>
    add("✂️", `<b>${esc(i.title)}</b> ${L("এখনো", "is still at")} ${T().stages[i.stage]}, ${fmtDate(i.date)}${L("-এ যাবে", " is the date")}`, `data-id="${i.id}"`));
  sorted().filter((i) => !isPast(i) && i.stage === "ready" && i.date <= ymd(addDays(new Date(), 2)) && checksLeft(i).length).forEach((i) =>
    add("☑️", `<b>${esc(i.title)}</b>: ${L(`চেকলিস্টে ${num(checksLeft(i).length)}টা বাকি`, `${checksLeft(i).length} checklist item(s) left`)}`, `data-id="${i.id}"`));
  const claims = (DB.claims || []).filter(isOpenClaim).length; if (claims) add("⚖️", L(`${num(claims)}টা কপিরাইট ক্লেইম খোলা আছে`, `${claims} open copyright claim(s)`), 'data-goview="copyright"', "bad");
  if (!READONLY) {
    const un = unmatchedItems().length, free = freeVideos().length;
    if (un || free) add("▶️", un ? L(`${num(un)}টা কন্টেন্ট কোন YouTube ভিডিও, বলে দিন`, `Tell me which YouTube video ${un} item(s) are`) : L(`${num(free)}টা YouTube ভিডিও পোর্টালে নেই`, `${free} YouTube video(s) not in the portal`), "data-match");
    const nr = newRenders().length; if (nr) add("🆕", L(`${num(nr)}টা নতুন রেন্ডার কোন কন্টেন্টের, জুড়ে দিন`, `Link ${nr} new render(s) to content`), 'data-goview="calendar"');
  }
  const hot = rivalHits(7).slice(0, 1)[0]; if (hot) add("🔭", L(`${esc(hot.ch)}-এর নতুন হিট: `, `New hit from ${esc(hot.ch)}: `) + `<b>${esc(hot.v.title)}</b>`, 'data-goview="rivals"');
  return out;
}
function statTile(label, value, sub, spark, color) {
  return `<div class="card stile"><span class="muted small">${label}</span><b class="cu n">${value}</b><span class="muted small">${sub}</span>${spark?.length > 1 ? Charts.spark(spark, color) : ""}</div>`;
}
function renderHome() {
  if (!$("#home")) return;
  const now = new Date(), next = sorted().find((i) => !isPast(i) && PLATS.some((p) => rawState(i, p.k) === "planned"));
  const h = now.getHours(), hi = h < 5 ? L("শুভ রাত্রি", "Good night") : h < 12 ? L("শুভ সকাল", "Good morning") : h < 17 ? L("শুভ দুপুর", "Good afternoon") : L("শুভ সন্ধ্যা", "Good evening");
  const subs = snapSeries("youtube", "followers"), views = snapSeries("youtube", "views"), last = (s, f) => (s.length ? s[s.length - 1][f] : null);
  const weekAgo = (s) => [...s].reverse().find((x) => x.date <= ymd(addDays(now, -7))) || s[0];
  const dSubs = subs.length > 1 ? last(subs, "followers") - weekAgo(subs).followers : null, dViews = views.length > 1 ? last(views, "views") - weekAgo(views).views : null;
  const since = (s) => (s.length ? fmtDate(weekAgo(s).date) : "");
  const others = PLATS.slice(1).map((p) => ({ p, v: last(snapSeries(p.k, "followers"), "followers") }));
  const recent = ytList().filter((v) => ytPub(v.id)).sort((a, b) => ytPub(b.id) - ytPub(a.id)).slice(0, 4);
  const tasks = homeTasks();
  const week = [...Array(7)].map((_, n) => { const d = addDays(now, n), k = ymd(d); return { d, k, l: DB.items.filter((i) => i.date === k) }; });
  $("#home").innerHTML = `${!CONFIG ? `<div class="banner warn">⚠️ ${L("পোর্টালের নতুন ভার্সন এসেছে। পোর্টালের কালো উইন্ডোটা বন্ধ করে ডেস্কটপ আইকন থেকে আবার খুলুন।", "The portal was updated. Close its black window and open it again from the desktop icon.")}</div>` : ""}
  <div class="h-grid">
    <div class="hero card h8">
      <div class="hero-l"><div class="hero-hi">${hi} 👋</div><div class="hero-d">${C().wdFull[wdIdx(now)]}, ${fmtDate(today())}</div>
      ${next ? `<div class="hero-k">${L("পরের আপলোড", "Next upload")}</div><button class="hero-t" data-id="${next.id}">${esc(next.title)}</button>
        <div class="hero-m">${next.time ? `<b>${untilText(whenOf(next))}</b> · ` : ""}${fmtDate(next.date)}${next.time ? " · " + num(next.time) : ""} ${PLATS.filter((p) => rawState(next, p.k) === "planned").map((p) => `<span class="pb ${p.cls}">${p.s}</span>`).join("")}</div>`
      : `<div class="hero-k">${L("সামনে কোনো আপলোড প্ল্যান করা নেই", "Nothing is planned yet")}</div><div class="hero-m ro-hide"><button class="btn small hero-b" id="heroAdd">${L("➕ একটা প্ল্যান করুন", "➕ Plan one")}</button><button class="btn small hero-b" data-goview="ideas">${L("💡 আইডিয়া দেখুন", "💡 See ideas")}</button></div>`}</div>
      ${next ? thumbBox(next, "hero-img") : '<img class="hero-logo" src="favicon.png" alt="">'}
    </div>
    <div class="card pad h4">${targetCard()}</div>
    ${statTile(L("YouTube সাবস্ক্রাইবার", "YouTube subscribers"), last(subs, "followers") != null ? fmtN(last(subs, "followers")) : "—", dSubs != null ? `${signed(dSubs)} · ${since(subs)} ${L("থেকে", "onwards")}` : "", subs.slice(-30).map((s) => s.followers), "var(--c1)")}
    ${statTile(L("YouTube মোট ভিউ", "YouTube total views"), last(views, "views") != null ? fmtN(last(views, "views")) : "—", dViews != null ? `${signed(dViews)} · ${since(views)} ${L("থেকে", "onwards")}` : "", views.slice(-30).map((s) => s.views), "var(--c2)")}
    <div class="card stile"><span class="muted small">${L("অন্য প্ল্যাটফর্মে ফলোয়ার", "Followers elsewhere")}</span><div class="oth">${others.map(({ p, v }) => `<div><span class="pb ${p.cls}">${p.s}</span><b class="cu n">${v != null ? fmtCompact(v) : "—"}</b></div>`).join("")}</div></div>
    <div class="card stile tap" data-stab="money"><span class="muted small">💰 ${L("মনিটাইজেশন", "Monetization")}</span>${moneyMini()}</div>
    <div class="card pad h6"><div class="sec-head"><h3>✅ ${L("আজকের কাজ", "To do today")}</h3><span class="r muted small">${tasks.length ? num(tasks.length) : ""}</span></div>
      <div class="tasks">${tasks.join("") || `<div class="empty">🎉 ${L("আজ কোনো কাজ বাকি নেই", "Nothing left for today")}</div>`}</div></div>
    <div class="card pad h6"><div class="sec-head"><h3>▶️ ${L("নতুন ভিডিওগুলো কেমন চলছে", "How the newest videos are doing")}</h3><button class="link r" data-stab="videos">${L("সব গ্রাফ", "All graphs")} →</button></div>
      ${recent.map((v) => { const g = gained(v.id, Date.now() - DAY, Date.now()); return `<a class="nv" href="${ytUrl(v)}" target="_blank" rel="noopener">${vidThumb(v)}<div class="grow" style="min-width:0"><div class="tt">${esc(v.title)}</div><div class="muted small">${v.kind === "short" ? T().ytShort : T().ytLong} · ${fmtDate(ymd(ytPub(v.id)))}</div></div><div class="nv-n"><b class="n">${fmtN(v.views || 0)}</b><span class="gain">${g != null ? "+" + fmtN(g) + L(" ২৪ ঘণ্টায়", " in 24 h") : ""}</span></div></a>`; }).join("") || `<div class="empty">${T().ytNoData}</div>`}</div>
    <div class="card pad h12"><div class="sec-head"><h3>🗓️ ${L("সামনের ৭ দিন", "Next 7 days")}</h3><button class="link r" data-goview="calendar">${T().navCal} →</button></div>
      <div class="wk">${week.map(({ d, k, l }) => `<div class="wkd ${k === today() ? "now" : ""}"><span class="wkh">${C().wd[wdIdx(d)]} <b class="n">${num(d.getDate())}</b></span>${l.map((i) => `<button data-id="${i.id}" data-pop="${i.id}">${thumbBox(i)}<span>${esc(i.title)}</span></button>`).join("") || `<span class="wke">·</span>`}</div>`).join("")}</div></div>
  </div>`;
}

/* ================= board ================= */
const BOARD = [["idea", "💡"], ["script", "✍️"], ["editing", "✂️"], ["ready", "✅"], ["posted", "🚀"]];
const isOut = (i) => PLATS.some((p) => pState(i, p.k) === "posted");
const boardCol = (i) => (isOut(i) ? "posted" : i.stage || "idea");
function renderBoard() {
  const cols = Object.fromEntries(BOARD.map(([k]) => [k, []]));
  sorted().forEach((i) => cols[boardCol(i)]?.push(i));
  cols.posted.reverse();
  const card = (i, col) => { const n = BOARD.findIndex((b) => b[0] === col); return `<div class="kc" draggable="true" data-id="${i.id}" data-kc="${i.id}">${i.folder || itemYt(i) ? thumbBox(i) : ""}
      <div class="kc-t">${i.folder || itemYt(i) ? "" : esc(i.emoji || "🎬") + " "}${esc(i.title)}</div><div class="meta"><span>${T().types[i.type]}</span><span class="${itemState(i) === "miss" ? "late" : ""}">${fmtDate(i.date)}</span>${col === "posted" && ytFor(i) ? `<span>👁️ ${fmtN(ytFor(i).views)}</span>` : ""}</div>${covBar(i)}
      ${col !== "posted" ? `<div class="kc-m ro-hide">${n ? `<button data-kmv="${i.id}|${BOARD[n - 1][0]}" title="${colName(BOARD[n - 1][0])}">‹</button>` : ""}<button data-kmv="${i.id}|${BOARD[n + 1][0]}" title="${colName(BOARD[n + 1][0])}">›</button></div>` : ""}</div>`; };
  $("#board").innerHTML = `<div class="kb">${BOARD.map(([k]) => `<div class="kcol" data-kcol="${k}"><div class="kh">${colName(k)}<span class="cnt n">${num(cols[k].length + (k === "idea" ? (DB.ideas || []).length : 0))}</span></div>
    ${cols[k].slice(0, k === "posted" ? 15 : 99).map((i) => card(i, k)).join("")}
    ${k === "idea" ? (DB.ideas || []).map((i) => `<div class="kc bank" draggable="true" data-idea="${i.id}"><div class="kc-t">${esc(i.emoji || "💡")} ${esc(i.title)}</div><div class="meta"><span>${L("আইডিয়া ব্যাংক", "Idea bank")}</span></div></div>`).join("") : ""}
    ${k === "posted" && cols[k].length > 15 ? `<div class="more" data-go="done">${T().more(num(cols[k].length - 15))}</div>` : ""}</div>`).join("")}</div>`;
}
const colName = (k) => (k === "posted" ? L("🚀 পোস্টেড", "🚀 Posted") : T().stages[k]);
function moveCard(ref, col) {
  if (ref.startsWith("idea:")) {
    if (col === "idea") return;
    const idea = (DB.ideas || []).find((i) => i.id === ref.slice(5)); if (!idea || col === "posted") return toast(L("আগে কন্টেন্ট বানান, পরে পোস্টেড", "Make it content first, then mark it posted"));
    const it = { ...ideaToItem(idea, ymd(addDays(new Date(), 7))), stage: col };
    DB.items.push(it); useIdea(idea.id); persist(); render();
    return toast(L(`📅 ${fmtDate(it.date)} তারিখে বসেছে, কার্ডে ক্লিক করে বদলান`, `📅 Set for ${fmtDate(it.date)}, click the card to change it`));
  }
  const it = DB.items.find((i) => i.id === ref); if (!it || boardCol(it) === col) return;
  if (isOut(it)) return toast(L("পোস্ট হয়ে গেছে। বদলাতে কার্ডে ক্লিক করুন", "Already posted. Click the card to change it"));
  const before = JSON.stringify({ stage: it.stage, platforms: it.platforms });
  if (col === "posted") {
    const pl = PLATS.filter((p) => rawState(it, p.k) === "planned"); if (!pl.length) return openDlg(it);
    it.stage = "ready"; pl.forEach((p) => (it.platforms[p.k].s = "posted"));
  } else it.stage = col;
  persist(); render();
  toast(`${colName(col)}: ${it.title}`, () => { Object.assign(it, JSON.parse(before)); persist(); render(); });
}

/* ================= Ctrl+K ================= */
let palHits = [], palSel = 0;
function palSource() {
  const go = (v) => () => setView(v), out = [];
  [...$$("#menu button"), $("#setBtn")].forEach((b) => out.push({ ico: b.querySelector(".mi")?.textContent || "⚙️", t: T()[PAGE[b.dataset.view][0]].replace(/^\S+ /, ""), k: L("পেজ", "Page"), run: go(b.dataset.view), top: 1 }));
  for (const [k, , bn, en] of STATS_TABS) if (k !== "overview") out.push({ ico: "📊", t: L(bn, en), k: L("পেজ", "Page"), run: () => { statsTab = k; setView("stats"); } });
  if (!READONLY) out.push(
    { ico: "➕", t: L("নতুন কন্টেন্ট", "New content"), k: L("কাজ", "Action"), run: () => openDlg(null), top: 1 },
    { ico: "✍️", t: L("নতুন স্ক্রিপ্ট", "New script"), k: L("কাজ", "Action"), run: () => { newScript(); setView("scripts"); }, top: 1 },
    { ico: "🔄", t: L("ভিউ আর ফলোয়ার এখন আপডেট", "Update views and followers now"), k: L("কাজ", "Action"), run: () => { statsTab = "overview"; setView("stats"); fetchNow(); }, top: 1 },
    { ico: "▶️", t: T().matchTitle.slice(3), k: L("কাজ", "Action"), run: openMatch },
    { ico: "🌐", t: T().openPages, k: L("কাজ", "Action"), run: () => $("#openAll").click() });
  out.push({ ico: "🌗", t: L("ডার্ক / লাইট মোড", "Dark / light mode"), k: L("কাজ", "Action"), run: () => $("#themeBtn").click() });
  sorted().reverse().forEach((i) => out.push({ ico: i.emoji || "🎬", t: i.title, x: `${i.tags} ${i.note}`, k: `${L("কন্টেন্ট", "Content")} · ${fmtDate(i.date)}`, run: () => openDlg(i) }));
  (DB.ideas || []).forEach((i) => out.push({ ico: i.emoji || "💡", t: i.title, x: `${i.hook} ${i.tags}`, k: L("আইডিয়া", "Idea"), run: () => { ideaQ = ""; setView("ideas"); } }));
  (DB.scripts || []).forEach((s) => out.push({ ico: "✍️", t: s.title || L("নামহীন স্ক্রিপ্ট", "Untitled script"), x: s.body, k: L("স্ক্রিপ্ট", "Script"), run: () => { scriptId = s.id; setView("scripts"); } }));
  ytList().forEach((v) => out.push({ ico: "▶️", t: v.title, k: `YouTube · 👁️ ${fmtN(v.views || 0)}`, run: () => window.open(ytUrl(v), "_blank", "noopener") }));
  (DB.licenses || []).forEach((l) => out.push({ ico: "⚖️", t: l.name, x: l.source, k: T().navCopy, run: go("copyright") }));
  if (!READONLY) [...new Set(visibleVideos().map((v) => v.project))].forEach((p) => out.push({ ico: "📂", t: prettyProj(p), k: T().navClaude, run: () => openPath(visibleVideos().find((v) => v.project === p).path) }));
  return out;
}
function renderPal() {
  const q = $("#palQ").value.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean), all = palSource();
  palHits = (q ? all.map((o) => { const t = o.t.toLowerCase(), hay = `${t} ${(o.x || "").toLowerCase()} ${o.k.toLowerCase()}`; return { o, s: words.every((w) => hay.includes(w)) ? (t.startsWith(q) ? 3 : t.includes(q) ? 2 : 1) : 0 }; }).filter((x) => x.s).sort((a, b) => b.s - a.s).map((x) => x.o) : all.filter((o) => o.top)).slice(0, 40);
  palSel = Math.min(palSel, Math.max(0, palHits.length - 1));
  $("#palList").innerHTML = palHits.map((o, i) => `<button role="option" aria-selected="${i === palSel}" class="${i === palSel ? "on" : ""}" data-pal="${i}"><span>${esc(o.ico)}</span><span class="grow">${esc(o.t)}</span><small>${esc(o.k)}</small></button>`).join("") || `<div class="empty">${L("কিছু পাওয়া যায়নি", "Nothing found")}</div>`;
  $("#palList .on")?.scrollIntoView({ block: "nearest" });
}
function openPalette() {
  const d = $("#dlgPal"); if (d.open) return d.close(); if ($("dialog[open]")) return;
  $("#palQ").value = ""; palSel = 0; renderPal(); d.showModal(); $("#palQ").focus();
}
function runPal(i) { const o = palHits[i]; $("#dlgPal").close(); o?.run(); }
function openMatch() { renderMatch(); $("#dlgMatch").showModal(); }

/* ================= scripts ================= */
let scriptId = null;
const wordsOf = (s) => (String(s || "").match(/[\p{L}\p{M}\p{N}]+(?:[-'’.,][\p{L}\p{M}\p{N}]+)*/gu) || []).length;
const parasOf = (s) => String(s || "").split(/\n\s*\n+/).map((x) => x.trim()).filter(Boolean);
const mmss = (min) => { const s = Math.round(min * 60); return num(`${Math.floor(s / 60)}:${pad(s % 60)}`); };
function newScript() { DB.scripts ||= []; const s = { id: uid(), title: "", body: "", itemId: "", wpm: DB.settings.wpm || 130, updated: today() }; DB.scripts.unshift(s); scriptId = s.id; persist(); }
function scriptSide(s) {
  const w = wordsOf(s.body), ps = parasOf(s.body); let at = 0;
  return `<div class="sc-n"><div><b class="n">${mmss(w / s.wpm)}</b><span>${L("মিনিট পড়তে", "minutes to read")}</span></div><div><b class="n">${fmtN(w)}</b><span>${L("শব্দ", "words")}</span></div><div><b class="n">${num(ps.length)}</b><span>${L("প্যারা", "paragraphs")}</span></div></div>
    <div class="sc-p">${ps.map((p, i) => { const t = at; at += wordsOf(p) / s.wpm; return `<div><span class="n">${num(i + 1)}</span><p>${esc(p.length > 90 ? p.slice(0, 90) + "…" : p)}</p><small class="n">${mmss(t)}</small></div>`; }).join("") || `<div class="empty">${L("লিখতে শুরু করলে এখানে প্যারা আর সময় দেখাবে। দুই প্যারার মাঝে একটা খালি লাইন দিন।", "Paragraphs and times show here as you write. Leave an empty line between paragraphs.")}</div>`}</div>`;
}
function renderScripts() {
  if ($("#scripts").contains(document.activeElement) && document.activeElement.matches("input,textarea")) return;   // never redraw under the cursor
  const list = DB.scripts || [], s = list.find((x) => x.id === scriptId) || list[0]; scriptId = s?.id || null;
  $("#scripts").innerHTML = `<div class="sc"><div class="card pad sc-l"><button class="btn primary small ro-hide" data-scnew>${L("➕ নতুন স্ক্রিপ্ট", "➕ New script")}</button>
      ${list.map((x) => `<button class="sc-i ${x.id === scriptId ? "on" : ""}" data-sc="${x.id}"><b>${esc(x.title || L("নামহীন", "Untitled"))}</b><small>${mmss(wordsOf(x.body) / x.wpm)} · ${fmtDate(x.updated)}</small></button>`).join("") || `<div class="empty">${L("এখনো কোনো স্ক্রিপ্ট নেই", "No scripts yet")}</div>`}</div>
    ${s ? `<div class="card pad sc-e"><div class="sc-h"><input id="scT" value="${esc(s.title)}" placeholder="${L("স্ক্রিপ্টের নাম", "Script title")}" ${READONLY ? "readonly" : ""}>
        <select id="scI" title="${L("কোন কন্টেন্টের", "For which content")}" ${READONLY ? "disabled" : ""}><option value="">${L("কোনো কন্টেন্টের সাথে জোড়া নেই", "Not linked to content")}</option>${sorted().reverse().map((i) => `<option value="${i.id}" ${i.id === s.itemId ? "selected" : ""}>${esc(i.title)}</option>`).join("")}</select></div>
      <textarea id="scB" placeholder="${L("এখানে লিখুন…", "Write here…")}" ${READONLY ? "readonly" : ""}>${esc(s.body)}</textarea>
      <div class="sc-f"><label class="sc-w">${L("পড়ার গতি", "Reading speed")}: <b id="scW" class="n">${num(s.wpm)}</b> ${L("শব্দ/মিনিট", "words/min")}<input type="range" id="scR" min="80" max="200" step="5" value="${s.wpm}"></label><span class="grow"></span>
        <button class="btn ghost small" data-sccopy="plain">${L("📋 কপি", "📋 Copy")}</button><button class="btn ghost small" data-sccopy="num">${L("📋 নম্বর দিয়ে কপি", "📋 Copy numbered")}</button><button class="btn danger small ro-hide" data-scdel>${T().del}</button></div></div>
    <div class="card pad" id="scS">${scriptSide(s)}</div>` : ""}</div>`;
}

/* ================= settings ================= */
function renderSettings() {
  if ($("#settings").contains(document.activeElement) && document.activeElement.matches("input, textarea")) return;
  const t = weekTarget(), n = setting("notify", { on: true, lead: 15 }), lan = CONFIG?.lan;
  $("#settings").innerHTML = `<div class="a-grid">
    <div class="card pad span-12"><h3>📁 ${L("ভিডিও ফোল্ডার", "Video folders")}</h3><p class="muted small">${L("প্রতি লাইনে একটা ফোল্ডার। ফাঁকা রাখলে আপনার Videos ফোল্ডার দেখা হবে।", "One folder per line. Empty means your Videos folder.")}</p><textarea id="sRoots" rows="3" style="width:100%" placeholder="C:\\Videos" ${READONLY ? "disabled" : ""}>${esc((DB.settings?.videoRoots || []).join("\n"))}</textarea></div>
    <div class="card pad span-6"><h3>🎯 ${L("সাপ্তাহিক লক্ষ্য", "Weekly target")}</h3><div class="srow"><label>${L("লম্বা ভিডিও", "Long videos")}<input type="number" min="0" max="20" id="sLong" value="${t.long}"></label><label>${L("শর্টস", "Shorts")}<input type="number" min="0" max="50" id="sShort" value="${t.short}"></label></div>
      <p class="muted small">${L("সপ্তাহ শুরু সোমবার। গোনা হয় YouTube-এর আসল প্রকাশের তারিখ থেকে।", "Weeks start on Monday and use the real YouTube publish dates.")}</p></div>
    <div class="card pad span-6"><h3>🔔 ${L("Windows নোটিফিকেশন", "Windows notifications")}</h3><label class="switch"><input type="checkbox" id="sNot" ${n.on ? "checked" : ""}>${L("আপলোডের সময় মনে করিয়ে দিন", "Remind me at upload time")}</label>
      <div class="srow"><label>${L("কত মিনিট আগে", "Minutes before")}<input type="number" min="0" max="240" id="sLead" value="${n.lead}"></label><button class="btn ghost small" data-ntest>${L("একটা টেস্ট পাঠান", "Send a test")}</button></div>
      <p class="muted small">${L("পোর্টাল খোলা থাকলেই কাজ করে। সময় না দেওয়া কন্টেন্ট সকাল ১০টায় মনে করায়। নিজে থেকে কিছু পোস্ট করে না।", "Works while the portal is running. Items without a time remind at 10:00. It never posts anything.")}</p></div>
    <div class="card pad span-12"><h3>📱 ${L("ফোনে দেখা", "Phone view")}</h3>${lan ? `
      <p>${L("একই Wi-Fi-তে থাকা ফোনের ব্রাউজারে পোর্টাল দেখা যাবে। ফোন থেকে শুধু দেখা যায়, কিছু বদলানো যায় না। আগে একটা পাসওয়ার্ড দিন।", "See the portal in your phone's browser on the same Wi-Fi. The phone can only view, not change anything. Set a password first.")}</p>
      <form id="lanForm" class="srow"><label>${lan.hasPassword ? L("নতুন পাসওয়ার্ড (বদলাতে চাইলে)", "New password (only to change it)") : L("পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)", "Password (at least 8 characters)")}<input type="password" id="lanPw" autocomplete="new-password" minlength="8"></label>
        <button class="btn primary small">${lan.on ? L("পাসওয়ার্ড বদলান", "Change password") : L("চালু করুন", "Turn on")}</button>${lan.on ? `<button type="button" class="btn danger small" data-lanoff>${L("বন্ধ করুন", "Turn off")}</button>` : ""}</form>
      ${lan.on ? `<div class="lan-u">${L("ফোনে এই ঠিকানা খুলুন", "Open this address on your phone")}: <b>${esc(lan.url || L("Wi-Fi সংযোগ পাওয়া যায়নি", "no Wi-Fi connection found"))}</b></div>` : ""}
      <ul class="muted small"><li>${L("Windows অনুমতি চাইলে শুধু “Private networks” টিক দিন, “Public networks” নয়।", 'If Windows asks, allow only "Private networks", not "Public networks".')}</li>
      <li>${L("এই সংযোগ এনক্রিপ্ট করা নয়। তাই অন্য কোথাও ব্যবহার করেন এমন পাসওয়ার্ড দেবেন না, আর বাইরের Wi-Fi-তে বন্ধ রাখুন।", "This connection is not encrypted. Do not reuse a password from anywhere else, and turn it off on public Wi-Fi.")}</li></ul>`
    : `<p class="muted">${READONLY ? L("এটা শুধু PC থেকে বদলানো যায়।", "This can only be changed on the PC.") : L("পোর্টাল বন্ধ করে আবার খুললে এটা দেখা যাবে।", "Restart the portal to use this.")}</p>`}</div></div>`;
}
async function setLan(on, password) {
  try {
    const r = await POST("/api/lan", { on, password }), d = await r.json();
    if (!r.ok) return toast(d.error === "short" ? L("পাসওয়ার্ড কমপক্ষে ৮ অক্ষর দিন", "Use at least 8 characters") : d.error === "password" ? L("আগে পাসওয়ার্ড দিন", "Set a password first") : "⚠️ " + d.error);
    CONFIG.lan = d; document.activeElement?.blur(); renderSettings(); toast(on ? L("📱 ফোনে দেখা চালু", "📱 Phone view is on") : L("📱 ফোনে দেখা বন্ধ", "📱 Phone view is off"));
  } catch { toast(T().tStart); }
}

/* ================= wiring ================= */
function renderPro() {
  if (view === "home") renderHome();
  if (view === "board") renderBoard();
  if (view === "scripts") renderScripts();
  if (view === "settings") renderSettings();
  if (view === "report") renderReport();
  if (view === "rivals") renderRivals();
}
// Everything that would change data; the phone view hides and blocks these.
const RO_BLOCK = "[data-cell],[data-hide],[data-unhide],[data-idel],[data-iedit],[data-iplan],[data-gdel],[data-repost],[data-rnx],[data-rnlink],[data-delsnap],[data-match],[data-kmv],[data-open],[data-play],[data-abdel],[data-rvdel],[data-rvadd],[data-rvidea],[data-stdel],#addBtn,#fetchNow,#editCh,#openAll,#openStudios,#addClaim,#addLic,.cstatus,#rvFetch,.ro-hide";
function proClick(e) {
  const a = (attr) => e.target.closest(`[data-${attr}]`)?.dataset[attr];
  if (READONLY && e.target.closest(RO_BLOCK)) return true;
  hidePop();
  if (e.target.closest("#palBtn")) { openPalette(); return true; }
  if (e.target.closest("#setBtn")) { setView("settings"); return true; }
  if (e.target.closest("#moreBtn")) { document.body.classList.toggle("menu-open"); return true; }
  if (e.target.closest("#tabbar [data-view]")) { setView(a("view")); return true; }
  if (document.body.classList.contains("menu-open") && !e.target.closest(".nav")) { document.body.classList.remove("menu-open"); return true; }
  if (e.target.closest("#heroAdd")) { openDlg(null); return true; }
  if (a("match") !== undefined) { openMatch(); return true; }
  if (a("kmv")) { const [id, col] = a("kmv").split("|"); moveCard(id, col); return true; }
  if (e.target.closest(".kc.bank")) { setView("ideas"); return true; }
  if (a("scnew") !== undefined) { newScript(); document.activeElement?.blur(); renderScripts(); $("#scT")?.focus(); return true; }
  if (a("sc")) { scriptId = a("sc"); document.activeElement?.blur(); renderScripts(); return true; }
  const s = (DB.scripts || []).find((x) => x.id === scriptId);
  if (a("scdel") !== undefined) { if (confirm(L(`“${s.title || "নামহীন"}” স্ক্রিপ্টটা মুছবেন? এটা আর ফেরত আসবে না।`, `Delete the script "${s.title || "Untitled"}"? This cannot be undone.`))) { DB.scripts = DB.scripts.filter((x) => x !== s); persist(); renderScripts(); } return true; }
  if (a("sccopy")) { const t = a("sccopy") === "num" ? parasOf(s.body).map((p, i) => `${num(i + 1)}. ${p}`).join("\n\n") : s.body; navigator.clipboard?.writeText(t).then(() => toast(T().descCopied)); return true; }
  if (a("ntest") !== undefined) { POST("/api/notify/test").then((r) => r.json()).then((d) => toast(d.ok ? L("🔔 টেস্ট পাঠানো হয়েছে, স্ক্রিনের ডান কোণে দেখুন", "🔔 Test sent, look at the corner of the screen") : L("⚠️ নোটিফিকেশন দেখানো যায়নি", "⚠️ Could not show a notification"))).catch(() => toast(T().tStart)); return true; }
  if (a("lanoff") !== undefined) { setLan(false); return true; }
  return false;
}
function bindPro() {
  if (READONLY) {
    document.addEventListener("dragstart", (e) => e.preventDefault(), true);
    document.addEventListener("submit", (e) => { e.preventDefault(); e.stopImmediatePropagation(); }, true);
  }
  $("#calThumbs").addEventListener("change", (e) => { calThumbs = e.target.checked; localStorage.setItem("cj-calthumbs", calThumbs ? "1" : "0"); renderCalendar(); });
  document.addEventListener("mouseover", (e) => { const el = e.target.closest?.("[data-pop]"); clearTimeout(popT); if (el) popT = setTimeout(() => el.isConnected && showPop(el), 300); else hidePop(); });
  document.addEventListener("dragstart", (e) => { hidePop(); const c = e.target.closest?.("[data-kc]"); if (c) e.dataTransfer.setData("text/plain", c.dataset.kc); });
  addEventListener("scroll", hidePop, { passive: true });
  const bd = $("#board"), clear = () => $$(".kcol.drop").forEach((x) => x.classList.remove("drop"));
  bd.addEventListener("dragover", (e) => { const c = e.target.closest(".kcol"); if (c) { e.preventDefault(); clear(); c.classList.add("drop"); } });
  bd.addEventListener("dragleave", (e) => { if (!bd.contains(e.relatedTarget)) clear(); });
  bd.addEventListener("drop", (e) => { e.preventDefault(); clear(); const c = e.target.closest(".kcol"), ref = e.dataTransfer.getData("text/plain"); if (c && ref) moveCard(ref, c.dataset.kcol); });
  // palette
  $("#palQ").addEventListener("input", () => { palSel = 0; renderPal(); });
  $("#dlgPal").addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); palSel = (palSel + (e.key === "ArrowDown" ? 1 : -1) + palHits.length) % (palHits.length || 1); renderPal(); }
    if (e.key === "Enter") { e.preventDefault(); runPal(palSel); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); e.stopPropagation(); $("#dlgPal").close(); }
  });
  $("#dlgPal").addEventListener("click", (e) => { const b = e.target.closest("[data-pal]"); if (b) runPal(+b.dataset.pal); else if (e.target.id === "dlgPal") $("#dlgPal").close(); });
  // matching
  $("#dlgMatch").addEventListener("click", (e) => {
    const a = (k) => e.target.closest(`[data-${k}]`)?.dataset[k], vid = (id) => ytList().find((v) => v.id === id);
    if (a("close") !== undefined) return $("#dlgMatch").close();
    if (a("mtok")) { const it = DB.items.find((i) => i.id === a("mtok")), sel = $$("[data-mtsel]").find((s) => s.dataset.mtsel === it.id), v = vid(sel.value); if (!v) return sel.focus(); linkVideo(it, v); }
    else if (a("mtno")) DB.items.find((i) => i.id === a("mtno")).noYt = true;
    else if (a("mtadd")) DB.items.push(itemFromVideo(vid(a("mtadd"))));
    else if (a("mtall")) {
      if (unmatchedItems().length && !confirm(L("উপরে কিছু কন্টেন্ট এখনো মেলানো হয়নি। এখন সব যোগ করলে একই ভিডিও দুইবার থাকতে পারে। তবু যোগ করবেন?", "Some content above is not matched yet, so adding everything may create duplicates. Add anyway?"))) return;
      freeVideos().forEach((v) => DB.items.push(itemFromVideo(v)));
    } else return;
    persist(); render(); renderMatch();
  });
  // scripts + settings: saved while typing
  document.addEventListener("input", (e) => {
    const el = e.target, s = (DB.scripts || []).find((x) => x.id === scriptId);
    if (/^sc[TIBR]$/.test(el.id) && s) {
      if (el.id === "scT") s.title = el.value; if (el.id === "scB") s.body = el.value; if (el.id === "scI") s.itemId = el.value;
      if (el.id === "scR") { s.wpm = DB.settings.wpm = +el.value; $("#scW").textContent = num(s.wpm); }
      s.updated = today(); persist(); $("#scS").innerHTML = scriptSide(s);
      const row = $$("[data-sc]").find((b) => b.dataset.sc === s.id); if (row) row.innerHTML = `<b>${esc(s.title || L("নামহীন", "Untitled"))}</b><small>${mmss(wordsOf(s.body) / s.wpm)} · ${fmtDate(s.updated)}</small>`;
    }
    const n = Math.max(0, Math.round(+el.value) || 0);
    if (el.id === "sLong" || el.id === "sShort") { DB.settings.weekTarget = { ...weekTarget(), [el.id === "sLong" ? "long" : "short"]: n }; persist(); }
    if (el.id === "sLead" || el.id === "sNot") { DB.settings.notify = { ...setting("notify", { on: true, lead: 15 }), ...(el.id === "sNot" ? { on: el.checked } : { lead: n }) }; persist(); }
  });
  document.addEventListener("submit", (e) => { if (e.target.id === "lanForm") { e.preventDefault(); setLan(true, $("#lanPw").value || undefined); } });
  bindInsights();
}

/* video folders box in Settings */
document.addEventListener("change", (e) => {
  if (e.target.id !== "sRoots" || READONLY) return;
  DB.settings ||= {};
  DB.settings.videoRoots = e.target.value.split("\n").map((x) => x.trim().replace(/^"|"$/g, "")).filter(Boolean);
  persist(); toast(L("সেভ হয়েছে। পেজ রিলোড করলে ভিডিও খোঁজা হবে", "Saved. Reload the page to rescan"));
});
