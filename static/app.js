// Content Journey — made by Faysal Shahi
const PLATS = [
  { k: "youtube",   s: "YT", cls: "yt", name: "YouTube",   color: "#FF0033" },
  { k: "instagram", s: "IG", cls: "ig", name: "Instagram", color: "#D62976" },
  { k: "facebook",  s: "FB", cls: "fb", name: "Facebook",  color: "#1877F2" },
  { k: "tiktok",    s: "TT", cls: "tt", name: "TikTok",    color: "var(--tt)" },
];
const SC = { posted: "var(--teal)", planned: "var(--gold)", missed: "var(--coral)", skip: "var(--line)" };
const CELL = { posted: "✓", planned: "◷", missed: "!", skip: "–" };
const NEXT_STATE = { skip: "planned", planned: "posted", posted: "skip" };
const PROJ_COLORS = ["#0F8B8D", "#E9604D", "#7458C9", "#E0A033", "#2F7DD1", "#C2477E", "#3E9B5A", "#B8643A"];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const today = () => ymd(new Date());
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const POST = (url, body) => READONLY ? Promise.reject(new Error("read-only")) : fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });

/* ---------- language + theme ---------- */
let LANG = localStorage.getItem("cj-lang") || "bn";
const T = () => I18N[LANG];
const C = () => CAL[LANG];
const num = (v) => (LANG === "bn" ? String(v).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]) : String(v));
const fmtN = (n) => num(Number(n).toLocaleString("en-US"));
const fmtCompact = (n) => num(n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M" : n >= 1e4 ? (n / 1e3).toFixed(1).replace(/\.0$/, "") + "K" : Number(n).toLocaleString("en-US"));
const signed = (n) => (n > 0 ? "▲ +" : n < 0 ? "▼ " : "• ") + fmtN(n);
const fmtDate = (s) => { const d = parse(s); return LANG === "bn" ? `${num(d.getDate())} ${C().months[d.getMonth()]}` : `${C().short[d.getMonth()]} ${d.getDate()}`; };
const monthName = (d) => `${C().months[d.getMonth()]} ${num(d.getFullYear())}`;
const fmtSize = (b) => (b >= 1e9 ? num((b / 1e9).toFixed(1)) + " GB" : num(Math.round(b / 1e6)) + " MB");
const wdIdx = (d) => (d.getDay() + 6) % 7;

/* ---------- state ---------- */
let DB = { items: [], channels: {}, studios: {}, hiddenProjects: [] };
let VIDEOS = null, STATS = null;
let cursor = new Date(); cursor.setDate(1);
let view = "home";
let editing = null, chEdit = false, selDay = null, fetching = false;
let listF = { chip: "all", plat: "", type: "", q: "", platMissing: "" };
let showClaude = localStorage.getItem("cj-showclaude") !== "0";

function isPast(it) {
  const when = new Date(parse(it.date));
  if (it.time) { const [h, m] = it.time.split(":"); when.setHours(+h, +m); } else when.setHours(23, 59);
  return when < new Date();
}
const rawState = (it, k) => it.platforms?.[k]?.s || "skip";
function pState(it, k) { const s = rawState(it, k); return s === "planned" && isPast(it) ? "missed" : s; }
const active = (it) => PLATS.filter((p) => rawState(it, p.k) !== "skip");
function itemState(it) {
  const st = active(it).map((p) => pState(it, p.k));
  if (!st.length) return "planned";
  if (st.includes("missed")) return "miss";
  if (st.every((s) => s === "posted")) return "done";
  return "planned";
}
const counts = (it) => { const c = { posted: 0, planned: 0, missed: 0, skip: 0 }; PLATS.forEach((p) => c[pState(it, p.k)]++); return c; };
const sorted = () => [...DB.items].sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));
const covBar = (it) => `<div class="cov">${PLATS.map((p) => `<i class="${pState(it, p.k)}" title="${p.name}: ${T().st[pState(it, p.k)]}"></i>`).join("")}</div>`;
const badges = (it, big) => PLATS.map((p) => { const s = pState(it, p.k); return `<span class="pb ${p.cls} s-${s}${big ? " big" : ""}" title="${p.name}: ${T().st[s]}">${p.s}</span>`; }).join("");
const missedCount = () => DB.items.reduce((n, i) => n + PLATS.filter((p) => pState(i, p.k) === "missed").length, 0);

/* ---------- storage ---------- */
let saveT, saveStatus = "saved";
function setSave(s) {
  saveStatus = s;
  const el = $("#saveState");
  el.className = "save-state" + (s === "saving" ? " saving" : s === "saveErr" ? " err" : "");
  el.textContent = T()[s];
}
function persist() {
  if (READONLY) return;
  setSave("saving");
  clearTimeout(saveT);
  saveT = setTimeout(async () => {
    try { const r = await POST("/api/data", DB); if (!r.ok) throw 0; setSave("saved"); }
    catch { localStorage.setItem("cj-data", JSON.stringify(DB)); setSave("saveErr"); }
  }, 350);
}
async function load() {
  try { DB = await (await fetch("/api/data")).json(); }
  catch { DB = JSON.parse(localStorage.getItem("cj-data") || '{"items":[]}'); }
  DB.items ||= []; DB.channels ||= {}; DB.studios ||= {};
  let dirty = false;
  if (!DB.hiddenProjects) { DB.hiddenProjects = []; dirty = true; }
  if (!DB.claims) { DB.claims = []; dirty = true; }
  if (!DB.licenses) { seedLicenses(); dirty = true; }
  if (dirty) persist();
  featuresLoad();
}

/* ---------- static text ---------- */
const PAGE = { home: ["pageHome", "subHome"], board: ["pageBoard", "subBoard"], report: ["pageReport", "subReport"], scripts: ["pageScripts", "subScripts"],
  rivals: ["pageRivals", "subRivals"], settings: ["pageSettings", "subSettings"], calendar: ["pageCal", "subCal"], list: ["pageList", "subList"], stats: ["pageStats", "subStats"], claude: ["pageClaude", "subClaude"], copyright: ["pageCopy", "subCopy"], ideas: ["pageIdeas", "subIdeas"] };
function applyStatic() {
  document.documentElement.lang = LANG;
  $$("[data-i18n]").forEach((el) => (el.textContent = T()[el.dataset.i18n]));
  $$("[data-i18n-ph]").forEach((el) => (el.placeholder = T()[el.dataset.i18nPh]));
  $("#langBtn").textContent = LANG === "bn" ? "EN" : "বাং";
  $("#themeBtn").textContent = document.documentElement.dataset.theme === "dark" ? "☀️" : "🌙";
  $$(".weekdays").forEach((w) => (w.innerHTML = C().wd.map((x) => `<div>${x}</div>`).join("")));
  $("#fPlatform").innerHTML = `<option value="">${T().allPlat}</option>` + PLATS.map((p) => `<option value="${p.k}">${p.name}</option>`).join("");
  $("#fType").innerHTML = `<option value="">${T().allTypes}</option>` + Object.entries(T().types).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  $("#fPlatform").value = listF.plat; $("#fType").value = listF.type;
  $("#typeSel").innerHTML = Object.entries(T().types).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  $("#stageSel").innerHTML = Object.entries(T().stages).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  $("#showClaude").checked = showClaude; $("#calThumbs").checked = calThumbs;
  setSave(saveStatus);
}

