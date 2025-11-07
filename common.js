document.addEventListener("DOMContentLoaded", function () {
  // ----------------------------------------------------
  // --- [A] API URL, カテゴリID, 共通関数, メッセージ定義 ---
  // ----------------------------------------------------

  const API_URL_REVIEWS =
    "https://script.google.com/macros/s/AKfycbzfWdKMWXbb9Jygjx7rT6SfOMHG-sWw8-ZRv9Cq2Qm9u90Eww3FhKMzLSoI7N01aqwn/exec";
  const API_URL_WP = "https://2990.jp/wp/wp-json/wp/v2/posts";
  const NEWS_CATEGORY_ID = 3;
  const BLOG_CATEGORY_ID = 1;

  // ✅ 投稿詳細ページURLを変数化（ここだけ変えれば全てに反映される）
  const POST_PAGE = {
    blog: "blog-post.html",
    news: "news-post.html",
  };

  const NO_NEWS_HTML = `<li><p style="color: #7f8c8d; font-style: italic;">現在、新しいお知らせはありません。</p></li>`;
  const NO_BLOG_HTML = `<li><p style="color: #7f8c8d; font-style: italic;">現在、新しい日記の投稿はありません。</p></li>`;
  const ERROR_HTML = `<li><p>記事の読み込みに失敗しました。</p></li>`;

  // WordPress記事リスト作成の共通関数 (トップページ用)
  function createWpList(container, posts, postPageUrl) {
    container.innerHTML = posts
      .map((post) => {
        const postDate = new Date(post.date).toLocaleDateString("ja-JP", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        });
        return `
        <li class="news-list__item">
          <a href="${postPageUrl}?id=${post.id}" class="news-list__link">
            <time datetime="${post.date}" class="news-list__date">${postDate}</time>
            <span class="news-list__title">${post.title.rendered}</span>
          </a>
        </li>`;
      })
      .join("");
  }

  // ----------------------------------------------------
  // --- [B] トップページ記事の読み込み ---
  // ----------------------------------------------------

  // 最新の日記記事を10件
  const latestBlogContainer = document.getElementById("latest-blog-posts");
  if (latestBlogContainer) {
    fetch(`${API_URL_WP}?categories=${BLOG_CATEGORY_ID}&per_page=10`)
      .then((res) => {
        if (!res.ok) throw new Error("APIレスポンスエラー: " + res.status);
        return res.json();
      })
      .then((posts) => {
        if (!Array.isArray(posts) || posts.length === 0) {
          latestBlogContainer.innerHTML = NO_BLOG_HTML;
        } else {
          createWpList(latestBlogContainer, posts, POST_PAGE.blog); // ← 変数化
        }
      })
      .catch((err) => {
        console.error("ブログ記事の読み込みエラー:", err);
        latestBlogContainer.innerHTML = ERROR_HTML;
      });
  }

  // 最新のお知らせを5件
  const latestNewsContainer = document.getElementById("latest-news-container");
  if (latestNewsContainer) {
    fetch(`${API_URL_WP}?categories=${NEWS_CATEGORY_ID}&per_page=5`)
      .then((res) => {
        if (!res.ok) throw new Error("APIレスポンスエラー: " + res.status);
        return res.json();
      })
      .then((posts) => {
        if (!Array.isArray(posts) || posts.length === 0) {
          latestNewsContainer.innerHTML = NO_NEWS_HTML;
        } else {
          createWpList(latestNewsContainer, posts, POST_PAGE.news); // ← 変数化
        }
      })
      .catch((err) => {
        console.error("お知らせ記事の読み込みエラー:", err);
        latestNewsContainer.innerHTML = ERROR_HTML;
      });
  }

  // ----------------------------------------------------
  // --- [C] UI/アニメーション機能（省略※変更なし） ---
  // ----------------------------------------------------
});
