# 階段紀錄

更新：2026-12-25。開發者：Claude Code。**測試數字都是開發者自測。** Old Siao 於 2026-12-25 告知 v1.1 A、B、C、D 四批 PASS，複驗紀錄未附。

## v1.1 各批

依 `TianJi_ClaudeCode_Release_v1.1.pdf` 分四批進行，前一批獨立複驗 PASS 後才開始下一批。

| 批次 | 狀態 | 紀錄 |
| --- | --- | --- |
| A 內容與因果 | PASS（Old Siao 告知） | [交付報告](review/0.5.0-rc.2/A/README.md) |
| B 讀寫與安全復原 | PASS（Old Siao 告知） | [交付報告](review/0.5.0-rc.2/B/README.md) |
| C 小螢幕與跨引擎 | PASS（Old Siao 告知） | [交付報告](review/0.5.0-rc.2/C/README.md) |
| D 候選交付 | PASS（Old Siao 告知） | [交付報告](review/0.5.0-rc.2/D/README.md) |

以下是 v1.0 的 P0 至 P5 紀錄（RC.1，`37a8600`），數字為當時結果。

## 與執行書流程的差異

執行書第 3 頁規定前一階段經獨立複驗為 PASS，才啟動下一階段。Old Siao 於 2026-12-25 指示「過程有決策全由你決定與開發」，因此 P0 至 P5 連續完成，各階段停在 REVIEW。複驗者可依階段逐一核對；若判 REWORK，後續階段須一併回歸。

P0 至 P5 依 Old Siao 指示以單一提交推送到 `main`。未執行：部署、付費服務、真人試玩。

## 環境

Node 22.22.0、npm 10.9.4、macOS（Darwin 24.6.0、arm64）、Playwright 1.66.1 搭配 Chrome for Testing 161.0.8219.4。套件版本固定在 `package.json` 與鎖檔。TypeScript 選 6.0.3，因 typescript-eslint 8.77 尚不支援 7.x。

## 共同命令結果

於只含專案檔案的乾淨副本執行：

| 命令 | exit | 結果 |
| --- | --- | --- |
| `npm ci` | 0 | 0 vulnerabilities |
| `npm run typecheck` | 0 | |
| `npm run lint` | 0 | 0 warnings |
| `npm run test:unit` | 0 | 88 passed、0 failed、0 skipped |
| `npm run build` | 0 | 與工作目錄的建置逐位元相同 |
| `npm run audit:assets` | 0 | 6 files、4 packages、0 problems |
| `npm run test:e2e` | 0 | 38 passed、0 failed、0 skipped |

## P0　REVIEW

- Baseline：只有一行標題的 README。
- 範圍：專案骨架、選槽外殼、`docs/spec.md`、`docs/oracle.csv`。
- Red：T00 找不到標題「天機・渡川」；固定表測試找不到 `oracle.csv`。Green：各 1 passed。
- 另用不屬於專案的獨立腳本，依第 5 頁規則重算 64 條結局，與第 7 頁零差異。

## P1　REVIEW

- 範圍：`src/domain/chronicle.ts`。
- Red：16 failed（未實作）。Green：17 passed。
- 結局筆數 W16、R19、M19、T10；127 個前綴全數符合。

## P2　REVIEW

- 範圍：`src/content/chapter.ts`、`src/domain/inquiry.ts`、`src/ui/`。
- Red：單元 18 failed，瀏覽器 10 failed。Green：36 與 11 passed。
- 畫面：[桌機終章](evidence/p2-desktop-ending.png)、[手機第三案](evidence/p2-mobile-case03.png)。
- 後續修正：判定理由原本沒有指名方向，補 T09 斷言（4 failed）後修正。

## P3　REVIEW

- 範圍：`src/storage/`、`src/ui/session.ts`、選槽、取代、比較與錯誤提示。
- Red：單元 38 failed，瀏覽器 11 failed。Green：74 與 22 passed。
- 故障前後槽位版本（合成資料）：

| 情境 | 前 | 後 |
| --- | --- | --- |
| 兩分頁同寫 `s1` | revision 2 | 先到者 3；落後者顯示 STALE，重讀後為 3 |
| 交易中止或空間不足 | revision 2、AB | 仍為 2、AB；重試成功後 3 |
| 壞檔 revision 4 | 原樣 | 原樣；玩家確認取代後 5 |
| 匯入六種壞檔 | revision 2 | 仍為 2 |

重現：`npx playwright test p3`。

## P4　REVIEW

- 範圍：`src/offline/`、`vite.config.ts` 的離線外掛、頁尾狀態與更新提示。
- Red：T16、T17、T18（三案）、T20 共 6 failed。T19 三案在 P2 依規格實作後，寫成測試時直接通過，因此另以下節的破壞測試證明有效。
- Green：當時 9 passed。
- 自審發現並修正：儲存期間停用按鈕會使鍵盤焦點遺失。補 T19 焦點案例（failed）後，改由 session 鎖防止重複送出。
- 證據：[1440×900](evidence/p4-1440x900.png)、[360×800](evidence/p4-360x800.png)、[網路請求清單](evidence/p4-requests.txt)。
- 尚未驗證：Safari、iOS、Android 實機、Firefox、螢幕報讀軟體。

## P5　REVIEW

- 範圍：`scripts/audit-assets.ts`、`docs/assets.csv`、候選版與試玩文件。
- Red：單元 13 failed，瀏覽器 3 failed。Green：88 與 3 passed。
- T21 首次失敗是測試輔助函式在畫面載入前計數，修正的是測試等待條件，斷言未放寬。
- T22 以 P4 建置 `tests/fixtures/release-0.4.0` 為前版。

## 破壞測試

在副本逐一改壞程式，13 項都使對應案例失敗：同分改取第一票、回音提早一案、移除提交鎖、64 KiB 差一位元組、移除 revision 比對、交易完成前就回報成功、壞檔當空卷、非模態對話框、縮小觸控區、忽略減少動態設定、接受不完整安裝、忽略其他分頁、未檢查就宣稱離線就緒。

## 給複驗者

- 下一個允許的動作：獨立複驗 P0。
- 執行書第 15 頁要求複驗者至少加做一個獨立反例；上列破壞測試不能取代。
- 回復方式：全部變更在同一個提交內，對該提交執行 `git revert` 即可回到 `148f4b4` 的內容。
