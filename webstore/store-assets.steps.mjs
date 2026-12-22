// 撮影前のスクロール操作。popup は縦に長く 600px で切れるため、見せたい節を先頭へ寄せる。
// 実 Chrome のポップアップでも同じくスクロールして見る UI なので、画像側の加工ではない。
// 固定バー分の余白は popup 側の scroll-padding-top が scrollIntoView に効かせる。
const scrollToSection = (selector) => async ({ page }) => {
  await page.evaluate((sel) => {
    const section = document.querySelector(sel)?.closest("section");
    if (!section) throw new Error(`節が見つかりません: ${sel}`);
    section.scrollIntoView({ block: "start" });
  }, selector);
};

export default {
  "popup-data": scrollToSection("#remove-list"),
  // 期間の選択肢を先頭に寄せる
  "popup-period": scrollToSection("#time-period"),
};
