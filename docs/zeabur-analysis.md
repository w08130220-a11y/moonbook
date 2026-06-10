# Zeabur 競品分析與 Moonship 產品定位

> 研究日期:2026-06-10
> 目的:分析 Zeabur(一鍵部署 PaaS)的用戶痛點,並據此設計優化後的競品「Moonship」。

## Zeabur 是什麼

Zeabur 是一個以「一鍵部署、無痛擴展」為賣點的 PaaS 平台,支援從 GitHub
直接部署服務、模板市集、按分鐘計費等功能,在華語開發者社群中相當受歡迎。

## 用戶回報的主要缺點

### 1. 定價不透明、成本難以預估(最常見抱怨)

- 用戶警告「留意未聲明的隱藏成本」,搜尋「每日百萬瀏覽量的費用」找不到任何資訊。
- 按分鐘計費雖然彈性,但高流量場景下的成本發現(cost discovery)不透明,
  事前難以估算月費。
- 主機方案眾多(共享集群 vs 獨立主機、多家廠商),選擇複雜到社群需要寫
  「白話文選購指南」才能搞懂。

### 2. 客服回應慢、缺乏 SLA

- 主要支援管道是 Discord 社群與 email 工單。Discord 雖活躍,但涉及後台的
  問題(帳務錯誤、服務中斷、資料救援)只能走 email。
- 有用戶回報三張工單的平均等待時間分別為 8 小時、14 小時、24 小時以上;
  相比之下 Railway 約 2–4 小時回覆,Vercel 企業方案有 SLA 保證。

### 3. 免費方案冷啟動

- 免費方案的服務閒置後會休眠,下一個請求需要 10–30 秒冷啟動,
  對面向真實用戶的服務體驗極差,等於變相強制升級到付費方案。

### 4. 平台政策變動造成被迫遷移

- 2026 年 4 月 Zeabur 正式停止共享集群服務,所有服務必須遷移到獨立主機,
  原本低成本運行的服務被迫承擔更高的固定費用。

### 5. 服務存續風險與 vendor lock-in

- Zeabur 是相對小型的新創公司,用戶基數有限,長期存續性與基礎設施
  能否承受成長皆有不確定性。
- 部署設定綁定平台,沒有標準化的「帶走」(eject)機制,一旦平台
  出狀況或漲價,遷移成本高。

## Moonship:針對每個痛點的產品對策

| Zeabur 痛點 | Moonship 對策 |
|---|---|
| 定價不透明、隱藏成本 | 互動式成本計算器,輸入流量即得月費上限;**價格表公開保證無隱藏費用** |
| 帳單失控 | **硬性預算上限(Budget Cap)**:到達上限自動降級或暫停,絕不超收;即時成本錶 |
| 客服回應慢 | **書面 SLA**:付費方案 2 小時內首次回應,儀表板內建工單與狀態追蹤 |
| 免費方案冷啟動 | 免費方案**保證 ≤1 秒喚醒**(預熱池),付費方案永不休眠 |
| 被迫遷移、政策變動 | **12 個月價格與架構凍結保證**,任何下線政策提前 6 個月公告 |
| Vendor lock-in / 存續風險 | **一鍵 Eject**:隨時匯出 Docker Compose + Terraform,核心開源可自架 |

## 產品範圍(本 repo)

全端實作,位於 `/moonship` 路由命名空間,不影響既有的 MoonStudio 預約系統:

- `/moonship` — 產品落地頁(痛點對照、特色)
- `/moonship/pricing` — 定價頁 + 互動成本計算器
- `/moonship/login` — 註冊/登入(bcrypt + JWT cookie,與預約系統的 admin session 分離)
- `/moonship/dashboard` — 儀表板:專案/服務 CRUD、模板一鍵建立、部署(建置→上線狀態機
  與日誌)、伺服器端計算的即時成本錶、**預算上限觸頂自動停機**(`enforceBudgetCap`)

資料模型(Prisma):`MsUser` → `MsProject` → `MsService` → `MsDeployment`,
migration 在 `prisma/migrations/20260610202018_moonship/`。

計費邏輯:服務的花費 = 已結算 `accruedCost` + 運行中時段(`startedAt` 至今 × `costPerHour`),
完全由伺服器端計算;專案花費 ≥ `budgetCap` 時自動停止所有服務並結算,絕不超收。
尚未實作的部分:真實容器編排/建置管線(目前部署為模擬狀態機)、金流、Eject 匯出檔產生。

### 本機開發

```bash
# .env
DATABASE_URL="postgresql://user:pass@localhost:5432/moonbook"  # localhost 會自動改用 pg driver(非 Neon)
JWT_SECRET="..."

npm install
npx prisma migrate deploy
npm run dev   # 開 http://localhost:3000/moonship
```

部署到正式環境(Neon)前,記得對正式資料庫跑 `npx prisma migrate deploy`。

## 資料來源

- [Zeabur 評價:值得推薦的 PaaS 部署平台|附客服 Discord 求救指南(恆遠數位行銷)](https://foreverwebs.com/blog/zeabur-review-deploy-platform)
- [快速部署網站的新選擇:Zeabur 使用心得(Huli)](https://github.com/aszx87410/blog/issues/152)
- [Zeabur PaaS 評測:現代網站部署優缺點的全面分析(Jason Chuang)](https://jasonchuang.substack.com/p/zeabur-paas)
- [Sharing My Experience with Zeabur(Half Frontend)](https://blog.kalan.dev/en/devnote/zeabur-review/)
- [Zeabur 專用伺服器怎麼選?白話文選購指南](https://raymondhouch.com/lifehacker/digital-workflow/zeabur-dedicated-server-guide/)
- [Zeabur 上一堆廠商到底差在哪?選伺服器的白話文指南](https://brickverse.com.tw/blog/zeabur-server-selection-guide)
- [Zeabur Reviews(Product Hunt)](https://www.producthunt.com/products/zeabur/reviews)
- [Zeabur | Review, Pricing & Alternatives(getdeploying.com)](https://getdeploying.com/zeabur)
- [Zeabur 官方定價文件](https://zeabur.com/docs/en-US/billing/pricing)
