"use client";

import { useEffect, useState } from "react";

type ServiceStatus = "running" | "building" | "stopped";

type Service = {
  id: string;
  name: string;
  type: string;
  icon: string;
  status: ServiceStatus;
  region: string;
  costPerHour: number; // USD
};

const initialServices: Service[] = [
  { id: "web", name: "next-storefront", type: "Next.js", icon: "▲", status: "running", region: "台北", costPerHour: 0.021 },
  { id: "api", name: "go-api", type: "Go", icon: "🐹", status: "running", region: "台北", costPerHour: 0.014 },
  { id: "db", name: "postgres", type: "PostgreSQL 17", icon: "🐘", status: "running", region: "台北", costPerHour: 0.018 },
  { id: "cache", name: "redis", type: "Redis", icon: "🟥", status: "stopped", region: "東京", costPerHour: 0.006 },
];

const deployLog = [
  { time: "14:02:11", level: "info", msg: "Pulling source from github.com/acme/next-storefront@main" },
  { time: "14:02:13", level: "info", msg: "Detected framework: Next.js 16 — zero-config build" },
  { time: "14:02:58", level: "info", msg: "Build completed in 45s (cache hit: 81%)" },
  { time: "14:03:02", level: "info", msg: "Rolling deploy: 0 downtime, previous version kept for rollback" },
  { time: "14:03:04", level: "success", msg: "✓ Deployed to https://storefront.moonship.app" },
];

const BUDGET_CAP = 40; // USD / month

const statusStyle: Record<ServiceStatus, { dot: string; label: string }> = {
  running: { dot: "bg-emerald-400", label: "運行中" },
  building: { dot: "bg-amber-400 animate-pulse", label: "建置中" },
  stopped: { dot: "bg-zinc-600", label: "已停止" },
};

export default function DashboardPage() {
  const [services, setServices] = useState(initialServices);
  // 即時成本錶:從本月既有花費起算,依運行中服務的時薪每秒累加
  const [monthSpend, setMonthSpend] = useState(17.4321);

  useEffect(() => {
    const interval = setInterval(() => {
      setMonthSpend((s) => {
        const perSecond = services
          .filter((svc) => svc.status === "running")
          .reduce((sum, svc) => sum + svc.costPerHour / 3600, 0);
        return s + perSecond;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [services]);

  function toggleService(id: string) {
    setServices((prev) =>
      prev.map((svc) =>
        svc.id === id
          ? { ...svc, status: svc.status === "stopped" ? "running" : "stopped" }
          : svc
      )
    );
  }

  const budgetPct = Math.min((monthSpend / BUDGET_CAP) * 100, 100);
  const runningHourly = services
    .filter((s) => s.status === "running")
    .reduce((sum, s) => sum + s.costPerHour, 0);
  const projected = monthSpend + runningHourly * 24 * 20; // 假設月底前還有 20 天

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">acme-production</h1>
          <p className="mt-1 text-sm text-zinc-400">專案 · 台北區域 · Team 方案</p>
        </div>
        <button className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-200 hover:border-zinc-500 transition-colors">
          ⬇ 一鍵 Eject(匯出 Compose + Terraform)
        </button>
      </div>

      {/* Cost meter + budget cap — the anti-bill-shock centerpiece */}
      <section className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 lg:col-span-2">
          <div className="flex items-baseline justify-between">
            <h2 className="font-semibold">本月即時花費</h2>
            <span className="font-mono text-2xl font-bold text-violet-300">
              ${monthSpend.toFixed(4)}
            </span>
          </div>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-zinc-800">
            <div
              className={`h-full rounded-full transition-all ${
                budgetPct > 85 ? "bg-red-500" : budgetPct > 60 ? "bg-amber-400" : "bg-violet-500"
              }`}
              style={{ width: `${budgetPct}%` }}
            />
          </div>
          <div className="mt-2 flex justify-between text-xs text-zinc-500">
            <span>預算上限 ${BUDGET_CAP.toFixed(2)}(到頂自動暫停,絕不超收)</span>
            <span>{budgetPct.toFixed(1)}%</span>
          </div>
          <p className="mt-4 text-sm text-zinc-400">
            月底預估:<span className="font-mono text-zinc-200">${projected.toFixed(2)}</span>
            {projected < BUDGET_CAP ? (
              <span className="ml-2 text-emerald-400">✓ 低於預算</span>
            ) : (
              <span className="ml-2 text-amber-400">⚠ 將觸及上限,屆時自動暫停非必要服務</span>
            )}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <h2 className="font-semibold">支援(SLA:2 小時)</h2>
          <p className="mt-3 text-sm text-zinc-400">最近工單</p>
          <div className="mt-2 rounded-lg border border-zinc-800 p-3 text-sm">
            <p className="text-zinc-200">#1042 自訂網域憑證更新</p>
            <p className="mt-1 text-xs text-emerald-400">已解決 · 首次回應 23 分鐘</p>
          </div>
          <button className="mt-4 w-full rounded-lg bg-zinc-800 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-700 transition-colors">
            開新工單
          </button>
        </div>
      </section>

      {/* Services */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">服務</h2>
          <button className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 transition-colors">
            + 新增服務
          </button>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {services.map((svc) => (
            <div key={svc.id} className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{svc.icon}</span>
                  <div>
                    <p className="font-medium">{svc.name}</p>
                    <p className="text-xs text-zinc-500">
                      {svc.type} · {svc.region}
                    </p>
                  </div>
                </div>
                <span className="flex items-center gap-1.5 text-xs text-zinc-400">
                  <span className={`h-2 w-2 rounded-full ${statusStyle[svc.status].dot}`} />
                  {statusStyle[svc.status].label}
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="font-mono text-xs text-zinc-500">
                  ${svc.costPerHour.toFixed(3)}/hr
                  {svc.status === "stopped" && " · 停止時 $0"}
                </span>
                <button
                  onClick={() => toggleService(svc.id)}
                  className="rounded-md border border-zinc-700 px-3 py-1 text-xs text-zinc-300 hover:border-zinc-500 transition-colors"
                >
                  {svc.status === "stopped" ? "啟動" : "停止"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Deploy log */}
      <section className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
        <h2 className="font-semibold">最近部署 · next-storefront</h2>
        <div className="mt-4 space-y-1.5 font-mono text-xs">
          {deployLog.map((line) => (
            <p key={line.time} className="text-zinc-400">
              <span className="text-zinc-600">{line.time}</span>{" "}
              <span className={line.level === "success" ? "text-emerald-400" : "text-zinc-300"}>
                {line.msg}
              </span>
            </p>
          ))}
        </div>
      </section>
    </main>
  );
}
