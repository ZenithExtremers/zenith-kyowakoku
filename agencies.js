/* 国の機関（自作ゲーム）の登録表。
   新しいゲームを足すとき：
   1. ここに1行足す（open:true にすると呼び出せる）
   2. events.js に agency:'id' の事件を足す
   3. ゲーム側は ?republic=1 で開かれたら、終わったときに次を送る
      parent.postMessage({ type:'zenith-result', game:'id', score:数値, text:'画面に出す記録' }, '*')
   grades は [S, A, B, C] の下限の点数 */
(typeof window !== 'undefined' ? window : globalThis).ZAgencies = [
  { id: 'gossy', org: '国家諜報機関', game: 'ゴッシー', url: '../gossy/?republic=1', color: '#39ff7a', open: true, grades: [88, 72, 50, 10], time: '3分ほど', how: 'データを買い、スパイが来週いつどこに現れるかを当てて捕まえる' },
  { id: 'yubijet', org: '共和国空軍', game: '指ジェット', url: '../yubijet/?republic=1', color: '#00f0ff', open: true, grades: [11000, 7000, 4000, 1500], time: '30秒', how: '指についてくる機体で敵をさばく。指を離すと一時停止' },
  { id: 'ukishima-craft', org: '新領土開拓庁', game: '浮島クラフト', color: '#8dff7a' },
  { id: 'sneak-parade', org: '国立美術館', game: 'スニーク・パレード', color: '#9fc4ff' },
  { id: 'bonball', org: '国立競技場', game: 'ボンボール', color: '#ffd84a' },
  { id: 'chinchin-samurai', org: '祭り実行委員会', game: 'ちんちん侍', color: '#ff7a4f' },
];
