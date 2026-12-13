'use strict';
/* ================= 基本 ================= */
const $ = (s, p = document) => p.querySelector(s);
function rng(seed) { let a = seed >>> 0; return function () { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const pick = (r, a) => a[Math.floor(r() * a.length)];
const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hstr = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const yen = n => '¥' + Math.round(n).toLocaleString();

const DOW = ['月', '火', '水', '木', '金', '土', '日'];
const HN = 18; // 6時〜23時
const PL = {
  home: { n: '自宅', g: '宅', e: '🏠', c: '#7fd1ff', b: [0, 3] },
  cross: { n: '交差点', g: '交', e: '🚦', c: '#ff7070', b: null },
  station: { n: '駅', g: '駅', e: '🚉', c: '#c49bff', b: [1, 1] },
  office: { n: '会社', g: '社', e: '🏢', c: '#9fa8ff', b: [3, 0] },
  cafe: { n: 'カフェ', g: '喫', e: '☕', c: '#e0a96d', b: [2, 0] },
  gym: { n: 'ジム', g: 'ジ', e: '🏋️', c: '#39ff7a', b: [2, 2] },
  izakaya: { n: '居酒屋', g: '酒', e: '🏮', c: '#ff9f40', b: [1, 2] },
  hospital: { n: '病院', g: '病', e: '🏥', c: '#f2f2f2', b: [3, 2] },
  park: { n: '公園', g: '園', e: '🌳', c: '#6fdc8c', b: [0, 1] },
  super: { n: 'スーパー', g: 'ス', e: '🛒', c: '#ffd84d', b: [1, 3] },
  hobby: { n: '趣味', g: '趣', e: '🎯', c: '#ff7ad9', b: [3, 3] },
  moving: { n: '移動中', g: '移', c: '#5f7f68', pseudo: 1 },
  exercise: { n: '運動中', g: '運', c: '#b6f5b6', pseudo: 1 },
  away: { n: '遠方', g: '遠', c: '#777', pseudo: 1 },
};
const REAL = ['home', 'cross', 'station', 'office', 'cafe', 'gym', 'izakaya', 'hospital', 'park', 'super', 'hobby'];
const HOBBIES = [
  { n: 'カラオケ', e: '🎤', acc: 'ミラーボールの落下', fx: '🪩', an: 'fall' },
  { n: '釣り堀', e: '🎣', acc: '桟橋の崩落', fx: '🌊', an: 'splash' },
  { n: 'ゴルフ練習場', e: '⛳', acc: '打球の跳ね返り', fx: '⚪', an: 'ball' },
];
const ACCS = [
  { p: 'cross', n: '信号の誤作動', cost: 300, wit: .25, fx: '🚦', an: 'signal' },
  { p: 'station', n: '自動改札の暴走', cost: 350, wit: .3, fx: '🎫', an: 'gate' },
  { p: 'office', n: 'エレベーターの急降下', cost: 500, wit: .1, fx: '🛗', an: 'fall' },
  { p: 'cafe', n: '看板の落下', cost: 250, wit: .15, fx: '🪧', an: 'fall' },
  { p: 'gym', n: 'ランニングマシンの暴走', cost: 300, wit: .15, fx: '🏃', an: 'tread' },
  { p: 'izakaya', n: '配達ドローンの墜落', cost: 350, wit: .2, fx: '📦', an: 'drone' },
  { p: 'izakaya', n: '提灯の落下', cost: 200, wit: .25, fx: '🏮', an: 'fall' },
  { p: 'hospital', n: '自動ドアの誤作動', cost: 300, wit: .12, fx: '🚪', an: 'door' },
  { p: 'park', n: '配達ドローンの墜落', cost: 300, wit: .08, fx: '📦', an: 'drone' },
  { p: 'super', n: '暴走ショッピングカート', cost: 200, wit: .18, fx: '🛒', an: 'cart' },
  { p: 'home', n: 'スマート家電の反乱', cost: 450, wit: .03, fx: '🤖', an: 'kaden' },
  { p: 'hobby', n: null, cost: 350, wit: .12, fx: null },
  // 闇市で買える事故
  { p: 'cafe', n: '植木鉢の落下', cost: 200, wit: .12, fx: '🪴', an: 'fall', buy: 'acc_plant' },
  { p: 'gym', n: 'ダンベルの落下', cost: 250, wit: .15, fx: '🏋️', an: 'fall', buy: 'acc_dumbbell' },
  { p: 'super', n: '自販機の転倒', cost: 300, wit: .2, fx: '🥫', an: 'fall', buy: 'acc_vend' },
  { p: 'hospital', n: 'お掃除ロボットの暴走', cost: 300, wit: .1, fx: '🤖', an: 'cart', buy: 'acc_roomba' },
  { p: 'park', n: 'マンホールの蓋外れ', cost: 300, wit: .12, fx: '🕳️', an: 'manhole', buy: 'acc_manhole' },
  { p: 'park', n: '落雷の誘導', cost: 500, wit: .05, fx: '⚡', an: 'thunder', buy: 'acc_thunder' },
];
const SEI = ['黒川', '金森', '毒島', '大黒', '鬼塚', '闇野', '欲田', '蛇沼', '牙山', '銭田', '腹黒', '強羅', '貪田', '悪原'];
const MEI = ['権蔵', '銀次', '玲子', '剛', '美津子', '鉄男', '麗華', '三郎', '紅', '金治', '蘭', '丈', '百合', '虎彦'];
const JOBS = [
  { j: '悪徳不動産屋', c: '老人ホームの土地を三回売った' },
  { j: '闇金の社長', c: '利息が一晩で倍になる契約書を作った' },
  { j: '詐欺グループの幹部', c: '「孫です」電話を年に三千件かけさせた' },
  { j: '汚職議員の秘書', c: '公園の予算で別荘を建てた' },
  { j: '産廃の不法投棄業者', c: '川を一本、静かに埋め立てた' },
  { j: '偽ブランドの密輸商', c: 'ロゴが一文字違うバッグを十万個売った' },
  { j: '悪質な転売屋', c: '町じゅうの風邪薬を買い占めて十倍で売った' },
  { j: '霊感商法の教祖', c: 'ただの水を一本三万円で売った' },
  { j: '保険金詐欺師', c: '書類の上で三回死んで三回生き返った' },
  { j: '違法カジノの胴元', c: 'サイコロに鉛を仕込んで町を一つ破産させた' },
];
const SRC = {
  gps: { n: '位置の履歴', d: '1時間ごとの居場所。抜けと、ありえない場所への「飛び」が混ざる', lo: { cost: 450, sus: 9, miss: .35, err: .14, acc: .75 }, hi: { cost: 950, sus: 15, miss: .08, err: .02, acc: .97 } },
  shop: { n: '買い物の記録', d: '店・駅での支払い。滞在中に1回だけ記録。時刻がずれることがある', lo: { cost: 250, sus: 5, miss: .3, err: .3, acc: .7 }, hi: { cost: 600, sus: 9, miss: .05, err: .05, acc: .95 } },
  steps: { n: '歩数計', d: '場所はわからない。歩いている時間と、運動している時間だけがわかる', lo: { cost: 150, sus: 3, miss: .25, err: .3, acc: .55 }, hi: { cost: 350, sus: 6, miss: .05, err: .05, acc: .6 } },
  home: { n: 'スマート家電のログ', d: '家で家電を使った時間。タイマーの誤作動が混ざる', lo: { cost: 200, sus: 4, miss: .3, err: .2, acc: .7 }, hi: { cost: 450, sus: 7, miss: .05, err: .03, acc: .93 } },
  sns: { n: 'SNSの投稿', d: 'ときどき居場所を投稿する。見栄を張った嘘の投稿もある', lo: { cost: 100, sus: 2, post: .35, err: .25, acc: .5 }, hi: { cost: 300, sus: 5, post: .45, err: .06, acc: .85 } },
};
const TOOLS = [
  { id: 'outlier', n: '外れ値を除く', need: 0, sus: 1, d: 'ありえない「飛び」と、精度の低いデータとの食い違いを捨てる。1時間に1つの答えだけを残す' },
  { id: 'corr', n: '相関', need: 2, sus: 2, d: '「運動中」が、ほかのデータでどの場所と重なるかを調べ、重なりが強ければその場所とみなす' },
  { id: 'ts', n: '時系列', need: 4, sus: 2, d: '週ごとの並びを見る。隔週のくり返しを見つけたら来週と同じ並びの週だけで、最近になって生活が変わっていたら最近の2週だけで数える' },
  { id: 'cluster', n: 'クラスタ', need: 6, sus: 2, d: '動き方が似ている曜日をグループにまとめ、まとめて数える（件数が増えて自信度が上がる）' },
  { id: 'anom', n: '異常検知', need: 8, sus: 2, d: 'いつもと大きく違う日（出張・寝込みなど）を見つけて、集計から外す' },
];
const FINAL_AT = 10;
const RANKS = [[0, '見習い'], [3, '下請け'], [8, '職人'], [15, '名人'], [25, '伝説']];
const rankOf = p => { let r = RANKS[0][1]; for (const [v, n] of RANKS) if (p >= v) r = n; return r; };
const HIDE = ['自宅', 'ネットカフェ', 'ファミレス', 'カラオケ', 'サウナ', '河川敷', '地下駐車場', '廃ビル', '屋形船', 'ビルの屋上'];
const HIDE_E = ['🏠', '💻', '🍳', '🎤', '♨️', '🌉', '🅿️', '🏚️', '🛶', '🏙️'];
// 闇市の商品
const SHOP = {
  ai: [
    { id: 'decoy', n: '囮データ（1回分）', p: 8000, inv: 1, d: '追跡AI戦で、その晩のAIの予測を狂わせる。毎回もらえる2回分に上乗せして使える' },
    { id: 'info', n: '情報屋（1回分）', p: 12000, inv: 1, d: '今夜のAIが、どの読み方で張り込むかを教えてもらう' },
    { id: 'car', n: '逃走車（1回分）', p: 30000, inv: 1, d: '包囲されても1回だけ無傷で振り切る（包囲されたとき自動で使う）' },
    { id: 'h6', n: '隠れ家：地下駐車場', p: 20000, d: '隠れ先が増えるほど、AIの張り込みが当たりにくくなる' },
    { id: 'h7', n: '隠れ家：廃ビル', p: 20000, d: '隠れ先が増えるほど、AIの張り込みが当たりにくくなる' },
    { id: 'h8', n: '隠れ家：屋形船', p: 25000, d: '隠れ先が増えるほど、AIの張り込みが当たりにくくなる' },
    { id: 'h9', n: '隠れ家：ビルの屋上', p: 25000, d: '隠れ先が増えるほど、AIの張り込みが当たりにくくなる' },
  ],
  look: [
    { id: 'shirt_suit', slot: 'shirt', v: 'suit', n: '黒いスーツ（赤ネクタイ）', p: 15000 },
    { id: 'shirt_lab', slot: 'shirt', v: 'lab', n: '白衣', p: 15000 },
    { id: 'shirt_aloha', slot: 'shirt', v: 'aloha', n: 'アロハシャツ', p: 10000 },
    { id: 'shirt_hood', slot: 'shirt', v: 'hood', n: '黒いパーカー（フード付き）', p: 8000 },
    { id: 'gl_black', slot: 'glasses', v: 'black', n: '黒縁メガネ', p: 5000 },
    { id: 'gl_sun', slot: 'glasses', v: 'sun', n: 'サングラス', p: 8000 },
    { id: 'gl_mono', slot: 'glasses', v: 'mono', n: '片眼鏡', p: 12000 },
    { id: 'hat_fedora', slot: 'hat', v: 'fedora', n: '中折れ帽', p: 10000 },
    { id: 'hat_knit', slot: 'hat', v: 'knit', n: 'ニット帽', p: 6000 },
    { id: 'hat_crown', slot: 'hat', v: 'crown', n: '王冠', p: 50000 },
    { id: 'pet_cat', slot: 'pet', v: 'cat', n: '黒猫（分析室で飼う）', p: 20000 },
  ],
  acc: [
    { id: 'acc_plant', n: '植木鉢の落下（カフェ）', p: 8000 },
    { id: 'acc_dumbbell', n: 'ダンベルの落下（ジム）', p: 12000 },
    { id: 'acc_vend', n: '自販機の転倒（スーパー）', p: 15000 },
    { id: 'acc_roomba', n: 'お掃除ロボットの暴走（病院）', p: 18000 },
    { id: 'acc_manhole', n: 'マンホールの蓋外れ（公園）', p: 20000 },
    { id: 'acc_thunder', n: '落雷の誘導（公園）', p: 25000 },
  ],
  theme: [
    { id: 'th_amber', v: 'amber', n: '琥珀', p: 10000 },
    { id: 'th_red', v: 'red', n: '血の赤', p: 10000 },
    { id: 'th_blue', v: 'blue', n: '深海の青', p: 10000 },
    { id: 'th_mono', v: 'mono', n: '白黒', p: 10000 },
  ],
};
const THEMES = {
  green: { n: '緑（標準）', g: '#39ff7a', gd: '#1d7a42', a: '#ffb000', t: '#c9f5d6' },
  amber: { n: '琥珀', g: '#ffb000', gd: '#7a5200', a: '#ff6a00', t: '#ffe7b8' },
  red: { n: '血の赤', g: '#ff4a4a', gd: '#7a1d1d', a: '#ffcc66', t: '#ffd6d6' },
  blue: { n: '深海の青', g: '#4fd8ff', gd: '#1d5a7a', a: '#c18cff', t: '#d6f3ff' },
  mono: { n: '白黒', g: '#eeeeee', gd: '#555555', a: '#aaaaaa', t: '#dddddd' },
};
const ACH = [
  ['first', '初仕事', '初めて標的を仕留めた', s => s.succ >= 1],
  ['nodata', '勘の鋭さ', 'データを1つも買わずに仕留めた', null],
  ['frugal', '節約の鬼', 'データ代¥250以下で仕留めた', null],
  ['streak5', '連続成功', '5件続けて成功した', s => (s.bestStreak || 0) >= 5],
  ['legend', '伝説', 'ランク「伝説」になった', s => s.pts >= 25],
  ['boss1', '大物食い', '大物を仕留めた', s => (s.bossWins || 0) >= 1],
  ['boss5', '裏社会の悪夢', '大物を5人仕留めた', s => (s.bossWins || 0) >= 5],
  ['escape', '予測不能', '最終章を逃げ切った', s => s.cleared || (s.titles || []).length > 0],
  ['ai1', '追跡AIに勝利', '追跡AI戦で逃げ切った', s => (s.aiWins || 0) >= 1],
  ['ai3', 'AI泣かせ', '追跡AI戦で3連勝した', s => (s.aiBest || 0) >= 3],
  ['daily3', '指名の常連', '今日の指名依頼を3日続けて成功した', s => (s.dailyStreak || 0) >= 3],
  ['fashion', 'おしゃれ番長', '着せ替えを3つ持っている', s => SHOP.look.filter(i => (s.owned || {})[i.id]).length >= 3],
  ['maniac', '事故マニア', '新しい事故を3つ持っている', s => SHOP.acc.filter(i => (s.owned || {})[i.id]).length >= 3],
  ['album10', '記録係', 'アルバムに10人そろった', s => (s.album || []).length >= 10],
  ['rich', '億り人の手前', '所持金が¥1,000,000を超えた', s => s.money >= 1000000],
  ['hard', '二周目の死神', '二周目（ハード）を逃げ切った', s => (s.titles || []).includes('二周目の死神')],
];

/* ================= セーブ ================= */
let S, T = null, C = null, A = null;
const OBS = {};
function newSave() { return { money: 1500, sus: 0, succ: 0, fail: 0, pts: 0, no: 0, cur: null, final: null, cleared: false, best: 0, story: {} }; }
function save() { try { localStorage.setItem('gossy-save', JSON.stringify(S)); } catch (e) { } }
function load() { try { S = JSON.parse(localStorage.getItem('gossy-save')); } catch (e) { S = null; } if (!S) S = newSave(); applyLook(); }
const KEEP = ['best', 'titles', 'owned', 'equip', 'inv', 'album', 'ach', 'aiWins', 'aiBest', 'dailyStreak', 'dailyLast', 'daily', 'shopOpen', 'bossWins'];
const keepOf = o => { const k = {}; for (const x of KEEP) if (o[x] !== undefined) k[x] = o[x]; return k; };
function applyLook() {
  const e = S.equip || {}; window.LOOK = e;
  const th = THEMES[e.theme] || THEMES.green, r = document.documentElement.style;
  r.setProperty('--g', th.g); r.setProperty('--gd', th.gd); r.setProperty('--a', th.a); r.setProperty('--t', th.t);
}
const today = (o = 0) => { const d = new Date(Date.now() + o * 864e5); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 3200); }
function checkAch(evt) {
  S.ach = S.ach || {}; const got = [];
  for (const [id, n, d, f] of ACH) if (!S.ach[id] && ((f && f(S)) || evt === id)) { S.ach[id] = 1; got.push(n); }
  if (got.length) { save(); got.forEach((n, k) => setTimeout(() => { toast(`🏆 実績解除：${n}`); SFX.success(); }, 600 + k * 900)); }
}
const dCost = (s, g) => Math.round(SRC[s][g].cost * (S.hard ? 1.5 : 1) / 10) * 10;
const dSus = (s, g) => Math.round(SRC[s][g].sus * (S.hard ? 1.5 : 1));
const unlocked = id => S.succ >= TOOLS.find(t => t.id === id).need;

/* ================= 標的の自動生成 ================= */
function baseDay(T, dow, sh = 0) {
  const a = Array(HN).fill('home');
  if (T.work.includes(dow)) {
    const c = T.C + sh;
    a[c - 6] = 'cross'; a[c - 5] = 'station';
    for (let h = c + 2; h < T.E; h++) a[h - 6] = 'office';
    a[T.E - 6] = 'station';
  }
  return a;
}
function genWeek(T, w, r) {
  const days = [...Array(7)].map((_, d) => baseDay(T, d, !T.kichou && r() < .4 ? (r() < .5 ? -1 : 1) : 0));
  const p = T.kichou ? 0.95 : T.boss ? 0.85 : 0.66;
  for (const h of T.habits) for (const dw of h.dows) {
    if (h.period === 2 && w % 2 !== h.parity) continue;
    if (r() > p) continue;
    let dd = dw, hh = h.hour;
    if (!T.kichou) { if (r() < (T.boss ? .1 : .25)) dd = (dw + (r() < .5 ? 6 : 1)) % 7; if (r() < (T.boss ? .2 : .35)) hh += r() < .5 ? -1 : 1; }
    for (let k = 0; k < h.len; k++) { const i = hh - 6 + k; if (i >= 0 && i < HN) days[dd][i] = h.place; }
  }
  return days;
}
const BOSSES = [
  { j: '裏社会の会長', c: '町の半分の借金を一人で握っている' },
  { j: '地下銀行の頭取', c: '消えた年金を三十年かけて洗った' },
  { j: '密輸王', c: '港ひとつを丸ごと自分の倉庫にした' },
  { j: '影の財務大臣', c: '予算書の数字を、毎年少しずつずらした' },
  { j: '詐欺帝国の総帥', c: '詐欺の手口を全国にフランチャイズした' },
];
const TITLES = [[1, '大物食い'], [3, '影を読む者'], [5, '裏社会の悪夢']];
function genTarget(seed, no, boss) {
  const r = rng(seed);
  const T = { seed, no, boss: !!boss };
  if (boss) no = Math.max(no, 12);
  T.name = pick(r, SEI) + ' ' + pick(r, MEI);
  const jb = pick(r, boss ? BOSSES : JOBS); T.job = jb.j; T.crime = jb.c;
  T.hobby = pick(r, HOBBIES);
  const d = clamp(no / 10 + (S && S.hard ? .5 : 0), 0, 1);
  T.kichou = boss ? false : r() > 0.12 + d * 0.5;
  T.noise = r() < 0.2 + d * 0.5 ? (r() < d * 0.6 ? 2 : 1) : 0;
  T.work = r() < 0.7 ? [0, 1, 2, 3, 4] : [1, 2, 3, 4, 5];
  T.off = [0, 1, 2, 3, 4, 5, 6].filter(x => !T.work.includes(x));
  T.C = 7 + (r() < .5 ? 1 : 0); T.E = 17 + Math.floor(r() * 3);
  T.sil = { hat: r() < .35, glasses: r() < .5, w: 0.85 + r() * 0.35, hair: r() < .5 };
  const nH = boss ? 6 : 3 + (no >= 2 ? 1 : 0) + (no >= 6 ? 1 : 0);
  const types = shuffle(r, ['gym', 'lunch', 'drink', 'hospital', 'hobby', 'super', 'park']).slice(0, nH);
  const eve = new Set();
  const freeWork = () => shuffle(r, T.work.filter(x => !eve.has(x)));
  T.habits = [];
  for (const t of types) {
    let h = null;
    if (t === 'gym') {
      if (r() < .6) { const ds = freeWork().slice(0, 2); ds.forEach(x => eve.add(x)); if (ds.length) h = { place: 'gym', dows: ds, hour: T.E + 1, len: 2 }; }
      else h = { place: 'gym', dows: [pick(r, T.off)], hour: 10, len: 2 };
    } else if (t === 'lunch') {
      h = { place: 'cafe', dows: shuffle(r, T.work).slice(0, 2 + (r() < .5 ? 1 : 0)), hour: 12, len: 1 };
    } else if (t === 'drink') {
      const fw = freeWork(); const ds = fw.includes(4) ? [4] : fw.slice(0, 1);
      ds.forEach(x => eve.add(x)); if (ds.length) h = { place: 'izakaya', dows: ds, hour: T.E + 1, len: 3 };
    } else if (t === 'hospital') {
      h = { place: 'hospital', dows: [pick(r, T.work)], hour: r() < .5 ? 10 : 15, len: 1, period: 2, parity: r() < .5 ? 0 : 1 };
    } else if (t === 'hobby') {
      h = { place: 'hobby', dows: [pick(r, T.off)], hour: 13, len: 3 };
    } else if (t === 'super') {
      const ds = freeWork().slice(0, 1 + (r() < .5 ? 1 : 0)); ds.forEach(x => eve.add(x));
      if (ds.length) h = { place: 'super', dows: ds, hour: T.E + 1, len: 1 };
    } else if (t === 'park') {
      h = { place: 'park', dows: [pick(r, T.off)], hour: 7 + (r() < .5 ? 1 : 0), len: 1 };
    }
    if (h) { h.period = h.period || 1; T.habits.push(h); }
  }
  T.hist = [];
  for (let w = 0; w < 4; w++) {
    // 大物は3週目から生活を変える（習慣のうち2つの曜日と時刻がずれる）
    if (boss && w === 2) { T.habitsOld = T.habits.map(h => ({ ...h })); shuffle(r, T.habits.filter(h => h.dows.length)).slice(0, 4).forEach(h => { const pool = h.place === 'hobby' || h.place === 'park' || h.hour === 10 && h.place === 'gym' ? T.off : T.work; h.dows = h.dows.map(x => { const c = pool.filter(y => y !== x && !h.dows.includes(y)); return c.length ? pick(r, c) : x; }); if (h.hour >= 18) h.hour = Math.min(21, h.hour + 1); }); }
    T.hist.push(...genWeek(T, w, r));
  }
  // 大物は影武者を使う：本人は家にいる時間に、影武者が店で本人のカードを使い、SNSに投稿する
  if (boss) {
    const eves = new Set(T.habits.filter(h => h.hour >= T.E).flatMap(h => h.dows));
    const dws = shuffle(r, T.work.filter(x => !eves.has(x))).concat(shuffle(r, T.work)).filter((x, k, a) => a.indexOf(x) === k).slice(0, 2);
    T.decoy = { dows: dws, i: Math.min(HN - 3, T.E + 2 - 6), place: pick(r, ['izakaya', 'gym', 'super', 'hobby']), len: 3 };
  }
  T.anom = [];
  const nA = no < 3 ? 0 : no < 7 ? (r() < .5 ? 1 : 0) : (r() < .6 ? 2 : 1);
  for (let k = 0; k < nA; k++) {
    const dd = Math.floor(r() * 28); if (T.anom.some(x => x.d === dd)) continue;
    const type = r() < .5 ? 'away' : 'sick'; T.anom.push({ d: dd, type });
    T.hist[dd] = Array(HN).fill(type === 'away' ? 'away' : 'home');
    if (type === 'sick') T.hist[dd].sick = true;
  }
  T.next = genWeek(T, 4, r);
  T.banned = T.kichou || boss ? ['home', 'office', 'cross', 'station'] : ['home', 'office'];
  T.reward = (1800 + no * 250 + (T.kichou ? 0 : 700) + T.noise * 400) * (boss ? 3 : 1);
  T.budget = Math.round((boss ? 2600 : 1500 + Math.min(no, 10) * 80) * (S && S.hard ? .85 : 1) / 10) * 10;
  return T;
}
const pname = k => k === 'hobby' && T ? T.hobby.n : PL[k].n;
const pemoji = k => k === 'hobby' && T ? T.hobby.e : PL[k].e;
function accsAt(p) { return ACCS.filter(a => a.p === p && (!a.buy || (S.owned || {})[a.buy])).map(a => a.p === 'hobby' ? { ...a, n: T.hobby.acc, fx: T.hobby.fx, an: T.hobby.an } : a); }

/* ================= データの生成 ================= */
function genObs(T, src, grade) {
  const key = src + grade; if (OBS[key]) return OBS[key];
  const g = SRC[src][grade]; const nf = [1, 1.3, 1.6][T.noise];
  const miss = Math.min(.6, (g.miss || 0) * nf), err = Math.min(.5, g.err * nf);
  const r = rng(T.seed ^ hstr(key));
  const out = []; const push = (d, i, loc) => { if (i >= 0 && i < HN) out.push({ d, i, loc, src, acc: g.acc }); };
  const other = loc => { let x; do { x = pick(r, REAL); } while (x === loc); return x; };
  for (let d = 0; d < 28; d++) {
    const day = T.hist[d];
    const dec = T.decoy && T.decoy.dows.includes(d % 7) && T.hist[d][T.decoy.i] === 'home' ? T.decoy : null;
    const runs = []; for (let i = 0; i < HN; i++) { if (i && day[i] === day[i - 1]) runs[runs.length - 1].len++; else runs.push({ s: i, len: 1, p: day[i] }); }
    if (src === 'gps') {
      for (let i = 0; i < HN; i++) { if (r() < miss) continue; let loc = day[i]; if (loc !== 'away' && r() < err) loc = other(loc); if (dec && grade === 'lo' && i >= dec.i && i < dec.i + dec.len && day[i] === 'home' && r() < .9) loc = dec.place; push(d, i, loc); }
    } else if (src === 'shop') {
      for (const u of runs) {
        if (!['cafe', 'izakaya', 'super', 'gym', 'hospital', 'hobby', 'station'].includes(u.p)) continue;
        const hours = u.p === 'station' ? [...Array(u.len)].map((_, k) => u.s + k) : [u.s + Math.floor(r() * u.len)];
        for (let i of hours) { if (r() < miss) continue; if (r() < err) i += r() < .5 ? -1 : 1; push(d, i, u.p); }
      }
    } else if (src === 'steps') {
      for (let i = 0; i < HN; i++) {
        const p = day[i]; let t = null;
        if (p === 'cross' || p === 'station') t = 'moving'; else if (p === 'gym' || p === 'park') t = 'exercise';
        if (t) { if (r() >= miss) push(d, i, t); }
        else if (p !== 'away' && r() < err * .12) push(d, i, r() < .5 ? 'moving' : 'exercise');
      }
    } else if (src === 'home') {
      for (let i = 0; i < HN; i++) {
        const awake = i <= 3 || i >= 12 || day.sick;
        if (day[i] === 'home' && awake) { if (r() >= miss) push(d, i, 'home'); }
        else if (day[i] !== 'home' && r() < err * .25) push(d, i, 'home');
      }
    } else if (src === 'sns') {
      for (const u of runs) {
        if (!['cafe', 'izakaya', 'gym', 'hobby', 'park', 'hospital', 'away'].includes(u.p)) continue;
        if (r() >= g.post) continue;
        let i = u.s + Math.floor(r() * u.len); if (r() < err) i++;
        push(d, i, r() < err ? other(u.p) : u.p);
      }
    }
  }
  if (T.decoy) for (let d = 0; d < 28; d++) {
    const dec = T.decoy; if (!dec.dows.includes(d % 7) || T.hist[d][dec.i] !== 'home') continue;
    if (src === 'shop' && r() < .9) push(d, dec.i + Math.floor(r() * dec.len), dec.place);
    if (src === 'sns' && r() < .7) push(d, dec.i + Math.floor(r() * dec.len), dec.place);
  }
  OBS[key] = out; return out;
}

/* ================= 分析エンジン ================= */
const compatible = (a, b) => a === b || (a === 'moving' && (b === 'cross' || b === 'station')) || (b === 'moving' && (a === 'cross' || a === 'station')) || (a === 'exercise' && (b === 'gym' || b === 'park')) || (b === 'exercise' && (a === 'gym' || a === 'park'));
function analyze() {
  const set = C.set; const obs = [];
  for (const s in C.bought) obs.push(...genObs(T, s, C.bought[s]));
  const groups = new Map();
  for (const o of obs) { const k = o.d * HN + o.i; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(o); }
  // 相関
  const cc = {}; let ex = 0;
  for (const g of groups.values()) {
    if (!g.some(o => o.loc === 'exercise')) continue;
    const others = new Set(g.filter(o => o.src !== 'steps' && REAL.includes(o.loc)).map(o => o.loc));
    if (!others.size) continue; ex++;
    for (const l of others) cc[l] = (cc[l] || 0) + 1;
  }
  let corrBest = null, corrRate = 0;
  for (const l in cc) if (cc[l] / ex > corrRate) { corrRate = cc[l] / ex; corrBest = l; }
  const corrMap = set.corr && corrBest && ex >= 2 && corrRate >= .5 ? corrBest : null;
  const mapLoc = l => (l === 'exercise' && corrMap) ? corrMap : l;
  const gpsAt = (d, i) => { const g = groups.get(d * HN + i); const o = g && g.find(x => x.src === 'gps'); return o ? o.loc : null; };
  const res = new Map(); let removed = 0;
  for (const [k, g] of groups) {
    let list = g;
    if (set.outlier) {
      list = list.filter(o => { if (o.src !== 'gps') return true; const a = gpsAt(o.d, o.i - 1), b = gpsAt(o.d, o.i + 1); return !(a && b && a === b && a !== o.loc); });
      removed += g.length - list.length;
      if (list.length > 1) { const best = list.reduce((m, o) => o.acc > m.acc ? o : m); removed += list.filter(o => o !== best && !compatible(o.loc, best.loc)).length; list = [best]; }
    }
    if (!list.length) continue;
    res.set(k, new Set(list.map(o => mapLoc(o.loc))));
  }
  // 曜日×時間の最頻値（その日を除く）
  const modalOf = (dw, i, skipD, skipSet) => {
    const cnt = {}; for (let w = 0; w < 4; w++) { const d = w * 7 + dw; if (d === skipD || (skipSet && skipSet.has(d))) continue; const s = res.get(d * HN + i); if (s) for (const l of s) cnt[l] = (cnt[l] || 0) + 1; }
    let b = null, bv = 0; for (const l in cnt) if (cnt[l] > bv) { bv = cnt[l]; b = l; } return b;
  };
  // 異常検知
  const anomDays = new Set(); const anomInfo = [];
  for (let d = 0; d < 28; d++) {
    let cmp = 0, mis = 0;
    for (let i = 0; i < HN; i++) { const s = res.get(d * HN + i); if (!s) continue; const m = modalOf(d % 7, i, d); if (!m) continue; cmp++; if (!s.has(m)) mis++; }
    if (cmp >= 4 && mis / cmp >= .6) { anomDays.add(d); anomInfo.push({ d, rate: mis / cmp }); }
  }
  const skip = set.anom ? anomDays : null;
  // クラスタ（曜日のグループ）
  const modal = [...Array(7)].map((_, dw) => [...Array(HN)].map((_, i) => modalOf(dw, i, -1, skip)));
  const par = [0, 1, 2, 3, 4, 5, 6]; const find = x => par[x] === x ? x : (par[x] = find(par[x]));
  for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) {
    let cmp = 0, eq = 0; for (let i = 0; i < HN; i++) { if (modal[a][i] && modal[b][i]) { cmp++; if (modal[a][i] === modal[b][i]) eq++; } }
    if (cmp >= 6 && eq / cmp >= .85) par[find(a)] = find(b);
  }
  const groupOf = [...Array(7)].map((_, d) => [0, 1, 2, 3, 4, 5, 6].filter(x => find(x) === find(d)));
  A = { res, removed, corrBest, corrRate, ex, corrMap, anomDays, anomInfo, groupOf, nObs: obs.length };
}
function countKN(loc, dows, weeks, i) {
  let k = 0, n = 0;
  for (const w of weeks) for (const dw of dows) { const d = w * 7 + dw; if (C.set.anom && A.anomDays.has(d)) continue; const s = A.res.get(d * HN + i); if (!s) continue; n++; if (s.has(loc)) k++; }
  return { k, n };
}
function est(loc, dow, i) {
  const dows = C.set.cluster ? A.groupOf[dow] : [dow];
  let weeks = [0, 1, 2, 3], parity = false;
  let drift = false;
  if (C.set.ts) { const a = countKN(loc, dows, [0, 2], i), b = countKN(loc, dows, [1, 3], i); if (a.n && b.n && Math.abs(a.k / a.n - b.k / b.n) >= .5) { weeks = [0, 2]; parity = true; } else { const e = countKN(loc, dows, [0, 1], i), l = countKN(loc, dows, [2, 3], i); if (e.n && l.n && Math.abs(e.k / e.n - l.k / l.n) >= .5) { weeks = [2, 3]; drift = true; } } }
  const { k, n } = countKN(loc, dows, weeks, i);
  return { k, n, p: (k + 1) / (n + 2), parity, drift, dows };
}
function weekDots(loc, dow, i) {
  return [0, 1, 2, 3].map(w => { const d = w * 7 + dow; const s = A.res.get(d * HN + i); if (!s || (C.set.anom && A.anomDays.has(d))) return '·'; return s.has(loc) ? '●' : '○'; });
}

