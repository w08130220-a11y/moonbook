"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SERVICE_TEMPLATES, REGIONS, type ServiceTemplateType } from "@/lib/moonship-templates";

type Service = {
  id: string;
  name: string;
  type: string;
  status: "running" | "building" | "stopped";
  costPerHour: number;
  spend: number;
};

type Project = {
  id: string;
  name: string;
  region: string;
  budgetCap: number;
  capped: boolean;
  spend: number;
  services: Service[];
};

type Deployment = { id: string; status: string; log: string; createdAt: string };

const statusStyle: Record<Service["status"], { dot: string; label: string }> = {
  running: { dot: "bg-emerald-400", label: "運行中" },
  building: { dot: "bg-amber-400 animate-pulse", label: "建置中" },
  stopped: { dot: "bg-zinc-600", label: "已停止" },
};

const templateIcon = (type: string) =>
  SERVICE_TEMPLATES.find((t) => t.type === type)?.icon ?? "📦";

const regionLabel = (code: string) => REGIONS.find((r) => r.code === code)?.label ?? code;

export default function DashboardPage() {
  const router = useRouter();
  const [userName, setUserName] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [fetchedAt, setFetchedAt] = useState(0);
  const [now, setNow] = useState(0); // 每秒更新,讓成本錶在輪詢間隔內前進
  const [busy, setBusy] = useState(false);

  // 建立專案 / 新增服務表單
  const [projectName, setProjectName] = useState("");
  const [region, setRegion] = useState("tpe");
  const [showAddService, setShowAddService] = useState(false);
  const [serviceName, setServiceName] = useState("");
  const [serviceType, setServiceType] = useState<ServiceTemplateType>("next");

  // 部署日誌
  const [logService, setLogService] = useState<Service | null>(null);
  const [deployments, setDeployments] = useState<Deployment[]>([]);

  // 預算上限編輯
  const [capInput, setCapInput] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    const res = await fetch("/api/moonship/projects");
    if (res.status === 401) {
      router.push("/moonship/login");
      return;
    }
    const data = await res.json();
    setProjects(data.projects);
    setFetchedAt(Date.now());
  }, [router]);

  useEffect(() => {
    fetch("/api/moonship/auth")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        setUserName(d.user.name);
        return loadProjects();
      })
      .catch(() => router.push("/moonship/login"));
  }, [router, loadProjects]);

  useEffect(() => {
    const poll = setInterval(loadProjects, 5000);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(poll);
      clearInterval(tick);
    };
  }, [loadProjects]);

  // 建置中的服務:輪詢部署狀態(伺服器會在建置完成時把服務轉為 running)
  const buildingIds = (projects?.[0]?.services ?? [])
    .filter((s) => s.status === "building")
    .map((s) => s.id)
    .join(",");
  useEffect(() => {
    if (!buildingIds) return;
    const interval = setInterval(async () => {
      for (const id of buildingIds.split(",")) {
        const res = await fetch(`/api/moonship/services/${id}/deploy`);
        if (res.ok && logService?.id === id) {
          const data = await res.json();
          setDeployments(data.deployments);
        }
      }
      loadProjects();
    }, 2000);
    return () => clearInterval(interval);
  }, [buildingIds, logService?.id, loadProjects]);

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    await fetch("/api/moonship/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: projectName, region }),
    });
    setProjectName("");
    await loadProjects();
    setBusy(false);
  }

  async function addService(e: React.FormEvent) {
    e.preventDefault();
    if (!projects?.[0]) return;
    setBusy(true);
    await fetch("/api/moonship/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId: projects[0].id, name: serviceName, type: serviceType }),
    });
    setServiceName("");
    setShowAddService(false);
    await loadProjects();
    setBusy(false);
  }

  async function toggleService(svc: Service) {
    await fetch(`/api/moonship/services/${svc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: svc.status === "stopped" ? "start" : "stop" }),
    });
    loadProjects();
  }

  async function deleteService(svc: Service) {
    if (!confirm(`確定刪除服務 ${svc.name}?`)) return;
    await fetch(`/api/moonship/services/${svc.id}`, { method: "DELETE" });
    if (logService?.id === svc.id) setLogService(null);
    loadProjects();
  }

  async function deployService(svc: Service) {
    await fetch(`/api/moonship/services/${svc.id}/deploy`, { method: "POST" });
    setLogService(svc);
    const res = await fetch(`/api/moonship/services/${svc.id}/deploy`);
    if (res.ok) setDeployments((await res.json()).deployments);
    loadProjects();
  }

  async function viewLogs(svc: Service) {
    setLogService(svc);
    const res = await fetch(`/api/moonship/services/${svc.id}/deploy`);
    if (res.ok) setDeployments((await res.json()).deployments);
  }

  async function saveBudgetCap() {
    if (!projects?.[0] || capInput === null) return;
    const value = Number(capInput);
    if (!Number.isFinite(value) || value < 1) return;
    await fetch(`/api/moonship/projects/${projects[0].id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ budgetCap: value }),
    });
    setCapInput(null);
    loadProjects();
  }

  async function logout() {
    await fetch("/api/moonship/auth", { method: "DELETE" });
    router.push("/moonship");
  }

  if (!projects) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-24 text-center text-zinc-500">
        載入中…
      </main>
    );
  }

  // 首次使用:建立專案
  if (projects.length === 0) {
    return (
      <main className="mx-auto max-w-md px-4 py-20">
        <h1 className="text-center text-3xl font-bold">建立你的第一個專案</h1>
        <p className="mt-2 text-center text-sm text-zinc-400">
          {userName && `${userName},`}歡迎上船 🚀 專案是服務與預算的管理單位。
        </p>
        <form onSubmit={createProject} className="mt-8 space-y-4">
          <div>
            <label htmlFor="pname" className="text-sm font-medium text-zinc-300">
              專案名稱
            </label>
            <input
              id="pname"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              required
              maxLength={50}
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm outline-none focus:border-violet-500"
              placeholder="my-production"
            />
          </div>
          <div>
            <label htmlFor="pregion" className="text-sm font-medium text-zinc-300">
              區域
            </label>
            <select
              id="pregion"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm outline-none focus:border-violet-500"
            >
              {REGIONS.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-violet-600 py-3 font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-50"
          >
            建立專案
          </button>
        </form>
      </main>
    );
  }

  const project = projects[0];
  const elapsedSec = Math.max(now - fetchedAt, 0) / 1000;
  const runningHourly = project.services
    .filter((s) => s.status === "running")
    .reduce((sum, s) => sum + s.costPerHour, 0);
  const liveSpend = project.capped
    ? project.spend
    : project.spend + (elapsedSec * runningHourly) / 3600;
  const budgetPct = Math.min((liveSpend / project.budgetCap) * 100, 100);
  const daysLeft = 30 - new Date(Math.max(now, fetchedAt)).getDate();
  const projected = liveSpend + runningHourly * 24 * Math.max(daysLeft, 0);
  const latestDeployment = deployments[0];

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{project.name}</h1>
          <p className="mt-1 text-sm text-zinc-400">
            專案 · {regionLabel(project.region)}區域{userName && ` · ${userName}`}
          </p>
        </div>
        <div className="flex gap-3">
          <button className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-500">
            ⬇ 一鍵 Eject(匯出 Compose + Terraform)
          </button>
          <button
            onClick={logout}
            className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-400 transition-colors hover:border-zinc-500"
          >
            登出
          </button>
        </div>
      </div>

      {project.capped && (
        <div className="mt-6 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
          ⛔ 本月花費已達預算上限 ${project.budgetCap.toFixed(2)},所有服務已自動暫停,不會再產生任何費用。
          調高上限後即可重新啟動服務。
        </div>
      )}

      {/* 即時成本錶 + 預算上限 */}
      <section className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
        <div className="flex items-baseline justify-between">
          <h2 className="font-semibold">本月即時花費</h2>
          <span className="font-mono text-2xl font-bold text-violet-300">
            ${liveSpend.toFixed(4)}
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
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
          <span className="flex items-center gap-2">
            預算上限
            {capInput === null ? (
              <>
                <span className="font-mono text-zinc-300">${project.budgetCap.toFixed(2)}</span>
                <button
                  onClick={() => setCapInput(String(project.budgetCap))}
                  className="text-violet-400 hover:text-violet-300"
                >
                  調整
                </button>
              </>
            ) : (
              <>
                <input
                  value={capInput}
                  onChange={(e) => setCapInput(e.target.value)}
                  type="number"
                  min={1}
                  className="w-20 rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 font-mono text-zinc-200 outline-none focus:border-violet-500"
                />
                <button onClick={saveBudgetCap} className="text-violet-400 hover:text-violet-300">
                  儲存
                </button>
                <button onClick={() => setCapInput(null)} className="hover:text-zinc-300">
                  取消
                </button>
              </>
            )}
            (到頂自動暫停,絕不超收)
          </span>
          <span>{budgetPct.toFixed(1)}%</span>
        </div>
        <p className="mt-4 text-sm text-zinc-400">
          月底預估:<span className="font-mono text-zinc-200">${projected.toFixed(2)}</span>
          {projected < project.budgetCap ? (
            <span className="ml-2 text-emerald-400">✓ 低於預算</span>
          ) : (
            <span className="ml-2 text-amber-400">⚠ 將觸及上限,屆時自動暫停服務</span>
          )}
        </p>
      </section>

      {/* 服務 */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">服務</h2>
          <button
            onClick={() => setShowAddService((v) => !v)}
            className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-violet-500"
          >
            {showAddService ? "收合" : "+ 新增服務"}
          </button>
        </div>

        {showAddService && (
          <form
            onSubmit={addService}
            className="mt-4 rounded-2xl border border-violet-500/40 bg-zinc-900/50 p-5"
          >
            <p className="text-sm font-medium text-zinc-300">選擇模板</p>
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {SERVICE_TEMPLATES.map((t) => (
                <button
                  key={t.type}
                  type="button"
                  onClick={() => setServiceType(t.type)}
                  className={`rounded-xl border p-3 text-center transition-colors ${
                    serviceType === t.type
                      ? "border-violet-500 bg-violet-500/10"
                      : "border-zinc-800 hover:border-zinc-600"
                  }`}
                >
                  <div className="text-xl">{t.icon}</div>
                  <div className="mt-1 text-xs text-zinc-300">{t.name}</div>
                  <div className="mt-0.5 font-mono text-[10px] text-zinc-500">
                    ${t.costPerHour}/hr
                  </div>
                </button>
              ))}
            </div>
            <div className="mt-4 flex gap-3">
              <input
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                required
                maxLength={50}
                pattern="[a-z0-9-]+"
                title="小寫英文、數字與連字號"
                className="flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm outline-none focus:border-violet-500"
                placeholder="服務名稱,例如 my-api"
              />
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-50"
              >
                建立
              </button>
            </div>
          </form>
        )}

        {project.services.length === 0 && !showAddService && (
          <p className="mt-4 rounded-2xl border border-dashed border-zinc-800 p-8 text-center text-sm text-zinc-500">
            還沒有服務。點「+ 新增服務」從模板一鍵啟動。
          </p>
        )}

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {project.services.map((svc) => (
            <div key={svc.id} className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{templateIcon(svc.type)}</span>
                  <div>
                    <p className="font-medium">{svc.name}</p>
                    <p className="text-xs text-zinc-500">
                      {SERVICE_TEMPLATES.find((t) => t.type === svc.type)?.name ?? svc.type}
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
                  ${svc.costPerHour.toFixed(3)}/hr · 本月 ${svc.spend.toFixed(4)}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => deployService(svc)}
                    disabled={svc.status === "building"}
                    className="rounded-md border border-violet-600/60 px-3 py-1 text-xs text-violet-300 transition-colors hover:border-violet-400 disabled:opacity-40"
                  >
                    部署
                  </button>
                  <button
                    onClick={() => viewLogs(svc)}
                    className="rounded-md border border-zinc-700 px-3 py-1 text-xs text-zinc-300 transition-colors hover:border-zinc-500"
                  >
                    日誌
                  </button>
                  <button
                    onClick={() => toggleService(svc)}
                    disabled={svc.status === "building"}
                    className="rounded-md border border-zinc-700 px-3 py-1 text-xs text-zinc-300 transition-colors hover:border-zinc-500 disabled:opacity-40"
                  >
                    {svc.status === "stopped" ? "啟動" : "停止"}
                  </button>
                  <button
                    onClick={() => deleteService(svc)}
                    className="rounded-md border border-zinc-800 px-3 py-1 text-xs text-zinc-500 transition-colors hover:border-red-500/60 hover:text-red-400"
                  >
                    刪除
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 部署日誌 */}
      {logService && (
        <section className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">
              部署紀錄 · {logService.name}
              {latestDeployment && (
                <span
                  className={`ml-3 rounded-full px-2 py-0.5 text-xs font-normal ${
                    latestDeployment.status === "success"
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-amber-500/15 text-amber-400"
                  }`}
                >
                  {latestDeployment.status === "success" ? "成功" : "建置中…"}
                </span>
              )}
            </h2>
            <button
              onClick={() => setLogService(null)}
              className="text-xs text-zinc-500 hover:text-zinc-300"
            >
              關閉
            </button>
          </div>
          {latestDeployment ? (
            <pre className="mt-4 overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-zinc-400">
              {latestDeployment.log}
            </pre>
          ) : (
            <p className="mt-4 text-sm text-zinc-500">此服務尚無部署紀錄,點「部署」開始。</p>
          )}
        </section>
      )}
    </main>
  );
}
