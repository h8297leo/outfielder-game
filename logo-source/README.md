# logo 原始檔

遊戲不會載入這個資料夾，只有要重做圖片時才用得到。需要 Python 的 `pillow`、`numpy`、`scipy`，隊徽另外需要 Node 的 `playwright`。

| 位置 | 內容 |
|---|---|
| `five-logos.png` | 打擊區、本壘板、賽季、球星和野球大追擊總 logo 的原圖 |
| `fire/` | 火球大追擊的原圖和去背程式 `cut.py` |
| `icon/crop.py` | 現在的主畫面圖示：把總 logo 裁成正方形 |
| `icon/make.py` | 舊的圖示排法。`crop.py` 會用到裡面的函式，**不能刪** |
| `teams/` | 12 隊隊徽，圖形和顏色在 `logos.js` |

草皮、紅土和休息室大追擊沒有留原圖，只有根目錄的成品。

## 重做主畫面圖示

```
cd logo-source/icon
mkdir -p out
python3 crop.py ../../logo-main.webp out
```

把 `out/` 裡的圖示複製到根目錄，再把 `index.html` 和 `manifest.webmanifest` 的 `?v=` 加一。

## 重做火球大追擊 logo

```
cd logo-source/fire
python3 -I cut.py original.png ../../logo-fire.webp "" 255
```

## 重做隊徽

字型是 Noto Sans TC，檔案很大，沒有放進 repo，先下載：

```
cd logo-source/teams
mkdir -p fonts && cd fonts
npm pack @expo-google-fonts/noto-sans-tc@0.4.3
tar xzf expo-google-fonts-noto-sans-tc-0.4.3.tgz
cd ..
node r.js
python3 full.py bangka
```

`full.py` 會直接改寫根目錄 `teams/` 裡的隊徽，後面寫隊伍代號就只改那幾隊，不寫就全部重做。12 隊的總覽圖在 `out/all-teams.png`。
