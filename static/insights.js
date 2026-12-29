// Version 2, part 2: per-video graphs, monetization, Studio import, A/B notes, competitors, weekly report.
// Loaded after home.js and before app.js.

const STATS_TABS = [["overview", "📊", "সারসংক্ষেপ", "Overview"], ["videos", "📈", "ভিডিওর গ্রাফ", "Video graphs"], ["money", "💰", "মনিটাইজেশন", "Monetization"],
  ["studio", "📥", "Studio ডেটা", "Studio data"], ["ab", "🧪", "A/B নোট", "A/B notes"]];
let statsTab = "overview", STUDIO = null, RIVALS = null, rivalBusy = false;
let vgKind = "", vgSort = "pub", vgPick = null, reportOff = 0;
const SLOTS = ["var(--c1)", "var(--c2)", "var(--c3)", "var(--c4)"];
const dash = (n) => (n == null ? "—" : fmtN(n));
const pctTxt = (n) => (n == null ? "—" : num(Number(n).toFixed(1)) + "%");
const dec1 = (n) => num(Number(n).toLocaleString("en-US", { maximumFractionDigits: 1 }));
const median = (l) => { if (!l.length) return 0; const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

function statsTabs() {
  return `<div class="tabs">${STATS_TABS.map(([k, ico, bn, en]) => `<button data-stab="${k}" class="${statsTab === k ? "on" : ""}">${ico} ${L(bn, en)}</button>`).join("")}</div>`;
}
function insightTab() {
  if (statsTab === "videos") return videosTab();
  if (statsTab === "money") return moneyTab();
  if (statsTab === "studio") return studioTab();
  return abTab();
}
async function loadInsights() {
  const get = async (u, d) => { try { const r = await fetch(u); return r.ok ? await r.json() : d; } catch { return d; } };
  [STUDIO, RIVALS] = await Promise.all([get("/api/studio", { imports: [] }), get("/api/competitors", {})]);
  if (STATS_VIEWS.includes(view)) render();
}

/* ================= per-video graphs ================= */
function videosTab() {
  const vids = ytList().filter((v) => ytPub(v.id));
  if (!vids.length) return `<div class="card pad empty">${T().ytNoData}</div>`;
  const row = (v) => ({ v, pub: ytPub(v.id), d1: viewsAfter(v.id, 1), d7: viewsAfter(v.id, 7), d30: viewsAfter(v.id, 30), day: gained(v.id, Date.now() - DAY, Date.now()), week: gained(v.id, Date.now() - 7 * DAY, Date.now()) });
  const key = { pub: (r) => +r.pub, views: (r) => r.v.views ?? -1, d1: (r) => r.d1 ?? -1, d7: (r) => r.d7 ?? -1, d30: (r) => r.d30 ?? -1, day: (r) => r.day ?? -1, week: (r) => r.week ?? -1 }[vgSort];
  const rows = vids.filter((v) => !vgKind || v.kind === vgKind).map(row).sort((a, b) => key(b) - key(a));
  if (!vgPick) vgPick = [...vids].sort((a, b) => ytPub(b.id) - ytPub(a.id)).filter((v) => ptsOf(v.id).length > 2).slice(0, 3).map((v) => v.id);
  const series = [...Array(4)].map((_, i) => { const v = vids.find((x) => x.id === vgPick[i]); if (!v) return null; const t0 = ytPub(v.id).getTime(); return { name: esc(v.title), color: SLOTS[i], pts: ptsOf(v.id).map(([t, n]) => [(t - t0) / DAY, n]) }; }).filter((s) => s && s.pts.length > 1);
  const maxD = Math.max(1, ...series.flatMap((s) => s.pts.map((p) => p[0])));
  const th = (k, l, tip = "") => `<th class="num" title="${tip}"><button data-vgsort="${k}" class="${vgSort === k ? "on" : ""}">${l}${vgSort === k ? " ↓" : ""}</button></th>`;
  const ch = snapSeries("youtube", "views"), gains = [];
  for (let i = 1; i < ch.length; i++) { const d = Math.max(1, Math.round((parse(ch[i].date) - parse(ch[i - 1].date)) / DAY)); gains.push([ch[i].date, Math.max(0, (ch[i].views - ch[i - 1].views) / d), d]); }
  const gl = gains.slice(-30), gm = Math.max(1, ...gl.map((g) => g[1]));
  const late = (r, days) => Date.now() < +r.pub + days * DAY;
  const cell = (r, val, days) => `<td class="num n">${val != null ? fmtN(val) : `<span class="muted" title="${late(r, days) ? L("এখনো এতদিন হয়নি", "Not that old yet") : L("ওই সময়ের ডেটা জমা নেই", "No stored data from that time")}">${late(r, days) ? "⏳" : "—"}</span>`}</td>`;
  return `<div class="a-grid">
    <div class="card pad span-8"><div class="sec-head"><h3>📈 ${L("প্রকাশের পর থেকে ভিউ", "Views since publishing")}</h3><span class="r muted small">${L("নিচের তালিকা থেকে ৪টা পর্যন্ত বাছুন", "Pick up to 4 from the table")}</span></div>
      ${series.length ? `<div class="lgd">${series.map((s) => `<span><i style="background:${s.color}"></i>${s.name}</span>`).join("")}</div>${Charts.line({ series, height: 270, fx: (x, tip) => (maxD < 3 ? L(`${num(Math.round(x * 24))} ঘণ্টা`, `${Math.round(x * 24)} h`) : L(`${num(tip ? x.toFixed(1) : Math.round(x))} দিন`, `day ${tip ? x.toFixed(1) : Math.round(x)}`)), fy: (y, tip) => (tip ? fmtN(y) : fmtCompact(y)) })}` : `<div class="empty">${L("নিচ থেকে ভিডিও বাছুন", "Pick videos below")}</div>`}</div>
    <div class="card pad span-4"><h3>📅 ${L("চ্যানেলে দিনে কত ভিউ", "Channel views per day")}</h3>${gl.length ? `<div class="vbars">${gl.map(([d, g, n]) => `<i style="height:${Math.max(2, (g / gm) * 100)}%" title="${fmtDate(d)}: +${fmtN(Math.round(g))}${n > 1 ? L(` (${num(n)} দিনের গড়)`, ` (average of ${n} days)`) : ""}"></i>`).join("")}</div><div class="vb-x"><span>${fmtDate(gl[0][0])}</span><span>${L("সর্বোচ্চ", "Peak")} ${fmtN(Math.round(gm))}</span><span>${fmtDate(gl[gl.length - 1][0])}</span></div>` : `<div class="empty">${L("আরও কয়েক দিনের ডেটা দরকার", "Needs a few more days of data")}</div>`}</div>
    <div class="card pad span-12"><div class="sec-head"><h3>🎬 ${L("ভিডিও তুলনা", "Compare videos")}</h3><div class="chips r">${[["", L("সব", "All")], ["short", T().ytShort], ["long", T().ytLong]].map(([k, l]) => `<button data-vgkind="${k}" class="${vgKind === k ? "on" : ""}">${l}</button>`).join("")}</div></div>
      <div class="matrix-wrap"><table class="matrix vt"><thead><tr><th style="width:34px"></th><th>${L("ভিডিও", "Video")}</th>${th("pub", L("প্রকাশ", "Published"))}${th("views", L("মোট", "Total"))}${th("d1", L("২৪ ঘণ্টা", "24 h"), L("প্রথম ২৪ ঘণ্টায়", "First 24 hours"))}${th("d7", L("৭ দিন", "7 days"))}${th("d30", L("৩০ দিন", "30 days"))}${th("day", L("গত ২৪ ঘণ্টা", "Last 24 h"))}${th("week", L("গত ৭ দিন", "Last 7 d"))}</tr></thead><tbody>
      ${rows.map((r) => { const slot = vgPick.indexOf(r.v.id); return `<tr class="trow"><td><button class="pick" data-vgpick="${esc(r.v.id)}" aria-pressed="${slot >= 0}" style="${slot >= 0 ? `background:${SLOTS[slot]};border-color:transparent` : ""}">${slot >= 0 ? "✓" : ""}</button></td><td><a class="vt-t" href="${ytUrl(r.v)}" target="_blank" rel="noopener">${vidThumb(r.v, "sm")}<span><span class="kind ${r.v.kind}">${r.v.kind === "short" ? T().ytShort : T().ytLong}</span> ${esc(r.v.title)}</span></a></td>
        <td class="num">${fmtDate(ymd(r.pub))}</td><td class="num n"><b>${dash(r.v.views)}</b></td>${cell(r, r.d1, 1)}${cell(r, r.d7, 7)}${cell(r, r.d30, 30)}<td class="num n">${r.day == null ? "—" : "+" + fmtN(r.day)}</td><td class="num n">${r.week == null ? "—" : "+" + fmtN(r.week)}</td></tr>`; }).join("")}</tbody></table></div>
      <p class="muted small">${L("২৪ ঘণ্টা, ৭ আর ৩০ দিনের ঘর পোর্টালে জমা ভিউ থেকে হিসাব করা, তাই কাছাকাছি সংখ্যা। — মানে ওই সময়ের ডেটা নেই (জমা শুরু ১০ ডিসেম্বর ২০২৬)। ⏳ মানে ভিডিওর বয়স এখনো ততদিন হয়নি।", "The 24 h, 7 and 30 day columns are estimated from views stored by the portal. — means nothing was stored then (recording began 10 December 2026). ⏳ means the video is not that old yet.")}</p></div></div>`;
}

/* ================= monetization ================= */
const YPP = { full: { subs: 1000, hours: 4000, shorts: 10e6 }, early: { subs: 500, hours: 3000, shorts: 3e6, ups: 3 } };
const isShortRow = (r) => { const v = ytList().find((x) => x.id === r.id); return v ? v.kind === "short" : (r.len || 999) <= 180; };
const spanDays = (i) => (i.from && i.to ? Math.round((parse(i.to) - parse(i.from)) / DAY) + 1 : null);
const rangeOf = (i) => { const y = (d) => `${fmtDate(d)} ${num(d.slice(0, 4))}`; return i.from ? `${y(i.from)} – ${y(i.to)}` : esc(i.name || i.at); };
function moneyFacts() {
  const m = setting("money", {}), imps = STUDIO?.imports || [], now = Date.now();
  const subsS = snapSeries("youtube", "followers"), subs = subsS.length ? subsS[subsS.length - 1].followers : null;
  // Hours: long videos only, because watch time from the Shorts feed does not count.
  const h = imps.filter((i) => i.from && spanDays(i) <= 366 && (now - parse(i.to)) / DAY < 60 && i.rows.some((r) => r.hours != null)).map((i) => ({ v: i.rows.filter((r) => !isShortRow(r)).reduce((n, r) => n + (r.hours || 0), 0), i })).sort((a, b) => b.v - a.v)[0];
  const s = imps.filter((i) => i.from && spanDays(i) <= 92 && (now - parse(i.to)) / DAY < 14).map((i) => ({ v: i.rows.filter(isShortRow).reduce((n, r) => n + (r.engaged ?? r.views ?? 0), 0), i })).sort((a, b) => b.v - a.v)[0];
  const young = ytList().filter((v) => { const p = ytPub(v.id); return p && now - p < 90 * DAY; });
  const pub90 = young.filter((v) => v.kind === "short").reduce((n, v) => n + (v.views || 0), 0);
  const rng = rangeOf;
  const hours = m.hours != null && m.hours !== "" ? { v: +m.hours, src: L("নিজে লেখা", "typed by you") } : h ? { v: h.v, days: spanDays(h.i), src: `Studio, ${rng(h.i)}` } : null;
  const shorts = m.shorts != null && m.shorts !== "" ? { v: +m.shorts, src: L("নিজে লেখা", "typed by you") } : s ? { v: s.v, days: spanDays(s.i), src: `Studio, ${rng(s.i)}` } : young.length ? { v: pub90, src: L("গত ৯০ দিনে প্রকাশিত শর্টসের পাবলিক ভিউ", "public views of Shorts from the last 90 days") } : null;
  const wkFrom = now - 7 * DAY, sh7 = ytList().filter((v) => v.kind === "short").map((v) => gained(v.id, wkFrom, now)).filter((x) => x != null);
  return { subs, subsS, hours, shorts, ups: young.length, shortsWeek: sh7.length ? sh7.reduce((a, b) => a + b, 0) : null };
}
const meter = (v, goal) => `<div class="gtrack"><i style="width:${v == null ? 0 : Math.max(v > 0 ? 1 : 0, Math.min(100, (v / goal) * 100))}%"></i></div>`;
function moneyMini() {
  const f = moneyFacts(), line = (l, v, g) => `<div class="mm"><span>${l}</span><b class="n">${v == null ? "—" : fmtCompact(Math.round(v))}/${fmtCompact(g)}</b>${meter(v, g)}</div>`;
  return line(L("সাবস্ক্রাইবার", "Subscribers"), f.subs, YPP.full.subs) + line(L("ওয়াচ আওয়ার", "Watch hours"), f.hours?.v, YPP.full.hours) + line(L("শর্টস ভিউ", "Shorts views"), f.shorts?.v, YPP.full.shorts);
}
function moneyTab() {
  const f = moneyFacts(), m = setting("money", {});
  const subPace = (() => { const s = f.subsS; if (s.length < 2) return null; const b = s.find((x) => x.date >= ymd(addDays(new Date(), -30))) || s[0], l = s[s.length - 1], d = (parse(l.date) - parse(b.date)) / DAY; return d >= 5 ? (l.followers - b.followers) / d : null; })();
  const eta = (v, goal, perDay) => { if (v >= goal) return "✅ " + L("পূরণ হয়েছে", "Reached"); if (!(perDay > 0)) return ""; const d = Math.ceil((goal - v) / perDay); return d > 1500 ? L("এই গতিতে অনেক দেরি", "Very far off at this pace") : L(`এই গতিতে ~${fmtDate(ymd(addDays(new Date(), d)))} ${num(addDays(new Date(), d).getFullYear())}`, `~${fmtDate(ymd(addDays(new Date(), d)))} ${addDays(new Date(), d).getFullYear()} at this pace`); };
  // Hours and Shorts views are rolling windows, so the honest question is what the current pace adds up to in one window.
  const roll = (perDay, win, goal, unit) => { if (perDay == null) return ""; const t = perDay * win; return t >= goal ? L(`এই গতি ধরে রাখলে ${num(win)} দিনে ~${fmtCompact(Math.round(t))} ${unit}, লক্ষ্য পূরণ হবে`, `Keeping this pace gives ~${fmtCompact(Math.round(t))} ${unit} in ${win} days, enough`) : L(`এই গতিতে ${num(win)} দিনে ~${fmtCompact(Math.round(t))} ${unit} হবে। লাগবে ${num((goal / Math.max(t, 1)).toFixed(1))} গুণ`, `This pace gives ~${fmtCompact(Math.round(t))} ${unit} in ${win} days. You need ${(goal / Math.max(t, 1)).toFixed(1)}× that`); };
  const line = (label, v, goal, note, src) => `<div class="ml"><div class="ml-h"><b>${label}</b><span class="n">${v == null ? "—" : fmtN(Math.round(v))} / ${fmtN(goal)}</span></div>${meter(v, goal)}<div class="muted small">${v == null ? L("ডেটা নেই। Studio ফাইল দিন বা নিচে লিখুন", "No data. Import a Studio file or type it below") : v >= goal ? "✅ " + L("পূরণ হয়েছে", "Reached") : note}${src && v != null ? ` · ${L("উৎস", "source")}: ${src}` : ""}</div></div>`;
  const hDay = f.hours?.days ? f.hours.v / f.hours.days : null, sDay = f.shortsWeek != null ? f.shortsWeek / 7 : null;
  const tier = (name, y, extra) => {
    const A = f.subs >= y.subs, B = (f.hours?.v || 0) >= y.hours || (f.shorts?.v || 0) >= y.shorts, U = !y.ups || f.ups >= y.ups;
    return `<div class="card pad span-6"><div class="sec-head"><h3>${name}</h3><span class="r pill ${A && B && U ? "stage-ready" : "stage-editing"}">${A && B && U ? L("শর্ত পূরণ (আনুমানিক)", "Met (estimate)") : L("চলছে", "In progress")}</span></div>
      ${line(L("সাবস্ক্রাইবার", "Subscribers"), f.subs, y.subs, eta(f.subs, y.subs, subPace), "")}
      ${y.ups ? line(L("গত ৯০ দিনে পাবলিক আপলোড", "Public uploads in 90 days"), f.ups, y.ups, "", "") : ""}
      <div class="ml-or">${L("সাথে নিচের যেকোনো একটা", "plus either one of these")}</div>
      ${line(L("লম্বা ভিডিওর ওয়াচ আওয়ার (৩৬৫ দিন)", "Long-video watch hours (365 days)"), f.hours?.v, y.hours, roll(hDay, 365, y.hours, L("ঘণ্টা", "hours")), f.hours?.src)}
      ${line(L("শর্টস ভিউ (৯০ দিন)", "Shorts views (90 days)"), f.shorts?.v, y.shorts, roll(sDay, 90, y.shorts, L("ভিউ", "views")), f.shorts?.src)}
      <p class="muted small">${extra}</p></div>`;
  };
  return `<div class="a-grid">${tier(L("💰 পুরো মনিটাইজেশন (অ্যাডের আয়)", "💰 Full monetization (ad revenue)"), YPP.full, L("অ্যাড আর YouTube Premium থেকে আয়ের জন্য এই ধাপ লাগে।", "This tier is needed for ad and YouTube Premium revenue."))}
    ${tier(L("🌱 শুরুর ধাপ (মেম্বারশিপ, Super Thanks)", "🌱 Early tier (memberships, Super Thanks)"), YPP.early, L("এই ধাপ সব দেশে নেই। আপনার দেশে আছে কি না YouTube Studio-র Earn পেজে দেখুন।", "Not offered in every country. Check the Earn page in YouTube Studio for yours."))}
    <div class="card pad span-6 ro-hide"><h3>✏️ ${L("Studio দেখে নিজে লিখুন", "Type it from Studio")}</h3><form id="moneyForm" class="srow"><label>${L("ওয়াচ আওয়ার (৩৬৫ দিন)", "Watch hours (365 days)")}<input name="hours" type="number" min="0" step="0.1" value="${esc(m.hours ?? "")}"></label><label>${L("শর্টস ভিউ (৯০ দিন)", "Shorts views (90 days)")}<input name="shorts" type="number" min="0" value="${esc(m.shorts ?? "")}"></label><button class="btn primary small">${T().save}</button></form>
      <p class="muted small">${L("Studio-র Earn পেজের সংখ্যাটাই সবচেয়ে ঠিক। ঘর ফাঁকা রাখলে ফাইল বা পাবলিক ভিউ থেকে হিসাব হবে।", "The number on Studio's Earn page is the exact one. Leave a box empty to use the imported file or public views.")}</p></div>
    <div class="card pad span-6"><h3>ℹ️ ${L("মনে রাখুন", "Keep in mind")}</h3><ul class="ul"><li>${L("শর্টস ফিডের ওয়াচ টাইম ৪,০০০ ঘণ্টায় গোনা হয় না, তাই এখানে শুধু লম্বা ভিডিও ধরা হয়েছে।", "Watch time from the Shorts feed does not count toward the 4,000 hours, so only long videos are used here.")}</li><li>${L("এগুলো আনুমানিক। YouTube শুধু বৈধ পাবলিক ভিউ গোনে, তাই ওদের সংখ্যা একটু কম হতে পারে।", "These are estimates. YouTube counts only valid public views, so its number can be lower.")}</li></ul></div></div>`;
}

/* ================= YouTube Studio file ================= */
let studioSel = null;
function studioTab() {
  const imps = STUDIO?.imports || [], cur = imps.find((i) => i.id === studioSel) || imps[imps.length - 1];
  const drop = `<label class="dropz ro-hide" id="stDrop"><input type="file" id="stFile" accept=".zip,.csv" hidden><b>📥 ${L("Studio-র ফাইল এখানে ছাড়ুন বা ক্লিক করুন", "Drop the Studio file here or click")}</b><span class="muted small">.zip / .csv</span></label>`;
  const how = `<details class="how" ${imps.length ? "" : "open"}><summary>${L("ফাইলটা কীভাবে নামাবেন", "How to download the file")}</summary><ol><li>${L("YouTube Studio খুলে Analytics, তারপর Advanced mode-এ যান।", "In YouTube Studio open Analytics, then Advanced mode.")}</li><li>${L("উপরে ডানে সময় বাছুন: মনিটাইজেশনের জন্য Last 365 days, শর্টসের জন্য Last 90 days।", "Pick the period at the top right: Last 365 days for monetization, Last 90 days for Shorts.")}</li><li>${L("ডাউনলোড আইকনে চেপে Comma-separated values (.csv) বাছুন।", "Press the download icon and choose Comma-separated values (.csv).")}</li><li>${L("যে .zip নামবে সেটা না খুলেই এখানে দিন। Studio-র ভাষা English থাকতে হবে।", "Give the .zip here without unpacking it. Studio must be set to English.")}</li></ol></details>`;
  if (!cur) return `<div class="card pad">${drop}${how}</div>`;
  const rows = [...cur.rows].sort((a, b) => (b.views || 0) - (a.views || 0)), t = cur.total || {}, sum = (k) => rows.reduce((n, r) => n + (r[k] || 0), 0);
  const tile = (l, v) => `<div class="card stile"><span class="muted small">${l}</span><b class="cu n">${v}</b></div>`;
  const big = rows.filter((r) => r.imp >= 300 && r.ctr != null), mc = median(big.map((r) => r.ctr)), tips = [];
  const longs = big.filter((r) => !isShortRow(r) && r.avp != null), mp = median(longs.map((r) => r.avp));
  longs.filter((r) => r.ctr < mc * 0.8 && r.avp > mp).slice(0, 2).forEach((r) => tips.push(L(`🖼️ <b>${esc(r.title)}</b>: যারা দেখে তারা থাকে, কিন্তু ক্লিক কম (${pctTxt(r.ctr)})। থাম্বনেইল বা টাইটেল বদলে দেখুন।`, `🖼️ <b>${esc(r.title)}</b>: viewers stay but few click (${pctTxt(r.ctr)}). Try a new thumbnail or title.`)));
  longs.filter((r) => r.ctr > mc * 1.2 && r.avp < mp).slice(0, 2).forEach((r) => tips.push(L(`✂️ <b>${esc(r.title)}</b>: ক্লিক ভালো (${pctTxt(r.ctr)}), কিন্তু দেখে কম (${pctTxt(r.avp)})। শুরুটা আরও টানটান করুন।`, `✂️ <b>${esc(r.title)}</b>: good clicks (${pctTxt(r.ctr)}) but short viewing (${pctTxt(r.avp)}). Tighten the opening.`)));
  if (big.length) { const b = [...big].sort((a, c) => c.ctr - a.ctr)[0]; tips.unshift(L(`🏆 সবচেয়ে বেশি ক্লিক: <b>${esc(b.title)}</b>, CTR ${pctTxt(b.ctr)}`, `🏆 Most clicked: <b>${esc(b.title)}</b>, CTR ${pctTxt(b.ctr)}`)); }
  const mxC = Math.max(1, ...rows.map((r) => r.ctr || 0)), mxP = Math.max(1, ...rows.map((r) => r.avp || 0));
  const bar = (v, mx, c) => (v == null ? "—" : `<div class="tb-bar"><div class="ytrack"><i style="width:${(v / mx) * 100}%;background:${c}"></i></div><b class="n">${pctTxt(v)}</b></div>`);
  return `<div class="a-grid"><div class="card pad span-12"><div class="sec-head"><h3>📥 ${rangeOf(cur)}</h3>
      ${imps.length > 1 ? `<select id="stSel" style="width:auto">${imps.map((i) => `<option value="${i.id}" ${i === cur ? "selected" : ""}>${rangeOf(i)}</option>`).join("")}</select>` : ""}<button class="btn danger small r" data-stdel="${cur.id}">${T().del}</button></div>
      <div class="stiles">${tile(L("ভিউ", "Views"), fmtN(t.views ?? sum("views")))}${tile(L("ওয়াচ আওয়ার", "Watch hours"), dec1(t.hours ?? sum("hours")))}${tile(L("ইম্প্রেশন", "Impressions"), t.imp != null || sum("imp") ? fmtN(t.imp ?? sum("imp")) : "—")}${tile("CTR", pctTxt(t.ctr))}${tile(L("সাবস্ক্রাইবার", "Subscribers"), t.subs != null ? (t.subs > 0 ? "+" : "") + fmtN(t.subs) : "—")}</div>
      ${tips.length ? `<div class="insights" style="margin-top:14px">${tips.map((x) => `<div class="insight">${x}</div>`).join("")}</div>` : ""}</div>
    <div class="card pad span-12"><div class="matrix-wrap"><table class="matrix vt"><thead><tr><th>${L("ভিডিও", "Video")}</th><th class="num">${L("ভিউ", "Views")}</th><th class="num">${L("ঘণ্টা", "Hours")}</th><th class="num">${L("গড় দেখা", "Avg. view")}</th><th style="width:170px">CTR</th><th style="width:170px">${L("ভিডিওর কত % দেখে", "% of video watched")}</th><th class="num">${L("সাব", "Subs")}</th></tr></thead><tbody>
      ${rows.map((r) => `<tr class="trow"><td><span class="vt-t">${vidThumb({ id: r.id }, "sm")}<span>${esc(r.title || r.id)}</span></span></td><td class="num n">${dash(r.views)}</td><td class="num n">${r.hours == null ? "—" : dec1(r.hours)}</td><td class="num n">${r.avd == null ? "—" : mmss(r.avd / 60)}</td><td>${bar(r.ctr, mxC, "var(--c1)")}</td><td>${bar(r.avp, mxP, "var(--c3)")}</td><td class="num n">${dash(r.subs)}</td></tr>`).join("")}</tbody></table></div></div>
    <div class="card pad span-12">${drop}${how}</div></div>`;
}
async function importStudio(file) {
  if (!file || READONLY) return;
  try {
    const r = await fetch("/api/studio/import?name=" + encodeURIComponent(file.name), { method: "POST", headers: { "Content-Type": "application/octet-stream" }, body: file }), d = await r.json();
    if (!r.ok) return alert({ columns: L("এই ফাইলের কলামগুলো চিনতে পারিনি। Studio-র ভাষা English করে আবার নামান।\nপাওয়া কলাম: ", "I could not recognise the columns. Set Studio to English and export again.\nColumns found: ") + (d.columns || []).join(", "), size: L("ফাইল খালি বা ১০ MB-র বেশি।", "The file is empty or over 10 MB."), empty: L("ফাইলে কোনো ভিডিওর সারি নেই।", "There are no video rows in the file."), nocsv: L("zip-এর ভেতরে CSV নেই।", "There is no CSV in the zip.") }[d.error] || L("ফাইলটা পড়া যায়নি। Studio থেকে আবার নামান।", "The file could not be read. Export it from Studio again."));
    STUDIO = d; studioSel = null; renderStats(); toast(L("📥 Studio ডেটা যোগ হলো", "📥 Studio data added"));
  } catch { toast(T().tStart); }
}

/* ================= A/B notes ================= */
const AB_KINDS = { thumb: ["🖼️ থাম্বনেইল", "🖼️ Thumbnail"], title: ["🔤 টাইটেল", "🔤 Title"], both: ["🖼️🔤 দুটোই", "🖼️🔤 Both"], other: ["✏️ অন্য কিছু", "✏️ Other"] };
/* Views per day in up to 3 days before and after a change; null when the stored history does not cover it. */
function abEffect(id, ms) {
  const pub = ytPub(id)?.getTime() || 0, a0 = Math.max(pub, ms - 3 * DAY), b1 = Math.min(Date.now(), ms + 3 * DAY), at = viewsAt(id, ms, DAY);
  if (at == null || b1 - ms < 0.75 * DAY || ms - a0 < 0.75 * DAY) return null;
  const s = a0 === pub ? 0 : viewsAt(id, a0, DAY), e = viewsAt(id, b1, DAY);
  if (s == null || e == null) return null;
  return { before: (at - s) / ((ms - a0) / DAY), after: (e - at) / ((b1 - ms) / DAY), done: Date.now() - ms >= 3 * DAY };
}
function abTab() {
  const list = [...(DB.ab || []), ...(STATS.titleLog || []).map((t, i) => ({ id: "auto" + i, vid: t.id, date: t.date, what: "title", before: t.from, after: t.to, auto: true }))].sort((a, b) => b.date.localeCompare(a.date));
  const vids = [...ytList()].sort((a, b) => (ytPub(b.id) || 0) - (ytPub(a.id) || 0));
  return `<div class="a-grid"><div class="card pad span-12 ro-hide"><h3>🧪 ${L("কী বদলালেন লিখে রাখুন", "Note what you changed")}</h3><form id="abForm" class="ab-f"><select name="vid" required><option value="">${L("কোন ভিডিও?", "Which video?")}</option>${vids.map((v) => `<option value="${esc(v.id)}">${esc(v.title)}</option>`).join("")}</select>
      <select name="what">${Object.entries(AB_KINDS).map(([k, v]) => `<option value="${k}">${L(...v)}</option>`).join("")}</select><input name="date" type="date" required max="${today()}" value="${today()}"><input name="before" placeholder="${L("আগে কেমন ছিল", "What it was")}"><input name="after" placeholder="${L("এখন কেমন", "What it is now")}"><button class="btn primary small">${L("➕ যোগ", "➕ Add")}</button></form>
      <p class="muted small">${L("টাইটেল বদলালে পোর্টাল নিজে ধরে ফেলে। থাম্বনেইল বদলালে এখানে লিখুন।", "Title changes are logged automatically. Note thumbnail changes here.")}</p></div>
    <div class="card pad span-12">${list.map((x) => {
      const v = ytList().find((y) => y.id === x.vid), r = abEffect(x.vid, parse(x.date).getTime() + 12 * HOUR), d = r && r.before > 0 ? Math.round((r.after / r.before - 1) * 100) : null;
      return `<div class="ab">${vidThumb({ id: x.vid })}<div class="grow" style="min-width:0"><b>${esc(v?.title || x.vid)}</b><div class="muted small">${L(...(AB_KINDS[x.what] || AB_KINDS.other))} · ${fmtDate(x.date)}${x.auto ? ` · <span class="src">${T().fAuto}</span>` : ""}</div>${x.before || x.after ? `<div class="ab-c"><span>${esc(x.before || "—")}</span> → <span>${esc(x.after || "—")}</span></div>` : ""}</div>
        <div class="ab-r">${r ? `<b class="${d == null ? "" : d >= 0 ? "up" : "down"} n">${d == null ? "—" : (d > 0 ? "▲ +" : d < 0 ? "▼ " : "") + num(d) + "%"}</b><span class="muted small">${L(`দিনে ${fmtN(Math.round(r.before))} থেকে ${fmtN(Math.round(r.after))} ভিউ`, `${fmtN(Math.round(r.before))} to ${fmtN(Math.round(r.after))} views/day`)}</span>${r.done ? "" : `<span class="muted small">⏳ ${L("ডেটা এখনো কম", "still little data")}</span>`}` : `<span class="muted small">⏳ ${L("আগে-পরের যথেষ্ট ডেটা নেই", "Not enough data before and after")}</span>`}</div>${x.auto ? "" : `<button class="icon-btn sm" data-abdel="${x.id}">✕</button>`}</div>`;
    }).join("") || `<div class="empty">${L("এখনো কোনো নোট নেই", "No notes yet")}</div>`}
    <p class="muted small">${L("বদলানোর আগের ৩ দিন আর পরের ৩ দিনের গড় তুলনা। নতুন ভিডিওর ভিউ নিজে থেকেই কমে, তাই এটা ইঙ্গিত, প্রমাণ নয়।", "Compares the average of 3 days before and after. Views on new videos fall on their own, so treat this as a hint, not proof.")}</p></div></div>`;
}

/* ================= competitors ================= */
const RIVAL_TIPS = [["https://www.youtube.com/@KiKenoKivabe", "Ki Keno Kivabe"], ["https://www.youtube.com/@BigganPic", "BigganPic"], ["https://www.youtube.com/@LabidRahat", "Labid Rahat"], ["https://www.youtube.com/@nafeessalim", "Nafees Salim"], ["https://www.youtube.com/@ThinkBangla", "Think Bangla"]];
const rivalOf = (c) => RIVALS?.[c.url] || {};
function hitsOf(r) {
  const vs = (r.videos || []).filter((v) => v.views != null), med = { long: median(vs.filter((v) => v.kind === "long").map((v) => v.views)), short: median(vs.filter((v) => v.kind === "short").map((v) => v.views)) };
  return { med, hits: vs.filter((v) => med[v.kind] && v.views >= 2 * med[v.kind]).map((v) => ({ ...v, x: v.views / med[v.kind] })) };
}
/* Hits among the few newest uploads of each channel (the list pages are newest first). */
function rivalHits(newest) {
  return (DB.competitors || []).flatMap((c) => { const r = rivalOf(c), { hits } = hitsOf(r), fresh = ["long", "short"].flatMap((k) => (r.videos || []).filter((v) => v.kind === k).slice(0, newest).map((v) => v.id)); return hits.filter((v) => fresh.includes(v.id)).map((v) => ({ ch: r.name || c.name, v })); }).sort((a, b) => b.v.x - a.v.x);
}
function renderRivals() {
  if ($("#rivals").contains(document.activeElement) && document.activeElement.matches("input") && document.activeElement.value) return;
  const list = DB.competitors || [], have = new Set(list.map((c) => c.url)), tips = RIVAL_TIPS.filter(([u]) => !have.has(u));
  const mine = snapSeries("youtube", "followers");
  const grow = (sn) => { if (sn.length < 2) return null; const l = sn[sn.length - 1], b = [...sn].reverse().find((s) => s.date <= ymd(addDays(parse(l.date), -7))) || sn[0]; return { d: l.followers - b.followers, days: Math.round((parse(l.date) - parse(b.date)) / DAY) }; };
  const head = [{ name: L("আমার চ্যানেল", "My channel"), me: true, sn: mine }, ...list.map((c) => ({ name: rivalOf(c).name || c.name, url: c.url, sn: rivalOf(c).snaps || [] }))].filter((x) => x.sn.length).map((x) => ({ ...x, subs: x.sn[x.sn.length - 1].followers, g: grow(x.sn) })).sort((a, b) => b.subs - a.subs);
  $("#rivals").innerHTML = `<div class="card pad ro-hide"><form id="rvForm" class="srow"><label class="grow">${L("চ্যানেলের লিঙ্ক বা @হ্যান্ডেল", "Channel link or @handle")}<input name="url" required placeholder="https://www.youtube.com/@…"></label><button class="btn primary small">${L("➕ যোগ করুন", "➕ Add")}</button>${list.length ? `<button type="button" class="btn ghost small" id="rvFetch" ${rivalBusy ? "disabled" : ""}>${rivalBusy ? L("আনছে…", "Loading…") : L("🔄 এখন আপডেট", "🔄 Update now")}</button>` : ""}</form>
      ${tips.length ? `<div class="chips" style="margin-top:10px"><span class="muted small" style="align-self:center">${L("সাজেশন:", "Suggestions:")}</span>${tips.map(([u, n]) => `<button data-rvadd="${esc(u)}">➕ ${esc(n)}</button>`).join("")}</div>` : ""}</div>
    ${head.length > 1 ? `<div class="card pad" style="margin-top:16px"><h3>📊 ${L("সাবস্ক্রাইবার", "Subscribers")}</h3><table class="rt"><tbody>${head.map((h) => `<tr class="${h.me ? "me" : ""}"><td>${esc(h.name)}${h.me ? ` <span class="pill stage-ready">${L("আপনি", "You")}</span>` : ""}</td><td class="num n"><b>${fmtCompact(h.subs)}</b></td><td class="num">${h.g ? `<span class="${h.g.d >= 0 ? "up" : "down"}">${signed(h.g.d)}</span> <span class="muted small">${L(`${num(h.g.days)} দিনে`, `in ${h.g.days} d`)}</span>` : `<span class="muted small">${L("কাল থেকে গ্রোথ দেখাবে", "growth shows from tomorrow")}</span>`}</td></tr>`).join("")}</tbody></table><p class="muted small">${L("YouTube বড় চ্যানেলের সাবস্ক্রাইবার গোল করে দেখায় (যেমন 4.4M), তাই ছোট বৃদ্ধি ধরা পড়ে না।", "YouTube rounds the count of big channels (such as 4.4M), so small growth does not show.")}</p></div>` : ""}
    ${list.map((c) => { const r = rivalOf(c), { med, hits } = hitsOf(r); return `<div class="card pad rv"><div class="sec-head"><h3><a class="lnk" href="${esc(c.url)}" target="_blank" rel="noopener">${esc(r.name || c.name)}</a></h3><span class="muted small">${r.at ? `${L("ভিউয়ের মাঝামাঝি মান", "Median views")}: ${[med.long && `${T().ytLong} ${fmtCompact(Math.round(med.long))}`, med.short && `${T().ytShort} ${fmtCompact(Math.round(med.short))}`].filter(Boolean).join(", ")} · ${fmtDate(r.at.slice(0, 10))}` : ""}</span><button class="icon-btn sm r" data-rvdel="${esc(c.url)}" title="${T().del}">✕</button></div>
      ${r.error ? `<div class="warn-line">⚠️ ${L("আনা যায়নি", "Could not load")}: ${esc(r.error)}</div>` : ""}
      ${hits.length ? `<div class="hits">${hits.sort((a, b) => b.x - a.x).slice(0, 6).map((v) => `<div class="hit"><a href="${ytUrl(v)}" target="_blank" rel="noopener">${vidThumb(v)}<span class="hx n">${num(v.x.toFixed(1))}×</span></a><div class="tt" title="${esc(v.title)}">${esc(v.title)}</div><div class="meta"><span class="kind ${v.kind}">${v.kind === "short" ? T().ytShort : T().ytLong}</span> 👁️ ${fmtCompact(v.views)}<button class="link" data-rvidea="${esc(c.url)}|${esc(v.id)}">${L("💡 আইডিয়ায় রাখুন", "💡 Save as idea")}</button></div></div>`).join("")}</div>` : `<div class="empty">${rivalBusy && !r.at ? L("ডেটা আনছে, একটু সময় লাগবে…", "Loading, this takes a moment…") : r.at ? L("গড়ের চেয়ে অনেক বেশি চলা ভিডিও নেই", "No video is far above the usual") : L("“এখন আপডেট” চাপুন", "Press “Update now”")}</div>`}</div>`; }).join("")}
    ${list.length ? `<p class="muted small" style="margin-top:12px">${L("২× মানে চ্যানেলের সাধারণ ভিডিওর দ্বিগুণ ভিউ। শুধু সাম্প্রতিক তালিকার ভিডিও ধরা হয়।", "2× means twice the channel's usual views. Only the recent list is used.")}</p>` : `<div class="empty" style="margin-top:14px">${L("উপরের সাজেশন থেকে চ্যানেল যোগ করুন, সর্বোচ্চ ১০টা।", "Add channels from the suggestions above, 10 at most.")}</div>`}`;
}
async function fetchRivals(again = true) {
  if (rivalBusy) return; rivalBusy = true; if (view === "rivals") renderRivals();
  try { clearTimeout(saveT); const s = await POST("/api/data", DB); if (!s.ok) throw 0; setSave("saved"); const r = await POST("/api/competitors/fetch"); if (!r.ok) throw 0; RIVALS = await r.json(); toast(L("🔭 প্রতিযোগীর ডেটা এসেছে", "🔭 Competitor data updated")); } catch { toast(T().tFetchFail); }
  rivalBusy = false; if (view === "rivals") renderRivals();
  // A channel added while the last fetch was running still needs its first fetch.
  if (again && (DB.competitors || []).some((c) => !rivalOf(c).at)) fetchRivals(false);
}
function addRival(raw, name) {
  const s = raw.trim(), m = s.match(/^(?:https?:\/\/)?(?:(?:www|m)\.)?youtube\.com\/(@[^/?#\s]+|channel\/[\w-]+)/i) || s.match(/^(@[^/?#\s]+)$/);
  if (!m) return toast(L("YouTube চ্যানেলের লিঙ্ক দিন, যেমন youtube.com/@name", "Give a YouTube channel link such as youtube.com/@name"));
  const url = "https://www.youtube.com/" + m[1]; DB.competitors ||= [];
  if (DB.competitors.some((c) => c.url.toLowerCase() === url.toLowerCase())) return toast(L("এটা আগেই আছে", "Already in the list"));
  if (DB.competitors.length >= 10) return toast(L("সর্বোচ্চ ১০টা চ্যানেল রাখা যায়", "10 channels at most"));
  DB.competitors.push({ id: uid(), url, name: name || m[1] }); persist(); document.activeElement?.blur(); renderRivals(); fetchRivals();
}

/* ================= weekly report ================= */
function weekFacts(start) {
  const end = addDays(start, 7), a = ymd(start), b = ymd(end), w = weekStats(start), endMs = Math.min(+end, Date.now());
  const items = DB.items.filter((i) => i.date >= a && i.date < b);
  const missed = items.map((i) => ({ i, p: PLATS.filter((p) => pState(i, p.k) === "missed") })).filter((x) => x.p.length);
  const diff = (f) => { const s = snapSeries("youtube", f).filter((x) => x.date <= ymd(new Date(endMs))), last = s[s.length - 1], base = [...s].reverse().find((x) => x.date <= a) || s.find((x) => x.date >= a); return last && base && last.date > base.date && last.date >= a && (parse(base.date) - start) / DAY < 4 && (start - parse(base.date)) / DAY < 4 ? last[f] - base[f] : null; };
  const vids = ytList().map((v) => ({ v, g: gained(v.id, +start, +end) })).filter((x) => x.g > 0).sort((x, y) => y.g - x.g);
  const per = PLATS.map((p) => ({ p, n: p.k === "youtube" && ytList().length ? [...w.long, ...w.short].filter((x) => x.v).length : items.filter((i) => pState(i, p.k) === "posted").length }));
  return { a, end, w, items, missed, subs: diff("followers"), views: diff("views"), vids, per };
}
function renderReport() {
  const start = addDays(weekStart(), reportOff * 7), f = weekFacts(start), p = weekFacts(addDays(start, -7)), t = weekTarget(), cur = reportOff === 0;
  const out = [...f.w.long, ...f.w.short], good = [], bad = [], next = [];
  if (f.w.met) good.push(L("সপ্তাহের লক্ষ্য পূরণ হয়েছে", "The weekly target was met"));
  else if (out.length) good.push(L(`${num(out.length)}টা ভিডিও প্রকাশ হয়েছে`, `${out.length} video(s) went out`));
  if (f.views != null && p.views != null && f.views > p.views && !cur) good.push(L(`ভিউ আগের সপ্তাহের চেয়ে ${fmtN(f.views - p.views)} বেশি`, `${fmtN(f.views - p.views)} more views than the week before`));
  if (f.vids[0]) good.push(L(`সবচেয়ে বেশি চলেছে <b>${esc(f.vids[0].v.title)}</b> (+${fmtN(f.vids[0].g)} ভিউ)`, `Best performer: <b>${esc(f.vids[0].v.title)}</b> (+${fmtN(f.vids[0].g)} views)`));
  if (f.subs > 0) good.push(L(`${fmtN(f.subs)} জন নতুন সাবস্ক্রাইবার`, `${fmtN(f.subs)} new subscribers`));
  const needL = Math.max(0, t.long - f.w.long.length), needS = Math.max(0, t.short - f.w.short.length), need = [needL && L(`${num(needL)}টা লম্বা ভিডিও`, `${needL} long`), needS && L(`${num(needS)}টা শর্টস`, `${needS} Shorts`)].filter(Boolean).join(L(" আর ", " and "));
  if (need) (cur ? next : bad).push(cur ? L(`লক্ষ্য ছুঁতে এই সপ্তাহে আরও ${need} লাগবে`, `This week still needs ${need}`) : L(`লক্ষ্যের চেয়ে ${need} কম হয়েছে`, `${need} short of the target`));
  f.missed.forEach(({ i, p: pl }) => bad.push(`<b data-id="${i.id}" class="lk">${esc(i.title)}</b>: ${pl.map((x) => x.name).join(", ")} ${L("-এ দেওয়া হয়নি", "not posted")}`));
  if (f.views != null && p.views != null && f.views < p.views && !cur) bad.push(L(`ভিউ আগের সপ্তাহের চেয়ে ${fmtN(p.views - f.views)} কম`, `${fmtN(p.views - f.views)} fewer views than the week before`));
  // Advice always looks at the coming week, whichever report is open.
  const ns = cur ? addDays(weekStart(), 7) : weekStart(), nItems = DB.items.filter((i) => i.date >= ymd(ns) && i.date < ymd(addDays(ns, 7))), cnt = (k) => nItems.filter((i) => i.type === k).length;
  const gap = [t.long > cnt("long") && L(`${num(t.long - cnt("long"))}টা লম্বা ভিডিও`, `${t.long - cnt("long")} long`), t.short > cnt("short") && L(`${num(t.short - cnt("short"))}টা শর্টস`, `${t.short - cnt("short")} Shorts`)].filter(Boolean).join(L(" আর ", " and "));
  if (reportOff >= -1) {
    next.push(gap ? L(`${cur ? "আগামী" : "এই"} সপ্তাহের ক্যালেন্ডারে আরও ${gap} বসান`, `Plan ${gap} more for ${cur ? "next" : "this"} week`) : L("ক্যালেন্ডারে লক্ষ্যের সমান প্ল্যান করা আছে", "The calendar has enough planned"));
    if (gap && (DB.ideas || []).length) next.push(L("আইডিয়া ব্যাংক থেকে নিতে পারেন: ", "From your idea bank: ") + DB.ideas.slice(0, 2).map((i) => `<b>${esc(i.title)}</b>`).join(", "));
    const rp = repostList().filter((x) => x.v)[0]; if (rp) next.push(L(`<b>${esc(rp.i.title)}</b> ভালো চলেছে, ${rp.to.map((x) => x.name).join(", ")}-এও দিন`, `<b>${esc(rp.i.title)}</b> did well, post it on ${rp.to.map((x) => x.name).join(", ")} too`));
    const wd = [...Array(7)].map(() => []); ytList().forEach((v) => { const d = ytPub(v.id), x = d && viewsAfter(v.id, 7); if (x != null) wd[wdIdx(d)].push(x); });
    const best = wd.map((l, i) => [i, median(l), l.length]).filter((x) => x[2] >= 3).sort((x, y) => y[1] - x[1])[0]; if (best) next.push(L(`<b>${C().wdFull[best[0]]}</b> প্রকাশ করা ভিডিও প্রথম ৭ দিনে তুলনায় বেশি চলে (${num(best[2])}টা ভিডিওর হিসাব)`, `Videos published on <b>${C().wdFull[best[0]]}</b> did better in their first 7 days (${best[2]} videos)`));
  }
  const cmp = (v, o) => (v != null && o != null && !cur ? `<span class="${v >= o ? "up" : "down"} small">${signed(v - o)} ${L("আগের সপ্তাহ থেকে", "vs. week before")}</span>` : `<span class="muted small">${cur ? L("সপ্তাহ চলছে", "week in progress") : ""}</span>`);
  const tile = (l, v, sub) => `<div class="card stile"><span class="muted small">${l}</span><b class="cu n">${v}</b>${sub}</div>`;
  const ul = (l, e) => (l.length ? `<ul class="ul">${l.map((x) => `<li>${x}</li>`).join("")}</ul>` : `<div class="empty">${e}</div>`);
  $("#report").innerHTML = `<div class="cal-head"><button class="icon-btn" data-rp="-1">‹</button><h2>${fmtDate(f.a)} – ${fmtDate(ymd(addDays(start, 6)))}</h2><button class="icon-btn" data-rp="1" ${cur ? "disabled" : ""}>›</button>${cur ? `<span class="pill stage-editing">${L("এই সপ্তাহ", "This week")}</span>` : ""}<button class="btn ghost small" style="margin-left:auto" data-rpprint>🖨️ ${L("প্রিন্ট / PDF", "Print / PDF")}</button></div>
    <div class="stiles">${tile(L("লম্বা ভিডিও", "Long videos"), `${num(f.w.long.length)}/${num(t.long)}`, `<span class="small">${f.w.long.length >= t.long ? "✅" : "&nbsp;"}</span>`)}${tile(L("শর্টস", "Shorts"), `${num(f.w.short.length)}/${num(t.short)}`, `<span class="small">${f.w.short.length >= t.short ? "✅" : "&nbsp;"}</span>`)}${tile(L("নতুন ভিউ", "New views"), f.views == null ? "—" : "+" + fmtN(f.views), cmp(f.views, p.views))}${tile(L("নতুন সাবস্ক্রাইবার", "New subscribers"), f.subs == null ? "—" : (f.subs > 0 ? "+" : "") + fmtN(f.subs), cmp(f.subs, p.subs))}</div>
    <div class="a-grid" style="margin-top:16px"><div class="card pad span-4 rgood"><h3>👍 ${L("যা ভালো গেল", "What went well")}</h3>${ul(good, L("এখনো বলার মতো কিছু নেই", "Nothing to report yet"))}</div><div class="card pad span-4 rbad"><h3>⚠️ ${L("যা বাদ পড়ল", "What slipped")}</h3>${ul(bad, L("🎉 কিছু বাদ পড়েনি", "🎉 Nothing slipped"))}</div><div class="card pad span-4 rnext"><h3>➡️ ${L("সামনে যা করবেন", "What to do next")}</h3>${ul(next, "—")}</div>
    <div class="card pad span-6"><h3>🎬 ${L("এই সপ্তাহে প্রকাশিত", "Published this week")}</h3>${out.map((x) => `<div class="nv">${x.v ? vidThumb(x.v) : thumbBox(x.i)}<div class="grow" style="min-width:0"><div class="tt">${esc(x.title)}</div><div class="muted small">${x.v ? `${x.v.kind === "short" ? T().ytShort : T().ytLong} · ${fmtDate(ymd(ytPub(x.v.id)))} · 👁️ ${fmtN(x.v.views || 0)}` : fmtDate(x.i.date)}</div></div></div>`).join("") || `<div class="empty">—</div>`}</div>
    <div class="card pad span-6"><h3>📈 ${L("এই সপ্তাহে সবচেয়ে বেশি ভিউ পেয়েছে", "Most views gained this week")}</h3>${f.vids.slice(0, 5).map(({ v, g }) => `<div class="pbar"><span class="pl" title="${esc(v.title)}">${esc(v.title)}</span><div class="ytrack"><i style="width:${(g / f.vids[0].g) * 100}%;background:var(--c1)"></i></div><b class="n">+${fmtN(g)}</b></div>`).join("") || `<div class="empty">${L("এই সপ্তাহের ভিউয়ের ডেটা জমা নেই", "No view data stored for this week")}</div>`}
      <div class="sub-h" style="margin-top:14px">${L("কোন প্ল্যাটফর্মে কয়টা", "Posts per platform")}</div><div class="oth">${f.per.map(({ p: x, n }) => `<div><span class="pb ${x.cls}">${x.s}</span><b class="n">${num(n)}</b></div>`).join("")}</div></div></div>`;
}

/* ================= wiring ================= */
function insightClick(e) {
  const a = (attr) => e.target.closest(`[data-${attr}]`)?.dataset[attr];
  if (a("stab")) { statsTab = a("stab"); setView("stats"); return true; }
  if (a("vgkind") !== undefined) { vgKind = a("vgkind"); renderStats(); return true; }
  if (a("vgsort")) { vgSort = a("vgsort"); renderStats(); return true; }
  if (a("vgpick")) {
    const id = a("vgpick"), at = vgPick.indexOf(id), slot = [0, 1, 2, 3].find((i) => !vgPick[i]);
    if (at >= 0) vgPick[at] = null; else if (slot === undefined) { toast(L("একসাথে ৪টা পর্যন্ত", "4 at a time")); return true; } else vgPick[slot] = id;
    renderStats(); return true;
  }
  if (a("abdel")) { DB.ab = DB.ab.filter((x) => x.id !== a("abdel")); persist(); renderStats(); return true; }
  if (a("stdel")) { if (confirm(L("এই Studio ডেটা পোর্টাল থেকে মুছবেন? দরকার হলে ফাইলটা আবার দেওয়া যাবে।", "Remove this Studio data from the portal? You can import the file again."))) POST("/api/studio/delete", { id: a("stdel") }).then((r) => r.json()).then((d) => { STUDIO = d; renderStats(); }).catch(() => toast(T().tStart)); return true; }
  if (e.target.closest("#stDrop")) return true;
  if (a("rvadd")) { addRival(a("rvadd"), RIVAL_TIPS.find(([u]) => u === a("rvadd"))?.[1]); return true; }
  if (a("rvdel")) { DB.competitors = DB.competitors.filter((c) => c.url !== a("rvdel")); persist(); renderRivals(); return true; }
  if (e.target.closest("#rvFetch")) { fetchRivals(); return true; }
  if (a("rvidea")) {
    const [url, id] = a("rvidea").split("|"), v = RIVALS[url].videos.find((x) => x.id === id), ref = ytUrl(v);
    if (DB.ideas.some((i) => i.ref === ref)) toast(L("আগেই আইডিয়ায় আছে", "Already saved"));
    else { DB.ideas.unshift({ id: uid(), created: today(), emoji: "🔭", title: v.title, hook: "", series: "", type: v.kind, tags: "", ref }); persist(); render(); toast(T().tIdeaAdded); }
    return true;
  }
  if (a("rp")) { reportOff = Math.min(0, reportOff + +a("rp")); renderReport(); return true; }
  if (a("rpprint") !== undefined) { window.print(); return true; }
  return false;
}
function bindInsights() {
  document.addEventListener("submit", (e) => {
    const f = e.target.elements;
    if (e.target.id === "moneyForm") { e.preventDefault(); DB.settings.money = { hours: f.hours.value, shorts: f.shorts.value }; persist(); renderStats(); toast(T().tSaved); }
    if (e.target.id === "abForm") { e.preventDefault(); DB.ab ||= []; DB.ab.push({ id: uid(), vid: f.vid.value, what: f.what.value, date: f.date.value, before: f.before.value.trim(), after: f.after.value.trim() }); persist(); renderStats(); toast(T().tSaved); }
    if (e.target.id === "rvForm") { e.preventDefault(); const v = f.url.value; f.url.value = ""; addRival(v); }
  });
  document.addEventListener("change", (e) => {
    if (e.target.id === "stFile") importStudio(e.target.files[0]);
    if (e.target.id === "stSel") { studioSel = e.target.value; renderStats(); }
  });
  document.addEventListener("dragover", (e) => { if (e.target.closest?.("#stDrop")) { e.preventDefault(); $("#stDrop").classList.add("over"); } });
  document.addEventListener("dragleave", (e) => { if (e.target.id === "stDrop") e.target.classList.remove("over"); });
  document.addEventListener("drop", (e) => { if (e.target.closest?.("#stDrop")) { e.preventDefault(); $("#stDrop").classList.remove("over"); importStudio(e.dataTransfer.files[0]); } });
  loadInsights();
}
