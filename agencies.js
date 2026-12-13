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
  // in：ゼニス共和国の中に入っているゲーム（games/ の下）。それ以外は同じ GitHub Pages の別のリポジトリを呼ぶ
  { id: 'gossy', in: 1, org: '国家諜報機関', game: 'ゴッシー', color: '#39ff7a', open: true, grades: [88, 72, 50, 10], time: '3分ほど', how: 'データを買い、スパイが来週いつどこに現れるかを当てて捕まえる' },
  { id: 'yubijet', in: 1, org: '共和国空軍', game: '指ジェット', color: '#00f0ff', open: true, grades: [11000, 7000, 4000, 1500], time: '30秒', how: '指についてくる機体で敵をさばく。指を離すと一時停止' },
  { id: 'saigo-no-bou', org: '共和国陸軍', game: '最後の棒', color: '#ff9b3d', open: true, grades: [30, 22, 15, 8], time: '2分ほど', how: '24人のバトルロイヤル演習で、最後の1人を目指す' },
  { id: 'bodo', org: '首都警察', game: '棒道', color: '#ff4d6d', open: true, grades: [60, 45, 30, 15], time: '2分', how: '路地裏の暴動を、素手と拾った物で鎮める' },
  { id: 'sneak-parade', in: 1, org: '国立美術館', game: 'スニーク・パレード', color: '#9fc4ff', open: true, grades: [100, 80, 55, 20], time: '3分ほど', how: '怪盗団になって忍びこみ、警備の弱点を見つける' },
  { id: 'momotaro', org: '外務省', game: 'モモタロウ', color: '#ff8fb1', open: true, grades: [110, 95, 60, 30], time: '2分ほど', how: '鬼の使節団の弱点を見抜き、交渉を有利に進める' },
  { id: 'bonball', in: 1, org: '国立競技場', game: 'ボンボール', color: '#ffd84a', open: true, grades: [1700, 1200, 800, 450], time: '1分半', how: '仲間ボールを6回打って、合計ダメージを競う' },
  { id: 'chubo-panic', org: '国営食堂', game: '厨房パニック', color: '#ffb347', open: true, grades: [13000, 10500, 7500, 4000], time: '2分半', how: 'ひとりで食堂を回し、昼どきのお客を満足させる' },
  { id: 'n-to-s', org: '国立発電所', game: 'NとS', color: '#ff5050', open: true, grades: [5500, 4200, 2200, 900], time: '3分ほど', how: '極を切り替えて工場区画を進み、暴走した機械を止める' },
  { id: 'amagasa-zamurai', org: '首都防災隊', game: '雨傘侍', color: '#8fdcf2', open: true, grades: [90, 70, 45, 20], time: '3分ほど', how: '豪雨の町を傘一本で見回り、奥の大物を鎮める' },
  { id: 'oreloop', org: '国立研究所', game: 'オレループ', color: '#39ff88', open: true, grades: [100, 80, 60, 20], time: '3分ほど', how: '10秒の自分を重ねる時間ループ実験。★の数が評価' },
  { id: 'geitygeity', org: '国営放送', game: 'ゲイティゲイティ', color: '#ff7ad9', open: true, grades: [80, 70, 60, 15], time: '3分ほど', how: 'クイズ番組に出演し、棚に並ぶキャラの順番を当てる' },
  { id: 'chinchin-samurai', org: '祭り実行委員会', game: 'ちんちん侍', color: '#ff7a4f', open: true, grades: [50, 25, 12, 4], time: '2分ほど', how: '言い間違えるまで、言葉のリレーをつなぐ', url: LOCAL ? '../chinchin-samurai/?republic=1' : 'https://chinchin-samurai.pages.dev/?republic=1' },
];
/* 呼び出すアドレス（url）と、本編（ふつうに遊ぶとき）のアドレス（full） */
G.ZAgencies.forEach(a => { if (!a.url) a.url = (a.in ? 'games/' : '../') + a.id + '/?republic=1'; a.full = a.url.replace('?republic=1', ''); });
})(typeof window !== 'undefined' ? window : globalThis);
