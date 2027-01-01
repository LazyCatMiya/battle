# 璃花 · 朧月之戰

可直接在瀏覽器遊玩的三連戰小遊戲。

GitHub Pages：https://lazycatmiya.github.io/battle/

## 本機遊玩與單檔版

直接開啟 `index.html` 即可遊玩。請把 `game-assets/` 和 `index.html` 放在同一層。網頁會先載入新手關卡的素材，再於背景準備後續場景。配樂在需要播放時才載入。

如需只分享一個離線檔案，執行 `node build-portable.cjs portable.html`，再開啟產生的 HTML。這會把原始素材嵌回檔案，單檔版會比網頁版大。
