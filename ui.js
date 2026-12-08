/* 画面 */
(function () {
'use strict';
const C = ZCore, EV = ZEvents, AG = ZAgencies, Art = ZArt, VER = '1.0.0';
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const app = $('#app'), sheet = $('#sheet'), mis = $('#mission');
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'zenith-republic', RKEY = 'zenith-republic-rec';
let S = null, busy = false, pendingReload = false, answered = -1, scene = '';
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
  scene = 'title'; SFX.play('night'); closeSheet(); S = read(KEY, null); const r = recs(), b = r.list[0];
  if (pendingReload) return location.reload();
  app.innerHTML = `<section class="scr night title">${Art.city()}<h1>ゼニス共和国</h1><div class="ld">${b ? `最長記録：${esc(b.n)}大統領 在任${span(b.m)}` : '昼は国を背負い、夜はネオンの街を見る'}</div>${Art.president}
  <div class="act">${S ? `<button class="big" id="tC">つづきから（${S.term}期${when(S.m)}${mon(S.m)}月）</button>` : ''}<button class="big ${S ? 'sub' : ''}" id="tN">新しく就任する</button><div class="two"><button class="big sub" id="tR">歴代大統領</button><button class="big sub" id="tH">遊び方</button></div></div></section>`;
  $('.city', app).style.height = '62%';
  if ($('#tC')) $('#tC').onclick = () => { SFX.tap(); resume(); };
  $('#tN').onclick = () => { SFX.tap(); if (S) ask('いまの国を終わらせて、新しく始めますか？', '新しく始める', () => choose()); else choose(); };
  $('#tR').onclick = records; $('#tH').onclick = help;
}
function resume() { if (S.phase === 'report') report(); else if (S.phase === 'election') startElection(); else if (S.phase === 'won') { C.nextTerm(S); C.beginMonth(S); save(); office(); } else office(); }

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
  if (e.kind === 'inc' && answered !== i && !d.seen) {
    p.innerHTML = `<button class="ring" id="rg">${Art.phone}<b>${T(e.from)}から電話</b><span>タップして出る</span></button>`; SFX.ring(); const tm = setInterval(() => $('#rg') && !document.hidden && sheet.hidden ? SFX.ring() : $('#rg') ? 0 : clearInterval(tm), 2200);
    $('#rg').onclick = () => { answered = i; d.seen = 1; save(); clearInterval(tm); SFX.tap(); desk(); }; return;
  }
  const a = e.agency && AG.find(x => x.id === e.agency);
  p.innerHTML = '<div class="under"></div>'.repeat(Math.min(2, rest)) + `<article class="doc ${e.kind}"><div class="hd"><span>${T(e.from)}</span><span>${{ inc: '緊急', ele: '選挙対策', sub: '続報', pro: '案件' }[e.id === 'first' ? 'pro' : e.kind]}${rest ? `・あと${rest}枚` : ''}</span></div><h2>${T(e.title)}</h2><p>${T(e.body)}</p>
  ${d.hit ? `<div class="hit">${e.dmg.by === 'wel' ? '福祉' : e.dmg.by === 'eco' ? '経済' : '防災'}の備えが<b>「${d.lv}」</b>だったため、被害は${d.k > 1.05 ? '<b>大きい</b>' : d.k > .65 ? 'ふつう' : '小さい'}。${fxH(d.hit)}</div>` : ''}
  <div class="chs">${e.ch.map((c, j) => { const ok = C.can(S, e, j), f = C.cost(S, c.fx); return `<button class="ch" data-j="${j}" ${ok ? '' : 'disabled'}><span class="bx">${c.st === 'no' ? '却下' : '承認'}</span><span><span class="tt">${T(c.t === '承認' ? '認める' : c.t === '却下' ? '認めない' : c.t)}</span>${!ok ? '<span class="fx"><span class="d">国庫が足りない</span></span>' : c.play ? `${fxH(f)}<span class="fx"><span class="z">「${a.game}」${a.time}。うまくいくほど大きな成果</span></span>` : c.auto ? `${fxH(f)}<span class="fx"><span class="z">結果は防衛力しだい。大成功はない</span></span>` : fxH(f, 'すぐには何も変わらない')}</span></button>`; }).join('')}</div></article>`;
  SFX.paper();
  $$('.ch', p).forEach(b => b.onclick = () => press(i, +b.dataset.j, b));
}
function press(i, j, b) {
  if (busy) return; busy = true; const e = ev(S.docs[i]), c = e.ch[j];
  $('.bx', b).insertAdjacentHTML('beforeend', `<span class="seal ${c.st === 'no' ? 'no' : ''}">${c.st === 'no' ? '却下' : '承認'}</span>`);
  SFX.stamp(); if (navigator.vibrate) try { navigator.vibrate(25); } catch (x) { } $('.desk').classList.add('thud'); setTimeout(() => $('.desk') && $('.desk').classList.remove('thud'), 200);
  if (c.play) { const a = AG.find(x => x.id === e.agency); setTimeout(() => mission(a, (g, text, self) => finish(i, j, g, text, self)), 520); return; }
  if (c.auto) { const g = C.autoGrade(S); setTimeout(() => finish(i, j, g, '', false), 520); return; }
  C.decide(S, i, j); save(); dials(); slide();
}
function slide() { setTimeout(() => { const d = $('.doc'); if (d) { d.classList.add('out'); SFX.paper(); } setTimeout(desk, 340); }, 620); }
function finish(i, j, g, text, self) {
  const e = ev(S.docs[i]), a = AG.find(x => x.id === e.agency), o = e.out[g]; C.decide(S, i, j, g);
  if (self) { const r = recs(), b = r.best[a.id]; if (!b || 'SABCD'.indexOf(g) < 'SABCD'.indexOf(b)) { r.best[a.id] = g; putRec(r); } }
  save(); dials(); 'SAB'.includes(g) ? SFX.good() : SFX.bad();
  open(`<h2>${a.org}からの報告</h2><div class="stampbig" style="color:${'SAB'.includes(g) ? 'var(--ok)' : 'var(--no)'}">評価 ${g}</div>${text ? `<p style="text-align:center">${esc(text)}</p>` : self ? '' : '<p class="note" style="text-align:center">機関に任せた結果</p>'}<p style="font:500 16px/1.7 var(--min);margin:10px 0">${T(o.news)}</p>${fxH(o.fx)}<div style="height:14px"></div><button class="big" data-x>机に戻る</button>`, () => { slide(); });
}
const ADV = [
  s => C.fis(s) < 15 && '国庫がもう限界です。支出を収入より小さくしないと、予算が強制的に削られます。',
  s => s.sup < 22 && '支持率が危険です。12を下回ったまま3か月たつと、任期の途中で選挙になります。',
  s => s.bud.pre < 10 && '防災にほとんどお金が回っていません。次の災害が来たときに、必ず返ってきます。',
  s => C.TERM - s.m % C.TERM <= 8 && `世論調査では、いま選挙をすると得票は${Math.round(C.poll(s))}%ほどです。相手は${s.rival.n}、${s.rival.d}。`,
  s => s.st.def > 70 && '防衛に力を入れすぎて、外国が身がまえています。',
  s => s.E < 85 && '景気が悪く、治安にも響きはじめています。経済の予算を増やす手があります。',
  s => s.bud.edu < 10 && '教育をけずっています。いまは平気でも、2年後の景気が落ちます。',
  s => s.money > 250 && '国庫に余裕があります。ためておくだけでは支持されません。',
  s => s.sec < 38 && '治安が下がっています。防衛と福祉の予算が効きます。',
  s => s.later.length > 6 && `まだ結果の出ていない決裁が${s.later.length}件あります。忘れたころに返ってきます。`,
  () => '今月は落ち着いています。コーヒーをどうぞ。', () => '窓の外は平和です。平和なうちに、予算を見直しておきましょう。', () => '引き出しにせんべいを入れておきました。'];
