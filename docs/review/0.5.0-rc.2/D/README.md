# D 批交付：候選包、雙模式清冊與回復演練

| 欄位 | 內容 |
| --- | --- |
| Batch | D（v1.1 第 21 至 29 頁） |
| Baseline SHA | HEAD `37a86006c1dbad728d42149e0b0b966767823de9`，加上未提交的 A、B、C 批工作目錄（逐檔 SHA-256 清單的雜湊 `3bb7f6e8f98cdf997f521d5e019af8d7fc2f69ee97a0680253a946938232a497`） |
| 前批結論 | Old Siao 於 2026-12-25 告知 C 批 PASS。複驗者與複驗紀錄未附，開發者無從核對 |
| Working-tree changes | 全部未提交、未推送、未部署 |
| Status | 工程 **REVIEW**、試玩 **PENDING**、對外發布 **HOLD** |
| 候選版 | `0.5.0-rc.2`，建置識別 `0.5.0-rc.2-15ef74be48f0` |

**遊戲改了一處：「新版已備妥」的位置。** 它原本插在頁面上方，出現時把按鈕往下推，正在按的那一下會落空。Old Siao 於 2026-12-25 指示這一版就修。現在它放在頁面最後，不推動也不蓋住任何內容。

- 只改了 `src/ui/App.vue` 與 `src/ui/style.css`。文字、存檔格式與執行期依賴都沒有變。
- 沒有新版時，360、1280、1440 px 的開場與修正前逐像素相同。
- 畫面對照：手機[修正前](screens/offer-before-360.png)、[修正後](screens/offer-after-360.png)，桌機[修正前](screens/offer-before-1440.png)、[修正後](screens/offer-after-1440.png)。
- **產物因此和 C 批複驗過的不同**，請複驗者一併看這處改動。修正前的候選包（建置 `461daae764e2`）已作廢，由本包取代。

其餘都是檢查工具、測試、CI 設定與文件。

沒有正式主機、沒有實機結果、沒有真人試玩，也沒有替任何素材核准。

## 交付物

| 項目 | 位置 |
| --- | --- |
| 候選包與清單 | [package/](package/)：zip、來源與逐檔雜湊、鎖檔雜湊、前一可用包 |
| 放行單與待決事項 | [release-candidate.md](../../../release-candidate.md) |
| 主機設定、發布、回復、暫停 | [hosting.md](../../../hosting.md)、[paused.html](../../../paused.html) |
| 公開授權索引（空白） | [rights/](../../../rights/README.md) |
| 實機與試玩表（空白） | [pilot.md](../../../pilot.md)、[playtest.md](../../../playtest.md) |
| CI | [ci.yml](../../../../.github/workflows/ci.yml) |
| RC.1 真實產物 | `tests/fixtures/release-0.5.0-rc.1` 與雜湊清單 |

候選包對應的來源還沒有提交，所以 `manifest.json` 的 `commit` 是空的，以 41 個建置輸入檔的雜湊代替。

## 公開檢查：未通過，維持 HOLD

`npm run audit:release` 結束碼 1，共 15 個問題（[輸出](logs/green-audit-release.txt)）。這是正確結果，不是程式故障。

| 檔案 | 清冊狀態 | 授權 | 公開核准紀錄 |
| --- | --- | --- | --- |
| `index.html` | playtest-only | 未決定 | 無 |
| `sw.js` | playtest-only | 未決定 | 無 |
| `assets/index-*.js` | playtest-only | 未決定 | 無 |
| `assets/index-*.css` | playtest-only | 未決定 | 無 |
| `assets/icon-*.svg` | playtest-only | 未決定 | 無 |

封測檢查 `npm run audit:assets` 仍是 0 個問題。第三方只有 Vue 的四個套件，MIT 聲明都在包內。

## 案例

