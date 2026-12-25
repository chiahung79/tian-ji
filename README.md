# 天機

《照夜行》是《天機》的單機 RPG。卷一從棲霞村出發，尋回渡鐘的聲音。卷二循著一封遲到百年的信，乘船前往潮音洲。可從「冒險篇章」進入前傳《渡川》，也能獨立使用書院、四閣與本機會員。

## 本機試玩

使用 [.nvmrc](.nvmrc) 的 Node 22.22.0。首次安裝執行 `npm ci`。開發時執行 `npm run dev`，開啟終端機顯示的網址。修改 `realm/` 後重新整理頁面。

```sh
npm run build
npm run preview
```

- 打開 [整站預覽](http://127.0.0.1:4174/) 玩兩個篇章。預覽僅開放本機連線，網址固定以便下次繼續遊玩。
- `realm/dist/` 是整站，`realm/dist/duchuan/` 含原有《渡川》建置。需離線單檔時，用瀏覽器開啟 `realm/dist/TianJi-RPG.html`，包含《照夜行》、書院和本機會員，不含《渡川》。
- 《照夜行》網頁版首次載入後在本機執行，重新開啟仍需預覽伺服器。只有《渡川》正式建置會安裝 Service Worker。兩篇皆無遠端帳號、第三方請求或雲端同步。

### 潮音洲・卷二

- [直接預覽卷二](http://127.0.0.1:4174/#tide)。未完成卷一時，選「試玩卷二」再選一種鐘聲。這段體驗只存在記憶體，回首頁或重新載入即結束，不會覆蓋正篇。想保存進度，請選卷一開始或延續正篇。
- 正篇敲響渡鐘後，從村東南搭船。卷一的結局會改變青禾的線索、機關順序或五行鎖的起手式。左上任務會帶路。兩道機關各自完成後保存進度。
- 到傳承書院的五行篇練習相生、相剋。十題都答對可得一顆潮珠，對戰五行鎖時起始靈力加一。課程參考[臺師大《華文絮語》五行教案](https://mtc.ntnu.edu.tw/upload_files/ebook/pdf/103.pdf#page=24)，遊戲中的封印與招式為創作。
- 在北方月門破鎖後，先到行囊匯出備份，再往歸潮盤作決定，能回到抉擇前體驗另一個結局。若要在同一個檔案收齊兩枚印記，請完成一個結局後重玩正篇。匯入舊備份會取代目前進度。
- 在靈獸閣選擇同行夥伴，每階一珠，最高三階。小白減傷、墨狼加強破招、澄瀾提高合擊傷害。勝戰、完成採藥、完成追螢、修完五行和島上三處拾珠都能獲得潮珠。可重戰取得更多。
- 藏經閣的八個卦象各有一張「傳承箋」。可寫下最多 42 字的體會，從會員中心繼續編輯。下載的 1200 × 900 PNG 只帶卦象、解說與這一則箋文，暱稱與遊記不會印在圖上。
- 山海誌提供三地圖導覽與收集進度。會員中心可追蹤主線，檢視七枚旅人印記並佩戴或卸下稱號。

### 遊玩與傳承

| 入口 | 玩法 |
| --- | --- |
| 啟程入谷 | 滑鼠或觸控點擊地面和人物，用方向鍵或 WASD 行走，E 或空白鍵互動，M 開輿圖，Esc 開選單。手機可用搖桿。點左上任務可自動尋路。 |
| 戰鬥 | 觀察墨狼的架勢，按 1 到 6 或點招式。破招累積靈力，兩格可發動合擊。可撤離與重試。 |
| 傳承書院 | 三課學習陰陽與取象。完成可得「靜心」。八卦試煉可逐題點亮八印。 |
| 觀命閣、藏經閣 | 操作三爻鏡，查閱八卦、收藏條目。遊戲解印、戰鬥效果與傳說為創作。 |
| 靈獸閣 | 救出小白後選擇結繩、入林追螢。完成卷一並點亮八印後可邀墨狼同行，卷二結局後可邀潮龍澄瀾。 |
| 悟道閣 | 記錄旅途、保存手記，追查三處拓印裡的《渡川》手札。 |
| 會員中心 | 編輯本機旅人稱號與頭像、檢視修習與收藏、備份或匯入 JSON。 |

### 資料與檔案

《照夜行》使用 localStorage 的 `tianji.zhaoye.1`，格式為 schema 4，可讀取 schema 1 至 3 的旅人檔。舊版程式無法讀取新版進度。每次停步或完成事件時記錄，戰鬥中斷會回到開戰前。重玩保留會員暱稱、頭像、修習、試煉、收藏、傳承箋、手記及卷二結局印記。會重設故事、拓印、靈獸養成及佩戴中的稱號。偵測到其他分頁寫入或檔案異常時，會停止覆寫，請先匯出並避免同時遊玩。備份包含手記，請勿填入敏感資料。

《渡川》仍使用 IndexedDB 的 `tianji-duchuan` 雙卷存檔。兩篇備份不通用。瀏覽器、主機名、連接埠或單檔路徑不同，都可能讀到不同進度。換環境前請先匯出。

- `realm/rules.mjs` 處理地形、尋路、試煉、戰鬥與存檔檢核。`realm/game.mjs` 處理互動、敘事、畫面及本機讀寫。
- `realm/shell.html`、`realm/realm.css` 與 `realm/art/` 由 `realm/assemble.mjs` 組成獨立頁面。卷一圖像與基礎冒險來自專案提供的 TianJi-RPG.zip。潮音洲與澄瀾為卷二生成的原創圖像，出處登記於 [新素材清冊](realm/assets.csv)。
- 現階段僅限本機試玩。兩份素材清冊分開查核，授權均待確認。以下候選版與主機文件適用於《渡川》。

## 《渡川》前傳

繁中 Web 單機章節：三代人、六次選擇、四種結局、兩個存檔槽。無帳號、無後端、無第三方請求，首次載入完成後可離線重開。

目前的候選版是 [0.5.0-rc.2](docs/release-candidate.md)。工程狀態 PASS（Old Siao 告知），試玩狀態 PENDING，對外發布 HOLD，進度見 [docs/progress.md](docs/progress.md)。

單獨開發《渡川》用 `npm run dev:classic`，建置後用 `npm run preview:classic` 開啟 http://localhost:4173 。候選包使用 Node 22.22.0 與 npm 11.21.3 建置。

## 驗證

| 指令 | 用途 |
| --- | --- |
| `npm run typecheck` | strict 型別檢查 |
| `npm run lint` | ESLint，含 `src/domain`、`src/content`、`src/storage` 的禁止依賴 |
| `npm run test:rpg` | 《照夜行》規則、養成、存檔與版本轉換 |
| `npm run test:rpg:e2e` | 建置後以 Chromium 驗證單檔兩卷旅程、五種結局、試玩隔離、開發與預覽站觸控及篇章切換 |
| `npm run audit:rpg` | 檢查兩個新入口、圖片及《渡川》副本。加上 `-- --release` 核對新版公開授權 |
| `npm run test:unit` | 《渡川》規則、內容、備份格式、清冊 |
| `npm run build` | 產生整站、離線單檔與《渡川》正式建置 |
| `npm run test:e2e` | 以正式建置在 Chromium、Firefox、WebKit 各跑一次《渡川》瀏覽器案例，須先 build |
| `npm run audit:assets` | 《渡川》封測檢查：比對建置檔與 [docs/assets.csv](docs/assets.csv) |
| `npm run audit:release` | 《渡川》公開檢查：另外核對 [docs/rights](docs/rights/README.md) 的授權。核准前會失敗 |
| `npm run measure` | 在模擬手機冷啟五次，量測開始與確認的時間 |
| `npm run check:host -- <網址>` | 比對主機實際回應與 `dist/`，只讀取 |

第一次跑瀏覽器案例前，先安裝對應版本的三個引擎：

```bash
npx playwright install chromium firefox webkit
```

只跑一個引擎：

```bash
npx playwright test --project=chromium
```

候選驗收請一次只跑一個引擎、2 個 worker。同時跑多個引擎會讓機器過載，Firefox 的更新案例會超過 30 秒而失敗。

Playwright 的 WebKit 不等於 Safari，三引擎通過也不能代替實機驗收。

### 文件

- [docs/spec.md](docs/spec.md)：本機規格與頁碼來源
- [docs/oracle.csv](docs/oracle.csv)：64 條路徑固定答案
- [docs/trace.md](docs/trace.md)：案例編號對應測試
- [docs/progress.md](docs/progress.md)：各階段交付紀錄
- [docs/release-candidate.md](docs/release-candidate.md)：候選包、放行單與待決事項
- [docs/hosting.md](docs/hosting.md)：主機設定、發布、回復與暫停
- [docs/rights](docs/rights/README.md)：公開授權索引（空白）
- [docs/pilot.md](docs/pilot.md)：三台實機預試表（空白）
- [docs/playtest.md](docs/playtest.md)：試玩紀錄表（空白）
