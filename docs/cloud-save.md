# 《照夜行》雲端存檔

2027-01-01。狀態：**已開放。** 當天照「開通步驟」設定好 Google 和 Cloudflare，用真帳號在電腦和 iPhone 試過後打開。只含《照夜行》網頁版，不含《渡川》和離線單檔。

## 要解決什麼

玩家換手機，或太久沒玩被 Safari 清掉進度時，能自己把進度找回來，不需要記代碼，也不需要找 Old Siao 幫忙。

- **一定要做到：** 不登入照樣能玩。雲端壞掉、斷線或額度用完，都不影響遊戲。
- **不做：** 排行榜、好友、密碼、email 通知、後台查詢玩家。
- **算失敗的情況：** 雲端默默蓋掉玩家的進度，或玩家必須聯絡你才能解決問題。

## 選了哪個做法

| 做法 | 取捨 | 結果 |
| --- | --- | --- |
| **Google 登入，存檔放 Cloudflare** | 全自動，忘記密碼由 Google 處理。你要保管存檔，並做一次性設定 | **採用** |
| 同步碼 | 不用註冊，但弄丟就找不回，會變成你的客服 | 不採用 |
| 存進玩家自己的 Google 雲端硬碟 | 你不用保管資料，但登入約一小時到期，要玩家再按 | 不採用 |
| 手機分享選單 | 最省事，但忘了按就是舊進度 | 不採用 |

## 玩家會看到什麼

入口只放在會員中心，不跳視窗催人登入。

```text
還沒登入                                 已登入
┌──────────────────────────────┐   ┌──────────────────────────────┐
│ 雲端存檔                         │   │ 雲端存檔                         │
│ 換手機時登入同一個帳號，         │   │ 已同步，3 分鐘前。               │
│ 進度就會回來。不登入也能照常玩。 │   │ [ 還原上一份 ]  [ 登出 ]         │
│ [ 使用 Google 帳戶登入 ]         │   │ [ 刪除雲端存檔 ]                 │
│ 會上傳哪些資料　›                │   │ 會上傳哪些資料　›                │
└──────────────────────────────┘   └──────────────────────────────┘

這個帳號沒有存檔                         兩邊都玩過
┌──────────────────────────────┐   ┌──────────────────────────────┐
│ 還沒有存檔                       │   │ 要用哪一份？                     │
│ 這個 Google 帳號裡沒有存檔。     │   │ 這台裝置　　　　雲端             │
│ 以前存過的話，可能是用了別的     │   │ 霧隱澤　　　　　百工城           │
│ 帳號。                           │   │ 勝利 31 次　　　勝利 26 次       │
│ [ 換一個帳號 ]                   │   │ [ 用這台的 ]　　[ 用雲端的 ]     │
│ [ 開始存到這個帳號 ]             │   │ 沒選的那份會留在雲端，可以還原。 │
└──────────────────────────────┘   └──────────────────────────────┘
```

雲端連不上時，狀態改成「雲端暫時連不上，進度仍存在這台裝置」，不跳警告。

## 什麼時候同步

本機自動存檔不變，仍然是主體。本機有變動時，最多每三分鐘上傳一次；切到別的 App 或關掉頁面時再傳一次。沒傳成功就等下次打開再補。已登入的玩家打開網頁，或回到擱置的分頁時，會先看雲端有沒有更新的進度。

| 情況 | 做法 |
| --- | --- |
| 本機沒有進度，雲端有 | 直接載入。瀏覽器清掉進度但登入還在時，打開網頁就會自己回來 |
| 本機有進度，雲端沒有 | 問過「開始存到這個帳號」後上傳 |
| 只有雲端變了 | 先備份本機，再換成雲端的 |
| 只有本機變了 | 上傳 |
| 兩邊都變了 | 讓玩家選，不自動決定 |
| 玩到一半，另一台先上傳了 | 暫停上傳，本機照存，回首頁時再讓玩家選 |
| 從頭啟程、匯入備份、讀取三格存檔 | 照常上傳，但先把雲端原本那份留起來 |
| 獨立試玩 | 不上傳 |
| 在別台按了「刪除雲端存檔」 | 這台停止上傳，不會又把存檔建回來 |
| 登出後換另一個 Google 帳號登入 | 當成第一次登入，不會把前一個帳號的進度直接傳過去 |
| 雲端那份比這個頁面的版本新 | 請玩家重新整理，不載入也不上傳 |
| 登入到期（180 天沒玩） | 提示重新登入，進度留在本機，登入後接著同步 |

「留起來」的舊進度放在雲端，只有一份，留到下一次被取代為止。二選一時沒選的那份也放在這裡，所以不管在哪台裝置，「還原上一份」都是同一份。

## 存什麼，不存什麼

