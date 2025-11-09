/**
 * 動画タイトルのコンテナ (#title) を探す関数
 */
function findTitleContainer() {
  // ytd-watch-metadata の中にある #title を探す
  // ytd-watch-metadata がないと、チャンネルページのタイトルも拾ってしまうため
  const metadata = document.querySelector("ytd-watch-metadata");
  if (metadata) {
    return metadata.querySelector("#title");
  }
  return null;
}

/**
 * ボタンを追加するメイン関数
 */
function addSummarizeButton() {
  // 1. 既にボタンがないか確認
  if (document.getElementById('study-lol-button-main')) {
    return;
  }
  
  // 2. 動画タイトルのコンテナを探す
  const titleContainer = findTitleContainer();

  // 3. 見つかったか？
  if (titleContainer) {
    
    // 4. 私たちの「要約ボタン」を作成
    const summarizeButton = document.createElement('button');
    summarizeButton.id = 'study-lol-button-main'; // ID
    summarizeButton.className = 'study-lol-button-custom'; // ★新しいCSSクラス★
    summarizeButton.innerText = 'Study.lol でこの動画を要約';
    
    // 5. クリック動作
    summarizeButton.onclick = () => {
      const currentUrl = window.location.href;
      const newUrl = "https://study.lol/" + currentUrl;
      window.open(newUrl, '_blank');
    };

    // 6. ページにボタンを追加
    //    タイトルのコンテナ (h1 の親) の *中* に追加
    titleContainer.appendChild(summarizeButton);
    
    console.log('[Study.lol] 要約ボタンをタイトル下に追加しました。');

  } else {
    // ターゲットが見つからなかった場合 (デバッグ用)
    console.log('[Study.lol] 挿入場所 (タイトルコンテナ) が見つかりませんでした。');
  }
}

// === メインの実行ロジック (MutationObserver) ===

let observer = null;

/**
 * ページ全体を監視して、動画タイトルエリア (ytd-watch-metadata) が
 * 変更される (＝タイトルが読み込まれる) のを待つ
 */
function startObserver() {
  // 既存のObserverがあれば停止
  if (observer) {
    observer.disconnect();
  }

  // 監視対象 (動画プレーヤーの下の全エリア)
  const targetNode = document.querySelector("ytd-watch-metadata");

  if (!targetNode) {
     // まだ ytd-watch-metadata 自体がない (早すぎる)
     setTimeout(startObserver, 500);
     return;
  }
  
  console.log('[Study.lol] ytd-watch-metadata を発見。タイトルエリアの監視を開始します。');

  // 監視するDOMの変更タイプ
  const config = { childList: true, subtree: true };

  // 監視コールバック
  const callback = (mutationsList, obs) => {
    // #title (タイトル) が存在するか確認
    if (document.querySelector("ytd-watch-metadata #title")) {
      
      // ボタンがまだなければ追加を試みる
      if (!document.getElementById('study-lol-button-main')) {
         console.log('[Study.lol] #title の変更を検知。ボタン追加を試みます。');
         addSummarizeButton();
      }
    }
  };

  // 監視インスタンスを作成
  observer = new MutationObserver(callback);

  // 監視を開始
  observer.observe(targetNode, config);
  
  // 監視開始と同時に、念のため一度実行
  addSummarizeButton();
}


// === 実行トリガー ===

// 1. 最初の読み込み時に実行
window.addEventListener('load', startObserver);

// 2. ページ内遷移 (別の動画に移動した時) に実行
document.addEventListener('yt-navigate-finish', () => {
  console.log('[Study.lol] ページ遷移 (yt-navigate-finish) を検知。');
  // 遷移後はDOMがリセットされるので、監視を再スタート
  startObserver();
}); 