function deskDone(p) {
  const inc = C.income(S), sp = Math.min(C.spend(S), C.budCap(S)), net = inc - sp - C.interest(S); const pr = ADV.slice(0, -3).map(f => f(S)).find(Boolean) || ADV[ADV.length - 3 + S.m % 3]();
  p.innerHTML = `<div class="done"><h2>今月の決裁は終わり</h2><div class="said">${esc(pr)}<br><small>― 官房長官</small></div><div><div class="sum"><span>国庫</span><b>${yen(S.money)}ゼニ</b></div><div class="sum"><span>今月の収支（予算${sp}億）</span><b>${net >= 0 ? '+' : ''}${yen(net)}</b></div></div><button class="big" id="en">今月を終える</button><button class="big sub" id="bb">予算を見直す</button></div>`;
  $('#en').onclick = () => { if (busy) return; busy = true; SFX.tap(); C.endMonth(S); save(); report(); };
  $('#bb').onclick = () => { SFX.paper(); budget(); };
}

/* ================= 夜：新聞 ================= */
const FILL = ['首都の夜は今日も明るい。屋台の焼きそばが売り切れた。', '国立天文台「頂点の星がよく見える季節」。', '街角の声「とくに不満はないが、なんとなく腹がへった」。', '首都のネオン、一部が切れて「ネオ・ゼニ」に。', '天気予報、3日連続で当たる。予報士が泣いた。', '官邸の時計が5分進んでいたことが判明。', '将棋大会で8歳が優勝。準優勝は81歳。'];
function report() {
  scene = 'report'; SFX.play('night'); busy = false; closeSheet(); const r = S.rep, m = S.m - 1;
  const ord = { bad: 0, late: 1, now: 2 }, n = r.news.slice().sort((a, b) => ord[a.k] - ord[b.k]); if (n.length < 2) n.push({ t: FILL[m % FILL.length], k: 'fill' });
  const eco = r.wave > .25 && r.g > .2 ? '景気は上向き。' : r.g < -.5 ? '景気は下り坂。' : '景気は横ばい。';
  app.innerHTML = `<section class="scr night">${Art.city()}<div class="np"><div class="mast"><b>ゼニス日報</b><span>${S.term}期${when(m)} ${mon(m)}月号</span></div>${n.map(x => `<div class="art ${x.k}">${x.k === 'late' ? `<em>${x.ago}か月前の決裁「${T(x.src)}」</em>` : ''}${esc(x.t)}${x.k === 'late' ? fxH(x.fx) : ''}</div>`).join('')}
  <table>${C.METERS.map(k => { const a = Math.round(r.before[k.k]), b = Math.round(r.after[k.k]), d = b - a; return `<tr><td>${k.n}</td><td>${b}</td><td class="${d > 0 ? 'u' : d < 0 ? 'd' : ''}">${sgn(d)}</td></tr>`; }).join('')}<tr><td>国庫</td><td>${yen(S.money)}</td><td class="${r.net >= 0 ? 'u' : 'd'}">${r.net >= 0 ? '+' : ''}${yen(r.net)}</td></tr></table><div class="note">${eco}${S.low && S.next === 'month' ? '<br><b class="d">支持率が低すぎる。このままだと任期の途中で選挙になる。</b>' : ''}</div></div>
  <div class="act"><button class="big" id="nx">${S.next === 'month' ? '翌月へ' : S.next === 'recall' ? '不信任！ 急な選挙へ' : '大統領選挙へ'}</button></div></section>`;
  $('.city').style.height = '46%'; SFX.paper();
  $('#nx').onclick = () => { if (busy) return; busy = true; SFX.tap(); if (S.next !== 'month') { S.phase = 'election'; save(); return startElection(); } C.beginMonth(S); save(); if (pendingReload) return location.reload(); office(); };
}

