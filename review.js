document.addEventListener("DOMContentLoaded", function () {
  // ----------------------------------------------------
  // --- [A] API URL, 共通関数, メッセージ定義 (index.jsから移動/再定義) ---
  // ----------------------------------------------------
  const API_URL_REVIEWS =
    "https://script.google.com/macros/s/AKfycbzfWdKMWXbb9Jygjx7rT6SfOMHG-sWw8-ZRv9Cq2Qm9u90Eww3FhKMzLSoI7N01aqwn/exec"; // ★あなたのAPI URLに置き換えてください

  const REVIEW_ERROR_HTML =
    '<p style="text-align: center; color: #e74c3c;">レビューの読み込みに失敗しました。</p>';
  const NO_REVIEWS_HTML =
    '<p style="text-align: center; color: #7f8c8d; font-style: italic;">現在、新しい飼い主様の声の掲載準備中です。</p>';

  // ----------------------------------------------------
  // --- [B] 飼い主様の声をGoogle Apps Script APIから読み込み ---
  // ----------------------------------------------------
  const reviewsContainer = document.getElementById("reviews-container");

  if (reviewsContainer) {
    fetch(API_URL_REVIEWS)
      .then((res) => {
        if (!res.ok)
          throw new Error("レビューAPIレスポンスエラー: " + res.status);
        return res.json();
      })
      .then((data) => {
        // レビューデータが配列であり、内容があるか確認
        if (!Array.isArray(data) || data.length === 0) {
          reviewsContainer.innerHTML = NO_REVIEWS_HTML;
          return;
        }

        // レビューHTMLを生成
        const reviewsHtml = data
          .map((review) => {
            const stars = "★".repeat(review.rating);
            const emptyStars = "☆".repeat(5 - review.rating);

            return `
              <div style="margin-bottom: 25px; padding-bottom: 15px; border-bottom: 1px solid #ddd; text-align: left;">

                <h4 style="font-size: 1.1em; font-weight: bold; margin-bottom: 8px;">
                  ${review.name} さん
                </h4>

                <p style="font-size: 0.95em; color: #555; margin-bottom: 5px;">
                  ご利用サービス：${review.service}
                </p>

                <p style="font-size: 1em; line-height: 1.6; margin-bottom: 10px;">
                  コメント：${review.review}
                </p>

                <p style="font-size: 1.2em; color: #ff9800;">
                  ${stars}${emptyStars}
                </p>
              </div>
            `;
          })
          .join("");

        reviewsContainer.innerHTML = reviewsHtml;
      })
      .catch((err) => {
        console.error("飼い主様の声の読み込みエラー:", err);
        reviewsContainer.innerHTML = REVIEW_ERROR_HTML;
      });
  }
  // ----------------------------------------------------
  // --- [C] (必要に応じて、レビューの「もっと見る」ポップアップ機能などをここに追加) ---
  // ----------------------------------------------------
});
