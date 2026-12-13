/* 国が変わっても残るもの：通貨・飾り・大統領の見た目・実績 */
(function () {
'use strict';
const KEY = 'zenith-republic-meta';
const PAY = { S: 100, A: 70, B: 45, C: 25, D: 10 };
const LOOKS = {
  hair: { n: '髪型', l: [['short', 'いつもの髪', 0], ['spike', 'とがった髪', 80], ['long', '長い髪', 80], ['afro', 'アフロ', 150], ['mohawk', 'ネオンのモヒカン', 220], ['mage', 'ちょんまげ', 200]] },
  top: { n: '服', l: [['suit', '黒いスーツ', 0], ['hoodie', 'パーカー', 100], ['white', '白いタキシード', 180], ['aloha', 'アロハシャツ', 140], ['happi', '祭りのはっぴ', 160], ['space', '宇宙服', 320], ['gold', '金のスーツ', 600]] },
  sash: { n: 'たすき', l: [['red', '赤と金', 0], ['none', 'なし', 0], ['blue', '青と銀', 60], ['neon', 'ネオンピンク', 120], ['rainbow', '虹色に流れる', 400]] },
  hat: { n: 'かぶりもの', l: [['none', 'なし', 0], ['party', 'とんがり帽子', 70], ['silk', 'シルクハット', 130], ['pilot', '空軍のゴーグル', 160], ['cat', '猫の耳', 150], ['kabuto', '兜', 280], ['crown', '王冠', 500]] },
  pal: { n: 'おとも', l: [['none', 'なし', 0], ['cat', '官邸の猫', 200], ['balloon', '星の風船', 90], ['drone', '見張りドローン', 260], ['boyo', '黄色いボール', 240], ['peko', '小さな象', 450]] },
};
const DECOS = [
  ['tree', '街路樹の明かり', 120, '通りの木に光がともる'], ['lantern', '提灯の通り', 160, '頭の上に提灯が並ぶ'], ['walk', '光る歩道', 220, '歩道に光の線が流れる'],
  ['fountain', '七色の噴水', 260, '記念館の前に噴水ができる'], ['koi', 'ネオンの鯉', 300, '空を鯉が泳ぐ'], ['board', '大きな電光掲示板', 280, '国のニュースが流れる'],
  ['blimp', '星じるしの飛行船', 380, '夜空をゆっくり飛ぶ'], ['moon', '大きな月', 420, '月がぐっと近づく'], ['wheel', '観覧車', 600, '遠くで観覧車が回る'],
  ['works', '毎晩の花火', 700, '夜空に花火が上がる'], ['laser', '光のショー', 850, 'ビルから光の帯がのびる'], ['aurora', 'オーロラ', 1200, '首都の空にオーロラがかかる'],
];
const base = () => ({ v: 1, c: 0, own: {}, on: {}, look: { hair: 'short', top: 'suit', sash: 'red', hat: 'none', pal: 'none' }, ach: {}, pl: {}, earn: 0, walk: 0, talk: 0, coin: 0 });
let M; try { M = Object.assign(base(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { M = base(); }
M.look = Object.assign(base().look, M.look);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) { } };
const has = (cat, id) => { const x = LOOKS[cat].l.find(v => v[0] === id); return !!x && (x[2] === 0 || !!M.own[cat + ':' + id]); };
const G = 'SABCD', ids = () => ZAgencies.filter(a => a.open).map(a => a.id), atLeast = g => ids().filter(i => M.pl[i] && G.indexOf(M.pl[i].g) <= G.indexOf(g)).length;
const decoN = () => DECOS.filter(d => M.own['d:' + d[0]]).length, lookN = () => Object.keys(M.own).filter(k => !k.startsWith('d:')).length;
/* [印, 名前, 説明, ごほうび, 今の数, 目標] */
const NA = ZAgencies.filter(a => a.open).length;
const ACH = [
  ['first', '初仕事', 'ミニゲームを1回遊ぶ', 30, () => Object.values(M.pl).reduce((a, p) => a + p.n, 0), 1],
  ['all', '全機関を視察', '全部の機関で遊ぶ', 150, () => ids().filter(i => M.pl[i]).length, NA],
  ['allB', 'たよれる大統領', '全機関で評価B以上', 200, () => atLeast('B'), NA],
  ['allA', '万能の大統領', '全機関で評価A以上', 400, () => atLeast('A'), NA],
  ['oneS', '最高の評価', 'どこかで評価Sをとる', 120, () => atLeast('S'), 1],
  ['allS', '頂点の星', '全機関で評価S', 1000, () => atLeast('S'), NA],
  ['p30', '常連', 'ミニゲームを30回遊ぶ', 200, () => Object.values(M.pl).reduce((a, p) => a + p.n, 0), 30],
  ['p100', '仕事はどうした', 'ミニゲームを100回遊ぶ', 500, () => Object.values(M.pl).reduce((a, p) => a + p.n, 0), 100],
  ['coin', '落とし物さがし', '街の光るかけらを50個ひろう', 150, () => M.coin, 50],
  ['talk', '街の声', '街の人の声を60回きく', 150, () => M.talk, 60],
  ['deco1', '街に明かりを', '飾りを1つ買う', 50, decoN, 1],
  ['deco6', 'にぎやかな首都', '飾りを6つ買う', 200, decoN, 6],
  ['deco', '眠らない首都', '飾りを全部買う', 800, decoN, DECOS.length],
  ['look', '着道楽', '見た目を10個買う', 250, lookN, 10],
  ['win1', '再選', '選挙に1回勝つ', 100, () => M.win || 0, 1],
  ['win3', '長期政権', '1つの国で選挙に3回勝つ', 400, () => M.win || 0, 3],
  ['rich', '金庫がしまらない', '国庫を400億にする', 200, () => M.rich || 0, 400],
  ['four', '四方よし', '4つのメーターを同時に65以上にする', 300, () => M.four || 0, 65],
];
function check() { const got = []; for (const a of ACH) if (!M.ach[a[0]] && a[4]() >= a[5]) { M.ach[a[0]] = 1; M.c += a[3]; got.push(a); } if (got.length) save(); return got; }
/* 国の状態から、実績に使う最高値を残す */
function watch(s) { const C = ZCore; M.rich = Math.max(M.rich || 0, Math.round(s.money)); M.four = Math.max(M.four || 0, Math.floor(Math.min(s.sup, C.fis(s), s.sec, s.dip))); M.win = Math.max(M.win || 0, s.term - 1); save(); }
function play(id, g, text) { const p = M.pl[id] || (M.pl[id] = { n: 0, g: 'D', t: '' }); p.n++; if (p.n === 1 || G.indexOf(g) < G.indexOf(p.g)) { p.g = g; p.t = text || ''; } M.c += PAY[g]; M.earn += PAY[g]; save(); return PAY[g]; }
window.ZMeta = { get M() { return M; }, save, LOOKS, DECOS, ACH, PAY, has, check, watch, play };
})();