/* ---------- render ---------- */
function setView(v) {
  view = v;
  $$("#menu button, #tabbar [data-view], #setBtn").forEach((x) => x.classList.toggle("on", x.dataset.view === v));
  document.body.classList.remove("menu-open");
  $$(".view").forEach((s) => s.classList.toggle("hidden", s.id !== "view-" + v));
  render();
  animateNumbers();
  window.scrollTo({ top: 0 });
}
function render() {
  $("#pageTitle").textContent = T()[PAGE[view][0]];
  $("#pageSub").textContent = T()[PAGE[view][1]];
  $$(".monthTitle").forEach((h) => (h.textContent = monthName(cursor)));
  $("#pendBadge").textContent = missedCount() ? num(missedCount()) : "";
  renderKpis(); renderChannels();
  if (view === "calendar") { renderCalendar(); renderSide(); }
  if (view === "list") renderList();
  if (view === "stats") renderStats();
  if (view === "claude") renderClaude();
  if (view === "copyright") renderCopyright();
  renderFeatureGlobals();
  renderPro();
  const oc = (DB.claims || []).filter(isOpenClaim).length;
  $("#copyBadge").textContent = oc ? num(oc) : "";
}

function kpiCard({ go, ico, tint, label, value, sub, viz }) {
  const on = view === "list" && listF.chip === go && !listF.platMissing ? " on" : "";
  return `<button class="kpi${on}" ${go ? `data-go="${go}"` : ""}>
    <div class="kpi-top"><span class="kpi-ico ${tint}">${ico}</span>${label}${go ? '<span class="kpi-go">→</span>' : ""}</div>
    <div class="kpi-v">${value}</div><div class="kpi-s">${sub}</div><div class="kpi-viz">${viz || ""}</div></button>`;
}

function renderKpis() {
  if (view === "claude") return renderClaudeKpis();
  if (view === "copyright") return copyrightKpis();
  if (view === "ideas") return ideaKpis();
  if (!KPI_VIEWS.includes(view)) return void ($("#kpis").innerHTML = "");
  const ym = today().slice(0, 7);
  const inMonth = DB.items.filter((i) => i.date.startsWith(ym));
  const perPlat = PLATS.map((p) => inMonth.filter((i) => pState(i, p.k) === "posted").length);
  const posts = perPlat.reduce((a, b) => a + b, 0), maxP = Math.max(1, ...perPlat);
  const past = DB.items.filter((i) => isPast(i) && active(i).length);
  const done = past.filter((i) => itemState(i) === "done").length;
  const sync = past.length ? Math.round((done / past.length) * 100) : 0;
  const missPer = PLATS.map((p) => DB.items.filter((i) => pState(i, p.k) === "missed").length);
  const missed = missPer.reduce((a, b) => a + b, 0), maxM = Math.max(1, ...missPer);
  const next7 = [...Array(7)].map((_, n) => DB.items.filter((i) => i.date === ymd(addDays(new Date(), n + 1))).length);
  const nextN = next7.reduce((a, b) => a + b, 0), maxN = Math.max(1, ...next7);
  const stages = ["idea", "script", "editing", "ready"].map((s) => DB.items.filter((i) => i.stage === s && !isPast(i)).length);
  const inProd = stages[0] + stages[1] + stages[2];
  const bars = (vals, max, colors) => `<div class="minibars">${vals.map((v, i) => `<i style="height:${Math.max(8, (v / max) * 100)}%;background:${colors[i] || colors[0]};opacity:${v ? 1 : 0.25}" title="${num(v)}"></i>`).join("")}</div>`;
  $("#kpis").innerHTML = [
    kpiCard({ go: "all", ico: "📦", tint: "tint-a", label: T().kTotal, value: num(DB.items.length), sub: T().kTotalS(num(inProd)),
      viz: Charts.segbar([{ v: stages[0], color: "var(--violet)" }, { v: stages[1], color: "#a48fe0" }, { v: stages[2], color: "var(--gold)" }, { v: DB.items.length - inProd, color: "var(--teal)" }]) }),
    kpiCard({ go: "month", ico: "🚀", tint: "tint-b", label: T().kPosted, value: num(posts), sub: T().kPostedS, viz: bars(perPlat, maxP, PLATS.map((p) => p.color)) }),
    kpiCard({ go: "done", ico: "🔗", tint: "tint-c", label: T().kSync, value: num(sync) + "%", sub: `${num(done)}/${num(past.length)} · ${T().kSyncS}`,
      viz: Charts.segbar([{ v: done, color: "var(--teal)" }, { v: past.length - done, color: "var(--coral)" }]) }),
    kpiCard({ go: "missing", ico: "⚠️", tint: "tint-d", label: T().kPending, value: num(missed), sub: T().kPendingS, viz: bars(missPer, maxM, ["var(--coral)"]) }),
    kpiCard({ go: "upcoming", ico: "⏭️", tint: "tint-e", label: T().kNext, value: num(nextN), sub: T().kNextS, viz: bars(next7, maxN, ["var(--gold)"]) }),
  ].join("");
}

/* ----- calendar ----- */
function monthGrid(cellFn, extraCls = () => "") {
  const start = addDays(cursor, -wdIdx(cursor));
  const t = today();
  let html = "";
  for (let n = 0; n < 42; n++) {
    const d = addDays(start, n);
    if (n === 35 && d.getMonth() !== cursor.getMonth()) break;
    const key = ymd(d);
    html += `<div class="day ${d.getMonth() !== cursor.getMonth() ? "other" : ""} ${key === t ? "today" : ""} ${extraCls(key)}" data-date="${key}">
      <div class="day-num">${num(d.getDate())}${key === t ? `<span class="tag-today">${T().todayTag}</span>` : ""}</div>${cellFn(key)}</div>`;
  }
  return html;
}
const visibleVideos = () => (VIDEOS || []).filter((v) => !DB.hiddenProjects.includes(v.project));
const prettyProj = (p) => p.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
function projColor(p) { let h = 0; for (const c of p) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PROJ_COLORS[h % PROJ_COLORS.length]; }
function videosByDay() {
  const m = {};
  visibleVideos().forEach((v) => ((m[v.date] ||= {})[v.project] ||= []).push(v));
  return m;
}

