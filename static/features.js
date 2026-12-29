// Extra features: idea bank, description maker, pre-post checklist, content performance,
// goals, repost tips, today banner, new-render linking, export/report, thumbnails, shortcuts.
// Uses helpers from app.js ($, T, DB, PLATS …) — everything here runs after app.js has loaded.

Object.assign(I18N.bn, {
  navIdeas: "আইডিয়া", pageIdeas: "💡 আইডিয়া ব্যাংক", subIdeas: "মাথায় আসা আইডিয়া লিখে রাখুন — পরে ক্যালেন্ডারে টেনে বসান",
  idTitlePh: "আইডিয়ার নাম…", idHookPh: "🎣 হুক লাইন (প্রথম ২ সেকেন্ড)", idSeriesPh: "📚 সিরিজ", idTagsPh: "🏷️ ট্যাগ", idRefPh: "🔗 রেফারেন্স লিঙ্ক",
  idAdd: "➕ যোগ", idUpdate: "💾 আপডেট", idBank: "💡 সব আইডিয়া", idSearch: "🔍 আইডিয়া খুঁজুন…", idAll: "সব", idNoSeries: "সিরিজ ছাড়া",
  idNone: "এখনো কোনো আইডিয়া নেই। উপরে লিখে ➕ যোগ চাপুন।", idPlan: "📅 প্ল্যানে নিন", idPart: (n) => `পরের পর্ব: ${n}`,
  idDrag: "টেনে ক্যালেন্ডারের দিনে ছাড়ুন", idSide: "💡 আইডিয়া (টেনে বসান)", idSideNone: "আইডিয়া ব্যাংক খালি",
  idConfirmDel: "এই আইডিয়াটা মুছবেন?", tIdeaAdded: "💡 আইডিয়া যোগ হলো", tIdeaPlanned: (d) => `📅 ${d}-এ প্ল্যান হলো`,
  kIdeas: "মোট আইডিয়া", kSeries: "সিরিজ", kIdeasWeek: "এই সপ্তাহে নতুন", kIdeasUsed: "কন্টেন্ট হয়েছে",
  fDesc: "📣 ডেসক্রিপশনের মূল লেখা", fDescPh: "দর্শককে ভিডিওটা নিয়ে ২–৩ লাইন…", descBtn: "📝 ডেসক্রিপশন",
  descTitle: "📝 ডেসক্রিপশন", descCopy: "📋 কপি", descCopied: "📋 কপি হয়েছে", descTags: "# সবসময়ের হ্যাশট্যাগ",
  descNoLic: "⚠️ এই কন্টেন্টে কোনো লাইসেন্স জোড়া নেই — মিউজিক/ছবি বাইরের হলে ⚖️ কপিরাইট পেজে যোগ করুন",
  descCredits: "🎵 মিউজিক ও ক্রেডিট", descSources: "📚 সোর্স", descFollow: "🔔 আমাদের সাথে থাকুন",
  ckTitle: "✅ পোস্টের আগে চেকলিস্ট", ckNoLic: "লাইব্রেরিতে কোনো লাইসেন্স জোড়া নেই",
  ckLicN: (n) => `${n}টা লাইসেন্স জোড়া আছে`,
  checks: { thumb: "🖼️ থাম্বনেইল তৈরি (Instagram ক্রপ-নিরাপদ)", subs: "💬 সাবটাইটেল / ক্যাপশন", wm: "💧 ওয়াটারমার্ক", lic: "🎵 মিউজিক/ছবির লাইসেন্স লাইব্রেরিতে আছে", credit: "✍️ ডেসক্রিপশনে ক্রেডিট দেওয়া" },
  ckLeft: "বাকি: ",
  aPerf: "🏆 কোন কন্টেন্ট ভালো চলে (YouTube ভিউ)", perfTag: "ট্যাগ অনুযায়ী গড় ভিউ", perfDay: "পোস্টের বার অনুযায়ী গড় ভিউ", perfType: "ধরন অনুযায়ী গড় ভিউ",
  perfHint: (n) => `${n}টা কন্টেন্ট YouTube ভিডিওর সাথে মিলেছে। কন্টেন্টে YouTube লিঙ্ক বসালে হিসাব আরও ঠিক হবে।`,
  perfNone: "YouTube ভিডিওর সাথে কোনো কন্টেন্ট মেলেনি — কন্টেন্টে YouTube লিঙ্ক বসান, বা 🔄 এখন আপডেট চাপুন",
  aGoals: "🎯 লক্ষ্য", gAdd: "➕ লক্ষ্য", gTarget: "লক্ষ্য সংখ্যা", gDeadline: "শেষ তারিখ (ঐচ্ছিক)", gNone: "কোনো লক্ষ্য নেই — নিচে একটা যোগ করুন",
  gMetrics: { yt_subs: "YouTube সাবস্ক্রাইবার", yt_views: "YouTube মোট ভিউ", f_instagram: "Instagram ফলোয়ার", f_facebook: "Facebook ফলোয়ার", f_tiktok: "TikTok ফলোয়ার", posts_month: "এই মাসে মোট পোস্ট", shorts_month: "এই মাসে শর্টস", content_month: "এই মাসে কন্টেন্ট" },
  gEta: (d) => `এই গতিতে পৌঁছাবেন ~${d}`, gPace: (n) => `এই গতিতে মাস শেষে ~${n}`, gNeedData: "গতি বুঝতে আরও কয়েক দিনের ডেটা দরকার",
  gDone: "🎉 লক্ষ্য পূরণ!", gPerDay: (n, d) => `${d} পর্যন্ত দিনে ~${n} দরকার`,
  aRepost: "🔁 আবার পোস্ট করার সাজেশন", rpNone: "🎉 সব পোস্টেড কন্টেন্ট সব প্ল্যাটফর্মে আছে", rpTo: "দিন: ", rpPlan: "➕ প্ল্যানে যোগ",
  tRpPlanned: "📅 প্ল্যানে যোগ হলো", rpViews: (n) => `👁️ ${n}`,
  bnToday: (n) => `🔔 আজ ${n}টা পোস্ট বাকি`, bnMissed: (n) => `⚠️ ${n}টা পোস্ট মিস হয়েছে`, bnChecks: (n) => `✅ ${n}টা কন্টেন্টের চেকলিস্ট অসম্পূর্ণ`, bnSee: "দেখুন →",
  rnTitle: "🆕 নতুন রেন্ডার — কোন কন্টেন্টের?", rnPick: "— কন্টেন্ট বাছুন —", rnLink: "🔗 জুড়ুন", tRnLinked: "🔗 ফোল্ডার জুড়ে দেওয়া হলো",
  expBtn: "📤 এক্সপোর্ট", expCsv: "📊 Excel / CSV", expJson: "💾 পুরো ব্যাকআপ (JSON)", expReport: "🖨️ মাসের রিপোর্ট (PDF)",
  repTitle: (m) => `Content Journey — ${m}-এর রিপোর্ট`, repPrintHint: "প্রিন্ট ডায়ালগে \"Save as PDF\" বেছে নিন",
  keysTitle: "⌨️ কিবোর্ড শর্টকাট", keys: [["N", "নতুন কন্টেন্ট"], ["I", "নতুন আইডিয়া"], ["Ctrl K", "সব জায়গায় খুঁজুন"], ["1 – 9", "পেজ বদলান"], ["/", "কন্টেন্ট খুঁজুন"], ["← →", "আগের / পরের মাস"], ["T", "আজকের মাস"], ["?", "এই তালিকা"], ["Esc", "ডায়ালগ বন্ধ"]],
});
Object.assign(I18N.en, {
  navIdeas: "Ideas", pageIdeas: "💡 Idea bank", subIdeas: "Jot ideas down — drag them onto the calendar later",
  idTitlePh: "Idea title…", idHookPh: "🎣 Hook line (first 2 seconds)", idSeriesPh: "📚 Series", idTagsPh: "🏷️ Tags", idRefPh: "🔗 Reference link",
  idAdd: "➕ Add", idUpdate: "💾 Update", idBank: "💡 All ideas", idSearch: "🔍 Search ideas…", idAll: "All", idNoSeries: "No series",
  idNone: "No ideas yet. Type one above and press ➕ Add.", idPlan: "📅 Plan it", idPart: (n) => `Next part: ${n}`,
  idDrag: "Drag onto a calendar day", idSide: "💡 Ideas (drag to plan)", idSideNone: "Idea bank is empty",
  idConfirmDel: "Delete this idea?", tIdeaAdded: "💡 Idea added", tIdeaPlanned: (d) => `📅 Planned for ${d}`,
  kIdeas: "Ideas", kSeries: "Series", kIdeasWeek: "New this week", kIdeasUsed: "Turned into content",
  fDesc: "📣 Description intro", fDescPh: "2–3 lines about the video for viewers…", descBtn: "📝 Description",
  descTitle: "📝 Description", descCopy: "📋 Copy", descCopied: "📋 Copied", descTags: "# Always-on hashtags",
  descNoLic: "⚠️ No license linked to this content — if music/images are from outside, add them on the ⚖️ Copyright page",
  descCredits: "🎵 Music & credits", descSources: "📚 Sources", descFollow: "🔔 Follow us",
  ckTitle: "✅ Pre-post checklist", ckNoLic: "No license linked in the library",
  ckLicN: (n) => `${n} license(s) linked`,
  checks: { thumb: "🖼️ Thumbnail ready (Instagram-crop safe)", subs: "💬 Subtitles / captions", wm: "💧 Watermark", lic: "🎵 Music/image license in the library", credit: "✍️ Credits in the description" },
  ckLeft: "Left: ",
  aPerf: "🏆 What performs best (YouTube views)", perfTag: "Average views by tag", perfDay: "Average views by posting day", perfType: "Average views by type",
  perfHint: (n) => `${n} content item(s) matched a YouTube video. Add YouTube links to content for better matching.`,
  perfNone: "No content matched a YouTube video — add YouTube links to content, or press 🔄 Update now",
  aGoals: "🎯 Goals", gAdd: "➕ Goal", gTarget: "Target", gDeadline: "Deadline (optional)", gNone: "No goals yet — add one below",
  gMetrics: { yt_subs: "YouTube subscribers", yt_views: "YouTube total views", f_instagram: "Instagram followers", f_facebook: "Facebook followers", f_tiktok: "TikTok followers", posts_month: "Posts this month", shorts_month: "Shorts this month", content_month: "Content this month" },
  gEta: (d) => `At this pace you'll reach it ~${d}`, gPace: (n) => `At this pace: ~${n} by month end`, gNeedData: "A few more days of data needed to estimate",
  gDone: "🎉 Goal reached!", gPerDay: (n, d) => `Need ~${n}/day until ${d}`,
  aRepost: "🔁 Repost suggestions", rpNone: "🎉 Every posted item is on every platform", rpTo: "Post on: ", rpPlan: "➕ Add to plan",
  tRpPlanned: "📅 Added to plan", rpViews: (n) => `👁️ ${n}`,
  bnToday: (n) => `🔔 ${n} post(s) due today`, bnMissed: (n) => `⚠️ ${n} post(s) missed`, bnChecks: (n) => `✅ ${n} checklist(s) incomplete`, bnSee: "See →",
  rnTitle: "🆕 New render — which content?", rnPick: "— pick content —", rnLink: "🔗 Link", tRnLinked: "🔗 Folder linked",
  expBtn: "📤 Export", expCsv: "📊 Excel / CSV", expJson: "💾 Full backup (JSON)", expReport: "🖨️ Monthly report (PDF)",
  repTitle: (m) => `Content Journey — ${m} report`, repPrintHint: "Pick \"Save as PDF\" in the print dialog",
  keysTitle: "⌨️ Keyboard shortcuts", keys: [["N", "New content"], ["I", "New idea"], ["Ctrl K", "Search everything"], ["1 – 9", "Switch page"], ["/", "Search content"], ["← →", "Previous / next month"], ["T", "This month"], ["?", "This list"], ["Esc", "Close dialog"]],
});

