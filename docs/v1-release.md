# 天機 V1.0 上線前驗收

**1.0.0-rc.3 開放線上試玩。正式發布暫緩。** 第 21 階段的完整快照保存在 `archive/phase-21-starwatch`（`f161ecb`）。主線保留同版 v23 存檔和《星渡》番外。前傳《渡川》的獨立版號為 0.6.0-rc.3，更新協定不變。

## 玩家資料

- 首頁「玩冒險」開始正式旅程，「山河別卷」可先看封面。從其他封面也可經「冒險篇章」進入選集。獨立試玩、觀察試走均不寫入正式旅程。
- 會員是本機身分，進度與手記留在該瀏覽器。《照夜行》網頁版另有[雲端存檔](cloud-save.md)，玩家自己登入後才同步旅程，手記和姓名不上傳。沒有登入時，換機、改網址或清除瀏覽器資料前，從「會員中心 → 存檔換機」下載完整備份，選「檢查明文備份」核對地點、任務及三格存檔。檢查只讀檔案格式與進度，不證明檔案來源。需加密時用「加密轉移」，通行碼另存。手記、姓名及三格存檔不隨加密旅程轉移。
- 多分頁衝突或空間不足時，退出戰鬥、關閉對話後按「進度未儲存」匯出記憶體中的旅程。保留另一分頁最新進度的獨立備份後，重開並核對兩份進度再決定匯入哪份。勿直接清除網站資料。
- 《渡川》與《照夜行》分開備份。更舊的 v22 只能讀取對應版本的升級前原檔，請參考[回退說明](realm-candidate.md)。雲端存檔的服務、資料範圍和移除方式也記在[雲端存檔](cloud-save.md)。

## 固定候選包

使用 `.nvmrc` 指定的 Node 和乾淨的測試設定檔，在專案根目錄執行。先跑 `npm ci` 並安裝 Playwright 引擎。失敗時先處理該項。測試用本機隨機埠，不讀寫使用者的信匣。

```sh
set -e
npm run lint
npm run typecheck
npm run test:unit
npm run test:rpg
npm run build
npm run stage:site
npm run test:rpg:e2e
for engine in chromium firefox webkit; do
  TIANJI_ENGINE="$engine" npm run test:site
  TIANJI_ENGINE="$engine" node realm/starwatch.mjs
  npx playwright test --project="$engine" --workers=2
done
```

`stage:site` 先做兩套封測檢查，再在專案外建立新的暫存目錄。`web/` 只含靜態網站，不含離線單檔、本機信匣、憑證、測試資料或授權草稿。保留同層的 `policies.json` 和 `SHA256SUMS.txt`，在該目錄執行 `shasum -a 256 -c SHA256SUMS.txt`。不要直接對外提供暫存目錄。重新建置後重新核對雜湊。

## 素材與試玩證據

1. 用 `npm run --silent rights:draft -- --inventory` 取得全表，按[授權索引](rights/README.md)逐檔核對原始證據、版本與範圍。`npm run audit:release` 和 `npm run audit:rpg -- --release` 都須通過。試玩前先核對內部使用權並取得同意。
2. 把同一網頁版的兩份裝置檢查和五份試走 JSON 存入專案外的空白私人資料夾。[照夜行試走規格](realm-pilot.md)要求 iPhone Safari 和 Android Chrome，五位首次遊玩者至少四位在 900 秒內無提示勝墨狼且首次選對續玩。觀察員另核對慣用手、轉向、補瓷、換獸、進度重開及任務帶路。請另驗千穗原續解水渠與星渡連星續玩。離線單檔有自己的識別碼，勿混用。
3. 前傳另按[三機預試](pilot.md)及[八人試玩](playtest.md)執行，保留原始觀察。把下列空白表複製成同一私人資料夾的 `duchuan.json`。`build` 填 `duchuan/sw.js` 的 VERSION，`devices` 與 `intro` 分別填實機預試、介紹短測是否完成並通過。`players` 是有效樣本數，其後依序是自主完成首案、答對隔代因果、自行續讀、重走不同路徑的人數及遺失進度件數。未知保留 null，不得代填。

```json
{
  "format": "duchuan-review-1",
  "build": null,
  "devices": null,
  "intro": null,
  "players": null,
  "first": null,
  "cause": null,
  "resume": null,
  "replay": null,
  "loss": null
}
```

4. 執行 `npm run release:check -- --evidence "$PRIVATE_BATCH"`，環境變數指向上述八份 JSON 所在目錄。每份上限 2048 位元組。只輸出判定及版本，不印原始紀錄。不帶參數可查缺項。缺資料、混版、代號重複、未達標或公開授權不全時回傳 1 並顯示 HOLD。全部通過僅進入人工複核，無法自動證實真人身分、實機、權利或同意。真人原話、名單與私人憑證一律留在專案外。

## 主機、驗證與回復

- 正式主機、網域及環境仍未指定。先在已授權的封閉環境核對，再由負責人確認正式目標與該次部署。這些指令均不部署。
- 只取 `web/` 內容。依[主機設定](hosting.md)保留 HTTPS、目錄斜線轉址、404 及防嵌入標頭。主站與 `duchuan/` 分別使用 `policies.json` 的 main、duchuan 策略，不能共用同一段 CSP。主站 HTML、art、sound 需要 `no-cache`，WebP、MP3 分別為 `image/webp`、`audio/mpeg`。前傳僅雜湊檔名的 assets 使用長快取，Service Worker 限於前傳目錄。
- 經授權後以 `npm run check:site -- "$SITE_URL"` 比對實際主機的兩個入口、靜態資源及標頭。主站 `api/vault`、`TianJi-RPG.html` 和缺檔皆應回 404。`npm run test:site` 會在本機演練網站根目錄和子路徑，也測試缺圖時的攔截。
- 保留上次核准的整包與配套標頭。若雜湊、存檔或前傳更新檢查失敗，暫停放行，依原授權範圍處理回復。正式回復前確認目標及版本，整包切回後以回復包目錄作為 `check:site` 第二參數重驗。首次發布前沒有已核准的舊站時維持關閉。勿把程式碼封存分支當作已核准的上線包。
