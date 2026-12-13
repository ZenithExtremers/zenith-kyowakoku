'use strict';
// ===================== ボンボール =====================
const W = 400, H = 760;
const BL = 12, BR = 388, BT = 150, BB = 650; // 盤面の範囲
const LX = 200, LY = 172; // 発射口
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
let K = 1;
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const s = Math.min(innerWidth / W, innerHeight / H);
  cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px';
  cv.width = Math.round(W * s * dpr); cv.height = Math.round(H * s * dpr);
  K = s * dpr;
}
addEventListener('resize', resize); resize();

const FONT = '"Hiragino Maru Gothic ProN","Hiragino Sans","Noto Sans JP",system-ui,sans-serif';
const rand = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ===================== データ =====================
const MEMBERS = {
  boyo: { name: 'ボヨ', hp: 30, ring: '#ffcf33', bg: '#7ec8ff', rest: 0.8, desc: 'よく跳ねる。基本の仲間' },
  ganko: { name: 'ガンコ', hp: 40, ring: '#8a8a8a', bg: '#d7d7d7', rest: 0.42, desc: '重く、ピンを砕きながら進む' },
  chibi: { name: 'チビーズ', hp: 25, ring: '#ff7eb6', bg: '#ffe0ef', rest: 0.62, desc: '当たると3つに分裂する' },
  dokan: { name: 'ドカン', hp: 28, ring: '#ff5a5f', bg: '#ffb199', rest: 0.62, desc: '落ちる直前に爆発して、周りのピンを吹き飛ばす' },
  naosu: { name: 'ナオス', hp: 28, ring: '#4caf50', bg: '#e8f5e9', rest: 0.62, desc: '当てたピンの数だけ仲間を回復する' },
  biriri: { name: 'ビリリ', hp: 26, ring: '#c6e000', bg: '#3a4a14', rest: 0.62, desc: '電撃が近くのピンに連鎖する' },
  hieru: { name: 'ヒエル', hp: 27, ring: '#7fd6ee', bg: '#e4fbff', rest: 0.62, desc: 'ピンを凍らせ、次のターンにそのピンのダメージを2倍にする' },
  gurun: { name: 'グルン', hp: 28, ring: '#ff9800', bg: '#fff3e0', rest: 0.72, desc: '壁に当たるたびにダメージが上がる' },
  kirari: { name: 'キラリ', hp: 25, ring: '#ffd700', bg: '#fffde7', rest: 0.62, desc: '当てたピンを金ピンに変える' },
};
const ALL_IDS = Object.keys(MEMBERS);
const START_UNLOCK = ['boyo', 'ganko', 'chibi', 'dokan'];
const UNLOCK_ORDER = ['biriri', 'hieru', 'naosu', 'gurun', 'kirari'];

const COMBO_LIST = [
  ['dokan', 'biriri', '雷爆', '盤面全体に電撃', 'thunder'],
  ['chibi', 'ganko', '岩の雨', '小さい岩が大量に降る', 'rockrain'],
  ['hieru', 'boyo', 'スケートリンク', 'ボールが止まらずに滑り続ける', 'skate'],
  ['boyo', 'ganko', 'ボヨンハンマー', 'ぶつかった所のピンをまとめて砕く', 'smash'],
  ['boyo', 'chibi', 'ボヨボヨ大家族', '2人とも3つに分裂する', 'split'],
  ['boyo', 'dokan', 'バウンドボム', '盤面に爆弾ピンが5つ増える', 'bombs'],
  ['boyo', 'naosu', 'にこにこ休憩', '仲間全員を大きく回復', 'healrain'],
  ['boyo', 'biriri', 'ピカピカダンス', '稲妻がピンを15本つらぬく', 'zigzag'],
  ['ganko', 'dokan', '大噴火', '超巨大な爆発', 'bigboom'],
  ['ganko', 'naosu', '岩の城', '次の敵の攻撃を1回防ぐ', 'fortify'],
  ['ganko', 'biriri', '避雷岩', '稲妻がピンを15本つらぬく', 'zigzag'],
  ['ganko', 'hieru', '氷河', 'すべてのピンを凍らせる', 'freezeall'],
  ['chibi', 'dokan', 'ねずみ花火', '小さな爆発が8回起こる', 'firecracker'],
  ['chibi', 'naosu', 'ちびナース', '仲間全員を大きく回復', 'healrain'],
  ['chibi', 'biriri', 'ビリビリ三兄弟', '2人とも3つに分裂する', 'split'],
  ['chibi', 'hieru', 'かき氷', 'すべてのピンを凍らせる', 'freezeall'],
  ['dokan', 'naosu', '生き返り花火', '倒れた仲間が起き上がり、全員少し回復', 'revive'],
  ['dokan', 'hieru', '冷凍爆弾', '凍らせてから大爆発', 'freezeboom'],
  ['naosu', 'biriri', '電気マッサージ', '回復しながら盤面全体に電撃', 'healzap'],
  ['naosu', 'hieru', '冷えピタ', '次の敵の攻撃を1回防ぐ', 'fortify'],
  ['biriri', 'hieru', '超電導', '全ピンを凍らせて電撃を流す', 'superconduct'],
  ['gurun', 'boyo', 'ボヨン大回転', 'ボールが止まらずに滑り続ける', 'skate'],
  ['gurun', 'ganko', '岩石竜巻', 'ぶつかった所のピンをまとめて砕く', 'smash'],
  ['gurun', 'chibi', 'ちびちびメリーゴーランド', '2人とも3つに分裂する', 'split'],
  ['gurun', 'dokan', '回転花火', '小さな爆発が8回起こる', 'firecracker'],
  ['gurun', 'naosu', 'ぐるぐる回復', '仲間全員を大きく回復', 'healrain'],
  ['gurun', 'biriri', '電磁タービン', '盤面全体に電撃', 'thunder'],
  ['gurun', 'hieru', 'ブリザード', 'すべてのピンを凍らせる', 'freezeall'],
  ['gurun', 'kirari', 'ゴールドスピン', 'ピン8本が金ピンになる', 'goldrush'],
  ['kirari', 'boyo', 'キラキラボヨン', 'ピン8本が金ピンになる', 'goldrush'],
  ['kirari', 'ganko', '金鉱掘り', 'ぶつかった所のピンをまとめて砕く', 'smash'],
  ['kirari', 'chibi', 'キラキラ三つ子', '2人とも3つに分裂する', 'split'],
  ['kirari', 'dokan', '黄金花火', '小さな爆発が8回起こる', 'firecracker'],
  ['kirari', 'naosu', '天使のひかり', '仲間全員を大きく回復', 'healrain'],
  ['kirari', 'biriri', 'ゴールドサンダー', '盤面全体に電撃', 'thunder'],
  ['kirari', 'hieru', 'ダイヤモンドダスト', 'すべてのピンを凍らせる', 'freezeall'],
];
const comboKey = (a, b) => [a, b].sort().join('+');
const COMBOS = {};
COMBO_LIST.forEach(c => COMBOS[comboKey(c[0], c[1])] = { a: c[0], b: c[1], name: c[2], desc: c[3], fx: c[4] });

const ENEMIES = [
  { name: 'プニスライム', color: '#7bd88f', hp: 38, atk: 5, trait: null },
  { name: 'カチカチガメ', color: '#a1887f', hp: 44, atk: 4, trait: 'armor' },
  { name: 'バタコウモリ', color: '#9575cd', hp: 30, atk: 4, trait: 'double' },
  { name: 'ムキムキノコ', color: '#ef5350', hp: 40, atk: 4, trait: 'grow' },
  { name: 'ヌリカベ', color: '#90a4ae', hp: 50, atk: 5, trait: 'walls' },
  { name: 'ゾンビダマ', color: '#9ccc65', hp: 42, atk: 5, trait: 'heal' },
];
const BOSSES = [
  { name: 'ピンボール大王', color: '#ab47bc', hp: 270, atk: 7, trait: 'walls', boss: true },
  { name: 'ドクロだるま', color: '#ef6c00', hp: 300, atk: 6, trait: 'grow', boss: true },
];
const TRAIT_TXT = { armor: 'かたい（ダメージ-3）', double: '2人を攻撃', grow: '攻撃がだんだん強くなる', walls: '壁ピンを増やす', heal: '毎ターン回復' };

// ===================== セーブ =====================
const SAVE_KEY = 'bonball-save-v1';
let save = { unlocked: START_UNLOCK.slice(), xp: {}, dex: {}, best: 0, runs: 0, clears: 0, mute: false, run: null };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) save = Object.assign(save, s); } catch (e) {}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
const lvOf = id => Math.min(20, 1 + Math.floor((save.xp[id] || 0) / 6));

// ===================== 音 =====================
let AC = null;
function ac() {
  if (save.mute) return null;
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function tone(f1, f2, dur, type = 'sine', vol = 0.12, delay = 0) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.2, freq = 800, delay = 0) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(); s.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(a.destination); s.start(t);
}
const VOICES = {
  boyo: () => { tone(500, 950, 0.08, 'sine', 0.14); tone(800, 420, 0.1, 'sine', 0.12, 0.08); },
  ganko: () => { tone(150, 90, 0.14, 'sawtooth', 0.08); },
  chibi: () => { tone(1100, 1400, 0.05, 'triangle', 0.1); tone(1250, 1550, 0.05, 'triangle', 0.1, 0.06); tone(1000, 1300, 0.05, 'triangle', 0.1, 0.12); },
  dokan: () => { tone(220, 70, 0.15, 'square', 0.07); noise(0.12, 0.12, 600); },
  naosu: () => { tone(520, 720, 0.22, 'sine', 0.1); },
  biriri: () => { tone(900, 300, 0.05, 'square', 0.06); tone(1000, 250, 0.05, 'square', 0.06, 0.06); },
  hieru: () => { tone(1300, 700, 0.12, 'triangle', 0.06); },
  gurun: () => { tone(300, 800, 0.09, 'sawtooth', 0.06); tone(800, 300, 0.09, 'sawtooth', 0.06, 0.09); },
  kirari: () => { tone(1500, 2200, 0.08, 'sine', 0.09); tone(2000, 2000, 0.12, 'sine', 0.06, 0.08); },
};
const voice = id => { const v = VOICES[id]; if (v) v(); };
const sfx = {
  pin: t => tone(t === 'g' ? 1400 : t === 'h' ? 900 : 700 + Math.random() * 200, 500, 0.04, 'triangle', 0.05),
  boom: () => { noise(0.4, 0.3, 500); tone(120, 40, 0.3, 'sine', 0.2); },
  zap: () => { tone(1800, 200, 0.2, 'sawtooth', 0.05); noise(0.15, 0.08, 3000); },
  hit: () => { tone(200, 60, 0.2, 'square', 0.1); noise(0.15, 0.15, 900); },
  ouch: () => { tone(400, 150, 0.2, 'sawtooth', 0.08); },
  heal: () => { tone(600, 900, 0.15, 'sine', 0.08); tone(900, 1200, 0.15, 'sine', 0.08, 0.1); },
  fire: () => tone(300, 600, 0.08, 'triangle', 0.08),
  combo: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.15, 'square', 0.06, i * 0.07)); },
  win: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, 0.2, 'triangle', 0.1, i * 0.1)); },
  lose: () => { [400, 300, 200, 120].forEach((f, i) => tone(f, f * 0.9, 0.25, 'triangle', 0.1, i * 0.18)); },
  tap: () => tone(800, 900, 0.04, 'sine', 0.06),
};

