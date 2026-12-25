# C 批交付：小螢幕與跨引擎

| 欄位 | 內容 |
| --- | --- |
| Batch | C（v1.1 第 18 至 20 頁，加第 22 頁的引擎設定） |
| Baseline SHA | HEAD `37a86006c1dbad728d42149e0b0b966767823de9`，加上未提交的 A、B 批工作目錄（逐檔 SHA-256 清單的雜湊 `045d0a0144b753cdbb0fd4a3db3d23b0fa2cf84ea635cf2b3f9bce519b230bf3`） |
| 前批結論 | Old Siao 於 2026-12-25 告知 B 批 PASS。複驗者與複驗紀錄未附，開發者無從核對 |
| Working-tree changes | 全部未提交、未推送、未部署 |
| Status | **REVIEW**，等獨立複驗。開發者不自行核發 PASS |
| 版號 | 仍是工作版 `0.5.0-rc.2`，尚未凍結 |

存檔 schema、章節代號、資料庫名稱、計分規則與執行期依賴都沒有改。

**實機全部待驗。** 以下結果來自 macOS 上 Playwright 1.66.1 的 Chromium 161、Firefox 162 與 WebKit 27.2。Playwright 的 WebKit 不等於 Safari，手機寬度也只是視窗大小。

## F1：T17 在 Firefox 為何失敗

結論是**測試工具判斷錯誤，切版功能本身正常**。

| 階段 | 結果 | 證據 |
| --- | --- | --- |
| 原測（B 批，未改任何檔案） | Firefox 連跑五次，五次都失敗，其中四次得到 `none`、一次是測試同時建置互撞。全套 78／79，只有 T17 失敗 | [五次](logs/f1-1-original-firefox-x5.txt)、[全套](logs/before-firefox.txt) |
| 診斷 | Firefox 六次都在舊 helper 回報 `none` 時，目標版本其實已裝好並等待，提示也已出現。Chromium、WebKit 各兩次回報 `installed` | [診斷](logs/f1-2-diagnosis.txt) |
| 修正後 | 三引擎各連跑五次，零重試，全部通過 | [Firefox](logs/green-t17x5-firefox.txt)、[WebKit](logs/green-t17x5-webkit.txt)、[Chromium](logs/green-t17x5-chromium.txt) |

原因：Firefox 會在 `update()` 回傳之前就裝完，舊 helper 之後才看一次 `installing`，自然是空的。

新的 `updateTo` 先監聽再要求更新，限時 15 秒並清除監聽。身分判定依據是：瀏覽器只在「目前發布的 `sw.js`」與最新 worker 逐位元組不同時才安裝，所以發布檔裡的 VERSION 就是剛裝好、或已在等待的那一版。

- **反例 T17-C1**：舊 helper 對「已經在等待」的版本固定回報 `none`。另一個舊版在等待時，新 helper 不會把它當成這次的目標。
- **開發過程的失敗**：第一版 helper 用快取名稱認版本，全套時在 Firefox 誤把舊 waiting 當成目標（[紀錄](logs/attempt-2-e2e-firefox.txt)）。已改寫，並把該情境固定成 T17-C1 的一步。第一版在三個引擎上都會被它擋下（[紀錄](logs/first-helper-counterexample.txt)）。
- **五段觀察**（A 正常、B 缺檔、B 等待、切至 B、B 斷網重開）共 15 份，在 [f1-3-observations.json](logs/f1-3-observations.json)。
- WebKit 在切版當下重載的頁面，會一直把 worker 標成 `activating`，但它已正常回應請求，下次開啟就是 `activated`。因此最後狀態改在下一次斷網重開時核對。

## 改了什麼

| 行為 | B 批 | 現在 |
| --- | --- | --- |
| 離線副本少一個圖示，斷網重開 | **整份副本被刪光**，再下一次就打不開 | 保留其餘檔案，明說沒有備妥，連線後自動補回 |
| 一卷寫入中，替另一卷選好備份檔 | **檔案被默默丟掉**，沒有任何說明 | 寫完後照常出現確認框 |
| worker 一直不回應 | 永遠停在「還沒備妥」 | 4 秒後顯示「暫時無法確認離線狀態。」，之後有回應仍算數 |
| 按切版沒有回應 | 沒有任何反應 | 說明沒有切換成功，不重載 |
| 在 WebKit 點按鈕開啟對話框，再關閉 | 焦點遺失 | 回到原按鈕 |
| 文字放大 200% 的全圖 | 印記的字溢出印框 | 印記與觸控區一起放大，只在圖框內捲動 |
| 四種離線文字 | 自撰 | 採第 20 頁原文 |
| 備份說明 | 只有換裝置 | 加上「先恢復連線、用原本的瀏覽器、開同一個網址」 |

