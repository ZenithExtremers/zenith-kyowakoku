/* 大統領の私生活：夜更かし・風呂・作業・習慣・言い間違い・今日のニュース（本当の日付で動く。国が変わっても残る） */
(function () {
'use strict';
const KEY = 'zenith-republic-life';
const base = () => ({ v: 1, sleep: [], bath: {}, medal: 0, hab: [['bath', '風呂に入る'], ['sleep', '早寝（0時半まで）'], ['work', '作業25分'], ['stretch', 'ストレッチ']], hd: {}, words: [], land: 0, mins: 0, pomo: null, plog: {}, due: { sup: 0, pop: 0, t: [] }, nd: '', late: {} });
let L; try { L = Object.assign(base(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { L = base(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) { } };
const pad = n => String(n).padStart(2, '0');
/* 朝5時で日付が変わる（夜中の2時は「きのうの夜」） */
const day = (t = Date.now()) => { const d = new Date(t - 5 * 3600e3); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const hm = t => { const d = new Date(t); return `${d.getHours()}:${pad(d.getMinutes())}`; };
const late = () => { const h = new Date().getHours(); return h < 5; };
const seed = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
const pick = (r, a) => a[Math.floor(r() * a.length)];

/* ---- 国へのおみやげ（次の月末に国の計算へ入る） ---- */
function give(sup, pop, t) { const d = L.due; d.sup = Math.max(-3, Math.min(3, d.sup + sup)); d.pop = Math.min(4, d.pop + pop); if (t) { d.t.push(t); d.t = d.t.slice(-3); } save(); }
function month(S) {
  const d = L.due, out = []; if (!S) return out;
  if (d.sup) { S.sup = Math.max(0, Math.min(100, S.sup + d.sup)); }
  if (d.pop && S.pop) { S.pop.w += d.pop; out.push(`大統領の規則正しい暮らしにあこがれ、${d.pop.toFixed(1)}万人が首都へ移り住んだ。`); }
  out.unshift(...d.t);
  if (S.rep) { S.rep.after.sup = S.sup; for (const t of out) S.rep.news.push({ t, k: 'now' }); const h = S.hist[S.hist.length - 1]; if (h) h[0] = Math.round(S.sup); }
  L.due = { sup: 0, pop: 0, t: [] }; save(); return out;
}

/* ---- 夜更かしブレーキ ---- */
const SCOLD = [
  ['秘書官', 'まだ起きてるんですか。明日も国はあるんですよ。'],
  ['秘書官', '大統領。目の下が国旗の色になってます。'],
  ['秘書官', '夜更かしは国家の損失です。寝てください。'],
  ['官邸の猫', 'にゃ（意訳：電気を消せ）'],
  ['秘書官', 'この時間の決裁は、だいたい後悔します。'],
  ['医務官', '睡眠は予算ゼロでできる最強の政策です。'],
  ['秘書官', 'いい加減にしなさい。布団が泣いています。'],
  ['秘書官', '…もう怒る気力もありません。寝てください。お願いします。'],
];
function scold() { const k = day(); L.late[k] = (L.late[k] || 0) + 1; const ks = Object.keys(L.late).sort(); if (ks.length > 20) delete L.late[ks[0]]; save(); const h = new Date().getHours(), i = Math.min(SCOLD.length - 1, (L.late[k] - 1) + (h >= 2 ? 2 : 0)); return SCOLD[i]; }
/* 寝る：18時〜0時半に寝たら早寝 */
function bed() {
  const t = Date.now(), d = new Date(t), m = d.getHours() * 60 + d.getMinutes(), early = m >= 18 * 60 || m <= 30, k = day(t);
  L.sleep = L.sleep.filter(s => s.d !== k).concat({ d: k, t, early }).slice(-30); save();
  if (early) { habit('sleep', true); }
  return early;
}

/* ---- 風呂に入れ司令 ---- */
const BATH = [
  '大統領、風呂の時間です。', '国民は清潔な大統領を求めています。', '湯船はもう温まっています。あとは入るだけです。',
  '入ったあとの自分を想像してください。最高ですよ。', '服を脱ぐところまででいいです。そこまで行けば勝ちです。',
  '外交官は会う前ににおいで国を判断します。', 'これは命令です。ゼニス共和国風呂司令部より。', '5分だけ。シャワーだけでもいい。',
  '官邸の猫ですら毛づくろいはしています。', '風呂に入らない大統領、という見出しを止めたい。', '…よろしい。では明日の新聞の一面はそれで。', '最後のお願いです。行ってください。',
];
const bathed = () => !!L.bath[day()];
function bath() { const k = day(); if (L.bath[k]) return false; L.bath[k] = 1; L.medal++; const ks = Object.keys(L.bath).sort(); while (ks.length > 60) delete L.bath[ks.shift()]; habit('bath', true); give(1, 0, '大統領、今日もきちんと入浴。国民「なんだか安心する」。'); return true; }

/* ---- 習慣 ---- */
function habit(id, on) {
  const k = day(), a = L.hd[k] || (L.hd[k] = []), had = a.includes(id);
  if (on && !had) { a.push(id); give(0, .4); } if (!on && had) { a.splice(a.indexOf(id), 1); L.due.pop = Math.max(0, L.due.pop - .4); }
  const ks = Object.keys(L.hd).sort(); while (ks.length > 120) delete L.hd[ks.shift()]; save();
}
const done = (k = day()) => L.hd[k] || [];
function streak() { let n = 0, t = Date.now(); if (!done(day(t)).length) t -= 864e5; while (done(day(t)).length) { n++; t -= 864e5; } return n; }
const citizens = () => Object.values(L.hd).reduce((a, v) => a + v.length, 0) * 4000;
const folk = () => Math.min(10, streak());

/* ---- 作業で領土拡大（公邸の私有地） ---- */
function pomoStart(min) { L.pomo = { s: Date.now(), m: min }; save(); }
function pomoStop() { L.pomo = null; save(); }
/* 終わっていたら領土を増やして、増えたマス数を返す */
function pomoCheck() {
  const p = L.pomo; if (!p || Date.now() < p.s + p.m * 60e3) return 0;
  const n = Math.max(1, Math.round(p.m / 25)); L.land += n; L.mins += p.m; L.pomo = null; const k = day(p.s + p.m * 60e3); L.plog[k] = (L.plog[k] || 0) + p.m; const ks = Object.keys(L.plog).sort(); while (ks.length > 60) delete L.plog[ks.shift()];
  habit('work', true); save(); return n;
}
const pomoLeft = () => L.pomo ? Math.max(0, L.pomo.s + L.pomo.m * 60e3 - Date.now()) : 0;
/* 中心からうずまきで広がる土地。種類は場所で決まる */
const LAND = [['草原', '#7fc96b'], ['森', '#2f8a4e'], ['湖', '#4aa3df'], ['山', '#a08a6b'], ['畑', '#d8c25a'], ['町', '#e07b5a'], ['砂浜', '#f0dca0']];
function spiral(n) { const out = [[0, 0]]; let x = 0, y = 0, dx = 1, dy = 0, len = 1; while (out.length < n) { for (let k = 0; k < 2 && out.length < n; k++) { for (let i = 0; i < len && out.length < n; i++) { x += dx; y += dy; out.push([x, y]); } [dx, dy] = [-dy, dx]; } len++; } return out; }
const landKind = (x, y) => { const r = seed(`${x},${y}`)(); return LAND[x === 0 && y === 0 ? 5 : Math.floor(r * LAND.length)]; };

/* ---- 言い間違い（国語になる） ---- */
function addWord(w, m) { w = w.trim().slice(0, 30); m = (m || '').trim().slice(0, 40); if (!w) return false; L.words.unshift({ w, m, d: day() }); L.words = L.words.slice(0, 200); save(); return true; }
function delWord(i) { L.words.splice(i, 1); save(); }
const word = r => L.words.length ? L.words[Math.floor((r ? r() : Math.random()) * L.words.length)] : null;

/* ---- 今日の国営ニュース（日付で決まる） ---- */
function news(S) {
  const k = day(), r = seed(k + (S ? S.seed : 0)), C = window.ZCore, l = [];
  const a = (c, h, b, fx = 0) => { if (c) l.push({ h, b, fx }); };
  a(true, '国立天文台、今夜は星がよく見えると発表', '天文台長「見えなかったら雲のせい」。', 0);
  a(true, '首都の焼きそば屋台、行列が角を曲がる', '店主「ソースの配合は国家機密」。', 0);
  a(true, '官邸の猫、閣議に3分遅刻', '理由は「日なたが気持ちよかった」とみられる。', 0);
  a(true, 'ネオンの一部が切れ「ネオ・ゼニ」に', '修理は来週。市民「むしろ好き」。', 0);
  a(true, '国営放送、天気予報が5日連続で的中', '予報士は記者会見で泣いた。', 1);
  a(true, '首都の自動販売機、全部で同じ歌が流れる不具合', '原因は調査中。歌は意外と好評。', 0);
  a(true, '国民の7割「なんとなく今日は月曜っぽい」', '曜日に関係なくそう感じるという。', 0);
  if (S) {
    a(S.sup >= 65, '大統領の支持率、高い水準を保つ', '街の声「まあ、悪くない」。', 1); a(S.sup < 35, '支持率低迷、官邸前で小さなデモ', '参加者「寒いので早めに帰ります」。', -1);
    a(S.E > 118, '景気好調、ボーナスで寿司屋が満席', '回らない寿司が回りそうな勢い。', 1); a(S.E < 88, '不景気、もやしの値段だけが元気', '主婦「もやしは裏切らない」。', -1);
    a(S.sec >= 65, '首都の夜道、安全ランキング上位に', '警察「することがない」。', 0); a(S.sec < 38, '夜の首都で自転車の盗難が相次ぐ', '警察は鍵を2つかけるよう呼びかけ。', -1);
    a(S.dip >= 70, '隣国から友好の果物かご届く', 'メロンが入っていたと官邸筋。', 1); a(S.dip < 30, `${S.c && S.rival ? S.rival.n : '野党'}「外交がなってない」`, '輸入のお菓子が値上がり。', -1);
    a(C && C.fis(S) < 20, '国庫が心細い、と財務官', '「貯金箱を振ると軽い音がする」。', -1); a(S.tfr >= 2, '出生率が2を超える、保育園は大忙し', '首都に赤ちゃんの声が増えた。', 1);
    a(S.term >= 2, `${S.term}期目の大統領、まだまだ元気`, '「寝る前の歯みがきが秘訣」と本人。', 0);
  }
  const w = word(r); a(!!w, `国立国語研究所「${w ? w.w : ''}」を今年の言葉の候補に`, w && w.m ? `本来は「${w.m}」の意味だったが、もう誰も気にしていない。` : '意味はよくわからないが、言いやすいと評判。', 0);
  const y = done(day(Date.now() - 864e5)); a(y.includes('sleep'), '大統領、昨夜は早寝', '官邸の明かりは0時半前に消えた。秘書官は泣いて喜んだ。', 1); a(L.late[day(Date.now() - 864e5)] >= 2, '大統領、深夜まで官邸に…夜更かしか', '秘書官「何度も言いました」。', -1);
  a(streak() >= 3, `大統領の規則正しい暮らし、${streak()}日続く`, '国民の間で「大統領式生活」がひそかに流行。', 1);
  const n = pick(r, l);
  if (L.nd !== k) { L.nd = k; if (n.fx) give(n.fx, 0, `今日のニュース「${n.h}」の反響が国に広がった。`); else save(); }
  return n;
}
/* 街の人の声 */
function lines() {
  const l = [], w = word(); if (w) l.push(`最近「${w.w}」って言っちゃうんだよね`, `「${w.w}」って、もう国語だよね`);
  if (bathed()) l.push('大統領、今日はいいにおいがしたよ'); if (L.medal >= 10) l.push(`大統領の入浴勲章、${L.medal}個だって`);
  if (streak() >= 3) l.push('大統領式生活、はじめてみた', '早寝すると朝ごはんがおいしい'); if (late()) l.push('こんな時間に大統領が歩いてる…', '大統領、寝なくていいの？');
  if (L.land >= 10) l.push(`大統領の私有地、${L.land}マスに広がったらしい`); return l;
}
window.ZLife = { get L() { return L; }, save, day, hm, late, give, month, SCOLD, scold, bed, BATH, bathed, bath, habit, done, streak, citizens, folk, pomoStart, pomoStop, pomoCheck, pomoLeft, spiral, landKind, LAND, addWord, delWord, news, lines };
})();