/* ================= 選挙 ================= */
function startElection() {
  scene = 'election'; SFX.play('night'); closeSheet(); if (!S.el || S.elm !== S.m) { C.election(S); S.elm = S.m; save(); }
  const E = S.el, order = E.res.map((r, i) => i).sort((a, b) => Math.abs(E.res[b].v - 50) - Math.abs(E.res[a].v - 50));
  // 差の大きい地方から開く。勝負のつく票がなるべく後に残る
  app.innerHTML = `<section class="scr night elec"><h2>第${S.term}回 大統領選挙</h2><div class="vs"><div class="me"><span>${esc(S.pres)}</span><b id="vm">0</b></div><span>9つの地方で<br>5つ取れば勝ち</span><div class="rv"><span>${esc(S.rival.n)}</span><b id="vr">0</b></div></div><div class="map">${Art.map(S, { bare: 1, names: 1, fill: () => '#2c2360', line: '#b58cff', ink: '#fff', halo: '#120d33' })}</div><div class="ln" id="ln">まもなく開票</div><div class="act" id="ac"><button class="big" id="st">開票を始める</button></div></section>`;
  $('#st').onclick = () => { $('#ac').innerHTML = '<button class="big sub" id="sk">早送り</button>'; let fast = false, k = 0, a = 0, b = 0; $('#sk').onclick = () => fast = true;
    const next = () => { if (scene !== 'election') return; if (k >= 9) return setTimeout(() => result(E.win), fast ? 300 : 1100);
      const i = order[k++], r = E.res[i], w = r.v >= 50, pt = $(`.map path[data-r="${i}"]`); pt.setAttribute('fill', '#6a55b8'); $('#ln').textContent = `${r.n}……`; if (!fast) SFX.roll();
      setTimeout(() => { if (scene !== 'election') return; w ? a++ : b++; pt.setAttribute('fill', w ? '#b98a12' : '#2f4f9e'); $('#vm').textContent = a; $('#vr').textContent = b; $('#ln').innerHTML = `<b>${r.n}</b>：${w ? esc(S.pres) : esc(S.rival.n)}が取った（${(w ? r.v : 100 - r.v).toFixed(1)}%）`; w ? SFX.mine() : SFX.their(); setTimeout(next, fast ? 140 : 820); }, fast ? 120 : k > 6 ? 1500 : 850); };
    next(); };
}
const RANK = [[1, '短かった大統領'], [48, '一期の大統領'], [96, '再選の大統領'], [144, '国を育てた大統領'], [192, '教科書に載る大統領'], [288, '生ける伝説'], [384, '頂点の星']];
function result(win) {
  if (win) { S.phase = 'won'; save(); SFX.win(); $('#ln').innerHTML = '<div class="stampbig me">当選</div>'; $('#ac').innerHTML = `<button class="big" id="gn">${S.term + 1}期目へ</button>`; $('#ln').insertAdjacentHTML('beforeend', '国民の目は、少しきびしくなる。'); $('#gn').onclick = () => { SFX.stamp(); C.nextTerm(S); C.beginMonth(S); save(); if (pendingReload) return location.reload(); office(); }; return; }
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
    const i = C.income(S), it = C.interest(S), sp = C.spend(S), cap = C.budCap(S), n = i - Math.min(sp, cap) - it;
    $('#tot').innerHTML = `<div class="eq"><span>税収 ${yen(i)}</span><span>予算 ${yen(-sp)}</span>${it >= .5 ? `<span>利子 ${yen(-it)}</span>` : ''}</div>${sp > cap ? `<div class="d"><span>国際銀行の監視中。使えるのは${cap}億まで</span></div>` : ''}<div class="net"><span>毎月の収支（国庫 ${yen(S.money)}）</span><span class="${n >= 0 ? 'u' : 'd'}">${n >= 0 ? '+' : ''}${yen(n)}</span></div><button class="big" data-x>これで決める</button>`; $('#tot [data-x]').onclick = () => { SFX.stamp(); closeSheet(); }; };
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
const CARE = { dip: '国際関係', wel: '福祉', E: '景気', sup: '大統領の人気', sec: '治安', edu: '教育', fis: '財政' };
function status() {
  const i = C.info(S), w = S.later.length;
  open(head('国の様子') + `<div class="mapbig">${Art.map(S, { names: 1 })}</div><h3>国のあゆみ</h3>${chart(S)}<h3>いまの力</h3>${C.DEPTS.map(d => `<div class="kv"><span>${d.n}</span><b>${C.level(S.st[d.k])}</b></div>`).join('')}<div class="kv"><span>景気（ふつうが100）</span><b>${Math.round(S.E)}</b></div><div class="kv"><span>税率（ふつうが100）</span><b>${Math.round(S.tax * 100)}</b></div><div class="kv"><span>結果を待っている決裁</span><b>${w}件</b></div>
  <h3>国の条件</h3><div class="kv"><span>地形</span><b>${i.t.n}</b></div><div class="kv"><span>資源</span><b>${i.r.n}</b></div><div class="kv"><span>隣国</span><b>${S.c.nn}（${i.n.n}）</b></div><div class="kv"><span>次の選挙の相手</span><b>${S.rival.n}</b></div><h3>地方が気にしていること</h3><p class="note">選挙では、その分野がよいほど票が増えます。</p>${C.REGIONS.map(r => `<div class="kv"><span>${r[0]}</span><b>${CARE[r[1]]}</b></div>`).join('')}`);
}
const MI = { sup: ['国民がどれだけ味方か。選挙でいちばん効きます。', '福祉・景気・治安がよいと上がっていきます。12を下回ったまま3か月たつと、急な選挙になります。'], fis: ['国庫の残りを表します。50で借金なし。', '0になると予算が強制的に削られ、支持率も毎月下がります。借金には毎月1.2%の利子がつきます。'], sec: ['町の安全。', '防衛と福祉で上がり、不景気で下がります。10以下になると支持率が毎月下がります。'], dip: ['外国との仲。', '高いほど税収が増えます。防衛に偏ると下がります。10以下になると貿易が止まり、税収が15%減ります。'] };
function meterInfo(k) { const m = C.METERS.find(x => x.k === k); open(head(`${m.n}　${Math.round(C.meter(S, k))}`) + MI[k].map(t => `<p style="margin-bottom:8px">${t}</p>`).join('')); }
function orgs() {
  const b = recs().best; open(head('国の機関') + `<p class="note">事件が起きると、担当の機関から呼び出しが来ます。</p>` + AG.map(a => `<div class="org ${a.open ? '' : 'off'}"><i>${Art.tower(a.color, a.open)}</i><div><b>${a.org}</b><span>${a.open ? `「${a.game}」${a.how}` : `「${a.game}」建設予定地`}</span>${a.open ? `<span>最高評価：${b[a.id] || 'まだなし'}</span>` : ''}</div></div>`).join(''));
}
function option() {
  open(head('設定') + `<div style="display:grid;gap:10px"><button class="big sub" id="o1"></button><button class="big sub" id="o2"></button><button class="big sub" id="o3">遊び方</button><button class="big sub" id="o4">保存してタイトルへ</button><p class="note">自動で保存しています。版 ${VER}</p></div>`);
  const u = () => { $('#o1').textContent = '効果音：' + (SFX.on ? 'オン' : 'オフ'); $('#o2').textContent = '音楽：' + (SFX.bgm ? 'オン' : 'オフ'); }; u();
  $('#o1').onclick = () => { SFX.setOn(!SFX.on); SFX.tap(); u(); }; $('#o2').onclick = () => { SFX.setBgm(!SFX.bgm); SFX.tap(); u(); }; $('#o3').onclick = help; $('#o4').onclick = () => { save(); title(); };
}
function help() {
  open(head('遊び方') + `<h3>1か月の流れ</h3><p>机に届く書類を読み、選んだ行をタップしてハンコを押します。全部終わったら「今月を終える」。夜に新聞が届きます。</p><h3>結果は遅れて返ってくる</h3><p>書類に出ている変化は、すぐ起きる分だけです。何か月もたってから、新聞に「あのときの決裁」の結果が載ります。</p><h3>予算</h3><p>下の「予算」で5つの分野に配ります。防災は災害が来るまで、教育は2年たつまで、効き目が見えません。</p><h3>選挙</h3><p>4年ごとに選挙があります。9つの地方のうち5つを取れば続投、負けたら終わりです。何期続けられるかを競います。</p><h3>機関の呼び出し</h3><p>スパイや戦闘機が来ると、ミニゲームで自分が指揮をとれます。機関に任せることもできます。</p><div style="height:14px"></div><button class="big" data-x>わかった</button>`);
}
function records() { const l = recs().list; open(head('歴代大統領') + (l.length ? l.map((r, i) => `<div class="org"><b style="flex:none;width:30px;font:800 20px var(--min)">${i + 1}</b><div><b>${esc(r.n)}　在任${span(r.m)}</b><span>${r.k}・当選${r.t}回・${esc(r.d)}</span><span>${esc(r.c)}</span></div></div>`).join('') : '<p>まだ記録がありません。任期を終えると、ここに名前が残ります。</p>')); }