function renderCalendar() {
  const byDate = {};
  DB.items.forEach((i) => (byDate[i.date] ||= []).push(i));
  const vids = showClaude ? videosByDay() : {};
  $("#grid").innerHTML = monthGrid((key) => {
    const items = (byDate[key] || []).sort((a, b) => (a.time || "").localeCompare(b.time || ""));
    const chips = items.slice(0, 3).map((i, n) => `
      <div class="chip ${calThumbs && !n ? "big" : ""}" draggable="true" data-id="${i.id}" data-pop="${i.id}">
        ${calThumbs && !n ? thumbBox(i) : ""}<div class="t">${calThumbs && !n ? "" : esc(i.emoji || "🎬") + " "}${esc(i.title)}</div>${covBar(i)}
      </div>`).join("") + (items.length > 3 ? `<div class="more">${T().more(num(items.length - 3))}</div>` : "");
    const cl = Object.entries(vids[key] || {}).slice(0, 2).map(([p, list]) =>
      `<div class="cchip" data-open="${esc(list[0].path)}" title="${esc(prettyProj(p))} · ${T().videosN(num(list.length))}">🤖 ${esc(prettyProj(p))} · ${num(list.length)}</div>`).join("");
    return chips + cl;
  });
}

function miniRow(i, extra = "") {
  return `<div class="mini" data-id="${i.id}">${thumbBox(i, "sm")}
    <div class="grow" style="min-width:0"><div class="tt">${esc(i.title)}</div>
      <div class="meta">${fmtDate(i.date)}${i.time ? " · " + num(i.time) : ""} ${badges(i)}</div>${extra}</div></div>`;
}
function renderSide() {
  const ym = ymd(cursor).slice(0, 7);
  const inM = DB.items.filter((i) => i.date.startsWith(ym));
  $("#monthCover").innerHTML = PLATS.map((p) => {
    const c = { posted: 0, planned: 0, missed: 0 };
    inM.forEach((i) => { const s = pState(i, p.k); if (s in c) c[s]++; });
    const tot = c.posted + c.planned + c.missed;
    return `<div class="cover-row"><span class="pb ${p.cls}">${p.s}</span>${Charts.segbar([{ v: c.posted, color: SC.posted }, { v: c.planned, color: "rgba(224,160,51,.45)" }, { v: c.missed, color: SC.missed }])}<span class="v n">${num(c.posted)}/${num(tot)}</span></div>`;
  }).join("");
  const miss = sorted().filter((i) => itemState(i) === "miss").reverse();
  $("#missing").innerHTML = miss.length
    ? miss.slice(0, 6).map((i) => miniRow(i, `<div class="warn-line">${T().pendingOn}${PLATS.filter((p) => pState(i, p.k) === "missed").map((p) => p.name).join(", ")}</div>`)).join("")
    : `<div class="empty">${T().noMissing}</div>`;
  const up = sorted().filter((i) => !isPast(i)).slice(0, 5);
  $("#upcoming").innerHTML = up.length ? up.map((i) => miniRow(i, i.stage !== "idea" && checksLeft(i).length ? `<div class="ck-left">☐ ${T().ckLeft}${checksLeft(i).map((k) => T().checks[k].split(" ")[0]).join(" ")}</div>` : "")).join("") : `<div class="empty">${T().noUpcoming}</div>`;
}

/* ----- channels (sidebar) ----- */
function renderChannels() {
  const c = DB.channels, st = DB.studios;
  $("#channels").innerHTML = PLATS.map((p) => {
    const u = c[p.k] || "", s = st[p.k] || "";
    if (chEdit) return `<div class="ch ed"><div style="display:flex;gap:6px;align-items:center"><span class="pb ${p.cls}">${p.s}</span><b class="nm">${p.name}</b></div><input data-ch="${p.k}" value="${esc(u)}" placeholder="${T().pageLinkPh(p.name)}"><input data-st="${p.k}" value="${esc(s)}" placeholder="${T().studioPh}"></div>`;
    if (!u) return `<div class="ch off" title="${p.name}: ${T().notSet}"><span class="pb ${p.cls} big">${p.s}</span></div>`;
    return `<div class="ch"><a class="ch-main" href="${esc(u)}" target="_blank" rel="noopener" title="${p.name}"><span class="pb ${p.cls} big">${p.s}</span></a>
      ${s ? `<a class="studio" href="${esc(s)}" target="_blank" rel="noopener" title="Studio">🛠️</a>` : ""}</div>`;
  }).join("");
  $("#editCh").textContent = chEdit ? T().saveLinks : T().editLinks;
}

/* ----- all content (coverage matrix) ----- */
function listMatch(i, chip) {
  if (chip === "missing" && itemState(i) !== "miss") return false;
  if (chip === "done" && itemState(i) !== "done") return false;
  if (chip === "upcoming" && isPast(i)) return false;
  if (chip === "month" && !i.date.startsWith(today().slice(0, 7))) return false;
  return true;
}
function renderList() {
  // platform cards
  $("#platCards").innerHTML = PLATS.map((p) => {
    const c = { posted: 0, planned: 0, missed: 0 };
    DB.items.forEach((i) => { const s = pState(i, p.k); if (s in c) c[s]++; });
    const tot = c.posted + c.planned + c.missed;
    const pct = tot ? Math.round((c.posted / tot) * 100) : 0;
    return `<div class="card pcard ${listF.platMissing === p.k ? "on" : ""}" data-platmiss="${p.k}">
      ${Charts.donut([{ v: c.posted, color: SC.posted }, { v: c.planned, color: "rgba(224,160,51,.5)" }, { v: c.missed, color: SC.missed }], { size: 58, stroke: 8, label: num(pct) + "%" })}
      <div class="info"><div class="nm" style="display:flex;gap:7px;align-items:center"><span class="pb ${p.cls}">${p.s}</span>${p.name}</div>
        <div class="sub n">${T().platCard(num(c.posted), num(tot))}</div>
        ${c.missed ? `<div class="sub miss">⚠️ ${T().platMiss(num(c.missed))}</div>` : `<div class="sub">✅</div>`}</div></div>`;
  }).join("");

  const chips = [["all", T().chAll], ["missing", T().chMissing], ["upcoming", T().chUpcoming], ["done", T().chDone], ["month", T().chMonth]];
  $("#chips").innerHTML = chips.map(([k, l]) => `<button data-chip="${k}" class="${listF.chip === k ? "on" : ""}">${l}<span class="cnt">${num(DB.items.filter((i) => listMatch(i, k)).length)}</span></button>`).join("");

  const q = listF.q.toLowerCase();
  const items = sorted().reverse().filter((i) => {
    if (!listMatch(i, listF.chip)) return false;
    if (q && !(i.title + " " + (i.note || "") + " " + (i.tags || "")).toLowerCase().includes(q)) return false;
    if (listF.plat && rawState(i, listF.plat) === "skip") return false;
    if (listF.type && i.type !== listF.type) return false;
    if (listF.platMissing && pState(i, listF.platMissing) !== "missed") return false;
    return true;
  });

  const head = `<colgroup><col><col style="width:118px">${PLATS.map(() => `<col style="width:62px">`).join("")}<col style="width:130px"><col style="width:48px"></colgroup><thead><tr><th>${T().colContent}</th><th>${T().colDate}</th>${PLATS.map((p) => `<th class="pc"><span class="pb ${p.cls}">${p.s}</span></th>`).join("")}<th>${T().colCover}</th><th></th></tr></thead>`;
  let body = "", lastM = "";
  const groups = {};
  items.forEach((i) => (groups[i.date.slice(0, 7)] ||= []).push(i));
  for (const i of items) {
    const ym = i.date.slice(0, 7);
    if (ym !== lastM) {
      lastM = ym;
      const g = groups[ym];
      let act = 0, pos = 0; g.forEach((x) => { const c = counts(x); act += 4 - c.skip; pos += c.posted; });
      body += `<tr class="mrow"><td colspan="${PLATS.length + 4}">🗓️ ${monthName(parse(ym + "-01"))}<span class="ms">${T().monthSum(num(g.length), num(act ? Math.round((pos / act) * 100) : 0))}</span></td></tr>`;
    }
    const d = parse(i.date), c = counts(i), act = 4 - c.skip;
    body += `<tr class="trow">
      <td><div class="ctitle" data-id="${i.id}">${thumbBox(i, "sm")}<div><div class="tt">${esc(i.title)}</div>
        <div class="meta"><span>${T().types[i.type] || ""}</span><span class="pill stage-${i.stage}">${T().stages[i.stage] || ""}</span>${openClaimFor(i.id) ? `<span class="pill cpr">⚖️ ${T().navCopy}</span>` : ""}${i.stage !== "idea" ? `<span class="pill ck-pill ${checksDone(i) === CHECK_KEYS.length ? "full" : ""}" title="${T().ckTitle}">✅ ${num(checksDone(i))}/${num(CHECK_KEYS.length)}</span>` : ""}${i.tags ? `<span>🏷️ ${esc(i.tags)}</span>` : ""}</div></div></div></td>
      <td class="cdate n">${fmtDate(i.date)}<small>${C().wd[wdIdx(d)]}${i.time ? " · " + num(i.time) : ""}</small></td>
      ${PLATS.map((p) => { const s = pState(i, p.k); return `<td class="pc"><button class="cell ${s}" data-cell="${i.id}|${p.k}" title="${p.name}: ${T().st[s]} — ${T().cellHint}">${CELL[s]}</button></td>`; }).join("")}
      <td class="covcell">${Charts.segbar([{ v: c.posted, color: SC.posted }, { v: c.planned, color: "rgba(224,160,51,.5)" }, { v: c.missed, color: SC.missed }])}<span class="n">${num(c.posted)}/${num(act)}</span></td>
      <td>${i.folder ? `<button class="icon-btn sm" data-open="${esc(i.folder)}" title="${T().folder}">📂</button>` : ""}</td></tr>`;
  }
  $("#matrix").innerHTML = head + `<tbody>${body || `<tr><td colspan="9" class="empty">${T().nothing}</td></tr>`}</tbody>`;
}

