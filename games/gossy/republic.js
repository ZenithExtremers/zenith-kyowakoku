/* ゼニス共和国（国家運営ゲーム）の「国家諜報機関」として呼ばれたときの動き。
   ?republic=1 で埋め込まれたときだけ働く。ふだんのゴッシーと、そのセーブには触らない。 */
if (parent !== window && /[?&]republic=1/.test(location.search)) (() => {
  'use strict';
  window.REPUBLIC = true;
  const hp = new URLSearchParams(location.hash.slice(1)), NO = clamp(+hp.get('d') || 5, 1, 10), LAND = (hp.get('n') || '隣国').replace(/[<>&"']/g, '').slice(0, 12);
  const tell = o => parent.postMessage(Object.assign({ game: 'gossy' }, o), '*');
  const COVER = [['貿易会社の社員', '名刺を4種類持っている'], ['観光写真家', '基地の写真しか撮らない'], ['語学教師', '自分の国の言葉だけ教えない'], ['チェロ奏者', 'ケースにチェロが入っていない'], ['切手の収集家', '毎週、切手のない封筒を出す'], ['鳥の研究者', '鳥の名前を聞くと黙る']];
  let sent = false;
  const report = (score, text) => { if (sent) return; sent = true; tell({ type: 'zenith-result', score, text }); };

  save = () => { };
  load = () => { let eq = null; try { eq = (JSON.parse(localStorage.getItem('gossy-save')) || {}).equip; } catch (e) { } S = newSave(); S.succ = 7; S.money = 99999; if (eq) S.equip = eq; applyLook(); };
  checkAch = () => { };
  const g0 = genTarget;
  genTarget = (seed, no, boss) => { const t = g0(seed, no, boss), c = COVER[seed % COVER.length]; t.job = c[0]; t.crime = c[1]; return t; };
  accsAt = () => [{ p: 'x', n: '捜査員で囲んで逮捕', cost: 0, wit: 0, fx: '🚓', an: 'fall' }];
  title = () => { load(); S.no = NO - 1; $('#title').innerHTML = `<div style="max-width:260px;margin:0 auto">${gossyArt()}</div><div class="logo glow" style="font-size:30px">国家諜報機関</div><div class="panel small">${LAND}のスパイが首都にいる。<br>データを買って行動を読み、<b class="a">来週いつ・どこに現れるか</b>を1回で当てる。<br>予算を残して当てるほど評価が上がる。怪しさが100%になると逃げられる。</div><button class="btn a" id="repGo">任務を始める</button>`; $('#repGo').onclick = () => newContract(false); show('title'); susUpdate(); tell({ type: 'zenith-ready' }); };
  tabJob = () => {
    $('#jc').innerHTML = `<div class="panel card">${silSVG(T.sil, '#ffb000')}<div><div class="small dim">スパイ</div><div style="font-size:18px" class="a">${T.name}（偽名）</div><div>表の顔：${T.job}</div><div class="small dim">${T.crime}</div></div></div>
    <div class="panel"><div class="kv"><span>調査予算</span><b>${yen(T.budget)}</b></div><div class="kv"><span>期限</span><b>来週の月〜日</b></div><div class="kv"><span>性格</span><b class="small">${T.kichou ? '時計みたいに几帳面' : '気まぐれで、予定が読めない'}</b></div><div class="kv"><span>逮捕できない場所</span><b class="small r">${T.banned.length > 2 ? '自宅・職場・通勤路（仲間が見張っている）' : '自宅と職場（仲間が見張っている）'}</b></div><div class="kv"><span>データの汚れ</span><b class="small">${['少ない', 'ふつう', 'ひどい'][T.noise]}</b></div></div>
    <div class="log">&gt; 任務を受信。\n&gt; 過去4週間の行動から、受け渡しの場所を読む。\n&gt; まずはデータを買え。</div><button class="btn" id="toData">データを集める →</button>`;
    $('#toData').onclick = () => { C.tab = 'data'; renderJob(); };
  };
  // 言葉を「逮捕」にそろえる
  const WORDS = [[/依頼 #\d+/g, '任務'], [/仕込む事故（所持金 .*? から支払い）/g, '作戦'], [/¥0 ／ 目撃されやすさ\s*/g, '1回だけのチャンス'], [/いつ・どこに仕掛けるか/g, 'いつ・どこで待つか'], [/仕掛ける/g, '逮捕に向かう'], [/標的/g, 'スパイ'], [/追跡AI/g, 'スパイの仲間']];
  const r0 = renderJob;
  renderJob = () => { r0(); const w = document.createTreeWalker($('#job'), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { let t = n.nodeValue; for (const [a, b] of WORDS) t = t.replace(a, b); if (t === '依頼') t = '任務'; if (t !== n.nodeValue) n.nodeValue = t; } };

  // 張り込みの場面
  City.start = (plan, cb) => {
    show('city'); $('#cSkip').style.display = 'none'; $('#cEnd').style.display = 'none'; $('#clk').textContent = `来週 ${DOW[plan.dow]}曜 ${plan.i + 6}:00`;
    $('#cInfo').innerHTML = `張り込み：${pemoji(plan.place)} ${pname(plan.place)}<br><span class="small dim">自信度 ${Math.round(plan.conf * 100)}%。捜査員が物かげで待っている。</span>`;
    const cv = $('#cv'), W = Math.min(cv.parentElement.clientWidth || 340, 460), d = window.devicePixelRatio || 1, x = cv.getContext('2d'); cv.width = cv.height = W * d; cv.style.height = W + 'px'; const u = W / 100;
    const cops = [...Array(8)].map((_, i) => { const a = i / 8 * 6.28 + .3; return [50 + Math.cos(a) * 38, 52 + Math.sin(a) * 34, a]; }); let t0 = performance.now(), hit = false, end = false;
    const man = (px, py, c, hat) => { x.fillStyle = c; x.beginPath(); x.arc(px * u, (py - 4.4) * u, 2.4 * u, 0, 7); x.fill(); x.beginPath(); x.ellipse(px * u, (py + 1.6) * u, 2.8 * u, 4.2 * u, 0, 0, 7); x.fill(); if (hat) x.fillRect((px - 3.6) * u, (py - 6.2) * u, 7.2 * u, 1.1 * u); };
    const fr = now => {
      const t = (now - t0) / 1000; x.setTransform(d, 0, 0, d, 0, 0); x.fillStyle = '#07130d'; x.fillRect(0, 0, W, W); x.strokeStyle = '#163a22'; x.lineWidth = 1; for (let k = 0; k <= 10; k++) { x.beginPath(); x.moveTo(k * 10 * u, 0); x.lineTo(k * 10 * u, W); x.moveTo(0, k * 10 * u); x.lineTo(W, k * 10 * u); x.stroke(); }
      x.fillStyle = '#0f2a1a'; x.strokeStyle = PL[plan.place].c; x.lineWidth = 2; x.fillRect(34 * u, 18 * u, 32 * u, 24 * u); x.strokeRect(34 * u, 18 * u, 32 * u, 24 * u); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${12 * u}px sans-serif`; x.fillStyle = '#fff'; x.fillText(pemoji(plan.place), 50 * u, 28 * u); x.font = `bold ${4.2 * u}px sans-serif`; x.fillText(pname(plan.place), 50 * u, 38 * u);
      const go = plan.success && t > 3 ? Math.min(1, (t - 3) / .5) : 0;
      if (plan.success) { const q = Math.min(1, t / 3); man(4 + 46 * q, 56, '#ffb000', true); }
      for (const [cx, cy, a] of cops) man(cx + (50 + Math.cos(a) * 9 - cx) * go, cy + (56 + Math.sin(a) * 9 - cy) * go, go ? '#6ab8ff' : '#2d5d7d');
      if (!hit && t > 3.3) { hit = true; plan.success ? SFX.success() : SFX.cricket(); }
      if (t > 3.4) { x.font = `900 ${13 * u}px sans-serif`; x.lineWidth = 6; x.strokeStyle = '#000'; const m = plan.success ? '確保！' : '来ない…'; x.strokeText(m, 50 * u, 82 * u); x.fillStyle = plan.success ? '#39ff7a' : '#ff4d4d'; x.fillText(m, 50 * u, 82 * u); }
      if (t > 4.3 && !end) { end = true; $('#cEnd').style.display = 'block'; $('#cEnd').onclick = cb; }
      if (!$('#city').classList.contains('on')) return; requestAnimationFrame(fr);
    };
    requestAnimationFrame(fr);
  };
  const finish = (ok, score, body, text) => { S.cur = null; report(score, text); $('#result').innerHTML = `<div class="big ${ok ? 'g' : 'r'} glow">${ok ? '逮捕' : '逃げられた'}</div><div class="panel">${body}</div><button class="btn a" id="repEnd">国へ報告する</button>`; $('#repEnd').onclick = () => tell({ type: 'zenith-close' }); show('result'); };
  result = plan => {
    const left = Math.max(0, T.budget - C.spent) / T.budget, at = `${DOW[plan.dow]}曜${plan.i + 6}時の${pname(plan.place)}`;
    if (plan.success) { setTimeout(() => VOICE.gossy('s1'), 500); return finish(true, Math.round(55 + 50 * left), `${at}で、${T.name}を逮捕した。<br>残した調査予算：${Math.round(left * 100)}%`, `${at}で逮捕・予算を${Math.round(left * 100)}%残した`); }
    const w = plan.day[plan.i]; setTimeout(() => VOICE.gossy('f2'), 500); finish(false, plan.day.includes(plan.place) ? 20 : 12, `スパイは来なかった。<br><span class="small dim">（その時間は${w === 'away' ? '町の外' : pname(w)}にいた）</span>`, '読みがはずれて空振り');
  };
  gameOver = () => finish(false, 0, '調べすぎて気づかれた。部屋はもぬけの殻で、お茶がまだ温かい。', '気づかれて逃げられた');
})();
