/* ゼニス共和国（国家運営ゲーム）の「国立競技場」として呼ばれたときの動き。
   国際大会：6回打って、合計ダメージを競う。ふだんのセーブには触らない。 */
if (parent !== window && /[?&]republic=1/.test(location.search)) (() => {
  window.REPUBLIC = true;
  const hp = new URLSearchParams(location.hash.slice(1)), LAND = (hp.get('n') || '隣国').slice(0, 12), SHOTS = 6;
  const tell = o => parent.postMessage(Object.assign({ game: 'bonball' }, o), '*');
  persist = () => {};
  const mute = save.mute; save = { unlocked: ALL_IDS.slice(), xp: {}, dex: save.dex || {}, best: 0, runs: 0, clears: 0, mute, run: null };
  ALL_IDS.forEach(id => save.xp[id] = 12);
  let total = 0, shots = 0, sent = false;
  const party = ['boyo'].concat(shuffle(ALL_IDS.filter(i => i !== 'boyo')).slice(0, 3));
  saveRun = () => {};
  drawTitle = () => {
    bgGrad('#2b1d5c', '#120b2e');
    for (let i = 0; i < 12; i++) { const a = T * 0.2 + i * Math.PI / 6; ctx.fillStyle = 'rgba(255,210,63,.10)'; ctx.beginPath(); ctx.moveTo(200, 250); ctx.arc(200, 250, 600, a, a + 0.25); ctx.fill(); }
    txt('国際大会', 200, 110, 50, '#ffd23f', 'center', 900, '#222'); txt(`対 ${LAND}代表`, 200, 160, 20, '#fff', 'center', 800);
    party.forEach((id, i) => { drawIcon(id, 74 + i * 84, 260 + Math.sin(T * 3 + i) * 6, 36); txt(MEMBERS[id].name, 74 + i * 84, 318, 13, '#d1c4ff', 'center', 800); });
    wrap('ねらって打ち、ピンにたくさん当てる。6回の合計ダメージが得点。3回に1回は2人同時に打てて、ぶつけると合体技が出る。', 200, 380, 320, 16, '#fff', 25);
    btn(70, 540, 260, 60, '試合開始', () => { sfx.tap(); startRun(party); startBattle('battle', 0); B.turn = 1; showToast('6回勝負！'); }, {});
    btn(340, 14, 46, 40, save.mute ? '🔇' : '🔊', () => { save.mute = !save.mute; }, { color: '#4a3b8a', size: 18 });
  };
  makeEnemy = () => ({ name: LAND + '代表', color: '#5c8df0', hp: 9999, maxhp: 9999, atk: 0, armor: 0, trait: null, elite: false, shake: 0, flash: 0, turns: 0 });
  applyDamage = () => {
    total += B.dmgShow.n; shots++; B.enemy.hp = 9999; B.enemy.shake = 0.4; B.enemy.flash = 0.3; sfx.hit(); B.lvups = [];
    if (shots >= SHOTS) { B = null; scene = 'result'; sfx.win(); if (!sent) { sent = true; tell({ type: 'zenith-result', score: total, text: `6回で合計${total}ダメージ` }); } return; }
    B.phase = 'aim'; B.turn++; if (isCoop()) showToast('連携ターン！ 2人同時に打てる');
  };
  drawEnemy = e => {
    const x = 70 + (e.shake > 0 ? Math.sin(T * 70) * 6 * e.shake : 0), c = e.flash > 0 ? '#fff' : e.color;
    circ(x, 74, 34, c, '#000', 4); circ(x - 11, 70, 5, '#222'); circ(x + 11, 70, 5, '#222'); qd(x - 12, 86, x, e.shake > 0 ? 76 : 94, x + 12, 86, '#222', 4);
    txt(e.name, 118, 46, 14, '#cfe0ff', 'left', 800); txt(`${total}点`, 118, 82, 38, '#ffd23f', 'left', 900, '#000'); txt(`のこり ${SHOTS - shots}回`, 384, 46, 14, '#fff', 'right', 800);
  };
  drawResult = () => {
    bgGrad('#2b1d5c', '#120b2e'); txt('試合終了', 200, 180, 46, '#ffd23f', 'center', 900, '#222'); txt(`${total}点`, 200, 290, 70, '#fff', 'center', 900, '#000');
    party.forEach((id, i) => drawIcon(id, 74 + i * 84, 420 + Math.abs(Math.sin(T * 5 + i)) * -14, 34, { hit: true })); btn(70, 540, 260, 60, '国へ報告する', () => tell({ type: 'zenith-close' }), {});
  };
  tell({ type: 'zenith-ready' });
})();