/* ----- analysis ----- */
async function loadStats() {
  try { STATS = await (await fetch("/api/stats")).json(); } catch { STATS = { snapshots: [], errors: {} }; }
  autoMatch();
  if (STATS_VIEWS.includes(view)) { render(); animateNumbers(); }
}

function renderStats() {
  if (!STATS) { $("#stats").innerHTML = ""; return; }
  if (statsTab !== "overview") return void ($("#stats").innerHTML = statsTabs() + insightTab());
  $("#stats").innerHTML = statsTabs() + `<div class="a-grid">
    <div class="card pad span-12"><h3>${T().aInsights}</h3><div class="insights">${insights().map((s) => `<div class="insight">${s}</div>`).join("")}</div></div>
    <div class="card pad span-12">${channelsBlock()}</div>
    ${featureStatsBlocks()}
    <div class="card pad span-7">${ytBlock()}</div>
    <div class="card pad span-5">${coverBlock()}</div>
    <div class="card pad span-12">${heatBlock()}</div>
    <div class="card pad span-6">${monthlyBlock()}</div>
    <div class="card pad span-6">${pipelineBlock()}</div>
    <div class="card pad span-6">${weekdayBlock()}</div>
    <div class="card pad span-6">${typeBlock()}</div>
  </div>`;
}

function postsByWeekday() {
  const wd = [0, 0, 0, 0, 0, 0, 0];
  DB.items.forEach((i) => { const n = PLATS.filter((p) => pState(i, p.k) === "posted").length; if (n) wd[wdIdx(parse(i.date))] += n; });
  return wd;
}
function insights() {
  const out = [];
  const past = DB.items.filter((i) => isPast(i) && active(i).length);
  if (past.length) out.push(T().iSync(num(Math.round((past.filter((i) => itemState(i) === "done").length / past.length) * 100))));
  const worst = PLATS.map((p) => ({ p, n: DB.items.filter((i) => pState(i, p.k) === "missed").length })).sort((a, b) => b.n - a.n)[0];
  if (worst.n) out.push(T().iWorst(worst.p.name, num(worst.n)));
  const vids = (STATS.ytVideos || []).filter((v) => v.views != null);
  if (vids.length) {
    const best = [...vids].sort((a, b) => b.views - a.views)[0];
    out.push(T().iBestVid(esc(best.title), fmtN(best.views)));
    const avg = (k) => { const l = vids.filter((v) => v.kind === k); return l.length ? Math.round(l.reduce((n, v) => n + v.views, 0) / l.length) : 0; };
    if (avg("short") && avg("long")) out.push(T().iShortVsLong(fmtN(avg("short")), fmtN(avg("long"))));
  }
  const wd = postsByWeekday(), mx = Math.max(...wd);
  if (mx) out.push(T().iBestDay(C().wdFull[wd.indexOf(mx)]));
  const next = DB.items.filter((i) => !isPast(i) && parse(i.date) <= addDays(new Date(), 7)).length;
  out.push(T().iNext(num(next)));
  return out;
}