/* ================= 画面の切り替え・共通 ================= */
function show(id) { document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id)); window.scrollTo(0, 0); SFX.bgm({ city: 'city', final: 'final', over: 'none' }[id] || 'lab'); }
function susUpdate(pulse) {
  $('#susf').style.height = clamp(S.sus, 0, 100) + '%';
  if (pulse) { const b = $('#sus'); b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); if (navigator.vibrate) navigator.vibrate(30); }
}
function addSus(v) {
  const before = S.sus;
  S.sus = clamp(S.sus + v, 0, 100); susUpdate(v > 0); save(); if (v > 0) SFX.alert();
  for (const [th, line] of [[30, '警告。不審なデータアクセスを、検知しました。'], [60, 'アクセス元の、絞り込みを開始します。'], [85, '対象の特定まで、あと少しです。']]) if (before < th && S.sus >= th && S.sus < 100) { setTimeout(() => VOICE.say('ai', line), 350); break; }
  if (S.sus >= 100) { setTimeout(() => gameOver('怪しさが限界に達した。'), 500); return true; }
  return false;
}
function modal(html, btns = [['閉じる', null]]) {
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="panel">${html}<div class="row" id="mb"></div></div>`;
  btns.forEach(([t, f, cls]) => { const b = document.createElement('button'); b.className = 'btn ' + (cls || ''); b.textContent = t; b.onclick = () => { m.remove(); f && f(); }; $('#mb', m).appendChild(b); });
  document.body.appendChild(m);
}
function silSVG(sil, color = '#39ff7a') {
  const w = 30 * sil.w;
  return `<svg viewBox="0 0 100 120"><rect x="1" y="1" width="98" height="118" rx="6" fill="#06100a" stroke="${color}" stroke-opacity=".4"/>
  <path d="M${50 - w} 120 Q${50 - w} 78 50 76 Q${50 + w} 78 ${50 + w} 120Z" fill="${color}" fill-opacity=".25"/>
  <circle cx="50" cy="50" r="19" fill="${color}" fill-opacity=".25"/>
  ${sil.hair ? `<path d="M31 47 Q33 26 50 28 Q67 26 69 47 Q60 36 50 38 Q40 36 31 47Z" fill="${color}" fill-opacity=".35"/>` : ''}
  ${sil.hat ? `<rect x="26" y="30" width="48" height="5" fill="${color}" fill-opacity=".5"/><rect x="35" y="16" width="30" height="16" fill="${color}" fill-opacity=".5"/>` : ''}
  ${sil.glasses ? `<g stroke="${color}" stroke-width="2" fill="none"><circle cx="42" cy="52" r="5"/><circle cx="58" cy="52" r="5"/><path d="M47 52h6"/></g>` : ''}
  <text x="50" y="58" font-size="14" text-anchor="middle" fill="${color}">?</text></svg>`;
}

/* ================= タイトル・拠点 ================= */
function gossyArt() {
  return `<svg viewBox="0 0 512 512" style="width:100%;max-width:340px">${defs}<rect width="512" height="512" fill="url(#bg)"/>
  <rect x="250" y="20" width="240" height="150" rx="8" fill="#041a0b" stroke="#39ff7a" stroke-width="3" opacity=".8"/>
  <polyline points="266,140 300,110 330,124 360,80 392,96 420,60 470,40" fill="none" stroke="#39ff7a" stroke-width="4"/>
  <circle cx="420" cy="60" r="10" fill="none" stroke="#ffb000" stroke-width="3"/>
  <g fill="#39ff7a" opacity=".7" font-family="monospace" font-size="18"><text x="266" y="48">target.predict()</text></g>
  <g transform="translate(26 6) scale(.9)">${face()}${hands()}</g>${(S && S.equip && S.equip.pet) ? petCat(372, 176, 1.1) : ''}</svg>`;
}
function title() {
  load(); susUpdate();
  $('#titleArt').innerHTML = gossyArt();
  $('#btnCont').style.display = (S.no > 0 || S.cur) ? 'block' : 'none';
  show('title');
}
function hub() {
  C = S.cur; T = null; if (S.cleared) S.shopOpen = true; applyLook(); save(); susUpdate(); checkAch();
  const fun = S.shopOpen, dailyDone = S.daily === today();
  const canFinal = S.succ >= FINAL_AT && !S.cleared;
  const nextTool = TOOLS.find(t => S.succ < t.need);
  let story = '';
  if (S.succ >= 7 && !S.cleared) story = `<div class="panel small a">> 警告：追跡AIのログに「G」で始まる行が増えている。<br>> 誰かが、こちらの曜日と時間を数えている。</div>`;
  $('#hub').innerHTML = `
  <div class="row" style="align-items:center"><h2 class="glow" style="flex:1">&gt; 分析室${S.hard ? ' <span class="r">HARD</span>' : ''}</h2><div style="flex:none;width:64px;border-radius:10px;overflow:hidden;border:1px solid #1d7a42">${gossyArt().replace('max-width:340px','display:block')}</div></div>
  <div class="panel">
    <div class="kv"><span>ランク</span><b class="a">${rankOf(S.pts)}</b></div>
    <div class="kv"><span>所持金</span><b>${yen(S.money)}</b></div>
    <div class="kv"><span>成功 / 失敗</span><b>${S.succ} / ${S.fail}</b></div>
    <div class="kv"><span>評価ポイント</span><b>${S.pts.toFixed(1)}</b></div>
    ${(S.titles || []).length ? `<div class="kv"><span>称号</span><b class="a small">${S.titles.join('・')}</b></div>` : ''}
    ${S.bossWins ? `<div class="kv"><span>仕留めた大物</span><b>${S.bossWins}人</b></div>` : ''}
    <div style="margin-top:8px">怪しさ ${Math.round(S.sus)}%</div><div class="meter"><i style="width:${S.sus}%"></i></div>
    ${nextTool ? `<div class="small dim" style="margin-top:6px">次の道具「${nextTool.n}」まで あと${nextTool.need - S.succ}件の成功</div>` : ''}
  </div>
  ${story}
  ${S.cur ? `<button class="btn a" id="hResume">依頼のつづき</button>` : `<button class="btn" id="hNext">次の依頼を受ける</button>`}
  ${S.cleared && !S.cur ? `<button class="btn a" id="hBoss">大物の依頼（報酬・評価3倍）</button>` : ''}
  ${S.cleared && !S.hard && !S.cur ? `<button class="btn r" id="hHard">二周目（ハード）を始める</button>` : ''}
  ${canFinal ? `<button class="btn r" id="hFinal">最終章：予測される側</button>` : ''}
  ${S.final ? `<button class="btn r" id="hFinal2">最終章のつづき</button>` : ''}
  ${fun ? `<div class="panel"><div class="small a">クリア後のお楽しみ</div><div class="hide" style="margin-top:6px">
    <button class="btn" id="hDaily" ${S.cur || dailyDone ? 'disabled' : ''}>📅 今日の指名依頼${dailyDone ? '<br><span class="small">（済）</span>' : ''}</button>
    <button class="btn r" id="hAI" ${S.cur || S.final ? 'disabled' : ''}>🛰 追跡AI戦</button>
    <button class="btn a" id="hShop">🕶 闇市・着替え</button>
    <button class="btn" id="hAlbum">📰 標的アルバム</button>
    <button class="btn" id="hAch">🏆 実績</button>
    <button class="btn" id="hRec" style="font-size:12px">AI戦 ${S.aiWins || 0}勝<br>最高${S.aiBest || 0}連勝${S.dailyStreak ? `・指名${S.dailyStreak}日連続` : ''}</button>
  </div></div>` : ''}
  <button class="btn a" id="hQuiet" ${S.cur ? 'disabled' : ''}>おとなしくする（怪しさ −${S.hard ? 15 : 25} ／ 生活費 −¥200）</button>
  <button class="btn" id="hSnd" style="border-color:#335">効果音：${SFX.on ? 'オン 🔊' : 'オフ 🔇'}</button>
  <button class="btn" id="hBgm" style="border-color:#335">BGM：${SFX.bgmOn ? 'オン 🎵' : 'オフ 🔇'}</button>
  <button class="btn" id="hVoice" style="border-color:#335">ボイス：${VOICE.on ? 'オン 🗣' : 'オフ 🔇'}</button>
  <button class="btn" id="hHelp" style="border-color:#335">遊び方</button>
  <button class="btn" id="hTitle" style="border-color:#335">タイトルへ</button>`;
  if ($('#hNext')) $('#hNext').onclick = () => newContract(false);
  if ($('#hResume')) $('#hResume').onclick = () => openContract();
  if ($('#hFinal')) $('#hFinal').onclick = () => startFinal(false);
  if ($('#hBoss')) $('#hBoss').onclick = () => newContract(true);
  if ($('#hHard')) $('#hHard').onclick = () => modal(`<h3 class="r">二周目（ハード）</h3><div class="small">成功数・所持金・ランクを0に戻して、最初からやり直す。称号は残る。<br><br>・データの値段と怪しさの上がり方が1.5倍<br>・道具を使ったときの怪しさが2倍<br>・依頼の合間に怪しさが自然には下がらない／おとなしくしても−15まで<br>・調査予算が少なめ、最初から気まぐれな標的が多い<br>・最終章の追跡AIは、張り込む場所が多い<br>・評価は1.5倍</div>`, [['やめる', null], ['始める', () => { const keep = keepOf(S); keep.best = Math.max(S.best || 0, S.pts); S = Object.assign(newSave(), keep); S.hard = true; save(); susUpdate(); hub(); }, 'r']]);
  if ($('#hFinal2')) $('#hFinal2').onclick = finalScreen;
  if ($('#hDaily')) $('#hDaily').onclick = () => newContract(false, true);
  if ($('#hAI')) $('#hAI').onclick = () => startFinal(true);
  if ($('#hShop')) $('#hShop').onclick = () => shopScreen('ai');
  if ($('#hAlbum')) $('#hAlbum').onclick = albumScreen;
  if ($('#hAch')) $('#hAch').onclick = achScreen;
  $('#hQuiet').onclick = () => { S.money = Math.max(0, S.money - 200); S.sus = Math.max(0, S.sus - (S.hard ? 15 : 25)); save(); susUpdate(); hub(); };
  $('#hSnd').onclick = () => { SFX.setOn(!SFX.on); hub(); };
  $('#hBgm').onclick = () => { SFX.setBgm(!SFX.bgmOn); hub(); };
  $('#hVoice').onclick = () => { VOICE.setOn(!VOICE.on); hub(); };
  $('#hHelp').onclick = help;
  $('#hTitle').onclick = title;
  show('hub');
}
function help() {
  modal(`<h3>遊び方</h3><div class="small">
  1. <b>依頼</b>：裏社会から標的が届く。<br>
  2. <b>データ</b>：調査予算でデータを買う。高いほど正確。買うたびに<span class="a">怪しさ</span>が上がる。<br>
  3. <b>分析</b>：曜日×時間の表で、標的が「いつ・どこに」いるかを読む。道具を使うと精度が上がるが、使うたびに少し怪しまれる。<br>
  4. <b>実行</b>：来週の曜日・時刻・場所を決め、事故を仕込む。自信度＝成功率の目安。<br>
  ・件数が少ないマスの100%は信じすぎないこと（過学習）。自信度は件数が多いほど上がる。<br>
  ・残った調査予算は報酬に上乗せ。少ないデータで当てるほど評価が上がる。<br>
  ・怪しさが100%で逮捕。依頼の合間に「おとなしくする」と下がる。</div>`);
}
function gameOver(why) {
  const best = Math.max(S.best || 0, S.pts); const succ = S.succ;
  const keep = keepOf(S), hard = S.hard; S = Object.assign(newSave(), keep); S.best = best; S.hard = hard; save(); susUpdate(); SFX.ambient(false); SFX.arrest(); setTimeout(() => VOICE.say('ai', '対象を、確保しました。'), 900);
  $('#over').innerHTML = `<div class="big r glow">逮捕</div><div class="panel">${why}<br><br>ゴッシーの行動パターンは、すでに読まれていた。<br>取調室のモニターに、見覚えのあるグラフが映っている。</div>
  <div class="panel small">成功 ${succ}件 ／ 最高評価 ${best.toFixed(1)}</div><button class="btn" id="oRe">最初からやり直す</button>`;
  $('#oRe').onclick = hub; show('over');
}

/* ================= 依頼 ================= */
function newContract(boss, daily) {
  S.no++; addSus(S.hard ? 0 : -5);
  const seed = daily ? hstr('gossy-daily-' + today()) : (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
  if (daily) S.daily = today();
  S.cur = { seed, no: daily ? 10 : S.no, boss: !!boss, daily: !!daily, spent: 0, bought: {}, used: {}, set: { outlier: false, corr: false, ts: false, cluster: false, anom: false }, tab: 'job', view: 'heat', place: 'all', sel: null, pred: null };
  save(); openContract();
}
function openContract() {
  C = S.cur; for (const k in OBS) delete OBS[k];
  T = genTarget(C.seed, C.no, C.boss); analyze();
  show('job'); renderJob();
}
function renderJob() {
  const left = T.budget - C.spent;
  $('#job').innerHTML = `
  <div class="head"><span>${C.daily ? '<b class="a">指名</b> ' : ''}${T.boss ? '<b class="r">大物</b> ' : ''}依頼 #${C.no}</span><span>予算 <b class="g">${yen(left)}</b></span><span>怪しさ <b class="a">${Math.round(S.sus)}%</b></span></div>
  <div class="tabs">${[['job', '依頼'], ['data', 'データ'], ['ana', '分析'], ['go', '実行']].map(([k, n]) => `<button class="tab ${C.tab === k ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</div>
  <div id="jc"></div>`;
  document.querySelectorAll('.tab').forEach(b => b.onclick = () => { C.tab = b.dataset.t; save(); renderJob(); });
  ({ job: tabJob, data: tabData, ana: tabAna, go: tabGo })[C.tab]();
}
function tabJob() {
  if (!C.voiced) { C.voiced = 1; save(); const line = `標的は、${T.name.replace(' ', '')}。${T.job}だ。${T.crime}。報酬は${T.reward}円。${T.banned.length > 2 ? '自宅と、職場と、通勤路は護衛がついている。' : '自宅と、職場は護衛がついている。'}${T.boss ? '影武者を使う男だ。気をつけろ。' : ''}…頼んだぞ。`; setTimeout(() => { if (S.cur) VOICE.say('client', line); }, 400); }
  $('#jc').innerHTML = `
  <div class="panel card">${silSVG(T.sil, '#ffb000')}<div>
    <div class="small dim">標的</div><div style="font-size:18px" class="a">${T.name}</div>
    <div>${T.job}</div><div class="small dim">罪状：${T.crime}</div></div></div>
  <div class="panel">
    <div class="kv"><span>報酬</span><b class="g">${yen(T.reward)}</b></div>
    <div class="kv"><span>調査予算</span><b>${yen(T.budget)}</b></div>
    <div class="kv"><span>期限</span><b>来週の月〜日</b></div>
    <div class="kv"><span>依頼主のメモ</span><b class="small">${T.kichou ? '時計みたいに几帳面な奴だ' : '気まぐれで、予定が読めない奴だ'}</b></div>
    ${T.boss ? `<div class="kv"><span>情報屋の話</span><b class="small a">影武者を使うらしい。カードもSNSも本人とは限らない。最近、生活を変えたとも聞く</b></div>` : ''}
    <div class="kv"><span>依頼主の条件</span><b class="small r">${T.banned.length > 2 ? '自宅・職場・通勤路は護衛付き。そこ以外で' : '自宅と職場は護衛付き。そこ以外で'}</b></div>
    <div class="kv"><span>データの汚れ</span><b class="small">${['少ない', 'ふつう', 'ひどい'][T.noise]}</b></div>
  </div>
  <div class="log">&gt; 依頼を受信。\n&gt; 直接は手を下さない。「事故」は予測どおりに起きる。\n&gt; まずはデータを買え。ただし追跡AIが見ている。</div>
  <button class="btn" id="toData">データを集める →</button>`;
  $('#toData').onclick = () => { C.tab = 'data'; renderJob(); };
}
function tabData() {
  const left = T.budget - C.spent;
  let h = `<div class="small dim">過去4週間分のデータを買う。正確なデータほど高く、追跡AIに見つかりやすい。買ったデータは取り消すと代金が戻る（ただし一度上がった怪しさは戻らない）。</div>`;
  for (const s in SRC) {
    const o = SRC[s]; const got = C.bought[s];
    h += `<div class="src"><div class="nm">${o.n}</div><div class="small dim">${o.d}</div><div class="bt">
    ${['lo', 'hi'].map(g => { const q = o[g]; const isGot = got === g; const room = left + (got ? dCost(s, got) : 0); const dis = !isGot && dCost(s, g) > room; return `<button data-s="${s}" data-g="${g}" class="${isGot ? 'got' : ''}" ${dis ? 'disabled' : ''}>${isGot ? '✓ ' : ''}${g === 'lo' ? '安物' : '高級'} ${yen(dCost(s, g))}<br><span class="small">${isGot ? 'タップで取り消す' : `精度${'★'.repeat(g === 'lo' ? 2 : 4)} 怪しさ+${dSus(s, g)}`}</span></button>`; }).join('')}
    </div></div>`;
  }
  h += `<button class="btn" id="toAna">分析する →</button>`;
  $('#jc').innerHTML = h;
  document.querySelectorAll('.src .bt button').forEach(b => b.onclick = () => {
    const s = b.dataset.s, g = b.dataset.g; const q = SRC[s][g]; const got = C.bought[s];
    if (got === g) { delete C.bought[s]; C.spent -= dCost(s, g); save(); SFX.cancel(); analyze(); renderJob(); return; } // 取り消し：代金は戻る（怪しさは戻らない）
    const room = T.budget - C.spent + (got ? dCost(s, got) : 0);
    if (dCost(s, g) > room) return;
    if (got) C.spent -= dCost(s, got);
    C.bought[s] = g; C.spent += dCost(s, g); save(); SFX.buy();
    if (addSus(dSus(s, g))) return;
    analyze(); renderJob();
  });
  $('#toAna').onclick = () => { C.tab = 'ana'; renderJob(); };
}
function placeCol(k) { return PL[k].c; }
function tabAna() {
  if (!Object.keys(C.bought).length) { $('#jc').innerHTML = `<div class="panel">データがまだない。<br>「データ」で何か買うか、当てずっぽうで「実行」へ。</div>`; return; }
  let h = `<div class="small dim">道具（使うと怪しさが少し上がる）</div><div class="chips">`;
  for (const t of TOOLS) { const ok = unlocked(t.id); h += `<button class="chip ${C.set[t.id] ? 'on' : ''} ${ok ? '' : 'lock'}" data-tool="${t.id}">${ok ? '' : '🔒'}${t.n}</button>`; }
  h += `</div><div id="toolInfo" class="small"></div>`;
  h += `<div class="chips"><button class="chip ${C.view === 'heat' ? 'on' : ''}" data-v="heat">曜日×時間</button><button class="chip ${C.view === 'tl' ? 'on' : ''}" data-v="tl">生データ（4週間）</button></div>`;
  if (C.view === 'heat') {
    h += `<div class="chips"><button class="chip ${C.place === 'all' ? 'on' : ''}" data-p="all">全体</button>${REAL.map(k => `<button class="chip ${C.place === k ? 'on' : ''}" data-p="${k}">${pname(k)}</button>`).join('')}</div>`;
    h += heatHTML() + `<div id="detail"></div>`;
  } else h += tlHTML();
  h += legendHTML();
  $('#jc').innerHTML = h;
  // 道具の説明
  const info = [];
  if (C.set.outlier) info.push(`外れ値：${A.removed}件を除外`);
  if (C.set.corr) info.push(A.corrBest && A.ex >= 2 ? `相関：運動中 ↔ ${pname(A.corrBest)} 一致率${Math.round(A.corrRate * 100)}%（${A.ex}件）${A.corrMap ? ' → 同じものとみなす' : ' → 弱いので使わない'}` : '相関：運動中と重なるデータが足りない（歩数計＋ほかのデータが必要）');
  if (C.set.cluster) { const seen = new Set(); const gs = []; for (let d = 0; d < 7; d++) { const g = A.groupOf[d]; const k = g.join(); if (!seen.has(k)) { seen.add(k); gs.push(g.map(x => DOW[x]).join('')); } } info.push('クラスタ：' + gs.join(' ／ ')); }
  if (C.set.anom) info.push('異常検知：' + (A.anomInfo.length ? A.anomInfo.map(x => `${Math.floor(x.d / 7) + 1}週目${DOW[x.d % 7]}`).join('、') + ' を除外' : '異常な日は見つからない'));
  if (C.set.ts) info.push('時系列：マスを選ぶと週ごとの並びが見える（来週は1・3週目と同じ並び）');
  $('#toolInfo').innerHTML = info.map(x => '&gt; ' + x).join('<br>');
  document.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => {
    const t = TOOLS.find(x => x.id === b.dataset.tool);
    if (!unlocked(t.id)) { modal(`<h3>🔒 ${t.n}</h3><div class="small">${t.d}<br><br>成功${t.need}件で解放。</div>`); return; }
    C.set[t.id] = !C.set[t.id];
    if (C.set[t.id] && !C.used[t.id]) { C.used[t.id] = 1; save(); if (addSus(t.sus * (S.hard ? 2 : 1))) return; if (!S.story['t_' + t.id]) { S.story['t_' + t.id] = 1; save(); modal(`<h3>${t.n}</h3><div class="small">${t.d}</div>`); } }
    save(); analyze(); renderJob();
  });
  document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { C.view = b.dataset.v; save(); renderJob(); });
  document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { C.place = b.dataset.p; save(); renderJob(); });
  document.querySelectorAll('.heat .c[data-dw]').forEach(c => c.onclick = () => { C.sel = [+c.dataset.dw, +c.dataset.i]; save(); renderJob(); });
  if (C.view === 'heat' && C.sel) detail();
}
function cellAll(dw, i) {
  let best = null, bp = 0, bk = 0, bn = 0;
  for (const k of REAL) { const e = est(k, dw, i); if (e.k && (e.k / e.n > bp || (e.k / e.n === bp && e.k > bk))) { bp = e.k / e.n; best = k; bk = e.k; bn = e.n; } }
  return { best, bp, bk, bn };
}
function heatHTML() {
  let h = `<div class="grid heat"><div class="c lb"></div>${DOW.map(d => `<div class="c lb">${d}</div>`).join('')}`;
  for (let i = 0; i < HN; i++) {
    h += `<div class="c lb">${i + 6}時</div>`;
    for (let dw = 0; dw < 7; dw++) {
      const sel = C.sel && C.sel[0] === dw && C.sel[1] === i ? 'sel' : '';
      if (C.place === 'all') {
        const c = cellAll(dw, i);
        if (!c.best) { h += `<div class="c ${sel}" data-dw="${dw}" data-i="${i}">·</div>`; continue; }
        const col = placeCol(c.best);
        h += `<div class="c ${sel}" data-dw="${dw}" data-i="${i}" style="background:${col}${Math.round(30 + c.bp * 160).toString(16).padStart(2, '0')};color:#001408">${PL[c.best].g}</div>`;
      } else {
        const e = est(C.place, dw, i);
        if (!e.n) { h += `<div class="c ${sel}" data-dw="${dw}" data-i="${i}">·</div>`; continue; }
        const a = e.k / e.n;
        h += `<div class="c ${sel}" data-dw="${dw}" data-i="${i}" style="background:rgba(57,255,122,${(.06 + a * .8).toFixed(2)});color:${a > .5 ? '#001408' : '#cfe'}">${e.k ? Math.round(e.p * 100) : ''}</div>`;
      }
    }
  }
  return h + `</div><div class="small dim">${C.place === 'all' ? '色の濃さ＝その場所にいた割合。マスをタップで詳しく' : '数字＝自信度（％）。マスをタップで詳しく'}</div>`;
}
function tlHTML() {
  let h = `<div class="small dim">1行＝1日、左から6時〜23時。記号はその時間に見えた場所（*は食い違いあり）</div><div class="grid tl"><div class="c lb"></div>${[...Array(HN)].map((_, i) => `<div class="c lb" style="font-size:8px">${i % 3 === 0 ? i + 6 : ''}</div>`).join('')}`;
  for (let d = 0; d < 28; d++) {
    const bad = C.set.anom && A.anomDays.has(d);
    h += `<div class="c lb ${bad ? 'bad' : ''}" style="font-size:9px">${bad ? '⚠' : ''}${Math.floor(d / 7) + 1}${DOW[d % 7]}</div>`;
    for (let i = 0; i < HN; i++) {
      const s = A.res.get(d * HN + i);
      if (!s) { h += `<div class="c" style="opacity:${bad ? .3 : 1}"></div>`; continue; }
      const arr = [...s]; const k = arr.find(x => REAL.includes(x)) || arr[0];
      h += `<div class="c" style="background:${placeCol(k)}${bad ? '44' : 'bb'};color:#001408">${PL[k].g}${arr.length > 1 ? '*' : ''}</div>`;
    }
  }
  return h + '</div>';
}
function legendHTML() {
  return `<div class="legend panel">${[...REAL, 'moving', 'exercise', 'away'].map(k => `<span><b style="background:${placeCol(k)}">${PL[k].g}</b>${pname(k)}</span>`).join('')}</div>`;
}
function detail() {
  const [dw, i] = C.sel;
  const rows = REAL.map(k => ({ k, e: est(k, dw, i) })).filter(x => x.e.k > 0).sort((a, b) => b.e.p - a.e.p);
  const n = rows.length ? rows[0].e.n : est('home', dw, i).n;
  let h = `<div class="panel"><h3>${DOW[dw]}曜 ${i + 6}時</h3>`;
  if (!rows.length) h += `<div class="small">観測なし（${n}日分）。ここに賭けるのは当てずっぽう。</div>`;
  for (const { k, e } of rows) {
    h += `<div class="kv"><span>${pemoji(k)} ${pname(k)} <span class="small dim">${e.k}/${e.n}日${e.dows.length > 1 ? `（${e.dows.map(x => DOW[x]).join('')}まとめ）` : ''}${e.parity ? '・隔週' : ''}${e.drift ? '・最近の2週' : ''}</span></span><span><b class="a">${Math.round(e.p * 100)}%</b> ${T.banned.includes(k) ? '<span class="small r">護衛</span>' : `<button class="chip" data-aim="${k}">狙う</button>`}</span></div>`;
    if (C.set.ts) h += `<div class="dots small dim">　週: ${weekDots(k, dw, i).map(x => `<span>${x}</span>`).join('')} → 来週</div>`;
  }
  if (rows.length && rows[0].e.n <= 2) h += `<div class="small a">※ 根拠が${rows[0].e.n}日分しかない。たまたまかもしれない。</div>`;
  // データごとの内訳：どのデータが、どの週に、どこと言っているか
  const srcs = Object.keys(C.bought);
  if (srcs.length) {
    h += `<div class="small dim" style="margin-top:8px">データごとの内訳（この曜日・時刻）</div><div class="grid" style="grid-template-columns:96px repeat(4,1fr);gap:2px">
    <div class="c lb"></div>${[1, 2, 3, 4].map(w => `<div class="c lb">${w}週目</div>`).join('')}`;
    for (const sk of srcs) {
      const g = C.bought[sk]; const obs = genObs(T, sk, g);
      h += `<div class="c lb" style="justify-content:flex-start;font-size:10px">${g === 'lo' ? '安' : '<span class="g">高</span>'} ${SRC[sk].n}</div>`;
      for (let w = 0; w < 4; w++) {
        const d = w * 7 + dw; const hit = [...new Set(obs.filter(o => o.d === d && o.i === i).map(o => o.loc))];
        h += hit.length ? `<div class="c" style="background:${placeCol(hit[0])}bb;color:#001408">${hit.map(k => PL[k].g).join('')}</div>` : `<div class="c" style="opacity:.5">·</div>`;
      }
    }
    h += `</div><div class="small dim">データ同士で場所が食い違う週は、どれかが嘘か間違い。高級ほど信用できる。</div>`;
  }
  h += `</div>`;
  $('#detail').innerHTML = h;
  document.querySelectorAll('[data-aim]').forEach(b => b.onclick = () => { C.pred = { dow: dw, i, place: b.dataset.aim, acc: 0 }; C.tab = 'go'; save(); renderJob(); });
}
function tabGo() {
  const OK = REAL.filter(k => !T.banned.includes(k));
  if (!C.pred || !OK.includes(C.pred.place)) C.pred = { dow: C.pred ? C.pred.dow : 0, i: C.pred ? C.pred.i : 12, place: OK.includes('cafe') ? 'cafe' : OK[0], acc: 0 };
  const P = C.pred; const e = Object.keys(C.bought).length ? est(P.place, P.dow, P.i) : { k: 0, n: 0, p: .5 };
  const accs = accsAt(P.place); if (P.acc >= accs.length) P.acc = 0;
  let h = `<div class="small dim">来週のいつ・どこに仕掛けるか</div>
  <div class="sel3">${DOW.map((d, k) => `<button class="chip ${P.dow === k ? 'on' : ''}" data-d="${k}">${d}</button>`).join('')}</div>
  <div class="row" style="margin-top:6px"><select id="sH">${[...Array(HN)].map((_, i) => `<option value="${i}" ${P.i === i ? 'selected' : ''}>${i + 6}:00〜</option>`).join('')}</select>
  <select id="sP">${OK.map(k => `<option value="${k}" ${P.place === k ? 'selected' : ''}>${pemoji(k)} ${pname(k)}</option>`).join('')}</select></div>
  <div class="panel"><div class="small dim" style="text-align:center">予測の自信度（成功率の目安）</div>
  <div class="conf glow">${Object.keys(C.bought).length ? Math.round(e.p * 100) + '%' : '??%'}</div>
  <div class="small dim" style="text-align:center">${Object.keys(C.bought).length ? `根拠 ${e.k}/${e.n}日${e.parity ? '・隔週を考慮' : ''}${e.dows && e.dows.length > 1 ? '・' + e.dows.map(x => DOW[x]).join('') + 'まとめ' : ''}` : 'データなし'}</div></div>
  <div class="small dim">仕込む事故（所持金 ${yen(S.money)} から支払い）</div>
  ${accs.map((a, k) => `<label class="acc"><input type="radio" name="acc" value="${k}" ${P.acc === k ? 'checked' : ''}><span style="flex:1">${a.fx} ${a.n}<br><span class="small dim">${yen(a.cost)} ／ 目撃されやすさ ${'●'.repeat(Math.ceil(a.wit * 10 / 3))}</span></span></label>`).join('')}
  <button class="btn a" id="doGo" ${S.money < accs[P.acc].cost ? 'disabled' : ''}>仕掛ける</button>
  ${S.money < accs[P.acc].cost ? '<div class="small r">所持金が足りない。安い事故を選ぶか、依頼を捨てるしかない。</div><button class="btn r" id="abandon">依頼を捨てる</button>' : ''}`;
  $('#jc').innerHTML = h;
  document.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { P.dow = +b.dataset.d; save(); renderJob(); });
  $('#sH').onchange = ev => { P.i = +ev.target.value; save(); renderJob(); };
  $('#sP').onchange = ev => { P.place = ev.target.value; P.acc = 0; save(); renderJob(); };
  document.querySelectorAll('input[name=acc]').forEach(r => r.onchange = () => { P.acc = +r.value; save(); renderJob(); });
  $('#doGo').onclick = execute;
  if ($('#abandon')) $('#abandon').onclick = () => { S.cur = null; S.fail++; save(); hub(); };
}

