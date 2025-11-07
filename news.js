document.addEventListener("DOMContentLoaded", function () {
  // APIのURLとカテゴリIDをこのファイル内で定義
  const API_URL_WP = "https://2990.jp/wp/wp-json/wp/v2/posts";
  const NEWS_CATEGORY_ID = 3;

  // --- お知らせ一覧ページに全記事を表示 ---
  const newsContainer = document.getElementById("news-list-container");
  if (newsContainer) {
    fetch(`${API_URL_WP}?categories=${NEWS_CATEGORY_ID}&per_page=100`)
      .then((res) => {
        if (!res.ok) throw new Error("APIレスポンスエラー: " + res.status);
        return res.json();
      })
      .then((posts) => {
        if (!posts || posts.length === 0) {
          newsContainer.innerHTML = `<li><p>お知らせはまだありません。</p></li>`;
          return;
        }

        // common.jsに定義された createWpList 関数を使ってHTMLを生成すると想定
        // 🚨 依存関数がcommon.jsにあるため、その関数をこのファイルでも使えるようにするか、
        // HTML生成ロジックをここに書く必要があります。ここでは、以前のHTML生成ロジックを再掲します。

        newsContainer.innerHTML = posts
          .map((post) => {
            const postDate = new Date(post.date).toLocaleDateString("ja-JP", {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
            });
            return `
            <li class="news-list__item">
              <a href="news-post.html?id=${post.id}" class="news-list__link">
                <time datetime="${post.date}" class="news-list__date">${postDate}</time>
                <span class="news-list__title">${post.title.rendered}</span>
              </a>
            </li>`;
          })
          .join("");
      })
      .catch(
        (err) =>
          (newsContainer.innerHTML = "<li><p>読み込みに失敗しました。</p></li>")
      );
  }
});
document.addEventListener("DOMContentLoaded", function () {
  // ... (API URLとNEWS_CATEGORY_IDの定義は省略) ...

  // -----------------------------------------------------------------------
  // --- ★追加: サイドバーにシンプルな最新記事10件を表示 ---
  // -----------------------------------------------------------------------
  const latestNewsSidebar = document.getElementById("latest-news-sidebar");
  if (latestNewsSidebar) {
    // お知らせは画像がないシンプルなリスト形式で表示します
    fetch(`${API_URL_WP}?categories=${NEWS_CATEGORY_ID}&per_page=10`)
      .then((res) => {
        if (!res.ok) throw new Error("APIレスポンスエラー: " + res.status);
        return res.json();
      })
      .then((posts) => {
        if (!posts || posts.length === 0) {
          latestNewsSidebar.innerHTML = `<li><p>記事がありません。</p></li>`;
          return;
        }

        // トップページで使った createWpList関数と同様のHTML生成ロジックを使用
        latestNewsSidebar.innerHTML = posts
          .map((post) => {
            const postDate = new Date(post.date).toLocaleDateString("ja-JP", {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
            });
            return `
              <li class="news-list__item">
                <a href="news-post.htm?id=${post.id}" class="news-list__link">
                  <time datetime="${post.date}" class="news-list__date">${postDate}</time>
                  <span class="news-list__title">${post.title.rendered}</span>
                </a>
              </li>`;
          })
          .join("");
      })
      .catch((err) => {
        console.error("サイドバー最新記事の読み込みエラー:", err);
        latestNewsSidebar.innerHTML = `<li><p>読込エラー</p></li>`;
      });
  }

  // ... (既存のお知らせ一覧記事の表示処理とアーカイブの処理が続く) ...
});