// ===================== 描画ヘルパー =====================
function circ(x, y, r, fill, stroke, lw) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); } }
function ell(x, y, rx, ry, fill, stroke, lw) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); } }
function ln(pts, stroke, lw, close, fill) {
  ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  if (close) ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function qd(x0, y0, cx, cy, x1, y1, stroke, lw, fill) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke(); }
function rr(x, y, w, h, r, fill, stroke, lw) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); }
}
function txt(s, x, y, size, color, align = 'center', weight = 800, stroke) {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (stroke) { ctx.lineWidth = Math.max(3, size / 5); ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function wrap(s, x, y, maxW, size, color, lh, align = 'center') {
  ctx.font = `700 ${size}px ${FONT}`;
  const lines = []; let cur = '';
  for (const ch of s) { if (ctx.measureText(cur + ch).width > maxW) { lines.push(cur); cur = ch; } else cur += ch; }
  if (cur) lines.push(cur);
  lines.forEach((l, i) => txt(l, x, y + i * lh, size, color, align, 700));
  return lines.length;
}
// 目（くるくる）
function spiral(x, y, r) { ctx.beginPath(); for (let a = 0; a < 12; a += 0.3) { const rr2 = r * a / 12; ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } ctx.strokeStyle = '#222'; ctx.lineWidth = 5; ctx.stroke(); }
function xeye(x, y, s) { ln([x - s, y - s, x + s, y + s], '#222', 6); ln([x + s, y - s, x - s, y + s], '#222', 6); }

// キャラの中身（100単位の座標、枠の中）
function charArt(id, hit) {
  const K6 = '#222';
  switch (id) {
    case 'boyo':
      ell(0, 95, 70, 45, '#f2b705', K6, 6);
      circ(0, 8, 64, '#ffd23f', K6, 6);
      qd(0, -56, -8, -88, 22, -98, K6, 6);
      if (hit) { spiral(-24, 2, 15); spiral(24, 2, 15); ell(0, 40, 10, 12, '#c0392b', K6, 5); }
      else { ell(-24, 2, 9, 12, K6); ell(24, 2, 9, 12, K6); circ(-21, -3, 4, '#fff'); circ(27, -3, 4, '#fff'); ctx.beginPath(); ctx.moveTo(-24, 30); ctx.quadraticCurveTo(0, 58, 24, 30); ctx.closePath(); ctx.fillStyle = '#c0392b'; ctx.fill(); ctx.strokeStyle = K6; ctx.lineWidth = 5; ctx.stroke(); }
      ell(-44, 24, 11, 7, 'rgba(255,120,150,.8)'); ell(44, 24, 11, 7, 'rgba(255,120,150,.8)');
      break;
    case 'ganko':
      ell(0, 95, 72, 45, '#7d7d7d', K6, 6);
      ln([-66, 8, -56, -36, -24, -58, 22, -60, 56, -34, 68, 10, 58, 50, 22, 72, -26, 72, -58, 48], K6, 6, true, '#9e9e9e');
      ln([-42, -40, -32, -32], '#6e6e6e', 5); ln([34, 50, 48, 44], '#6e6e6e', 5);
      ln([-48, -20, -12, -8], K6, 14); ln([48, -20, 12, -8], K6, 14);
      circ(-24, 8, 8, K6); circ(24, 8, 8, K6);
      if (hit) { rr(-26, 30, 52, 20, 5, '#fff', K6, 5); for (let i = -13; i <= 13; i += 13) ln([i, 30, i, 50], K6, 3); ln([-26, 40, 26, 40], K6, 3); }
      else qd(-24, 46, 0, 34, 24, 46, K6, 7);
      break;
    case 'chibi':
      ell(0, 98, 70, 40, '#f06292', K6, 6);
      [[-34, 18], [34, 18], [0, -14]].forEach(([x, y], i) => {
        circ(x, y, 38, i === 2 ? '#ffa6c9' : '#ff8cbc', K6, 5);
        if (hit) { circ(x - 12, y - 2, 5, K6); circ(x + 12, y - 2, 5, K6); circ(x, y + 16, 6, K6); }
        else { circ(x - 12, y - 2, 5, K6); circ(x + 12, y - 2, 5, K6); qd(x - 10, y + 12, x, y + 22, x + 10, y + 12, K6, 4); }
      });
      break;
    case 'chibi1':
      ell(0, 98, 60, 38, '#f06292', K6, 6);
      circ(0, 10, 62, '#ff8cbc', K6, 6);
      qd(-34, -2, -24, -16, -14, -2, K6, 6); qd(14, -2, 24, -16, 34, -2, K6, 6);
      ctx.beginPath(); ctx.moveTo(-26, 24); ctx.quadraticCurveTo(0, 60, 26, 24); ctx.closePath(); ctx.fillStyle = '#c2185b'; ctx.fill(); ctx.strokeStyle = K6; ctx.lineWidth = 5; ctx.stroke();
      break;
    case 'dokan':
      ell(0, 95, 70, 45, '#333', '#000', 6);
      circ(0, 10, 64, '#2b2b2b', '#000', 6);
      rr(-16, -66, 32, 18, 4, '#777', '#000', 5);
      qd(0, -66, 18, -88, -4, -98, '#c97a2a', 7);
      ln([-6, -100, 4, -114, 8, -100, 20, -106, 10, -94], '#ffcc00', 4, true, hit ? '#ff5722' : '#ffcc00');
      ell(-30, -26, 12, 7, '#555');
      if (hit) { circ(-24, 6, 15, '#fff', '#000', 3); circ(24, 6, 15, '#fff', '#000', 3); circ(-24, 6, 6, '#ff3b3b'); circ(24, 6, 6, '#ff3b3b'); ell(0, 42, 14, 12, '#000', '#fff', 4); }
      else { ln([-44, -14, -12, -2], '#ff7b29', 8); ln([44, -14, 12, -2], '#ff7b29', 8); circ(-24, 10, 11, '#ff3b3b'); circ(24, 10, 11, '#ff3b3b'); circ(-24, 10, 4, '#fff'); circ(24, 10, 4, '#fff'); ln([-26, 42, -17, 35, -8, 42, 1, 35, 10, 42, 19, 35, 28, 42], '#fff', 5); }
      break;
    case 'naosu':
      ell(0, 95, 70, 45, '#c8e6c9', K6, 6);
      circ(0, 8, 64, '#ffffff', K6, 6);
      rr(-8, -46, 16, 40, 3, '#43a047'); rr(-20, -34, 40, 16, 3, '#43a047');
      if (hit) { circ(-24, 12, 7, K6); circ(24, 12, 7, K6); circ(0, 40, 7, K6); }
      else { qd(-34, 12, -24, 4, -14, 12, K6, 5); qd(14, 12, 24, 4, 34, 12, K6, 5); qd(-12, 36, 0, 46, 12, 36, K6, 5); }
      ell(-42, 26, 10, 6, 'rgba(255,150,170,.7)'); ell(42, 26, 10, 6, 'rgba(255,150,170,.7)');
      break;
    case 'biriri':
      ell(0, 95, 70, 45, '#9ccc00', K6, 6);
      ln([-56, -20, -60, -60, -34, -44, -26, -82, -6, -52, 8, -88, 22, -52, 40, -80, 44, -42, 66, -54, 58, -14], K6, 6, true, '#c6e000');
      circ(0, 14, 58, '#c6e000', K6, 6);
      if (hit) { ln([-36, 0, -16, 8, -36, 16], K6, 6); ln([36, 0, 16, 8, 36, 16], K6, 6); }
      else { circ(-22, 6, 13, '#fff', K6, 4); circ(22, 6, 13, '#fff', K6, 4); circ(-22, 6, 4, K6); circ(22, 6, 4, K6); }
      ln([-24, 40, -14, 32, -4, 42, 6, 32, 16, 42, 26, 34], K6, 5);
      ln([60, 10, 76, 20, 66, 24, 82, 36], '#ffeb3b', hit ? 6 : 4); ln([-60, 10, -76, 20, -66, 24, -82, 36], '#ffeb3b', hit ? 6 : 4);
      break;
    case 'hieru':
      ell(0, 95, 70, 45, '#7fd6ee', K6, 6);
      circ(0, 8, 64, '#bdf2ff', K6, 6);
      ln([-34, -36, -20, -20, -12, -44], '#fff', 6); ln([24, -44, 18, -26], '#fff', 6);
      ln([-34, 6, -14, 6], K6, 7); ln([14, 6, 34, 6], K6, 7);
      ln([-8, 32, 8, 32], K6, 5);
      if (hit) { ctx.beginPath(); ctx.moveTo(46, -12); ctx.quadraticCurveTo(54, 4, 46, 8); ctx.quadraticCurveTo(38, 4, 46, -12); ctx.fillStyle = '#4fc3f7'; ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(-70, 50); ctx.quadraticCurveTo(0, 82, 70, 50); ctx.lineTo(66, 76); ctx.quadraticCurveTo(0, 104, -66, 76); ctx.closePath(); ctx.fillStyle = '#e53935'; ctx.fill(); ctx.strokeStyle = K6; ctx.lineWidth = 5; ctx.stroke();
      rr(34, 66, 22, 40, 5, '#e53935', K6, 5);
      break;
    case 'gurun':
      ell(0, 95, 70, 45, '#f57c00', K6, 6);
      circ(0, 8, 64, '#ffb74d', K6, 6);
      ctx.beginPath(); for (let a = 0; a < 14; a += 0.25) { const r2 = 3 + a * 3.4; ctx.lineTo(Math.cos(a) * r2, -26 + Math.sin(a) * r2 * 0.5); } ctx.strokeStyle = '#e65100'; ctx.lineWidth = 4; ctx.stroke();
      rr(-64, -16, 128, 14, 6, '#e53935', K6, 4);
      if (hit) { spiral(-22, 18, 12); spiral(22, 18, 12); }
      else { circ(-22, 16, 8, K6); circ(22, 16, 8, K6); circ(-19, 13, 3, '#fff'); circ(25, 13, 3, '#fff'); }
      ctx.beginPath(); ctx.moveTo(-30, 38); ctx.quadraticCurveTo(0, 66, 30, 38); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = K6; ctx.lineWidth = 5; ctx.stroke();
      break;
    case 'kirari':
      ell(0, 95, 70, 45, '#ffe082', K6, 6);
      circ(0, 8, 64, '#fff8d6', K6, 6);
      ln([-30, -50, -22, -76, -8, -56, 0, -82, 8, -56, 22, -76, 30, -50], K6, 5, true, '#ffd700');
      const star = (x, y, s, c) => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r2 = i % 2 ? s * 0.45 : s; ctx.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2); } ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = K6; ctx.lineWidth = 3; ctx.stroke(); };
      star(-22, 6, hit ? 18 : 14, '#ffc107'); star(22, 6, hit ? 18 : 14, '#ffc107');
      qd(-14, 36, 0, 48, 14, 36, K6, 5);
      if (hit) { star(-52, -30, 9, '#fff59d'); star(52, -34, 9, '#fff59d'); }
      break;
  }
}
// 丸枠のキャラアイコン
function drawIcon(id, x, y, r, o = {}) {
  const m = MEMBERS[id === 'chibi1' ? 'chibi' : id];
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
  if (o.glow) { ctx.shadowColor = o.glowColor || '#fff59d'; ctx.shadowBlur = r * 0.9; circ(0, 0, r * 1.08, o.glowColor || '#fff59d'); ctx.shadowBlur = 0; }
  const s = r / 112; ctx.scale(s, s);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 100, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = m.bg; ctx.fillRect(-100, -100, 200, 200);
  ctx.translate(0, 12); ctx.scale(0.92, 0.92);
  charArt(id, o.hit);
  ctx.restore();
  circ(0, 0, 100, null, m.ring, 13); circ(0, 0, 107, null, '#222', 4);
  if (o.hurt && !o.ko) { ctx.save(); ctx.translate(-48, -48); ctx.rotate(-0.6); rr(-34, -11, 68, 22, 8, '#ffcc9a', '#8d6e63', 3); rr(-10, -11, 20, 22, 2, '#ffe0c2'); ctx.restore(); }
  if (o.ko) { circ(0, 0, 100, 'rgba(30,30,40,.6)'); xeye(0, 0, 36); }
  ctx.restore();
}

