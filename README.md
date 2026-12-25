# Tian Ji
Tian Ji 天機

## 《渡川》首章

繁中 Web 單機章節：三代人、六次選擇、四種結局、兩個存檔槽。無帳號、無後端、無第三方請求，首次載入完成後可離線重開。

目前的候選版是 [0.5.0-rc.2](docs/release-candidate.md)。工程狀態 PASS（Old Siao 告知），試玩狀態 PENDING，對外發布 HOLD，進度見 [docs/progress.md](docs/progress.md)。

### 開始

需要 Node 22.18 以上（專案固定於 [.nvmrc](.nvmrc)）。候選包用 Node 22.22.0 與 npm 11.21.3 建置。

```bash
npm ci
```

```bash
npm run dev
```

離線功能只存在於正式建置，用以下指令查看，開啟 http://localhost:4173 ：

```bash
npm run build
```

```bash
npm run preview
```

### 驗證

| 指令 | 用途 |
| --- | --- |
| `npm run typecheck` | strict 型別檢查 |
| `npm run lint` | ESLint，含 `src/domain`、`src/content`、`src/storage` 的禁止依賴 |
| `npm run test:unit` | 規則、內容、備份格式、清冊 |
| `npm run build` | 正式建置與 Service Worker |
| `npm run test:e2e` | 以正式建置在 Chromium、Firefox、WebKit 各跑一次瀏覽器案例，須先 build |
| `npm run audit:assets` | 封測檢查：比對建置檔與 [docs/assets.csv](docs/assets.csv) |
| `npm run audit:release` | 公開檢查：另外核對 [docs/rights](docs/rights/README.md) 的授權。核准前會失敗 |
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
