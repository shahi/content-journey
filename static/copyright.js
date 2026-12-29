// Copyright claims tracker + license / source library.
// Uses helpers from app.js ($, T, DB, PLATS …) — only called after app.js has loaded.

Object.assign(I18N.bn, {
  navCopy: "কপিরাইট", pageCopy: "⚖️ কপিরাইট ও লাইসেন্স",
  subCopy: "কোন কন্টেন্টে কপিরাইট এসেছে, অন্য কোথায় সেটা আছে, কিভাবে ঠিক করবেন — আর আপনার লাইসেন্স ও সোর্সের তালিকা",
  cpClaims: "🚨 কপিরাইট ক্লেইম", cpAddClaim: "➕ ক্লেইম যোগ", cpLib: "📚 লাইসেন্স ও সোর্স লাইব্রেরি", cpAddLic: "➕ লাইসেন্স যোগ",
  cpLibSearch: "🔍 নাম, লাইসেন্স বা সোর্স খুঁজুন…",
  cpLibHint: "মিউজিক, ছবি, ফুটেজ, ফন্ট বা ডেটা কোথা থেকে নিয়েছেন, তার লাইসেন্স আর প্রমাণ এখানে রাখুন — ক্লেইম এলে এক ক্লিকে প্রমাণ পাবেন।",
  cpAll: "সব", cpOpen: "🔴 চলমান", cpDone: "✅ মিটে গেছে",
  cpNone: "🎉 কোনো কপিরাইট ক্লেইম নেই। কোনোটা এলে ➕ ক্লেইম যোগ চাপুন।",
  cpOther: "🌐 অন্য প্ল্যাটফর্মে এই কন্টেন্ট", cpNoLink: "কন্টেন্ট লিঙ্ক করলে দেখাবে কোথায় কোথায় আছে",
  cpRiskPosted: "পোস্টেড — চেক করুন", cpRiskPlanned: "প্ল্যান করা — আগে ঠিক করুন", cpRiskSkip: "নেই",
  cpFix: "🛠️ কিভাবে ঠিক করবেন", cpEvidence: "📎 প্রমাণ / লাইসেন্স", cpOpenLink: "↗ খুলুন",
  kOpenClaims: "চলমান ক্লেইম", kStrikes: "স্ট্রাইক", kFixed: "মিটে গেছে", kLicenses: "লাইসেন্স", kRisk: "ঝুঁকিতে থাকা পোস্ট",
  kRiskS: "ক্লেইম পাওয়া কন্টেন্ট অন্য প্ল্যাটফর্মে", kStrikeS: "৩টা হলে চ্যানেল বন্ধ হতে পারে",
  claimNew: "🚨 নতুন কপিরাইট ক্লেইম", claimEdit: "✏️ ক্লেইম এডিট", licNew: "📚 নতুন লাইসেন্স / সোর্স", licEdit: "✏️ লাইসেন্স এডিট",
  cfContent: "🎬 কোন কন্টেন্ট (ঐচ্ছিক)", cfNoItem: "— কন্টেন্ট লিঙ্ক করা নেই —", cfTitle: "ভিডিওর নাম", cfDate: "তারিখ",
  cfPlatform: "প্ল্যাটফর্ম", cfKind: "ধরন", cfAsset: "কী নিয়ে", cfStatus: "অবস্থা",
  cfClaimant: "কে ক্লেইম করেছে", cfClaimantPh: "যেমন: SME, WMG, কোনো চ্যানেল…", cfUrl: "লিঙ্ক (Studio / ভিডিও)",
  cfLicenses: "📎 সংযুক্ত লাইসেন্স (প্রমাণ)", cfNotes: "📝 নোট", cfNotesPh: "কোন সময়ের অংশ, কী করেছেন, পরের ধাপ…",
  cfNoLics: "লাইব্রেরিতে এখনো কোনো লাইসেন্স নেই",
  lfKind: "ধরন", lfName: "নাম", lfNamePh: "যেমন: ব্যাকগ্রাউন্ড মিউজিক — Calm Piano", lfSource: "কোথা থেকে", lfSourcePh: "Pixabay, নিজে বানানো, YouTube Audio Library…",
  lfLicense: "লাইসেন্স", lfLicensePh: "যেমন: CC BY 4.0", lfUrl: "🔗 সোর্স / লাইসেন্সের লিঙ্ক",
  lfProof: "🧾 প্রমাণ (ফাইলের পাথ বা স্ক্রিনশট)", lfProofPh: "C:\\Videos\\licenses\\track-license.pdf",
  lfAttr: "✍️ ক্রেডিট লাইন (ডেসক্রিপশনে দেওয়ার জন্য)", lfAttrPh: "Music: … from Pixabay", lfUsed: "🎬 কোথায় ব্যবহার হয়েছে",
  thKind: "ধরন", thName: "নাম ও সোর্স", thLicense: "লাইসেন্স", thProof: "প্রমাণ", thUsed: "ব্যবহার",
  libNone: "এখনো কিছু নেই। ➕ লাইসেন্স যোগ চাপুন।", copied: "📋 ক্রেডিট লাইন কপি হয়েছে", copyAttr: "📋 ক্রেডিট কপি",
  confirmDelClaim: "এই ক্লেইমটা মুছে ফেলবেন?", confirmDelLic: "এই লাইসেন্সটা মুছে ফেলবেন?",
  ckinds: { claim: "Content ID ক্লেইম", strike: "⚠️ কপিরাইট স্ট্রাইক", muted: "🔇 অডিও মিউট", blocked: "🚫 ব্লক", demonetized: "💸 আয় বন্ধ / শেয়ার" },
  assets: { music: "🎵 মিউজিক", footage: "🎞️ ফুটেজ", image: "🖼️ ছবি", voice: "🎙️ ভয়েস", other: "📦 অন্য কিছু" },
  cstat: { open: "🔴 চলমান", disputed: "🟡 ডিসপিউট করা", fixed: "✅ ঠিক করা হয়েছে", removed: "🗑️ নামিয়ে ফেলা" },
  lkinds: { music: "🎵 মিউজিক", sfx: "🔊 সাউন্ড ইফেক্ট", image: "🖼️ ছবি", footage: "🎞️ ফুটেজ", font: "🔤 ফন্ট", data: "📊 ডেটা / ম্যাপ", voice: "🎙️ ভয়েস", other: "📦 অন্য" },
  fixes: {
    claim: [
      "YouTube Studio → Content → ভিডিও → Copyright-এ দেখুন কোন অংশ আর কে ক্লেইম করেছে",
      "লাইসেন্স থাকলে Dispute করুন — লাইব্রেরি থেকে লাইসেন্সের লিঙ্ক/প্রমাণ দিন",
      "লাইসেন্স না থাকলে: Mute song, Replace song (YouTube Audio Library) বা ওই অংশ Trim করুন",
      "একই ভিডিও Instagram, Facebook, TikTok-এ থাকলে সেখানেও অডিও বদলান বা নামিয়ে ফেলুন",
      "পরের বার নিজের বানানো বা লাইসেন্স থাকা মিউজিক ব্যবহার করুন, আর সেটা লাইব্রেরিতে যোগ করুন",
    ],
    strike: [
      "Studio → Copyright-এ স্ট্রাইকের বিস্তারিত আর কে নোটিশ দিয়েছে দেখুন",
      "৯০ দিনের মধ্যে ৩টা স্ট্রাইক হলে চ্যানেল বন্ধ হতে পারে — একই ভিডিও আবার আপলোড করবেন না",
      "যিনি নোটিশ দিয়েছেন তাঁর কাছে retraction (প্রত্যাহার) চাইতে পারেন",
      "Copyright School শেষ করুন; নতুন স্ট্রাইক না এলে ৯০ দিন পর স্ট্রাইক মুছে যায়",
      "নোটিশ ভুল হলে আর পুরো অধিকার থাকলেই শুধু Counter notification দিন (এটা আইনি প্রক্রিয়া)",
      "অন্য প্ল্যাটফর্মে একই কন্টেন্ট থাকলে নামিয়ে ফেলুন বা ঠিক করুন",
    ],
    muted: [
      "Studio-তে দেখুন কোন অংশের অডিও মিউট হয়েছে",
      "লাইসেন্স থাকলে Dispute করুন",
      "না হলে ওই অংশে নতুন মিউজিক বসিয়ে আবার আপলোড করুন, বা মিউট রেখে দিন",
      "অন্য প্ল্যাটফর্মে একই অডিও থাকলে বদলে দিন",
    ],
    blocked: [
      "Studio-তে দেখুন কোন দেশে বা সব জায়গায় ব্লক হয়েছে",
      "লাইসেন্স থাকলে Dispute করুন",
      "না হলে ক্লেইম করা অংশ Trim বা Replace করুন — ব্লক উঠে যাবে",
      "অন্য প্ল্যাটফর্মে একই কন্টেন্ট থাকলে চেক করুন",
    ],
    demonetized: [
      "Studio-তে দেখুন আয় কে পাচ্ছে (ক্লেইমকারী নাকি ভাগাভাগি)",
      "লাইসেন্স থাকলে Dispute করুন — আয় আবার আপনার কাছে আসতে পারে",
      "না হলে ক্লেইম করা অডিও Replace/Trim করুন",
      "অন্য প্ল্যাটফর্মে মনিটাইজেশন চালু থাকলে একই অডিও বদলান",
    ],
  },
});
Object.assign(I18N.en, {
  navCopy: "Copyright", pageCopy: "⚖️ Copyright & licenses",
  subCopy: "Which content got a copyright claim, where else it's posted, how to fix it — plus your licenses and sources",
  cpClaims: "🚨 Copyright claims", cpAddClaim: "➕ Add claim", cpLib: "📚 License & source library", cpAddLic: "➕ Add license",
  cpLibSearch: "🔍 Search name, license or source…",
  cpLibHint: "Keep where each piece of music, image, footage, font or data came from, with its license and proof — so you have evidence ready if a claim comes.",
  cpAll: "All", cpOpen: "🔴 Open", cpDone: "✅ Resolved",
  cpNone: "🎉 No copyright claims. If one comes, press ➕ Add claim.",
  cpOther: "🌐 This content on other platforms", cpNoLink: "Link the content to see where else it's posted",
  cpRiskPosted: "posted — check it", cpRiskPlanned: "planned — fix first", cpRiskSkip: "not used",
  cpFix: "🛠️ How to fix", cpEvidence: "📎 Evidence / licenses", cpOpenLink: "↗ Open",
  kOpenClaims: "Open claims", kStrikes: "Strikes", kFixed: "Resolved", kLicenses: "Licenses", kRisk: "Posts at risk",
  kRiskS: "claimed content on other platforms", kStrikeS: "3 can end a channel",
  claimNew: "🚨 New copyright claim", claimEdit: "✏️ Edit claim", licNew: "📚 New license / source", licEdit: "✏️ Edit license",
  cfContent: "🎬 Which content (optional)", cfNoItem: "— not linked to content —", cfTitle: "Video title", cfDate: "Date",
  cfPlatform: "Platform", cfKind: "Type", cfAsset: "What", cfStatus: "Status",
  cfClaimant: "Claimed by", cfClaimantPh: "e.g. SME, WMG, a channel…", cfUrl: "Link (Studio / video)",
  cfLicenses: "📎 Attached licenses (evidence)", cfNotes: "📝 Notes", cfNotesPh: "Which timestamp, what you did, next step…",
  cfNoLics: "No licenses in the library yet",
  lfKind: "Type", lfName: "Name", lfNamePh: "e.g. Background music — Calm Piano", lfSource: "Source", lfSourcePh: "Pixabay, own work, YouTube Audio Library…",
  lfLicense: "License", lfLicensePh: "e.g. CC BY 4.0", lfUrl: "🔗 Source / license link",
  lfProof: "🧾 Proof (file path or screenshot)", lfProofPh: "C:\\Videos\\licenses\\track-license.pdf",
  lfAttr: "✍️ Credit line (for descriptions)", lfAttrPh: "Music: … from Pixabay", lfUsed: "🎬 Used in",
  thKind: "Type", thName: "Name & source", thLicense: "License", thProof: "Proof", thUsed: "Used in",
  libNone: "Nothing yet. Press ➕ Add license.", copied: "📋 Credit line copied", copyAttr: "📋 Copy credit",
  confirmDelClaim: "Delete this claim?", confirmDelLic: "Delete this license?",
  ckinds: { claim: "Content ID claim", strike: "⚠️ Copyright strike", muted: "🔇 Audio muted", blocked: "🚫 Blocked", demonetized: "💸 Revenue claimed" },
  assets: { music: "🎵 Music", footage: "🎞️ Footage", image: "🖼️ Image", voice: "🎙️ Voice", other: "📦 Other" },
  cstat: { open: "🔴 Open", disputed: "🟡 Disputed", fixed: "✅ Fixed", removed: "🗑️ Taken down" },
  lkinds: { music: "🎵 Music", sfx: "🔊 Sound effect", image: "🖼️ Image", footage: "🎞️ Footage", font: "🔤 Font", data: "📊 Data / map", voice: "🎙️ Voice", other: "📦 Other" },
  fixes: {
    claim: [
      "YouTube Studio → Content → the video → Copyright: see which part was claimed and by whom",
      "If you have a license, dispute it — attach the license link/proof from the library",
      "No license: Mute song, Replace song (YouTube Audio Library) or Trim that part",
      "If the same video is on Instagram, Facebook or TikTok, change the audio there too or take it down",
      "Next time use your own or licensed music, and add it to the library",
    ],
    strike: [
      "Studio → Copyright: read the strike details and who sent the notice",
      "3 strikes within 90 days can end the channel — don't re-upload the same video",
      "You can ask the claimant for a retraction",
      "Complete Copyright School; with no new strikes, the strike expires after 90 days",
      "Only send a counter notification if the notice is wrong and you hold all rights (it's a legal process)",
      "Take down or fix the same content on other platforms",
    ],
    muted: [
      "Check in Studio which part was muted",
      "If you have a license, dispute it",
      "Otherwise put new music on that part and re-upload, or leave it muted",
      "Change the same audio on other platforms",
    ],
    blocked: [
      "Check in Studio whether it's blocked in some countries or everywhere",
      "If you have a license, dispute it",
      "Otherwise trim or replace the claimed part — the block lifts",
      "Check the same content on other platforms",
    ],
    demonetized: [
      "Check in Studio who receives the revenue (claimant or shared)",
      "If you have a license, dispute it — revenue can come back to you",
      "Otherwise replace or trim the claimed audio",
      "Replace the same audio where other platforms are monetised",
    ],
  },
});