function channelsBlock() {
  const snaps = STATS.snapshots || [];
  const last = STATS.lastFetch ? `${fmtDate(STATS.lastFetch.slice(0, 10))} ${num(STATS.lastFetch.slice(11, 16))}` : null;
  const wk = ymd(addDays(new Date(), -7));
  const card = (p, field, label, feat) => {
    const list = snaps.filter((s) => s.platform === p.k && s[field] != null);
    const head = `<div class="fhead"><span class="pb ${p.cls} big">${p.s}</span>${p.name}${list.length ? `<span class="src ${list[list.length - 1].source}">${list[list.length - 1].source === "auto" ? T().fAuto : T().fManual}</span>` : ""}</div>`;
    if (!list.length) return `<div class="fcard">${head}<div class="fnum muted">—</div><div class="flabel">${label} · ${T().fNoData}</div></div>`;
    const cur = list[list.length - 1], base = [...list].reverse().find((s) => s.date <= wk);
    const ref = base || list[0], diff = cur[field] - ref[field];
    const delta = base ? T().fWeek(signed(diff)) : list.length > 1 ? T().fSince(signed(diff), fmtDate(list[0].date)) : "";
    const extra = [cur.views != null ? `👁️ ${fmtN(cur.views)} ${T().fViews}` : "", cur.videos != null ? T().fVideos(num(cur.videos)) : "", cur.likes != null ? T().fLikes(fmtCompact(cur.likes)) : ""].filter(Boolean).join(" · ");
    const color = feat ? "#ffffff" : p.color;
    return `<div class="fcard ${feat ? "feat" : ""}">${head}
      <div class="fnum">${fmtCompact(cur[field])}</div><div class="flabel">${label} · ${fmtDate(cur.date)}</div>
      ${delta ? `<div class="fdelta ${diff >= 0 ? "up" : "down"}">${delta}</div>` : ""}${extra ? `<div class="flabel">${extra}</div>` : ""}
      ${Charts.spark(list.slice(-60).map((s) => s[field]), color)}</div>`;
  };
  const yt = PLATS[0];
  const errs = Object.entries(STATS.errors || {}).filter(([, e]) => e !== "no link")
    .map(([k, e]) => `<div class="warn-line">${T().fErr(PLATS.find((p) => p.k === k)?.name || k, esc(e))}</div>`).join("");
  const recent = [...snaps].reverse().slice(0, 6).map((s) => {
    const p = PLATS.find((x) => x.k === s.platform);
    return `<div class="frow"><span class="pb ${p.cls}">${p.s}</span><span>${fmtDate(s.date)}</span><b class="n">${fmtN(s.followers)}</b><span class="src ${s.source}">${s.source === "auto" ? T().fAuto : T().fManual}</span><button class="icon-btn sm" data-delsnap="${s.platform}|${s.date}">🗑️</button></div>`;
  }).join("");
  return `<div class="sec-head"><h3>${T().aChannels}</h3><div class="r"><span class="flabel">${last ? T().fLast(last) : T().fNever}</span>
      <button class="btn ghost small" id="fetchNow" ${fetching ? "disabled" : ""}>${fetching ? T().fUpdating : T().fUpdate}</button></div></div>
    ${errs}
    <div class="fgrid">
      ${card(yt, "followers", T().fSubs, true)}
      ${PLATS.slice(1).map((p) => card(p, "followers", T().fFollowers)).join("")}
    </div>
    <div class="note-line">${STATS.metaConfigured ? T().fMetaOn : T().fMetaOff}</div>
    <div class="fbottom">
      <div><h4>${T().fManualTitle}</h4>
        <form class="fform" id="manualForm">
          <select name="platform">${PLATS.map((p) => `<option value="${p.k}" ${p.k === "facebook" ? "selected" : ""}>${p.name}</option>`).join("")}</select>
          <input name="followers" type="number" min="0" required placeholder="${T().fNum}">
          <input name="date" type="date" value="${today()}">
          <button class="btn primary small">${T().fAdd}</button>
        </form></div>
      <div><h4>${T().fRecent}</h4>${recent || `<div class="empty">—</div>`}</div>
    </div>`;
}

function ytBlock() {
  const vids = (STATS.ytVideos || []).filter((v) => v.views != null).sort((a, b) => b.views - a.views);
  if (!vids.length) return `<h3>${T().aYt}</h3><div class="empty">${T().ytNoData}</div>`;
  const hist = STATS.ytVideoHist || {};
  const gain = (v) => { const h = Object.entries(hist[v.id] || {}).sort(); return h.length > 1 ? h[h.length - 1][1] - h[h.length - 2][1] : 0; };
  const ytSnap = (STATS.snapshots || []).filter((s) => s.platform === "youtube" && s.views != null).pop();
  const sum = vids.reduce((n, v) => n + v.views, 0), max = vids[0].views || 1;
  const avg = (k) => { const l = vids.filter((v) => v.kind === k); return l.length ? Math.round(l.reduce((n, v) => n + v.views, 0) / l.length) : 0; };
  return `<div class="sec-head"><h3>${T().aYt}</h3></div>
    <div class="ytsum">
      ${ytSnap ? `<div><span class="big">${fmtN(ytSnap.views)}</span><span class="flabel">${T().ytTotal}</span></div>` : ""}
      <div><span class="big">${fmtN(sum)}</span><span class="flabel">${T().ytListed(num(vids.length))}</span></div>
      <div><span class="big" style="color:var(--coral)">${fmtN(avg("short"))}</span><span class="flabel">Ø ${T().ytShort}</span></div>
      <div><span class="big" style="color:var(--violet)">${fmtN(avg("long"))}</span><span class="flabel">Ø ${T().ytLong}</span></div>
    </div>
    ${vids.slice(0, 12).map((v) => `<a class="ybar" href="https://www.youtube.com/${v.kind === "short" ? "shorts/" : "watch?v="}${esc(v.id)}" target="_blank" rel="noopener">
      <div class="yt-t"><span class="kind ${v.kind}">${v.kind === "short" ? T().ytShort : T().ytLong}</span><span title="${esc(v.title)}">${esc(v.title)}</span></div>
      <div class="ytrack"><i style="width:${(v.views / max) * 100}%;background:${v.kind === "short" ? "var(--coral)" : "var(--violet)"}"></i></div>
      <div class="v n">${fmtN(v.views)}${gain(v) > 0 ? `<span class="gain">+${fmtN(gain(v))}</span>` : ""}</div></a>`).join("")}`;
}

function coverBlock() {
  const donuts = PLATS.map((p) => {
    const c = { posted: 0, planned: 0, missed: 0 };
    DB.items.forEach((i) => { const s = pState(i, p.k); if (s in c) c[s]++; });
    const tot = c.posted + c.planned + c.missed;
    return `<div class="donut-wrap">${Charts.donut([{ v: c.posted, color: SC.posted }, { v: c.planned, color: "rgba(224,160,51,.55)" }, { v: c.missed, color: SC.missed }], { size: 104, stroke: 13, label: num(tot ? Math.round((c.posted / tot) * 100) : 0) + "%" })}
      <span style="display:flex;gap:5px;align-items:center"><span class="pb ${p.cls}">${p.s}</span>${p.name}</span></div>`;
  }).join("");
  return `<h3>${T().aCover}</h3><div class="donuts">${donuts}</div>
    <div class="dlegend"><span><i style="background:${SC.posted}"></i>${T().lgPosted}</span><span><i style="background:rgba(224,160,51,.55)"></i>${T().lgPlanned}</span><span><i style="background:${SC.missed}"></i>${T().lgMissed}</span></div>`;
}

