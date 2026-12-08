/* 絵：すべてその場で描く SVG */
(function () {
'use strict';
const C = ZCore;
const star = (cx, cy, R, r, n = 4) => Array.from({ length: 2 * n }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; return (cx + q * Math.cos(a)).toFixed(1) + ',' + (cy + q * Math.sin(a)).toFixed(1); }).join(' ');
const R = seed => { const o = { rs: seed | 0 }; return () => C.rnd(o); };

/* 国の地図。9つの地方 */
function geo(seed) {
  const r = R(seed ^ 0x5a17), P = []; const X = [16, 38, 62, 84];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) P.push([X[i] + (r() - .5) * 13, X[j] + (r() - .5) * 13]);
  const ed = {};
  const edge = (a, b) => {
    const k = a < b ? a + '_' + b : b + '_' + a;
    if (!ed[k]) { let pts = [P[Math.min(a, b)], P[Math.max(a, b)]]; let w = 7; for (let q = 0; q < 3; q++) { const n = []; for (let i = 0; i < pts.length - 1; i++) { const [A, B] = [pts[i], pts[i + 1]], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, o = (r() - .5) * w; n.push(A, [(A[0] + B[0]) / 2 - dy / L * o, (A[1] + B[1]) / 2 + dx / L * o]); } n.push(pts[pts.length - 1]); pts = n; w *= .55; } ed[k] = pts; }
    return a < b ? ed[k] : ed[k].slice().reverse();
  };
  const out = [];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
    const a = j * 4 + i, q = [a, a + 1, a + 5, a + 4]; let pts = [];
    for (let k = 0; k < 4; k++) pts = pts.concat(edge(q[k], q[(k + 1) % 4]).slice(0, -1));
    const cx = q.reduce((s, v) => s + P[v][0], 0) / 4, cy = q.reduce((s, v) => s + P[v][1], 0) / 4;
    out.push({ d: 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z', cx, cy });
  }
  return out;
}
const LAND = ['#b9c98c', '#d9cf9a', '#a8bd86', '#cbbf8c', '#e3d7a5', '#b5c494', '#d3c792', '#a9c193', '#dccf93'];
function map(s, o = {}) {
  const g = geo(s.seed), sea = s.c.t === 'sea' || s.c.t === 'island';
  let h = `<svg viewBox="0 0 100 100" role="img" aria-label="国の地図">`;
  if (!o.bare) h += `<rect width="100" height="100" fill="${sea ? '#8fc0d0' : '#c8bfa6'}"/>`;
  if (!o.bare && s.c.t !== 'island') h += `<path d="M100 0V100H88Q80 70 90 48T84 0Z" fill="${sea ? '#b7ac92' : '#a99d82'}"/>`;
  g.forEach((r, i) => h += `<path data-r="${i}" d="${r.d}" fill="${o.fill ? o.fill(i) : LAND[i]}" stroke="${o.line || '#6e6448'}" stroke-width=".7" stroke-linejoin="round"/>`);
  if (!o.bare) {
    const t = s.c.t, mt = t === 'mount' ? [0, 1, 2, 3, 5] : t === 'island' ? [1, 4] : [2];
    if (!o.names) for (const i of mt) h += `<path d="M${g[i].cx - 6} ${g[i].cy + 4}l5 -8 3 4 2 -3 4 7z" fill="#8a8467"/><path d="M${g[i].cx - 2.6} ${g[i].cy - 1.4}l1.6 -2.6 1.7 2.3z" fill="#fff"/>`;
    h += `<polygon points="${star(g[4].cx, g[4].cy + (o.names ? -5 : 0), 5, 1.7)}" fill="#c9302c"/>`;
  }
  if (o.names) g.forEach((r, i) => h += `<text x="${r.cx}" y="${r.cy + 3}" font-size="4.6" font-weight="700" text-anchor="middle" fill="${o.ink || '#2b2618'}" stroke="${o.halo || '#f3ecd2'}" stroke-width="1.1" paint-order="stroke">${C.REGIONS[i][0]}</text>`);
  return h + '</svg>';
}
/* 計器 */
function dial(v, id) {
  const a = -120 + v * 2.4; let t = '';
  for (let i = 0; i <= 10; i++) { const q = (-210 + i * 24) * Math.PI / 180, r1 = i % 5 ? 35 : 32; t += `<path d="M${(50 + r1 * Math.cos(q)).toFixed(1)} ${(50 + r1 * Math.sin(q)).toFixed(1)}L${(50 + 39 * Math.cos(q)).toFixed(1)} ${(50 + 39 * Math.sin(q)).toFixed(1)}"/>`; }
  const arc = (f, e, c) => { const p = x => { const q = (-210 + x * 2.4) * Math.PI / 180; return (50 + 39 * Math.cos(q)).toFixed(1) + ' ' + (50 + 39 * Math.sin(q)).toFixed(1); }; return `<path d="M${p(f)}A39 39 0 0 1 ${p(e)}" stroke="${c}" stroke-width="5" fill="none"/>`; };
  return `<svg viewBox="0 0 100 92"><circle cx="50" cy="48" r="47" fill="#8d6420"/><circle cx="50" cy="47" r="45.5" fill="#d9a441"/><circle cx="50" cy="47" r="41.5" fill="#fbf6e9"/><g transform="translate(0 -3)">${arc(0, 25, '#d8584f')}${arc(75, 100, '#4f9a6e')}<g stroke="#4a4233" stroke-width="1.6">${t}</g><text x="50" y="82" text-anchor="middle" font-size="19" font-weight="800" fill="#26221c" id="dv-${id}">${Math.round(v)}</text><g class="nd" id="dn-${id}" style="transform:rotate(${a}deg)"><path d="M47.6 56L50 15L52.4 56Z" fill="#a31f24"/></g><circle cx="50" cy="50" r="5" fill="#4a4233"/></g></svg>`;
}
/* 窓の外（季節と首都） */
function win(m) {
  const mo = m % 12, sky = [['#a9d8ef', '#e9f5f2'], ['#7fc4ea', '#dff2f6'], ['#86b7d6', '#e8dfcf'], ['#b4c7d6', '#eef1f4']][Math.floor(((mo + 1) % 12) / 3)];
  const ss = Math.floor(((mo + 1) % 12) / 3); const r = R(99 + mo); let h = `<svg viewBox="0 0 200 110" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="skyg" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="200" height="110" fill="url(#skyg)"/>`;
  h += `<g fill="#fff" opacity=".8"><path d="M22 30h34a7 7 0 0 0-6-11 11 11 0 0 0-20-2 8 8 0 0 0-8 13z"/></g>`;
  const b = [[0, 22, 44], [24, 16, 66], [42, 24, 36], [68, 14, 58], [84, 28, 30], [114, 16, 72], [132, 22, 48], [156, 14, 62], [172, 28, 40]];
  const col = ['#7d97a5', '#8ba4ae', '#6f8996'];
  b.forEach(([x, w, q], i) => h += `<rect x="${x}" y="${110 - q}" width="${w}" height="${q}" fill="${col[i % 3]}"/>` + (i % 2 ? `<path d="M${x + 4} ${116 - q}v${q}M${x + w - 5} ${116 - q}v${q}" stroke="#c4d5da" stroke-width="2.4" stroke-dasharray="4 5"/>` : ''));
  h += `<rect y="98" width="200" height="12" fill="${['#8fb573', '#5f9a5a', '#b98a45', '#e6ebee'][ss]}"/>`;
  const leaf = ['#f3b6c6', '#4c8a4e', '#cf7a2c', '#f4f7f9'][ss];
  for (const x of [18, 62, 108, 150]) h += `<path d="M${x} 108v-14" stroke="#5c432e" stroke-width="2.5"/><circle cx="${x}" cy="90" r="9" fill="${leaf}"/>`;
  if (ss === 3) for (let i = 0; i < 26; i++) h += `<circle cx="${(r() * 200).toFixed(0)}" cy="${(r() * 100).toFixed(0)}" r="1.5" fill="#fff"/>`;
  return h + `<path d="M0 55H200M66 0V110" stroke="#e8dfca" stroke-width="5"/></svg>`;
}
/* 夜の首都 */
function city() {
  const r = R(5), cs = ['#35e6ff', '#ff4fb4', '#ffd84a', '#8dff7a', '#b58cff']; let h = '<svg class="city" viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice"><defs><filter id="gl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
  [[-4, 58, 130], [60, 44, 200], [110, 52, 110], [168, 40, 170], [214, 60, 120], [280, 46, 215], [332, 72, 150]].forEach(([x, w, q], i) => {
    const c = cs[i % 5], y = 260 - q; h += `<rect x="${x}" y="${y}" width="${w}" height="${q + 10}" fill="#1b1350" stroke="${c}" stroke-width="3" filter="url(#gl)"/>`;
    for (let yy = y + 14; yy < 252; yy += 18) for (let xx = x + 9; xx < x + w - 10; xx += 13) if (r() < .5) h += `<rect x="${xx}" y="${yy}" width="6" height="8" fill="${c}" opacity="${(.5 + r() * .5).toFixed(2)}"/>`;
  });
  return h + '</svg>';
}
const president = `<svg class="hero" viewBox="76 170 360 342" style="overflow:visible"><path d="M96 530C98 400 160 366 256 366S414 400 416 530z" fill="#080618" stroke="#ff8fd0" stroke-width="5"/><path d="M222 320h68v62q-34 24-68 0z" fill="#e9b48c"/><path d="M204 378L256 402L308 378L300 360Q256 388 212 360z" fill="#fff"/><ellipse cx="180" cy="274" rx="15" ry="22" fill="#e9b48c"/><ellipse cx="332" cy="274" rx="15" ry="22" fill="#e9b48c"/><path d="M180 268C176 168 336 168 332 268C332 318 306 344 256 344S180 318 180 268z" fill="#080618" stroke="#35e6ff" stroke-width="5"/><path d="M150 400L352 530" stroke="#e2a52e" stroke-width="30"/><path d="M150 400L352 530" stroke="#d8322c" stroke-width="11"/></svg>`;
const phone = `<svg viewBox="0 0 160 120"><path d="M34 112L46 58H114L126 112Z" fill="#b3262b"/><path d="M34 112h92v6H34z" fill="#7d171c"/><circle cx="80" cy="84" r="20" fill="#fbf6e9"/><circle cx="80" cy="84" r="7" fill="#b3262b"/><g fill="#7d171c">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${(80 + 14 * Math.cos(i * .785)).toFixed(1)}" cy="${(84 + 14 * Math.sin(i * .785)).toFixed(1)}" r="2.6"/>`).join('')}</g><path d="M18 54Q14 22 80 22T142 54Q142 62 132 62H116Q110 62 110 54Q110 46 80 46T50 54Q50 62 44 62H28Q18 62 18 54Z" fill="#d0343a"/></svg>`;
function tower(c, on) { let h = `<svg viewBox="0 0 46 54"><rect x="11" y="8" width="24" height="50" fill="#1b1350" stroke="${on ? c : '#555'}" stroke-width="2.5"/>`; for (let y = 14; y < 50; y += 9) h += `<rect x="16" y="${y}" width="5" height="5" fill="${on ? c : '#444'}"/><rect x="25" y="${y}" width="5" height="5" fill="${on ? c : '#444'}"/>`; return h + '</svg>'; }
window.ZArt = { map, dial, win, city, president, phone, tower };
})();
