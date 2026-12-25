# Tian Ji
Tian Ji 天機

## 《渡川》首章

繁中 Web 單機章節：三代人、六次選擇、四種結局、兩個存檔槽。無帳號、無後端、無第三方請求，首次載入完成後可離線重開。

目前是 `0.5.0-rc.1` 封閉試玩候選版。工程狀態 REVIEW，試玩狀態 PENDING，對外發布 HOLD，詳見 [docs/release-candidate.md](docs/release-candidate.md)。

### 開始

需要 Node 22.18 以上（專案固定於 [.nvmrc](.nvmrc)）。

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
| `npm run test:e2e` | 以正式建置跑瀏覽器案例，須先 build |
| `npm run audit:assets` | 比對建置檔與 [docs/assets.csv](docs/assets.csv) |

第一次跑瀏覽器案例前，先安裝對應版本的 Chromium：

```bash
npx playwright install chromium
```

### 文件

- [docs/spec.md](docs/spec.md)：本機規格與頁碼來源
- [docs/oracle.csv](docs/oracle.csv)：64 條路徑固定答案
- [docs/trace.md](docs/trace.md)：案例編號對應測試
- [docs/progress.md](docs/progress.md)：各階段交付紀錄
- [docs/playtest.md](docs/playtest.md)：試玩紀錄表（空白）