// ===================== 状態 =====================
let scene = 'title';
let run = null;      // 冒険の状態
let B = null;        // 戦闘の状態
let ui = [];         // ボタン
let floats = [], fx = [];
let toast = null;
let sel = [];        // 出発メンバー選択
let dexTab = 0, dexPick = null;
let rewardOpts = [], rewardTitle = '';
let resultInfo = null;
let swapPick = -1;
let t0 = performance.now(), T = 0;

function btn(x, y, w, h, label, cb, o = {}) { ui.push({ x, y, w, h, cb });
  rr(x, y + 4, w, h, 14, 'rgba(0,0,0,.35)');
  rr(x, y, w, h, 14, o.color || '#ffd23f', '#222', 3);
  txt(label, x + w / 2, y + h / 2 + 1, o.size || 20, o.tc || '#222');
}
function addFloat(x, y, s, c = '#fff', size = 16, life = 0.9) { floats.push({ x, y, s, c, size, t: 0, life }); }
function showToast(s, life = 1.6) { toast = { s, t: 0, life }; }

// ===================== 冒険 =====================
function memMaxHp(m) { return MEMBERS[m.id].hp + lvOf(m.id) * 2 + m.bonus * 3; }
function memPower(m) { return 2 + lvOf(m.id) * 0.4 + m.bonus * 1; }
function newMember(id) { const m = { id, bonus: 0, hp: 0 }; m.hp = memMaxHp(m); return m; }

function genMap() {
  const rows = [];
  for (let r = 0; r < 8; r++) {
    const n = r === 0 ? 3 : r === 7 ? 3 : ri(2, 4);
    const nodes = [];
    for (let i = 0; i < n; i++) {
      let type = 'battle';
      if (r === 7) type = 'rest';
      else if (r > 0) {
        const p = Math.random();
        if (p < 0.45) type = 'battle'; else if (p < 0.62 && r >= 2) type = 'elite'; else if (p < 0.8) type = 'treasure'; else if (p < 0.92) type = 'rest'; else type = 'battle';
      }
      nodes.push({ x: Math.round(70 + 260 * (n === 1 ? 0.5 : i / (n - 1)) + rand(-14, 14)), y: 584 - r * 55, type, next: [] });
    }
    rows.push(nodes);
  }
  rows.push([{ x: 200, y: 584 - 8 * 55 - 4, type: 'boss', next: [] }]);
  for (let r = 0; r < 8; r++) {
    const a = rows[r], b = rows[r + 1];
    a.forEach((nd, i) => {
      const f = a.length === 1 ? 0.5 : i / (a.length - 1);
      const j = Math.round(f * (b.length - 1));
      nd.next.push(j);
      if (Math.random() < 0.45) { const k = clamp(j + (Math.random() < 0.5 ? -1 : 1), 0, b.length - 1); if (!nd.next.includes(k)) nd.next.push(k); }
    });
    b.forEach((_, j) => {
      if (!a.some(nd => nd.next.includes(j))) {
        let best = 0, bd = 1e9; a.forEach((nd, i) => { const d = Math.abs(nd.x - b[j].x); if (d < bd) { bd = d; best = i; } });
        a[best].next.push(j);
      }
    });
  }
  return rows;
}

function startRun(ids) {
  run = { party: ids.map(newMember), map: genMap(), pos: null, mods: { g: 0, h: 0, b: 0 }, loop: 0, floors: 0, newDex: 0 };
  save.runs++; saveRun(); scene = 'map';
}
function saveRun() { save.run = run; persist(); }
function availableNodes() {
  if (!run.pos) return run.map[0].map((_, i) => [0, i]);
  const [r, i] = run.pos; const nd = run.map[r][i];
  if (r + 1 >= run.map.length) return [];
  return nd.next.map(j => [r + 1, j]);
}
function enterNode(r, i) {
  run.pos = [r, i];
  const nd = run.map[r][i];
  sfx.tap();
  if (nd.type === 'battle' || nd.type === 'elite' || nd.type === 'boss') startBattle(nd.type, r);
  else if (nd.type === 'treasure') { run.floors++; makeRewards('treasure'); saveRun(); scene = 'reward'; }
  else if (nd.type === 'rest') { run.floors++; saveRun(); scene = 'rest'; }
}

function makeRewards(kind) {
  const opts = [];
  const pool = save.unlocked.filter(id => !run.party.some(m => m.id === id));
  if (pool.length && run.party.length < 5) opts.push({ t: 'recruit', id: pick(pool) });
  const alive = run.party;
  const upTarget = pick(alive);
  opts.push({ t: 'up', idx: run.party.indexOf(upTarget), n: kind === 'elite' || kind === 'boss' ? 2 : 1 });
  const pm = pick(['g', 'h', 'b']);
  opts.push({ t: 'pin', k: pm });
  opts.push({ t: 'heal' });
  const other = pick(run.party.filter(m => m !== upTarget)) ;
  if (other) opts.push({ t: 'up', idx: run.party.indexOf(other), n: 1 });
  // 3つにしぼる（仲間がいれば必ず入れる）
  const first = opts[0].t === 'recruit' ? [opts.shift()] : [];
  rewardOpts = first.concat(shuffle(opts)).slice(0, 3);
  rewardTitle = kind === 'treasure' ? '宝箱！ 1つ選ぼう' : '勝利！ 報酬を1つ選ぼう';
}
function rewardLabel(o) {
  if (o.t === 'recruit') return { title: `${MEMBERS[o.id].name}が仲間になる`, sub: MEMBERS[o.id].desc, icon: o.id };
  if (o.t === 'up') { const m = run.party[o.idx]; return { title: `${MEMBERS[m.id].name}を強化 +${o.n}`, sub: 'ダメージと体力が上がる', icon: m.id }; }
  if (o.t === 'pin') return { title: { g: '金ピン +2', h: '緑ピン +2', b: '爆弾ピン +1' }[o.k], sub: { g: '会心！ ダメージ3倍のピンが増える', h: '当てると仲間を回復するピンが増える', b: '当てると周りを吹き飛ばすピンが増える' }[o.k], pin: o.k };
  if (o.t === 'heal') return { title: 'みんなで休む', sub: '全員の体力を40%回復', pin: 'heal' };
}
function takeReward(o) {
  sfx.heal();
  if (o.t === 'recruit') run.party.push(newMember(o.id));
  else if (o.t === 'up') { const m = run.party[o.idx]; const before = memMaxHp(m); m.bonus += o.n; m.hp += memMaxHp(m) - before; }
  else if (o.t === 'pin') run.mods[o.k] += o.k === 'b' ? 1 : 2;
  else if (o.t === 'heal') run.party.forEach(m => m.hp = Math.min(memMaxHp(m), m.hp + Math.ceil(memMaxHp(m) * 0.4)));
  afterNode();
}
function afterNode() {
  const [r] = run.pos;
  if (run.map[r][run.pos[1]].type === 'boss') return;
  saveRun(); scene = 'map';
}

function endRun(cleared) {
  // 冒険が終わるたびに仲間が増える
  let unlockedNew = null;
  const next = UNLOCK_ORDER.find(id => !save.unlocked.includes(id));
  if (next && !run.unlockGiven) { save.unlocked.push(next); unlockedNew = next; run.unlockGiven = true; }
  if (cleared && run.loop === 0) save.clears++;
  save.best = Math.max(save.best, run.floors);
  resultInfo = { cleared, unlockedNew, floors: run.floors, loop: run.loop, newDex: run.newDex };
  save.run = null;
  persist();
  scene = 'result';
}
function goEndless() {
  run.loop++; run.map = genMap(); run.pos = null;
  run.party.forEach(m => { if (m.hp <= 0) m.hp = 1; m.hp = Math.min(memMaxHp(m), m.hp + Math.ceil(memMaxHp(m) * 0.5)); });
  saveRun(); scene = 'map';
  showToast(`エンドレス ${run.loop}周目！ 敵が強くなった`);
}

