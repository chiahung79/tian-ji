# 照夜行・穗燈 20-rc.2

本機封閉試玩。此編號指《照夜行》候選版，《渡川》維持 0.5.0-rc.2。網頁建置識別碼為 `ab8f646df85d66fc`，離線單檔為 `ab57d554ae9c294d`。請分開記錄兩者的試走結果。建置識別碼供遊戲內辨認，全站比對須另存所有檔案的 SHA-256。

## 重現驗收

依 README 準備 Node 和本機 Playwright。以下在專案根目錄執行，使用新的暫存資料夾與瀏覽器設定檔。舊版取自第十九階段的 Git 提交。產出離線程式只需該版的 realm 原始碼。

```sh
set -e
V="$(mktemp -d)"
export V
mkdir "$V/prior"
git archive 4c7e54d realm | tar -xf - -C "$V/prior"
node --input-type=module <<'JS'
import {writeFileSync} from 'node:fs'
const root=process.env.V+'/prior/realm'
const {assemble}=await import(root+'/assemble.mjs')
writeFileSync(root+'/before.html',assemble(''))
JS
npm run lint
npm run typecheck
npm run test:unit
npm run test:rpg
npm run build
npm run audit:assets
npm run audit:rpg
find realm/dist -type f -print | LC_ALL=C sort | xargs shasum -a 256 > "$V/dist.sha"
for engine in webkit firefox chromium; do
  TIANJI_PRIOR="$V/prior/realm/before.html" TIANJI_SHOTS="$V/$engine" TIANJI_ENGINE="$engine" node realm/harvest.mjs
  npx playwright test --project="$engine" --workers=2
done
TIANJI_SHOTS="$V/full" npm run test:rpg:e2e
shasum -a 256 -c "$V/dist.sha"
```

- 新篇逐一檢查六種視窗下的首頁、渠片和戰鬥控制，另走試玩隔離、書院與出處、三渠、途中重載、分洪、換獸、三個結局、決堤超時與重試、離場、還原與重玩。正篇全流程以 Chromium 跑，前傳跑三種引擎。
- 版本演練在同一個合成旅途放入 v20 備份與 v21 自動存檔。新版第一次寫回後檢查兩份原檔，另用真正的舊版匯入匯出的 v21，重開確認能從回音殿續玩。新版再以手動欄位回到入村前，從讀檔前備份還原通關狀態。
- 對照第二次建置的檔案清單與雜湊。程式或素材若有調整，須重新核對受影響的項目，避免套用前一版的通過紀錄。

## 玩家想回到舊版時

1. 在新版「會員中心 → 存檔與備份」先匯出完整備份，再另存對應的「升級前原檔」。完整備份不含舊版原檔或讀檔前備份。若同版原檔有衝突，保留現有檔案並先匯出，勿清除網站資料。
2. 在獨立瀏覽器設定檔中開啟舊版單檔，匯入 v21 原檔，核對地點與進度後再確認。不要在使用中的新版網址覆蓋檔案。舊版無法讀取 v22 或承接升級後新增的進度。沒有升級前原檔時，請保留新版繼續玩。
3. 返回原來的瀏覽器及網址可繼續新版。需要復原時再匯入第一步的新版備份。離線路徑、瀏覽器與預覽網址可能各有自己的資料。兩個篇章的存檔相互獨立。

## 公開判定

**暫緩公開。** 目前沒有 [實機與五位新手紀錄](realm-pilot.md)，不能以模擬觸控代替 iPhone Safari 和 Android Chrome。請一併驗證千穗原直橫切換、續解水渠、分洪和換獸，另以同一建置檢查五人中至少四人能在 15 分鐘內無提示勝墨狼並找到繼續旅途。

[授權索引](rights/README.md) 已登記 RC3 的免費靜態網站使用範圍。公開前分別執行 `npm run audit:release` 和 `npm run audit:rpg -- --release`。須有對應權利證據、實測結果及明確目標環境與部署授權。一般 CI 只執行檢查。獨立的 playtest.yml 在 main 推送網站變更時，核對授權及建置後更新測試站。