const CHECK_KEYS = ["thumb", "subs", "wm", "lic", "credit"];
let ideaSeriesF = "", ideaQ = "", editingIdea = null, pendingIdea = null;

/* ---------- markup injected before app.js runs applyStatic() ---------- */
(function injectMarkup() {
  const $ = (q) => document.querySelector(q);
  // nav item
  $('#menu [data-view="copyright"]').insertAdjacentHTML("beforebegin",
    `<button data-view="ideas"><span class="mi">💡</span><span data-i18n="navIdeas"></span><b class="badge soft" id="ideaBadge"></b></button>`);
  // header: export menu + today banner
  $("#addBtn").insertAdjacentHTML("beforebegin", `<div class="exp-wrap"><button class="btn ghost" id="expBtn" data-i18n="expBtn"></button>
    <div class="exp-menu hidden" id="expMenu"><button data-exp="csv" data-i18n="expCsv"></button><button data-exp="json" data-i18n="expJson"></button><button data-exp="report" data-i18n="expReport"></button></div></div>`);
  $("#kpis").insertAdjacentHTML("beforebegin", `<div id="todayBanner"></div>`);
  // calendar side panels
  $("#view-calendar .stack").insertAdjacentHTML("afterbegin", `<div class="card pad hidden" id="renderCard"><h3 data-i18n="rnTitle"></h3><div id="renders"></div></div>`);
  $("#view-calendar .stack").insertAdjacentHTML("beforeend", `<div class="card pad"><h3 data-i18n="idSide"></h3><div id="ideaSide"></div></div>`);
  // ideas page
  $("#view-copyright").insertAdjacentHTML("beforebegin", `<section id="view-ideas" class="view hidden">
    <div class="card pad"><form id="ideaForm" class="idea-form">
      <input name="emoji" maxlength="4" placeholder="💡" class="ie">
      <input name="title" required data-i18n-ph="idTitlePh" class="it">
      <input name="hook" data-i18n-ph="idHookPh" class="ih">
      <input name="series" list="seriesList" data-i18n-ph="idSeriesPh">
      <select name="type" id="ideaType"></select>
      <input name="tags" data-i18n-ph="idTagsPh">
      <input name="ref" data-i18n-ph="idRefPh" class="ir">
      <button class="btn primary" type="submit" id="ideaSubmit" data-i18n="idAdd"></button>
      <datalist id="seriesList"></datalist>
    </form></div>
    <div class="card pad" style="margin-top:16px">
      <div class="sec-head"><h3 data-i18n="idBank"></h3><div class="chips" id="ideaChips"></div>
        <div class="r"><input id="ideaSearch" class="lic-search" data-i18n-ph="idSearch"></div></div>
      <div id="ideaGrid"></div>
    </div></section>`);
  // content dialog: description intro, checklist, description button
  $('#form textarea[name="note"]').closest("label").insertAdjacentHTML("afterend",
    `<label><span data-i18n="fDesc"></span><textarea name="desc" rows="2" data-i18n-ph="fDescPh"></textarea></label>
     <div class="plat-edit"><div class="plat-edit-head"><span data-i18n="ckTitle"></span><span class="muted small" id="ckLic"></span></div><div class="ck-grid" id="ckGrid"></div></div>`);
  $("#cancelBtn").insertAdjacentHTML("beforebegin", `<button type="button" class="btn ghost" id="descBtn" data-i18n="descBtn"></button>`);
  // dialogs
  document.body.insertAdjacentHTML("beforeend", `
  <dialog id="dlgDesc"><div class="dform">
    <div class="dlg-head"><h2 data-i18n="descTitle"></h2><button type="button" class="icon-btn" data-close>✕</button></div>
    <div class="seg desc-tabs" id="descTabs"></div>
    <div id="descWarn"></div>
    <textarea id="descText" rows="14" class="desc-text"></textarea>
    <label><span data-i18n="descTags"></span><input id="descHash"></label>
    <div class="dlg-foot"><span class="muted small" id="descCount"></span><span class="grow"></span><button type="button" class="btn primary" id="descCopy" data-i18n="descCopy"></button></div>
  </div></dialog>
  <dialog id="dlgKeys" class="dlg-sm"><div class="dform">
    <div class="dlg-head"><h2 data-i18n="keysTitle"></h2><button type="button" class="icon-btn" data-close>✕</button></div>
    <div id="keysList" class="keys"></div></div></dialog>`);
})();

