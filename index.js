document.addEventListener("DOMContentLoaded", function () {
  // ----------------------------------------------------
  // --- [Z] 9周年記念ポップアップの表示・非表示制御 (CSS対応済み) ---
  // ----------------------------------------------------
  const popupOverlay = document.getElementById("anniversary-popup");
  const closeButton = document.getElementById("anniversary-close-btn");
  // LocalStorageキー。一度閉じたら再表示しないためのフラグ。
  const popupKey = "anniversaryPopupClosed_9th";

  // ポップアップ要素とボタンが存在し、かつLocal Storageにフラグがない場合のみ実行
  if (popupOverlay && closeButton && !localStorage.getItem(popupKey)) {
    // ページ読み込み時にポップアップを表示する
    popupOverlay.classList.add("is-visible");
    // メインコンテンツのスクロールを一時的に禁止
    document.body.style.overflow = "hidden";

    // 閉じるボタンがクリックされた時の処理
    closeButton.addEventListener("click", () => {
      // ポップアップを非表示にする
      popupOverlay.classList.remove("is-visible");
      // スクロール禁止を解除
      document.body.style.overflow = "";

      // LocalStorageにフラグをセットして、次回以降は表示しないようにする
      localStorage.setItem(popupKey, "true");
    });
  }

  // ----------------------------------------------------
  // --- [A] スクロールでふわっと表示 (500ミリ秒遅延) ---
  // ----------------------------------------------------
  const serviceItems = document.querySelectorAll(".service-grid__item");
  const DELAY_MS = 500;

  const itemsObserver = new IntersectionObserver(
    function (entries, observer) {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // 要素が画面に入ったら、指定時間待ってからクラスを付与
          setTimeout(() => {
            entry.target
              .querySelector(".service-grid__overlay")
              .classList.add("is-active");
          }, DELAY_MS);

          // 一度アニメーションが始まるようにしたら、監視を終了
          observer.unobserve(entry.target);
        }
      });
    },
    {
      root: null,
      rootMargin: "0px",
      threshold: 0.1,
    }
  );

  serviceItems.forEach((item) => {
    itemsObserver.observe(item);
  });

  // ----------------------------------------------------
  // --- [B] ナビゲーション背景色の動的な変更 (main進入時) ---
  // ----------------------------------------------------
  /*
  // この機能は common.jsのis-scrolledと競合するため、コメントアウトまたは削除します
  const mainElement = document.querySelector("main");
  const navElement = document.querySelector(".global-nav");
  if (mainElement && navElement) {
    // ... (Intersection Observerのコード) ...
  }
  */
});
