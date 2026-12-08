/* 国の機関（自作ゲーム）の登録表。
   新しいゲームを足すとき：
   1. ここに1行足す（open:true にすると呼び出せる）
   2. events.js に agency:'id' の事件を足す
   3. ゲーム側は ?republic=1 で開かれたら、終わったときに次を送る
      parent.postMessage({ type:'zenith-result', game:'id', score:数値, text:'画面に出す記録' }, '*')
   grades は [S, A, B, C] の下限の点数 */
(function (G) {
const LOCAL = typeof location !== 'undefined' && location.hostname === 'localhost';
G.ZAgencies = [
  { id: 'gossy', org: '国家諜報機関', game: 'ゴッシー', url: '../gossy/?republic=1', color: '#39ff7a', open: true, grades: [88, 72, 50, 10], time: '3分ほど', how: 'データを買い、スパイが来週いつどこに現れるかを当てて捕まえる' },
  { id: 'yubijet', org: '共和国空軍', game: '指ジェット', url: '../yubijet/?republic=1', color: '#00f0ff', open: true, grades: [11000, 7000, 4000, 1500], time: '30秒', how: '指についてくる機体で敵をさばく。指を離すと一時停止' },
  { id: 'ukishima-craft', org: '新領土開拓庁', game: '浮島クラフト', url: '../ukishima-craft/?republic=1', color: '#8dff7a', open: true, grades: [130, 90, 55, 25], time: '3分', how: '3分間で浮島に橋をかけ、新しい島を領土にする' },
  { id: 'sneak-parade', org: '国立美術館', game: 'スニーク・パレード', url: '../sneak-parade/?republic=1', color: '#9fc4ff', open: true, grades: [100, 80, 55, 20], time: '3分ほど', how: '怪盗団になって忍びこみ、警備の弱点を見つける' },
  { id: 'bonball', org: '国立競技場', game: 'ボンボール', url: '../bonball/?republic=1', color: '#ffd84a', open: true, grades: [2200, 1600, 1100, 650], time: '1分半', how: '仲間ボールを6回打って、合計ダメージを競う' },
  { id: 'chinchin-samurai', org: '祭り実行委員会', game: 'ちんちん侍', url: LOCAL ? '../chinchin-samurai/?republic=1' : 'https://chinchin-samurai.pages.dev/?republic=1', color: '#ff7a4f', open: true, grades: [50, 25, 12, 4], time: '2分ほど', how: '言い間違えるまで、言葉のリレーをつなぐ' },
];
/* 本編（ふつうに遊ぶとき）のアドレス */
G.ZAgencies.forEach(a => { a.full = a.url.replace('?republic=1', ''); });
})(typeof window !== 'undefined' ? window : globalThis);