/* ================= 実行と結果 ================= */
function execute() {
  const P = C.pred; const a = accsAt(P.place)[P.acc];
  S.money -= a.cost;
  const r = rng(C.seed ^ 0xabc123 ^ (P.dow * 97 + P.i * 13));
  const day = T.next[P.dow];
  const success = day[P.i] === P.place;
  const witness = success && r() < a.wit;
  const plan = { day, dow: P.dow, i: P.i, place: P.place, acc: a, success, witness };
  const e = Object.keys(C.bought).length ? est(P.place, P.dow, P.i) : { p: .5 };
  plan.conf = e.p;
  save();
  City.start(plan, () => result(plan));
}
function result(plan) {
  const left = T.budget - C.spent;
  let html = '', bossMsg = '';
  if (plan.success) {
    const eff = left / T.budget; const pts = (1 + 2 * eff) * (S.hard ? 1.5 : 1) * (T.boss ? 3 : 1);
    const dailyBonus = C.daily ? T.reward : 0;
    S.money += T.reward + left + dailyBonus; S.succ++; S.pts += pts;
    S.streak = (S.streak || 0) + 1; S.bestStreak = Math.max(S.bestStreak || 0, S.streak);
    if (C.daily) { S.dailyStreak = S.dailyLast === today(-1) ? (S.dailyStreak || 0) + 1 : 1; S.dailyLast = today(); bossMsg += `<div class="panel a">指名依頼の特別報酬 ${yen(dailyBonus)}（${S.dailyStreak}日連続）</div>`; }
    S.album = S.album || []; S.album.unshift({ name: T.name, job: T.job, crime: T.crime, place: pname(plan.place), acc: plan.acc.n, dow: plan.dow, hour: plan.i + 6, boss: T.boss, date: today(), age: 40 + (T.seed % 25), sil: T.sil }); S.album = S.album.slice(0, 120);
    if (!Object.keys(C.bought).length) checkAch('nodata'); else if (C.spent <= 250) checkAch('frugal');
    if (T.boss) { S.bossWins = (S.bossWins || 0) + 1; S.titles = S.titles || []; for (const [n, ttl] of TITLES) if (S.bossWins === n && !S.titles.includes(ttl)) { S.titles.push(ttl); bossMsg += `<div class="panel a">称号「${ttl}」を手に入れた。</div>`; } }
    const lines = [`翌朝のニュースは天気予報より短かった。`, `町内会の回覧板に「足元にご注意を」と一行だけ載った。`, `保険会社だけが少し困った顔をした。`, `誰も泣かなかった。依頼主だけが小さく笑った。`];
    html = `<div class="big g glow">成功</div><div class="panel">${T.name}（${T.job}）は、${DOW[plan.dow]}曜${plan.i + 6}時の${pname(plan.place)}で「${plan.acc.n}」という不幸な事故に遭った。<br>${pick(rng(C.seed), lines)}</div>
    <div class="panel"><div class="kv"><span>報酬</span><b>${yen(T.reward)}</b></div><div class="kv"><span>余った調査予算</span><b>${yen(left)}</b></div><div class="kv"><span>評価</span><b class="a">+${pts.toFixed(1)}</b></div></div>`;
    html += bossMsg;
    if (plan.witness) html += `<div class="panel a">目撃者がいた。怪しさ +15</div>`;
  } else {
    S.fail++; S.streak = 0;
    const where = plan.day[plan.i];
    html = `<div class="big r glow">失敗</div><div class="panel">標的は来なかった。仕掛けは空振りして、回収の時に防犯カメラに映り込んだ。<br><span class="small dim">（その時間、標的は${where === 'away' ? '町の外' : pname(where)}にいたらしい）</span></div><div class="panel a">怪しさ +12</div>`;
  }
  const newly = TOOLS.filter(t => S.succ === t.need && plan.success && t.need > 0);
  for (const t of newly) html += `<div class="panel g">新しい道具「${t.n}」を解放：${t.d}</div>`;
  if (plan.success && S.succ === FINAL_AT) html += `<div class="panel r">追跡AIの予測精度が、急に上がりはじめた。<br>分析室から「最終章」へ進める。</div>`;
  const gl = plan.success ? pick(rng(Date.now()), [['…処理、完了。', 's1'], ['誤差、ゼロ。', 's2'], ['データは、嘘をつかない。', 's3']]) : pick(rng(Date.now()), [['…外れ値だったか。', 'f1'], ['モデルを、見直す。', 'f2']]);
  html += `<div class="log">&gt; ゴッシー：${gl[0]}</div>`; setTimeout(() => VOICE.gossy(gl[1]), 700);
  S.cur = null; save();
  $('#result').innerHTML = html + `<button class="btn" id="rNext">分析室へ戻る</button>`;
  $('#rNext').onclick = hub;
  show('result'); plan.success ? SFX.success() : SFX.fail();
  const over = addSus(plan.success ? (plan.witness ? 15 : 0) : 12);
  if (over) return;
}