/* ---------- helpers ---------- */
const licensesFor = (id) => (DB.licenses || []).filter((l) => (l.itemIds || []).includes(id));
const checksDone = (it) => CHECK_KEYS.filter((k) => it.checks?.[k]).length;
const checksLeft = (it) => CHECK_KEYS.filter((k) => !it.checks?.[k]);
const dirOf = (p) => p.replace(/[\\/][^\\/]+$/, "");
const normP = (p) => (p || "").replace(/\//g, "\\").replace(/\\+$/, "").toLowerCase();
const normT = (s) => String(s || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
function ytFor(it) {
  const vids = (STATS && STATS.ytVideos) || [];
  const url = it.platforms?.youtube?.url || "";
  let v = url ? vids.find((x) => url.includes(x.id)) : null;
  if (!v && pState(it, "youtube") === "posted") {
    const t = normT(it.title).slice(0, 12);
    if (t.length >= 4) v = vids.find((x) => normT(x.title).includes(t));
  }
  return v && v.views != null ? v : null;
}
const tagList = (s) => String(s || "").split(/[,،]/).map((x) => x.trim()).filter(Boolean);

/* ================= 💡 IDEA BANK ================= */
function ideaKpis() {
  const ids = DB.ideas || [], wk = ymd(addDays(new Date(), -7));
  $("#kpis").innerHTML = [
    kpiCard({ ico: "💡", tint: "tint-f", label: T().kIdeas, value: num(ids.length), sub: "" }),
    kpiCard({ ico: "📚", tint: "tint-a", label: T().kSeries, value: num(new Set(ids.map((i) => i.series).filter(Boolean)).size), sub: "" }),
    kpiCard({ ico: "✨", tint: "tint-e", label: T().kIdeasWeek, value: num(ids.filter((i) => (i.created || "") >= wk).length), sub: "" }),
    kpiCard({ ico: "🚀", tint: "tint-b", label: T().kIdeasUsed, value: num(DB.ideasUsed || 0), sub: "" }),
    kpiCard({ go: "upcoming", ico: "⏭️", tint: "tint-c", label: T().kNext, value: num(DB.items.filter((i) => !isPast(i) && i.date <= ymd(addDays(new Date(), 7))).length), sub: T().kNextS }),
  ].join("");
}
function seriesNext(series, idx) {
  const done = DB.items.filter((i) => tagList(i.tags).includes(series)).length;
  return done + idx + 1;
}
function renderIdeas() {
  const ids = DB.ideas || [];
  const series = [...new Set(ids.map((i) => i.series).filter(Boolean))];
  $("#seriesList").innerHTML = series.map((s) => `<option value="${esc(s)}">`).join("");
  const chip = (k, l, n) => `<button data-iseries="${esc(k)}" class="${ideaSeriesF === k ? "on" : ""}">${l}<span class="cnt">${num(n)}</span></button>`;
  $("#ideaChips").innerHTML = chip("", T().idAll, ids.length) + series.map((s) => chip(s, "📚 " + esc(s), ids.filter((i) => i.series === s).length)).join("");
  const q = ideaQ.toLowerCase();
  const list = ids.filter((i) => (!ideaSeriesF || i.series === ideaSeriesF) && (!q || [i.title, i.hook, i.tags, i.series].join(" ").toLowerCase().includes(q)));
  if (!list.length) { $("#ideaGrid").innerHTML = `<div class="empty">${T().idNone}</div>`; return; }
  $("#ideaGrid").innerHTML = `<div class="idea-grid">${list.map((i) => {
    const sIdx = i.series ? ids.filter((x) => x.series === i.series).indexOf(i) : -1;
    return `<div class="idea" draggable="true" data-idea="${i.id}">
      <div class="idea-top"><span class="iem">${esc(i.emoji || "💡")}</span><div class="grow" style="min-width:0"><div class="idea-t">${esc(i.title)}</div>
        <div class="meta"><span>${T().types[i.type] || ""}</span>${i.series ? `<span class="pill">📚 ${esc(i.series)} · ${T().idPart(num(seriesNext(i.series, sIdx)))}</span>` : ""}</div></div>
        <button class="icon-btn sm" data-iedit="${i.id}">✏️</button><button class="icon-btn sm" data-idel="${i.id}">🗑️</button></div>
      ${i.hook ? `<div class="hook">🎣 ${esc(i.hook)}</div>` : ""}
      <div class="idea-foot">${tagList(i.tags).map((t) => `<span class="tagc">#${esc(t)}</span>`).join("")}
        ${i.ref ? `<a class="lnk" href="${esc(i.ref)}" target="_blank" rel="noopener">🔗 ${T().cpOpenLink}</a>` : ""}
        <span class="grow"></span><button class="btn ghost small" data-iplan="${i.id}">${T().idPlan}</button></div></div>`;
  }).join("")}</div>`;
}
function renderIdeaSide() {
  const ids = DB.ideas || [];
  $("#ideaSide").innerHTML = ids.length
    ? ids.slice(0, 6).map((i) => `<div class="idea-mini" draggable="true" data-idea="${i.id}" title="${T().idDrag}">${esc(i.emoji || "💡")} ${esc(i.title)}${i.series ? ` <small>· ${esc(i.series)}</small>` : ""}</div>`).join("") + (ids.length > 6 ? `<div class="more" data-goview="ideas">${T().more(num(ids.length - 6))}</div>` : "")
    : `<div class="empty">${T().idSideNone}</div>`;
}
function ideaToItem(idea, date) {
  return { id: uid(), title: idea.title, emoji: idea.emoji || "💡", type: idea.type || "short", stage: "idea", date, time: "", folder: "",
    note: [idea.hook && "🎣 " + idea.hook, idea.ref && "🔗 " + idea.ref].filter(Boolean).join("\n"),
    tags: [idea.series, idea.tags].filter(Boolean).join(", "), desc: "", checks: {},
    platforms: Object.fromEntries(PLATS.map((p) => [p.k, { s: "planned" }])) };
}
function useIdea(id) { DB.ideas = DB.ideas.filter((i) => i.id !== id); DB.ideasUsed = (DB.ideasUsed || 0) + 1; }

/* ================= 📝 DESCRIPTION + ✅ CHECKLIST ================= */
function fillExtras(it) {
  $('#form textarea[name="desc"]').value = it.desc || "";
  const lics = it.id ? licensesFor(it.id) : [];
  $("#ckLic").innerHTML = lics.length ? T().ckLicN(num(lics.length)) : `<span style="color:var(--coral)">⚠️ ${T().ckNoLic}</span>`;
  $("#ckGrid").innerHTML = CHECK_KEYS.map((k) => `<label class="ck"><input type="checkbox" data-ck="${k}" ${it.checks?.[k] ? "checked" : ""}>${T().checks[k]}</label>`).join("");
}
function collectExtras() {
  const checks = {};
  $$("#ckGrid [data-ck]").forEach((x) => { if (x.checked) checks[x.dataset.ck] = true; });
  return { desc: $('#form textarea[name="desc"]').value.trim(), checks };
}
let descPlat = "youtube", descItem = null;
function buildDesc(it, k) {
  const lics = it.id ? licensesFor(it.id) : [];
  const hashtags = [...new Set([...(DB.settings?.hashtags || "").split(/\s+/).filter(Boolean),
    ...tagList(it.tags).map((t) => "#" + t.replace(/\s+/g, "")),
    ...(it.type === "short" && k === "youtube" ? ["#Shorts"] : [])])];
  const credits = lics.map((l) => l.attribution || `${l.name} — ${l.source || ""} (${l.license || ""})`);
  const sources = lics.filter((l) => l.url).map((l) => `${l.name}: ${l.url}`);
  const follow = PLATS.filter((p) => p.k !== k && DB.channels[p.k]).map((p) => `${p.name}: ${DB.channels[p.k]}`);
  const L = [];
  if (k === "youtube") {
    L.push(`${it.emoji ? it.emoji + " " : ""}${it.title}`, "");
    if (it.desc) L.push(it.desc, "");
    if (credits.length) L.push(T().descCredits, ...credits.map((c) => "• " + c), "");
    if (sources.length) L.push(T().descSources, ...sources.map((c) => "• " + c), "");
    if (follow.length) L.push(T().descFollow, ...follow, "");
    L.push(hashtags.slice(0, 15).join(" "));
  } else if (k === "facebook") {
    L.push(`${it.emoji ? it.emoji + " " : ""}${it.title}`, "");
    if (it.desc) L.push(it.desc, "");
    if (credits.length) L.push(T().descCredits + ": " + credits.join(" · "), "");
    if (DB.channels.youtube) L.push("▶️ YouTube: " + DB.channels.youtube, "");
    L.push(hashtags.slice(0, 8).join(" "));
  } else {
    L.push(`${it.emoji ? it.emoji + " " : ""}${it.title}`);
    if (it.desc) L.push(it.desc.split("\n")[0]);
    if (credits.length) L.push("🎵 " + credits.join(" · "));
    L.push("", hashtags.slice(0, k === "tiktok" ? 6 : 12).join(" "));
  }
  return L.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
function openDesc() {
  const cur = collect();
  descItem = { ...(DB.items.find((i) => i.id === editing) || {}), ...cur, id: editing };
  $("#descHash").value = DB.settings?.hashtags || "";
  $("#descWarn").innerHTML = descItem.id && licensesFor(descItem.id).length ? "" : `<div class="warn-box">${T().descNoLic}</div>`;
  renderDesc();
  $("#dlgDesc").showModal();
}
function renderDesc() {
  $("#descTabs").innerHTML = PLATS.map((p) => `<button type="button" data-dplat="${p.k}" class="${descPlat === p.k ? "on" : ""}">${p.name}</button>`).join("");
  $("#descText").value = buildDesc(descItem, descPlat);
  $("#descCount").textContent = num($("#descText").value.length) + " / " + num({ youtube: 5000, instagram: 2200, facebook: 63206, tiktok: 2200 }[descPlat]);
}

/* ================= 📊 ANALYSIS BLOCKS ================= */
function featureStatsBlocks() {
  return `<div class="card pad span-6">${goalsBlock()}</div><div class="card pad span-6">${repostBlock()}</div><div class="card pad span-12">${perfBlock()}</div>`;
}
function perfBlock() {
  const rows = DB.items.map((i) => ({ i, v: ytFor(i) })).filter((x) => x.v);
  const vids = ((STATS && STATS.ytVideos) || []).filter((v) => v.views != null);
  const avgOf = (list) => (list.length ? Math.round(list.reduce((n, x) => n + x, 0) / list.length) : 0);
  const bars = (pairs, color) => {
    const mx = Math.max(1, ...pairs.map((p) => p[1]));
    return pairs.map(([l, v, n]) => `<div class="pbar"><span class="pl" title="${esc(l)}">${esc(l)}</span><div class="ytrack"><i style="width:${(v / mx) * 100}%;background:${color}"></i></div><b class="n">${fmtN(v)}</b>${n != null ? `<small class="muted">×${num(n)}</small>` : ""}</div>`).join("");
  };
  const byType = ["short", "long"].map((k) => [k === "short" ? T().ytShort : T().ytLong, avgOf(vids.filter((v) => v.kind === k).map((v) => v.views)), vids.filter((v) => v.kind === k).length]).filter((x) => x[2]);
  let tagHtml = `<div class="empty">${T().perfNone}</div>`, dayHtml = "";
  if (rows.length) {
    const tags = {};
    rows.forEach(({ i, v }) => (tagList(i.tags).length ? tagList(i.tags) : ["—"]).forEach((t) => (tags[t] ||= []).push(v.views)));
    tagHtml = bars(Object.entries(tags).map(([t, l]) => [t, avgOf(l), l.length]).sort((a, b) => b[1] - a[1]).slice(0, 8), "var(--teal)");
    const days = [...Array(7)].map(() => []);
    rows.forEach(({ i, v }) => days[wdIdx(ytPub(v.id) || parse(i.date))].push(v.views));
    dayHtml = bars(days.map((l, d) => [C().wdFull[d], avgOf(l), l.length]).filter((x) => x[2]), "var(--gold)");
  }
  return `<div class="sec-head"><h3>${T().aPerf}</h3><div class="r muted small">${rows.length ? T().perfHint(num(rows.length)) : ""}</div></div>
    <div class="perf-grid"><div><div class="sub-h">${T().perfTag}</div>${tagHtml}</div>
      <div><div class="sub-h">${T().perfDay}</div>${dayHtml || `<div class="empty">—</div>`}</div>
      <div><div class="sub-h">${T().perfType}</div>${byType.length ? bars(byType, "var(--violet)") : `<div class="empty">—</div>`}</div></div>`;
}
function snapSeries(platform, field) { return ((STATS && STATS.snapshots) || []).filter((s) => s.platform === platform && s[field] != null); }
function goalState(g) {
  const ym = today().slice(0, 7), now = new Date();
  const dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const month = (cur) => ({ cur, note: cur >= g.target ? "" : T().gPace(num(Math.round((cur / now.getDate()) * dim))) });
  if (g.metric === "posts_month") return month(DB.items.filter((i) => i.date.startsWith(ym)).reduce((n, i) => n + PLATS.filter((p) => pState(i, p.k) === "posted").length, 0));
  if (g.metric === "shorts_month") return month(DB.items.filter((i) => i.date.startsWith(ym) && i.type === "short" && PLATS.some((p) => pState(i, p.k) === "posted")).length);
  if (g.metric === "content_month") return month(DB.items.filter((i) => i.date.startsWith(ym)).length);
  const [plat, field] = g.metric === "yt_subs" ? ["youtube", "followers"] : g.metric === "yt_views" ? ["youtube", "views"] : [g.metric.slice(2), "followers"];
  const s = snapSeries(plat, field);
  if (!s.length) return { cur: 0, note: T().gNeedData };
  const last = s[s.length - 1], first = s.find((x) => x.date >= ymd(addDays(new Date(), -30))) || s[0];
  const days = (parse(last.date) - parse(first.date)) / 864e5, slope = days > 0 ? (last[field] - first[field]) / days : 0;
  let note = T().gNeedData;
  if (slope > 0 && last[field] < g.target) note = T().gEta(fmtDate(ymd(addDays(new Date(), Math.ceil((g.target - last[field]) / slope)))) );
  return { cur: last[field], note };
}
function goalsBlock() {
  const gs = DB.goals || [];
  const rows = gs.map((g) => {
    const { cur, note } = goalState(g), pct = Math.min(100, Math.round((cur / g.target) * 100));
    let dl = "";
    if (g.deadline && cur < g.target) { const d = Math.max(1, Math.ceil((parse(g.deadline) - new Date()) / 864e5)); dl = T().gPerDay(fmtN(Math.ceil((g.target - cur) / d)), fmtDate(g.deadline)); }
    return `<div class="goal"><div class="goal-h"><b>${T().gMetrics[g.metric]}</b><span class="n">${fmtN(cur)} / ${fmtN(g.target)}</span><button class="icon-btn sm" data-gdel="${g.id}">✕</button></div>
      <div class="gtrack"><i style="width:${pct}%"></i><span>${num(pct)}%</span></div>
      <div class="muted small">${cur >= g.target ? T().gDone : [note, dl].filter(Boolean).join(" · ")}</div></div>`;
  }).join("");
  return `<div class="sec-head"><h3>${T().aGoals}</h3></div>${rows || `<div class="empty">${T().gNone}</div>`}
    <form class="goal-form" id="goalForm"><select name="metric">${Object.entries(T().gMetrics).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
      <input name="target" type="number" min="1" required placeholder="${T().gTarget}"><input name="deadline" type="date" title="${T().gDeadline}">
      <button class="btn primary small">${T().gAdd}</button></form>`;
}
function repostList() {
  return DB.items.filter((i) => pState(i, "youtube") === "posted" || PLATS.some((p) => pState(i, p.k) === "posted"))
    .map((i) => ({ i, to: PLATS.filter((p) => ["skip", "missed"].includes(pState(i, p.k))), v: ytFor(i) }))
    .filter((x) => x.to.length && PLATS.some((p) => pState(x.i, p.k) === "posted"))
    .sort((a, b) => (b.v?.views || 0) - (a.v?.views || 0));
}
function repostBlock() {
  const list = repostList();
  return `<div class="sec-head"><h3>${T().aRepost}</h3></div>` + (list.length ? list.slice(0, 6).map(({ i, to, v }) =>
    `<div class="rp"><span class="em">${esc(i.emoji || "🎬")}</span><div class="grow" style="min-width:0"><div class="tt" data-id="${i.id}">${esc(i.title)}</div>
      <div class="meta">${v ? `<span>${T().rpViews(fmtN(v.views))}</span>` : ""}<span>${T().rpTo}</span>${to.map((p) => `<span class="pb ${p.cls}">${p.s}</span>`).join("")}</div></div>
      <button class="btn ghost small" data-repost="${i.id}">${T().rpPlan}</button></div>`).join("") : `<div class="empty">${T().rpNone}</div>`);
}

/* ================= 🔔 TODAY BANNER ================= */
function renderBanner() {
  const el = $("#todayBanner"); if (!el) return; if (view === "home") { el.innerHTML = ""; return; }
  if (localStorage.getItem("cj-banner") === today()) { el.innerHTML = ""; return; }
  const t = today();
  const due = DB.items.filter((i) => i.date === t).reduce((n, i) => n + PLATS.filter((p) => rawState(i, p.k) === "planned").length, 0);
  const missed = missedCount();
  const soon = DB.items.filter((i) => !isPast(i) && i.date <= ymd(addDays(new Date(), 2)) && i.stage !== "idea" && checksDone(i) < CHECK_KEYS.length).length;
  const parts = [due && `<button data-go="upcoming">${T().bnToday(num(due))}</button>`, missed && `<button data-go="missing">${T().bnMissed(num(missed))}</button>`, soon && `<button data-go="upcoming">${T().bnChecks(num(soon))}</button>`].filter(Boolean);
  el.innerHTML = parts.length ? `<div class="banner">${parts.join('<span class="dot">•</span>')}<span class="grow"></span><button class="icon-btn sm" id="bannerX" title="✕">✕</button></div>` : "";
}

/* ================= 🆕 LINK NEW RENDERS ================= */
function newRenders() {
  if (!VIDEOS) return [];
  const since = ymd(addDays(new Date(), -14));
  const folders = new Set(DB.items.map((i) => normP(i.folder)).filter(Boolean));
  const seen = new Set(DB.renderDismissed || []), byDir = {};
  visibleVideos().filter((v) => v.date >= since && !isDraft(v)).forEach((v) => {
    const d = dirOf(v.path);
    if (folders.has(normP(d)) || seen.has(normP(d))) return;
    if (!byDir[d] || v.date + v.time > byDir[d].date + byDir[d].time) byDir[d] = { ...v, dir: d };
  });
  return Object.values(byDir).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
}
function renderRenders() {
  const all = newRenders(), list = all.slice(0, 3);
  $("#renderCard").classList.toggle("hidden", !list.length);
  if (!list.length) return;
  const opts = sorted().filter((i) => !i.folder && i.date >= ymd(addDays(new Date(), -30))).reverse()
    .map((i) => `<option value="${i.id}">${esc(i.emoji || "🎬")} ${esc(i.title)} · ${fmtDate(i.date)}</option>`).join("");
  $("#renders").innerHTML = list.map((v) => `<div class="rn"><div class="rn-h"><button class="icon-btn sm" data-play="${esc(v.path)}">▶</button>
      <div class="grow" style="min-width:0"><div class="tt">${esc(prettyProj(v.project))}${v.sub ? ` <small class="muted">/ ${esc(v.sub)}</small>` : ""}</div><div class="muted small">${esc(v.name)} · ${fmtDate(v.date)}</div></div>
      <button class="icon-btn sm" data-rnx="${esc(v.dir)}" title="✕">✕</button></div>
    <div class="rn-l"><select data-rnsel="${esc(v.dir)}"><option value="">${T().rnPick}</option>${opts}</select><button class="btn primary small" data-rnlink="${esc(v.dir)}">${T().rnLink}</button></div></div>`).join("") + (all.length > 3 ? `<div class="more">${T().more(num(all.length - 3))}</div>` : "");
}

/* ================= 📤 EXPORT + REPORT ================= */
function download(name, text, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function exportCsv() {
  const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const head = ["Title", "Date", "Time", "Type", "Stage", "Tags", ...PLATS.map((p) => p.name), ...PLATS.map((p) => p.name + " link"), "YouTube views", "Checklist", "Folder", "Note"];
  const rows = sorted().map((i) => [i.title, i.date, i.time, T().types[i.type], T().stages[i.stage], i.tags, ...PLATS.map((p) => T().st[pState(i, p.k)]),
    ...PLATS.map((p) => i.platforms?.[p.k]?.url || ""), ytFor(i)?.views ?? "", `${checksDone(i)}/${CHECK_KEYS.length}`, i.folder, i.note]);
  download(`content-journey-${today()}.csv`, "﻿" + [head, ...rows].map((r) => r.map(q).join(",")).join("\r\n"), "text/csv;charset=utf-8");
}
function openReport() {
  const ym = ymd(cursor).slice(0, 7), mName = monthName(cursor);
  const items = sorted().filter((i) => i.date.startsWith(ym));
  const perPlat = PLATS.map((p) => items.filter((i) => pState(i, p.k) === "posted").length);
  const missed = items.reduce((n, i) => n + PLATS.filter((p) => pState(i, p.k) === "missed").length, 0);
  const vids = ((STATS && STATS.ytVideos) || []).filter((v) => v.views != null).sort((a, b) => b.views - a.views).slice(0, 5);
  const yt = snapSeries("youtube", "followers").pop();
  const claims = (DB.claims || []).filter((c) => c.date.startsWith(ym));
  const cellTxt = { posted: "✓", planned: "◷", missed: "✗", skip: "–" };
  const html = `<!doctype html><html lang="${LANG}"><head><meta charset="utf-8"><title>${esc(T().repTitle(mName))}</title>
  <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&family=DM+Serif+Display&display=swap" rel="stylesheet">
  <style>body{font-family:"Hind Siliguri",sans-serif;color:#1d2430;margin:32px;font-size:13px}h1{font-family:"DM Serif Display",serif;font-weight:400;font-size:28px;margin:0}
  h1 em{color:#E9604D;font-style:normal}h2{font-size:16px;margin:22px 0 8px;border-bottom:2px solid #0F8B8D;padding-bottom:4px}
  .k{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.k div{border:1px solid #ddd;border-radius:10px;padding:10px}.k b{display:block;font-size:22px;color:#0F8B8D}
  table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #eee;padding:5px 6px;text-align:left}th{background:#f4efe8}.c{text-align:center}
  .hint{color:#888;font-size:11px;margin-top:4px}@media print{.hint{display:none}body{margin:12mm}}</style></head><body>
  <h1>Content <em>Journey</em></h1><div style="color:#666">${esc(T().repTitle(mName))} · ${fmtDate(today())}</div><div class="hint">${T().repPrintHint}</div>
  <h2>📊 ${T().aInsights}</h2><div class="k">
    <div>${T().kTotal}<b>${num(items.length)}</b></div><div>${T().kPosted}<b>${num(perPlat.reduce((a, b) => a + b, 0))}</b></div>
    <div>${T().kPending}<b style="color:#E9604D">${num(missed)}</b></div><div>YouTube<b>${yt ? fmtN(yt.followers) : "—"}</b></div></div>
  <div class="k" style="margin-top:10px">${PLATS.map((p, n) => `<div>${p.name}<b>${num(perPlat[n])}</b></div>`).join("")}</div>
  <h2>🗓️ ${T().colContent}</h2><table><tr><th>${T().colDate}</th><th>${T().colContent}</th>${PLATS.map((p) => `<th class="c">${p.s}</th>`).join("")}</tr>
  ${items.map((i) => `<tr><td>${fmtDate(i.date)}</td><td>${esc(i.emoji || "")} ${esc(i.title)}</td>${PLATS.map((p) => `<td class="c">${cellTxt[pState(i, p.k)]}</td>`).join("")}</tr>`).join("") || `<tr><td colspan="6">—</td></tr>`}</table>
  ${vids.length ? `<h2>▶️ ${T().aYt}</h2><table>${vids.map((v) => `<tr><td>${esc(v.title)}</td><td class="c">${fmtN(v.views)}</td></tr>`).join("")}</table>` : ""}
  ${(DB.goals || []).length ? `<h2>${T().aGoals}</h2><table>${DB.goals.map((g) => { const s = goalState(g); return `<tr><td>${T().gMetrics[g.metric]}</td><td class="c">${fmtN(s.cur)} / ${fmtN(g.target)}</td></tr>`; }).join("")}</table>` : ""}
  ${claims.length ? `<h2>${T().cpClaims}</h2><table>${claims.map((c) => `<tr><td>${esc(c.title)}</td><td>${T().ckinds[c.kind]}</td><td>${T().cstat[c.status]}</td></tr>`).join("")}</table>` : ""}
  <script>document.fonts.ready.then(()=>setTimeout(()=>print(),300))<\/script></body></html>`;
  const w = window.open("", "_blank");
  if (!w) return toast("⚠️ Pop-up blocked");
  w.document.write(html); w.document.close();
}

/* ================= ⌨️ SHORTCUTS ================= */
const VIEW_KEYS = ["home", "calendar", "board", "list", "stats", "report", "ideas", "scripts", "rivals"];
function onKey(e) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); return openPalette(); }
  if (e.ctrlKey || e.metaKey || e.altKey || $("dialog[open]")) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
  const k = e.key;
  if (k === "n" || k === "N") { e.preventDefault(); openDlg(null); }
  else if (k === "i" || k === "I") { e.preventDefault(); setView("ideas"); setTimeout(() => $('#ideaForm [name="title"]').focus(), 50); }
  else if (/^[1-9]$/.test(k) && VIEW_KEYS[+k - 1]) setView(VIEW_KEYS[+k - 1]);
  else if (k === "/") { e.preventDefault(); setView("list"); setTimeout(() => $("#search").focus(), 50); }
  else if ((k === "ArrowLeft" || k === "ArrowRight") && view === "calendar") { cursor.setMonth(cursor.getMonth() + (k === "ArrowLeft" ? -1 : 1)); render(); }
  else if (k === "t" || k === "T") { cursor = new Date(); cursor.setDate(1); render(); }
  else if (k === "?") { $("#keysList").innerHTML = T().keys.map(([a, b]) => `<div><kbd>${a}</kbd><span>${b}</span></div>`).join(""); $("#dlgKeys").showModal(); }
}

/* ================= wiring ================= */
function featuresLoad() {
  let dirty = false;
  if (!DB.ideas) { DB.ideas = []; dirty = true; }
  DB.goals ||= []; DB.settings ||= {}; DB.renderDismissed ||= [];
  if (dirty) persist();
}
function renderFeatureGlobals() {
  renderBanner();
  $("#ideaBadge").textContent = (DB.ideas || []).length ? num(DB.ideas.length) : "";
  $("#ideaType").innerHTML = Object.entries(T().types).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  if (view === "calendar") { renderIdeaSide(); renderRenders(); }
  if (view === "ideas") renderIdeas();
}
// Returns true when the click was handled here.
function featuresClick(e) {
  const a = (attr) => e.target.closest(`[data-${attr}]`)?.dataset[attr];
  if (!e.target.closest(".exp-wrap")) $("#expMenu").classList.add("hidden");
  if (e.target.closest("#expBtn")) { $("#expMenu").classList.toggle("hidden"); return true; }
  if (a("exp")) {
    $("#expMenu").classList.add("hidden");
    if (a("exp") === "csv") exportCsv();
    if (a("exp") === "json") download(`content-journey-backup-${today()}.json`, JSON.stringify(DB, null, 2), "application/json");
    if (a("exp") === "report") openReport();
    return true;
  }
  if (e.target.closest("#bannerX")) { localStorage.setItem("cj-banner", today()); renderBanner(); return true; }
  if (a("goview")) { setView(a("goview")); return true; }
  if (a("iseries") !== undefined) { ideaSeriesF = a("iseries"); renderIdeas(); return true; }
  if (a("iedit")) {
    const i = DB.ideas.find((x) => x.id === a("iedit")), f = $("#ideaForm").elements; editingIdea = i.id;
    for (const k of ["emoji", "title", "hook", "series", "type", "tags", "ref"]) f[k].value = i[k] || "";
    $("#ideaSubmit").textContent = T().idUpdate; f.title.focus(); window.scrollTo({ top: 0, behavior: "smooth" }); return true;
  }
  if (a("idel")) { if (confirm(T().idConfirmDel)) { DB.ideas = DB.ideas.filter((x) => x.id !== a("idel")); persist(); render(); toast(T().tDeleted); } return true; }
  if (a("iplan")) {
    const i = DB.ideas.find((x) => x.id === a("iplan")), it = ideaToItem(i, today());
    pendingIdea = i.id; openDlg(null, it); return true;
  }
  if (a("gdel")) { DB.goals = DB.goals.filter((g) => g.id !== a("gdel")); persist(); renderStats(); return true; }
  if (a("repost")) {
    const it = DB.items.find((i) => i.id === a("repost"));
    PLATS.forEach((p) => { if (rawState(it, p.k) === "skip") it.platforms[p.k] = { ...(it.platforms[p.k] || {}), s: "planned" }; });
    persist(); render(); toast(T().tRpPlanned); return true;
  }
  if (a("rnx")) { DB.renderDismissed.push(normP(a("rnx"))); persist(); renderRenders(); return true; }
  if (a("rnlink")) {
    const dir = a("rnlink"), sel = $$("[data-rnsel]").find((s) => s.dataset.rnsel === dir), it = DB.items.find((i) => i.id === sel?.value);
    if (!it) { sel?.focus(); return true; }
    it.folder = dir; persist(); render(); toast(T().tRnLinked); return true;
  }
  return false;
}
function bindFeatures() {
  document.addEventListener("keydown", onKey);
  $("#ideaSearch").addEventListener("input", (e) => { ideaQ = e.target.value.trim(); renderIdeas(); });
  $("#ideaForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target.elements, o = {};
    for (const k of ["emoji", "title", "hook", "series", "type", "tags", "ref"]) o[k] = f[k].value.trim();
    if (editingIdea) Object.assign(DB.ideas.find((i) => i.id === editingIdea), o);
    else DB.ideas.unshift({ id: uid(), created: today(), ...o });
    const wasEdit = !!editingIdea;
    editingIdea = null; e.target.reset(); $("#ideaSubmit").textContent = T().idAdd;
    persist(); render(); toast(wasEdit ? T().tSaved : T().tIdeaAdded); f.title.focus();
  });
  // ideas drag onto calendar days
  document.addEventListener("dragstart", (e) => { const c = e.target.closest?.("[data-idea]"); if (c) e.dataTransfer.setData("text/plain", "idea:" + c.dataset.idea); });
  $("#grid").addEventListener("drop", (e) => {
    const v = e.dataTransfer.getData("text/plain"), d = e.target.closest(".day");
    if (!v.startsWith("idea:") || !d) return;
    const idea = (DB.ideas || []).find((i) => i.id === v.slice(5)); if (!idea) return;
    DB.items.push(ideaToItem(idea, d.dataset.date)); useIdea(idea.id); persist(); render(); toast(T().tIdeaPlanned(fmtDate(d.dataset.date)));
  });
  // content dialog extras
  $("#descBtn").onclick = openDesc;
  $("#form").addEventListener("submit", () => { if (pendingIdea) { useIdea(pendingIdea); pendingIdea = null; persist(); render(); } });
  $("#dlg").addEventListener("close", () => setTimeout(() => (pendingIdea = null), 0));
  $("#descTabs").addEventListener("click", (e) => { const b = e.target.closest("[data-dplat]"); if (b) { descPlat = b.dataset.dplat; renderDesc(); } });
  $("#descHash").addEventListener("change", (e) => { DB.settings.hashtags = e.target.value.trim(); persist(); renderDesc(); });
  $("#descText").addEventListener("input", () => ($("#descCount").textContent = num($("#descText").value.length)));
  $("#descCopy").onclick = () => navigator.clipboard?.writeText($("#descText").value).then(() => toast(T().descCopied));
  $$("#dlgDesc [data-close], #dlgKeys [data-close]").forEach((b) => (b.onclick = () => b.closest("dialog").close()));
  // goals form lives inside the analysis page, which re-renders
  document.addEventListener("submit", (e) => {
    if (e.target.id !== "goalForm") return;
    e.preventDefault();
    const f = e.target.elements;
    DB.goals.push({ id: uid(), metric: f.metric.value, target: +f.target.value, deadline: f.deadline.value });
    persist(); renderStats(); toast(T().tSaved);
  });
}
