'use strict';
// 効果音：音声ファイルは使わず、その場で合成する
const SFX = (() => {
  let ac = null, master = null, noiseBuf = null;
  let on = localStorage.getItem('gossy-sound') !== 'off';
  const loops = {};
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); master = ac.createGain(); master.gain.value = on ? .8 : 0; master.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  // さわらなくても鳴らす：開いたらすぐ試す（ホーム画面に追加したAndroidなど、許される端末ではそのまま鳴る）。スマホは「指を離したとき」しか音を許さないので pointerup・touchend・click も見る
  ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click', 'keydown'].forEach(e => window.addEventListener(e, init, { capture: true, passive: true }));
  if (!document.hidden) init();
  const ok = () => ac && on;
  const T = (d = 0) => ac.currentTime + d;
  function env(g, t0, a, peak, dec, end = .0001) { g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + a); g.gain.exponentialRampToValueAtTime(end, t0 + a + dec); }
  // 音のもと
  function tone(type, f0, f1, dur, vol = .3, at = 0, dest = master) {
    if (!ok()) return; const t0 = T(at), o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t0 + dur);
    env(g, t0, .005, vol, dur); o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + dur + .05); return o;
  }
  function noise(dur, vol = .3, at = 0, ftype = 'lowpass', f0 = 1000, f1 = f0, q = 1, attack = .005) {
    if (!ok()) return; const t0 = T(at), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = ftype; f.Q.value = q; f.frequency.setValueAtTime(f0, t0); if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    env(g, t0, attack, vol, dur); s.connect(f); f.connect(g); g.connect(master); s.start(t0, Math.random()); s.stop(t0 + attack + dur + .05);
  }
  const thud = (at = 0, v = .9) => { tone('sine', 140, 38, .45, v, at); noise(.25, v * .5, at, 'lowpass', 900, 120); };
  const glass = (at = 0) => { for (let k = 0; k < 9; k++) tone('triangle', 2500 + Math.random() * 3500, 2000 + Math.random() * 3000, .08 + Math.random() * .15, .06, at + Math.random() * .35); noise(.3, .2, at, 'highpass', 4000, 3000); };
  const crunch = (at = 0) => { noise(.35, .7, at, 'bandpass', 1800, 300, .8); thud(at, .8); };

  // ===== 画面まわり =====
  function click() { tone('square', 1800, 1400, .03, .05); }
  function buy() { for (let k = 0; k < 6; k++) tone('square', 900 + Math.random() * 1600, 900 + Math.random() * 1600, .04, .05, k * .045); tone('sine', 1320, 1320, .12, .12, .3); tone('sine', 1980, 1980, .2, .1, .38); }
  function cancel() { tone('square', 1200, 400, .14, .08); }
  function alert() { tone('sine', 70, 50, .25, .6); tone('sine', 70, 50, .25, .5, .22); tone('sawtooth', 220, 200, .18, .05); }
  function type() { tone('square', 2200 + Math.random() * 600, 2000, .015, .03); }
  function success() { [523, 659, 784, 1046].forEach((f, k) => tone('triangle', f, f, .35, .12, k * .09)); }
  function fail() { tone('sawtooth', 330, 160, .5, .1); tone('sawtooth', 311, 150, .5, .08, .05); }
  function arrest() { siren('police', 3.5); thud(0, 1); tone('sawtooth', 110, 55, 1.6, .15, .2); }
  function chime() { tone('sine', 880, 880, .3, .1); tone('sine', 1320, 1320, .4, .08, .12); }

  // ===== 街 =====
  function ambient(start) {
    if (loops.amb) { try { loops.amb.g.gain.setTargetAtTime(0, T(), .3); loops.amb.s.stop(T(1)); } catch (e) { } loops.amb = null; }
    if (!start || !ok()) return;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0; g.gain.setTargetAtTime(.09, T(), .5);
    s.connect(f); f.connect(g); g.connect(master); s.start(); loops.amb = { s, g };
    // 遠くのクラクション
    for (let k = 0; k < 3; k++) { const at = 1 + Math.random() * 6; tone('square', 415, 415, .18, .025, at); tone('square', 523, 523, .18, .02, at); }
  }
  function tick() { tone('square', 3000, 3000, .012, .05); }
  // 事故の前ぶれ（仕掛けが動き出した瞬間）
  function prelude(an) {
    if (!ok()) return;
    if (an === 'signal') { for (let k = 0; k < 6; k++) tone('square', k % 2 ? 1000 : 1200, k % 2 ? 1000 : 1200, .08, .05, k * .12); noise(.7, .5, .35, 'bandpass', 2600, 3400, 8, .05); tone('sawtooth', 120, 180, .6, .12, .2); }
    else if (an === 'gate') { for (let k = 0; k < 7; k++) { noise(.04, .4, k * .1, 'highpass', 3000); tone('square', 1600, 1600, .03, .06, k * .1); } }
    else if (an === 'fall') { noise(.8, .25, 0, 'bandpass', 300, 2200, 2, .5); tone('sine', 300, 120, .5, .05, .1); }
    else if (an === 'tread') { tone('sawtooth', 80, 900, 1, .1); noise(1, .12, 0, 'bandpass', 400, 2500, 4, .3); for (let k = 0; k < 8; k++) tone('sine', 160, 120, .05, .12, k * .12); }
    else if (an === 'drone') { const o = tone('sawtooth', 170, 90, 1, .12); noise(1, .2, 0, 'bandpass', 900, 300, 3, .2); for (let k = 0; k < 4; k++) noise(.08, .25, .2 + k * .18, 'lowpass', 600); }
    else if (an === 'door') { for (let k = 0; k < 5; k++) { tone('sine', 110, 70, .12, .5, k * .17); noise(.06, .3, k * .17, 'bandpass', 1500, 1500, 2); } }
    else if (an === 'cart') { for (let k = 0; k < 18; k++) noise(.03, .25, k * .05, 'bandpass', 2000 + Math.random() * 2000, 2000, 6); tone('sawtooth', 90, 140, .9, .05); }
    else if (an === 'splash') { tone('sawtooth', 70, 55, .7, .08); noise(.5, .25, .2, 'bandpass', 500, 200, 6); }
    else if (an === 'ball') { [0, .22, .4, .6, .75].forEach(t => tone('sine', 1800, 1200, .05, .25, t)); }
    else if (an === 'manhole') { for (let k = 0; k < 3; k++) noise(.25, .3, .3 + k * .2, 'bandpass', 2500, 1800, 10); tone('sine', 900, 880, .4, .03, .5); }
    else if (an === 'thunder') { noise(1, .35, 0, 'lowpass', 120, 80, 1, .4); }
    else if (an === 'kaden') { tone('sawtooth', 60, 60, 1.2, .1); tone('square', 120, 118, 1.2, .05); noise(1, .1, .3, 'highpass', 3000, 6000, 1, .2); }
  }
  function impact(an) {
    if (!ok()) return;
    ({
      signal: () => { crunch(); glass(.05); },
      gate: () => { noise(.12, .7, 0, 'highpass', 2500); thud(.02); },
      fall: () => { crunch(); glass(.04); noise(.9, .2, .1, 'lowpass', 800, 200); },
      tread: () => { tone('sawtooth', 900, 1600, .3, .1); thud(.15); },
      drone: () => { crunch(); glass(.03); noise(1.4, .25, .05, 'lowpass', 2000, 200); },
      door: () => { thud(0, 1); noise(.1, .5, 0, 'bandpass', 900, 900, 2); },
      cart: () => { crunch(); for (let k = 0; k < 6; k++) noise(.05, .2, .2 + k * .07, 'bandpass', 3000, 3000, 6); },
      splash: () => { noise(1.2, .8, 0, 'lowpass', 3000, 300, 1, .01); tone('sine', 200, 60, .6, .4); for (let k = 0; k < 10; k++) tone('sine', 300 + Math.random() * 600, 800 + Math.random() * 900, .06, .08, .6 + k * .15); },
      ball: () => { tone('sine', 1600, 900, .06, .4); thud(.03, .7); },
      manhole: () => { tone('sine', 1200, 200, 1.2, .12); thud(1.1, .7); noise(1.5, .15, 1.1, 'lowpass', 400, 100); },
      thunder: () => { noise(.15, 1, 0, 'highpass', 1500); noise(2.5, .7, .05, 'lowpass', 600, 60, 1, .02); tone('sawtooth', 50, 30, 1.5, .25); },
      kaden: () => { for (let k = 0; k < 10; k++) noise(.05, .6, k * .06, 'highpass', 2000 + Math.random() * 4000); tone('sawtooth', 50, 40, .9, .3); },
    }[an] || (() => thud()))();
  }
  function bodyHit() { thud(0, .5); }
  function crowd() {
    if (!ok()) return;
    for (let k = 0; k < 14; k++) { const at = Math.random() * 3.5; noise(.25 + Math.random() * .3, .06, at, 'bandpass', 500 + Math.random() * 700, 400 + Math.random() * 600, 5, .05); }
    tone('sine', 900, 1400, .35, .05, .3); // 悲鳴っぽい声
  }
  function siren(kind = 'amb', dur = 4) {
    if (!ok()) return; const t0 = T(), o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle';
    if (kind === 'amb') { for (let k = 0; k * .65 < dur; k++) o.frequency.setValueAtTime(k % 2 ? 770 : 960, t0 + k * .65); }
    else { for (let k = 0; k < dur / 1.2; k++) { o.frequency.setValueAtTime(700, t0 + k * 1.2); o.frequency.linearRampToValueAtTime(1300, t0 + k * 1.2 + .6); o.frequency.linearRampToValueAtTime(700, t0 + k * 1.2 + 1.2); } }
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.07, t0 + dur * .6); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + .1);
  }
  function cricket() { for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) tone('sine', 4200, 4200, .025, .05, .9 + k * .6 + j * .045); }

  // ===== ゴッシーの笑い =====
  function laugh() {
    if (!ok()) return;
    // 低いうなり（不協和な2音）
    const t0 = T(), g = ac.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.14, t0 + 2.5); g.gain.exponentialRampToValueAtTime(.0001, t0 + 7.5); g.connect(master);
    for (const f of [55, 58.3, 110.5]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300; o.connect(lp); lp.connect(g); o.start(t0); o.stop(t0 + 7.6); }
    // 「…フッ」：鼻で笑う息
    noise(.18, .35, 1.1, 'bandpass', 1400, 700, 3, .02);
    // 「フフ…フフフフフ…」：息まじりの低い笑い
    const ha = [2.0, 2.25, 2.7, 2.88, 3.06, 3.24, 3.42];
    ha.forEach((at, k) => { noise(.13, .3, at, 'bandpass', 900 - k * 40, 500, 4, .015); tone('sine', 130 - k * 4, 105 - k * 4, .14, .12, at); });
    // 締めの不気味な和音
    [[146.8, 0], [155.6, 0], [207.7, .05], [3520, .1]].forEach(([f, d]) => tone(f > 1000 ? 'sine' : 'triangle', f, f * .99, 2.4, f > 1000 ? .02 : .08, 3.3 + d));
    noise(2.2, .12, 3.3, 'bandpass', 200, 2000, 1, .8);
  }
  function setOn(v) { on = v; localStorage.setItem('gossy-sound', v ? 'on' : 'off'); if (master) master.gain.value = v ? .8 : 0; if (!v) ambient(false); }
  // ===== 不穏なBGM（その場で作曲） =====
  let bon = localStorage.getItem('gossy-bgm') !== 'off', want = 'lab', cur = null, bus = null, wet = null, mg = null, held = [], timer = null, gen = 0;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function bgmEnsure() {
    if (!ac) return false;
    if (!bus) {
      bus = ac.createGain(); bus.gain.value = 1.3; bus.connect(ac.destination);
      const d = ac.createDelay(1.5), fb = ac.createGain(), lp = ac.createBiquadFilter();
      d.delayTime.value = .43; fb.gain.value = .42; lp.type = 'lowpass'; lp.frequency.value = 2000;
      wet = ac.createGain(); wet.gain.value = .5; wet.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(bus);
    }
    return true;
  }
  function pluck(f, at, dur, vol, type = 'sine', echo = true, cents = 0) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; o.detune.value = cents;
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .01); g.gain.exponentialRampToValueAtTime(.0001, at + dur);
    o.connect(g); g.connect(mg); if (echo) g.connect(wet); o.start(at); o.stop(at + dur + .05);
  }
  function pad(fs, at, dur, vol, type = 'triangle') {
    for (const f of fs) for (const dt of [-6, 6]) {
      const o = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter(); o.type = type; o.frequency.value = f; o.detune.value = dt; lp.type = 'lowpass'; lp.frequency.value = 900;
      g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + dur * .4); g.gain.exponentialRampToValueAtTime(.0001, at + dur);
      o.connect(lp); lp.connect(g); g.connect(mg); g.connect(wet); o.start(at); o.stop(at + dur + .1);
    }
  }
  function drone(fs, vol, cutoff = 260, type = 'sawtooth') {
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cutoff; lp.Q.value = 4;
    const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .06; lg.gain.value = cutoff * .5; lfo.connect(lg); lg.connect(lp.frequency); lfo.start(); held.push(lfo);
    const g = ac.createGain(); g.gain.value = vol; lp.connect(g); g.connect(mg);
    for (const f of fs) { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.connect(lp); o.start(); held.push(o); }
  }
  const MOODS = {
    // 分析室：低いうなり＋暗い和音＋まばらな音＋心臓の鼓動
    lab: { setup() { drone([mtof(38), mtof(38) * 1.006, mtof(39) * .5], .05); },
      tracks: [
        { step: 8, fn(t, n) { const C = [[50, 53, 57], [49, 53, 56], [51, 55, 58], [50, 53, 56]]; pad(C[n % 4].map(mtof), t, 9, .02); } },
        { step: .55, fn(t, n) { if (Math.random() < .42) { const sc = [74, 75, 77, 79, 81, 82, 86]; pluck(mtof(sc[Math.floor(Math.random() * sc.length)]), t, 1.4, .028); } } },
        { step: 1.7, fn(t) { pluck(55, t, .3, .09, 'sine', false); pluck(52, t + .24, .3, .06, 'sine', false); } },
        { step: 13, fn(t, n) { if (n) { pluck(mtof(87), t, 4, .015); pluck(mtof(93), t + .02, 4, .012); } } },
      ] },
    // 街：何も知らないオルゴール。ところどころ音程が狂い、ときどき半音下がる
    city: { setup() { drone([mtof(36)], .02, 300, 'sine'); },
      tracks: [
        { step: .38, fn(t, n) {
          const mel = [72, 76, 79, 76, 77, 74, 71, 67, 72, 76, 79, 84, 83, 79, 77, 74];
          const bar = Math.floor(n / 16), shift = bar % 4 === 3 ? -1 : 0, cents = (Math.random() - .5) * (bar % 2 ? 70 : 30);
          pluck(mtof(mel[n % 16] + shift + 12), t, 1.1, .05, 'triangle', true, cents); if (n % 2 === 0) pluck(mtof(mel[n % 16] + shift), t, .9, .035, 'sine', false, cents);
        } },
        { step: 3.04, fn(t, n) { pluck(mtof([48, 43, 45, 41][n % 4]), t, 2.8, .05, 'sine', false); } },
      ] },
    // 最終章：追われる鼓動と低音の反復
    final: { setup() { drone([mtof(26), mtof(26) * 1.01], .045, 200); },
      tracks: [
        { step: .28, fn(t, n) { const pat = [38, 38, 39, 38, 38, 38, 41, 39]; pluck(mtof(pat[n % 8]), t, .25, .07, 'sawtooth', false); } },
        { step: .56, fn(t) { pluck(52, t, .25, .12, 'sine', false); } },
        { step: 4.48, fn(t, n) { pad([mtof(74 + (n % 3)), mtof(75 + (n % 3))], t, 4.4, .012, 'sawtooth'); } },
      ] },
  };
  function bgmApply() {
    if (!bgmEnsure()) return;
    const m = bon ? want : 'none'; if (m === cur) return;
    // 前の曲を止める
    if (mg) { const old = mg, oh = held; old.gain.setTargetAtTime(0, T(), .25); setTimeout(() => { oh.forEach(o => { try { o.stop(); } catch (e) { } }); old.disconnect(); }, 1500); }
    held = []; clearInterval(timer); gen++; cur = m; mg = null;
    if (m === 'none' || !MOODS[m]) return;
    mg = ac.createGain(); mg.gain.value = 0; mg.gain.setTargetAtTime(1, T(), .8); mg.connect(bus);
    const M = MOODS[m]; M.setup();
    const st = M.tracks.map(tr => ({ tr, next: T(.1), n: 0 })), my = gen;
    timer = setInterval(() => { if (my !== gen || !ac) return; for (const x of st) while (x.next < T(.4)) { x.tr.fn(x.next, x.n++); x.next += x.tr.step; } }, 120);
  }
  function bgm(m) { want = m; bgmApply(); }
  function bgmCut() { if (mg) { mg.gain.cancelScheduledValues(T()); mg.gain.setValueAtTime(0, T()); } want = 'none'; bgmApply(); }
  function setBgm(v) { bon = v; localStorage.setItem('gossy-bgm', v ? 'on' : 'off'); bgmApply(); }
  ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click', 'keydown'].forEach(e => window.addEventListener(e, () => setTimeout(bgmApply, 0), { capture: true, passive: true }));
  setTimeout(() => { if (!document.hidden) bgmApply(); }, 0);
  document.addEventListener('visibilitychange', () => { if (bus) bus.gain.value = document.hidden ? 0 : 1.3; });
  // ===== ゴッシーのモゴモゴ声（かなの母音に合わせて鳴らす） =====
  const VOW = { a: [800, 1250], i: [320, 2250], u: [360, 1350], e: [520, 1850], o: [520, 900], n: [300, 1000] };
  const KANA = 'あかさたなはまやらわがざだばぱぁゃアカサタナハマヤラワガザダバパァャ|いきしちにひみりぎじぢびぴぃイキシチニヒミリギジヂビピィ|うくすつぬふむゆるぐずづぶぷぅゅっウクスツヌフムユルグズヅブプゥュッ|えけせてねへめれげぜでべぺぇエケセテネヘメレゲゼデベペェ|おこそとのほもよろをごぞどぼぽぉょオコソトノホモヨロヲゴゾドボポォョ|んン'.split('|');
  const vowelOf = ch => { const k = 'aiueon'; for (let i = 0; i < KANA.length; i++) if (KANA[i].includes(ch)) return k[i]; return 'aiueo'[ch.charCodeAt(0) % 5]; };
  function babble(text, o = {}) {
    if (!ac || !o.force && !voiceOn()) return 0;
    const base = o.pitch || 92, step = o.step || .075; let t = T(.02), n = 0;
    for (const ch of text) {
      if (/[\s、。…！？!?・「」（）()>]/.test(ch)) { t += ch === '…' || ch === '。' ? step * 3 : step * 1.5; continue; }
      if (ch === 'ー') { t += step * .8; continue; }
      const v = vowelOf(ch), [f1, f2] = VOW[v], f0 = base * (1 + (Math.random() - .5) * .12 - (n % 7 === 6 ? .08 : 0)), d = step * (.8 + Math.random() * .4);
      const src = ac.createOscillator(); src.type = 'sawtooth'; src.frequency.setValueAtTime(f0 * 1.05, t); src.frequency.exponentialRampToValueAtTime(f0 * .92, t + d);
      const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.vol || .22, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      for (const [f, q, a] of [[f1, 6, 1], [f2, 9, .55]]) { const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; const ga = ac.createGain(); ga.gain.value = a; src.connect(bp); bp.connect(ga); ga.connect(g); }
      g.connect(ac.destination); src.start(t); src.stop(t + d + .02); t += step; n++;
    }
    return t - T();
  }
  // 録音済みのセリフを鳴らす（読み込みは一度だけ）
  const bufs = {};
  async function loadBuf(url) { if (!ac) return null; if (!bufs[url]) bufs[url] = fetch(url).then(r => r.arrayBuffer()).then(a => new Promise((ok, ng) => ac.decodeAudioData(a, ok, ng))).catch(() => null); return bufs[url]; }
  async function playFile(url, vol = 1) {
    if (!ac) return; const b = await loadBuf(url); if (!b) return;
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g); g.connect(ac.destination); s.start();
  }
  const voiceOn = () => localStorage.getItem('gossy-voice') !== 'off';
  return { babble, playFile, loadBuf, bgm, bgmCut, setBgm, get bgmOn() { return bon; }, click, buy, cancel, alert, type, success, fail, arrest, chime, ambient, tick, prelude, impact, bodyHit, crowd, siren, cricket, laugh, setOn, get on() { return on; } };
})();
