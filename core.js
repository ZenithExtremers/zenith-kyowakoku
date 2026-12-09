/* ゼニス共和国：国の計算（画面なし。node でも動く） */
(function (root) {
'use strict';
const clamp = (v, a = 0, b = 100) => v < a ? a : v > b ? b : v;
const TERM = 48;
const DEPTS = [
  { k: 'eco', n: '経済', d: '景気を押し上げ、税収が増える。効き目は半年ほどで出る' },
  { k: 'def', n: '防衛', d: '治安を守り、隣国の挑発に強くなる。多すぎると国際関係が下がる' },
  { k: 'pre', n: '防災', d: 'ふだんは何も起きない。災害の被害が小さくなる' },
  { k: 'edu', n: '教育', d: '2年後の景気に効く。すぐには何も変わらない' },
  { k: 'wel', n: '福祉', d: '支持率と治安がゆっくり上がる。感染症にも強くなる' },
];
const METERS = [{ k: 'sup', n: '支持率' }, { k: 'fis', n: '財政' }, { k: 'sec', n: '治安' }, { k: 'dip', n: '国際関係' }];

/* ---- 乱数（セーブに残すので、読み込み直しても結果は変わらない） ---- */
function rnd(s) { let a = s.rs = (s.rs + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const pick = (s, a) => a[Math.floor(rnd(s) * a.length)];
const range = (s, a, b) => a + rnd(s) * (b - a);

/* ---- 国の条件 ---- */
const TERRAIN = [
  { k: 'sea', n: '海に面した国', d: '台風と高潮が多い。港で貿易しやすい' },
  { k: 'mount', n: '山がちな国', d: '地震と土砂崩れが多い。攻められにくい' },
  { k: 'plain', n: '平原の国', d: '洪水と大雪が多い。工場を建てやすい' },
  { k: 'island', n: '島国', d: '地震も台風も来る。隣国とは海ごし' },
];
const RESOURCE = [
  { k: 'oil', n: '石油', d: '最初の税収が多いが、値崩れの波が来る', E: 8 },
  { k: 'rare', n: 'レアメタル', d: '外国が欲しがる。良い話も悪い話も寄ってくる', E: 5 },
  { k: 'fish', n: '漁場', d: '海の境界線でもめやすい', E: 2 },
  { k: 'spa', n: '温泉と観光', d: '国際関係が税収に効きやすい', E: 2 },
  { k: 'none', n: 'とくになし', d: '教育の効き目が1.3倍。人が資源', E: -3 },
];
const NEIGH = [
  { k: 'hawk', n: '強硬', d: '挑発が多い。弱みを見せると強く出る', dip: -8 },
  { k: 'trade', n: '商売上手', d: '貿易でもうかるが、条件の裏を読む必要がある', dip: 4 },
  { k: 'mood', n: '気まぐれ', d: '何をしてくるか読めない', dip: 0 },
  { k: 'kind', n: '友好的', d: 'めったにもめない。頼みごとは多い', dip: 10 },
];
const PURSE = [
  { k: 'rich', n: '黒字', d: '前の政権が貯めた金がある', m: 140 },
  { k: 'even', n: 'とんとん', d: '金も借金もない', m: 0 },
  { k: 'debt', n: '借金あり', d: '金庫を開けたら請求書だった', m: -130 },
];
const N_NAMES = ['ナディール帝国', 'オルドラ公国', 'ヴェスパ連邦', 'カルムイ王国', 'トルガ人民国', 'ベルネ連合'];
const REGIONS = [
  ['北の岬', 'dip'], ['雪見平', 'wel'], ['鉱山地方', 'E'],
  ['港町', 'dip'], ['ネオ・ゼニス', 'sup'], ['工場帯', 'E'],
  ['南の浜', 'sec'], ['学園郡', 'edu'], ['米どころ', 'fis'],
];
const RIVALS = [
  ['黒岩ゴウ', '元将軍。声が大きい', 'sec'], ['白鳥ミレイ', '人気キャスター。話がうまい', 'sup'], ['銭形ソロバン', '元銀行家。電卓を手放さない', 'fis'],
  ['花園ユリコ', '元外交官。7か国語で皮肉が言える', 'dip'], ['田中タナカ', '名前だけは全員が覚えた', 'sup'], ['鉄山コウジ', '工場長あがり。握手が痛い', 'fis'],
];
/* ---- 人口（万人）。子ども0〜14・働く世代15〜64・高齢者65〜 ---- */
const URB = [-1, -1, -.4, .6, 1.6, .9, 0, .5, -1]; // 都会ほど人が集まる（REGIONS の順）
function initPop(s) {
  const o = { rich: .27, even: .24, debt: .21 }[s.c.p] + range(s, -.02, .02), k = range(s, .12, .15), T = Math.round(range(s, 880, 1180));
  s.pop = { k: T * k, w: T * (1 - k - o), o: T * o }; s.pop0 = { w: s.pop.w, o: s.pop.o, t: T };
  s.tfr = range(s, 1.25, 1.6); s.mig = 0; s.life = 83;
  const b = [6, 7, 9, 11, 21, 13, 10, 9, 14].map(v => v * range(s, .85, 1.15)), t = b.reduce((a, v) => a + v, 0); s.rp = b.map(v => v / t);
}
const popT = s => { if (!s.pop) initPop(s); return s.pop.k + s.pop.w + s.pop.o; };
/* 増えた高齢者の分だけ年金と医療がかさむ。子育て支援は毎月の費用 */
const social = s => !s.pop ? 0 : Math.max(0, s.pop.o - s.pop0.o) * .08 + (s.fl.kids ? 4 : 0) + (s.fl.ivf ? 1.5 : 0) + (s.fl.house ? 2 : 0);
function popMonth(s) {
  const P = s.pop, wel = s.st.wel, f = s.fl;
  const tgt = clamp(.85 + wel * .012 + (s.E - 100) * .004 + (s.sec - 50) * .004 + (f.kids ? .22 : 0) + (f.ivf ? .1 : 0) + (f.house ? .08 : 0) - (s.tax - 1) * 1.5, .7, 2.6);
  s.tfr = clamp(s.tfr + (tgt - s.tfr) * .025, .6, 2.8);
  const dOld = clamp(.088 - wel * .0006 - s.st.pre * .0001, .035, .12);
  s.life = Math.round((65 + 1 / dOld) * 10) / 10;
  const birth = P.w * s.tfr * .0165 / 12, up = P.k / 15 / 12, old = P.w / (f.retire ? 52 : 43) / 12;
  const a = (s.sup - 50) * .6 + (s.E - 100) * .5 + (s.sec - 50) * .4 + (f.imm ? 25 : 0) - (s.dip < 30 ? 10 : 0) + (f.wall ? -15 : 0);
  const mig = P.w * a * .00012 / 12;
  P.k += birth - up - P.k * .0008 / 12; P.w += up - old - P.w * .0015 / 12 + mig; P.o += old - P.o * dOld / 12;
  s.mig = Math.round(mig * 12 * 10) / 10; s.birth = birth * 12;
  const g = s.rp.map((v, i) => v * (1 + URB[i] * .0007 * s.E / 100 + (f.rural && URB[i] < 0 ? .0009 : 0))), t = g.reduce((x, v) => x + v, 0); s.rp = g.map(v => v / t);
}
/* 議席：地方の人口に合わせて100議席を分ける */
function seats(s) {
  const q = s.rp.map(v => v * 100), n = q.map(Math.floor); let left = 100 - n.reduce((a, v) => a + v, 0);
  q.map((v, i) => [v - n[i], i]).sort((a, b) => b[0] - a[0]).slice(0, left).forEach(([, i]) => n[i]++); return n;
}
function newRival(s) { const used = s.rival && s.rival.n; const c = RIVALS.filter(r => r[0] !== used); const r = pick(s, c); return { n: r[0], d: r[1], k: r[2] }; }

function newGame(seed, pres) {
  const s = { v: 1, rs: seed | 0, seed, pres: pres || 'ゼニス', m: 0, term: 1 };
  const t = pick(s, TERRAIN), r = pick(s, RESOURCE), n = pick(s, NEIGH), p = pick(s, PURSE);
  s.c = { t: t.k, r: r.k, n: n.k, p: p.k, nn: pick(s, N_NAMES) };
  s.E = 100 + r.E; s.tax = 1; s.money = p.m;
  s.sup = 54; s.sec = 52; s.dip = clamp(50 + n.dip);
  s.bud = { eco: 20, def: 20, pre: 20, edu: 20, wel: 20 };
  s.st = { eco: 50, def: 50, pre: 42, edu: 50, wel: 50 };
  s.eduH = Array(24).fill(50);
  s.cyc = range(s, 0, 6.28);
  s.later = []; s.fl = {}; s.cd = {}; s.docs = []; s.news = []; s.hist = []; s.mis = []; s.dec = 0; s.low = 0;
  s.rival = newRival(s); s.phase = 'month'; initPop(s);
  s.rep = {}; s.best = {};
  return s;
}
const info = s => ({ t: TERRAIN.find(x => x.k === s.c.t), r: RESOURCE.find(x => x.k === s.c.r), n: NEIGH.find(x => x.k === s.c.n), p: PURSE.find(x => x.k === s.c.p) });
/* 国の難しさ 1〜5 */
function hard(s) { const a = { hawk: 1.5, mood: .7, trade: .3, kind: 0 }[s.c.n] + { debt: 1.6, even: .7, rich: 0 }[s.c.p] + { island: 1, mount: .6, sea: .5, plain: .3 }[s.c.t] + { none: .8, spa: .5, fish: .6, rare: .3, oil: .2 }[s.c.r]; return clamp(Math.round(a), 1, 5); }

const fis = s => clamp(50 + s.money / 8);
const meter = (s, k) => k === 'fis' ? fis(s) : s[k];
const income = s => {
  // 景気が落ちても税収がゼロ近くまで落ちないように、半分は景気に関係なく入る
  let v = (54 + s.E * .5) * s.tax;
  v *= 1 + (s.dip - 50) * (s.c.r === 'spa' ? .003 : .0015) * (s.c.n === 'trade' ? 1.3 : 1);
  if (s.dip <= 10) v *= .85;
  if (s.pop) v *= Math.pow(s.pop.w / s.pop0.w, .45); // 働く人が多いほど税収が増える
  return v;
};
const spend = s => DEPTS.reduce((a, d) => a + s.bud[d.k], 0);
const interest = s => s.money < 0 ? -s.money * .008 : 0;
/* 財政が尽きると、使える予算に上限がかかる */
const budCap = s => fis(s) <= 0 ? Math.floor(income(s) * .7) : 999;
const scale = s => 1 + .15 * (s.term - 1);
const level = v => v < 25 ? '崩壊寸前' : v < 42 ? '手薄' : v < 58 ? 'ふつう' : v < 74 ? '充実' : '万全';

function apply(s, fx, mul = 1) {
  if (!fx) return;
  for (const k in fx) {
    const v = fx[k] * mul;
    if (k === 'sup' || k === 'sec' || k === 'dip') s[k] = clamp(s[k] + v * (v > 0 ? clamp((104 - s[k]) / 54, .12, 1.1) : clamp((s[k] + 8) / 50, .35, 1.1)));
    else if (k === 'm') s.money += v;
    else if (k === 'E') s.E = clamp(s.E + v * (v > 0 ? clamp((190 - s.E) / 90, .15, 1) * .75 : 1), 35, 320);
    else if (k === 'tax') s.tax = clamp(s.tax + v, .8, 1.25);
    else if (k === 'pop') { const T = popT(s); if (v < 0) { s.pop.o = Math.max(1, s.pop.o + v * .6); s.pop.w = Math.max(1, s.pop.w + v * .4); } else s.pop.k += v; }
    else if (k === 'tfr') s.tfr = clamp(s.tfr + v, .6, 2.8);
    else if (k === 'camp') s.fl.camp = clamp((s.fl.camp || 0) + v, -6, 6);
    else if (s.st[k] !== undefined) s.st[k] = clamp(s.st[k] + v);
  }
}
/* 決裁の費用は任期が進むほど上がる。画面の数字もこれで出す */
function cost(s, fx) { if (!fx || !(fx.m < 0)) return fx; return Object.assign({}, fx, { m: Math.round(fx.m * KM * (1 + .04 * (s.term - 1)) * Math.max(1, s.E / 120)) }); }
const KM = 1, LIMIT = -400;
/* 国庫が限度を割る決裁は選べない（いちばん下の選択肢はいつでも選べる） */
const can = (s, e, i) => { const f = cost(s, e.ch[i].fx); return i === e.ch.length - 1 || !f || !(f.m < 0) || s.money + f.m >= LIMIT; };
const tx = (s, str) => (str || '').replace(/\{n\}/g, s.c.nn).replace(/\{p\}/g, s.pres).replace(/\{r\}/g, info(s).r.n).replace(/\{v\}/g, s.rival.n);

/* ---- 書類を届ける ---- */
function weight(s, e) {
  if (e.once && s.fl['_' + e.id]) return 0;
  if ((s.cd[e.id] || -1) > s.m) return 0;
  if (e.need && !e.need(s)) return 0;
  let w = typeof e.w === 'function' ? e.w(s) : (e.w === undefined ? 1 : e.w);
  return w > 0 ? w : 0;
}
function draw(s, list) {
  const ws = list.map(e => weight(s, e)); let sum = ws.reduce((a, b) => a + b, 0); if (sum <= 0) return null;
  let r = rnd(s) * sum; for (let i = 0; i < list.length; i++) if ((r -= ws[i]) < 0) return list[i]; return null;
}
function put(s, e) {
  const d = { id: e.id };
  s.cd[e.id] = s.m + (e.cd || 14);
  s.fl['_' + e.id] = (s.fl['_' + e.id] || 0) + 1;
  if (e.dmg) {
    const v = s.st[e.dmg.by || 'pre'];
    d.k = clamp(1.65 - v / 52, .15, 1.6) * scale(s) * range(s, .85, 1.15); d.lv = level(v);
    d.hit = {}; for (const k in e.dmg) if (k !== 'by') { d.hit[k] = -Math.max(1, Math.round(e.dmg[k] * d.k)); }
    apply(s, d.hit);
  }
  s.docs.push(d);
}
function beginMonth(s) {
  if (!s.pop) initPop(s); // 前の版のセーブ
  const EV = root.ZEvents; s.docs = []; s.phase = 'month';
  if (s.m === 0) { put(s, EV.find(e => e.id === 'first')); return; }
  const left = TERM - (s.m % TERM);
  // 予告していた続きの書類
  const forced = s.later.filter(l => l.ev && l.at <= s.m); s.later = s.later.filter(l => !(l.ev && l.at <= s.m));
  forced.slice(0, 2).forEach(l => put(s, EV.find(e => e.id === l.ev)));
  forced.slice(2).forEach(l => { l.at = s.m + 1; s.later.push(l); });
  // 国家危機：長く続くほど、平和すぎるほど起きやすい
  const calm = (s.sup + fis(s) + s.sec + s.dip) / 4, quiet = s.m - (s.cri === undefined ? 0 : s.cri);
  if (s.m > 6 && quiet >= 12 && !s.docs.some(d => root.ZEvents.find(e => e.id === d.id).big) && rnd(s) < Math.min(.16, .006 + .02 * (s.term - 1) + (calm > 60 ? .03 : 0) + (quiet > 36 ? .04 : 0))) {
    const e = draw(s, EV.filter(x => x.kind === 'cri')); if (e) { put(s, e); s.cri = s.m; }
  }
  if (s.m % 12 === 4) put(s, EV.find(e => e.id === 'festival')); // 8月は祭り
  const inc = EV.filter(e => e.kind === 'inc'), pro = EV.filter(e => e.kind === 'pro'), ele = EV.filter(e => e.kind === 'ele');
  const take = l => { const e = draw(s, l.filter(x => !s.docs.some(d => d.id === x.id))); if (e) put(s, e); };
  if (left <= 6 && rnd(s) < .45) take(ele);
  const cap = s.term >= 3 ? 4 : 3;
  if (s.docs.length < cap && rnd(s) < .62 + .05 * Math.min(6, s.term - 1)) take(inc);
  if (s.docs.length < cap) take(pro);
  if (s.docs.length < cap && rnd(s) < .55 + .05 * Math.min(4, s.term - 1)) take(pro);
}
/* 決裁する。g はミニゲームの評価（S〜D） */
function decide(s, i, ci, g) {
  const d = s.docs[i], e = root.ZEvents.find(x => x.id === d.id), c = e.ch[ci];
  const mul = 1; let news = c.news, fx = cost(s, c.fx);
  apply(s, fx, mul);
  if (c.play || c.auto) { const o = e.out[g]; apply(s, o.fx); news = o.news; (o.later || []).forEach(l => plan(s, l, e)); d.g = g; s.mis.push({ m: s.m, a: e.agency, g, self: !!c.play }); }
  (c.later || []).forEach(l => plan(s, l, e));
  if (c.fl) s.fl[c.fl] = s.m || 1;
  if (c.un) delete s.fl[c.un];
  d.done = ci; s.dec++;
  if (news) s.news.push({ t: tx(s, news), k: 'now' });
  return { news: tx(s, news || ''), fx };
}
function plan(s, l, e) {
  if (l.if && !l.if(s)) return;
  const at = s.m + Math.max(1, Math.round(l.in * range(s, .85, 1.2)));
  if (l.ev) { if (l.p === undefined || rnd(s) < l.p) s.later.push({ at, ev: l.ev }); return; }
  const pr = typeof l.p === 'function' ? l.p(s) : l.p; let o = l; if (pr !== undefined && rnd(s) >= pr) { if (!l.el) return; o = l.el; }
  s.later.push({ at, fx: o.fx, news: o.news, src: e.title, from: s.m, fl: o.fl });
}
/* 任せたときの評価 */
function autoGrade(s, by) { const v = 8 + s.st[by || 'def'] * .6 + rnd(s) * 34; return v >= 82 ? 'A' : v >= 46 ? 'B' : v >= 27 ? 'C' : 'D'; }

/* ---- 月末 ---- */
function endMonth(s) {
  const before = { sup: s.sup, fis: fis(s), sec: s.sec, dip: s.dip, money: s.money, pop: s.pop ? popT(s) : 0 };
  const cap = budCap(s); let sp = spend(s), cut = 1; if (sp > cap) { cut = cap / sp; sp = cap; }
  if (!s.pop) initPop(s);
  const inc = income(s), it = interest(s), so = social(s);
  s.money += inc - sp - it - so;
  popMonth(s);
  // 予算 → 各分野の力（じわじわ動く）
  const infl = Math.max(1 + .03 * (s.term - 1), s.E / 115);
  const rate = { eco: .16, def: .12, pre: .07, edu: .09, wel: .14 };
  for (const d of DEPTS) { const b = s.bud[d.k] * cut, goal = 100 * (1 - Math.exp(-b / (26 * infl))); s.st[d.k] += (goal - s.st[d.k]) * rate[d.k]; }
  s.eduH.push(s.st.edu); const edu2 = s.eduH.shift();
  // 景気
  s.cyc += range(s, .05, .13); const wave = Math.sin(s.cyc) * (s.c.r === 'oil' ? .8 : .5);
  const g = (s.st.eco - 53) * .022 + (edu2 - 53) * .024 * (s.c.r === 'none' ? 1.3 : 1) + (s.sec - 50) * .006 + wave - (s.tax - 1) * 4 + .2 - (s.E - 100) * .024;
  s.E = clamp(s.E + g, 35, 320);
  // メーター
  const f = fis(s);
  const tired = 2.6 * (s.term - 1);
  // 国民の期待：よい暮らしに慣れるほど、同じことでは喜ばない
  s.ex = s.ex === undefined ? s.sup : s.ex + (s.sup - s.ex) * .04;
  const spoiled = Math.max(0, s.ex - 58) * (.25 + .2 * Math.min(5, s.term - 1));
  const hoard = Math.max(0, s.money - 200) * .02;
  const gSup = 8 + s.st.wel * .34 + (s.E - 60) * .22 + s.sec * .22 + s.dip * .08 + Math.max(0, 42 - f) * -.7 - (s.tax - 1) * 60 - tired - spoiled - hoard;
  const gSec = 14 + s.st.def * .36 + s.st.wel * .22 + s.st.edu * .08 + (s.E < 85 ? (s.E - 85) * .3 : 0) - tired * .5;
  const gDip = 48 + info(s).n.dip * .8 - Math.max(0, s.st.def - 64) * .9 + (s.st.def < 38 && s.c.n === 'hawk' ? -8 : 0) + (s.st.eco - 50) * .1;
  s.sup = clamp(s.sup + (gSup - s.sup) * .07 + range(s, -1.2, 1.2) * (1 + .2 * (s.term - 1))); s.sec = clamp(s.sec + (gSec - s.sec) * .07); s.dip = clamp(s.dip + (gDip - s.dip) * .045);
  if (s.sec <= 10) s.sup = clamp(s.sup - 2.5);
  if (f <= 0) { s.sup = clamp(s.sup - 2.5); s.news.push({ t: '金庫が空になった。国際銀行の監視が入り、予算が強制的に削られている。', k: 'bad' }); }
  if (hoard > 1 && rnd(s) < .3) s.news.push({ t: '「国はお金をためこんでいる」と街の声。使い道を求める声が強まる。', k: 'bad' });
  if (s.sec <= 10) s.news.push({ t: '治安が崩れ、夜に出歩く人がいない。', k: 'bad' });
  if (s.dip <= 10) s.news.push({ t: '外国が貿易を止めた。税収が落ちている。', k: 'bad' });
  // 遅れて返ってくる結果
  const due = s.later.filter(l => !l.ev && l.at <= s.m + 1); s.later = s.later.filter(l => !(!l.ev && l.at <= s.m + 1));
  for (const l of due) { apply(s, l.fx); if (l.fl) s.fl[l.fl] = s.m || 1; s.news.push({ t: tx(s, l.news), k: 'late', src: l.src, ago: Math.max(1, s.m + 1 - l.from), fx: l.fx }); }
  s.rep = { inc, sp, it, so, net: inc - sp - it - so, popB: before.pop, g, wave, before, after: { sup: s.sup, fis: fis(s), sec: s.sec, dip: s.dip }, news: s.news };
  s.hist.push([Math.round(s.sup), Math.round(fis(s)), Math.round(s.sec), Math.round(s.dip), Math.round(s.E), Math.round(popT(s)), Math.round(s.tfr * 100)]);
  s.news = []; s.m++;
  // 不信任
  s.low = s.sup < 12 ? s.low + 1 : 0;
  s.phase = 'report'; s.next = (s.m % TERM === 0) ? 'election' : s.low >= 3 ? 'recall' : 'month';
  return s.rep;
}
/* ---- 選挙：9つの地方で多いほうが勝ち ---- */
function election(s) {
  const h = s.hist.slice(-12); const avg = h.reduce((a, b) => a + b[0], 0) / Math.max(1, h.length);
  const S = s.sup * .65 + avg * .35, base = 42.5 + 3.4 * (s.term - 1);
  const val = { sup: s.sup, fis: fis(s), sec: s.sec, dip: s.dip, E: clamp(s.E * .5), edu: s.st.edu, wel: s.st.wel };
  const res = REGIONS.map(([n, k]) => {
    let v = 50 + (S - base) * .85 + (val[k] - 50) * .16 + range(s, -4.5, 4.5) + (s.fl.camp || 0);
    if (s.rival.k === k) v -= 2.5;
    return { n, k, v: clamp(Math.round(v * 10) / 10, 12, 88) };
  });
  const st = seats(s); res.forEach((r, i) => r.s = st[i]);
  const won = res.filter(r => r.v >= 50).reduce((a, r) => a + r.s, 0);
  return s.el = { res, won, win: won >= 51 };
}
/* 世論調査（誤差つき）。S が基準に近いほど接戦 */
function poll(s) { const h = s.hist.slice(-12); const avg = h.length ? h.reduce((a, b) => a + b[0], 0) / h.length : s.sup; return clamp(50 + (s.sup * .65 + avg * .35 - 42.5 - 3.4 * (s.term - 1)) * .85 + (s.fl.camp || 0), 12, 88); }
function nextTerm(s) { s.term++; s.low = 0; delete s.fl.camp; s.rival = newRival(s); s.sup = clamp(s.sup + 4); s.phase = 'month'; }

root.ZCore = { clamp, TERM, DEPTS, METERS, TERRAIN, RESOURCE, NEIGH, PURSE, REGIONS, rnd, newGame, info, hard, fis, initPop, popT, social, seats, URB, meter, income, spend, interest, budCap, level, LIMIT, can, apply, cost, tx, beginMonth, decide, autoGrade, endMonth, election, poll, nextTerm };
})(typeof window !== 'undefined' ? window : globalThis);