- **上傳：** 劇情、靈獸、裝備、修習、收藏和紀錄。一份約 3 到 6 KB，上限 120 KB。
- **不上傳：** 暱稱、手記、節氣觀察、傳承箋，以及三格手動存檔。這些只留在原本的裝置，被瀏覽器清掉就救不回來，要保留仍用「匯出完整備份」。範圍和現有的「旅途信匣」相同。
- **不收集：** 姓名和 email。登入時只向 Google 要帳號編號，打亂後才存，從資料庫看不出是誰。
- **刪除：** 玩家隨時可以自己刪。兩年沒使用的自動刪除。
- **要老實寫給玩家看的：** 存檔沒有加密到連你都看不到的程度，只是裡面沒有私人文字。

## 怎麼做

- **登入：** 整頁轉到 Google，登入後再轉回來。遊戲頁不載入 Google 的程式，沒按登入的玩家不會連到 Google。
- **伺服器：** `realm/worker.mjs` 一個檔案，不加套件。沿用現在的 Cloudflare Pages，只有 `/api/` 會經過它，其他網頁維持靜態。
- **資料：** D1 資料庫的一張表，第一次有人登入時自動建立。
- **防止蓋掉：** 每份存檔有版本號，上傳時版本對不上就拒絕，由畫面處理。關掉頁面時的最後一次上傳收不到回音，所以伺服器會記住每台裝置最後送到的是哪一版，不會把玩家自己的存檔當成衝突。
- **判斷規則：** `realm/rules.mjs` 的 `cloudStep`。載入前檢查、取代前備份沿用「匯入」的部分，去掉私人文字和「旅途信匣」共用同一段程式。
- **登入維持：** 180 天，有玩就延長。用網頁程式讀不到的安全 cookie，只接受本站送出的寫入。

## 費用

照 2027-01-01 的 Cloudflare 價目計算。免費方案用完時當天暫停同步，**不會扣款**，遊戲照玩。

| 每天玩半小時的人次 | 每月費用 |
| --- | --- |
| 約 7,000 以內，存檔總數約 4 萬人以內 | 0 |
| 20,000 | 約 5 美元（改用付費方案） |
| 100,000 | 約 20 美元 |

Google 登入不收費，不必在 Google 開啟計費。

## 開通步驟

2027-01-01 已全部做完，留著給以後重設時參考。登入、同意條款和密鑰只有你能處理；密鑰直接貼進 Cloudflare，不要貼到對話或任何檔案。

**1. 先發布這一版。** 隱私說明頁會出現在 `https://tianji.oldsiao.com/privacy/`，登入按鈕不會出現。