// ===================== 戦闘 =====================
function makeEnemy(type, row) {
  const diff = 1 + run.loop * 0.6;
  let base = type === 'boss' ? pick(BOSSES) : pick(ENEMIES);
  const e = Object.assign({}, base);
  const elite = type === 'elite';
  e.maxhp = Math.round(base.hp * 3.6 * (base.boss ? 1 : 1 + row * 0.14) * diff * (elite ? 1.6 : 1));
  e.hp = e.maxhp;
  e.atk = Math.round(base.atk * (1 + row * 0.12) * (1 + run.loop * 0.35) * (elite ? 1.3 : 1));
  e.armor = base.trait === 'armor' ? 3 + run.loop * 2 : 0;
  if (elite) e.name = 'つよい' + e.name;
  e.elite = elite; e.shake = 0; e.flash = 0; e.turns = 0;
  return e;
}
function genPins() {
  const pins = [], walls = [];
  const layout = ri(0, 2);
  const cols = 7, rows = 9;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols + (r % 2 ? -1 : 0); c++) {
      let x = 50 + c * 50 + (r % 2 ? 25 : 0), y = 245 + r * 41;
      if (layout === 1) x += Math.sin(r * 0.9) * 14;
      if (layout === 2 && Math.abs(x - 200) < 40 && r > 2 && r < 7) continue;
      if (Math.random() < 0.22) continue;
      pins.push({ x: x + rand(-5, 5), y: y + rand(-4, 4), r: 8, type: 'n', dead: false, frozen: false, fz: 0, flash: 0 });
    }
  }
  const assign = (t, n) => { const c = shuffle(pins.filter(p => p.type === 'n')); for (let i = 0; i < n && i < c.length; i++) c[i].type = t; };
  assign('g', 3 + run.mods.g); assign('h', 2 + run.mods.h); assign('b', 1 + run.mods.b);
  const nw = ri(1, 3);
  for (let i = 0; i < nw; i++) addWall(walls);
  return { pins, walls };
}
function addWall(walls) {
  const x = rand(70, 330), y = rand(300, 580), a = rand(-0.5, 0.5), L = rand(40, 64);
  walls.push({ x1: x - Math.cos(a) * L / 2, y1: y - Math.sin(a) * L / 2, x2: x + Math.cos(a) * L / 2, y2: y + Math.sin(a) * L / 2 });
}
function startBattle(type, row) {
  const { pins, walls } = genPins();
  B = { enemy: makeEnemy(type, row), type, pins, walls, balls: [], rocks: [], turn: 1, ptr: firstAlive(0), phase: 'aim', aim: null, shot: null, shield: false, skate: 0, cutin: null, timer: 0, lvups: [], dmgShow: null, ballId: 0 };
  scene = 'battle';
  if (B.enemy.boss) showToast('ボス戦！ ' + B.enemy.name);
}
function firstAlive(from) {
  const n = run.party.length;
  for (let k = 0; k < n; k++) { const i = (from + k) % n; if (run.party[i].hp > 0) return i; }
  return -1;
}
const isCoop = () => B.turn % 3 === 0 && run.party.filter(m => m.hp > 0).length >= 2;
function shooters() {
  const a = B.ptr; if (a < 0) return [];
  if (isCoop()) { const b = firstAlive(a + 1); if (b !== a) return [a, b]; }
  return [a];
}
function predictedTarget() { const s = shooters(); return firstAlive(s[s.length - 1] + 1); }

function makeBall(idx, x, y, vx, vy, small) {
  const m = run.party[idx];
  const hurt = m.hp < memMaxHp(m) * 0.5;
  return { id: ++B.ballId, idx, mid: m.id, x, y, vx, vy, r: small ? 10 : 15, small, rest: MEMBERS[m.id].rest, power: memPower(m) * (hurt ? 0.6 : 1) * (small ? 0.7 : 1), hurt, acc: 0, rot: 0, hitT: 0, touch: new Set(), healCount: 0, exploded: false, wall: 0, slowT: 0, life: 0, split: small, lastVoice: 0 };
}
function fire(ang) {
  const s = shooters(); if (!s.length) return;
  const sp = 600;
  B.shot = { coop: s.length > 1, total: 0, combo: null, shooters: s };
  B.balls = [];
  if (s.length === 1) B.balls.push(makeBall(s[0], LX, LY, Math.cos(ang) * sp, Math.sin(ang) * sp));
  else {
    B.balls.push(makeBall(s[0], LX - 6, LY, Math.cos(ang - 0.14) * sp, Math.sin(ang - 0.14) * sp));
    B.balls.push(makeBall(s[1], LX + 6, LY, Math.cos(ang + 0.14) * sp, Math.sin(ang + 0.14) * sp));
  }
  B.pins.forEach(p => { p.dead = false; p.hits = 0; });
  B.phase = 'shot'; sfx.fire(); s.forEach(i => voice(run.party[i].id));
}

function hitPin(p, b, mult = 1, quiet = false) {
  if (p.dead) return;
  if (b && p.hits >= 3) return;
  p.hits = (p.hits || 0) + 1;
  let dmg = (b ? b.power + (b.wall || 0) : B.shot.avgPower || 4) * mult;
  let tag = '';
  if (p.type === 'g') { dmg *= 3; tag = '会心!'; }
  if (p.frozen && B.turn > p.fz) { dmg *= 2; p.frozen = false; tag = tag || '×2'; }
  B.shot.total += dmg; if (b) { b.acc += dmg; b.idle = 0; }
  p.flash = 0.25;
  if (!quiet) sfx.pin(p.type);
  addFloat(p.x, p.y - 12, (tag ? tag + ' ' : '') + Math.round(dmg), p.type === 'g' ? '#ffd700' : tag === '×2' ? '#7fd6ee' : '#fff', tag ? 15 : 12, 0.6);
  if (b) {
    b.hitT = 0.3;
    if (T - b.lastVoice > 0.35 && Math.random() < 0.5) { voice(b.mid); b.lastVoice = T; }
    if (b.mid === 'hieru') { p.frozen = true; p.fz = B.turn; }
    if (b.mid === 'kirari' && p.type === 'n') p.type = 'g';
    if (b.mid === 'naosu') b.healCount++;
    if (b.mid === 'biriri' && !quiet) {
      const near = B.pins.filter(q => q !== p && !q.dead && Math.hypot(q.x - p.x, q.y - p.y) < 95).sort((a, c) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(c.x - p.x, c.y - p.y)).slice(0, 2);
      near.forEach(q => { fx.push({ k: 'bolt', x1: p.x, y1: p.y, x2: q.x, y2: q.y, t: 0, life: 0.25 }); hitPin(q, b, 0.5, true); });
    }
  }
  if (p.type === 'h') { healAll(2, true); }
  if (p.type === 'b') { p.dead = true; explode(p.x, p.y, 75, 1, b); }
}
function healAll(n, quiet) {
  run.party.forEach((m, i) => { if (m.hp > 0) m.hp = Math.min(memMaxHp(m), m.hp + n); });
  if (!quiet) sfx.heal();
  addFloat(200, 700, '+' + n + ' 回復', '#7CFC9A', 16, 0.8);
}
function explode(x, y, rad, mult, b, breaks) {
  fx.push({ k: 'boom', x, y, r: rad, t: 0, life: 0.45 });
  sfx.boom();
  B.pins.forEach(q => { if (!q.dead && Math.hypot(q.x - x, q.y - y) < rad) { hitPin(q, b, mult, true); if (breaks || q.type === 'b') q.dead = true; } });
}

// 合体技
function triggerCombo(a, b) {
  const key = comboKey(a.mid, b.mid);
  const c = COMBOS[key]; if (!c) return;
  B.shot.combo = c;
  B.shot.avgPower = (a.power + b.power) / 2;
  const isNew = !save.dex[key];
  save.dex[key] = true; if (isNew) run.newDex++;
  persist();
  B.cutin = { a: a.mid, b: b.mid, name: c.name, desc: c.desc, t: 0, isNew, fx: c.fx, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, balls: [a, b] };
  sfx.combo();
}
function applyCombo(ci) {
  const { fx: f, x, y, balls } = ci;
  const live = () => B.pins.filter(p => !p.dead);
  switch (f) {
    case 'thunder': sfx.zap(); live().forEach(p => { fx.push({ k: 'bolt', x1: p.x + rand(-30, 30), y1: BT, x2: p.x, y2: p.y, t: 0, life: 0.4 }); hitPin(p, null, 0.8, true); }); break;
    case 'rockrain': for (let i = 0; i < 16; i++) B.rocks.push({ x: rand(30, 370), y: BT + 5 - i * 22, vx: rand(-40, 40), vy: rand(100, 200), r: 7 }); break;
    case 'skate': B.skate = 5; break;
    case 'smash': explode(x, y, 130, 2, null, true); break;
    case 'split': balls.forEach(b => splitBall(b)); break;
    case 'bombs': shuffle(live().filter(p => p.type === 'n')).slice(0, 5).forEach(p => { p.type = 'b'; p.flash = 0.5; }); break;
    case 'healrain': run.party.forEach(m => { if (m.hp > 0) m.hp = Math.min(memMaxHp(m), m.hp + Math.ceil(memMaxHp(m) * 0.3)); }); sfx.heal(); addFloat(200, 700, '全員回復！', '#7CFC9A', 20, 1.2); break;
    case 'zigzag': { sfx.zap(); const ps = shuffle(live()).slice(0, 15); let px = x, py = y; ps.forEach(p => { fx.push({ k: 'bolt', x1: px, y1: py, x2: p.x, y2: p.y, t: 0, life: 0.5 }); px = p.x; py = p.y; hitPin(p, null, 1.2, true); }); break; }
    case 'bigboom': explode(x, y, 220, 1.5, null, true); break;
    case 'fortify': B.shield = true; addFloat(200, 690, '次の攻撃を防ぐ！', '#90caf9', 18, 1.2); break;
    case 'freezeall': live().forEach(p => { p.frozen = true; p.fz = B.turn - 1; }); tone(1500, 600, 0.4, 'triangle', 0.08); break;
    case 'firecracker': shuffle(live()).slice(0, 8).forEach(p => explode(p.x, p.y, 55, 1, null)); break;
    case 'revive': run.party.forEach(m => { const mx = memMaxHp(m); if (m.hp <= 0) m.hp = Math.ceil(mx * 0.3); else m.hp = Math.min(mx, m.hp + Math.ceil(mx * 0.15)); }); sfx.heal(); explode(x, y, 90, 1, null); break;
    case 'freezeboom': live().forEach(p => { p.frozen = true; p.fz = B.turn - 1; }); explode(x, y, 150, 1, null); break;
    case 'healzap': run.party.forEach(m => { if (m.hp > 0) m.hp = Math.min(memMaxHp(m), m.hp + Math.ceil(memMaxHp(m) * 0.2)); }); sfx.zap(); live().forEach(p => { fx.push({ k: 'bolt', x1: p.x, y1: BT, x2: p.x, y2: p.y, t: 0, life: 0.3 }); hitPin(p, null, 0.5, true); }); break;
    case 'superconduct': live().forEach(p => { p.frozen = true; p.fz = B.turn - 1; }); sfx.zap(); live().forEach(p => { fx.push({ k: 'bolt', x1: p.x + rand(-40, 40), y1: BT, x2: p.x, y2: p.y, t: 0, life: 0.4 }); hitPin(p, null, 0.8, true); }); break;
    case 'goldrush': shuffle(live().filter(p => p.type === 'n')).slice(0, 8).forEach(p => { p.type = 'g'; p.flash = 0.5; }); tone(1500, 2400, 0.3, 'sine', 0.08); break;
  }
}
function splitBall(b) {
  if (b.small || !B.balls.includes(b)) return;
  b.small = true; b.split = true; b.r = 10; b.power *= 0.7;
  for (const d of [-1, 1]) {
    const nb = makeBall(b.idx, b.x + d * 8, b.y, b.vx + d * 140, b.vy - 60, true);
    nb.power = b.power; nb.chibiKid = b.mid === 'chibi';
    B.balls.push(nb);
  }
  if (b.mid === 'chibi') { b.chibiKid = true; voice('chibi'); }
}