let claimF = "all", editingClaim = null, editingLic = null;
const CK_COLOR = { claim: "var(--gold)", strike: "var(--coral)", muted: "var(--violet)", blocked: "var(--coral)", demonetized: "var(--gold)" };
const isOpenClaim = (c) => c.status === "open" || c.status === "disputed";
const openClaimFor = (itemId) => (DB.claims || []).some((c) => c.itemId === itemId && isOpenClaim(c));

function seedLicenses() {
  DB.licenses = [];
}

function copyrightKpis() {
  const cl = DB.claims || [];
  const open = cl.filter(isOpenClaim);
  const strikes = open.filter((c) => c.kind === "strike").length;
  let risk = 0;
  open.forEach((c) => { const it = DB.items.find((i) => i.id === c.itemId); if (it) risk += PLATS.filter((p) => p.k !== c.platform && pState(it, p.k) !== "skip").length; });
  $("#kpis").innerHTML = [
    kpiCard({ ico: "🚨", tint: "tint-d", label: T().kOpenClaims, value: num(open.length), sub: "" }),
    kpiCard({ ico: "⚠️", tint: "tint-d", label: T().kStrikes, value: num(strikes) + "/৩".replace("৩", num(3)), sub: T().kStrikeS,
      viz: Charts.segbar([{ v: strikes, color: "var(--coral)" }, { v: Math.max(0, 3 - strikes), color: "var(--line2)" }]) }),
    kpiCard({ ico: "🌐", tint: "tint-e", label: T().kRisk, value: num(risk), sub: T().kRiskS }),
    kpiCard({ ico: "✅", tint: "tint-b", label: T().kFixed, value: num(cl.length - open.length), sub: "" }),
    kpiCard({ ico: "📚", tint: "tint-f", label: T().kLicenses, value: num((DB.licenses || []).length), sub: "" }),
  ].join("");
}

