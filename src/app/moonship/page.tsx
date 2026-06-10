import Link from "next/link";

const painPoints = [
  {
    zeabur: "高流量成本不透明,「每日百萬瀏覽量要多少錢」查不到答案",
    moonship: "互動式成本計算器,輸入流量立即得到月費上限,價格表公開保證無隱藏費用",
    icon: "💰",
    title: "定價完全透明",
  },
  {
    zeabur: "按分鐘計費彈性高,但帳單可能失控超出預期",
    moonship: "硬性預算上限:到達上限自動降級或暫停,絕不超收一毛錢",
    icon: "🛑",
    title: "預算上限保證",
  },
  {
    zeabur: "工單平均等待 8–24 小時以上,涉及帳務只能慢慢等 email",
    moonship: "書面 SLA:付費方案 2 小時內首次回應,儀表板內建工單追蹤",
    icon: "⚡",
    title: "SLA 客服承諾",
  },
  {
    zeabur: "免費方案閒置休眠,冷啟動要 10–30 秒",
    moonship: "預熱池技術,免費方案保證 ≤1 秒喚醒,付費方案永不休眠",
    icon: "🔥",
    title: "告別冷啟動",
  },
  {
    zeabur: "共享集群說停就停,用戶被迫遷移到更貴的獨立主機",
    moonship: "12 個月價格與架構凍結保證,任何下線政策提前 6 個月公告",
    icon: "📜",
    title: "政策穩定承諾",
  },
  {
    zeabur: "部署設定綁定平台,平台出狀況時遷移成本高",
    moonship: "一鍵 Eject:隨時匯出 Docker Compose + Terraform,核心開源可自架",
    icon: "🔓",
    title: "零鎖定承諾",
  },
];

const features = [
  { icon: "⚙️", title: "Git 一鍵部署", desc: "連結 GitHub,push 即部署,自動偵測框架免設定" },
  { icon: "🧩", title: "模板市集", desc: "資料庫、CMS、AI 服務一鍵啟動,涵蓋 200+ 開源模板" },
  { icon: "📊", title: "即時成本錶", desc: "每個服務的花費以秒級更新,趨勢預測本月帳單" },
  { icon: "🌏", title: "多區域部署", desc: "台北、東京、新加坡、美西節點,一鍵切換" },
  { icon: "🔄", title: "零停機回滾", desc: "任何部署版本一鍵回滾,保留完整歷史" },
  { icon: "🤖", title: "AI 除錯助手", desc: "部署失敗時自動分析日誌並提出修復建議" },
];

export default function MoonshipLanding() {
  return (
    <main>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-24 text-center">
        <p className="mb-4 inline-block rounded-full border border-violet-500/40 bg-violet-500/10 px-4 py-1 text-sm text-violet-300">
          Zeabur 用戶最想要的,我們都做了
        </p>
        <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
          一鍵部署,
          <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
            帳單永遠不爆炸
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-zinc-400">
          Moonship 保留你喜歡的一鍵部署體驗,補上 PaaS 最常被抱怨的三件事:
          看不懂的帳單、等不到的客服、說停就停的服務。
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <Link
            href="/moonship/dashboard"
            className="rounded-xl bg-violet-600 px-8 py-3 font-semibold text-white hover:bg-violet-500 transition-colors"
          >
            免費開始部署
          </Link>
          <Link
            href="/moonship/pricing"
            className="rounded-xl border border-zinc-700 px-8 py-3 font-semibold text-zinc-200 hover:border-zinc-500 transition-colors"
          >
            試算你的月費
          </Link>
        </div>
        <p className="mt-4 text-sm text-zinc-500">免費方案無需信用卡 · 免費方案無冷啟動</p>
      </section>

      {/* Pain point comparison */}
      <section className="border-t border-zinc-800 bg-zinc-900/50 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold">為什麼從 Zeabur 搬過來?</h2>
          <p className="mt-3 text-center text-zinc-400">
            我們研究了社群裡對 Zeabur 的每一條抱怨,然後逐一解決。
          </p>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {painPoints.map((p) => (
              <div
                key={p.title}
                className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 transition-colors hover:border-violet-500/50"
              >
                <div className="mb-3 text-3xl">{p.icon}</div>
                <h3 className="text-lg font-semibold">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-500">
                  <span className="font-medium text-zinc-400">他們:</span>
                  {p.zeabur}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-violet-300">
                  <span className="font-medium">我們:</span>
                  {p.moonship}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold">該有的一個都不少</h2>
          <p className="mt-3 text-center text-zinc-400">
            一鍵部署的便利體驗,我們完整保留並加強。
          </p>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="rounded-2xl border border-zinc-800 p-6">
                <div className="mb-3 text-2xl">{f.icon}</div>
                <h3 className="font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-zinc-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-zinc-800 py-20 text-center">
        <div className="mx-auto max-w-2xl px-4">
          <h2 className="text-3xl font-bold">部署你的第一個服務</h2>
          <p className="mt-4 text-zinc-400">
            從 GitHub 匯入,60 秒內上線。不滿意?一鍵 Eject 帶著設定離開,我們不留人。
          </p>
          <Link
            href="/moonship/dashboard"
            className="mt-8 inline-block rounded-xl bg-violet-600 px-10 py-4 font-semibold text-white hover:bg-violet-500 transition-colors"
          >
            立即開始 — 免費
          </Link>
        </div>
      </section>
    </main>
  );
}
