# 主機設定、發布與回復

這是交給發布者的操作規格，依據 v1.1 第 21、26 頁。**目前沒有選定主機，以下設定沒有套用在任何正式環境。** 正式主機、網域、發布與線上回復都要 Old Siao 明確授權。

## 測試站更新

`tianji.oldsiao.com` 使用 Cloudflare Pages 專案 `tianji`。`.github/workflows/playtest.yml` 只在主專案 main 分支推送網站相關變更或手動啟動時執行。啟用前需在 GitHub Actions 設定 `CLOUDFLARE_ACCOUNT_ID` 和 `CLOUDFLARE_API_TOKEN`，使用有 Pages 編輯權的專用令牌。一般 CI `ci.yml` 維持唯讀。

部署前先以 Chromium 跑完兩套遊戲的瀏覽器測試，未通過就不上傳。接著單元與規則測試、建置及兩套公開授權檢查都通過後，`node realm/pages.mjs` 產生測試站目錄，加入分區安全標頭、禁止索引及 404 頁面。若內容改動導致雜湊不符，先核對對應檔案的核准紀錄。測試站另帶一個只處理 `/api/` 的小伺服器，用途和開通方式見[雲端存檔](cloud-save.md)，沒有設定時它只回答「未開放」。上傳後以 `npm run check:site -- https://tianji.oldsiao.com/` 核對網站。正式上線另依[驗收規格](v1-release.md)辦理。

## 主機要做到的事

| 項目 | 設定 |
| --- | --- |
| 來源 | 固定的 HTTPS 網域與路徑。放在子路徑時，沒有結尾斜線的網址要轉址到有斜線的 |
| 找不到檔案 | 回 404，不可回首頁 |
| `./`、`sw.js`、`licenses.json` | `Cache-Control: no-cache` |
| `assets/` 內的檔案，以及主站 `art/` 的圖片（網址帶 `?v=` 內容雜湊） | `Cache-Control: public, max-age=31536000, immutable` |
| MIME 類型 | HTML `text/html`、JS `text/javascript`、CSS `text/css`、SVG `image/svg+xml`、JSON `application/json` |
| 內容 | 關閉自動插入程式碼、HTML 改寫、外部字型與統計。可以壓縮，解壓後必須與建置逐位元相同 |

每個回應都加上這三個標頭（CSP 是一整行）：

```
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
```

若通路需要把遊戲嵌在別的網站，要另外核准實際來源，再修改 `frame-ancestors`。

**預覽與正式必須用不同網域。** 同一網域下的兩個子路徑會共用存檔，也會互相清掉離線副本。更換正式網域前，先提供玩家備份與匯入說明，因為存檔不會跟著搬。

## 怎麼查核

在存有同一份 `dist/` 的電腦執行，只讀取、不修改主機：

```bash
npm run check:host -- https://example.test/duchuan/
```

它會逐檔比對內容、狀態、類型、快取與標頭，並確認不存在的檔案回 404。輸出就是當時的標頭紀錄，請存檔。結束碼 0 才算通過。

## 發布

1. **凍結。** 封存 `dist/`、來源提交、鎖檔、逐檔雜湊、前一個可用包與核准紀錄。`npm run audit:release` 必須通過。
2. **預演。** 在隔離的 HTTPS 來源切換兩個版本，包含缺檔的新版、完整的新版與開著的舊分頁。
3. **上傳。** 優先用整包原子切換。平台只能分步時，順序固定：
   1. `assets/`，保留前版檔案
   2. `index.html` 與 `licenses.json`
   3. `sw.js`
4. **驗證。** 執行查核指令，再用新瀏覽器與原有分頁各走一次開始、續讀、離線與匯出。

出現缺檔、版本混用、自動重載或進度讀不到，就立刻停止並回復。不可要求玩家清除網站資料。

## 回復

1. 把前一個可用包依同樣順序放回去：`assets/`、`index.html` 與 `licenses.json`、`sw.js`。
2. 用前一包的資料夾查核：`npm run check:host -- https://example.test/duchuan/ tests/fixtures/release-0.5.0-rc.1`
3. 驗證新舊分頁、兩卷與手動切換。
4. 通知玩家。已有離線副本的玩家要按頁面最下方的「切換到新版」才會換回，不會即時生效。

存檔格式沒有改變，不需要轉換。日後若改 schema，這份程序不適用，要另立遷移或撤回方案。

## 沒有前一個公開版時：暫停新訪客

第一次公開後若必須撤下，又沒有舊版可退：

1. 把目前的 `index.html` 複製一份為 `resume.html`。
2. 用 [paused.html](paused.html) 取代 `index.html`。
3. `assets/` 與 `sw.js` 原封不動。

新訪客只看到暫停說明。已有離線副本的玩家照常遊玩，副本遺失的玩家從說明頁的連結進入，仍可讀取並下載備份。說明頁文字是開發者自撰，需要審稿。

若停止原因是**存檔會受損**，不要用這個方法，因為舊玩家仍會執行同一份程式。請改為修正後發布新版。