| Scenario ID | 測試 | 預期與實際 | 起始 |
| --- | --- | --- | --- |
| T23-D1 | [release.test.ts](../../../../tests/unit/release.test.ts) | 第 23 頁四種資料在兩種模式的結果都相符。只改欄位、範圍不符、版本不符、檔案改過、缺證據、授權被撤回都擋下 | 13 案紅燈、3 案原本就成立。「較新的授權取代較早的」是實作後補的，靠破壞測試確認 |
| T23-D2 | 同上 | CI 只有讀取權限、沒有憑證與部署、動作固定到提交、失敗不會被略過 | 紅燈 |
| T17-D5（360、1440 px） | [d.spec.ts](../../../../tests/e2e/d.spec.ts) | 按鈕已按下時提示才出現，所有按鈕原地不動，那一下有效。提示不蓋住內容，1440 × 900 的開場不必捲動就按得到。讀案途中出現也一樣 | 紅燈，三引擎 |
| T20-D1 | [d.spec.ts](../../../../tests/e2e/d.spec.ts) | 套用第 21 頁標頭後，根目錄與子路徑都能遊玩、下載、離線重開，沒有外部請求 | 原本就成立 |
| T20-D2 | 同上 | 別的網站不能嵌入。沒有標頭時確實嵌得進去，作為對照 | 原本就成立（靠標頭） |
| T20-D3 | [host.test.ts](../../../../tests/unit/host.test.ts) | 正確主機通過，12 種錯誤主機各自被指出 | 紅燈 |
| T22-D0 | [d.spec.ts](../../../../tests/e2e/d.spec.ts) | 封存的舊包與雜湊清單一致 | 原本就成立 |
| T22-D1（2 組） | 同上 | RC.1 → 本版 → RC.1 → 本版，兩卷的選擇、舊案與 revision 不變。**本版寫入的進度 RC.1 讀得回來，反向亦然** | 原本就成立 |
| T22-D2 | 同上 | 缺檔的新版不提示，RC.1 可離線。舊分頁開著時不切換 | 原本就成立 |
| T22-D3（升、降） | 同上 | 分步上傳的每一步，新訪客都拿到同一版且能玩，舊玩家不受影響 | 原本就成立 |
| T22-D4 | 同上 | 暫停新訪客後，舊玩家仍能遊玩並下載備份 | 原本就成立（靠說明頁） |

- 「原本就成立」表示遊戲已符合，本批補上證據。這些案例靠破壞測試確認抓得到錯（見下）。
- 紅燈輸出：[清冊與 CI](logs/red-release.txt)、[主機](logs/red-host.txt)、新版提示（[Chromium](logs/red-offer-chromium.txt)、[Firefox](logs/red-offer-firefox.txt)、[WebKit](logs/red-offer-webkit.txt)）。演練中兩卷在每一步的實際紀錄：[drill-records.json](logs/drill-records.json)。
- 64 路離線文字、T20 請求與公開文字沿用 T09-A5、T20 與「Public wording」，已含在全套內。

## 命令

乾淨副本，macOS（Darwin 24.6.0、arm64），Node 22.22.0、npm 11.21.3、Playwright 1.66.1。瀏覽器案例一次只跑一個引擎，2 個 worker。

| Command | Exit | Passed | Failed | Skipped | Retries |
| --- | --- | --- | --- | --- | --- |
| `npm ci` | 0 | | | | |
| `npm run typecheck` | 0 | | | | |
| `npm run lint` | 0 | | | | |
| `npm run test:unit` | 0 | 156 | 0 | 0 | 0 |
| `npm run build`（兩份副本） | 0 | 逐位元相同 | | | |
| `npm run audit:assets` | 0 | 0 problems | | | |
| `npm run audit:release` | **1** | 15 problems | | | |
| `npm audit`（與清冊分開） | 0 | 0 vulnerabilities | | | |
| `npm run measure` | 0 | 在預算內 | | | |
| `npx playwright test --project=chromium --grep T17 --repeat-each=5 --retries=0` | 0 | 25 | 0 | 0 | 0 |
| 同上，`firefox` | 0 | 25 | 0 | 0 | 0 |
| 同上，`webkit` | 0 | 25 | 0 | 0 | 0 |
| `npx playwright test --project=chromium` | 0 | 106 | 0 | 0 | 0 |
| 同上，`firefox` | 0 | 106 | 0 | 0 | 0 |
| 同上，`webkit` | 0 | 106 | 0 | 0 | 0 |

**Linux：** 在 Playwright 官方映像（Ubuntu 24.04、arm64、Node 26.15.1、npm 11.21.3）執行直接取自 `ci.yml` 的步驟，結果如下。

| 工作 | 結果 |
| --- | --- |
| `check`（型別、lint、單元、建置、清冊、Chromium 全套） | 通過。建置檔與 macOS 候選包逐位元相同 |
| `candidate`（三引擎，各 T17 五連跑加全套） | 各 25 + 106 passed |
| `rights` | 結束碼 1，如預期 |

這不等於 GitHub Actions 實跑。GitHub 的 x64 機器、Node 22.22.0 安裝與檔案上傳步驟要等推送後才會執行。

**破壞測試：** 36 種改壞的工具與遊戲，都被對應案例抓到，見 [deliberate-breaks.txt](logs/deliberate-breaks.txt)。

