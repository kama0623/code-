document.addEventListener("DOMContentLoaded", function () {
  // WordPress APIのURLをこのファイル内で定義します。
  const API_URL_WP = "https://2990.jp/wp/wp-json/wp/v2/posts";
  const BLOG_CATEGORY_ID = 1; // 日記のカテゴリIDを定義（関連記事表示に使用）

  // --- 個別記事ページの表示 ---
  const postContainer = document.getElementById("post-content-container");
  const relatedPostsContainer = document.getElementById(
    "related-posts-container"
  ); // 関連記事コンテナ

  if (postContainer) {
    const postId = new URLSearchParams(window.location.search).get("id");

    if (postId) {
      // 記事IDを使ってAPIから特定の記事データを取得
      fetch(`${API_URL_WP}/${postId}?_embed`)
        .then((res) => {
          if (!res.ok) throw new Error("APIレスポンスエラー: " + res.status);
          return res.json();
        })
        .then((post) => {
          if (!post.content) {
            postContainer.innerHTML = "<p>記事が見つかりません。</p>";
            return;
          }

          const postDate = new Date(post.date).toLocaleDateString("ja-JP", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          });
          const imageUrl =
            post._embedded?.["wp:featuredmedia"]?.[0]?.source_url;

          // ★★★ 1. メインビジュアルの動的な上書き ★★★
          const visualTitle = document.querySelector(".main-visual__title");
          const visualText = document.querySelector(".main-visual__text");
          const visualImage = document.querySelector(".main-visual__image img");

          // メインビジュアルのタイトルとテキストを記事の内容で上書き
          if (visualTitle) visualTitle.innerHTML = post.title.rendered;
          if (visualText)
            visualText.innerHTML = `<time datetime="${post.date}">公開日: ${postDate}</time>`;

          // メインビジュアルの画像をアイキャッチ画像で上書き
          if (visualImage && imageUrl) {
            visualImage.src = imageUrl;
            visualImage.alt = post.title.rendered;
          }

          // ★★★ 2. 記事本文の挿入 (アイキャッチ画像を記事の先頭に再表示) ★★★
          postContainer.innerHTML = `
            <div class="post-body">
                ${
                  imageUrl
                    ? `<img src="${imageUrl}" alt="${post.title.rendered}" class="full-width-image" style="object-fit: contain; margin-top: 0; margin-bottom: 2em;">`
                    : ""
                }
                ${post.content.rendered}
            </div>`;

          // ★★★ 3. 関連記事の表示処理をキック ★★★
          loadRelatedPosts(post.id);
        })
        .catch(
          (err) =>
            (postContainer.innerHTML = "<p>記事の読み込みに失敗しました。</p>")
        );
    } else {
      postContainer.innerHTML = "<p>記事IDが指定されていません。</p>";
    }
  }

  // --- 関連記事/最新記事の読み込み関数 ---
  function loadRelatedPosts(currentPostId) {
    if (!relatedPostsContainer) return;

    // 最新の3件を画像付きで取得 (現在の記事は除外)
    fetch(`${API_URL_WP}?categories=${BLOG_CATEGORY_ID}&per_page=4&_embed`) // 4件取得し、currentPostIdを除外する
      .then((res) => {
        if (!res.ok) throw new Error("APIレスポンスエラー: " + res.status);
        return res.json();
      })
      .then((posts) => {
        if (!posts || posts.length === 0) return;

        const filteredPosts = posts
          .filter((p) => p.id != currentPostId)
          .slice(0, 3); // 最大3件表示

        relatedPostsContainer.innerHTML = filteredPosts
          .map((post) => {
            const imageUrl =
              post._embedded?.["wp:featuredmedia"]?.[0]?.source_url ||
              "img/placeholder.png";
            return `
              <article class="blog-card">
                <a href="blog-post.ph?id=${post.id}" class="blog-card__link">
                  <figure class="blog-card__image-wrapper">
                    <img src="${imageUrl}" alt="${post.title.rendered}" />
                  </figure>
                  <div class="blog-card__overlay">
                    <h3 class="blog-card__title">${post.title.rendered}</h3>
                  </div>
                </a>
              </article>`;
          })
          .join("");
      })
      .catch((err) => console.error("関連記事の読み込みエラー:", err));
  }
});
