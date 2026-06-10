import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Moonship — 透明計價的一鍵部署平台",
  description:
    "Moonship 是針對 Zeabur 痛點打造的部署平台:透明定價、硬性預算上限、SLA 客服、免費方案無冷啟動、一鍵 Eject 不鎖定。",
};

export default function MoonshipLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans">
      <header className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/moonship" className="flex items-center gap-2">
            <span className="text-xl">🚀</span>
            <span className="text-lg font-bold tracking-tight">Moonship</span>
          </Link>
          <nav className="flex items-center gap-6 text-sm">
            <Link href="/moonship" className="text-zinc-400 hover:text-white transition-colors">
              產品
            </Link>
            <Link href="/moonship/pricing" className="text-zinc-400 hover:text-white transition-colors">
              定價
            </Link>
            <Link
              href="/moonship/dashboard"
              className="rounded-lg bg-violet-600 px-4 py-2 font-medium text-white hover:bg-violet-500 transition-colors"
            >
              進入儀表板
            </Link>
          </nav>
        </div>
      </header>
      {children}
      <footer className="border-t border-zinc-800 py-8">
        <div className="mx-auto max-w-6xl px-4 text-sm text-zinc-500">
          <p>Moonship — 概念原型,基於 Zeabur 用戶痛點研究打造。</p>
        </div>
      </footer>
    </div>
  );
}