function heatBlock() {
  const per = {};
  DB.items.forEach((i) => { const n = PLATS.filter((p) => pState(i, p.k) === "posted").length; if (n) per[i.date] = (per[i.date] || 0) + n; });
  const weeks = 52, now = new Date(), t = today();
  const start = addDays(now, -wdIdx(now) - (weeks - 1) * 7);
  let cols = "", lastMonth = -1;
  for (let w = 0; w < weeks; w++) {
    const first = addDays(start, w * 7);
    const lab = first.getMonth() !== lastMonth ? C().short[first.getMonth()] : "";
    lastMonth = first.getMonth();
    let cells = `<span class="mlab">${lab}</span>`;
    for (let d = 0; d < 7; d++) {
      const day = addDays(first, d), key = ymd(day), n = per[key] || 0;
      const lvl = n >= 4 ? 4 : n;
      cells += `<i class="${lvl ? "l" + lvl : ""} ${key > t ? "fut" : ""} ${key === t ? "tdy" : ""}" title="${T().heatTip(fmtDate(key), num(n))}"></i>`;
    }
    cols += `<div class="col">${cells}</div>`;
  }
  return `<h3>${T().aHeat}</h3>
    <div class="heat-wrap"><div class="heat-labels"><span></span>${C().wd.map((d, i) => `<span>${i % 2 === 0 ? d : ""}</span>`).join("")}</div><div class="heat">${cols}</div></div>
    <div class="heat-legend">${T().heatLess}<i style="background:var(--line2)"></i><i style="background:rgba(15,139,141,.3)"></i><i style="background:rgba(15,139,141,.55)"></i><i style="background:rgba(15,139,141,.8)"></i><i style="background:var(--teal)"></i>${T().heatMore}</div>`;
}

function monthlyBlock() {
  const months = [...Array(6)].map((_, n) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 5 + n); return d; });
  const data = months.map((m) => { const ym = ymd(m).slice(0, 7); return PLATS.map((p) => DB.items.filter((i) => i.date.startsWith(ym) && pState(i, p.k) === "posted").length); });
  const max = Math.max(1, ...data.map((r) => r.reduce((a, b) => a + b, 0)));
  const cols = months.map((m, mi) => {
    const tot = data[mi].reduce((a, b) => a + b, 0);
    return `<div class="col-group"><span class="tot n">${tot ? num(tot) : ""}</span>
      <div class="stackcol" style="height:${Math.max(2, (tot / max) * 100)}%">${PLATS.map((p, pi) => data[mi][pi] ? `<i style="height:${(data[mi][pi] / tot) * 100}%;background:${p.color}" title="${p.name}: ${num(data[mi][pi])}"></i>` : "").join("")}</div>
      <span>${C().short[m.getMonth()]}</span></div>`;
  }).join("");
  return `<h3>${T().aMonthly}</h3><div class="cols">${cols}</div>
    <div class="dlegend">${PLATS.map((p) => `<span><i style="background:${p.color}"></i>${p.name}</span>`).join("")}</div>`;
}

function pipelineBlock() {
  const posted = DB.items.filter((i) => PLATS.some((p) => pState(i, p.k) === "posted"));
  const rest = DB.items.filter((i) => !posted.includes(i));
  const rows = [
    [T().stages.idea, rest.filter((i) => i.stage === "idea").length, "var(--violet)"],
    [T().stages.script, rest.filter((i) => i.stage === "script").length, "#a48fe0"],
    [T().stages.editing, rest.filter((i) => i.stage === "editing").length, "var(--gold)"],
    [T().stages.ready, rest.filter((i) => i.stage === "ready").length, "#4fb3a9"],
    [T().pipePosted, posted.length, "var(--teal)"],
  ];
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return `<h3>${T().aPipe}</h3><div class="funnel">${rows.map(([l, v, c]) => `<div class="frow2"><span>${l}</span><div class="ftrack"><i style="width:${Math.max(v ? 4 : 0, (v / max) * 100)}%;background:${c}"></i></div><span class="v n">${num(v)}</span></div>`).join("")}</div>`;
}

function weekdayBlock() {
  const wd = postsByWeekday(), mx = Math.max(1, ...wd);
  return `<h3>${T().aWd}</h3><div class="wd">${wd.map((n, i) => `<div style="background:rgba(15,139,141,${0.08 + (n / mx) * 0.75});color:${n / mx > 0.55 ? "#fff" : "inherit"}"><b class="n">${num(n)}</b>${C().wd[i]}</div>`).join("")}</div>`;
}

function typeBlock() {
  const colors = { short: "var(--coral)", long: "var(--violet)", post: "var(--gold)", live: "var(--blue)" };
  const segs = Object.keys(T().types).map((k) => ({ k, v: DB.items.filter((i) => i.type === k).length, color: colors[k] }));
  return `<h3>${T().aType}</h3><div style="display:flex;gap:24px;align-items:center">
    ${Charts.donut(segs, { size: 130, stroke: 18, label: num(DB.items.length), sub: T().kTotal })}
    <div style="flex:1">${segs.map((s) => `<div class="cover-row" style="grid-template-columns:130px 1fr 30px"><span>${T().types[s.k]}</span>${Charts.segbar([{ v: s.v, color: s.color }, { v: DB.items.length - s.v, color: "transparent" }])}<span class="v n">${num(s.v)}</span></div>`).join("")}</div></div>`;
}

async function fetchNow() {
  fetching = true; renderStats();
  try { const r = await POST("/api/stats/fetch"); if (!r.ok) throw 0; STATS = await r.json(); autoMatch(); toast(T().tFetched); } catch { toast(T().tFetchFail); }
  fetching = false; renderStats();
}

/* ----- Claude videos ----- */
const isDraft = (v) => /^(raw|draft|test|preview|tmp)[_-]?/i.test(v.name);
let scanning = false;
function claudeBadge() {
  const wkStart = ymd(weekStart()), n = VIDEOS ? visibleVideos().filter((v) => v.date >= wkStart).length : 0;
  $("#clBadge").textContent = n ? num(n) : "";
}
async function scanVideos(silent) {
  if (scanning || READONLY) return; scanning = true;
  const before = VIDEOS ? VIDEOS.length : null;
  if (!silent && view === "claude") $("#clDetail").innerHTML = `<div class="empty">${T().clScanning}</div>`;
  try { VIDEOS = (await (await POST("/api/videos")).json()).videos; }
  catch { VIDEOS ||= []; if (!silent) toast(T().tStart); }
  scanning = false;
  if (before !== null && VIDEOS.length > before) toast(T().tNewVids(num(VIDEOS.length - before)));
  claudeBadge();
  if (view === "claude" || (view === "calendar" && showClaude)) render();
}

function renderClaudeKpis() {
  const vids = visibleVideos();
  const days = new Set(vids.map((v) => v.date)), projs = new Set(vids.map((v) => v.project));
  const finals = vids.filter((v) => !isDraft(v)).length;
  $("#kpis").innerHTML = [
    kpiCard({ ico: "🎞️", tint: "tint-f", label: T().clVideos, value: num(vids.length), sub: `${num(finals)} final · ${num(vids.length - finals)} ${T().draft}`,
      viz: Charts.segbar([{ v: finals, color: "var(--violet)" }, { v: vids.length - finals, color: "var(--gold)" }]) }),
    kpiCard({ ico: "📆", tint: "tint-e", label: T().clDays, value: num(days.size), sub: "" }),
    kpiCard({ ico: "🗂️", tint: "tint-b", label: T().clProjects, value: num(projs.size), sub: "" }),
    kpiCard({ ico: "💾", tint: "tint-c", label: T().clSize, value: fmtSize(vids.reduce((n, v) => n + v.size, 0)), sub: "" }),
    kpiCard({ ico: "⚡", tint: "tint-d", label: LANG === "bn" ? "এই সপ্তাহে" : "This week", value: $("#clBadge").textContent || num(0), sub: "" }),
  ].join("");
}

