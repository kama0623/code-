document.addEventListener("DOMContentLoaded", function () {
  // ----------------------------------------------------
  // --- [A] API URL, カテゴリID, 共通関数定義 ---
  // ----------------------------------------------------
  const API_URL_WP = "https://2990.jp/wp/wp-json/wp/v2/posts";
  const BLOG_CATEGORY_ID = 1;

  // --- HTML生成ロジック (メイン記事一覧用) ---
  function createBlogCardList(container, posts) {
    container.innerHTML = posts
      .map((post) => {
        const postDate = new Date(post.date).toLocaleDateString("ja-JP", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        });
        const imageUrl =
          post._embedded?.["wp:featuredmedia"]?.[0]?.source_url ||
          "img/placeholder.png";

        return `
            <article class="blog-card">
              <a href="blog-post.html?id=${post.id}" class="blog-card__link">
                <figure class="blog-card__image-wrapper">
                  <img src="${imageUrl}" alt="${post.title.rendered}" />
                </figure>
                <div class="blog-card__overlay">
                  <time class="blog-card__date" datetime="${post.date}">${postDate}</time>
                  <h3 class="blog-card__title">${post.title.rendered}</h3>
                </div>
              </a>
            </article>`;
      })
      .join("");
  }

  // ----------------------------------------------------
  // --- [B] メインエリアの記事一覧表示 ---
  // ----------------------------------------------------
  const blogContainer = document.getElementById("blog-posts-container");
  if (blogContainer) {
    fetch(`${API_URL_WP}?categories=${BLOG_CATEGORY_ID}&per_page=100&_embed`)
      .then((res) => {
        if (!res.ok) throw new Error("APIレスポンスエラー: " + res.status);
        return res.json();
      })
      .then((posts) => {
        if (!Array.isArray(posts) || posts.length === 0) {
          blogContainer.innerHTML = "<p>日記の記事はまだありません。</p>";
        } else {
          createBlogCardList(blogContainer, posts);
        }
      })
      .catch((err) => {
        console.error("ブログ記事の読み込みエラー:", err);
        blogContainer.innerHTML =
          "<li><p>記事の読み込みに失敗しました。</p></li>";
      });
  }

  // ----------------------------------------------------
  // --- [C] サイドバー：画像付き最新記事10件の表示 ---
  // ----------------------------------------------------
  const latestPostsSidebar = document.getElementById("latest-posts-sidebar");
  if (latestPostsSidebar) {
    // 記事一覧とは別に、最新の10件を画像情報付きで取得
    fetch(`${API_URL_WP}?categories=${BLOG_CATEGORY_ID}&per_page=10&_embed`)
      .then((res) => {
        if (!res.ok) throw new Error("APIレスポンスエラー: " + res.status);
        return res.json();
      })
      .then((posts) => {
        if (!posts || posts.length === 0) {
          latestPostsSidebar.innerHTML = `<li><p>記事がありません。</p></li>`;
          return;
        }

        // HTML生成：サムネイルとタイトルをリスト形式で表示
        latestPostsSidebar.innerHTML = posts
          .map((post) => {
            const imageUrl =
              post._embedded?.["wp:featuredmedia"]?.[0]?.source_url ||
              "img/placeholder.png"; // 画像がない場合の代替

            return `
            <li>
              <a href="blog-post.html?id=${post.id}" class="sidebar-post-link">
                <img src="${imageUrl}" alt="${post.title.rendered}" class="sidebar-post-thumb">
                <span class="sidebar-post-title">${post.title.rendered}</span>
              </a>
            </li>`;
          })
          .join("");
      })
      .catch((err) => {
        console.error("サイドバー最新記事の読み込みエラー:", err);
        latestPostsSidebar.innerHTML = `<li><p>読込エラー</p></li>`;
      });
  }

  // ----------------------------------------------------
  // --- [D] サイドバー：月別アーカイブの生成 ---
  // ----------------------------------------------------
  const archiveContainer = document.getElementById("archive-list");
  if (archiveContainer) {
    fetch(`${API_URL_WP}?categories=${BLOG_CATEGORY_ID}&per_page=100`)
      .then((res) => {
        if (!res.ok) throw new Error("APIレスポンスエラー: " + res.status);
        return res.json();
      })
      .then((posts) => {
        const archives = {};
        posts.forEach((post) => {
          const date = new Date(post.date);
          const yearMonth = `${date.getFullYear()}年${date.getMonth() + 1}月`;
          archives[yearMonth] = (archives[yearMonth] || 0) + 1;
        });
        archiveContainer.innerHTML = Object.keys(archives)
          .map(
            (key) =>
              `<li><a href="blog.html?month=${key}">${key} (${archives[key]})</a></li>`
          )
          .join("");
      })
      .catch(
        (err) => (archiveContainer.innerHTML = "<li>読込に失敗しました。</li>")
      );
  }
});