// 物理
function stepPhysics(dt) {
  const g = B.skate > 0 ? 120 : 900;
  for (const b of B.balls) {
    b.life += dt; b.idle = (b.idle || 0) + dt;
    if (b.idle > 2.2) b.ghost = true;
    b.vy += g * dt;
    if (B.skate > 0) { const sp = Math.hypot(b.vx, b.vy); if (sp < 480) { const k = 480 / Math.max(1, sp); b.vx *= k; b.vy *= k; } }
    b.x += b.vx * dt; b.y += b.vy * dt;
    b.rot += b.vx * dt / b.r;
    // 外壁
    if (b.x < BL + b.r) { b.x = BL + b.r; b.vx = Math.abs(b.vx) * b.rest; wallBounce(b); }
    if (b.x > BR - b.r) { b.x = BR - b.r; b.vx = -Math.abs(b.vx) * b.rest; wallBounce(b); }
    if (b.y < BT + b.r) { b.y = BT + b.r; b.vy = Math.abs(b.vy) * b.rest; }
    // ピン
    const now = new Set();
    for (const p of (b.ghost ? [] : B.pins)) {
      if (p.dead) continue;
      const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy), md = b.r + p.r;
      if (d < md + 1.5) {
        now.add(p);
        if (!b.touch.has(p)) {
          if (b.mid === 'ganko' && !b.small) {
            hitPin(p, b, 1.5); if (p.type !== 'b') p.dead = true;
            b.vx *= 0.88; b.vy *= 0.88; fx.push({ k: 'dust', x: p.x, y: p.y, t: 0, life: 0.35 });
            tone(180, 80, 0.08, 'square', 0.05);
            continue;
          }
          hitPin(p, b, 1);
          if (b.mid === 'chibi' && !b.split) splitBall(b);
        }
        if (d < md && d > 0.001) {
          const nx = dx / d, ny = dy / d;
          b.x = p.x + nx * md; b.y = p.y + ny * md;
          const vn = b.vx * nx + b.vy * ny;
          if (vn < 0) { b.vx -= (1 + b.rest) * vn * nx; b.vy -= (1 + b.rest) * vn * ny; b.vx += rand(-12, 12); }
        }
      }
    }
    b.touch = now;
    // 壁ピン
    for (const w of (b.ghost ? [] : B.walls)) {
      const ex = w.x2 - w.x1, ey = w.y2 - w.y1, L2 = ex * ex + ey * ey;
      const t = clamp(((b.x - w.x1) * ex + (b.y - w.y1) * ey) / L2, 0, 1);
      const cx = w.x1 + ex * t, cy = w.y1 + ey * t;
      const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy), md = b.r + 5;
      if (d < md && d > 0.001) {
        const nx = dx / d, ny = dy / d; b.x = cx + nx * md; b.y = cy + ny * md;
        const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.8 * vn * nx; b.vy -= 1.8 * vn * ny; wallBounce(b, true); }
      }
    }
    const sp = Math.hypot(b.vx, b.vy);
    if (sp > 1100) { b.vx *= 1100 / sp; b.vy *= 1100 / sp; }
    if (sp < 50) { b.slowT += dt; if (b.slowT > 0.8) { b.vx = rand(-200, 200); b.vy = -150; b.slowT = 0; } } else b.slowT = 0;
    // ドカン：落ちる直前に爆発
    if (b.mid === 'dokan' && !b.exploded && !b.small && b.y > BB - 55) { b.exploded = true; explode(b.x, b.y, 100, 1.2, b); }
    if (b.life > 10 && B.skate <= 0) b.y = BB + 100;
  }
  // ボール同士
  for (let i = 0; i < B.balls.length; i++) for (let j = i + 1; j < B.balls.length; j++) {
    const a = B.balls[i], c = B.balls[j];
    const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy), md = a.r + c.r;
    if (d < md && d > 0.001) {
      const nx = dx / d, ny = dy / d, ov = (md - d) / 2;
      a.x -= nx * ov; a.y -= ny * ov; c.x += nx * ov; c.y += ny * ov;
      const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
      if (rv < 0) { a.vx += rv * nx; a.vy += rv * ny; c.vx -= rv * nx; c.vy -= rv * ny; }
      if (B.shot.coop && !B.shot.combo && a.idx !== c.idx && !B.cutin) triggerCombo(a, c);
    }
  }
  // 岩の雨
  for (const k of B.rocks) {
    k.vy += 700 * dt; k.x += k.vx * dt; k.y += k.vy * dt;
    if (k.x < BL + 7 || k.x > BR - 7) k.vx *= -1;
    for (const p of B.pins) { if (!p.dead && k.y > BT && Math.hypot(k.x - p.x, k.y - p.y) < 15) { hitPin(p, null, 1.2, true); if (p.type !== 'b') p.dead = true; tone(200, 90, 0.05, 'square', 0.03); k.vy *= 0.8; } }
  }
  B.rocks = B.rocks.filter(k => k.y < BB + 20);
  // 落ちたボール
  const fell = B.balls.filter(b => b.y - b.r > BB);
  fell.forEach(ballFell);
  B.balls = B.balls.filter(b => b.y - b.r <= BB);
}
function wallBounce(b, inner) {
  if (b.mid === 'gurun') { b.wall += 1; addFloat(b.x, b.y - 18, 'パワー+' + b.wall, '#ffb74d', 12, 0.5); tone(500 + b.wall * 60, 700 + b.wall * 60, 0.05, 'sawtooth', 0.04); }
}
function ballFell(b) {
  if (b.mid === 'naosu' && b.healCount > 0) {
    const m = run.party[b.idx];
    const n = Math.max(1, Math.round(b.healCount * (0.6 + lvOf(m.id) * 0.15)));
    healAll(n);
  }
}

function endShot() {
  const total = Math.round(B.shot.total);
  // 経験値
  B.shot.shooters.forEach(i => {
    const id = run.party[i].id, before = lvOf(id);
    save.xp[id] = (save.xp[id] || 0) + 1;
    if (lvOf(id) > before) B.lvups.push(id);
  });
  persist();
  const dealt = Math.max(0, total - B.enemy.armor);
  B.dmgShow = { n: dealt, raw: total, t: 0 };
  B.phase = 'dmg'; B.timer = 0;
  B.ptr = firstAlive(B.shot.shooters[B.shot.shooters.length - 1] + 1);
}
function applyDamage() {
  const e = B.enemy;
  e.hp = Math.max(0, e.hp - B.dmgShow.n); e.shake = 0.4; e.flash = 0.3;
  sfx.hit();
  if (B.lvups.length) { showToast(B.lvups.map(id => MEMBERS[id].name).join('・') + ' レベルアップ！'); B.lvups = []; }
  if (e.hp <= 0) { B.phase = 'win'; B.timer = 0; sfx.win(); return; }
  B.phase = 'enemy'; B.timer = 0;
}
function enemyAct() {
  const e = B.enemy; e.turns++;
  const targets = [];
  const allAttack = e.boss && e.turns % 3 === 0;
  if (allAttack) run.party.forEach((m, i) => { if (m.hp > 0) targets.push(i); });
  else {
    const t = B.ptr; if (t >= 0) targets.push(t);
    if (e.trait === 'double') { const t2 = firstAlive(t + 1); if (t2 !== t && t2 >= 0) targets.push(t2); }
  }
  const dmg = allAttack ? Math.ceil(e.atk * 0.7) : e.atk;
  if (B.shield) { B.shield = false; addFloat(200, 690, 'ガード！', '#90caf9', 22, 1); tone(900, 1200, 0.2, 'triangle', 0.1); }
  else {
    targets.forEach(i => { const m = run.party[i]; m.hp = Math.max(0, m.hp - dmg); m.ouch = 0.6; addFloat(partyX(i), 668, '-' + dmg, '#ff6b6b', 18, 0.9); });
    sfx.ouch(); if (targets.length) voice(run.party[targets[0]].id);
  }
  if (e.trait === 'grow') { e.atk += 1; addFloat(200, 110, '攻撃アップ！', '#ff8a80', 14); }
  if (e.trait === 'heal') { const h = Math.ceil(e.maxhp * 0.06); e.hp = Math.min(e.maxhp, e.hp + h); addFloat(200, 110, '+' + h, '#7CFC9A', 16); }
  if (e.trait === 'walls' && B.walls.length < 6) { addWall(B.walls); addFloat(200, 110, '壁ピンが増えた', '#cfd8dc', 14); }
  if (run.party.every(m => m.hp <= 0)) { B.phase = 'lose'; B.timer = 0; sfx.lose(); return; }
  if (B.ptr < 0 || run.party[B.ptr].hp <= 0) B.ptr = firstAlive(B.ptr + 1);
  B.turn++;
  B.phase = 'aim';
  if (isCoop()) { showToast('連携ターン！ 2人同時に打てる'); }
}
function winBattle() {
  run.floors++;
  run.party.forEach(m => { if (m.hp <= 0) m.hp = Math.ceil(memMaxHp(m) * 0.25); });
  const type = B.type; B = null;
  if (type === 'boss') { endRun(true); return; }
  makeRewards(type); saveRun(); scene = 'reward';
}

