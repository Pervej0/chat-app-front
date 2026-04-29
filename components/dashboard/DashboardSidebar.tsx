"use client";

import { useTab } from "@/contexts/TabContext";
import { useRouter } from "next/navigation";

const navItems = [
  { key: "all", label: "All Chats", emoji: "📬", href: "/dashboard" },
  { key: "groups", label: "Groups", emoji: "👥", href: "/groups" },
  { key: "starred", label: "Starred", emoji: "⭐", href: "/starred" },
] as const;

export default function DashboardSidebar() {
  const { tab, setTab } = useTab();
  const router = useRouter();

  const handleClick = (key: "all" | "groups" | "starred", href: string) => {
    setTab(key);
    router.push(href);
  };

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 pt-16 h-screen w-72 bg-zinc-50 flex flex-col gap-2 p-4 border-r border-zinc-200">
      <div className="px-2 py-6 flex flex-col gap-4">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-lg bg-secondary-container flex items-center justify-center text-secondary font-black text-lg">
            WK
          </div>
          <div>
            <h3 className="text-zinc-900 font-bold text-lg leading-tight">
              Workspace
            </h3>
            <p className="text-zinc-500 font-normal text-xs uppercase tracking-widest">
              Direct Messages
            </p>
          </div>
        </div>
        <button className="w-full bg-primary text-on-primary py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-bold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]">
          <span className="text-sm">+</span>
          New Message
        </button>
      </div>
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.key}
            onClick={() => handleClick(item.key, item.href)}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 w-full text-left ${
              tab === item.key
                ? "bg-primary text-white"
                : "text-zinc-600 hover:bg-zinc-100"
            }`}
          >
            <span>{item.emoji}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="mt-auto space-y-1 border-t border-zinc-200 pt-4 pb-6">
        <a
          className="flex items-center gap-3 p-3 text-zinc-600 hover:bg-zinc-100 rounded-xl transition-all duration-200 hover:translate-x-1"
          href="/dashboard"
        >
          <span>❓</span>
          <span>Help</span>
        </a>
      </div>
    </aside>
  );
}
