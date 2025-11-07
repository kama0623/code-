document.addEventListener("DOMContentLoaded", function () {
  // --- 設定 ---
  const REVIEWS_PER_PAGE = 10;

  // --- API URLとコンテナの指定 ---
  const ARCHIVE_API_URL =
    "https://script.google.com/macros/s/AKfycbzfWdKMWXbb9Jygjx7rT6SfOMHG-sWw8-ZRv9Cq2Qm9u90Eww3FhKMzLSoI7N01aqwn/exec?source=archive";

  const archiveContainer = document.getElementById("archive-reviews-container");
  const paginationContainer = document.getElementById("pagination-container");
  const filterControls = document.getElementById("review-filters");

  // --- メッセージ定義 ---
  const ERROR_HTML =
    '<p style="text-align: center; color: #e74c3c;">レビューの読み込みに失敗しました。</p>';
  const LOADING_HTML =
    '<p style="text-align: center; color: #7f8c8d; font-style: italic;">レビューを読み込んでいます...</p>';
  const NO_FILTER_RESULT =
    '<p style="text-align: center; color: #7f8c8d; font-style: italic;">該当するレビューは見つかりませんでした。</p>';
  const NO_REVIEWS_HTML =
    '<p style="text-align: center; color: #7f8c8d; font-style: italic;">まだレビューがありません。</p>';

  let allReviewsData = [];
  let currentFilterData = [];

  // --- 指定されたページのレビューを表示する関数 ---
  function displayPage(page) {
    if (!archiveContainer) return;

    const startIndex = (page - 1) * REVIEWS_PER_PAGE;
    const endIndex = startIndex + REVIEWS_PER_PAGE;
    const reviewsToRender = currentFilterData.slice(startIndex, endIndex);

    renderReviews(reviewsToRender);
    renderPagination(page);

    window.scrollTo(0, 0);
  }

  // --- レビューのHTMLを生成・描画する関数 ---
  function renderReviews(reviews) {
    if (reviews.length === 0) {
      archiveContainer.innerHTML = NO_FILTER_RESULT;
      return;
    }

    const reviewsHtml = reviews
      .map((review, index) => {
        const stars = "★".repeat(review.rating);
        const emptyStars = "☆".repeat(5 - review.rating);

        let tagHtml = "";
        if (review.rating !== 5) {
          tagHtml = '<span class="review-tag">【貴重なご意見】</span>';
        }

        const positionClass =
          index % 2 === 0 ? "timeline-left" : "timeline-right";

        // 日付を読みやすい形式に整形
        const reviewDate = new Date(review.date).toLocaleDateString("ja-JP", {
          year: "numeric",
          month: "long",
          day: "numeric",
        });

        // ★★★ ここで肉球の画像を直接追加 ★★★
        return `
          <div class="review-fruit ${positionClass}">
            <div class="review-fruit__inner">
              <p class="review-date">アップ日： ${reviewDate}</p>

              <h4 class="review-title">
                ${review.name} 様 (${review.service})
              </h4>

              <p class="review-stars">${stars}${emptyStars} ${tagHtml}</p>

              <p class="review-comment">
                ${review.review}
              </p>
            </div>
            <img src="img/pawprint.png" alt="あしあと" class="pawprint-connector">
          </div>
        `;
      })
      .join("");

    archiveContainer.innerHTML = reviewsHtml;
  }

  // --- ページ番号のHTMLを生成・描画する関数 ---
  function renderPagination(currentPage) {
    const totalPages = Math.ceil(currentFilterData.length / REVIEWS_PER_PAGE);
    if (totalPages <= 1 || !paginationContainer) {
      if (paginationContainer) paginationContainer.innerHTML = "";
      return;
    }

    let paginationHtml = "<ul>";

    // 「前へ」ボタン (最初のページでは無効化)
    const prevDisabled = currentPage === 1 ? ' class="disabled"' : "";
    paginationHtml += `<li${prevDisabled}><a href="#" data-page="${
      currentPage - 1
    }">«</a></li>`;

    // ページ番号
    for (let i = 1; i <= totalPages; i++) {
      const activeClass = i === currentPage ? ' class="active"' : "";
      paginationHtml += `<li ${activeClass}><a href="#" data-page="${i}">${i}</a></li>`;
    }

    // 「次へ」ボタン (最後のページでは無効化)
    const nextDisabled = currentPage === totalPages ? ' class="disabled"' : "";
    paginationHtml += `<li${nextDisabled}><a href="#" data-page="${
      currentPage + 1
    }">»</a></li>`;

    paginationHtml += "</ul>";
    paginationContainer.innerHTML = paginationHtml;
  }

  // --- 絞り込みロジック関数 ---
  function applyFilter(filterValue) {
    let filteredReviews = allReviewsData;

    if (filterValue !== "all") {
      filteredReviews = allReviewsData.filter((review) => {
        if (filterValue === "5") {
          return review.rating === 5;
        } else if (filterValue === "low") {
          return review.rating >= 1 && review.rating <= 4;
        } else if (review.service.toLowerCase().includes(filterValue)) {
          return true;
        }
        return false;
      });
    }

    currentFilterData = filteredReviews;
    displayPage(1);
  }

  // --- イベントリスナー設定 ---
  if (filterControls) {
    filterControls.addEventListener("click", (e) => {
      const target = e.target;
      if (target.classList.contains("btn--filter")) {
        filterControls
          .querySelectorAll(".btn--filter")
          .forEach((btn) => btn.classList.remove("active"));
        target.classList.add("active");

        const filterValue = target.dataset.filter;
        applyFilter(filterValue);
      }
    });
  }

  if (paginationContainer) {
    paginationContainer.addEventListener("click", function (e) {
      e.preventDefault();
      if (e.target.tagName === "A" && e.target.dataset.page) {
        const pageNumber = parseInt(e.target.dataset.page, 10);
        // 無効化されたボタンは遷移しない
        if (
          pageNumber > 0 &&
          pageNumber <= Math.ceil(currentFilterData.length / REVIEWS_PER_PAGE)
        ) {
          displayPage(pageNumber);
        }
      }
    });
  }

  // --- メイン処理：APIから全レビューを取得 ---
  if (archiveContainer) {
    archiveContainer.innerHTML = LOADING_HTML;

    fetch(ARCHIVE_API_URL)
      .then((res) => {
        if (!res.ok) throw new Error("APIレスポンスエラー");
        return res.json();
      })
      .then((data) => {
        if (!Array.isArray(data) || data.length === 0) {
          archiveContainer.innerHTML = NO_REVIEWS_HTML;
          return;
        }

        allReviewsData = data;
        currentFilterData = data;
        displayPage(1);
      })
      .catch((err) => {
        console.error("レビューの読み込みエラー:", err);
        archiveContainer.innerHTML = ERROR_HTML;
      });
  }
});