// ===================== 入力 =====================
let pdown = null;
function toLocal(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
function aimAngle(p) {
  let a = Math.atan2(p.y - LY, p.x - LX);
  if (p.y < LY + 5) a = p.x < LX ? Math.PI - 0.15 : 0.15;
  return clamp(a, 0.12, Math.PI - 0.12);
}
cv.addEventListener('pointerdown', e => {
  ac(); const p = toLocal(e); pdown = p;
  if (scene === 'battle' && B && B.phase === 'aim' && p.y > BT - 30 && p.y < BB + 10) { B.aim = aimAngle(p); cv.setPointerCapture(e.pointerId); return; }
  for (let i = ui.length - 1; i >= 0; i--) { const b = ui[i]; if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { b.cb(); return; } }
});
cv.addEventListener('pointermove', e => { if (scene === 'battle' && B && B.aim != null && B.phase === 'aim') B.aim = aimAngle(toLocal(e)); });
cv.addEventListener('pointerup', e => {
  if (scene === 'battle' && B && B.aim != null && B.phase === 'aim') { const a = B.aim; B.aim = null; fire(a); }
  pdown = null;
});
cv.addEventListener('pointercancel', () => { if (B) B.aim = null; });

// ===================== 画面描画 =====================
function bgGrad(c1, c2) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }

function drawTitle() {
  bgGrad('#2b1d5c', '#120b2e');
  for (let i = 0; i < 12; i++) { const a = T * 0.2 + i * Math.PI / 6; ctx.fillStyle = 'rgba(111,91,214,.12)'; ctx.beginPath(); ctx.moveTo(200, 250); ctx.arc(200, 250, 600, a, a + 0.25); ctx.fill(); }
  drawIcon('boyo', 200, 230 + Math.sin(T * 3) * 6, 92, { hit: Math.sin(T * 1.3) > 0.93 });
  const ids = save.unlocked.filter(i => i !== 'boyo');
  ids.forEach((id, i) => { const a = T * 0.5 + i * Math.PI * 2 / ids.length; drawIcon(id, 200 + Math.cos(a) * 150, 230 + Math.sin(a) * 70, 26, { rot: Math.sin(T * 2 + i) * 0.2 }); });
  txt('ボンボール', 200, 380, 52, '#ffd23f', 'center', 900, '#222');
  txt('ピンボール × ローグライト', 200, 420, 15, '#d1c4ff', 'center', 700);
  let y = 460;
  if (save.run) { btn(70, y, 260, 56, '続きから', () => { run = save.run; scene = 'map'; sfx.tap(); }); y += 70; }
  btn(70, y, 260, 56, save.run ? '新しい冒険' : '冒険に出る', () => { sfx.tap(); sel = ['boyo', 'ganko'].filter(i => save.unlocked.includes(i)); scene = 'select'; }, { color: save.run ? '#b39ddb' : '#ffd23f' }); y += 70;
  btn(70, y, 125, 50, '図鑑', () => { sfx.tap(); dexTab = 0; dexPick = null; scene = 'dex'; }, { color: '#7ec8ff', size: 18 });
  btn(205, y, 125, 50, '仲間', () => { sfx.tap(); dexTab = 1; dexPick = null; scene = 'dex'; }, { color: '#a5d6a7', size: 18 });
  y += 66;
  const nd = Object.keys(save.dex).length;
  txt(`合体技 ${nd}/${COMBO_LIST.length}　最高到達 ${save.best}階　クリア ${save.clears}回`, 200, y + 6, 13, '#bbb', 'center', 700);
  btn(340, 14, 46, 40, save.mute ? '🔇' : '🔊', () => { save.mute = !save.mute; persist(); }, { color: '#4a3b8a', size: 18 });
}

function drawSelect() {
  bgGrad('#2b1d5c', '#120b2e');
  txt('最初の仲間を2人選ぼう', 200, 60, 22, '#fff', 'center', 800);
  txt('ほかの仲間は冒険の報酬で加わる', 200, 90, 13, '#cfc4ff', 'center', 700);
  const ids = ALL_IDS;
  ids.forEach((id, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 70 + col * 130, y = 170 + row * 140;
    const un = save.unlocked.includes(id), on = sel.includes(id);
    if (un) {
      drawIcon(id, x, y, 42, { glow: on, glowColor: '#ffe57f' });
      txt(MEMBERS[id].name, x, y + 58, 15, on ? '#ffe57f' : '#fff');
      txt('Lv' + lvOf(id), x, y + 77, 12, '#bbb', 'center', 700);
      ui.push({ x: x - 50, y: y - 50, w: 100, h: 135, cb: () => { sfx.tap(); if (on) sel = sel.filter(s => s !== id); else { sel.push(id); if (sel.length > 2) sel.shift(); } } });
    } else {
      circ(x, y, 42, '#3a2f66', '#222', 4); txt('？', x, y, 34, '#6d5fa8');
      txt('冒険で解放', x, y + 58, 12, '#8a7fc0', 'center', 700);
    }
  });
  btn(30, 660, 150, 56, 'もどる', () => { sfx.tap(); scene = 'title'; }, { color: '#9e9e9e' });
  btn(200, 660, 170, 56, '出発！', () => { if (sel.length === 2) startRun(sel.slice()); }, { color: sel.length === 2 ? '#ffd23f' : '#6b6b6b' });
}

const NODE_ICON = { battle: '⚔️', elite: '💀', treasure: '🎁', rest: '⛺', boss: '👑' };
const NODE_NAME = { battle: '戦闘', elite: '強敵', treasure: '宝箱', rest: '休憩', boss: 'ボス' };
function drawMap() {
  bgGrad('#1f3b2c', '#0d1a14');
  txt(run.loop ? `エンドレス ${run.loop}周目` : '冒険マップ', 200, 32, 20, '#fff');
  txt(`進んだ階 ${run.floors}`, 200, 58, 13, '#b9f6ca', 'center', 700);
  btn(12, 12, 64, 36, 'やめる', () => { sfx.tap(); saveRun(); scene = 'title'; }, { color: '#8d6e63', size: 13 });
  const av = availableNodes();
  // 線
  run.map.forEach((row, r) => row.forEach(nd => nd.next.forEach(j => { const b = run.map[r + 1][j]; ln([nd.x, nd.y, b.x, b.y], 'rgba(255,255,255,.25)', 3); })));
  if (run.pos) { const [r, i] = run.pos; const nd = run.map[r][i]; nd.next.forEach(j => { const b = run.map[r + 1][j]; ln([nd.x, nd.y, b.x, b.y], '#ffe57f', 4); }); }
  run.map.forEach((row, r) => row.forEach((nd, i) => {
    const isAv = av.some(([a, b]) => a === r && b === i);
    const isCur = run.pos && run.pos[0] === r && run.pos[1] === i;
    const passed = run.pos && r <= run.pos[0] && !isCur;
    const rad = nd.type === 'boss' ? 30 : 21;
    const pulse = isAv ? 1 + Math.sin(T * 5) * 0.08 : 1;
    circ(nd.x, nd.y, rad * pulse, isCur ? '#ffd23f' : isAv ? '#fff' : passed ? '#3d5a4a' : '#6a8a78', '#222', 3);
    ctx.globalAlpha = passed ? 0.4 : 1;
    txt(NODE_ICON[nd.type], nd.x, nd.y + 1, rad * 0.95, '#000');
    ctx.globalAlpha = 1;
    if (isAv) { txt(NODE_NAME[nd.type], nd.x, nd.y + rad + 11, 11, '#ffe57f', 'center', 800, '#000'); ui.push({ x: nd.x - 30, y: nd.y - 30, w: 60, h: 60, cb: () => enterNode(r, i) }); }
  }));
  txt('光っているマスをタップして進む', 200, 80, 12, '#b9f6ca', 'center', 700);
  drawPartyBar(true);
}

function partyX(i) { const n = run.party.length; const w = Math.min(76, 380 / n); return 200 - (n - 1) * w / 2 + i * w; }
function drawPartyBar(canSwap) {
  rr(0, 650, W, 110, 0, '#1b1433');
  ln([0, 650, W, 650], '#000', 3);
  const tgt = scene === 'battle' && B && B.phase === 'aim' ? predictedTarget() : -1;
  const shoot = scene === 'battle' && B && (B.phase === 'aim') ? shooters() : [];
  run.party.forEach((m, i) => {
    const x = partyX(i), y = 694;
    const mx = memMaxHp(m), ko = m.hp <= 0, hurt = m.hp < mx * 0.5;
    const glow = shoot.includes(i) || swapPick === i;
    const shakeX = m.ouch > 0 ? Math.sin(T * 60) * 4 * m.ouch : 0;
    drawIcon(m.id, x + shakeX, y, 26, { glow, glowColor: swapPick === i ? '#80d8ff' : '#fff59d', hurt, ko, hit: m.ouch > 0 });
    rr(x - 26, y + 32, 52, 7, 3, '#000');
    rr(x - 26, y + 32, 52 * Math.max(0, m.hp / mx), 7, 3, hurt ? '#ff7043' : '#66bb6a');
    txt(`${m.hp}/${mx}`, x, y + 47, 10, '#ddd', 'center', 700);
    txt('Lv' + lvOf(m.id) + (m.bonus ? '+' + m.bonus : ''), x, y - 34, 10, '#ffe57f', 'center', 800, '#000');
    if (i === tgt && B.enemy) { txt('⚔', x + 22, y - 22, 16, '#ff5252', 'center', 900, '#000'); }
    if (canSwap) ui.push({ x: x - 30, y: y - 34, w: 60, h: 80, cb: () => {
      sfx.tap();
      if (swapPick < 0) swapPick = i;
      else { if (swapPick !== i) { const t = run.party[swapPick]; run.party[swapPick] = run.party[i]; run.party[i] = t; saveRun(); } swapPick = -1; }
    } });
  });
  if (canSwap) txt(swapPick >= 0 ? '入れかえる仲間をタップ' : '仲間を2人タップすると並び順を入れかえ', 200, 658 - 18, 11, '#9fa8da', 'center', 700);
}

