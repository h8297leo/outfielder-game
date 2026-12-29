# 野球大追擊

第一人稱 3D 卡通風的棒球遊戲。賽季模式（12 隊、30 場例行賽加季後賽）和積分模式。積分模式有六種玩法：火球大追擊（投手）、打擊區大追擊（打者）、本壘板大追擊（捕手）、草皮大追擊（外野）、紅土大追擊（內野）、休息室大追擊（清空板凳）。

遊玩：https://h8297leo.github.io/outfielder-game/

不需要建置。`index.html` 是主程式和外野、內野守備，`dugout.js` 是休息室和打架，`duel.js` 是打者、捕手和投手，`season.js` 是賽季（隊名、賽程、獎勵、商店、存檔），`parks.js` 是 12 支電腦球隊的主場外觀（打客場時才出現），`coach.js` 是積分模式的新手教學（步驟和說明文字在最上面的 `LES`）。可以調整的數值都在 `dugout.js`、`duel.js`、`season.js` 最上面的 `CFG`。

換圖只要換同名檔案：`teams/` 放 12 支電腦球隊的隊徽，`名稱.png` 用在戰績表，`名稱-name.png` 用在對戰畫面。

一起開發前先讀 [CLAUDE.md](CLAUDE.md)（合作方式、程式結構、發布）和 [docs/design.md](docs/design.md)（遊戲規則與設計決定）。logo 原始檔在 `logo-source/`。