前兩列是先前批次留下的缺陷。第二列在全套測試時偶發，追查後確認是產品問題，不是測試不穩（[紀錄](logs/attempt-2-e2e-chromium.txt)）。

## 案例

紅燈是最終版測試對 B 批原始碼執行 `c.spec.ts` 與 `p4.spec.ts`。綠燈是對目前版本。每案三引擎各跑一次。

| Scenario ID | 預期 | B 批 | 現在 |
| --- | --- | --- | --- |
| T17 | 缺檔的 B 不提示、A 可離線重開；完整的 B 等玩家；雙分頁不切；切換只重載一次；AB、白鷺、兩印記都在 | 通過（只換 helper） | 通過 |
| T17-C1 | 已在等待的版本認得出來，舊版不會被誤認 | 通過（只換 helper） | 通過 |
| T17-C10 | 切版沒有回應時說明，遲來的回應不打斷遊玩 | 失敗 | 通過 |
| T18-C6 | 下載中、內容被改、完整三種狀態分得開；存檔不受影響 | 失敗（文字） | 通過 |
| T18-C7 | 寫入失敗不影響「離線已就緒」 | 失敗（文字） | 通過 |
| T18-C8 | 缺一個非入口檔時承認、不刪其他檔、連線後修復 | 失敗 | 通過 |
| T18-C9（2 案） | 不回應、抓不到腳本時結束等待；舊副本仍可離線 | 失敗 | 通過 |
| T18-C11 | 網站資料消失後，首頁有說明與匯入，可由外部 JSON 還原 | 失敗（文字） | 通過 |
| T18（原 3 案） | 改核對第 20 頁文字 | 失敗（文字） | 通過 |
| T16 | 斷網三十天後續玩 AABA，終章水歸故道 4/2/0，可匯出 | 通過 | 通過 |
| T13-C12 | 寫入中選的檔案不遺失 | 失敗 | 通過 |
| T19-C1 320 px | 沒有整頁橫捲，代價與按鈕可完整讀取，九個觸控區不重疊 | 通過 | 通過 |
| T19-C1 文字 200% | 同上，且印記的字不溢出 | 失敗 | 通過 |
| T19-C2 | 1440 × 900 左右欄同案，年表不蓋住按鈕，長對話框可捲 | 通過 | 通過 |
| T19-C3 | 用滑鼠開關對話框也會回到原處 | 只有 WebKit 失敗 | 通過 |
| T19-C4 | 只用鍵盤：錯誤檔有說明、選檔還原、讀年表，每站焦點可見 | 通過 | 通過 |
| T19-C5 | 文字對比至少 4.5:1（大字 3:1）；減少動態時痕跡與鐘紋仍在 | 通過 | 通過 |

- 「失敗（文字）」只表示 B 批沒有這段文字，**不代表功能壞掉**。另以 B 批舊文字執行一次，仍失敗的才是行為差異：C8、C9、C10、T18 無 worker、C11，見 [red-old-wording-chromium.txt](logs/red-old-wording-chromium.txt) 等三份。該次在 T13-C12 加入之前執行。
- 首屏座標（字型就緒、捲動位置 0，三引擎）在 [layout.json](logs/layout.json)。360 × 800 時「開始新卷」底邊最多 523 px，03 兩個案名底邊最多 681 px。

## 命令

在只含專案檔案的乾淨副本執行，Node 22.22.0、npm 10.9.4、macOS。

| Command | Exit | Passed | Failed | Skipped | Retries |
| --- | --- | --- | --- | --- | --- |
| `npm ci` | 0 | | | | |
| `npm run typecheck` | 0 | | | | |
| `npm run lint` | 0 | | | | |
| `npm run test:unit` | 0 | 124 | 0 | 0 | 0 |
| `npm run build` | 0 | | | | |
| `npm run audit:assets` | 0 | 0 problems | | | |
| `--project=chromium --grep T17 --repeat-each=5 --retries=0` | 0 | 15 | 0 | 0 | 0 |
| `--project=firefox --grep T17 --repeat-each=5 --retries=0` | 0 | 15 | 0 | 0 | 0 |
| `--project=webkit --grep T17 --repeat-each=5 --retries=0` | 0 | 15 | 0 | 0 | 0 |
| `--project=chromium`（全套） | 0 | 94 | 0 | 0 | 0 |
| `--project=firefox`（全套） | 0 | 94 | 0 | 0 | 0 |
| `--project=webkit`（全套） | 0 | 94 | 0 | 0 | 0 |