function drawEnemy(e) {
  const x = 200 + (e.shake > 0 ? Math.sin(T * 70) * 8 * e.shake : 0), y = 78;
  const s = e.boss ? 1.25 : e.elite ? 1.1 : 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const bob = Math.sin(T * 3) * 3;
  ctx.translate(0, bob);
  const col = e.flash > 0 ? '#fff' : e.color;
  if (e.trait === 'double') { ln([-30, -5, -62, -24, -54, 4, -66, 10, -30, 12], '#222', 3, true, '#5e35b1'); ln([30, -5, 62, -24, 54, 4, 66, 10, 30, 12], '#222', 3, true, '#5e35b1'); }
  if (e.trait === 'walls') rr(-38, -36, 76, 70, 8, col, '#222', 4);
  else { ctx.beginPath(); ctx.ellipse(0, 4, 40, 34, 0, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#222'; ctx.lineWidth = 4; ctx.stroke(); }
  if (e.trait === 'armor') { ctx.beginPath(); ctx.ellipse(0, -10, 36, 22, 0, Math.PI, 0); ctx.fillStyle = '#5d4037'; ctx.fill(); ctx.stroke(); }
  if (e.trait === 'grow') { ctx.beginPath(); ctx.ellipse(0, -22, 46, 22, 0, Math.PI, 0); ctx.fillStyle = '#c62828'; ctx.fill(); ctx.stroke(); circ(-16, -32, 6, '#fff'); circ(14, -36, 5, '#fff'); }
  if (e.trait === 'heal') { ln([-24, -16, -8, -10], '#222', 3); ln([-20, -20, -18, -6], '#222', 2); ln([-14, -18, -12, -8], '#222', 2); }
  // 目
  circ(-14, 2, 9, '#fff', '#222', 3); circ(14, 2, 9, '#fff', '#222', 3);
  circ(-12, 4, 4, '#222'); circ(16, 4, 4, '#222');
  ln([-24, -10, -6, -4], '#222', 4); ln([24, -10, 6, -4], '#222', 4);
  qd(-12, 22, 0, 14, 12, 22, '#222', 4);
  if (e.boss) ln([-26, -34, -26, -54, -14, -42, 0, -58, 14, -42, 26, -54, 26, -34], '#222', 3, true, '#ffd700');
  ctx.restore();
  // 名前とHP
  txt(e.name + (e.trait ? ' ・' + TRAIT_TXT[e.trait] : ''), 200, 16, 12, '#fff', 'center', 800, '#000');
  rr(110, 124, 180, 12, 6, '#000');
  rr(110, 124, 180 * e.hp / e.maxhp, 12, 6, '#ef5350');
  txt(`${e.hp}/${e.maxhp}`, 200, 130, 10, '#fff', 'center', 800);
  // 攻撃予告
  const allNext = e.boss && (e.turns + 1) % 3 === 0;
  txt(allNext ? `次: 全体攻撃 ⚔${Math.ceil(e.atk * 0.7)}` : `次: ⚔${e.atk}${e.trait === 'double' ? '×2人' : ''}`, 340, 70, 13, '#ff8a80', 'center', 800, '#000');
  if (e.armor) txt('🛡' + e.armor, 60, 70, 14, '#d7ccc8', 'center', 800, '#000');
  if (B.shield) txt('ガード中', 60, 96, 12, '#90caf9', 'center', 800, '#000');
}

function drawPin(p) {
  if (p.dead) return;
  const fl = p.flash > 0 ? 3 : 0;
  const r = p.r + fl;
  if (p.hits >= 3) ctx.globalAlpha = 0.4;
  if (p.type === 'n') circ(p.x, p.y, r, '#f5f5f5', '#333', 2);
  else if (p.type === 'g') { circ(p.x, p.y, r + 1, '#ffd700', '#8d6e00', 2); circ(p.x - 3, p.y - 3, 2.5, '#fff'); }
  else if (p.type === 'h') { circ(p.x, p.y, r, '#66bb6a', '#1b5e20', 2); ln([p.x - 4, p.y, p.x + 4, p.y], '#fff', 2.5); ln([p.x, p.y - 4, p.x, p.y + 4], '#fff', 2.5); }
  else if (p.type === 'b') { circ(p.x, p.y + 1, r + 1, '#222', '#000', 2); ln([p.x + 3, p.y - 7, p.x + 7, p.y - 12], '#ff9800', 2.5); circ(p.x + 7, p.y - 12, 2 + Math.sin(T * 20), '#ffeb3b'); }
  if (p.frozen) { circ(p.x, p.y, r + 3, 'rgba(160,230,255,.45)', B && B.turn > p.fz ? '#e1f5fe' : '#4fc3f7', 2); }
  ctx.globalAlpha = 1;
}
function drawBattle() {
  bgGrad('#3a2470', '#160d33');
  const e = B.enemy;
  // 盤面
  rr(BL - 4, BT - 4, BR - BL + 8, BB - BT + 30, 10, '#22184a', '#000', 4);
  ctx.fillStyle = 'rgba(255,255,255,.03)'; for (let y = BT; y < BB; y += 40) ctx.fillRect(BL, y, BR - BL, 20);
  if (B.skate > 0) { ctx.fillStyle = 'rgba(180,240,255,.18)'; ctx.fillRect(BL, BT, BR - BL, BB - BT); }
  B.walls.forEach(w => { ln([w.x1, w.y1, w.x2, w.y2], '#000', 12); ln([w.x1, w.y1, w.x2, w.y2], '#8d6e63', 8); });
  B.pins.forEach(drawPin);
  drawEnemy(e);
  // 発射口
  circ(LX, LY - 6, 22, '#4a3b8a', '#000', 3);
  if (B.phase === 'aim') {
    const s = shooters();
    const coop = s.length > 1;
    s.forEach((idx, k) => drawIcon(run.party[idx].id, LX + (coop ? (k ? 16 : -16) : 0), LY, 15, { hurt: run.party[idx].hp < memMaxHp(run.party[idx]) * 0.5 }));
    if (B.aim != null) drawTrajectory(B.aim, coop);
    else txt(coop ? '連携ターン！ 2人同時に発射' : '指でねらって、はなすと発射', 200, 220, 14, coop ? '#ffe57f' : '#d1c4ff', 'center', 800, '#000');
  }
  // 岩
  B.rocks.forEach(k => { if (k.y > BT) { circ(k.x, k.y, k.r, '#8d8d8d', '#333', 2); } });
  // ボール
  B.balls.forEach(b => {
    const id = b.small && b.mid === 'chibi' ? 'chibi1' : b.mid;
    drawIcon(id, b.x, b.y, b.r, { rot: b.rot * 0.3, hit: b.hitT > 0, hurt: b.hurt });
    if (b.acc > 0) txt(Math.round(b.acc), b.x, b.y - b.r - 9, 11, '#ffe57f', 'center', 900, '#000');
  });
  // エフェクト
  fx.forEach(f => {
    const k = f.t / f.life;
    if (f.k === 'boom') { circ(f.x, f.y, f.r * (0.3 + k * 0.7), `rgba(255,${160 - k * 100},60,${0.55 * (1 - k)})`); circ(f.x, f.y, f.r * k, null, `rgba(255,240,180,${1 - k})`, 4); }
    if (f.k === 'bolt') { ctx.beginPath(); ctx.moveTo(f.x1, f.y1); const n = 5; for (let i = 1; i < n; i++) { const t = i / n; ctx.lineTo(f.x1 + (f.x2 - f.x1) * t + rand(-8, 8), f.y1 + (f.y2 - f.y1) * t + rand(-8, 8)); } ctx.lineTo(f.x2, f.y2); ctx.strokeStyle = `rgba(230,255,80,${1 - k})`; ctx.lineWidth = 3; ctx.stroke(); }
    if (f.k === 'dust') { for (let i = 0; i < 5; i++) circ(f.x + Math.cos(i * 1.3) * k * 18, f.y + Math.sin(i * 1.3) * k * 18, 3 * (1 - k), '#bdbdbd'); }
  });
  // ターン表示
  txt(`ターン ${B.turn}`, 44, 140, 11, '#cfc4ff', 'center', 800);
  const untilCoop = 3 - (B.turn % 3);
  txt(isCoop() ? '連携ターン' : `連携まで${untilCoop === 3 ? 0 : untilCoop}`, 352, 140, 11, isCoop() ? '#ffe57f' : '#cfc4ff', 'center', 800);
  if (B.shot && B.phase === 'shot') txt('合計 ' + Math.round(B.shot.total), 200, BB + 14, 15, '#ffe57f', 'center', 900, '#000');
  if (B.dmgShow && B.phase === 'dmg') {
    const k = Math.min(1, B.dmgShow.t / 0.6);
    const y = BB - (BB - 90) * k;
    txt(B.dmgShow.n + (B.enemy.armor ? ` (-${B.enemy.armor})` : ''), 200, y, 34 - k * 6, '#ffeb3b', 'center', 900, '#000');
  }
  drawPartyBar(false);
  // カットイン
  if (B.cutin) drawCutin(B.cutin);
  if (B.phase === 'win') { ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(0, 0, W, H); txt('勝利！', 200, 380, 56, '#ffd23f', 'center', 900, '#000'); }
  if (B.phase === 'lose') { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, W, H); txt('全滅…', 200, 380, 56, '#ff8a80', 'center', 900, '#000'); }
}
function drawTrajectory(ang, coop) {
  const angs = coop ? [ang - 0.14, ang + 0.14] : [ang];
  angs.forEach(a => {
    let x = LX, y = LY, vx = Math.cos(a) * 600, vy = Math.sin(a) * 600;
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < 70; i++) {
      const dt = 1 / 120;
      vy += 900 * dt; x += vx * dt; y += vy * dt;
      if (x < BL + 15) { x = BL + 15; vx = -vx; } if (x > BR - 15) { x = BR - 15; vx = -vx; }
      if (B.pins.some(p => !p.dead && Math.hypot(p.x - x, p.y - y) < 23)) { circ(x, y, 6, null, '#fff', 2); break; }
      if (i % 4 === 0) { ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill(); }
    }
  });
}
function drawCutin(c) {
  const k = c.t;
  const slide = Math.min(1, k / 0.25);
  ctx.fillStyle = `rgba(0,0,0,${0.5 * Math.min(1, k * 4)})`; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(200, 360); ctx.rotate(-0.12);
  rr(-260, -80, 520, 160, 0, '#ffd23f'); rr(-260, -70, 520, 140, 0, '#2b1d5c');
  ctx.restore();
  drawIcon(c.a, -80 + slide * 190, 345, 58, { hit: true });
  drawIcon(c.b, 480 - slide * 190, 375, 58, { hit: true });
  if (k > 0.25) {
    const s = 1 + Math.max(0, 0.5 - (k - 0.25)) * 0.8;
    ctx.save(); ctx.translate(200, 470); ctx.scale(s, s); txt(c.name, 0, 0, 34, '#fff', 'center', 900, '#e91e63'); ctx.restore();
    txt(c.desc, 200, 510, 14, '#ffe57f', 'center', 800, '#000');
    if (c.isNew) txt('NEW！ 図鑑に登録', 200, 270, 18, '#7CFC9A', 'center', 900, '#000');
  }
}

