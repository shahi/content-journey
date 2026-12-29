// Small SVG/HTML chart helpers (no libraries).
const Charts = {
  // segments: [{v, color}] — donut with a centre label
  donut(segments, { size = 92, stroke = 12, label = "", sub = "" } = {}) {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r;
    const total = segments.reduce((n, s) => n + s.v, 0);
    let off = 0;
    const arcs = total ? segments.filter((s) => s.v > 0).map((s) => {
      const len = (s.v / total) * c;
      const el = `<circle r="${r}" cx="${size / 2}" cy="${size / 2}" fill="none" stroke="${s.color}" stroke-width="${stroke}"
        stroke-dasharray="${Math.max(len - 2, 0.01)} ${c}" stroke-dashoffset="${-off}" stroke-linecap="butt"/>`;
      off += len; return el;
    }).join("") : "";
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle r="${r}" cx="${size / 2}" cy="${size / 2}" fill="none" stroke="var(--line2)" stroke-width="${stroke}"/>
      <g transform="rotate(-90 ${size / 2} ${size / 2})">${arcs}</g>
      <text x="50%" y="${sub ? "47%" : "53%"}" text-anchor="middle" dominant-baseline="middle" class="n" style="font-size:${size / 5}px;font-weight:700;fill:var(--ink)">${label}</text>
      ${sub ? `<text x="50%" y="66%" text-anchor="middle" style="font-size:${size / 9}px;fill:var(--muted)">${sub}</text>` : ""}
    </svg>`;
  },

  // values: numbers; draws area + line
  spark(values, color, { w = 220, h = 42 } = {}) {
    if (values.length < 2) return "";
    const lo = Math.min(...values), hi = Math.max(...values), span = hi - lo || 1;
    const pts = values.map((v, i) => [(i / (values.length - 1)) * w, h - 4 - ((v - lo) / span) * (h - 8)]);
    const line = pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
    const [lx, ly] = pts[pts.length - 1];
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
      <polygon points="0,${h} ${line} ${w},${h}" fill="${color}" opacity=".14"/>
      <polyline points="${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
      <circle cx="${lx}" cy="${ly}" r="3" fill="${color}" vector-effect="non-scaling-stroke"/></svg>`;
  },

  // segmented horizontal bar: [{v,color}]
  segbar(segments) {
    const total = segments.reduce((n, s) => n + s.v, 0) || 1;
    return `<div class="segbar">${segments.filter((s) => s.v > 0).map((s) => `<i style="width:${(s.v / total) * 100}%;background:${s.color}"></i>`).join("")}</div>`;
  },
};

/* Line chart with a hover crosshair. Usage: put Charts.line({...}) into innerHTML; the <cj-line> element draws itself.
   series: [{ name, color, pts: [[x, y], …] }], fx / fy format the axis and tooltip values. */