- `--project` 各列前面都是 `npx playwright test`。三引擎分開執行，各用自己的副本與埠，每個引擎 2 或 3 個 worker。T17 每次包含三案，所以是 15。
- 這是第三輪完整結果，前兩輪的失敗都留有紀錄。
  - 第一輪：同時跑了太多工作，Firefox 開頭五案逾時（[紀錄](logs/attempt-1-e2e-firefox.txt)），降低負載後不再出現。Chromium 一案是測試 helper 讀到損壞紀錄就出錯（[紀錄](logs/attempt-1-e2e-chromium.txt)），已修。
  - 第二輪：失敗兩案，就是上面的 helper 誤認與選檔遺失，都已修正。
  - 兩輪之間另有一輪因為要改程式而由開發者中止。最後從乾淨安裝全部重跑。
- 原始輸出在 [logs/](logs/)，已移除個人路徑。乾淨副本與工作目錄的建置檔 SHA-256 相同，見 [green-dist.txt](logs/green-dist.txt)。
- JS 加 CSS 為 53.0 kB gzip（Vite 輸出），低於 80 kB 預算。
- 破壞測試：27 種改壞的程式都被對應案例抓到，見 [deliberate-breaks.txt](logs/deliberate-breaks.txt)。

## 舊測試的調整

沒有刪除、略過或放寬案例，也沒有增加重試。

| 位置 | 原本 | 現在 |
| --- | --- | --- |
| `playwright.config.ts` | 只有 Chromium | `chromium`、`firefox`、`webkit` 三個具名專案 |
| T17 | 案例內自行建置 B，看一次 `installing` | 全程只建置一次 B（`build-next.ts`），改用 `updateTo`，加核對版本、快取、載入次數、存檔內容與 B 的離線重開 |
| T16 | 核對六案與匯出內容 | 再加終章名稱與 4/2/0 |
| T18 | 自撰離線文字 | 第 20 頁原文 |
| T19 鍵盤 | 一律按 Tab | 在 macOS 的 WebKit 按 Option+Tab，其他引擎不變 |
| `expectStored` | 讀到損壞紀錄就丟出例外 | 視為尚未符合，繼續等到限時 |

## 畫面

手機寬度（WebKit）：[360 首頁](screens/webkit-360-opening.png)、[360 第 03 案](screens/webkit-360-case03.png)、[390 首頁](screens/webkit-390-opening.png)、[390 第 03 案](screens/webkit-390-case03.png)、[320 全圖](screens/webkit-320-fullmap.png)、[文字 200% 全圖](screens/webkit-text200-fullmap.png)

1440 × 900（Chromium）：[01](screens/desktop-case-01.png)、[03](screens/desktop-case-03.png)、[終章](screens/desktop-ending.png)、[還原預覽](screens/desktop-restore-preview.png)、[寫入失敗](screens/desktop-failed-write.png)

## 待驗

| 項目 | 狀態 |
| --- | --- |
| macOS Safari、iPhone Safari、Android Chrome（第 24 頁） | 未驗，沒有實機結果 |
| VoiceOver、TalkBack 的閱讀順序 | 未驗。只以程式核對標籤、焦點與鍵盤流程 |
| 系統層級的字體放大、直橫轉向、切背景 | 未驗。200% 是在頁面內把字級加倍 |
| WCAG | 只抽查對比、焦點、觸控區與重排，不是符合性認證 |

## 開發者的取捨，請複驗者留意

1. **修復靠定時確認，不靠 `online` 事件。** 實測 Chromium 發得太早，Playwright 的 Firefox 不會發。所以狀態不是「已就緒」時，連線中每 10 秒再確認一次，只補缺的檔案。
2. **遲來的切版回應不重載頁面。** 新版會在背後接手，玩家下次開啟才看到。
3. **第一次下載失敗後，要重新開啟頁面才會再試。** 第 20 頁的文字沒有提到這點，已照原文。
4. **Safari 的 Tab 鍵。** macOS Safari 預設不會停在按鈕上，要按 Option+Tab，或在設定開啟。這是瀏覽器行為，遊戲內沒有說明。
5. **開發者自撰文字，需要人審**：「這次沒有切換成功，進度沒有變動。可以再試一次。」「離線打不開時，先恢復連線，再用原本的瀏覽器開同一個網址。別急著清除網站資料。」

## Risk、Rollback、Pending

- Risk：若入口檔也被瀏覽器清掉，斷網時任何畫面都載不出來，只能復網。說明已寫在備份旁邊。
- Risk：離線修復需要伺服器仍提供同一版檔案。若已換成新版，舊副本會停在「這次沒有備妥」，直到切換新版。
- Risk：工作目錄的 T23 仍可能因 macOS Finder 在 `dist/` 放入 `.DS_Store` 而失敗。乾淨副本沒有這個檔案，稽核規則沒有放寬。
- Rollback：換回前一版建置即可，不需轉換或清除存檔。T22 在三引擎都已重跑 0.4.0 與目前版本的升級和回復。
- Pending owner decisions：第 5 項自撰文字；實機與報讀由誰執行。
- Next allowed action：獨立複驗 C 批。收到 PASS 後才開始 D 批。