## 效能

模擬 360 × 800 手機，下載 1.6 Mbps、延遲 150 ms、CPU 降為四分之一，每次都用全新的瀏覽器（[原始值](logs/green-measure.txt)）。這是實驗室數字，不代表真人或實機。

| 毫秒 | 1 | 2 | 3 | 4 | 5 | 中位 | 最慢 | 目標 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 可按開始 | 1148 | 865 | 921 | 866 | 861 | 866 | 1148 | 中位 2500 內 |
| 確認至新案顯示 | 127 | 94 | 94 | 77 | 92 | 94 | 127 | 中位 300 內 |

最慢的都是第一次，推測是瀏覽器本身剛從磁碟載入。JS 加 CSS 為 51.8 kB（gzip -9；Vite 顯示 53.0 kB），低於 80 kB。

## 過程中的失敗

每一輪的失敗都保留紀錄，沒有增加重試或放寬條件。

| 輪次 | 失敗 | 查到的原因 | 處理 |
| --- | --- | --- | --- |
| 1 | WebKit T17 一次（[紀錄](logs/round-1-t17x5-webkit.txt)） | 測試工具說分頁已關閉時，WebKit 的 worker 可能還沒忘記它，遊戲因此照規定再請玩家關閉。**這是推定**：自然狀況下 126 次都沒再發生，但暫停該分頁的程序就能重現，畫面與失敗當時相同（[紀錄](logs/closed-tab-lag.txt)） | 測試改成只有畫面仍要求關閉分頁時才再按一次，其他情況都算失敗。最終 18 次都是第一次按就切換，且恰好重載一次 |
| 2 | Firefox T17-C10 一次（[紀錄](logs/round-2-t17x5-firefox.txt)） | 「新版已備妥」出現時把頁面往下推 75 px，會讓進行中的點擊落空。三引擎都能重現（[紀錄](logs/press-lost-to-offer.txt)），失敗當時的畫面也相符 | **產品已修正**（T17-D5）。案例當時改成先等提示出現，現在已還原 |
| 3 | Firefox T17、T17-C10 各一次超過 30 秒（[紀錄](logs/round-3-t17x5-firefox.txt)） | 三引擎同時跑造成過載。同樣的案例單獨跑時每案 4 至 9 秒，同時跑時 7 至 31 秒 | 改為一次一個引擎，這也是 CI 的跑法 |
| Linux 1 | 主機查核 14 案、T22-D3 兩案（[紀錄](logs/linux-round-1-check.txt)） | 測試伺服器綁在 `localhost`，容器內被解析成另一個位址 | 明確綁在 `127.0.0.1` |
| Linux 2 | 公開檢查多出 2 個檔案（[紀錄](logs/linux-round-2-rights.txt)） | 我的測試工具沿用同一個輸出資料夾，混進修正前的舊檔。Linux 建置本身是對的 | 換全新資料夾，公開檢查與三引擎全部重跑。CI 每次都是全新環境 |

## 舊測試的調整

沒有刪除、略過或放寬案例。

| 位置 | 原本 | 現在 |
| --- | --- | --- |
| T17 | 關閉分頁後按一次切換 | 用 `switchAlone`，按鍵次數寫入 `update.json`，重載次數仍須恰為一次 |
| `tests/e2e/server.ts` | 綁 `localhost`，只能放根目錄 | 綁 `127.0.0.1`，可模擬子路徑、標頭與壓縮。原有案例的預設行為不變 |

## 開發者的取捨，請複驗者留意

1. **新版提示移到頁尾後比較不顯眼。** 手機和較矮的桌機視窗要捲到底才看得到。它標記為狀態訊息，報讀軟體是否會念出來還沒有實測。我選擇不打斷遊玩，而不是用浮動視窗，因為浮動視窗會蓋住按鈕。
2. **封測檢查遇到「approved 但缺證據」只提示、不失敗。** 第 23 頁寫「標示待人工核實」，所以結束碼仍為 0。
3. **程式只能確認核准紀錄存在且相符**，不能判斷證據是否成立。
4. **CI 的 `rights` 工作在核准前一定是紅燈**，只有手動啟動時才會執行。
5. **0.4.0 舊包沒有對應的提交**，只能以雜湊識別，不能重建。RC.1 可以由 `37a8600` 重建。
6. **自撰文字，需要人審**：[paused.html](../../../paused.html) 的暫停說明。

## Risk、Rollback、Pending

