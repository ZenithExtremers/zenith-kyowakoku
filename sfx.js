/* 音：すべてその場で合成 */
(function () {
'use strict';
let held = false, A = null, out, nb, bgmG, timer = null, mode = null, step = 0, nextT = 0;
const get = (k, d) => { try { const v = localStorage.getItem('zenith-' + k); return v === null ? d : v === '1'; } catch (e) { return d; } };
const set = (k, v) => { try { localStorage.setItem('zenith-' + k, v ? '1' : '0'); } catch (e) { } };
const Z = { on: get('se', true), bgm: get('bgm', true) };
function init() {
  if (!A) { try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    out = A.createGain(); out.gain.value = .8; out.connect(A.destination); bgmG = A.createGain(); bgmG.gain.value = .5; bgmG.connect(A.destination);
    nb = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  if (A.state === 'suspended' && !document.hidden && !held) A.resume();
}
function tone(f, d, o = {}) { if (!A) return; const t = o.at || A.currentTime + (o.dl || 0), v = A.createOscillator(), g = A.createGain(); v.type = o.ty || 'sine'; v.frequency.setValueAtTime(f, t); if (o.to) v.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.v || .1, t + (o.a || .005)); g.gain.exponentialRampToValueAtTime(.0001, t + d); v.connect(g).connect(o.out || out); v.start(t); v.stop(t + d + .03); }
function noise(d, f, v, o = {}) { if (!A) return; const t = o.at || A.currentTime + (o.dl || 0), s = A.createBufferSource(), q = A.createBiquadFilter(), g = A.createGain(); s.buffer = nb; s.loop = true; q.type = o.ty || 'lowpass'; q.frequency.setValueAtTime(f, t); if (o.to) q.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(q).connect(g).connect(o.out || out); s.start(t, Math.random() * .5); s.stop(t + d + .02); }
const se = f => (...a) => { init(); if (Z.on && A) f(...a); };
Z.stamp = se(() => { tone(150, .16, { to: 46, v: .5 }); noise(.09, 1500, .35); noise(.05, 5000, .08, { dl: .05 }); });
Z.paper = se(() => noise(.24, 1800, .12, { ty: 'bandpass', to: 5200 }));
Z.tap = se(() => tone(620, .05, { to: 420, v: .06, ty: 'triangle' }));
Z.ring = se(() => { for (let i = 0; i < 14; i++) tone(i % 2 ? 1180 : 940, .05, { dl: i * .045, v: .05, ty: 'square' }); });
Z.good = se(() => [523, 659, 784].forEach((f, i) => tone(f, .3, { dl: i * .09, v: .1, ty: 'triangle' })));
Z.bad = se(() => [330, 277, 208].forEach((f, i) => tone(f, .35, { dl: i * .13, v: .1, ty: 'triangle' })));
Z.roll = se(() => { for (let i = 0; i < 18; i++) noise(.06, 900, .05 + i * .006, { dl: i * .045 }); });
Z.mine = se(() => { tone(784, .3, { v: .14, ty: 'triangle' }); tone(988, .35, { v: .12, dl: .07, ty: 'triangle' }); });
Z.their = se(() => { tone(196, .35, { v: .16, ty: 'triangle' }); noise(.1, 500, .2); });
Z.win = se(() => [[523, 0], [523, .16], [523, .32], [698, .48], [880, .78], [784, .98], [1047, 1.2]].forEach(([f, t]) => { tone(f, .5, { dl: t, v: .1, ty: 'sawtooth' }); tone(f / 2, .5, { dl: t, v: .1, ty: 'triangle' }); }));
Z.lose = se(() => [392, 370, 349, 262].forEach((f, i) => tone(f, i === 3 ? 1.4 : .5, { dl: i * .42, v: .14, ty: 'triangle' })));

/* BGM：昼は静かなワルツ、夜はネオンの街 */
const hz = n => 440 * Math.pow(2, (n - 69) / 12);
const DAY = [[41, 57, 60, 64], [50, 57, 60, 65], [43, 58, 62, 65], [48, 58, 60, 64], [45, 55, 60, 64], [50, 57, 62, 65], [43, 55, 58, 62], [48, 55, 58, 64]];
const MEL = [72, 0, 76, 77, 0, 74, 0, 70, 74, 72, 0, 0, 69, 72, 76, 74, 0, 69, 70, 0, 67, 64, 0, 0];
const NGT = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]];
function sched() {
  if (!A || A.state !== 'running' || !mode || !Z.bgm) { nextT = 0; return; }
  if (nextT < A.currentTime) nextT = A.currentTime + .08;
  while (nextT < A.currentTime + .5) {
    const t = nextT, o = { at: t, out: bgmG };
    if (mode === 'day') {
      const bar = Math.floor(step / 3) % 8, b = step % 3, c = DAY[bar];
      if (b === 0) tone(hz(c[0]), 1.5, { ...o, v: .11, ty: 'triangle', a: .02 }); else for (const n of c.slice(1)) tone(hz(n), .5, { ...o, v: .028, a: .015 });
      const m = MEL[step % 24]; if (m && Math.floor(step / 24) % 3 !== 2) { tone(hz(m), 1.1, { ...o, v: .05, a: .02 }); tone(hz(m + 12), .5, { ...o, v: .01, a: .01 }); }
      nextT += .62;
    } else {
      const c = NGT[Math.floor(step / 16) % 4], b = step % 16;
      if (b % 4 === 0) tone(110, .16, { ...o, to: 42, v: .22 }); if (b % 8 === 4) noise(.12, 2200, .07, { ...o }); if (b % 2) noise(.03, 7000, .02, { ...o, ty: 'highpass' });
      if (b % 2 === 0) tone(hz(c[0] - (b % 4 ? 0 : 12)), .2, { ...o, v: .05, ty: 'sawtooth' });
      tone(hz(c[1 + (step * 2 + (b >> 2)) % 3] + 12), .22, { ...o, v: .028, ty: 'square' });
      nextT += .135;
    }
    step++;
  }
}
Z.play = m => { if (m !== mode) { mode = m; step = 0; nextT = 0; } if (!timer) timer = setInterval(sched, 150); };
Z.setOn = v => { Z.on = v; set('se', v); }; Z.setBgm = v => { Z.bgm = v; set('bgm', v); };
Z.hold = v => { held = v; if (A) v ? A.suspend() : A.resume(); };
// さわらなくても鳴らす：開いたらすぐ音を用意する（ホーム画面に追加したAndroidなど、許される端末ではそのまま鳴る）。
// 鳴らせない端末では、画面のどこを最初にさわっても鳴りはじめる（スマホは「指を離したとき」しか音を許さないので pointerup・touchend も見る）
{ const EV = ['pointerdown', 'pointerup', 'touchend', 'mousedown', 'keydown', 'click'], go = () => { if (document.hidden || held) return; init(); if (A && A.state === 'running') EV.forEach(e => removeEventListener(e, go, true)); }; EV.forEach(e => addEventListener(e, go, { capture: true, passive: true })); go(); }
document.addEventListener('visibilitychange', () => { if (A) document.hidden || held ? A.suspend() : A.resume(); });
window.SFX = Z;
})();