function renderClaude() {
  if (VIDEOS === null) return scanVideos();
  const vids = visibleVideos();
  // weekly bars (12 weeks)
  const now = new Date(), wk0 = addDays(now, -wdIdx(now));
  const weeks = [...Array(12)].map((_, n) => { const s = addDays(wk0, -(11 - n) * 7), e = addDays(s, 7); return { s, n: vids.filter((v) => v.date >= ymd(s) && v.date < ymd(e)).length }; });
  const wmax = Math.max(1, ...weeks.map((w) => w.n));
  $("#clWeekly").innerHTML = `<div class="wbars">${weeks.map((w) => `<div class="wb"><b class="n">${w.n ? num(w.n) : ""}</b><i style="height:${(w.n / wmax) * 100}%"></i><span>${fmtDate(ymd(w.s))}</span></div>`).join("")}</div>`;
  // by project
  const byP = {};
  vids.forEach((v) => (byP[v.project] = (byP[v.project] || 0) + 1));
  const pmax = Math.max(1, ...Object.values(byP));
  $("#clByProj").innerHTML = `<div class="hbars">${Object.entries(byP).sort((a, b) => b[1] - a[1]).map(([p, n]) =>
    `<div class="cover-row"><span title="${esc(prettyProj(p))}">${esc(prettyProj(p))}</span><div class="segbar"><i style="width:${(n / pmax) * 100}%;background:${projColor(p)}"></i></div><span class="v n">${num(n)}</span></div>`).join("") || `<div class="empty">—</div>`}</div>`;

  const byDate = videosByDay();
  $("#clGrid").innerHTML = monthGrid((key) => {
    const groups = Object.entries(byDate[key] || {});
    return groups.slice(0, 3).map(([p, list]) => `<div class="vchip" data-open="${esc(list[0].path)}" style="background:${projColor(p)}" title="📂 ${esc(prettyProj(p))}">🎬 ${esc(prettyProj(p))} <small>· ${num(list.length)}</small></div>`).join("")
      + (groups.length > 3 ? `<div class="more">${T().more(num(groups.length - 3))}</div>` : "");
  }, (key) => (key === selDay ? "sel" : ""));

  if (!selDay) $("#clDetail").innerHTML = `<div class="empty">${T().clPick}</div>`;
  else {
    const list = vids.filter((v) => v.date === selDay);
    $("#clDetail").innerHTML = `<h3>${T().clDayTitle(fmtDate(selDay))}</h3>` + (list.length ? list.map((v) => `
      <div class="vrow"><div class="sw" style="background:${projColor(v.project)}"></div>
        <div><div class="nm">${esc(v.name)}${isDraft(v) ? `<span class="draft">${T().draft}</span>` : ""}</div>
          <div class="meta">🗂️ ${esc(prettyProj(v.project))}${v.sub ? " / " + esc(v.sub) : ""} · 🕖 ${num(v.time)} · ${fmtSize(v.size)}</div></div>
        <div class="acts">
          <button class="btn ghost small" data-play="${esc(v.path)}">${T().play}</button>
          <button class="btn ghost small" data-open="${esc(v.path)}">${T().folder}</button>
          <button class="btn ghost small" data-plan="${esc(v.path)}">${T().toPlan}</button>
          <button class="icon-btn sm" data-hide="${esc(v.project)}" title="${T().hideProj}">🙈</button>
        </div></div>`).join("") : `<div class="empty">${T().clNone}</div>`);
  }
  $("#clHidden").innerHTML = DB.hiddenProjects.length ? `${T().hiddenLbl} ${DB.hiddenProjects.map((p) => `<button data-unhide="${esc(p)}">${esc(prettyProj(p))} ✕</button>`).join("")}` : "";
}

/* ---------- dialog ---------- */
function openDlg(item, preset = {}) {
  editing = item ? item.id : null;
  const it = item || { title: "", emoji: "", date: today(), time: "", type: "short", stage: "idea", folder: "", note: "", tags: "", platforms: Object.fromEntries(PLATS.map((p) => [p.k, { s: "planned" }])), ...preset };
  const f = $("#form");
  for (const k of ["title", "emoji", "date", "time", "type", "stage", "folder", "note", "tags"]) f.elements[k].value = it[k] || "";
  $("#dlgTitle").textContent = item ? T().dlgEdit : T().dlgNew;
  $("#delBtn").classList.toggle("hidden", !item);
  $("#platRows").innerHTML = PLATS.map((p) => {
    const ps = it.platforms?.[p.k] || { s: "skip" };
    return `<div class="prow" data-k="${p.k}"><div class="pname"><span class="pb ${p.cls} big">${p.s}</span>${p.name}</div>
      <div class="seg">${["skip", "planned", "posted"].map((v) => `<button type="button" data-v="${v}" class="${ps.s === v ? "on" : ""}">${T().seg[v]}</button>`).join("")}</div>
      <input placeholder="${T().postLinkPh}" value="${esc(ps.url || "")}"></div>`;
  }).join("");
  fillExtras(it);
  $("#form .dlg-foot [type=submit]").classList.toggle("hidden", READONLY);
  if (READONLY) $("#delBtn").classList.add("hidden");
  $("#dlg").showModal();
}
function collect() {
  const f = $("#form"), o = {};
  for (const k of ["title", "emoji", "date", "time", "type", "stage", "folder", "note", "tags"]) o[k] = f.elements[k].value.trim();
  o.platforms = {};
  $$(".prow").forEach((r) => { o.platforms[r.dataset.k] = { s: $(".seg .on", r)?.dataset.v || "skip", url: $("input", r).value.trim() }; });
  return Object.assign(o, collectExtras());
}

async function openPath(path, play = false) {
  if (!path) return toast(T().tNoFolder);
  try { const r = await POST("/api/open", { path, play }); toast((await r.json()).ok ? T().tOpening : T().tNoPath); }
  catch { toast(T().tStart); }
}
let toastT;
function toast(msg, undo) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show"); t.classList.toggle("act", !!undo);
  if (undo) { const b = document.createElement("button"); b.textContent = L("ফিরিয়ে নিন", "Undo"); b.onclick = () => { t.classList.remove("show"); undo(); }; t.append(b); }
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), undo ? 7000 : 2300);
}
async function openMany(list) {
  const urls = [...new Set(list.filter(Boolean))];
  if (!urls.length) return toast(T().tNeedLinks);
  try { const r = await POST("/api/open-urls", { urls }); if (!r.ok) throw 0; toast(T().tOpenN(num(urls.length))); }
  catch { urls.forEach((u) => window.open(u, "_blank")); }
}