function renderCopyright() {
  const cl = [...(DB.claims || [])].sort((a, b) => b.date.localeCompare(a.date));
  const chip = (k, l, n) => `<button data-claimf="${k}" class="${claimF === k ? "on" : ""}">${l}<span class="cnt">${num(n)}</span></button>`;
  $("#claimChips").innerHTML = chip("all", T().cpAll, cl.length) + chip("open", T().cpOpen, cl.filter(isOpenClaim).length) + chip("done", T().cpDone, cl.filter((c) => !isOpenClaim(c)).length);
  const list = cl.filter((c) => claimF === "all" || (claimF === "open" ? isOpenClaim(c) : !isOpenClaim(c)));
  $("#claims").innerHTML = list.length ? `<div class="claims">${list.map(claimCard).join("")}</div>` : `<div class="empty">${T().cpNone}</div>`;
  renderLicTable();
}

function claimCard(c) {
  const p = PLATS.find((x) => x.k === c.platform) || PLATS[0];
  const it = DB.items.find((i) => i.id === c.itemId);
  const steps = T().fixes[c.kind] || T().fixes.claim;
  const done = steps.filter((_, i) => c.steps?.[i]).length;
  const other = it ? PLATS.filter((x) => x.k !== c.platform).map((x) => {
    const s = pState(it, x.k);
    const cls = s === "posted" ? "risk" : s === "planned" || s === "missed" ? "warn" : "ok";
    const txt = s === "posted" ? T().cpRiskPosted : s === "skip" ? T().cpRiskSkip : T().cpRiskPlanned;
    return `<span class="rchip ${cls}"><span class="pb ${x.cls}">${x.s}</span>${txt}</span>`;
  }).join("") : `<span class="muted small">${T().cpNoLink}</span>`;
  const lics = (c.licenseIds || []).map((id) => (DB.licenses || []).find((l) => l.id === id)).filter(Boolean);
  return `<div class="claim ${isOpenClaim(c) ? "" : "closed"}" style="--ck:${CK_COLOR[c.kind] || "var(--gold)"}">
    <div class="claim-head">
      <span class="pb ${p.cls} big">${p.s}</span>
      <div class="grow" style="min-width:0">
        <div class="claim-title">${it ? `<span class="link-item" data-id="${it.id}">${esc(it.emoji || "🎬")} ${esc(c.title)}</span>` : esc(c.title)}</div>
        <div class="meta"><span class="kpill">${T().ckinds[c.kind] || ""}</span><span>${T().assets[c.asset] || ""}</span>${c.claimant ? `<span>· ${esc(c.claimant)}</span>` : ""}<span>· ${fmtDate(c.date)}</span>
          ${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener" class="lnk">${T().cpOpenLink}</a>` : ""}</div>
      </div>
      <select class="cstatus" data-cstatus="${c.id}">${Object.entries(T().cstat).map(([k, v]) => `<option value="${k}" ${c.status === k ? "selected" : ""}>${v}</option>`).join("")}</select>
      <button class="icon-btn sm" data-editclaim="${c.id}" title="✏️">✏️</button>
    </div>
    <div class="claim-body">
      <div>
        <div class="sub-h">${T().cpOther}</div><div class="rchips">${other}</div>
        ${lics.length ? `<div class="sub-h">${T().cpEvidence}</div><div class="rchips">${lics.map((l) => `<span class="lchip" data-editlic="${l.id}">${T().lkinds[l.kind]?.split(" ")[0] || "📎"} ${esc(l.name)} · <b>${esc(l.license || "")}</b></span>`).join("")}</div>` : ""}
        ${c.notes ? `<div class="sub-h">📝</div><div class="cnote">${esc(c.notes)}</div>` : ""}
      </div>
      <div>
        <div class="sub-h">${T().cpFix} <span class="muted">${num(done)}/${num(steps.length)}</span></div>
        ${Charts.segbar([{ v: done, color: "var(--teal)" }, { v: steps.length - done, color: "var(--line2)" }])}
        <div class="steps">${steps.map((s, i) => `<label class="step"><input type="checkbox" data-step="${c.id}|${i}" ${c.steps?.[i] ? "checked" : ""}><span>${s}</span></label>`).join("")}</div>
      </div>
    </div></div>`;
}

function renderLicTable() {
  const q = ($("#licSearch").value || "").toLowerCase();
  const libs = (DB.licenses || []).filter((l) => !q || [l.name, l.source, l.license, l.notes].join(" ").toLowerCase().includes(q));
  const head = `<colgroup><col style="width:120px"><col><col style="width:170px"><col style="width:110px"><col style="width:26%"><col style="width:120px"></colgroup>
    <thead><tr><th>${T().thKind}</th><th>${T().thName}</th><th>${T().thLicense}</th><th>${T().thProof}</th><th>${T().thUsed}</th><th></th></tr></thead>`;
  const rows = libs.map((l) => {
    const used = (l.itemIds || []).map((id) => DB.items.find((i) => i.id === id)).filter(Boolean);
    return `<tr class="trow">
      <td><span class="pill">${T().lkinds[l.kind] || l.kind}</span></td>
      <td><div class="tt" style="font-weight:600;cursor:pointer" data-editlic="${l.id}">${esc(l.name)}</div><div class="muted small">${esc(l.source || "")}${l.url ? ` · <a class="lnk" href="${esc(l.url)}" target="_blank" rel="noopener">${T().cpOpenLink}</a>` : ""}</div></td>
      <td><span class="lic-badge">${esc(l.license || "—")}</span></td>
      <td>${l.proof ? (/^https?:/.test(l.proof) ? `<a class="btn ghost small" href="${esc(l.proof)}" target="_blank" rel="noopener">🧾 ↗</a>` : `<button class="btn ghost small" data-open="${esc(l.proof)}">🧾 📂</button>`) : `<span class="muted">—</span>`}</td>
      <td><div class="rchips">${used.map((i) => `<span class="uchip" data-id="${i.id}">${esc(i.emoji || "🎬")} ${esc(i.title)}</span>`).join("") || `<span class="muted">—</span>`}</div></td>
      <td style="text-align:right;white-space:nowrap">${l.attribution ? `<button class="icon-btn sm" data-copyattr="${l.id}" title="${T().copyAttr}">📋</button>` : ""}<button class="icon-btn sm" data-editlic="${l.id}">✏️</button></td></tr>`;
  }).join("");
  $("#licTable").innerHTML = head + `<tbody>${rows || `<tr><td colspan="6" class="empty">${T().libNone}</td></tr>`}</tbody>`;
}

/* ----- dialogs ----- */
const opts = (obj, sel) => Object.entries(obj).map(([k, v]) => `<option value="${k}" ${k === sel ? "selected" : ""}>${v}</option>`).join("");

function openClaimDlg(c) {
  editingClaim = c ? c.id : null;
  c ||= { date: today(), platform: "youtube", kind: "claim", asset: "music", status: "open", title: "", claimant: "", url: "", notes: "", itemId: "", licenseIds: [] };
  const f = $("#claimForm");
  $("#claimTitle").textContent = editingClaim ? T().claimEdit : T().claimNew;
  $("#claimItem").innerHTML = `<option value="">${T().cfNoItem}</option>` + sorted().reverse().map((i) => `<option value="${i.id}" ${i.id === c.itemId ? "selected" : ""}>${esc(i.emoji || "🎬")} ${esc(i.title)} · ${fmtDate(i.date)}</option>`).join("");
  $("#claimPlat").innerHTML = PLATS.map((p) => `<option value="${p.k}" ${p.k === c.platform ? "selected" : ""}>${p.name}</option>`).join("");
  $("#claimKind").innerHTML = opts(T().ckinds, c.kind);
  $("#claimAsset").innerHTML = opts(T().assets, c.asset);
  $("#claimStatus").innerHTML = opts(T().cstat, c.status);
  for (const k of ["title", "date", "claimant", "url", "notes"]) f.elements[k].value = c[k] || "";
  const libs = DB.licenses || [];
  $("#claimLics").innerHTML = libs.length ? libs.map((l) => `<label class="ck"><input type="checkbox" value="${l.id}" ${(c.licenseIds || []).includes(l.id) ? "checked" : ""}>${esc(l.name)} <span class="muted">· ${esc(l.license || "")}</span></label>`).join("") : `<span class="muted small">${T().cfNoLics}</span>`;
  $("#delClaim").classList.toggle("hidden", !editingClaim);
  $("#dlgClaim").showModal();
}

function openLicDlg(l) {
  editingLic = l ? l.id : null;
  l ||= { kind: "music", name: "", source: "", license: "", url: "", proof: "", attribution: "", itemIds: [], notes: "" };
  const f = $("#licForm");
  $("#licTitle").textContent = editingLic ? T().licEdit : T().licNew;
  $("#licKind").innerHTML = opts(T().lkinds, l.kind);
  for (const k of ["name", "source", "license", "url", "proof", "attribution", "notes"]) f.elements[k].value = l[k] || "";
  $("#licItems").innerHTML = sorted().reverse().map((i) => `<label class="ck"><input type="checkbox" value="${i.id}" ${(l.itemIds || []).includes(i.id) ? "checked" : ""}>${esc(i.emoji || "🎬")} ${esc(i.title)} <span class="muted">· ${fmtDate(i.date)}</span></label>`).join("");
  $("#delLic").classList.toggle("hidden", !editingLic);
  $("#dlgLic").showModal();
}

// Returns true when the click was handled here.
function copyrightClick(e) {
  const a = (attr) => e.target.closest(`[data-${attr}]`)?.dataset[attr];
  if (a("claimf")) { claimF = a("claimf"); renderCopyright(); return true; }
  if (a("editclaim")) { openClaimDlg(DB.claims.find((c) => c.id === a("editclaim"))); return true; }
  if (a("editlic")) { openLicDlg(DB.licenses.find((l) => l.id === a("editlic"))); return true; }
  if (a("copyattr")) {
    const l = DB.licenses.find((x) => x.id === a("copyattr"));
    navigator.clipboard?.writeText(l.attribution).then(() => toast(T().copied));
    return true;
  }
  return false;
}

function bindCopyright() {
  $("#addClaim").onclick = () => openClaimDlg(null);
  $("#addLic").onclick = () => openLicDlg(null);
  $("#licSearch").addEventListener("input", renderLicTable);
  $$("[data-close]").forEach((b) => (b.onclick = () => b.closest("dialog").close()));
  $("#claimItem").addEventListener("change", (e) => {
    const it = DB.items.find((i) => i.id === e.target.value);
    if (it && !$("#claimForm").elements.title.value) $("#claimForm").elements.title.value = it.title;
  });
  $("#claims").addEventListener("change", (e) => {
    const st = e.target.dataset.cstatus, step = e.target.dataset.step;
    if (st) { DB.claims.find((c) => c.id === st).status = e.target.value; persist(); render(); }
    if (step) {
      const [id, i] = step.split("|"), c = DB.claims.find((x) => x.id === id);
      c.steps ||= {}; c.steps[i] = e.target.checked; persist(); renderCopyright();
    }
  });
  $("#claimForm").addEventListener("submit", () => {
    const f = $("#claimForm").elements, o = {};
    for (const k of ["itemId", "title", "date", "platform", "kind", "asset", "status", "claimant", "url", "notes"]) o[k] = f[k].value.trim();
    o.licenseIds = $$("#claimLics input:checked").map((x) => x.value);
    if (editingClaim) Object.assign(DB.claims.find((c) => c.id === editingClaim), o);
    else DB.claims.push({ id: uid(), steps: {}, ...o });
    persist(); render(); toast(T().tSaved);
  });
  $("#delClaim").onclick = () => {
    if (confirm(T().confirmDelClaim)) { DB.claims = DB.claims.filter((c) => c.id !== editingClaim); $("#dlgClaim").close(); persist(); render(); toast(T().tDeleted); }
  };
  $("#licForm").addEventListener("submit", () => {
    const f = $("#licForm").elements, o = {};
    for (const k of ["kind", "name", "source", "license", "url", "proof", "attribution", "notes"]) o[k] = f[k].value.trim();
    o.itemIds = $$("#licItems input:checked").map((x) => x.value);
    if (editingLic) Object.assign(DB.licenses.find((l) => l.id === editingLic), o);
    else DB.licenses.push({ id: uid(), ...o });
    persist(); render(); toast(T().tSaved);
  });
  $("#delLic").onclick = () => {
    if (confirm(T().confirmDelLic)) {
      DB.licenses = DB.licenses.filter((l) => l.id !== editingLic);
      DB.claims.forEach((c) => (c.licenseIds = (c.licenseIds || []).filter((id) => id !== editingLic)));
      $("#dlgLic").close(); persist(); render(); toast(T().tDeleted);
    }
  };
  $("#openProof").onclick = () => {
    const v = $("#licForm").elements.proof.value.trim();
    if (/^https?:/.test(v)) window.open(v, "_blank"); else openPath(v);
  };
}
