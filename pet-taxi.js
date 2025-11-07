document.addEventListener("DOMContentLoaded", function () {
  // --- タクシープランのアコーディオン機能 ---
  const taxiPlanItems = document.querySelectorAll(".taxi-plan__item");
  if (taxiPlanItems.length > 0) {
    taxiPlanItems.forEach((item) => {
      const header = item.querySelector(".taxi-plan__header");
      if (header) {
        header.addEventListener("click", () => {
          taxiPlanItems.forEach((otherItem) => {
            if (otherItem !== item) {
              otherItem.classList.remove("taxi-plan__item--is-active");
            }
          });
          item.classList.toggle("taxi-plan__item--is-active");
        });
      }
    });
  }
});