const LINE_SPECS = new Map();
let lineSeq = 0;
Charts.line = (spec) => {
  const id = "l" + ++lineSeq;
  LINE_SPECS.set(id, spec);
  if (LINE_SPECS.size > 60) LINE_SPECS.delete(LINE_SPECS.keys().next().value);
  return `<cj-line data-spec="${id}"></cj-line>`;
};
function niceStep(range, n) {
  const raw = range / n || 1, mag = 10 ** Math.floor(Math.log10(raw)), f = raw / mag;
  return Math.max((f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * mag, 1);
}
customElements.define("cj-line", class extends HTMLElement {
  connectedCallback() {
    this.spec = LINE_SPECS.get(this.dataset.spec);
    if (!this.spec) return;
    this.ro = new ResizeObserver(() => this.draw());
    this.ro.observe(this);
    this.draw();
    this.onpointermove = (e) => this.hover(e);
    this.onpointerleave = () => this.hover(null);
  }
  disconnectedCallback() { this.ro?.disconnect(); }
  draw() {
    const w = Math.round(this.clientWidth);
    if (!w || w === this.w) return;
    this.w = w;
    const { series, height: h = 240, fx, fy, xTicks = 6, zero = true } = this.spec;
    const all = series.flatMap((s) => s.pts), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), lo = zero ? 0 : Math.min(...ys), hi = Math.max(...ys, lo + 1);
    const step = niceStep(hi - lo, 4), y0 = Math.floor(lo / step) * step, y1 = Math.ceil(hi / step) * step;
    const m = { l: 52, r: 14, t: 10, b: 26 };
    this.sx = (v) => m.l + ((v - x0) / (x1 - x0 || 1)) * (w - m.l - m.r);
    this.sy = (v) => h - m.b - ((v - y0) / (y1 - y0 || 1)) * (h - m.t - m.b);
    let grid = "";
    for (let y = y0; y <= y1 + step / 2; y += step) grid += `<line x1="${m.l}" x2="${w - m.r}" y1="${this.sy(y)}" y2="${this.sy(y)}" class="${y === y0 ? "ax" : "gr"}"/><text x="${m.l - 8}" y="${this.sy(y) + 4}" text-anchor="end">${fy(y)}</text>`;
    const nx = Math.min(xTicks, Math.max(2, Math.floor(w / 90)));
    const ticks = [...new Set([...Array(nx)].map((_, i) => fx(x0 + ((x1 - x0) * i) / (nx - 1))))];
    if (ticks.length === nx) for (let i = 0; i < nx; i++) { const v = x0 + ((x1 - x0) * i) / (nx - 1); grid += `<text x="${this.sx(v)}" y="${h - 7}" text-anchor="${i === 0 ? "start" : i === nx - 1 ? "end" : "middle"}">${fx(v)}</text>`; }
    else grid += `<text x="${m.l}" y="${h - 7}">${fx(x0)}</text><text x="${w - m.r}" y="${h - 7}" text-anchor="end">${fx(x1)}</text>`;
    const lines = series.map((s) => {
      const end = s.pts[s.pts.length - 1], d = s.pts.map((p) => `${this.sx(p[0]).toFixed(1)},${this.sy(p[1]).toFixed(1)}`).join(" ");
      const area = series.length === 1 ? `<polygon points="${this.sx(s.pts[0][0])},${this.sy(y0)} ${d} ${this.sx(end[0])},${this.sy(y0)}" fill="${s.color}" opacity=".1"/>` : "";
      return `${area}<polyline points="${d}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${this.sx(end[0])}" cy="${this.sy(end[1])}" r="4" fill="${s.color}" class="ring"/>`;
    }).join("");
    this.innerHTML = `<svg width="${w}" height="${h}" role="img">${grid}<g class="xh"></g>${lines}<g class="dots"></g></svg><div class="tip hidden"></div>`;
  }
  hover(e) {
    const tip = this.querySelector(".tip"); if (!tip) return;
    const xh = this.querySelector(".xh"), dots = this.querySelector(".dots");
    if (!e) { tip.classList.add("hidden"); xh.innerHTML = dots.innerHTML = ""; return; }
    const { series, height: h = 240, fx, fy } = this.spec, px = e.clientX - this.getBoundingClientRect().left;
    let best = null;
    for (const s of series) for (const p of s.pts) { const d = Math.abs(this.sx(p[0]) - px); if (!best || d < best.d) best = { d, x: p[0] }; }
    const X = this.sx(best.x);
    // Each series shows its own nearest point, if it has one close to the crosshair.
    const rows = series.map((s) => {
      const p = s.pts.reduce((a, b) => (Math.abs(b[0] - best.x) < Math.abs(a[0] - best.x) ? b : a));
      return Math.abs(this.sx(p[0]) - X) <= 24 ? { s, p } : null;
    }).filter(Boolean).sort((a, b) => b.p[1] - a.p[1]);
    xh.innerHTML = `<line x1="${X}" x2="${X}" y1="10" y2="${h - 26}" class="cross"/>`;
    dots.innerHTML = rows.map(({ s, p }) => `<circle cx="${this.sx(p[0])}" cy="${this.sy(p[1])}" r="5" fill="${s.color}" class="ring"/>`).join("");
    tip.innerHTML = `<div class="tip-x">${fx(best.x, true)}</div>` + rows.map(({ s, p }) => `<div class="tip-r"><i style="background:${s.color}"></i><b class="n">${fy(p[1], true)}</b><span>${s.name}</span></div>`).join("");
    tip.classList.remove("hidden");
    tip.style.left = Math.max(0, Math.min(this.w - tip.offsetWidth, X + (X > this.w / 2 ? -tip.offsetWidth - 14 : 14))) + "px";
  }
});