- Risk：正式主機未定，標頭、快取與壓縮都沒有在真實環境驗證。Safari、手機實機與報讀也未驗。
- Risk：推送後，`ci.yml` 會在 GitHub 自動執行。它只讀取，不部署。
- Risk：npm 11.21.3 會提示 `fsevents` 的安裝腳本尚未列入允許清單。它是 macOS 的選用開發套件，不進入產物。
- Rollback：換回 `tests/fixtures/release-0.5.0-rc.1` 即可，步驟見 [hosting.md](../../../hosting.md)。
- Pending owner decisions：見 [release-candidate.md](../../../release-candidate.md) 的「等 Old Siao 決定」。
- Next allowed action：獨立複驗 D 批。通過後才能做實機預試。發布仍須另外取得 Old Siao 明確同意。

## 交付後的更正

本報告交付時來源尚未提交。2026-12-25 依 Old Siao 指示提交為 `a8556721a0e963a87d2f37befb58558e09e594d6`，由該提交重建的檔案與候選包逐位元相同，並已補進 `manifest.json`。

2026-12-25，Old Siao 告知 D 批 PASS 之後，開發者發現[放行單](../../../release-candidate.md)的逐檔雜湊表仍是已作廢的舊候選包（建置 `461daae764e2`），重建時漏改。候選包、`manifest.json` 與本報告的內容都正確，不受影響。放行單現在直接連到 `manifest.json`，不再另抄一份。

## 推送後的第一次 CI

2026-12-25，GitHub 第一次執行 `check` 時失敗（[紀錄](logs/after-ci/github-run-1.txt)）。Chromium 105 案通過，T18-C7 在 30 秒逾時。**推定是測試工具的問題，不是遊戲。**

- 原因：測試伺服器的 `stop()` 會等所有連線結束。瀏覽器有時預先開一條連線卻沒有用上，收尾就一直等到逾時。
- 證據：
  - 手動留一條這種連線，15 秒仍停不下來。Firefox 25 次造訪有 13 次留下它，正好就是變慢的 13 次（[量測](logs/after-ci/unused-connections.txt)）。
  - 在 T18-C7 放進一條這種連線，錯誤訊息與 GitHub 上的相同，當時遊戲畫面的反應都正確（[紀錄](logs/after-ci/red-forced-unused-connection.txt)）。
- 為何是推定：Chromium 沒有在本機自然重現過同樣的卡住，也沒有取得 GitHub 那次失敗當下的畫面。
- 修正：`tests/e2e/server.ts` 停止時一併關閉連線。新案例 T18-D6 修正前三次都失敗（[紅燈](logs/after-ci/red-stop.txt)），修正後都通過。沒有增加重試、延長時限或略過案例。
- 影響：`src/` 沒有改動，重建的檔案與候選包逐位元相同，候選包與 D 批結論不變。第 3 輪的 Firefox 逾時另有明確的卡住位置，不是這個原因。

修正後整輪重跑，零重試（[紀錄](logs/after-ci/)）：

| 環境 | 結果 |
| --- | --- |
| 單元測試 | 157 passed |
| macOS，三引擎 | 各 25（T17 五連跑）+ 106 passed |
| Linux 容器，`check` 工作，Chromium 與 WebKit 候選工作 | 通過，建置檔與候選包逐位元相同 |
| Linux 容器，Firefox 候選工作 | T17 五連跑 25 passed；全套 105 passed、**1 failed**（T14-B3），見下 |
| `audit:release` | 仍是 15 個問題，維持 HOLD |

GitHub 上的結果要等修正推送後才知道。

### 未解：Linux Firefox 有一次第二分頁載入逾時

T14-B3「再玩一次」在開第二個分頁時，網頁 30 秒沒有載入完成（[紀錄](logs/after-ci/open-linux-candidate-firefox.txt)）。**原因未明，沒有修正。**

- 這一案不使用上面修正的測試伺服器，不是同一個原因。
- 當時電腦記憶體吃緊，但同時執行的其他案例速度正常，所以不能歸因於過載。
- 之後三種方式都沒有重現：
  - 5 個雙分頁案例各 25 次，共 [125 次](logs/after-ci/search-two-tab-cases-x25.txt)。
  - 反覆開第二分頁 [184 次](logs/after-ci/search-second-tab-loop.txt)。
  - Firefox [全套兩次](logs/after-ci/search-full-firefox-x2.txt)，各 106 passed，並開啟追蹤。
- 不能排除是遊戲的問題。若是，玩家會看到第二個分頁打不開，重新整理前無法使用；存檔不受影響，因為那個分頁還沒有開始遊戲。
- 再發生時，請用 `--trace retain-on-failure` 保留證據。
