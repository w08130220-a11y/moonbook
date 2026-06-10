"use client";

import { useState } from "react";
import Link from "next/link";

const plans = [
  {
    name: "Free",
    price: 0,
    desc: "個人專案與實驗",
    highlights: ["2 個服務", "512MB RAM / 服務", "保證 ≤1 秒喚醒(無 10–30 秒冷啟動)", "社群支援"],
    cta: "免費開始",
    featured: false,
  },
  {
    name: "Developer",
    price: 5,
    desc: "正式上線的 side project",
    highlights: [
      "無限服務,永不休眠",
      "含 $5 用量,超出按量計費",
      "硬性預算上限,絕不超收",
      "工單 8 小時內回應(SLA)",
    ],
    cta: "選擇 Developer",
    featured: true,
  },
  {
    name: "Team",
    price: 20,
    desc: "團隊與商業產品",
    highlights: [
      "Developer 全部功能",
      "多人協作與權限管理",
      "工單 2 小時內回應(SLA)",
      "一鍵 Eject:匯出 Compose + Terraform",
    ],
    cta: "選擇 Team",
    featured: false,
  },
];

// 與「成本難以預估」的痛點對打:係數全部寫死在前端,任何人都能驗算
const PRICE = {
  vcpuPerHour: 0.012, // USD / vCPU·hr
  ramGbPerHour: 0.006, // USD / GB·hr
  egressPerGb: 0.05, // USD / GB
  requestsPerMillion: 0.15, // USD / 百萬請求
};

const HOURS_PER_MONTH = 730;

export default function PricingPage() {
  const [vcpu, setVcpu] = useState(1);
  const [ramGb, setRamGb] = useState(2);
  const [dailyPageviews, setDailyPageviews] = useState(100_000);

  // 粗估:每次瀏覽 3 個請求、平均回應 60KB
  const monthlyRequestsM = (dailyPageviews * 3 * 30) / 1_000_000;
  const monthlyEgressGb = (dailyPageviews * 3 * 30 * 60) / 1024 / 1024;

  const computeCost = vcpu * PRICE.vcpuPerHour * HOURS_PER_MONTH;
  const ramCost = ramGb * PRICE.ramGbPerHour * HOURS_PER_MONTH;
  const egressCost = monthlyEgressGb * PRICE.egressPerGb;
  const requestCost = monthlyRequestsM * PRICE.requestsPerMillion;
  const total = computeCost + ramCost + egressCost + requestCost;

  const fmt = (n: number) =>
    n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <main className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-center text-4xl font-bold">沒有隱藏費用的定價</h1>
      <p className="mx-auto mt-4 max-w-2xl text-center text-zinc-400">
        所有計費係數公開在這一頁,你可以自己驗算。設定預算上限後,
        帳單到頂自動停,<span className="text-violet-300">我們從不超收</span>。
      </p>

      {/* Plans */}
      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        {plans.map((p) => (
          <div
            key={p.name}
            className={`rounded-2xl border p-8 ${
              p.featured
                ? "border-violet-500 bg-violet-500/5 shadow-lg shadow-violet-500/10"
                : "border-zinc-800"
            }`}
          >
            {p.featured && (
              <span className="mb-4 inline-block rounded-full bg-violet-600 px-3 py-1 text-xs font-medium text-white">
                最受歡迎
              </span>
            )}
            <h2 className="text-xl font-bold">{p.name}</h2>
            <p className="mt-1 text-sm text-zinc-400">{p.desc}</p>
            <p className="mt-4 text-4xl font-bold">
              ${p.price}
              <span className="text-base font-normal text-zinc-500"> /月</span>
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {p.highlights.map((h) => (
                <li key={h} className="flex gap-2 text-zinc-300">
                  <span className="text-violet-400">✓</span>
                  {h}
                </li>
              ))}
            </ul>
            <Link
              href="/moonship/dashboard"
              className={`mt-8 block rounded-xl py-3 text-center font-semibold transition-colors ${
                p.featured
                  ? "bg-violet-600 text-white hover:bg-violet-500"
                  : "border border-zinc-700 text-zinc-200 hover:border-zinc-500"
              }`}
            >
              {p.cta}
            </Link>
          </div>
        ))}
      </div>

      {/* Cost calculator — answers the "1M daily pageviews costs ???" complaint */}
      <section className="mt-20 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8">
        <h2 className="text-2xl font-bold">成本計算器</h2>
        <p className="mt-2 text-sm text-zinc-400">
          在別的平台查不到「每日一百萬瀏覽量要花多少錢」?在這裡拉一下滑桿就知道。
        </p>

        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <div className="space-y-8">
            <div>
              <div className="flex justify-between text-sm">
                <label htmlFor="vcpu" className="font-medium">vCPU</label>
                <span className="text-violet-300">{vcpu} vCPU</span>
              </div>
              <input
                id="vcpu"
                type="range"
                min={1}
                max={16}
                value={vcpu}
                onChange={(e) => setVcpu(Number(e.target.value))}
                className="mt-2 w-full accent-violet-500"
              />
            </div>
            <div>
              <div className="flex justify-between text-sm">
                <label htmlFor="ram" className="font-medium">記憶體</label>
                <span className="text-violet-300">{ramGb} GB</span>
              </div>
              <input
                id="ram"
                type="range"
                min={1}
                max={64}
                value={ramGb}
                onChange={(e) => setRamGb(Number(e.target.value))}
                className="mt-2 w-full accent-violet-500"
              />
            </div>
            <div>
              <div className="flex justify-between text-sm">
                <label htmlFor="pv" className="font-medium">每日頁面瀏覽量</label>
                <span className="text-violet-300">{dailyPageviews.toLocaleString()}</span>
              </div>
              <input
                id="pv"
                type="range"
                min={1000}
                max={1_000_000}
                step={1000}
                value={dailyPageviews}
                onChange={(e) => setDailyPageviews(Number(e.target.value))}
                className="mt-2 w-full accent-violet-500"
              />
              <p className="mt-1 text-xs text-zinc-500">
                估算基準:每次瀏覽 3 個請求、平均回應 60KB
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-6 font-mono text-sm">
            <p className="mb-4 font-sans font-semibold text-zinc-300">每月帳單試算(USD)</p>
            <div className="space-y-2 text-zinc-400">
              <div className="flex justify-between">
                <span>運算({vcpu} vCPU × ${PRICE.vcpuPerHour}/hr)</span>
                <span>${fmt(computeCost)}</span>
              </div>
              <div className="flex justify-between">
                <span>記憶體({ramGb} GB × ${PRICE.ramGbPerHour}/hr)</span>
                <span>${fmt(ramCost)}</span>
              </div>
              <div className="flex justify-between">
                <span>流量({fmt(monthlyEgressGb)} GB × ${PRICE.egressPerGb}/GB)</span>
                <span>${fmt(egressCost)}</span>
              </div>
              <div className="flex justify-between">
                <span>請求({fmt(monthlyRequestsM)}M × ${PRICE.requestsPerMillion}/M)</span>
                <span>${fmt(requestCost)}</span>
              </div>
            </div>
            <div className="mt-4 flex justify-between border-t border-zinc-800 pt-4 text-lg font-bold text-white">
              <span className="font-sans">每月上限</span>
              <span className="text-violet-300">${fmt(total)}</span>
            </div>
            <p className="mt-3 font-sans text-xs text-zinc-500">
              這就是你的帳單天花板——把它設成預算上限,實際用量更低就付更少。
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
