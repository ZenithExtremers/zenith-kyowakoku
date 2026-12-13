'use strict';
// セリフボイス：ゴッシーはモゴモゴ声、ニュース・追跡AI・依頼主はスマホの読み上げ音声
const VOICE = (() => {
  const ss = window.speechSynthesis;
  let voices = [];
  const load = () => { if (!ss) return; voices = ss.getVoices().filter(v => /^ja/i.test(v.lang)); };
  if (ss) { load(); ss.onvoiceschanged = load; }
  // iPhoneは最初のタップで読み上げを解禁しておく
  let unlocked = false;
  window.addEventListener('pointerdown', () => { if (unlocked || !ss) return; unlocked = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; ss.speak(u); }, { passive: true });
  const on = () => localStorage.getItem('gossy-voice') !== 'off';
  // 役ごとの声
  const ROLE = {
    news: { pitch: 1.05, rate: 1.08, pick: 0 },
    ai: { pitch: .35, rate: .88, pick: 1 },
    client: { pitch: .6, rate: .9, pick: 2 },
  };
  function say(role, text, interrupt = true) {
    if (!ss || !on() || !text) return;
    const r = ROLE[role]; if (interrupt) ss.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'ja-JP'; u.pitch = r.pitch; u.rate = r.rate; u.volume = 1;
    if (voices.length) {
      // 男性っぽい名前の声を優先し、役ごとに別の声を割り当てる
      const male = voices.filter(v => /otoya|ichiro|keita|hattori|male|男/i.test(v.name));
      const pool = role === 'news' ? voices : (male.length ? male : voices);
      u.voice = pool[r.pick % pool.length];
    }
    ss.speak(u);
  }
  const stop = () => { if (ss) ss.cancel(); };
  // ゴッシーは録音済みの「テレビの匿名インタビュー風」の声
  const GOSSY = ['intro', 'yosoku', 's1', 's2', 's3', 'f1', 'f2', 'bye'];
  window.addEventListener('pointerdown', () => setTimeout(() => GOSSY.forEach(k => SFX.loadBuf(`voice/${k}.mp3`)), 50), { once: true, passive: true });
  function gossy(key) { if (on()) SFX.playFile(`voice/${key}.mp3`, 1.1); }
  function setOn(v) { localStorage.setItem('gossy-voice', v ? 'on' : 'off'); if (!v) stop(); }
  return { say, gossy, stop, setOn, get on() { return on(); } };
})();