/* ================= ミニゲームを開いて結果を受けとる ================= */
function grade(a, sc) { const i = a.grades.findIndex(g => sc >= g); return i < 0 ? 'D' : 'SABC'[i]; }
function mission(a, cb) {
  let got = null, over = false; SFX.hold(true);
  mis.innerHTML = `<div class="top"><b>${a.org}：任務中</b><button id="mq">機関に任せる</button></div><div class="wait" id="mw">「${a.game}」を呼び出しています</div><iframe title="${a.game}" allow="autoplay; fullscreen"></iframe>`; mis.hidden = false;
  const f = $('iframe', mis), src = a.url + '#d=' + Math.min(10, 3 + S.term * 2) + '&n=' + encodeURIComponent(S.c.nn); f.style.opacity = 0;
  const slow = setTimeout(() => { const w = $('#mw'); if (w && !over) w.innerHTML = 'つながらないようです。<br>右上の「機関に任せる」で先へ進めます。'; }, 12000);
  const onMsg = e => { if (e.source !== f.contentWindow || !e.data || typeof e.data !== 'object') return; const d = e.data;
    if (d.type === 'zenith-ready') { clearTimeout(slow); f.style.opacity = 1; $('#mw').hidden = true; }
    if (d.type === 'zenith-result' && d.game === a.id && !got && isFinite(d.score)) { got = { g: grade(a, +d.score), t: String(d.text || '').slice(0, 60) }; $('#mq').textContent = '国へ報告する'; }
    if (d.type === 'zenith-close') end(); };
  const end = () => { if (over) return; over = true; clearTimeout(slow); removeEventListener('message', onMsg); mis.hidden = true; mis.innerHTML = ''; SFX.hold(false); got ? cb(got.g, got.t, true) : cb(C.autoGrade(S), '', false); };
  addEventListener('message', onMsg); $('#mq').onclick = end; f.src = src;
}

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