/* ---------- events ---------- */
function bind() {
  $("#menu").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setView(b.dataset.view); });
  $$(".prevM").forEach((b) => (b.onclick = () => { cursor.setMonth(cursor.getMonth() - 1); render(); }));
  $$(".nextM").forEach((b) => (b.onclick = () => { cursor.setMonth(cursor.getMonth() + 1); render(); }));
  $$(".todayBtn").forEach((b) => (b.onclick = () => { cursor = new Date(); cursor.setDate(1); render(); }));
  $("#addBtn").onclick = () => openDlg(null);
  bindCopyright();
  bindFeatures();
  bindPro();
  $("#search").addEventListener("input", (e) => { listF.q = e.target.value.trim(); renderList(); });
  $("#fPlatform").addEventListener("input", (e) => { listF.plat = e.target.value; renderList(); });
  $("#fType").addEventListener("input", (e) => { listF.type = e.target.value; renderList(); });
  $("#showClaude").addEventListener("change", (e) => { showClaude = e.target.checked; localStorage.setItem("cj-showclaude", showClaude ? "1" : "0"); renderCalendar(); });
  $("#langBtn").onclick = () => { LANG = LANG === "bn" ? "en" : "bn"; localStorage.setItem("cj-lang", LANG); applyStatic(); claudeBadge(); render(); };
  $("#themeBtn").onclick = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next; localStorage.setItem("cj-theme", next); applyStatic();
  };

  document.body.addEventListener("click", (e) => {
    if (e.target.closest("dialog")) return;
    if (proClick(e) || insightClick(e) || featuresClick(e) || copyrightClick(e)) return;
    const a = (attr) => e.target.closest(`[data-${attr}]`)?.dataset[attr];
    if (a("go")) { listF = { chip: a("go"), plat: "", type: "", q: "", platMissing: "" }; $("#search").value = ""; applyStatic(); return setView("list"); }
    if (a("chip")) { listF.chip = a("chip"); listF.platMissing = ""; return render(); }
    if (a("platmiss")) { listF.platMissing = listF.platMissing === a("platmiss") ? "" : a("platmiss"); if (listF.platMissing) listF.chip = "all"; return render(); }
    if (a("cell")) {
      const [id, k] = a("cell").split("|"), it = DB.items.find((i) => i.id === id);
      it.platforms ||= {}; it.platforms[k] = { ...(it.platforms[k] || {}), s: NEXT_STATE[rawState(it, k)] };
      persist(); render(); return toast(T().tCell(PLATS.find((p) => p.k === k).name, T().st[pState(it, k)]));
    }
    if (a("play")) return openPath(a("play"), true);
    if (a("open")) return openPath(a("open"));
    if (a("plan")) { const v = VIDEOS.find((x) => x.path === a("plan")); return openDlg(null, { title: prettyProj(v.project), date: today(), stage: "ready", folder: v.path, type: "short" }); }
    if (a("hide")) { DB.hiddenProjects.push(a("hide")); persist(); return render(); }
    if (a("unhide")) { DB.hiddenProjects = DB.hiddenProjects.filter((p) => p !== a("unhide")); persist(); return render(); }
    if (e.target.closest("#fetchNow")) return fetchNow();
    if (a("delsnap")) {
      const [platform, date] = a("delsnap").split("|");
      return POST("/api/stats/delete", { platform, date }).then((r) => r.json()).then((s) => { STATS = s; renderStats(); }).catch(() => toast(T().tStart));
    }
    if (a("id")) return openDlg(DB.items.find((i) => i.id === a("id")));
    const day = e.target.closest(".day");
    if (!day) return;
    if (day.closest("#clGrid")) { selDay = day.dataset.date; renderClaude(); }
    else openDlg(null, { date: day.dataset.date });
  });

  document.addEventListener("submit", async (e) => {
    if (e.target.id !== "manualForm") return;
    e.preventDefault();
    const f = e.target.elements;
    try {
      const r = await POST("/api/stats/manual", { platform: f.platform.value, followers: +f.followers.value, date: f.date.value });
      if (!r.ok) throw 0; STATS = await r.json(); toast(T().tAdded); renderStats();
    } catch { toast(T().tStart); }
  });

  // drag to reschedule
  const grid = $("#grid");
  grid.addEventListener("dragstart", (e) => { const c = e.target.closest(".chip"); if (c) e.dataTransfer.setData("text/plain", c.dataset.id); });
  grid.addEventListener("dragover", (e) => { const d = e.target.closest(".day"); if (d) { e.preventDefault(); $$(".day.drop").forEach((x) => x.classList.remove("drop")); d.classList.add("drop"); } });
  grid.addEventListener("dragleave", (e) => { const d = e.target.closest(".day"); if (d && !d.contains(e.relatedTarget)) d.classList.remove("drop"); });
  grid.addEventListener("drop", (e) => {
    e.preventDefault();
    const d = e.target.closest(".day"), it = DB.items.find((i) => i.id === e.dataTransfer.getData("text/plain"));
    if (d && it && it.date !== d.dataset.date) { it.date = d.dataset.date; persist(); toast(T().tMoved(fmtDate(it.date))); }
    render();
  });

  // dialog
  $("#platRows").addEventListener("click", (e) => { const b = e.target.closest(".seg button"); if (b) $$("button", b.parentElement).forEach((x) => x.classList.toggle("on", x === b)); });
  $("#allPosted").onclick = () => $$(".prow").forEach((r) => { if ($(".seg .on", r)?.dataset.v !== "skip") $$(".seg button", r).forEach((x) => x.classList.toggle("on", x.dataset.v === "posted")); });
  $("#openFromDlg").onclick = () => openPath($("#form").elements.folder.value.trim());
  $("#closeDlg").onclick = $("#cancelBtn").onclick = () => $("#dlg").close();
  $("#delBtn").onclick = () => {
    const it = DB.items.find((i) => i.id === editing);
    if (it && confirm(T().confirmDel(it.title))) { DB.items = DB.items.filter((i) => i.id !== editing); $("#dlg").close(); persist(); render(); toast(T().tDeleted); }
  };
  $("#form").addEventListener("submit", () => {
    const o = collect();
    if (editing) Object.assign(DB.items.find((i) => i.id === editing), o); else DB.items.push({ id: uid(), ...o });
    persist(); render(); toast(T().tSaved);
  });

  // channels
  $("#editCh").onclick = () => {
    if (chEdit) {
      $$("[data-ch]").forEach((i) => { DB.channels[i.dataset.ch] = i.value.trim(); });
      $$("[data-st]").forEach((i) => { DB.studios[i.dataset.st] = i.value.trim(); });
      persist(); toast(T().tLinks);
    }
    chEdit = !chEdit; renderChannels();
  };
  $("#openAll").onclick = () => openMany(PLATS.map((p) => DB.channels[p.k]));
  $("#openStudios").onclick = () => openMany(PLATS.map((p) => DB.studios[p.k]));
  $("#rescan").onclick = () => scanVideos(false);
}

(async () => {
  await loadConfig();
  applyStatic(); bind(); await load(); setView("home"); loadStats();
  scanVideos(true);                                   // fill Claude videos + badge
  setInterval(() => scanVideos(true), 120000);        // auto-pick up new renders
  window.addEventListener("focus", () => scanVideos(true));
})();