function drawReward() {
  bgGrad('#4a2c00', '#1a0f00');
  txt(rewardTitle, 200, 60, 22, '#ffe57f', 'center', 900, '#000');
  rewardOpts.forEach((o, i) => {
    const y = 120 + i * 150;
    const L = rewardLabel(o);
    rr(30, y + 4, 340, 130, 16, 'rgba(0,0,0,.4)');
    rr(30, y, 340, 130, 16, '#fff8e1', '#222', 3);
    if (L.icon) drawIcon(L.icon, 90, y + 65, 40);
    else if (L.pin === 'heal') txt('⛺', 90, y + 65, 46, '#000');
    else { const p = { x: 90, y: y + 65, r: 18, type: L.pin, dead: false }; drawPin(p); }
    txt(L.title, 145, y + 45, 18, '#222', 'left', 900);
    wrap(L.sub, 145, y + 78, 210, 13, '#5d4037', 18, 'left');
    ui.push({ x: 30, y, w: 340, h: 130, cb: () => takeReward(o) });
  });
  drawPartyBar(false);
}
function drawRest() {
  bgGrad('#0d2b3e', '#04121c');
  txt('⛺ 休憩ポイント', 200, 80, 26, '#fff', 'center', 900);
  const fire = 1 + Math.sin(T * 9) * 0.1;
  ctx.save(); ctx.translate(200, 220); ctx.scale(fire, fire); txt('🔥', 0, 0, 80, '#000'); ctx.restore();
  btn(50, 330, 300, 70, 'たき火で休む（50%回復）', () => { run.party.forEach(m => { if (m.hp <= 0) m.hp = 1; m.hp = Math.min(memMaxHp(m), m.hp + Math.ceil(memMaxHp(m) * 0.5)); }); sfx.heal(); afterNode(); }, { color: '#ffab91', size: 17 });
  btn(50, 420, 300, 70, '特訓する（だれか1人 +1強化）', () => { const m = pick(run.party); const b = memMaxHp(m); m.bonus++; m.hp += memMaxHp(m) - b; showToast(MEMBERS[m.id].name + 'が強くなった！'); sfx.heal(); afterNode(); }, { color: '#a5d6a7', size: 17 });
  drawPartyBar(true);
}
function drawResult() {
  const r = resultInfo;
  bgGrad(r.cleared ? '#3e2b00' : '#2a0d0d', '#0a0505');
  txt(r.cleared ? 'クリア！' : '冒険おわり', 200, 110, 46, r.cleared ? '#ffd23f' : '#ff8a80', 'center', 900, '#000');
  txt(`進んだ階：${r.floors}　最高：${save.best}`, 200, 170, 16, '#fff', 'center', 800);
  txt(`新しく見つけた合体技：${r.newDex}`, 200, 198, 14, '#7CFC9A', 'center', 800);
  if (r.unlockedNew) {
    drawIcon(r.unlockedNew, 200, 300, 60, { glow: true, glowColor: '#ffe57f' });
    txt(`新しい仲間「${MEMBERS[r.unlockedNew].name}」`, 200, 390, 20, '#ffe57f', 'center', 900, '#000');
    txt('次の冒険から使える！', 200, 418, 14, '#fff', 'center', 800);
  } else txt('仲間は全員そろっている', 200, 320, 16, '#ccc', 'center', 800);
  let y = 480;
  if (r.cleared) { btn(60, y, 280, 60, 'エンドレスに挑む', () => { sfx.tap(); goEndless(); }, { color: '#ff7043', tc: '#fff' }); y += 76; }
  btn(60, y, 280, 60, 'タイトルへ', () => { sfx.tap(); run = null; scene = 'title'; }, { color: '#ffd23f' });
}
function drawDex() {
  bgGrad('#102a43', '#06121f');
  btn(12, 12, 70, 38, 'もどる', () => { sfx.tap(); scene = 'title'; }, { color: '#9e9e9e', size: 14 });
  btn(110, 14, 130, 36, '合体技', () => { dexTab = 0; dexPick = null; }, { color: dexTab === 0 ? '#ffd23f' : '#546e7a', size: 15 });
  btn(250, 14, 130, 36, '仲間', () => { dexTab = 1; dexPick = null; }, { color: dexTab === 1 ? '#ffd23f' : '#546e7a', size: 15 });
  if (dexTab === 0) {
    const n = Object.keys(save.dex).length;
    txt(`見つけた合体技 ${n}/${COMBO_LIST.length}`, 200, 70, 15, '#fff', 'center', 800);
    COMBO_LIST.forEach((c, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 14 + col * 190, y = 88 + row * 31;
      const key = comboKey(c[0], c[1]); const got = save.dex[key];
      rr(x, y, 182, 27, 8, dexPick === key ? '#37474f' : '#1c3a52', '#000', 1.5);
      if (got) { drawIcon(c[0], x + 14, y + 13.5, 10); drawIcon(c[1], x + 34, y + 13.5, 10); txt(c[2], x + 50, y + 14, 12, '#fff', 'left', 800); }
      else txt('？？？', x + 91, y + 14, 12, '#5f7d95', 'center', 800);
      ui.push({ x, y, w: 182, h: 27, cb: () => { dexPick = key; } });
    });
    if (dexPick) {
      const c = COMBOS[dexPick];
      rr(14, 652, 372, 96, 12, '#fff8e1', '#000', 2);
      if (save.dex[dexPick]) { drawIcon(c.a, 48, 700, 22); drawIcon(c.b, 96, 700, 22); txt(c.name, 130, 682, 17, '#222', 'left', 900); wrap(c.desc, 130, 712, 245, 13, '#5d4037', 17, 'left'); }
      else { txt('まだ見つけていない', 200, 690, 16, '#555'); const known = [c.a, c.b].filter(id => save.unlocked.includes(id)); txt('ヒント：' + (known.length ? MEMBERS[known[0]].name + 'と、だれか' : '？？？'), 200, 718, 13, '#8d6e63', 'center', 700); }
    }
  } else {
    ALL_IDS.forEach((id, i) => {
      const y = 70 + i * 74;
      const un = save.unlocked.includes(id);
      rr(14, y, 372, 66, 12, '#1c3a52', '#000', 1.5);
      if (un) {
        drawIcon(id, 50, y + 33, 26);
        txt(MEMBERS[id].name, 88, y + 18, 16, '#fff', 'left', 900);
        txt(`Lv${lvOf(id)}`, 372, y + 18, 13, '#ffe57f', 'right', 800);
        wrap(MEMBERS[id].desc, 88, y + 44, 280, 12, '#b0c4d4', 15, 'left');
      } else { circ(50, y + 33, 26, '#2a4a62'); txt('？', 50, y + 33, 22, '#5f7d95'); txt('冒険を終えると仲間になる', 88, y + 33, 13, '#5f7d95', 'left', 700); }
    });
  }
}

// ===================== メインループ =====================
function update(dt) {
  floats.forEach(f => { f.t += dt; f.y -= 30 * dt; }); floats = floats.filter(f => f.t < f.life);
  fx.forEach(f => f.t += dt); fx = fx.filter(f => f.t < f.life);
  if (toast) { toast.t += dt; if (toast.t > toast.life) toast = null; }
  if (run) run.party.forEach(m => { if (m.ouch > 0) m.ouch -= dt; });
  if (scene !== 'battle' || !B) return;
  const e = B.enemy; if (e.shake > 0) e.shake -= dt; if (e.flash > 0) e.flash -= dt;
  B.pins.forEach(p => { if (p.flash > 0) p.flash -= dt; });
  B.balls.forEach(b => { if (b.hitT > 0) b.hitT -= dt; });
  if (B.cutin) {
    B.cutin.t += dt;
    if (B.cutin.t > 1.4) { const c = B.cutin; B.cutin = null; applyCombo(c); }
    return;
  }
  if (B.phase === 'shot') {
    if (B.skate > 0) B.skate -= dt;
    const n = 4; for (let i = 0; i < n; i++) { stepPhysics(dt / n); if (B.cutin) break; }
    if (!B.balls.length && !B.rocks.length && !B.cutin) { B.timer += dt; if (B.timer > 0.35) { B.timer = 0; B.skate = 0; endShot(); } }
  } else if (B.phase === 'dmg') {
    B.dmgShow.t += dt; if (B.dmgShow.t > 0.75) applyDamage();
  } else if (B.phase === 'enemy') {
    B.timer += dt; if (B.timer > 0.5) enemyAct();
  } else if (B.phase === 'win') {
    B.timer += dt; if (B.timer > 1.3) winBattle();
  } else if (B.phase === 'lose') {
    B.timer += dt; if (B.timer > 1.6) { B = null; endRun(false); }
  }
}
function draw() {
  ctx.setTransform(K, 0, 0, K, 0, 0);
  ui = [];
  if (scene === 'title') drawTitle();
  else if (scene === 'select') drawSelect();
  else if (scene === 'map') drawMap();
  else if (scene === 'battle' && B) drawBattle();
  else if (scene === 'reward') drawReward();
  else if (scene === 'rest') drawRest();
  else if (scene === 'result') drawResult();
  else if (scene === 'dex') drawDex();
  floats.forEach(f => { ctx.globalAlpha = Math.max(0, 1 - f.t / f.life); txt(f.s, f.x, f.y, f.size, f.c, 'center', 900, '#000'); });
  ctx.globalAlpha = 1;
  if (toast) { const a = Math.min(1, (toast.life - toast.t) * 3); ctx.globalAlpha = a; rr(30, 596, 340, 40, 20, 'rgba(0,0,0,.8)', '#ffd23f', 2); txt(toast.s, 200, 616, 15, '#fff', 'center', 800); ctx.globalAlpha = 1; }
}
function loop(now) {
  const dt = Math.min(0.033, (now - t0) / 1000); t0 = now; T += dt;
  update(dt); draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
// テスト用
window.__bb = { get scene() { return scene; }, get B() { return B; }, get run() { return run; }, startRun, enterNode, fire, save };
// 開いたらすぐ音を用意し、スマホでも最初のタッチで鳴るように（スマホは「指を離したとき」しか音を許さないので pointerup・touchend・click も見る）
['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(ev => addEventListener(ev, () => { if (!document.hidden) ac(); }, { capture: true, passive: true }));
if (!document.hidden) ac();
