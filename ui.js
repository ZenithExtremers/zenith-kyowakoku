/* 画面 */
(function () {
'use strict';
const C = ZCore, EV = ZEvents, AG = ZAgencies, Art = ZArt, Mt = ZMeta, VER = '1.7.0';
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const app = $('#app'), sheet = $('#sheet'), mis = $('#mission');
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'zenith-republic', RKEY = 'zenith-republic-rec';
let S = null, busy = false, pendingReload = false, answered = -1, scene = '';
const COIN = '<i class="cn" aria-hidden="true">★</i>';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const recs = () => read(RKEY, { list: [], best: {} });
const putRec = r => { try { localStorage.setItem(RKEY, JSON.stringify(r)); } catch (e) { } };
const yen = v => (v < 0 ? '−' : '') + Math.abs(Math.round(v)).toLocaleString() + '億';
const sgn = v => (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(Math.round(v));
const ev = d => EV.find(e => e.id === d.id), T = t => esc(C.tx(S, t));
const when = m => `${Math.floor(m / 12) % 4 + 1}年目`, mon = m => (m + 3) % 12 + 1;
const span = m => `${Math.floor(m / 12) ? Math.floor(m / 12) + '年' : ''}${m % 12 ? (m % 12) + 'か月' : Math.floor(m / 12) ? '' : '0か月'}`;

/* 変化の表示 */
const FN = { sup: '支持率', sec: '治安', dip: '国際関係', E: '景気', tax: '税率', camp: '選挙の風', pre: '防災力', def: '防衛力', edu: '教育', wel: '福祉', eco: '経済' };
function fxH(fx, none) {
  const o = []; for (const k in fx || {}) { const v = fx[k]; if (!v) continue;
    if (k === 'm') o.push(`<span class="${v > 0 ? 'u' : 'd'}">国庫 ${v > 0 ? '+' : ''}${yen(v)}</span>`);
    else { const n = k === 'tax' ? 1 : Math.abs(v) >= 8 ? 3 : Math.abs(v) >= 4 ? 2 : 1; o.push(`<span class="${k === 'tax' ? 'z' : v > 0 ? 'u' : 'd'}">${FN[k]} ${(v > 0 ? '▲' : '▼').repeat(n)}</span>`); } }
  return o.length ? `<span class="fx">${o.join('')}</span>` : none ? `<span class="fx"><span class="z">${none}</span></span>` : '';
}

/* ================= タイトル ================= */
function title() {
  scene = 'title'; SFX.play('night'); closeSheet(); S = read(KEY, null); if (S && S.docs) S.docs = S.docs.filter(d => ev(d)); /* 消したゲーム（浮島クラフト）の書類が残っていたら捨てる */ const r = recs(), b = r.list[0];
  if (pendingReload) return location.reload();
  app.innerHTML = `<section class="scr night title">${Art.city()}<h1>ゼニス共和国</h1><div class="ld">${b ? `最長記録：${esc(b.n)}大統領 在任${span(b.m)}` : '昼は国を背負い、夜はネオンの街を見る'}</div><button class="tnews" id="tZ"><small>今日の国営ニュース</small>${esc(ZLife.news(S).h)}</button>${Art.president}
  <div class="act">${S ? `<button class="big" id="tC">つづきから（${S.term}期${when(S.m)}${mon(S.m)}月）</button>` : ''}<button class="big ${S ? 'sub' : ''}" id="tN">新しく就任する</button><button class="big sub" id="tW">夜の首都を歩く</button><button class="big sub" id="tG">国営ゲームセンター</button><div class="two"><button class="big sub" id="tK">大統領公邸</button><button class="big sub" id="tP">現実逃避ポータル</button></div><div class="two"><button class="big sub" id="tR">歴代大統領</button><button class="big sub" id="tH">遊び方</button></div></div></section>`;
  $('.city', app).style.height = '62%';
  if ($('#tC')) $('#tC').onclick = () => { SFX.tap(); resume(); };
  $('#tN').onclick = () => { SFX.tap(); if (S) ask('いまの国を終わらせて、新しく始めますか？', '新しく始める', () => choose()); else choose(); };
  $('#tW').onclick = () => { SFX.tap(); city(title); }; $('#tG').onclick = () => { SFX.tap(); arcade(); }; $('#tR').onclick = records; $('#tH').onclick = help; $('#tK').onclick = () => { SFX.tap(); kotei(); }; $('#tP').onclick = () => { SFX.tap(); portal(); }; $('#tZ').onclick = () => { SFX.tap(); shinbun(); };
}
function resume() { if (S && !S.pop) { C.initPop(S); save(); } if (S.phase === 'report') report(); else if (S.phase === 'election') startElection(); else if (S.phase === 'won') { C.nextTerm(S); C.beginMonth(S); save(); office(); } else office(); }

/* ================= 国を選ぶ ================= */
let nameV = '';
function choose() {
  scene = 'new'; closeSheet(); const g = C.newGame(Math.floor(Math.random() * 2e9), 'x'), i = C.info(g), h = C.hard(g);
  app.innerHTML = `<section class="scr ctry"><div class="card"><h2>あなたが治める国</h2><div class="mapbig">${Art.map(g, { names: 1 }).replace('viewBox="0 0 100 100"', 'viewBox="0 8 100 84"')}</div>
  <div class="cond"><b>${i.t.n}</b><span>${i.t.d}</span></div><div class="cond"><b>資源：${i.r.n}</b><span>${i.r.d}</span></div><div class="cond"><b>隣国：${g.c.nn}（${i.n.n}）</b><span>${i.n.d}</span></div><div class="cond"><b>国庫：${i.p.n}</b><span>${i.p.d}</span></div>
  <div class="cond"><b>難しさ ${'★'.repeat(h)}${'☆'.repeat(5 - h)}</b></div>
  <label class="nm">大統領の名前<input id="pn" maxlength="8" placeholder="ゼニス" value="${esc(nameV)}" autocomplete="off"></label></div>
  <div class="act"><button class="big" id="go">この国の大統領になる</button><button class="big sub" id="re">別の国にする</button></div></section>`;
  $('#pn').oninput = e => nameV = e.target.value;
  $('#re').onclick = () => { SFX.paper(); choose(); };
  $('#go').onclick = () => { SFX.stamp(); S = g; S.pres = nameV.trim() || 'ゼニス'; C.beginMonth(S); save(); office(); if (!recs().list.length) help(); };
}

/* ================= 執務室 ================= */
function office() {
  scene = 'office'; SFX.play('day'); busy = false; answered = -1; closeSheet();
  app.innerHTML = `<section class="scr office"><div class="wall"><button class="frame" id="wm" aria-label="国の様子を見る">${Art.map(S)}</button><div class="window">${Art.win(S.m)}</div><div class="cal"><i>${S.term}期 ${when(S.m)}</i><b>${mon(S.m)}月</b><span>選挙まで${C.TERM - S.m % C.TERM}か月</span></div></div>
  <div class="dials">${C.METERS.map(m => `<button class="dial" data-k="${m.k}">${Art.dial(C.meter(S, m.k), m.k)}<span>${m.n}</span></button>`).join('')}</div>
  <div class="desk"><div class="pad"><div class="papers" id="pp"></div></div></div>
  <nav class="bar"><button id="bB">予算</button><button id="bS">国の様子</button><button id="bA">機関</button><button id="bO">設定</button></nav></section>`;
  $('#wm').onclick = $('#bS').onclick = () => { SFX.paper(); status(); }; $('#bB').onclick = () => { SFX.paper(); budget(); }; $('#bA').onclick = () => { SFX.paper(); orgs(); }; $('#bO').onclick = () => { SFX.tap(); option(); };
  $$('.dial').forEach(b => b.onclick = () => { SFX.tap(); meterInfo(b.dataset.k); });
  desk();
}
function dials() { for (const m of C.METERS) { const v = C.meter(S, m.k), n = $('#dn-' + m.k); if (n) { n.style.transform = `rotate(${-120 + v * 2.4}deg)`; $('#dv-' + m.k).textContent = Math.round(v); } } }
function desk() {
  const i = S.docs.findIndex(d => d.done === undefined), p = $('#pp'); if (!p) return; busy = false; dials();
  if (i < 0) return deskDone(p);
  const d = S.docs[i], e = ev(d), rest = S.docs.length - 1 - i;
  if ((e.kind === 'inc' || e.kind === 'cri') && answered !== i && !d.seen) {
    p.innerHTML = `<button class="ring" id="rg">${Art.phone}<b>${T(e.from)}から電話</b><span>タップして出る</span></button>`; SFX.ring(); const tm = setInterval(() => $('#rg') && !document.hidden && sheet.hidden ? SFX.ring() : $('#rg') ? 0 : clearInterval(tm), 2200);
    $('#rg').onclick = () => { answered = i; d.seen = 1; save(); clearInterval(tm); SFX.tap(); desk(); }; return;
  }
  const a = e.agency && AG.find(x => x.id === e.agency);
  p.innerHTML = '<div class="under"></div>'.repeat(Math.min(2, rest)) + `<article class="doc ${e.kind}${e.big ? ' crisis' : ''}"><div class="hd"><span>${T(e.from)}</span><span>${e.big ? '国家危機' : { inc: '緊急', fes: '年中行事', ele: '選挙対策', sub: '続報', pro: '案件' }[e.id === 'cup' ? 'fes' : e.id === 'first' ? 'pro' : e.kind]}${rest ? `・あと${rest}枚` : ''}</span></div><h2>${T(e.title)}</h2><p>${T(e.body)}</p>
  ${d.hit ? `<div class="hit">${e.dmg.by === 'wel' ? '福祉' : e.dmg.by === 'eco' ? '経済' : '防災'}の備えが<b>「${d.lv}」</b>だったため、被害は${d.k > 1.05 ? '<b>大きい</b>' : d.k > .65 ? 'ふつう' : '小さい'}。${fxH(d.hit)}</div>` : ''}
  <div class="chs">${e.ch.map((c, j) => { const ok = C.can(S, e, j), f = C.cost(S, c.fx); return `<button class="ch" data-j="${j}" ${ok ? '' : 'disabled'}><span class="bx">${c.st === 'no' ? '却下' : '承認'}</span><span><span class="tt">${T(c.t === '承認' ? '認める' : c.t === '却下' ? '認めない' : c.t)}</span>${!ok ? '<span class="fx"><span class="d">国庫が足りない</span></span>' : c.play ? `${fxH(f)}<span class="fx"><span class="z">「${a.game}」${a.time}。うまくいくほど大きな成果</span></span>` : c.auto ? `${fxH(f)}<span class="fx"><span class="z">結果は${{ def: '防衛', edu: '教育', wel: '福祉', eco: '経済' }[e.by || 'def']}の力しだい。大成功はない</span></span>` : fxH(f, 'すぐには何も変わらない')}</span></button>`; }).join('')}</div></article>`;
  SFX.paper();
  $$('.ch', p).forEach(b => b.onclick = () => press(i, +b.dataset.j, b));
}
function press(i, j, b) {
  if (busy) return; busy = true; const e = ev(S.docs[i]), c = e.ch[j];
  $('.bx', b).insertAdjacentHTML('beforeend', `<span class="seal ${c.st === 'no' ? 'no' : ''}">${c.st === 'no' ? '却下' : '承認'}</span>`);
  SFX.stamp(); if (navigator.vibrate) try { navigator.vibrate(25); } catch (x) { } $('.desk').classList.add('thud'); setTimeout(() => $('.desk') && $('.desk').classList.remove('thud'), 200);
  if (c.play) { const a = AG.find(x => x.id === e.agency); setTimeout(() => mission(a, (g, text, self) => finish(i, j, g || C.autoGrade(S, e.by), text, self)), 520); return; }
  if (c.auto) { const g = C.autoGrade(S, e.by); setTimeout(() => finish(i, j, g, '', false), 520); return; }
  C.decide(S, i, j); save(); dials(); slide();
}
function slide() { setTimeout(() => { const d = $('.doc'); if (d) { d.classList.add('out'); SFX.paper(); } setTimeout(desk, 340); }, 620); }
function finish(i, j, g, text, self) {
  const e = ev(S.docs[i]), a = AG.find(x => x.id === e.agency), o = e.out[g]; C.decide(S, i, j, g);
  const pay = self ? Mt.play(a.id, g, text) : 0;
  save(); dials(); 'SAB'.includes(g) ? SFX.good() : SFX.bad();
  open(`<h2>${a.org}からの報告</h2><div class="stampbig" style="color:${'SAB'.includes(g) ? 'var(--ok)' : 'var(--no)'}">評価 ${g}</div>${text ? `<p style="text-align:center">${esc(text)}</p>` : self ? '' : '<p class="note" style="text-align:center">機関に任せた結果</p>'}<p style="font:500 16px/1.7 var(--min);margin:10px 0">${T(o.news)}</p>${fxH(o.fx)}${pay ? `<p class="pay">${COIN}${pay}ネオンをもらった</p>` : ''}<div style="height:14px"></div><button class="big" data-x>机に戻る</button>`, () => { slide(); achv(); });
}
const ADV = [
  s => C.fis(s) < 15 && '国庫がもう限界です。支出を収入より小さくしないと、予算が強制的に削られます。',
  s => s.sup < 22 && '支持率が危険です。12を下回ったまま3か月たつと、任期の途中で選挙になります。',
  s => s.bud.pre < 10 && '防災にほとんどお金が回っていません。次の災害が来たときに、必ず返ってきます。',
  s => C.TERM - s.m % C.TERM <= 8 && `世論調査では、いま選挙をすると得票は${Math.round(C.poll(s))}%ほどです。相手は${s.rival.n}、${s.rival.d}。`,
  s => s.pop && s.tfr < 1.25 && `出生率が${s.tfr.toFixed(2)}まで下がっています。子どもが減ると、15年後に働く人が足りなくなります。`,
  s => s.pop && s.pop.o / C.popT(s) > .3 && `高齢者が国民の${Math.round(s.pop.o / C.popT(s) * 100)}%になりました。年金と医療の費用が毎月${Math.round(C.social(s))}億かかっています。`,
  s => s.mig < -3 && `去年は${Math.abs(s.mig).toFixed(1)}万人が国を出ていきました。暮らしやすさが下がっています。`,
  s => s.st.def > 70 && '防衛に力を入れすぎて、外国が身がまえています。',
  s => s.E < 85 && '景気が悪く、治安にも響きはじめています。経済の予算を増やす手があります。',
  s => s.bud.edu < 10 && '教育をけずっています。いまは平気でも、2年後の景気が落ちます。',
  s => s.money > 250 && '国庫に余裕があります。ためておくだけでは支持されません。',
  s => s.sec < 38 && '治安が下がっています。防衛と福祉の予算が効きます。',
  s => s.later.length > 6 && `まだ結果の出ていない決裁が${s.later.length}件あります。忘れたころに返ってきます。`,
  () => '今月は落ち着いています。コーヒーをどうぞ。', () => '窓の外は平和です。平和なうちに、予算を見直しておきましょう。', () => '引き出しにせんべいを入れておきました。'];
function deskDone(p) {
  const inc = C.income(S), sp = Math.min(C.spend(S), C.budCap(S)), net = inc - sp - C.interest(S) - C.social(S); const pr = ADV.slice(0, -3).map(f => f(S)).find(Boolean) || ADV[ADV.length - 3 + S.m % 3]();
  p.innerHTML = `<div class="done"><h2>今月の決裁は終わり</h2><div class="said">${esc(pr)}<br><small>― 官房長官</small></div><div><div class="sum"><span>国庫</span><b>${yen(S.money)}ゼニ</b></div><div class="sum"><span>今月の収支（予算${sp}億）</span><b>${net >= 0 ? '+' : ''}${yen(net)}</b></div></div><button class="big" id="en">今月を終える</button><button class="big sub" id="bb">予算を見直す</button></div>`;
  $('#en').onclick = () => { if (busy) return; busy = true; SFX.tap(); C.endMonth(S); ZLife.month(S); Mt.watch(S); save(); report(); };
  $('#bb').onclick = () => { SFX.paper(); budget(); };
}

/* ================= 夜：新聞 ================= */
const FILL = ['首都の夜は今日も明るい。屋台の焼きそばが売り切れた。', '国立天文台「頂点の星がよく見える季節」。', '街角の声「とくに不満はないが、なんとなく腹がへった」。', '首都のネオン、一部が切れて「ネオ・ゼニ」に。', '天気予報、3日連続で当たる。予報士が泣いた。', '官邸の時計が5分進んでいたことが判明。', '将棋大会で8歳が優勝。準優勝は81歳。'];
function report() {
  scene = 'report'; SFX.play('night'); busy = false; closeSheet(); const r = S.rep, m = S.m - 1;
  const ord = { bad: 0, late: 1, now: 2 }, n = r.news.slice().sort((a, b) => ord[a.k] - ord[b.k]); if (n.length < 2) { const w = ZLife.L.words.length && m % 2 ? ZLife.L.words[m % ZLife.L.words.length] : null; n.push({ t: w ? `国立国語研究所の調べで、「${w.w}」と言う国民が増えていることがわかった。` : FILL[m % FILL.length], k: 'fill' }); }
  const eco = r.wave > .25 && r.g > .2 ? '景気は上向き。' : r.g < -.5 ? '景気は下り坂。' : '景気は横ばい。';
  app.innerHTML = `<section class="scr night">${Art.city()}<div class="np"><div class="mast"><b>ゼニス日報</b><span>${S.term}期${when(m)} ${mon(m)}月号</span></div>${n.map(x => `<div class="art ${x.k}">${x.k === 'late' ? `<em>${x.ago}か月前の決裁「${T(x.src)}」</em>` : ''}${esc(x.t)}${x.k === 'late' ? fxH(x.fx) : ''}</div>`).join('')}
  <table>${C.METERS.map(k => { const a = Math.round(r.before[k.k]), b = Math.round(r.after[k.k]), d = b - a; return `<tr><td>${k.n}</td><td>${b}</td><td class="${d > 0 ? 'u' : d < 0 ? 'd' : ''}">${sgn(d)}</td></tr>`; }).join('')}<tr><td>人口</td><td>${man(C.popT(S))}</td><td class="${C.popT(S) - r.popB >= 0 ? 'u' : 'd'}">${C.popT(S) - r.popB >= 0 ? '+' : '−'}${Math.abs(C.popT(S) - r.popB).toFixed(1)}万</td></tr><tr><td>国庫</td><td>${yen(S.money)}</td><td class="${r.net >= 0 ? 'u' : 'd'}">${r.net >= 0 ? '+' : ''}${yen(r.net)}</td></tr></table><div class="note">${eco}${S.low && S.next === 'month' ? '<br><b class="d">支持率が低すぎる。このままだと任期の途中で選挙になる。</b>' : ''}</div></div>
  <div class="act"><button class="big neon" id="ct">夜の街へ出る</button><button class="big" id="nx">${S.next === 'month' ? '翌月へ' : S.next === 'recall' ? '不信任！ 急な選挙へ' : '大統領選挙へ'}</button></div></section>`;
  $('.city').style.height = '46%'; SFX.paper(); achv(); $('#ct').onclick = () => { SFX.tap(); city(report); };
  $('#nx').onclick = () => { if (busy) return; busy = true; SFX.tap(); if (S.next !== 'month') { S.phase = 'election'; save(); return startElection(); } C.beginMonth(S); save(); if (pendingReload) return location.reload(); office(); };
}

/* ================= 選挙 ================= */
function startElection() {
  scene = 'election'; SFX.play('night'); closeSheet(); if (!S.el || S.elm !== S.m) { C.election(S); S.elm = S.m; save(); }
  const E = S.el, order = E.res.map((r, i) => i).sort((a, b) => Math.abs(E.res[b].v - 50) - Math.abs(E.res[a].v - 50));
  // 差の大きい地方から開く。勝負のつく票がなるべく後に残る
  app.innerHTML = `<section class="scr night elec"><h2>第${S.term}回 大統領選挙</h2><div class="vs"><div class="me"><span>${esc(S.pres)}</span><b id="vm">0</b></div><span>100議席のうち<br>51取れば勝ち</span><div class="rv"><span>${esc(S.rival.n)}</span><b id="vr">0</b></div></div><div class="map">${Art.map(S, { bare: 1, names: 1, fill: () => '#2c2360', line: '#b58cff', ink: '#fff', halo: '#120d33' })}</div><div class="ln" id="ln">まもなく開票</div><div class="act" id="ac"><button class="big" id="st">開票を始める</button></div></section>`;
  $('#st').onclick = () => { $('#ac').innerHTML = '<button class="big sub" id="sk">早送り</button>'; let fast = false, k = 0, a = 0, b = 0; $('#sk').onclick = () => fast = true;
    const next = () => { if (scene !== 'election') return; if (k >= 9) return setTimeout(() => result(E.win), fast ? 300 : 1100);
      const i = order[k++], r = E.res[i], w = r.v >= 50, pt = $(`.map path[data-r="${i}"]`); pt.setAttribute('fill', '#6a55b8'); $('#ln').textContent = `${r.n}（${r.s}議席）……`; if (!fast) SFX.roll();
      setTimeout(() => { if (scene !== 'election') return; w ? a += r.s : b += r.s; pt.setAttribute('fill', w ? '#b98a12' : '#2f4f9e'); $('#vm').textContent = a; $('#vr').textContent = b; $('#ln').innerHTML = `<b>${r.n}</b>の${r.s}議席：${w ? esc(S.pres) : esc(S.rival.n)}が取った（${(w ? r.v : 100 - r.v).toFixed(1)}%）`; w ? SFX.mine() : SFX.their(); setTimeout(next, fast ? 140 : 820); }, fast ? 120 : k > 6 ? 1500 : 850); };
    next(); };
}
const RANK = [[1, '短かった大統領'], [48, '一期の大統領'], [96, '再選の大統領'], [144, '国を育てた大統領'], [192, '教科書に載る大統領'], [288, '生ける伝説'], [384, '頂点の星']];
function result(win) {
  if (win) { S.phase = 'won'; save(); SFX.win(); Mt.M.win = Math.max(Mt.M.win || 0, S.term); Mt.save(); setTimeout(achv, 900); $('#ln').innerHTML = '<div class="stampbig me">当選</div>'; $('#ac').innerHTML = `<button class="big" id="gn">${S.term + 1}期目へ</button>`; $('#ln').insertAdjacentHTML('beforeend', '国民の目は、少しきびしくなる。'); $('#gn').onclick = () => { SFX.stamp(); C.nextTerm(S); C.beginMonth(S); save(); if (pendingReload) return location.reload(); office(); }; return; }
  SFX.lose(); const rk = RANK.filter(r => S.m >= r[0]).pop()[1], i = C.info(S), r = recs();
  r.list.push({ n: S.pres, m: S.m, t: S.term - 1, k: rk, d: new Date().toLocaleDateString('ja-JP'), c: `${i.t.n}／${i.r.n}／隣国${i.n.n}` }); r.list.sort((a, b) => b.m - a.m); r.list = r.list.slice(0, 30); putRec(r);
  try { localStorage.removeItem(KEY); } catch (e) { } const end = S;
  $('#ln').innerHTML = `<div class="stampbig rv">落選</div>`;
  $('#ac').innerHTML = `<button class="big" id="go">官邸を去る</button>`;
  $('#go').onclick = () => { scene = 'over'; const g = {}; end.mis.forEach(x => { if (x.self) g[x.g] = (g[x.g] || 0) + 1; });
    app.innerHTML = `<section class="scr night">${Art.city()}<div class="np"><div class="mast"><b>ゼニス日報</b><span>号外</span></div><div class="art">${esc(end.pres)}大統領、官邸を去る。人は「${rk}」と呼ぶ。</div><div class="art">新しい大統領は${esc(end.rival.n)}。引き出しのせんべいも引きつがれた。</div><div style="margin-top:10px"><div class="kv"><span>在任</span><b>${span(end.m)}</b></div><div class="kv"><span>選挙に勝った回数</span><b>${end.term - 1}回</b></div><div class="kv"><span>押したハンコ</span><b>${end.dec}個</b></div><div class="kv"><span>自分で指揮した任務</span><b>${Object.keys(g).length ? 'SABCD'.split('').filter(k => g[k]).map(k => `${k}×${g[k]}`).join(' ') : 'なし'}</b></div><div class="kv"><span>国の条件</span><b>${i.t.n}・${i.r.n}</b></div></div><h3 style="font:800 15px var(--min);margin:12px 0 6px">在任中のあゆみ</h3>${chart(end)}</div><div class="act"><button class="big" id="ag">もう一度、国を治める</button><button class="big sub" id="tt">タイトルへ</button></div></section>`;
    $('.city').style.height = '40%'; $('#ag').onclick = () => { S = null; choose(); }; $('#tt').onclick = title; };
}

/* ================= 引き出し ================= */
let onClose = null;
function open(html, cb) { sheet.innerHTML = `<div class="sh" role="dialog" aria-modal="true">${html}</div>`; sheet.hidden = false; onClose = cb || null; $$('[data-x]', sheet).forEach(b => b.onclick = () => { SFX.tap(); closeSheet(); }); }
function closeSheet() { if (sheet.hidden) return; sheet.hidden = true; sheet.innerHTML = ''; const f = onClose; onClose = null; if (f) f(); }
sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
const head = t => `<h2>${t}<button class="x" data-x aria-label="閉じる">×</button></h2>`;
function ask(q, y, f) { open(`<h2>確認</h2><p>${q}</p><div style="height:14px"></div><div style="display:grid;gap:10px"><button class="big" id="yy">${y}</button><button class="big sub" data-x>やめる</button></div>`); $('#yy').onclick = () => { onClose = null; closeSheet(); f(); }; }
function budget() {
  open(head('予算帳') + `` + C.DEPTS.map(d => `<div class="bd"><div class="l"><b>${d.n}</b><span>いまの力：${C.level(S.st[d.k])}</span><em id="v-${d.k}"></em></div><div class="r"><button data-k="${d.k}" data-d="-1" aria-label="${d.n}を減らす">−</button><input type="range" min="0" max="60" id="r-${d.k}" aria-label="${d.n}の予算"><button data-k="${d.k}" data-d="1" aria-label="${d.n}を増やす">＋</button></div><small>${d.d}</small></div>`).join('') + `<div class="tot" id="tot"></div>`, () => { save(); if (scene === 'office' && S.docs.every(d => d.done !== undefined)) desk(); });
  const up = () => { for (const d of C.DEPTS) { $('#v-' + d.k).textContent = S.bud[d.k] + '億'; $('#r-' + d.k).value = S.bud[d.k]; }
    const i = C.income(S), it = C.interest(S), so = C.social(S), sp = C.spend(S), cap = C.budCap(S), n = i - Math.min(sp, cap) - it - so;
    $('#tot').innerHTML = `<div class="eq"><span>税収 ${yen(i)}</span><span>予算 ${yen(-sp)}</span>${it >= .5 ? `<span>利子 ${yen(-it)}</span>` : ''}${so >= .5 ? `<span>社会保障 ${yen(-so)}</span>` : ''}</div>${sp > cap ? `<div class="d"><span>国際銀行の監視中。使えるのは${cap}億まで</span></div>` : ''}<div class="net"><span>毎月の収支（国庫 ${yen(S.money)}）</span><span class="${n >= 0 ? 'u' : 'd'}">${n >= 0 ? '+' : ''}${yen(n)}</span></div><button class="big" data-x>これで決める</button>`; $('#tot [data-x]').onclick = () => { SFX.stamp(); closeSheet(); }; };
  const set = (k, v) => { S.bud[k] = C.clamp(Math.round(v), 0, 60); up(); };
  C.DEPTS.forEach(d => $('#r-' + d.k).oninput = e => set(d.k, +e.target.value));
  $$('.bd button', sheet).forEach(b => b.onclick = () => { SFX.tap(); set(b.dataset.k, S.bud[b.dataset.k] + +b.dataset.d); }); up();
}
const LC = ['#c9302c', '#a8791a', '#25407a', '#1d7d4c'];
function chart(s) {
  const h = s.hist; if (h.length < 2) return '<p class="note">2か月たつと、グラフが出ます。</p>'; const W = 340, H = 130, x = i => 4 + i / (h.length - 1) * (W - 8), y = v => H - 6 - v / 100 * (H - 12);
  let g = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="4つのメーターの移り変わり"><path d="M0 ${y(50)}H${W}" stroke="#d9cfb8"/>`; for (let m = C.TERM; m < h.length; m += C.TERM) g += `<path d="M${x(m)} 0V${H}" stroke="#b9ad92" stroke-dasharray="3 3"/>`;
  for (let k = 0; k < 4; k++) g += `<path d="M${h.map((p, i) => x(i).toFixed(1) + ' ' + y(p[k]).toFixed(1)).join('L')}" fill="none" stroke="${LC[k]}" stroke-width="2"/>`;
  return g + `</svg><div class="lg">${C.METERS.map((m, k) => `<span><i style="background:${LC[k]}"></i>${m.n}</span>`).join('')}</div>`;
}
const man = v => v >= 1e4 ? (v / 1e4).toFixed(2) + '億' : Math.round(v).toLocaleString() + '万';
function popHTML() {
  const P = S.pop, T = C.popT(S), h = S.hist.filter(x => x[5]), W = 340, H = 110;
  const pc = v => (v / T * 100).toFixed(1) + '%', bar = (n, v, c) => `<div class="pyr"><span>${n}</span><i style="width:${v / T * 100 * 1.6}%;background:${c}"></i><b>${man(v)}人（${pc(v)}）</b></div>`;
  let g = ''; if (h.length > 1) { const lo = Math.min(...h.map(x => x[5])) * .98, hi = Math.max(...h.map(x => x[5])) * 1.02, x = i => 4 + i / (h.length - 1) * (W - 8), y = v => H - 8 - (v - lo) / (hi - lo || 1) * (H - 16);
    g = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="人口の移り変わり"><path d="M${h.map((p, i) => x(i).toFixed(1) + ' ' + y(p[5]).toFixed(1)).join('L')}" fill="none" stroke="#25407a" stroke-width="2"/><text x="6" y="14" font-size="11" fill="#7a7163">${man(hi)}</text><text x="6" y="${H - 4}" font-size="11" fill="#7a7163">${man(lo)}</text></svg>`; }
  const d = T - S.pop0.t;
  return `<h3>人口　${man(T)}人</h3><p class="note">始めたときより ${d >= 0 ? '+' : '−'}${man(Math.abs(d))}人。働く世代が多いほど税収が増え、高齢者が増えるほど年金と医療がかさみます。</p>${g}
  ${bar('子ども', P.k, '#e2a52e')}${bar('働く世代', P.w, '#1d7d4c')}${bar('高齢者', P.o, '#a8791a')}
  <div class="kv"><span>合計特殊出生率（2.1で人口が保てる）</span><b class="${S.tfr >= 2.05 ? 'u' : S.tfr < 1.4 ? 'd' : ''}">${S.tfr.toFixed(2)}</b></div>
  <div class="kv"><span>平均寿命</span><b>${S.life}歳</b></div><div class="kv"><span>生まれる子ども（1年）</span><b>${(S.birth || 0).toFixed(1)}万人</b></div>
  <div class="kv"><span>外国との出入り（1年）</span><b class="${S.mig > 0 ? 'u' : S.mig < 0 ? 'd' : ''}">${S.mig >= 0 ? '+' : '−'}${Math.abs(S.mig || 0).toFixed(1)}万人</b></div>
  <div class="kv"><span>社会保障の費用（毎月）</span><b>${yen(C.social(S))}</b></div>
  <p class="note">出生率は福祉・景気・治安で上がり、税が重いと下がります。平均寿命は福祉と防災で延びます。暮らしやすいと外国から人が来て、悪いと出ていきます。</p>`;
}
const CARE = { dip: '国際関係', wel: '福祉', E: '景気', sup: '大統領の人気', sec: '治安', edu: '教育', fis: '財政' };
function status() {
  const i = C.info(S), w = S.later.length;
  open(head('国の様子') + `<div class="mapbig">${Art.map(S, { names: 1 })}</div><h3>国のあゆみ</h3>${chart(S)}${popHTML()}<h3>いまの力</h3>${C.DEPTS.map(d => `<div class="kv"><span>${d.n}</span><b>${C.level(S.st[d.k])}</b></div>`).join('')}<div class="kv"><span>景気（ふつうが100）</span><b>${Math.round(S.E)}</b></div><div class="kv"><span>税率（ふつうが100）</span><b>${Math.round(S.tax * 100)}</b></div><div class="kv"><span>結果を待っている決裁</span><b>${w}件</b></div>
  <h3>国の条件</h3><div class="kv"><span>地形</span><b>${i.t.n}</b></div><div class="kv"><span>資源</span><b>${i.r.n}</b></div><div class="kv"><span>隣国</span><b>${S.c.nn}（${i.n.n}）</b></div><div class="kv"><span>次の選挙の相手</span><b>${S.rival.n}</b></div><h3>地方</h3><p class="note">議席は人口で決まります。地方は、気にしている分野がよいほど票が増えます。都会には人が集まり、田舎は減っていきます。</p>${(() => { const st = C.seats(S), T = C.popT(S); return C.REGIONS.map((r, k) => `<div class="kv"><span>${r[0]}<small class="note">（${CARE[r[1]]}）</small></span><b>${Math.round(T * S.rp[k])}万人・${st[k]}議席</b></div>`).join(''); })()}`);
}
const MI = { sup: ['国民がどれだけ味方か。選挙でいちばん効きます。', '福祉・景気・治安がよいと上がっていきます。12を下回ったまま3か月たつと、急な選挙になります。'], fis: ['国庫の残りを表します。50で借金なし。', '0になると予算が強制的に削られ、支持率も毎月下がります。借金には毎月1.2%の利子がつきます。'], sec: ['町の安全。', '防衛と福祉で上がり、不景気で下がります。10以下になると支持率が毎月下がります。'], dip: ['外国との仲。', '高いほど税収が増えます。防衛に偏ると下がります。10以下になると貿易が止まり、税収が15%減ります。'] };
function meterInfo(k) { const m = C.METERS.find(x => x.k === k); open(head(`${m.n}　${Math.round(C.meter(S, k))}`) + MI[k].map(t => `<p style="margin-bottom:8px">${t}</p>`).join('')); }
function orgs() {
  const b = Mt.M.pl; open(head('国の機関') + `<p class="note">事件が起きると、担当の機関から呼び出しが来ます。</p>` + AG.map(a => `<div class="org ${a.open ? '' : 'off'}"><i>${Art.tower(a.color, a.open)}</i><div><b>${a.org}</b><span>${a.open ? `「${a.game}」${a.how}` : `「${a.game}」建設予定地`}</span>${a.open ? `<span>最高評価：${b[a.id] ? b[a.id].g : 'まだなし'}</span>` : ''}</div></div>`).join(''));
}
function option() {
  open(head('設定') + `<div style="display:grid;gap:10px"><button class="big sub" id="o1"></button><button class="big sub" id="o2"></button><button class="big sub" id="o3">遊び方</button><button class="big sub" id="o4">保存してタイトルへ</button><p class="note">自動で保存しています。版 ${VER}</p></div>`);
  const u = () => { $('#o1').textContent = '効果音：' + (SFX.on ? 'オン' : 'オフ'); $('#o2').textContent = '音楽：' + (SFX.bgm ? 'オン' : 'オフ'); }; u();
  $('#o1').onclick = () => { SFX.setOn(!SFX.on); SFX.tap(); u(); }; $('#o2').onclick = () => { SFX.setBgm(!SFX.bgm); SFX.tap(); u(); }; $('#o3').onclick = help; $('#o4').onclick = () => { save(); title(); };
}
function help() {
  open(head('遊び方') + `<h3>1か月の流れ</h3><p>机に届く書類を読み、選んだ行をタップしてハンコを押します。全部終わったら「今月を終える」。夜に新聞が届きます。</p><h3>結果は遅れて返ってくる</h3><p>書類に出ている変化は、すぐ起きる分だけです。何か月もたってから、新聞に「あのときの決裁」の結果が載ります。</p><h3>予算</h3><p>下の「予算」で5つの分野に配ります。防災は災害が来るまで、教育は2年たつまで、効き目が見えません。</p><h3>選挙</h3><p>4年ごとに選挙があります。9つの地方のうち5つを取れば続投、負けたら終わりです。何期続けられるかを競います。</p><h3>機関の呼び出し</h3><p>スパイや怪盗が来ると、ミニゲームで自分が指揮をとれます。機関に任せることもできます。</p><h3>夜の街</h3><p>新聞のあとに街へ出られます。建物に入るとミニゲームに挑戦でき、通貨「ネオン」がたまります。ネオンで街を飾ったり、大統領の見た目を変えたりできます。落選しても全部残ります。</p><div style="height:14px"></div><button class="big" data-x>わかった</button>`);
}
const recHTML = l => (l.length ? l.map((r, i) => `<div class="org"><b style="flex:none;width:30px;font:800 20px var(--min)">${i + 1}</b><div><b>${esc(r.n)}　在任${span(r.m)}</b><span>${r.k}・当選${r.t}回・${esc(r.d)}</span><span>${esc(r.c)}</span></div></div>`).join('') : '<p>まだ記録がありません。任期を終えると、ここに名前が残ります。</p>');
function records() { open(head('歴代大統領') + recHTML(recs().list)); }

/* ================= ミニゲームを開いて結果を受けとる ================= */
function grade(a, sc) { const i = a.grades.findIndex(g => sc >= g); return i < 0 ? 'D' : 'SABC'[i]; }
function mission(a, cb, free) {
  let got = null, over = false; SFX.hold(true);
  mis.innerHTML = `<div class="top"><b>${a.org}：${free ? '挑戦中' : '任務中'}</b><button id="mq">${free ? 'やめる' : '機関に任せる'}</button></div><div class="wait" id="mw">「${a.game}」を呼び出しています</div><iframe title="${a.game}" allow="autoplay; fullscreen; microphone"></iframe>`; mis.hidden = false;
  const f = $('iframe', mis), src = a.url + '#d=' + (S ? Math.min(10, 3 + S.term * 2) : 5) + '&n=' + encodeURIComponent(S ? S.c.nn : 'ナディール帝国') + (Mt.M.cfg && Mt.M.cfg[a.id] ? '&c=' + encodeURIComponent(Mt.M.cfg[a.id]) : ''); f.style.opacity = 0;
  const slow = setTimeout(() => { const w = $('#mw'); if (w && !over) w.innerHTML = `つながらないようです。<br>右上の「${free ? 'やめる' : '機関に任せる'}」で${free ? '街に戻れます' : '先へ進めます'}。`; }, 12000);
  const onMsg = e => { if (e.source !== f.contentWindow || !e.data || typeof e.data !== 'object') return; const d = e.data;
    if (d.type === 'zenith-ready') { clearTimeout(slow); f.style.opacity = 1; $('#mw').hidden = true; }
    if (d.type === 'zenith-result' && d.game === a.id && !got && isFinite(d.score)) { got = { g: grade(a, +d.score), t: String(d.text || '').slice(0, 60) }; $('#mq').textContent = free ? '街に戻る' : '国へ報告する'; }
    if (d.type === 'zenith-config' && d.game === a.id && typeof d.config === 'string' && d.config.length < 600) { Mt.M.cfg = Object.assign({}, Mt.M.cfg, { [a.id]: d.config }); Mt.save(); }
    if (d.type === 'zenith-close') end(); };
  const end = () => { if (over) return; over = true; clearTimeout(slow); removeEventListener('message', onMsg); mis.hidden = true; mis.innerHTML = ''; SFX.hold(false); got ? cb(got.g, got.t, true) : cb(null, '', false); };
  addEventListener('message', onMsg); $('#mq').onclick = end; f.src = src;
}

/* ================= 本編をゼニス共和国の中で開く ================= */
function honpen(a, back) {
  // 別のサイト（ちんちん侍＝Cloudflare）の本編は、中に開くと保存が別あつかいになって記録が見えない。新しいタブで開く
  if (/^https?:/.test(a.full) && new URL(a.full).origin !== location.origin) { window.open(a.full, '_blank', 'noopener'); if (back) back(); return; }
  SFX.hold(true);
  mis.innerHTML = `<div class="top"><b>「${a.game}」本編</b><button id="mq">ゼニス共和国に戻る</button></div><iframe title="${a.game}" allow="autoplay; fullscreen; microphone"></iframe>`; mis.hidden = false;
  const f = $('iframe', mis); f.src = a.full;
  $('#mq').onclick = () => { SFX.tap(); mis.hidden = true; mis.innerHTML = ''; SFX.hold(false); if (back) back(); };
}
function arcade() {
  const b = Mt.M.pl;
  open(head('国営ゲームセンター') + `<p class="note">国の機関になっているゲームを、ここから全部遊べます。「本編」はふだんのゲーム、「任務」は国から呼ばれるときの短い挑戦です（ネオンがもらえます）。</p>` + AG.filter(a => a.open).map(a => `<div class="org"><i>${Art.tower(a.color, true)}</i><div style="flex:1"><b>${a.game}</b><span>${a.org}・最高評価 ${b[a.id] ? b[a.id].g : 'なし'}</span><div class="two" style="margin-top:6px"><button class="big sub gc" data-hp="${a.id}">本編</button><button class="big sub gc" data-ms="${a.id}">任務</button></div></div></div>`).join(''));
  const find = id => AG.find(x => x.id === id);
  $$('[data-hp]', sheet).forEach(e => e.onclick = () => { SFX.tap(); onClose = null; closeSheet(); honpen(find(e.dataset.hp), arcade); });
  $$('[data-ms]', sheet).forEach(e => e.onclick = () => { SFX.tap(); onClose = null; closeSheet(); const a = find(e.dataset.ms); mission(a, (g, text) => { if (!g) return arcade(); const v = Mt.play(a.id, g, text); 'SAB'.includes(g) ? SFX.good() : SFX.bad(); open(`<h2>${a.org}</h2><div class="stampbig" style="color:${'SAB'.includes(g) ? 'var(--ok)' : 'var(--no)'}">評価 ${g}</div><p style="text-align:center">${esc(text)}</p><p class="pay">${COIN}${v}ネオンをもらった</p><div style="margin-top:12px"><button class="big" data-x>一覧に戻る</button></div>`, () => { achv(); arcade(); }); }, true); });
}

/* ================= 夜の首都 ================= */
let achT = 0;
function achv() { const g = Mt.check(); g.forEach(a => { const n = Date.now(), w = Math.max(0, achT - n); achT = n + w + 2700; setTimeout(() => { const d = document.createElement('div'); d.className = 'ach'; d.innerHTML = `<b>実績「${a[1]}」</b><span>${COIN}${a[3]}ネオン</span>`; document.body.appendChild(d); SFX.good(); setTimeout(() => d.remove(), 2600); coinUp(); }, w); }); }
const coinUp = () => { const e = $('#cc'); if (e) e.innerHTML = COIN + Mt.M.c.toLocaleString(); };
function city(back, at) {
  scene = 'city'; SFX.play('night'); closeSheet(); const last = S && S.rep && S.rep.news && S.rep.news.length ? S.rep.news.map(n => n.t).join('　★　') : '';
  app.innerHTML = `<section class="scr town"><canvas id="tw" aria-label="夜の首都ネオ・ゼニス"></canvas><div class="thud2"><b id="cc"></b><button id="tm">地図</button><button id="tb">${back === title ? 'タイトルへ' : '官邸へ戻る'}</button></div><div class="tc"><button class="ar" id="al" aria-label="左へ歩く">◀</button><button class="big" id="ta" hidden></button><button class="ar" id="ar" aria-label="右へ歩く">▶</button></div></section>`;
  coinUp(); const leave = () => { SFX.tap(); ZCity.close(); Mt.save(); back(); };
  const enter = p => { if (!p) return; SFX.tap(); if (p.id === 'home') return leave(); const f = { tailor, works, hall: memorial, kotei, sento: () => bathCmd(), tobira: () => { closeSheet(); portal(); }, kokugo, shinbun }[p.id]; f ? f() : agency(p.ag, back); };
  let now = null; ZCity.open($('#tw'), S, { at, news: last, near: p => { now = p; const b = $('#ta'); if (!b) return; b.hidden = !p; if (p) { b.innerHTML = `<small>${p.n}</small>${p.id === 'home' && back === title ? 'タイトルに戻る' : p.act}`; b.style.background = p.c; } }, coin: i => { const v = 5; S.cg = S.cg && S.cg.m === S.m ? S.cg : { m: S.m, g: [] }; S.cg.g.push(i); save(); Mt.M.c += v; Mt.M.coin++; Mt.save(); SFX.mine(); coinUp(); achv(); } });
  $('#ta').onclick = () => enter(now); $('#tb').onclick = leave;
  $('#tm').onclick = () => { SFX.paper(); town(head('首都の地図') + '<p class="note">行き先をタップすると、すぐ前まで行けます。</p>' + ZCity.PLACES.map(p => `<button class="org go" data-go="${p.id}"><i>${Art.tower(p.c, true)}</i><div><b>${p.n}</b><span>${p.ag ? `「${p.ag.game}」最高評価 ${Mt.M.pl[p.id] ? Mt.M.pl[p.id].g : 'なし'}` : { home: '大統領の家と執務室', tailor: '大統領の見た目を変える', hall: '実績と歴代大統領', works: '街の飾りを買う', kotei: '習慣・就寝・作業・今日のニュース', sento: '風呂に入れ司令部', tobira: '3分だけ別の世界へ', kokugo: '言い間違いを国語にする', shinbun: '今日の国営ニュース' }[p.id]}</span></div></button>`).join('')); $$('[data-go]').forEach(b => b.onclick = () => { SFX.tap(); ZCity.go(b.dataset.go); closeSheet(); }); };
  for (const [id, v] of [['al', -1], ['ar', 1]]) { const b = $('#' + id); b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } b.classList.add('on'); ZCity.move(v); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { b.classList.remove('on'); ZCity.move(0); }; b.oncontextmenu = e => e.preventDefault(); }
}
function town(html, cb) { ZCity.pause(true); open(html, () => { if (scene === 'city') ZCity.pause(false); Mt.save(); if (cb) cb(); }); }
addEventListener('keydown', e => { if (scene !== 'city' || !sheet.hidden || !mis.hidden) return; if (e.key === 'ArrowLeft') ZCity.move(-1); if (e.key === 'ArrowRight') ZCity.move(1); if (e.key === 'Enter' && e.target === document.body && $('#ta') && !$('#ta').hidden) $('#ta').click(); });
addEventListener('keyup', e => { if (scene === 'city' && /^Arrow/.test(e.key)) ZCity.move(0); });
function agency(a) {
  const p = Mt.M.pl[a.id];
  town(head(a.org) + `<p><b>「${a.game}」</b>${a.how}。${a.time}。</p><div class="kv"><span>最高評価</span><b>${p ? `${p.g}${p.t ? `（${esc(p.t)}）` : ''}` : 'まだなし'}</b></div><div class="kv"><span>遊んだ回数</span><b>${p ? p.n : 0}回</b></div><div class="kv"><span>もらえるネオン</span><b>${'SABCD'.split('').map(g => `${g} ${Mt.PAY[g]}`).join('　')}</b></div><p class="note" style="margin:8px 0 12px">街での挑戦は、国のメーターには影響しません。</p><div style="display:grid;gap:10px"><button class="big" id="pl">挑戦する</button><button class="big sub" id="hp">本編で遊ぶ</button></div>`);
  $('#hp').onclick = () => { SFX.tap(); onClose = null; closeSheet(); honpen(a, () => { if (scene === 'city') ZCity.pause(false); }); };
  $('#pl').onclick = () => { SFX.tap(); onClose = null; closeSheet(); mission(a, (g, text) => {
    if (!g) { ZCity.pause(false); return; } const v = Mt.play(a.id, g, text); coinUp(); 'SAB'.includes(g) ? SFX.good() : SFX.bad();
    town(`<h2>${a.org}</h2><div class="stampbig" style="color:${'SAB'.includes(g) ? 'var(--ok)' : 'var(--no)'}">評価 ${g}</div><p style="text-align:center">${esc(text)}</p><p class="pay">${COIN}${v}ネオンをもらった</p><div style="display:grid;gap:10px;margin-top:12px"><button class="big" id="ag2">もう一度</button><button class="big sub" data-x>街に戻る</button></div>`, achv); $('#ag2').onclick = () => { closeSheet(); agency(a); $('#pl').click(); }; }, true); };
}
function tailor() {
  let cat = 'hair', raf = 0; const M = Mt.M; const tmp = Object.assign({}, M.look);
  town(head('ネオン仕立て屋') + `<div class="fit"><canvas id="fc" width="360" height="330"></canvas><b id="fp"></b></div><div class="tabs">${Object.keys(Mt.LOOKS).map(k => `<button data-c="${k}">${Mt.LOOKS[k].n}</button>`).join('')}</div><div class="grid" id="fl"></div><div id="fb"></div>`, () => cancelAnimationFrame(raf));
  const fr = now => { const c = $('#fc'); if (!c) return; const g = c.getContext('2d'); g.clearRect(0, 0, 360, 330); ZCity.pres(g, 180, 300, 2.35, tmp, { walk: 0, dir: 1, t: now / 1000 }); raf = requestAnimationFrame(fr); }; raf = requestAnimationFrame(fr);
  const draw = () => { $('#fp').innerHTML = COIN + M.c.toLocaleString(); $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.c === cat)); $('#fl').innerHTML = Mt.LOOKS[cat].l.map(([id, n, p]) => `<button data-i="${id}" class="${tmp[cat] === id ? 'on' : ''}"><b>${n}</b><span>${Mt.has(cat, id) ? (M.look[cat] === id ? '着用中' : '持っている') : COIN + p}</span></button>`).join('');
    $$('#fl button').forEach(b => b.onclick = () => { SFX.tap(); tmp[cat] = b.dataset.i; if (Mt.has(cat, tmp[cat])) { M.look[cat] = tmp[cat]; Mt.save(); } draw(); });
    const need = Object.keys(tmp).filter(k => !Mt.has(k, tmp[k])), cost = need.reduce((a, k) => a + Mt.LOOKS[k].l.find(v => v[0] === tmp[k])[2], 0); $('#fb').innerHTML = need.length ? `<button class="big" id="by" ${cost > M.c ? 'disabled' : ''}>${cost > M.c ? `あと${cost - M.c}ネオン足りない` : `${need.length > 1 ? 'まとめて' : ''}買って着る（${cost}ネオン）`}</button>` : '<p class="note" style="text-align:center">持っているものは、選ぶとすぐ着替えます。</p>';
    const by = $('#by'); if (by) by.onclick = () => { M.c -= cost; need.forEach(k => { M.own[k + ':' + tmp[k]] = 1; M.look[k] = tmp[k]; }); Mt.save(); SFX.good(); coinUp(); draw(); achv(); }; };
  $$('.tabs button').forEach(b => b.onclick = () => { SFX.tap(); cat = b.dataset.c; draw(); }); draw();
}
function works() {
  const M = Mt.M; town(head('街づくり公社') + '<p class="note">買った飾りは、国が変わっても首都に残ります。</p><div id="dl"></div>');
  const draw = () => { $('#dl').innerHTML = `<p class="pay" style="text-align:right">${COIN}${M.c.toLocaleString()}</p>` + Mt.DECOS.map(([id, n, p, d]) => { const o = M.own['d:' + id]; return `<div class="deco"><div><b>${n}</b><span>${d}</span></div><button data-d="${id}" class="${o ? (M.on[id] ? 'on' : '') : 'buy'}" ${!o && M.c < p ? 'disabled' : ''}>${o ? (M.on[id] ? '点灯中' : '消灯中') : COIN + p}</button></div>`; }).join('');
    $$('[data-d]').forEach(b => b.onclick = () => { const id = b.dataset.d, d = Mt.DECOS.find(v => v[0] === id); if (!M.own['d:' + id]) { if (M.c < d[2]) return; M.c -= d[2]; M.own['d:' + id] = 1; M.on[id] = 1; SFX.good(); coinUp(); } else { M.on[id] = M.on[id] ? 0 : 1; SFX.tap(); } Mt.save(); ZCity.redraw(); draw(); achv(); }); }; draw();
}
function memorial() {
  const M = Mt.M, n = Object.keys(M.ach).length; town(head('記念館') + `<h3>実績　${n}／${Mt.ACH.length}</h3>` + Mt.ACH.map(a => { const v = Math.min(a[5], Math.max(0, a[4]())); return `<div class="deco ${M.ach[a[0]] ? '' : 'yet'}"><div><b>${a[1]}</b><span>${a[2]}</span><span class="pg"><i style="width:${M.ach[a[0]] ? 100 : v / a[5] * 100}%"></i></span></div><em>${M.ach[a[0]] ? '達成' : COIN + a[3]}</em></div>`; }).join('') + '<div style="height:14px"></div><button class="big" id="hr">歴代大統領を見る</button>'); $('#hr').onclick = () => { const l = recs().list; $('.sh').innerHTML = head('歴代大統領') + recHTML(l); $$('[data-x]', sheet).forEach(b => b.onclick = () => { SFX.tap(); closeSheet(); }); };
}
/* ================= 大統領公邸（私生活） ================= */
const Lf = ZLife; let lfT = 0;
const win = (html, cb) => { clearInterval(lfT); (scene === 'city' ? town : open)(html, () => { clearInterval(lfT); if (cb) cb(); }); };
const neonGet = v => { Mt.M.c += v; Mt.save(); coinUp(); };
function toast(a, b) { const d = document.createElement('div'); d.className = 'ach'; d.innerHTML = `<b>${a}</b>${b ? `<span>${b}</span>` : ''}`; document.body.appendChild(d); SFX.good(); setTimeout(() => d.remove(), 2600); }
function landDone() { const n = Lf.pomoCheck(); if (n) { neonGet(5 * n); toast(`私有地が${n}マス広がった`, `${COIN}${5 * n}ネオン`); } return n; }
document.addEventListener('visibilitychange', () => { if (!document.hidden) landDone(); });
function kotei() {
  landDone(); const L = Lf.L, n = Lf.news(S), dn = Lf.done(), st = Lf.streak(), lt = Lf.late();
  const sc = lt ? Lf.scold() : null, slept = L.sleep.find(s => s.d === Lf.day());
  win(head('大統領公邸') + (sc ? `<div class="scold"><b>${sc[0]}</b><p>${esc(sc[1])}</p><button class="big" id="kb">おやすみ（寝る）</button></div>` : '')
    + `<div class="paper2"><small>今日の国営ニュース　${Lf.day().slice(5).replace('-', '月')}日</small><b>${esc(n.h)}</b><span>${esc(n.b)}</span></div>`
    + `<h3>今日の習慣　<small>${st ? `${st}日つづいてる` : 'まだ0日'}</small></h3><div class="habs">${L.hab.map(([id, nm]) => `<button data-h="${id}" class="${dn.includes(id) ? 'on' : ''}"><i>${dn.includes(id) ? '✔' : ''}</i>${esc(nm)}</button>`).join('')}</div>
    <p class="note">続けた習慣1つで、次の月末に国の働く世代が0.4万人ふえます。</p><button class="lnk" id="ke">習慣を編集</button>
    <div class="kgrid"><button id="kf"><b>風呂に入れ司令</b><span>${Lf.bathed() ? '今日は入浴ずみ' : 'まだ入ってない'}・勲章${L.medal}</span></button><button id="kw"><b>作業で領土を広げる</b><span>${L.pomo ? `作業中 あと${Math.ceil(Lf.pomoLeft() / 60e3)}分` : `私有地${L.land}マス`}</span></button><button id="kp"><b>現実逃避ポータル</b><span>3分だけ別の世界へ</span></button><button id="ks"><b>おやすみ・就寝記録</b><span>${slept ? `今夜は${Lf.hm(slept.t)}に就寝` : '寝るときに押す'}</span></button></div>`);
  $$('[data-h]', sheet).forEach(b => b.onclick = () => { SFX.tap(); Lf.habit(b.dataset.h, !b.classList.contains('on')); kotei(); });
  $('#ke').onclick = () => { SFX.tap(); habEdit(); }; $('#kf').onclick = () => { SFX.tap(); bathCmd(kotei); }; $('#kw').onclick = () => { SFX.tap(); landScr(); }; $('#kp').onclick = () => { SFX.tap(); onClose = null; closeSheet(); portal(); }; $('#ks').onclick = () => { SFX.tap(); sleepScr(); };
  if ($('#kb')) $('#kb').onclick = () => { SFX.tap(); sleepScr(true); };
}
function habEdit() {
  const L = Lf.L, fix = ['bath', 'sleep', 'work'];
  win(head('習慣を編集') + `<p class="note">風呂・早寝・作業は、公邸の機能を使うと自動でつきます。</p>${L.hab.map(([id, nm], i) => `<div class="deco"><div><b>${esc(nm)}</b></div>${fix.includes(id) ? '<em>固定</em>' : `<button data-d="${i}">消す</button>`}</div>`).join('')}<div class="addw"><input id="hn" maxlength="16" placeholder="例：水を飲む"><button class="big" id="ha">足す</button></div><div style="height:10px"></div><button class="big sub" id="hb">公邸に戻る</button>`);
  $$('[data-d]', sheet).forEach(b => b.onclick = () => { SFX.tap(); L.hab.splice(+b.dataset.d, 1); Lf.save(); habEdit(); });
  $('#ha').onclick = () => { const v = $('#hn').value.trim(); if (!v || L.hab.length >= 10) return; SFX.tap(); L.hab.push(['h' + Date.now().toString(36), v]); Lf.save(); habEdit(); }; $('#hb').onclick = kotei;
}
function sleepScr(now) {
  const L = Lf.L; let msg = '';
  if (now) { const e = Lf.bed(); const first = !L.sleep.slice(0, -1).some(s => s.d === Lf.day()); if (e && first) neonGet(10); msg = e ? `<div class="stampbig" style="color:var(--up)">早寝</div><p style="text-align:center">${Lf.hm(Date.now())}　おやすみなさい。${first ? `<br>${COIN}10ネオン` : ''}</p>` : `<div class="stampbig" style="color:var(--no)">就寝</div><p style="text-align:center">${Lf.hm(Date.now())}　…やっと寝るんですね。おやすみなさい。</p>`; }
  const l = L.sleep.slice(-14).reverse();
  win(head('おやすみ・就寝記録') + msg + (now ? '' : '<button class="big" id="sb">いまから寝る</button>') + `<h3>この2週間</h3>${l.length ? l.map(s => `<div class="kv"><span>${s.d.slice(5).replace('-', '/')}</span><b style="color:${s.early ? 'var(--up)' : 'var(--dn)'}">${Lf.hm(s.t)}${s.early ? '　早寝' : ''}</b></div>`).join('') : '<p class="note">まだ記録がありません。</p>'}<p class="note" style="margin-top:8px">18時〜0時半に「寝る」を押すと早寝。夜中の0時〜5時に公邸を開くと叱られます。</p><div style="height:10px"></div><button class="big sub" id="sk">公邸に戻る</button>`);
  if ($('#sb')) $('#sb').onclick = () => { SFX.tap(); sleepScr(true); }; $('#sk').onclick = kotei;
}
function bathCmd(back) {
  let i = 0; const L = Lf.L;
  const draw = () => {
    if (Lf.bathed()) { win(head('風呂に入れ司令部') + `<div class="stampbig" style="color:var(--up)">入浴完了</div><p style="text-align:center">よくやった、大統領。<br>入浴勲章　${L.medal}個</p><p class="note" style="text-align:center">次の月末、国の支持率が少し上がります。</p><div style="height:12px"></div><button class="big" id="bb">${back === kotei ? '公邸に戻る' : '閉じる'}</button>`); $('#bb').onclick = () => back ? back() : closeSheet(); return; }
    win(head('風呂に入れ司令部') + `<div class="cmd"><b>司令</b><p>${esc(Lf.BATH[Math.min(i, Lf.BATH.length - 1)])}</p></div><div style="display:grid;gap:10px;margin-top:14px"><button class="big" id="bi">入った！</button><button class="big sub" id="bn">${i < Lf.BATH.length - 1 ? 'まだ…' : 'それでも入らない'}</button></div><p class="note" style="margin-top:10px">入ると1日1回、${COIN}15ネオンと入浴勲章。</p>`);
    $('#bi').onclick = () => { if (Lf.bath()) { neonGet(15); toast('入浴勲章をもらった', `${COIN}15ネオン`); } draw(); };
    $('#bn').onclick = () => { SFX.bad(); if (i >= Lf.BATH.length - 1) { onClose = null; return back ? back() : closeSheet(); } i++; draw(); };
  }; draw();
}
function landScr() {
  landDone(); const L = Lf.L, c = Lf.spiral(L.land + 1), xs = c.map(v => v[0]), ys = c.map(v => v[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 + 1, h = Math.max(...ys) - y0 + 1;
  const cells = c.map(([x, y], i) => { const k = Lf.landKind(x, y); return i < L.land ? `<i style="grid-area:${y - y0 + 1}/${x - x0 + 1};background:${k[1]}" title="${k[0]}"></i>` : `<i class="nx" style="grid-area:${y - y0 + 1}/${x - x0 + 1}"></i>`; }).join('');
  const kinds = {}; c.slice(0, L.land).forEach(([x, y]) => { const k = Lf.landKind(x, y)[0]; kinds[k] = (kinds[k] || 0) + 1; });
  const mm = Math.round(L.mins), run = !!L.pomo;
  win(head('作業で領土を広げる') + `<div class="land" style="grid-template-columns:repeat(${w},1fr);aspect-ratio:${w}/${h}">${cells}</div><p class="note" style="text-align:center">私有地 ${L.land}マス　${Object.entries(kinds).map(([k, v]) => `${k}${v}`).join('・') || 'まだ更地もない'}<br>作業の合計 ${Math.floor(mm / 60)}時間${mm % 60}分</p>`
    + (run ? `<div class="timer" id="lt"></div><div class="pg"><i id="lp"></i></div><p class="note" style="text-align:center">アプリを閉じても時間は進みます。</p><button class="big sub" id="lx">作業をやめる（土地は増えない）</button>` : `<p style="margin:12px 0 8px">25分作業するごとに、土地が1マス広がります（${COIN}5ネオンつき）。</p><div class="two"><button class="big" data-m="25">25分</button><button class="big" data-m="50">50分（2マス）</button></div>`)
    + `<div style="height:10px"></div><button class="big sub" id="lk">公邸に戻る</button>`);
  $$('[data-m]', sheet).forEach(b => b.onclick = () => { SFX.stamp(); Lf.pomoStart(+b.dataset.m); landScr(); });
  if ($('#lx')) $('#lx').onclick = () => ask('作業をやめますか？土地は増えません。', 'やめる', () => { Lf.pomoStop(); landScr(); });
  $('#lk').onclick = kotei;
  if (run) { const tick = () => { const t = Lf.pomoLeft(), e = $('#lt'); if (!e) return clearInterval(lfT); e.textContent = `${Math.floor(t / 60e3)}:${String(Math.floor(t / 1e3) % 60).padStart(2, '0')}`; $('#lp').style.width = (100 - t / (L.pomo ? L.pomo.m * 60e3 : 1) * 100) + '%'; if (t <= 0) { clearInterval(lfT); landScr(); } }; tick(); lfT = setInterval(tick, 500); }
}
function kokugo() {
  const L = Lf.L;
  win(head('国立国語研究所') + `<p class="note">言い間違いを登録すると、その言葉はゼニス共和国の国語になります。新聞や街の人の口ぐせに出てきます。</p><div class="addw"><input id="ww" maxlength="30" placeholder="言い間違い（例：卵られる）"><input id="wm" maxlength="40" placeholder="ほんとは（例：叱られる）"><button class="big" id="wa">国語に登録</button></div><h3>国語辞典　${L.words.length}語</h3>${L.words.length ? L.words.map((w, i) => `<div class="deco"><div><b>${esc(w.w)}</b><span>${w.m ? `ほんとは「${esc(w.m)}」・` : ''}${w.d.replace(/-/g, '/')}</span></div><button data-w="${i}">消す</button></div>`).join('') : '<p class="note">まだ1語もありません。</p>'}`);
  $('#wa').onclick = () => { if (Lf.addWord($('#ww').value, $('#wm').value)) { SFX.stamp(); kokugo(); } };
  $$('[data-w]', sheet).forEach(b => b.onclick = () => ask(`「${esc(L.words[+b.dataset.w].w)}」を辞典から消しますか？`, '消す', () => { Lf.delWord(+b.dataset.w); kokugo(); }));
}
function shinbun() { const n = Lf.news(S); win(head('国営新聞社') + `<div class="paper2"><small>今日の国営ニュース　${Lf.day().replace(/-/g, '/')}</small><b>${esc(n.h)}</b><span>${esc(n.b)}</span></div><p class="note">ニュースは毎朝5時に変わります。${n.fx ? `このニュースの反響で、次の月末に支持率が${n.fx > 0 ? '少し上がり' : '少し下がり'}ます。` : ''}</p>`); }
/* ---- 現実逃避ポータル ---- */
const WORLDS = [['fire', '焚き火', 'つつくと薪がはぜる'], ['rain', '雨の窓', 'なぞると曇りが取れる'], ['light', '夜の灯台', '波の音と回る光']];
function portal(back) {
  const pz = document.getElementById('portal') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'portal' }));
  if (scene === 'city') ZCity.pause(true);
  const done = () => { pz.hidden = true; pz.innerHTML = ''; if (scene === 'city') ZCity.pause(false); if (back) back(); };
  pz.hidden = false; pz.innerHTML = `<div class="pick"><h2>どこへ逃げる？</h2>${WORLDS.map(([id, n, d]) => `<button data-p="${id}"><b>${n}</b><span>${d}</span></button>`).join('')}<button class="big sub" id="pq">現実に残る</button></div>`;
  pz.querySelector('#pq').onclick = () => { SFX.tap(); done(); };
  pz.querySelectorAll('[data-p]').forEach(b => b.onclick = () => run(b.dataset.p));
  function run(kind) {
    pz.innerHTML = `<canvas></canvas><div class="ptop"><b id="pt">3:00</b><button id="px">現実に戻る</button></div><div class="pend" hidden><p>3分たちました。</p><button class="big" id="pr">現実に戻る</button><button class="big sub" id="pa">もう3分</button></div>`;
    const cv = pz.querySelector('canvas'), g = cv.getContext('2d'); let W, H, D, raf, end = Date.now() + 180e3, t0 = performance.now(), fog = null, sparks = [], drops = [];
    const fit = () => { D = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * D; cv.height = H * D; if (kind === 'rain') { fog = document.createElement('canvas'); fog.width = W; fog.height = H; const f = fog.getContext('2d'); f.fillStyle = 'rgba(190,200,215,.5)'; f.fillRect(0, 0, W, H); } }; fit();
    /* 音：雑音を削って作る */
    let A = null, gn = null; SFX.hold(true);
    try { A = new (window.AudioContext || window.webkitAudioContext)(); const b = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l = (l + .02 * w) / 1.02; d[i] = kind === 'rain' ? w * .5 : l * 3.5; }
      const s = A.createBufferSource(); s.buffer = b; s.loop = true; const q = A.createBiquadFilter(); q.type = kind === 'rain' ? 'bandpass' : 'lowpass'; q.frequency.value = kind === 'rain' ? 1400 : kind === 'fire' ? 700 : 420; gn = A.createGain(); gn.gain.value = kind === 'light' ? .5 : .35; s.connect(q); q.connect(gn); gn.connect(A.destination); s.start();
      if (kind === 'light') { const o = A.createOscillator(), og = A.createGain(); o.frequency.value = .12; og.gain.value = .3; o.connect(og); og.connect(gn.gain); o.start(); } } catch (e) { A = null; }
    const crack = () => { if (!A) return; const o = A.createBufferSource(), b = A.createBuffer(1, 800, A.sampleRate), d = b.getChannelData(0); for (let i = 0; i < 800; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / 800); o.buffer = b; const v = A.createGain(); v.gain.value = .25 + Math.random() * .3; o.connect(v); v.connect(A.destination); o.start(); };
    const stop = () => { cancelAnimationFrame(raf); removeEventListener('resize', fit); if (A) A.close().catch(() => { }); SFX.hold(false); };
    pz.querySelector('#px').onclick = () => { stop(); done(); }; pz.querySelector('#pr').onclick = () => { stop(); done(); };
    pz.querySelector('#pa').onclick = () => { end = Date.now() + 180e3; pz.querySelector('.pend').hidden = true; };
    addEventListener('resize', fit);
    const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.onpointerdown = cv.onpointermove = e => { const [x, y] = at(e); if (kind === 'fire' && e.type === 'pointerdown') { crack(); for (let i = 0; i < 26; i++) sparks.push({ x: W / 2 + (Math.random() - .5) * 60, y: H * .68, vx: (Math.random() - .5) * 160, vy: -120 - Math.random() * 260, t: 0 }); }
      if (kind === 'rain' && (e.buttons || e.type === 'pointerdown') && fog) { const f = fog.getContext('2d'); f.globalCompositeOperation = 'destination-out'; f.fillStyle = '#000'; f.beginPath(); f.arc(x, y, 34, 0, Math.PI * 2); f.fill(); f.globalCompositeOperation = 'source-over'; } };
    const frame = now => {
      const t = (now - t0) / 1000, left = Math.max(0, end - Date.now()); pz.querySelector('#pt').textContent = `${Math.floor(left / 60e3)}:${String(Math.floor(left / 1e3) % 60).padStart(2, '0')}`; if (!left) pz.querySelector('.pend').hidden = false;
      g.setTransform(D, 0, 0, D, 0, 0);
      if (kind === 'fire') {
        g.fillStyle = '#07040a'; g.fillRect(0, 0, W, H); const cx = W / 2, cy = H * .7, gl = g.createRadialGradient(cx, cy, 10, cx, cy, Math.max(W, H) * .6); gl.addColorStop(0, `rgba(255,140,40,${.32 + Math.sin(t * 7) * .04})`); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
        g.fillStyle = '#3b2213'; g.save(); g.translate(cx, cy + 26); for (const a of [-.35, .35, 0]) { g.save(); g.rotate(a); g.fillRect(-80, -10, 160, 20); g.restore(); } g.restore();
        for (let i = 0; i < 9; i++) { const ph = t * 3 + i * 1.7, hgt = 70 + Math.sin(ph) * 22 + (i % 3) * 18, w = 26 - (i % 3) * 5, ox = (i - 4) * 9 + Math.sin(ph * 1.3) * 5; g.fillStyle = i % 3 === 2 ? 'rgba(255,230,120,.9)' : i % 3 ? 'rgba(255,150,40,.85)' : 'rgba(230,70,20,.8)'; g.beginPath(); g.moveTo(cx + ox - w, cy + 10); g.quadraticCurveTo(cx + ox - w * .6, cy - hgt * .5, cx + ox + Math.sin(ph * 2) * 6, cy - hgt); g.quadraticCurveTo(cx + ox + w * .6, cy - hgt * .5, cx + ox + w, cy + 10); g.fill(); }
        if (Math.random() < .08) sparks.push({ x: cx + (Math.random() - .5) * 40, y: cy - 30, vx: (Math.random() - .5) * 30, vy: -60 - Math.random() * 60, t: 0 }); sparks = sparks.filter(s => (s.t += 1 / 60) < 1.6); for (const s of sparks) { s.x += s.vx / 60; s.y += s.vy / 60; s.vy += 40 / 60; g.globalAlpha = 1 - s.t / 1.6; g.fillStyle = '#ffd36a'; g.fillRect(s.x, s.y, 2.4, 2.4); } g.globalAlpha = 1;
        if (Math.random() < .01) crack();
      } else if (kind === 'rain') {
        const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#1c2a3d'); q.addColorStop(1, '#0d1420'); g.fillStyle = q; g.fillRect(0, 0, W, H);
        for (let i = 0; i < 44; i++) { const x = (i * 97) % W, y = H * .2 + (i * 53) % (H * .78); g.fillStyle = `rgba(255,${180 + (i * 13) % 60},${90 + (i * 29) % 120},${.35 + .25 * Math.sin(t + i)})`; g.beginPath(); g.arc(x, y, 6 + (i % 4) * 4, 0, Math.PI * 2); g.fill(); }
        if (drops.length < 60 && Math.random() < .5) drops.push({ x: Math.random() * W, y: -10, v: 30 + Math.random() * 80, r: 1.5 + Math.random() * 2.5 }); drops = drops.filter(d => (d.y += d.v / 60) < H + 10); 
        if (fog) { const f = fog.getContext('2d'); f.fillStyle = 'rgba(190,200,215,.003)'; f.fillRect(0, 0, W, H); g.drawImage(fog, 0, 0, W, H); } g.fillStyle = 'rgba(220,235,255,.55)'; for (const d of drops) { g.beginPath(); g.ellipse(d.x, d.y, d.r * .7, d.r * 1.4, 0, 0, Math.PI * 2); g.fill(); }
        g.strokeStyle = '#2a1d14'; g.lineWidth = 14; g.strokeRect(0, 0, W, H); g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.lineWidth = 8; g.stroke();
      } else {
        const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#02030d'); q.addColorStop(.62, '#0b1a3a'); q.addColorStop(.62, '#04101f'); q.addColorStop(1, '#010409'); g.fillStyle = q; g.fillRect(0, 0, W, H);
        for (let i = 0; i < 90; i++) { g.globalAlpha = .3 + .5 * Math.abs(Math.sin(t * .5 + i)); g.fillStyle = '#fff'; g.fillRect((i * 137) % W, (i * 71) % (H * .58), 1.3, 1.3); } g.globalAlpha = 1;
        const lx = W * .72, ly = H * .62; const a = Math.sin(t * .8); g.save(); g.globalCompositeOperation = 'lighter'; const bm = g.createLinearGradient(lx, ly - 120, lx + a * W, ly - 140); bm.addColorStop(0, 'rgba(255,240,180,.5)'); bm.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = bm; g.beginPath(); g.moveTo(lx, ly - 122); g.lineTo(lx + a * W * 1.1, ly - 180); g.lineTo(lx + a * W * 1.1, ly - 90); g.fill(); g.restore();
        g.fillStyle = '#d9d2c4'; g.beginPath(); g.moveTo(lx - 16, ly); g.lineTo(lx - 10, ly - 112); g.lineTo(lx + 10, ly - 112); g.lineTo(lx + 16, ly); g.fill(); g.fillStyle = '#b13a3a'; g.fillRect(lx - 13, ly - 70, 26, 14); g.fillStyle = '#ffe9a0'; g.fillRect(lx - 9, ly - 128, 18, 16); g.fillStyle = '#1b1b24'; g.fillRect(lx - 30, ly, 60, 8);
        g.strokeStyle = 'rgba(140,180,230,.25)'; g.lineWidth = 1.5; for (let i = 0; i < 9; i++) { const y = ly + 14 + i * i * 4; g.beginPath(); for (let x = 0; x <= W; x += 10) g.lineTo(x, y + Math.sin(x * .03 + t * 1.2 + i) * 2.5); g.stroke(); }
      }
      raf = requestAnimationFrame(frame);
    }; raf = requestAnimationFrame(frame);
  }
}
// 前の版の最高評価を引きつぐ
(() => { const b = recs().best || {}; for (const k in b) if (!Mt.M.pl[k]) Mt.M.pl[k] = { n: 1, g: b[k], t: '' }; Mt.save(); })();

/* ================= 更新が確実に届く仕組み ================= */
if ('serviceWorker' in navigator) {
  let had = !!navigator.serviceWorker.controller, reg = null;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { reg = r; r.update().catch(() => { }); }).catch(() => { });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) { had = true; return; } if (scene === 'title') location.reload(); else pendingReload = true; });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && reg) reg.update().catch(() => { }); });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
title();
})();
