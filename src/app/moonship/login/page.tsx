"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function MoonshipLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/moonship/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "register"
            ? { action: "register", name, email, password }
            : { action: "login", email, password }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "發生錯誤,請重試");
        return;
      }
      router.push("/moonship/dashboard");
    } catch {
      setError("連線失敗,請重試");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex max-w-md flex-col px-4 py-20">
      <h1 className="text-center text-3xl font-bold">
        {mode === "register" ? "建立帳號" : "歡迎回來"}
      </h1>
      <p className="mt-2 text-center text-sm text-zinc-400">
        {mode === "register" ? "60 秒內部署你的第一個服務,免信用卡" : "登入 Moonship 儀表板"}
      </p>

      <div className="mt-8 flex rounded-lg border border-zinc-800 p-1 text-sm">
        {(["register", "login"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`flex-1 rounded-md py-2 font-medium transition-colors ${
              mode === m ? "bg-violet-600 text-white" : "text-zinc-400 hover:text-white"
            }`}
          >
            {m === "register" ? "註冊" : "登入"}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {mode === "register" && (
          <div>
            <label htmlFor="name" className="text-sm font-medium text-zinc-300">
              名稱
            </label>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={50}
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm outline-none focus:border-violet-500"
              placeholder="你的名字或團隊名"
            />
          </div>
        )}
        <div>
          <label htmlFor="email" className="text-sm font-medium text-zinc-300">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm outline-none focus:border-violet-500"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label htmlFor="password" className="text-sm font-medium text-zinc-300">
            密碼{mode === "register" && <span className="text-zinc-500">(至少 8 碼)</span>}
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={mode === "register" ? 8 : 1}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm outline-none focus:border-violet-500"
            placeholder="••••••••"
          />
        </div>
        {error && <p className="text-sm text-red-400">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-violet-600 py-3 font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-50"
        >
          {loading ? "處理中…" : mode === "register" ? "建立帳號" : "登入"}
        </button>
      </form>
    </main>
  );
}