/* ================= 街（ミニチュア） ================= */
const City = (() => {
  let cv, ctx, W, plan, done, t, raf, last, peds, cars, fxT, fxQ, houses, onEnd, fast;
  const pos = k => { if (k === 'cross') return { x: 50, y: 50, dx: 50, dy: 50 }; const [c, r] = PL[k].b; const x = c * 25 + 12.5, y = r * 25 + 12.5; return { x, y, dx: x, dy: r < 3 ? (r + 1) * 25 : r * 25 }; };
  const path = (a, b) => {
    const A = pos(a), B = pos(b); const pts = [[A.x, A.y], [A.dx, A.dy]];
    if (A.dy !== B.dy) { const m = (A.dx + B.dx) / 2; const vx = [25, 50, 75].reduce((p, v) => Math.abs(v - m) < Math.abs(p - m) ? v : p); pts.push([vx, A.dy], [vx, B.dy]); }
    pts.push([B.dx, B.dy], [B.x, B.y]); return pts;
  };
  const along = (pts, s) => {
    let L = 0; const seg = []; for (let k = 1; k < pts.length; k++) { const l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); seg.push(l); L += l; }
    let d = s * L; for (let k = 0; k < seg.length; k++) { if (d <= seg[k] || k === seg.length - 1) { const f = seg[k] ? d / seg[k] : 0; return [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f]; } d -= seg[k]; }
    return pts[pts.length - 1];
  };
  const S_ = v => v * W / 100;
  function walker(speed) { const nx = Math.floor(Math.random() * 5) * 25, ny = Math.floor(Math.random() * 5) * 25; return { x: nx, y: ny, tx: nx, ty: ny, sp: speed * (0.7 + Math.random() * 0.6), off: (Math.random() - .5) * 3, col: ['#3a5', '#e55', '#36c', '#c80', '#a4c', '#555'][Math.floor(Math.random() * 6)] }; }
  function stepWalker(p, dt) {
    const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy);
    if (d < .01) { const opts = []; if (p.x > 0) opts.push([p.x - 25, p.y]); if (p.x < 100) opts.push([p.x + 25, p.y]); if (p.y > 0) opts.push([p.x, p.y - 25]); if (p.y < 100) opts.push([p.x, p.y + 25]); [p.tx, p.ty] = opts[Math.floor(Math.random() * opts.length)]; return; }
    const m = Math.min(d, p.sp * dt); p.x += dx / d * m; p.y += dy / d * m;
  }
  function targetPos(tt) {
    const h = Math.floor(tt), i = clamp(h - 6, 0, HN - 1), f = tt - h; const a = plan.day[i], b = plan.day[Math.min(i + 1, HN - 1)];
    if (a === 'away' && b === 'away') return null;
    if (a === b || f < .7 || b === 'away') { if (a === 'away') return null; const p = pos(a); return [p.x + 2.5, p.y + 3]; }
    if (a === 'away') { const p = pos(b); return [p.x + 2.5, p.y + 3]; }
    const q = along(path(a, b), (f - .7) / .3); return [q[0] + 1.5, q[1] + 1.5];
  }
  function draw() {
    ctx.fillStyle = '#bfe6a8'; ctx.fillRect(0, 0, W, W);
    // 道路
    ctx.fillStyle = '#8a8f96';
    for (let k = 0; k <= 4; k++) { ctx.fillRect(S_(k * 25 - 3), 0, S_(6), W); ctx.fillRect(0, S_(k * 25 - 3), W, S_(6)); }
    ctx.strokeStyle = '#f4f4e8'; ctx.setLineDash([S_(1.5), S_(1.5)]); ctx.lineWidth = 1;
    for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(S_(k * 25), 0); ctx.lineTo(S_(k * 25), W); ctx.moveTo(0, S_(k * 25)); ctx.lineTo(W, S_(k * 25)); ctx.stroke(); }
    ctx.setLineDash([]);
    // 区画
    for (const hs of houses) { ctx.fillStyle = hs.c; ctx.fillRect(S_(hs.x), S_(hs.y), S_(hs.w), S_(hs.h)); ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(S_(hs.x), S_(hs.y + hs.h - 1), S_(hs.w), S_(1)); }
    // 場所
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const k of REAL) {
      const p = pos(k);
      if (k !== 'cross') { ctx.fillStyle = '#fffdf2'; roundRect(S_(p.x - 9), S_(p.y - 9), S_(18), S_(18), S_(2.5)); ctx.fill(); ctx.strokeStyle = PL[k].c; ctx.lineWidth = 2; ctx.stroke(); }
      ctx.font = `${S_(k === 'cross' ? 5 : 7)}px sans-serif`; ctx.fillText(pemoji(k), S_(p.x), S_(p.y - (k === 'cross' ? 0 : 2)));
      if (k !== 'cross') { ctx.fillStyle = '#334'; ctx.font = `bold ${Math.max(9, S_(2.8))}px sans-serif`; ctx.fillText(pname(k), S_(p.x), S_(p.y + 5.5)); }
    }
    // 照準
    const tp = pos(plan.place); const pul = 1 + Math.sin(performance.now() / 200) * .15;
    ctx.strokeStyle = '#ff9d00'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(S_(tp.x), S_(tp.y), S_(11 * pul), 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(S_(tp.x - 13), S_(tp.y)); ctx.lineTo(S_(tp.x - 8), S_(tp.y)); ctx.moveTo(S_(tp.x + 8), S_(tp.y)); ctx.lineTo(S_(tp.x + 13), S_(tp.y)); ctx.stroke();
    // 車
    for (const c of cars) { const hor = Math.abs(c.tx - c.x) > Math.abs(c.ty - c.y); ctx.fillStyle = c.col; const ox = hor ? 0 : c.off, oy = hor ? c.off : 0; ctx.fillRect(S_(c.x + ox) - (hor ? S_(2) : S_(1.2)), S_(c.y + oy) - (hor ? S_(1.2) : S_(2)), hor ? S_(4) : S_(2.4), hor ? S_(2.4) : S_(4)); }
    // 人
    for (const p of peds) { ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(S_(p.x + p.off), S_(p.y + p.off), S_(1), 0, 7); ctx.fill(); if (p.wit) { ctx.font = `${S_(4)}px sans-serif`; ctx.fillText('❗', S_(p.x + p.off), S_(p.y - 4)); } }
    // 標的・現場
    if (fxT != null && plan.success) drawScene(fxT);
    else { const q = fxT != null && fxQ ? fxQ : targetPos(t); if (q) drawPerson(q[0], q[1], true); }
    if (fxT != null && !plan.success) drawMiss(fxT);
  }
  // ===== 人の描き方（真上から） =====
  function drawPerson(x, y, mark) {
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(S_(x + .4), S_(y + .5), S_(2.1), S_(1.3), 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#23283c'; ctx.beginPath(); ctx.ellipse(S_(x), S_(y), S_(2), S_(1.15), 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a120d'; ctx.beginPath(); ctx.arc(S_(x), S_(y - .1), S_(.95), 0, 7); ctx.fill();
    if (mark) {
      ctx.strokeStyle = '#e22'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(S_(x), S_(y), S_(3.6 + Math.sin(performance.now() / 150) * .6), 0, 7); ctx.stroke();
      ctx.fillStyle = '#c00'; ctx.font = `bold ${Math.max(9, S_(2.6))}px sans-serif`; ctx.fillText('標的', S_(x), S_(y - 6));
    }
  }
  function drawBody(B, tone) {
    const k = 1 + B.z * .035;
    ctx.fillStyle = `rgba(0,0,0,${.3 - Math.min(.2, B.z * .01)})`; ctx.beginPath(); ctx.ellipse(S_(B.x + B.z * .15), S_(B.y + B.z * .25), S_(3.4), S_(1.8), B.rot, 0, 7); ctx.fill();
    ctx.save(); ctx.globalAlpha = B.alpha; ctx.translate(S_(B.x), S_(B.y)); ctx.rotate(B.rot); ctx.scale(k, k);
    const suit = tone === 'char' ? '#111' : '#23283c', skin = tone === 'char' ? '#1b1b1b' : '#d9a37c';
    ctx.lineCap = 'round'; ctx.strokeStyle = suit;
    // 手足（ばらばらの向き）
    ctx.lineWidth = S_(.75);
    for (const [ax, ay, ang, len] of [[-1, -.9, B.pose[0], 2.4], [-1, .9, B.pose[1], 2.4], [1.6, -.5, B.pose[2], 3], [1.6, .5, B.pose[3], 3]]) {
      ctx.beginPath(); ctx.moveTo(S_(ax), S_(ay)); const ex = ax + Math.cos(ang) * len, ey = ay + Math.sin(ang) * len; ctx.lineTo(S_(ex), S_(ey)); ctx.stroke();
      if (ax < 0) { ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(S_(ex), S_(ey), S_(.4), 0, 7); ctx.fill(); }
    }
    ctx.fillStyle = suit; ctx.fillRect(S_(-1.4), S_(-1.1), S_(3.2), S_(2.2));
    ctx.fillStyle = '#e9e9e4'; ctx.fillRect(S_(-1.4), S_(-.25), S_(1), S_(.5));
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(S_(-2.3), 0, S_(.95), 0, 7); ctx.fill();
    ctx.fillStyle = tone === 'char' ? '#000' : '#1a120d'; ctx.beginPath(); ctx.arc(S_(-2.55), 0, S_(.85), Math.PI * .5, Math.PI * 1.5); ctx.fill();
    ctx.restore();
  }
  const emo = (e, x, y, size, rot = 0, al = 1) => { ctx.save(); ctx.globalAlpha = al; ctx.translate(S_(x), S_(y)); ctx.rotate(rot); ctx.font = `${S_(size)}px sans-serif`; ctx.fillText(e, 0, 0); ctx.restore(); };
  const IMPACT = .9;
  // 決着の動き：fly（はね飛ばされる）/ up（打ち上げ）/ squash（下敷き）/ thin（挟まれる）/ sink（沈む）/ char（感電）
  const REACT = { manhole: 'drop', thunder: 'char', signal: 'fly', gate: 'up', fall: 'squash', tread: 'fly', drone: 'squash', door: 'thin', cart: 'fly', splash: 'sink', ball: 'fly', kaden: 'char' };
  let lastTick = 0, newsSaid = false, BODY = null, PARTS = [], DROPS = [], crowded = false, AMB = null;
  function impact(q) {
    const an = plan.acc.an || 'fall', r = REACT[an], dir = an === 'tread' || an === 'cart' ? 1 : (Math.random() < .5 ? -1 : 1);
    const pr = () => (Math.random() - .5) * 3;
    BODY = { x: q[0], y: q[1], z: 0, vx: 0, vy: 0, vz: 0, rot: Math.random() * 6, vrot: 0, alpha: 1, rest: null, pose: [pr() + 3.1, pr() + 3.1, pr(), pr()], r };
    if (r === 'fly') Object.assign(BODY, { vx: dir * 34, vy: (Math.random() - .5) * 14, vz: 22, vrot: dir * 11 });
    if (r === 'up') Object.assign(BODY, { vx: dir * 6, vy: 4, vz: 46, vrot: dir * 8 });
    if (r === 'squash' || r === 'char') Object.assign(BODY, { vx: dir * 3, vy: 2, vrot: dir * 2 });
    const col = { signal: '#ddd', gate: '#f2f2f2', fall: '#c9b48a', tread: '#999', drone: '#555', door: '#bfe0f5', cart: '#bbb', splash: '#7bc8ff', ball: '#fff', kaden: '#ff0' }[an] || '#ccc';
    for (let k = 0; k < 26; k++) { const a = Math.random() * 6.3, v = 6 + Math.random() * 22; PARTS.push({ x: q[0], y: q[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1 + Math.random(), c: Math.random() < .3 ? '#777' : col, s: .3 + Math.random() * .5 }); }
    if (navigator.vibrate) navigator.vibrate([80, 30, 160]);
    SFX.impact(an); SFX.bgmCut();
  }
  function stepScene(dt) {
    const B = BODY; if (!B) return;
    if (B.r === 'drop') { B.vx = B.vy = B.vrot = 0; B.alpha = Math.max(0, 1 - (fxT - IMPACT) / .7); }
    if (B.r === 'thin' && fxT < IMPACT + .9) { B.vx = B.vy = 0; }
    else if (B.r === 'thin' && !B.fell) { B.fell = 1; B.vx = 4; B.vrot = 3; }
    B.z += B.vz * dt; B.vz -= 90 * dt;
    if (B.z <= 0) { B.z = 0; if (B.vz < -10) { SFX.bodyHit(); B.vz = -B.vz * .28; B.vx *= .55; B.vy *= .55; B.vrot *= .5; B.pose = B.pose.map(p => p + (Math.random() - .5)); for (let k = 0; k < 3; k++) DROPS.push({ x: B.x, y: B.y, r: .25 + Math.random() * .35 }); } else B.vz = 0; }
    const fr = B.z > 0 ? 1 : Math.max(0, 1 - 5 * dt);
    B.vx *= fr; B.vy *= fr; B.vrot *= fr;
    B.x = clamp(B.x + B.vx * dt, 2, 98); B.y = clamp(B.y + B.vy * dt, 2, 98); B.rot += B.vrot * dt;
    if (B.z > 0 && B.r !== 'sink' && Math.random() < .12) DROPS.push({ x: B.x + (Math.random() - .5) * 1.5, y: B.y + (Math.random() - .5) * 1.5, r: .15 + Math.random() * .25 });
    if (!B.rest && B.z === 0 && Math.hypot(B.vx, B.vy) < .6 && fxT > IMPACT + .3) B.rest = fxT;
    if (B.r === 'sink' && fxT > IMPACT) B.alpha = Math.max(0, 1 - (fxT - IMPACT) / 2.2);
    for (const p of PARTS) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 3 * dt; p.vy *= 1 - 3 * dt; p.life -= dt * .5; }
    // 野次馬が集まる
    if (!crowded && fxT > IMPACT + 1.3) {
      crowded = true; SFX.crowd(); const near = peds.slice().sort((a, b) => Math.hypot(a.x - B.x, a.y - B.y) - Math.hypot(b.x - B.x, b.y - B.y)).slice(0, 9);
      near.forEach((p, k) => { const a = k / near.length * 6.28; p.goal = [B.x + Math.cos(a) * 7, B.y + Math.sin(a) * 6]; p.sp *= 1.6; });
    }
    // 救急車
    if (!AMB && fxT > IMPACT + 2.6) { SFX.siren('amb', 4.5); const ry = Math.round(B.y / 25) * 25; AMB = { x: B.x > 50 ? 108 : -8, y: ry, tx: B.x + (B.x > 50 ? 7 : -7) }; }
    if (AMB) AMB.x += clamp(AMB.tx - AMB.x, -40 * dt, 40 * dt);
  }
  function drawScene(f) {
    const an = plan.acc.an || 'fall', tp = pos(plan.place);
    const q = fxQ || [tp.x, tp.y]; const x = q[0], y = q[1];
    // 血だまり・焦げ跡（下に描く）
    if (BODY && BODY.rest && BODY.r !== 'sink' && BODY.r !== 'drop') {
      const g = Math.min(1, (f - BODY.rest) / 3.5);
      if (BODY.r === 'char') { ctx.fillStyle = 'rgba(20,20,20,.55)'; ctx.beginPath(); ctx.ellipse(S_(BODY.x), S_(BODY.y), S_(5 * g + 1), S_(3.5 * g + 1), BODY.rot, 0, 7); ctx.fill(); }
      else { ctx.fillStyle = 'rgba(105,0,0,.88)'; for (const [dx, dy, rr] of BODY.pool || (BODY.pool = [...Array(6)].map(() => [(Math.random() - .5) * 2.6, (Math.random() - .5) * 1.8, 1.2 + Math.random() * 1.4]))) { ctx.beginPath(); ctx.arc(S_(BODY.x + dx * g), S_(BODY.y + dy * g), S_(rr * g * 1.4), 0, 7); ctx.fill(); } }
    }
    ctx.fillStyle = 'rgba(105,0,0,.85)'; for (const d of DROPS) { ctx.beginPath(); ctx.arc(S_(d.x), S_(d.y), S_(d.r), 0, 7); ctx.fill(); }
    if (an === 'splash' && f > IMPACT) { for (let k = 0; k < 3; k++) { const rr = ((f - IMPACT) * 6 + k * 3) % 10; ctx.strokeStyle = `rgba(255,255,255,${.7 - rr / 14})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(S_(x), S_(y), S_(rr), S_(rr * .6), 0, 0, 7); ctx.stroke(); } }
    // 前ぶれ
    if (an === 'signal') {
      const cols = ['#f33', '#fd3', '#3f6']; for (let k = 0; k < 3; k++) { ctx.fillStyle = cols[(k + Math.floor(f * 12)) % 3]; ctx.beginPath(); ctx.arc(S_(tp.x - 3 + k * 3), S_(tp.y - 7), S_(1.1), 0, 7); ctx.fill(); }
      for (let k = 0; k < 3; k++) { const cx = -20 + (f - .4 + k * .1) * 130; if (cx > -10 && cx < 110) { ctx.fillStyle = ['#c22', '#2c3e8a', '#d9a514'][k]; ctx.fillRect(S_(cx - 3), S_(y - 1.6 + k * 1.3), S_(6), S_(2.8)); ctx.fillStyle = 'rgba(180,220,255,.8)'; ctx.fillRect(S_(cx + 1), S_(y - 1.3 + k * 1.3), S_(1.2), S_(2.2)); } }
    } else if (an === 'gate') {
      if (f < IMPACT) for (let k = 0; k < 6; k++) emo('🎫', x + Math.cos(k + f * 9) * 4, y + Math.sin(k + f * 9) * 3, 2.6, f * 9, .8);
    } else if (an === 'fall') {
      if (f < IMPACT) { const s = f / IMPACT; emo(plan.acc.fx, x + 5 - 5 * s, y - 30 + 30 * s * s, 7 + 2 * s, (1 - s) * 2.4); }
      else emo(plan.acc.fx, BODY ? BODY.x + 1 : x, BODY ? BODY.y : y, 9, 1.4);
    } else if (an === 'tread') {
      ctx.fillStyle = '#333'; ctx.fillRect(S_(x - 4), S_(y - 1.8), S_(8), S_(3.6)); ctx.strokeStyle = '#888'; ctx.lineWidth = 1; for (let k = 0; k < 5; k++) { const lx = x - 4 + ((f * 40 + k * 1.6) % 8); ctx.beginPath(); ctx.moveTo(S_(lx), S_(y - 1.8)); ctx.lineTo(S_(lx), S_(y + 1.8)); ctx.stroke(); }
    } else if (an === 'drone') {
      if (f < IMPACT) { const s = f / IMPACT; const dx = x + 28 * (1 - s) + Math.sin(f * 30), dy = y - 24 * (1 - s * s); emo('🚁', dx, dy, 6, Math.sin(f * 25) * .4 + s * .9); for (let k = 0; k < 6; k++) { ctx.fillStyle = `rgba(60,60,60,${.55 - k * .08})`; ctx.beginPath(); ctx.arc(S_(dx + 3 + k * 2.6), S_(dy - 1.5 - k * 1.4), S_(1.2 + k * .5), 0, 7); ctx.fill(); } }
      else { emo('🚁', (BODY ? BODY.x : x) - 1, (BODY ? BODY.y : y) + 1, 7, 2.6); if (f < IMPACT + 3) for (let k = 0; k < 4; k++) { ctx.fillStyle = `rgba(70,70,70,${.4 - k * .08})`; ctx.beginPath(); ctx.arc(S_(x + k), S_(y - 3 - k * 2 - (f % 1) * 2), S_(1.5 + k * .6), 0, 7); ctx.fill(); } }
    } else if (an === 'door') {
      const c = Math.abs(Math.sin(Math.min(f, IMPACT + .8) * 9)); const g = f < IMPACT ? 1 + 5 * c : (f < IMPACT + .9 ? .4 : 5);
      ctx.fillStyle = 'rgba(160,205,235,.85)'; ctx.strokeStyle = '#557'; ctx.lineWidth = 1;
      ctx.fillRect(S_(x - g - 6), S_(y - 5), S_(6), S_(9)); ctx.strokeRect(S_(x - g - 6), S_(y - 5), S_(6), S_(9));
      ctx.fillRect(S_(x + g), S_(y - 5), S_(6), S_(9)); ctx.strokeRect(S_(x + g), S_(y - 5), S_(6), S_(9));
    } else if (an === 'cart') {
      const cx = f < IMPACT ? x - 40 + 40 * (f / IMPACT) : x + Math.min(12, (f - IMPACT) * 25);
      emo(plan.acc.fx || '🛒', cx - 3, y, 6, f < IMPACT ? 0 : .5);
    } else if (an === 'splash') {
      if (f < IMPACT) { ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = S_(1.2); ctx.beginPath(); ctx.moveTo(S_(x - 7), S_(y + 2 + Math.max(0, f - .5) * 8)); ctx.lineTo(S_(x + 7), S_(y + 2)); ctx.stroke(); }
    } else if (an === 'ball') {
      const pts = [[x - 30, y - 20], [x + 15, y - 25], [x - 15, y + 15], [x + 20, y + 5], [x, y]];
      if (f < IMPACT) { const s = f / IMPACT * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(s)), u = s - i; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(S_(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u), S_(pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u), S_(.7), 0, 7); ctx.fill(); }
    } else if (an === 'manhole') {
      const rr = f < .4 ? 0 : Math.min(2.8, (f - .4) * 6);
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(S_(x), S_(y + .5), S_(rr), S_(rr * .8), 0, 0, 7); ctx.fill();
      if (f < IMPACT) { ctx.fillStyle = '#6b6b6b'; ctx.beginPath(); ctx.ellipse(S_(x + rr * 1.2), S_(y + .5), S_(2.8), S_(2.2), 0, 0, 7); ctx.fill(); }
      else { ctx.fillStyle = '#6b6b6b'; ctx.beginPath(); ctx.ellipse(S_(x + 4), S_(y + 2), S_(2.8), S_(2.2), .4, 0, 7); ctx.fill(); if (f > IMPACT + 2) emo('🚧', x - 5, y - 2, 5); }
    } else if (an === 'thunder') {
      ctx.fillStyle = `rgba(0,0,30,${Math.min(.45, f * .5)})`; ctx.fillRect(S_(x - 40), S_(y - 40), S_(80), S_(80));
      emo('☁️', x, y - 20, 12); emo('☁️', x - 8, y - 22, 9); emo('☁️', x + 9, y - 21, 9);
      if (f > IMPACT - .05 && f < IMPACT + .35) { ctx.strokeStyle = '#fff'; ctx.lineWidth = S_(.9); ctx.shadowColor = '#9cf'; ctx.shadowBlur = 18; ctx.beginPath(); let lx = x, ly = y - 18; ctx.moveTo(S_(lx), S_(ly)); while (ly < y) { lx += (Math.random() - .5) * 5; ly += 3; ctx.lineTo(S_(lx), S_(Math.min(ly, y))); } ctx.stroke(); ctx.shadowBlur = 0; }
    } else if (an === 'kaden') {
      const rx = f < IMPACT ? x - 16 + 13 * (f / IMPACT) : x - 4; emo('🤖', rx, y, 5);
      if (f > IMPACT - .3 && f < IMPACT + 1.2) { ctx.strokeStyle = Math.random() < .5 ? '#fff' : '#7df'; ctx.lineWidth = 2; ctx.beginPath(); let lx = rx + 2, ly = y; ctx.moveTo(S_(lx), S_(ly)); for (let k = 0; k < 5; k++) { lx += .9; ly += (Math.random() - .5) * 3; ctx.lineTo(S_(lx), S_(ly)); } ctx.stroke(); }
    }
    // 破片
    for (const p of PARTS) if (p.life > 0) { ctx.fillStyle = p.c; ctx.globalAlpha = Math.min(1, p.life); ctx.fillRect(S_(p.x), S_(p.y), S_(p.s), S_(p.s)); ctx.globalAlpha = 1; }
    // 標的
    if (!BODY) { const jit = (an === 'tread' || an === 'kaden') && f > .4 ? (Math.random() - .5) * .6 : 0; drawPerson(x + jit, y, f < .5); }
    else {
      if (BODY.r === 'char' && f < IMPACT + 1.2) { ctx.save(); ctx.translate((Math.random() - .5) * S_(.6), 0); drawBody(BODY, Math.random() < .5 ? 'char' : ''); ctx.restore(); }
      else drawBody(BODY, BODY.r === 'char' ? 'char' : '');
      if (BODY.r === 'char') for (let k = 0; k < 3; k++) { ctx.fillStyle = `rgba(90,90,90,${.35 - k * .1})`; ctx.beginPath(); ctx.arc(S_(BODY.x + k * .6), S_(BODY.y - 2 - k * 2 - (f * 2 % 2)), S_(1 + k * .5), 0, 7); ctx.fill(); }
      if (BODY.r === 'sink') for (let k = 0; k < 4; k++) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(S_(BODY.x - 1.5 + k), S_(BODY.y - ((f * 5 + k * 1.7) % 5)), S_(.35), 0, 7); ctx.fill(); }
      // 白い布
      if (f > IMPACT + 4.4 && BODY.r !== 'sink' && BODY.r !== 'drop') { ctx.save(); ctx.globalAlpha = Math.min(1, (f - IMPACT - 4.4) * 2); ctx.translate(S_(BODY.x), S_(BODY.y)); ctx.rotate(BODY.rot); ctx.fillStyle = '#f4f4f0'; ctx.strokeStyle = '#ccc'; ctx.lineWidth = 1; roundRect(S_(-4.2), S_(-2.4), S_(8), S_(4.8), S_(1.2)); ctx.fill(); ctx.stroke(); ctx.restore(); }
    }
    // 救急車
    if (AMB) {
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#999'; ctx.lineWidth = 1; ctx.fillRect(S_(AMB.x - 4), S_(AMB.y - 1.8), S_(8), S_(3.6)); ctx.strokeRect(S_(AMB.x - 4), S_(AMB.y - 1.8), S_(8), S_(3.6));
      ctx.fillStyle = '#d22'; ctx.fillRect(S_(AMB.x - 4), S_(AMB.y - .3), S_(8), S_(.6));
      const on = Math.floor(performance.now() / 180) % 2; ctx.fillStyle = on ? 'rgba(255,40,40,.9)' : 'rgba(60,120,255,.9)'; ctx.beginPath(); ctx.arc(S_(AMB.x), S_(AMB.y - 1.8), S_(1), 0, 7); ctx.fill();
      ctx.fillStyle = on ? 'rgba(255,40,40,.12)' : 'rgba(60,120,255,.12)'; ctx.beginPath(); ctx.arc(S_(AMB.x), S_(AMB.y), S_(10), 0, 7); ctx.fill();
    }
  }
  function drawMiss(f) {
    const tp = pos(plan.place);
    emo(plan.acc.fx, tp.x, f < .8 ? tp.y - 30 + 30 * (f / .8) : tp.y, 8);
    if (f > .8) { ctx.fillStyle = '#555'; ctx.font = `bold ${S_(5)}px sans-serif`; ctx.fillText('…誰もいない', S_(tp.x), S_(tp.y - 14)); }
  }
  function drawTicker(f) {
    const g = f - IMPACT - 1.8; if (g < 0) return;
    const h = 22; ctx.fillStyle = 'rgba(0,0,0,.85)'; ctx.fillRect(0, W - h, W, h);
    ctx.fillStyle = '#d00'; ctx.fillRect(0, W - h, 46, h); ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('速報', 23, W - h / 2);
    ctx.save(); ctx.beginPath(); ctx.rect(48, W - h, W - 48, h); ctx.clip();
    const msg = `${DOW[plan.dow]}曜${plan.i + 6}時ごろ、${pname(plan.place)}で${plan.acc.n}。${T.job}の${T.name.split(' ')[0]}さん（${40 + (T.seed % 25)}）が死亡。警察は不幸な事故とみて調べている。`;
    if (!newsSaid) { newsSaid = true; VOICE.say('news', `速報です。${DOW[plan.dow]}曜日の${plan.i + 6}時ごろ、${pname(plan.place)}で、${plan.acc.n}があり、${T.job}の、${T.name.split(' ')[0]}さん、${40 + (T.seed % 25)}歳が、死亡しました。警察は、不幸な事故とみて、調べています。`); }
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '12px sans-serif'; ctx.fillText(msg, W - g * 70, W - h / 2);
    ctx.restore(); ctx.textAlign = 'center';
  }
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function loop(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const trapT = plan.i + 6 + .45;
    if (fxT == null) {
      const speed = fast ? 12 : (t < trapT - 1.2 ? 2.6 : .7);
      t = Math.min(trapT, t + dt * speed);
      if (t > trapT - 1.2 && now - lastTick > 330) { lastTick = now; SFX.tick(); }
      if (t >= trapT) { fxT = 0; if (plan.success) SFX.prelude(plan.acc.an || 'fall'); else { SFX.prelude(plan.acc.an || 'fall'); setTimeout(SFX.cricket, 300); } fxQ = targetPos(t) || [pos(plan.place).x, pos(plan.place).y]; if (plan.witness) { let best = null, bd = 1e9; const tp = pos(plan.place); for (const p of peds) { const d = Math.hypot(p.x - tp.x, p.y - tp.y); if (d < bd) { bd = d; best = p; } } if (best) best.wit = true; } }
    } else {
      const slow = plan.success && fxT > .75 && fxT < 1.5 ? .3 : 1; const sdt = dt * slow;
      fxT += sdt;
      if (plan.success) { if (!BODY && fxT >= IMPACT) impact(fxQ); stepScene(sdt); }
    }
    for (const p of peds) { if (p.goal) { const dx = p.goal[0] - p.x, dy = p.goal[1] - p.y, d = Math.hypot(dx, dy); if (d > .2) { const m = Math.min(d, p.sp * dt * 6); p.x += dx / d * m; p.y += dy / d * m; } } else stepWalker(p, dt * 6); }
    for (const c of cars) stepWalker(c, dt * 18);
    // カメラ：現場に寄る
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, W);
    ctx.save();
    if (fxT != null) {
      const e = Math.min(1, fxT / 1.1), s = 1 + (plan.success ? 1.6 : .8) * (e * e * (3 - 2 * e));
      const c = BODY ? [BODY.x, BODY.y] : (fxQ || [50, 50]);
      const cx = clamp(c[0], 50 / s, 100 - 50 / s), cy = clamp(c[1], 50 / s, 100 - 50 / s);
      ctx.translate(W / 2, W / 2); ctx.scale(s, s); ctx.translate(-S_(cx), -S_(cy));
      if (plan.success && fxT > IMPACT && fxT < IMPACT + .5) ctx.translate((Math.random() - .5) * S_(1.2), (Math.random() - .5) * S_(1.2));
    }
    draw(); ctx.restore();
    if (fxT != null && plan.success) {
      if (fxT > IMPACT && fxT < IMPACT + .12) { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(0, 0, W, W); }
      drawTicker(fxT);
    }
    const h = Math.floor(t), m = Math.floor((t - h) * 60);
    $('#clk').textContent = `来週 ${DOW[plan.dow]}曜 ${h}:${String(m).padStart(2, '0')}`;
    if (fxT != null && fxT > (plan.success ? IMPACT + 5.6 : 2.4) && !done) { done = true; $('#cEnd').style.display = 'block'; $('#cSkip').style.display = 'none'; }
    raf = requestAnimationFrame(loop);
  }
  function start(p, cb) {
    SFX.ambient(true); lastTick = 0; newsSaid = false;
    plan = p; onEnd = cb; done = false; fxT = null; fxQ = null; BODY = null; PARTS = []; DROPS = []; crowded = false; AMB = null; fast = false; t = 6;
    show('city');
    $('#cInfo').innerHTML = `仕掛け：${plan.acc.fx} ${plan.acc.n} ＠ ${pname(plan.place)} ／ ${plan.i + 6}時台<br><span class="small dim">自信度 ${Math.round(plan.conf * 100)}%。何も知らない街を見守る。</span>`;
    $('#cEnd').style.display = 'none'; $('#cSkip').style.display = 'block';
    $('#cEnd').onclick = () => { cancelAnimationFrame(raf); SFX.ambient(false); VOICE.stop(); if (plan.success) gossyLaugh(onEnd); else onEnd(); };
    $('#cSkip').onclick = () => { fast = true; };
    cv = $('#cv'); W = Math.min(cv.parentElement.clientWidth || 360, 460); const dpr = window.devicePixelRatio || 1;
    cv.width = W * dpr; cv.height = W * dpr; cv.style.height = W + 'px'; ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    peds = [...Array(26)].map(() => walker(1)); cars = [...Array(9)].map(() => walker(1)); cars.forEach(c => { c.col = ['#e33', '#fff', '#36f', '#fc3', '#333'][Math.floor(Math.random() * 5)]; c.off = Math.random() < .5 ? -1.4 : 1.4; });
    houses = [];
    const used = new Set(REAL.filter(k => PL[k].b).map(k => PL[k].b.join()));
    const hr = rng(7);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      const bx = c * 25 + 3, by = r * 25 + 3;
      houses.push({ x: bx, y: by, w: 19, h: 19, c: '#a9d98f' });
      if (used.has(c + ',' + r)) continue;
      for (let k = 0; k < 4; k++) houses.push({ x: bx + 1 + (k % 2) * 9.5, y: by + 1 + Math.floor(k / 2) * 9.5, w: 7.5, h: 7.5, c: ['#f6c9a0', '#cfd8ff', '#ffe08a', '#e8b4c8', '#d9d9d9'][Math.floor(hr() * 5)] });
    }
    last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  return { start };
})();


/* ================= ゴッシーが笑う ================= */
function gossyLaugh(cb) {
  const ov = document.createElement('div'); ov.className = 'laugh';
  ov.innerHTML = `<svg viewBox="0 0 512 512" class="lsv"></svg><div class="lt"></div><div class="lh"></div>`;
  document.body.appendChild(ov);
  const svg = $('.lsv', ov), lt = $('.lt', ov), lh = $('.lh', ov);
  const lines = [[1.1, '…フッ'], [2.0, 'フフ…フフフフフ…'], [3.3, '> 予測どおりだ。']];
  const t0 = performance.now(); let raf, closed = false;
  const close = () => { if (closed) return; closed = true; cancelAnimationFrame(raf); ov.classList.add('out'); setTimeout(() => { ov.remove(); cb(); }, 450); };
  ov.onclick = () => { if ((performance.now() - t0) / 1000 > 1.5) close(); };
  if (navigator.vibrate) setTimeout(() => navigator.vibrate([40, 60, 40, 60, 40, 60, 90]), 2000);
  SFX.laugh(); let typed = 0, said = false;
  function fr(now) {
    const t = (now - t0) / 1000;
    const e = v => v * v * (3 - 2 * v);
    const sm = e(clamp((t - .7) / 1.9, 0, 1)), sq = e(clamp((t - 1) / 1.6, 0, 1));
    const z = 1 + .55 * e(clamp((t - .2) / 3.6, 0, 1));
    const bob = t > 2 && t < 3.8 ? Math.sin(t * 24) * 3.5 : 0;
    const fl = Math.random() < .07 ? .45 : 1;
    const glint = t > 2.8 ? `<circle cx="217" cy="235" r="2.6" fill="#b6ffcf"/><circle cx="306" cy="233" r="2.6" fill="#b6ffcf"/>` : '';
    svg.innerHTML = `${defs}<defs><linearGradient id="ul" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".92"/><stop offset=".45" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#39ff7a" stop-opacity=".22"/></linearGradient>
      <radialGradient id="vg" cx="50%" cy="45%" r="60%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".95"/></radialGradient></defs>
      <rect width="512" height="512" fill="#010302"/>
      <g opacity="${fl}" transform="translate(256 ${262 + bob}) scale(${z}) translate(-256 -240)">
        <g transform="translate(26 6) scale(.9)">${face({ smile: sm, squint: sq })}${glint}${hands()}</g></g>
      <rect width="512" height="512" fill="url(#ul)"/>${S.equip && S.equip.pet ? petCat(400, 500, .9) : ''}<rect width="512" height="512" fill="url(#vg)"/>
      ${Math.random() < .12 ? `<rect y="${Math.random() * 512}" width="512" height="${2 + Math.random() * 8}" fill="#39ff7a" opacity=".18"/>` : ''}`;
    let txt = ''; for (const [at, l] of lines) if (t > at) { const n = Math.min(l.length, Math.floor((t - at) * 14)); txt += `<div>${l.slice(0, n)}</div>`; }
    const nTyped = txt.length; if (nTyped > typed) { typed = nTyped; SFX.type(); }
    if (t > 3.3 && !said) { said = true; VOICE.gossy('yosoku'); }
    lt.innerHTML = txt;
    lh.textContent = t > 4 ? 'タップで続ける' : '';
    if (t > 7.5) return close();
    raf = requestAnimationFrame(fr);
  }
  raf = requestAnimationFrame(fr);
}

/* ================= 最終章 ================= */
function startFinal(replay) {
  const extra = [6, 7, 8, 9].filter(k => (S.owned || {})['h' + k]);
  S.final = { night: 0, hist: [], caught: 0, decoy: 2, useDecoy: false, last: null, replay: !!replay, hides: [0, 1, 2, 3, 4, 5, ...extra], info: null };
  save(); setTimeout(() => VOICE.say('ai', '対象、ゴッシー。行動予測を、開始します。'), 300);
  const inv = S.inv || {};
  const body = replay
    ? `追跡AIとの7晩の勝負。何度でも挑める。<br><br>・隠れ先：${S.final.hides.length}か所<br>・囮データ：2回＋手持ち${inv.decoy || 0}回<br>・情報屋：手持ち${inv.info || 0}回／逃走車：手持ち${inv.car || 0}台<br><br>3回包囲されたら負け（逮捕はされない）。逃げ切れば賞金${yen(30000 * (S.hard ? 1.5 : 1))}。<br>闇市で道具を買い足せる。`
    : `追跡AIは、ゴッシーの買ったデータ、アクセスした時刻、帰った時刻をすべて数えていた。<br><br>これから7晩、毎晩どこかに身を隠す。AIは過去の選び方からあなたの次の行動を予測し、そこへ捜査員を送る。<br><br>・同じ場所ばかり選ぶと「最頻」で読まれる<br>・わざと順番に変えると「並び」で読まれる<br>・「囮データ」を流すと、その晩のAIの予測は狂う（2回まで）<br><br>3回包囲されたら終わり。7晩逃げ切れば、街から消えられる。`;
  modal(`<h3 class="r">${replay ? '追跡AI戦' : '最終章：予測される側'}</h3><div class="small">${body}</div>`, [['始める', finalScreen, 'r']]);
}
// hist は「隠れ先の番号（0〜N-1）」の並び
function aiPreds(hist, N) {
  const n = hist.length, cnt = Array(N).fill(0); hist.forEach(h => cnt[h]++);
  const last = hist[n - 1], prev = hist[n - 2];
  const argmax = (arr, ex = -1) => { let b = -1, bv = -1; arr.forEach((v, i) => { if (i !== ex && v > bv) { bv = v; b = i; } }); return b; };
  const fol = Array(N).fill(0); for (let k = 1; k < n; k++) if (hist[k - 1] === last) fol[hist[k]]++;
  const least = () => { let b = -1, bv = 1e9; cnt.forEach((v, i) => { if (i !== last && v < bv) { bv = v; b = i; } }); return b; };
  return {
    '日常パターン': 0,
    '最頻': n ? argmax(cnt) : 0,
    '直前のつながり': n >= 2 && fol.some(v => v) ? argmax(fol) : (n ? argmax(cnt) : 0),
    '逆張り読み': n ? least() : 1,
    '並び': n >= 2 ? ((last + (last - prev)) % N + N) % N : (n ? (last + 1) % N : 1),
    'くり返し': n ? last : 0,
  };
}
function aiScores(hist, N) {
  const sc = {}; for (const k in aiPreds([], N)) sc[k] = 0;
  for (let t = 0; t < hist.length; t++) { const p = aiPreds(hist.slice(0, t), N); for (const k in p) if (p[k] === hist[t]) sc[k]++; }
  return sc;
}
const aiWant = (n) => S.hard ? (n >= 4 ? 3 : 2) : (n >= 3 ? 2 : 1);
function aiSearch(F) {
  const N = F.hides.length, n = F.hist.length, p = aiPreds(F.hist, N), sc = aiScores(F.hist, N);
  if (n === 0) return { spots: [0], strat: ['日常パターン'] };
  const order = Object.keys(sc).filter(k => k !== '日常パターン').sort((a, b) => sc[b] - sc[a]);
  const spots = [p[order[0]]], strat = [order[0]];
  const want = aiWant(n);
  for (const k of order.slice(1)) { if (spots.length >= want) break; if (!spots.includes(p[k])) { spots.push(p[k]); strat.push(k); } }
  for (let k = 0; spots.length < want && k < N; k++) if (!spots.includes(k)) { spots.push(k); strat.push('しらみつぶし'); }
  return { spots, strat };
}
const hideName = (F, pos) => HIDE[F.hides[pos]], hideEmo = (F, pos) => HIDE_E[F.hides[pos]];
function finalScreen() {
  const F = S.final; show('final'); const inv = S.inv = S.inv || {};
  if (!F.hides) F.hides = [0, 1, 2, 3, 4, 5];
  const N = F.hides.length, sc = aiScores(F.hist, N); const cnt = Array(N).fill(0); F.hist.forEach(h => cnt[h]++); const mx = Math.max(1, ...cnt);
  const decoys = F.decoy + (inv.decoy || 0);
  let h = `<h2 class="r glow">&gt; ${F.replay ? '追跡AI戦' : '最終章'}　${F.night + 1} / 7 晩目</h2>
  <div class="panel"><div class="kv"><span>包囲された回数</span><b class="r">${'●'.repeat(F.caught)}${'○'.repeat(3 - F.caught)}</b></div>
  <div class="kv"><span>囮データ</span><b class="a">残り${decoys}</b></div>
  ${inv.car ? `<div class="kv"><span>逃走車</span><b class="a">${inv.car}台（包囲されたら自動で使う）</b></div>` : ''}
  <div class="small dim">AIが今夜張り込む場所：${F.night === 0 ? 1 : aiWant(F.night)}か所</div></div>`;
  if (F.last) h += `<div class="panel small">${F.last}</div>`;
  if (F.info) h += `<div class="panel small a">情報屋：「${F.info}」</div>`;
  h += `<div class="panel"><div class="small a">追跡AIが見ている、あなたの選び方</div>${F.hides.map((_, k) => `<div class="bar"><span>${hideEmo(F, k)} ${hideName(F, k)}</span><i style="width:${cnt[k] / mx * 60}%"></i><span>${cnt[k]}</span></div>`).join('')}
  <div class="small a" style="margin-top:6px">AIの読み方と、これまでの的中数</div><div class="small">${Object.keys(sc).filter(k => k !== '日常パターン').map(k => `${k} ${sc[k]}`).join('　')}</div></div>
  <label class="acc"><input type="checkbox" id="dc" ${F.useDecoy ? 'checked' : ''} ${decoys ? '' : 'disabled'}><span>今夜は囮データを流す</span></label>
  ${inv.info && !F.info ? `<button class="btn a" id="infoB">情報屋に聞く（手持ち${inv.info}回）</button>` : ''}
  <div class="hide">${F.hides.map((_, k) => `<button class="btn" data-h="${k}">${hideEmo(F, k)} ${hideName(F, k)}</button>`).join('')}</div>`;
  $('#final').innerHTML = h;
  $('#dc').onchange = e => { F.useDecoy = e.target.checked; save(); };
  if ($('#infoB')) $('#infoB').onclick = () => {
    inv.info--; const ai = aiSearch(F);
    F.info = F.hist.length === 0 ? '初日の奴らは、あんたの普段の居場所を張る。つまり自宅だ。' : `今夜の奴らは「${ai.strat[0]}」で読んでくる。${ai.strat.length > 1 ? `控えに「${ai.strat.slice(1).join('」「')}」も使う。` : ''}`;
    save(); SFX.buy(); finalScreen();
  };
  document.querySelectorAll('[data-h]').forEach(b => b.onclick = () => night(+b.dataset.h));
}
function night(choice) {
  const F = S.final, inv = S.inv = S.inv || {}, N = F.hides.length; let ai = aiSearch(F); let note = '';
  if (F.useDecoy && F.decoy + (inv.decoy || 0) > 0) {
    if (F.decoy > 0) F.decoy--; else inv.decoy--;
    const k = ai.spots.length; ai = { spots: shuffle(Math.random, [...Array(N).keys()]).slice(0, k), strat: ai.strat.map(() => '囮に釣られた') }; note = '（囮データでAIの予測が狂った）';
  }
  F.useDecoy = false; F.info = null;
  let caught = ai.spots.includes(choice), car = false;
  if (caught && inv.car > 0) { inv.car--; caught = false; car = true; }
  F.hist.push(choice); F.night++;
  if (caught) F.caught++;
  F.last = `${F.night}晩目：あなたは${hideName(F, choice)}へ。AIは ${ai.spots.map((s, k) => `${hideName(F, s)}（${ai.strat[k]}）`).join('、')} を張った。${note}<br>${car ? '<b class="a">包囲された！…が、逃走車で振り切った。</b>' : caught ? '<b class="r">包囲された。かろうじて裏口から逃げた。</b>' : '<b class="g">捜査員は空振りした。</b>'}`;
  save(); caught || car ? (SFX.alert(), SFX.siren('police', 2.5)) : SFX.chime();
  VOICE.say('ai', caught || car ? '対象を、包囲。…逃走を確認。' : '対象、発見できず。予測モデルを、更新します。');
  if (F.caught >= 3) { if (F.replay) return replayEnd(false); S.final = null; save(); return gameOver('追跡AIに3回包囲された。'); }
  if (F.night >= 7) return F.replay ? replayEnd(true) : ending();
  finalScreen();
}
function replayEnd(win) {
  S.final = null;
  const prize = Math.round(30000 * (S.hard ? 1.5 : 1));
  if (win) { S.money += prize; S.aiWins = (S.aiWins || 0) + 1; S.aiStreak = (S.aiStreak || 0) + 1; S.aiBest = Math.max(S.aiBest || 0, S.aiStreak); }
  else S.aiStreak = 0;
  save();
  VOICE.say('ai', win ? '対象の行動パターン、検出できません。' : '対象を、確保。…今回は、こちらの勝ちです。');
  $('#result').innerHTML = win
    ? `<div class="big g glow">逃げ切った</div><div class="panel">追跡AIの予測は、7晩とも空振りした。<div class="kv"><span>賞金</span><b class="g">${yen(prize)}</b></div><div class="kv"><span>連勝</span><b>${S.aiStreak}</b></div></div>`
    : `<div class="big r glow">捕まった</div><div class="panel">3回包囲された。ゴッシーの癖は、まだ読まれている。<br><span class="small dim">（追跡AI戦では逮捕されない。また挑める）</span></div>`;
  $('#result').innerHTML += `<button class="btn" id="eB">分析室へ</button>`;
  $('#eB').onclick = hub; show('result'); win ? SFX.success() : SFX.fail();
}
function ending() {
  S.final = null; S.cleared = true; S.sus = 0; if (S.hard) { S.titles = S.titles || []; if (!S.titles.includes('二周目の死神')) S.titles.push('二周目の死神'); } save(); susUpdate();
  VOICE.say('ai', '対象の行動パターン、検出できません。…予測、不能。'); setTimeout(() => VOICE.gossy('bye'), 4200);
  $('#result').innerHTML = `<div class="big g glow">逃げ切った</div><div class="panel">7日目の朝、追跡AIの予測欄は空白になった。<br><br>データの上では、ゴッシーはどこにもいない。<br>平均にも、外れ値にも、もう入っていない。<br><br>明るい街では、今日も人と車が何も知らずに動いている。<br>その中のどれか一つが、ゴッシーかもしれない。</div>
  <div class="panel small dim">― END ―<br>依頼はこのまま続けられる。</div><button class="btn" id="eB">分析室へ</button>`;
  $('#eB').onclick = hub; show('result');
}

/* ================= 闇市・着替え ================= */
function shopScreen(tab) {
  S.owned = S.owned || {}; S.inv = S.inv || {}; S.equip = S.equip || {};
  const tabs = [['ai', '追跡AI戦'], ['look', '着せ替え'], ['acc', '事故'], ['theme', '模様替え']];
  let h = `<div class="head"><span class="a">🕶 闇市</span><span>所持金 <b class="g">${yen(S.money)}</b></span></div>
  <div class="row" style="align-items:center;margin-top:6px"><div style="flex:none;width:120px;border-radius:10px;overflow:hidden;border:1px solid var(--gd)">${gossyArt().replace('max-width:340px', 'display:block')}</div>
  <div class="small dim">「…いらっしゃい。金さえあれば、なんでも揃う」</div></div>
  <div class="tabs">${tabs.map(([k, n]) => `<button class="tab ${tab === k ? 'on' : ''}" data-st="${k}">${n}</button>`).join('')}</div>`;
  const items = SHOP[tab];
  for (const it of items) {
    const own = S.owned[it.id], cnt = S.inv[it.id] || 0, can = S.money >= it.p;
    let btn;
    if (it.inv) btn = `<button class="chip ${can ? '' : 'lock'}" data-buy="${it.id}">買う ${yen(it.p)}</button>`;
    else if (!own) btn = `<button class="chip ${can ? '' : 'lock'}" data-buy="${it.id}">買う ${yen(it.p)}</button>`;
    else if (it.slot) { const on = S.equip[it.slot] === it.v; btn = `<button class="chip ${on ? 'on' : ''}" data-eq="${it.id}">${on ? '外す' : '身につける'}</button>`; }
    else if (tab === 'theme') { const on = S.equip.theme === it.v; btn = `<button class="chip ${on ? 'on' : ''}" data-th="${it.v}">${on ? '使用中' : '使う'}</button>`; }
    else btn = `<span class="small g">購入済み</span>`;
    h += `<div class="src"><div class="row"><div><div class="nm">${it.n}${it.inv ? ` <span class="small a">手持ち${cnt}</span>` : ''}</div>${it.d ? `<div class="small dim">${it.d}</div>` : ''}</div><div style="flex:none">${btn}</div></div></div>`;
  }
  if (tab === 'theme') h = h.replace('<div class="src">', `<div class="src"><div class="row"><div><div class="nm">緑（標準）</div></div><div style="flex:none"><button class="chip ${!S.equip.theme || S.equip.theme === 'green' ? 'on' : ''}" data-th="green">${!S.equip.theme || S.equip.theme === 'green' ? '使用中' : '使う'}</button></div></div></div><div class="src">`);
  if (tab === 'acc') h += `<div class="small dim">買った事故は、その場所の「実行」で選べるようになる。</div>`;
  h += `<button class="btn" id="shBack">分析室へ戻る</button>`;
  $('#shop').innerHTML = h; show('shop');
  document.querySelectorAll('[data-st]').forEach(b => b.onclick = () => shopScreen(b.dataset.st));
  document.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
    const it = items.find(x => x.id === b.dataset.buy); if (S.money < it.p) { toast('所持金が足りない'); return; }
    S.money -= it.p; if (it.inv) S.inv[it.id] = (S.inv[it.id] || 0) + 1; else { S.owned[it.id] = 1; if (it.slot) S.equip[it.slot] = it.v; if (tab === 'theme') S.equip.theme = it.v; }
    save(); applyLook(); SFX.buy(); checkAch(); shopScreen(tab);
  });
  document.querySelectorAll('[data-eq]').forEach(b => b.onclick = () => { const it = items.find(x => x.id === b.dataset.eq); S.equip[it.slot] = S.equip[it.slot] === it.v ? null : it.v; save(); applyLook(); shopScreen(tab); });
  document.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { S.equip.theme = b.dataset.th; save(); applyLook(); shopScreen(tab); });
  $('#shBack').onclick = hub;
}
/* ================= 標的アルバム ================= */
function albumScreen() {
  const al = S.album || [];
  let h = `<h2 class="glow">&gt; 標的アルバム</h2><div class="small dim">仕留めた標的の新聞の切り抜き（${al.length}件）</div>`;
  if (!al.length) h += `<div class="panel">まだ何もない。</div>`;
  for (const a of al) h += `<div class="news"><div class="nh">${a.boss ? '【大物】' : ''}${a.place}で${a.acc}　${a.job}の${a.name.split(' ')[0]}さん死亡</div>
    <div class="row" style="align-items:flex-start"><div style="flex:none;width:56px">${silSVG(a.sil || { w: 1 }, '#3a2c1a')}</div><div class="nb">${DOW[a.dow]}曜${a.hour}時ごろ、${a.place}で${a.acc}があり、${a.job}の${a.name}さん（${a.age}）が死亡した。${a.name.split(' ')[0]}さんをめぐっては「${a.crime}」との噂もあった。警察は不幸な事故とみて調べている。</div></div>
    <div class="nd">${a.date}</div></div>`;
  h += `<button class="btn" id="alBack">分析室へ戻る</button>`;
  $('#album').innerHTML = h; show('album'); $('#alBack').onclick = hub;
}
function achScreen() {
  checkAch(); const a = S.ach || {}; const n = ACH.filter(x => a[x[0]]).length;
  modal(`<h3>🏆 実績（${n} / ${ACH.length}）</h3>${ACH.map(([id, nm, d]) => `<div class="kv small"><span>${a[id] ? '✅' : '⬜'} <b class="${a[id] ? 'a' : 'dim'}">${nm}</b><br><span class="dim">${d}</span></span></div>`).join('')}`);
}

/* ================= 起動 ================= */
document.addEventListener('click', e => { if (e.target.closest('button,.c[data-dw],input,select')) SFX.click(); }, true);
window.addEventListener('DOMContentLoaded', () => {
  load(); susUpdate();
  $('#btnStart').onclick = () => { if (S.no > 0 || S.cur) { modal('セーブを消して最初から始めますか？', [['やめる', null], ['最初から', () => { const b = S.best; S = newSave(); S.best = b; save(); susUpdate(); intro(); }, 'r']]); } else intro(); };
  $('#btnCont').onclick = hub;
  title();
});
function intro() {
  setTimeout(() => VOICE.gossy('intro'), 300);
  modal(`<div class="log">&gt; ゴッシー、起動。\n&gt; 職業：暗殺エンジニア。\n&gt; 武器：データ。\n&gt; 手は汚さない。標的が「いつ・どこに」いるかを当て、\n&gt; そこに事故を置いておくだけだ。\n&gt; \n&gt; ただし、データに触れるたびに追跡AIが首をかしげる。</div>`, [['依頼を待つ', () => { hub(); help(); }]]);
}