**2. Google（[console.cloud.google.com](https://console.cloud.google.com/)）**

1. 建一個新專案，名稱填「天機」。
2. 進「Google Auth Platform」→「Branding」。應用程式名稱填「天機」，首頁填 `https://tianji.oldsiao.com/`，隱私權政策填 `https://tianji.oldsiao.com/privacy/`，授權網域填 `oldsiao.com`。**使用者支援電子郵件會顯示給玩家看**，建議先開一個專用的 Google 群組當地址。
3. 「Audience」選「External」，再按「Publish app」，否則只有測試名單能登入。
4. 「Clients」→「Create client」，類型選「Web application」，「Authorized redirect URIs」填 `https://tianji.oldsiao.com/api/back`，一個字都不能差。
5. 留著 Client ID 和 Client secret，下一步要用。

**3. Cloudflare（[dash.cloudflare.com](https://dash.cloudflare.com/)）**

1. 「Storage & Databases」→「D1」→ 建一個資料庫，名稱 `tianji`，地區選亞太。不用建資料表。
2. 「Workers & Pages」→ `tianji` →「Settings」→「Bindings」，在正式環境加一個「D1 database」，變數名稱填 `DB`，選剛才的資料庫。
3. 同一頁的「Variables and Secrets」加三個：

   | 名稱 | 類型 | 內容 |
   | --- | --- | --- |
   | `GOOGLE_ID` | 文字 | Google 的 Client ID |
   | `GOOGLE_SECRET` | 密鑰 | Google 的 Client secret |
   | `CLOUD_KEY` | 密鑰 | 在終端機執行 `openssl rand -base64 48` 得到的一行字 |

   **`CLOUD_KEY` 弄丟或換掉，所有人的雲端存檔都會對不上。** 先存進你的密碼管理工具，再貼上。
4. 到 GitHub 的 Actions 手動執行一次「天機測試站」。設定要重新部署才會生效。

**4. 試用。** 開 `https://tianji.oldsiao.com/?t=1#cloud`，按鈕只在這個網址出現。不要省略 `?t=1`，否則遊戲已經開著的分頁不會重新載入，看不到按鈕。用兩台裝置各走一次登入、換機、還原、刪除，再從 LINE 打開試一次。

**5. 正式打開。** 在「Variables and Secrets」加文字變數 `CLOUD_OPEN`，內容 `yes`，再執行一次「天機測試站」。

**要關掉時：** 拿掉 `CLOUD_OPEN` 會藏起按鈕，已登入的人照常同步。拿掉 `DB` 綁定會整個停用，遊戲照玩，存檔仍留在資料庫。兩者都要重新部署。

## 做不到的事

- 玩家忘記自己用哪個 Google 帳號時，只能提示換一個試試。
- Google 不允許在 App 內建的瀏覽器登入。LINE 可以用按鈕改用外部瀏覽器開啟；Facebook 等只能用文字提示。在 LINE 裡玩出的進度不會跟著過去，要先匯出備份。
- 沒有 Google 帳號的人不能用雲端。Apple 登入需要付費的開發者資格，先不做。
- 登出只影響當下這台裝置，不能從別台遠端登出。
- 沒登入又沒有進度的訪客，打開網頁時會問一次本站「我登入過嗎」。這一次也算進每日額度，不會連到 Google。
- 有人惡意灌爆每日額度時，當天同步會停，遊戲不受影響。

## 做好的標準

1. 甲機玩到卷五，乙機登入同一帳號，就從卷五繼續。
2. 兩機都離線各玩一段再連線，會出現選擇畫面；不管選哪份，另一份都能還原。
3. 清空瀏覽器資料後重新登入，進度回得來。
4. 伺服器整個關掉，遊戲從頭到尾照玩，沒有錯誤視窗。
5. 沒按登入時，瀏覽器沒有任何第三方請求。
6. 上傳內容不含暱稱、手記、節氣觀察和傳承箋。
7. 沒登入、冒用別人編號、超過大小或別的網站送來的寫入，一律拒絕。
8. iPhone、Android 真機和 LINE 內各走一次登入。這項要請你幫忙。

前七項由 `node realm/cloud.mjs` 和 `node --test realm/worker.test.mjs` 自動檢查，用假的 Google 和記憶體裡的資料庫，不連外部服務。`TIANJI_ENGINE=webkit` 或 `firefox` 可換瀏覽器核心，需要電腦上有 `openssl`。

## 給維護的人

- 同步狀態另存在 `tianji.zhaoye.1.cloud`，不在存檔格式裡。登出時清掉。
- `_worker.js` 和 `_routes.json` 由 `realm/pages.mjs` 產生。`_routes.json` 只能含 `/api/*`，額度用完時靜態網站才不受影響。`_headers` 不會套用到伺服器的回應，標頭寫在程式裡。
- `scripts/check-host.ts` 要求正式站的 `/api/vault` 回 404，那是本機信匣的路徑，不要拿來用。
- **真的 Google 接受只要求 `openid`：** 這樣拿不到姓名和 email。Google 文件寫的是「`openid` 之後再加 `profile` 或 `email`」，但 2027-01-01 在正式站實測可以登入。
- **2027-01-01 在正式站實測：** 離開頁面時上傳、清掉本機進度後自動接回、iPhone 玩過後電腦自動接上，以及 LINE 的外部瀏覽器按鈕。
- **還沒在真手機驗證：** Android，以及 iPhone 主畫面圖示開啟時能否登入後轉回。
- Google 選帳號的畫面顯示「oldsiao.com」而不是「天機」，不影響登入。要換成「天機」得通過 Google 的品牌驗證：網域所有權已在 Search Console 確認（`oldsiao.com` 的 `google-site-verification` TXT 紀錄要留著），首頁最下方也放了名稱和隱私說明。這版上線後，到「Branding」按「Verify Branding」，通過後七天內按「Publish branding」。

## 依據

2027-01-01 查閱：[Google 帳號編號](https://developers.google.com/identity/openid-connect/openid-connect)、[同意畫面的聯絡 email](https://support.google.com/cloud/answer/15549049?hl=en)、[禁止內建瀏覽器登入](https://support.google.com/faqs/answer/12284343?hl=en-GB)、[Google 雲端硬碟登入期限](https://developers.google.com/identity/oauth2/web/guides/use-token-model)、[LINE 外部瀏覽器參數](https://developers.line.biz/en/docs/line-login/using-line-url-scheme/)、[Pages Functions 額度](https://developers.cloudflare.com/pages/functions/pricing/)、[Pages 路由](https://developers.cloudflare.com/pages/functions/routing/)、[Pages 標頭](https://developers.cloudflare.com/pages/configuration/headers/)、[D1 額度](https://developers.cloudflare.com/d1/platform/pricing/)、[D1 上限](https://developers.cloudflare.com/d1/platform/limits/)、[Safari 七天清除規則](https://webkit.org/tracking-prevention/)。
