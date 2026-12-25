# 候選版 0.5.0-rc.1

| 狀態 | 值 | 由誰決定 |
| --- | --- | --- |
| 工程驗收 | REVIEW | 獨立複驗者 |
| 試玩 | PENDING | 真人試玩結果 |
| 對外發布 | HOLD | Old Siao |

## 重現建置

Node 22.22.0，於專案根目錄執行 `npm ci` 後 `npm run build`。乾淨副本與工作目錄的 `dist/` 逐位元相同：

| 檔案 | SHA-256 |
| --- | --- |
| `index.html` | `4d0ebd9ed0e4ee56f6501c61a095e52519ae2a612cbd59df70f400f24edfb817` |
| `sw.js` | `e1b4bd66a4218c439acca2b526f8cfdd6df25b1f0d69005e5709e486d745f8f8` |
| `assets/index-CPtuniHs.js` | `c6e76d5e1cb7479448b33cba5bbed0b5fa56c98e3dc5b982ffec69eac8c04a43` |
| `assets/index-BaUt97uj.css` | `a908c194ca0c637ddec84483847d521ec11865ef9b97f7e329065457fcab5f41` |
| `assets/icon-GbH6DxvT.svg` | `eb9874cb5152b489d24cbf47ceb020362a09b4224dbd53ffc845b296b38cdbd8` |
| `licenses.json` | `a8abd454c0eb1742129dbb751b10c3e00cf2a72c74bc005a5128104550b274f9` |

## 版本變更

- 0.4.0（P4 建置，封存於 `tests/fixtures/release-0.4.0`）：完整章節、兩槽存檔、備份還原、離線重開。
- 0.5.0-rc.1：儲存期間與失敗重試後保留鍵盤焦點；加入素材清冊稽核與回復演練。存檔格式不變。

## 存檔格式

瀏覽器 IndexedDB `tianji-duchuan`，物件庫 `slots`，鍵 `s1`、`s2`。內容為備份欄位加上 `revision`。

備份 JSON：`schema: 1`、`chapter: "duchuan-v1"`、`moves`、`inquiry`（匯入時可省略）。上限 64 KiB，未列欄位一律拒絕。日後改格式須另寫版本遷移與舊檔測試。

## 更新與回復

1. 新舊版都以整個 `dist/` 目錄替換。`sw.js` 與 `index.html` 應以 `Cache-Control: no-cache` 提供。
2. 新版所有檔案通過雜湊驗證後才提示玩家。缺檔、竄改或主機改寫 HTML 都會使安裝失敗，舊版繼續服務。
3. 玩家按「切換到新版」才會重載；同站還有其他《渡川》分頁時不切換。
4. 回復前版的步驟相同，把前版 `dist/` 放回去即可。T22 已演練 0.4.0 → 0.5.0-rc.1 → 0.4.0，AB 與已完成兩份樣本都能重播。
5. `src/offline/sw.js` 的 `STATUS`、`SWITCH` 訊息由新舊版本互相使用，不可任意更改。

## 已知限制

- 只在 macOS 的 Chromium 161 驗證。Safari、Firefox、手機實機、螢幕報讀軟體皆未驗證。
- 「三十天後離線續玩」以可控時鐘驗證，瀏覽器在空間不足時仍可能清除資料。Safari 對久未使用的網站有自動清除機制，發布前須實機確認。
- 需要 HTTPS 或 localhost，否則瀏覽器不提供離線功能。
- 字型採系統內建宋體與楷體。沒有楷體的裝置會改用宋體，外觀略有差異。
- 主機若在 HTML 注入分析碼或改寫內容，離線安裝會失敗，這是刻意的保護。

## 必須由人確認

- [ ] 專案程式、文案、圖形的對外授權（repo 目前沒有 LICENSE）
- [ ] 「天機」「渡川」的品牌與商標檢索
- [ ] 分級、服務條款、日誌與資料保存、客服、停運方案
- [ ] 目標主機的快取標頭、壓縮與 HTML 改寫設定
- [ ] Safari、iOS、Android 實機與報讀軟體
- [ ] 八位新玩家試玩，見 [playtest.md](playtest.md)
- [ ] 若日後收費：交易、解除權、退款、稅務
