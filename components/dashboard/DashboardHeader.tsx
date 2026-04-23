"use client";

import { useAuth } from "@/contexts/AuthContext";
import LogoutButton from "./LogoutButton";

export default function DashboardHeader() {
  const { user } = useAuth();

  return (
    <header className="fixed top-0 z-50 h-16 w-full px-8 flex items-center justify-between bg-white/60 backdrop-blur-xl shadow-sm border-b border-b-zinc-200">
      <div className="flex items-center gap-12">
        <span className="text-2xl font-black tracking-tighter text-primary">
          Kinetic
        </span>
        <nav className="hidden md:flex gap-8 items-center">
          <a
            className="text-zinc-500 font-medium hover:text-primary transition-colors duration-200"
            href="/dashboard"
          >
            Dashboard
          </a>
          <a
            className="text-primary font-bold border-b-2 border-primary pb-1"
            href="/groups"
          >
            Groups
          </a>
          <a
            className="text-zinc-500 font-medium hover:text-primary transition-colors duration-200"
            href="/dashboard"
          >
            Contacts
          </a>
          <a
            className="text-zinc-500 font-medium hover:text-primary transition-colors duration-200"
            href="/dashboard"
          >
            Archive
          </a>
        </nav>
      </div>
      <div className="flex items-center gap-6">
        <div className="relative hidden lg:block">
          <input
            className="bg-zinc-100/50 border-none rounded-full py-2 pl-10 pr-4 w-64 text-sm focus:ring-2 focus:ring-primary/20 transition-all"
            placeholder="Search interactions..."
            type="text"
          />
        </div>
        <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-zinc-100 transition-colors duration-200">
          <span className="sr-only">Notifications</span>
        </button>
        <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-zinc-100 transition-colors duration-200">
          <span className="sr-only">Settings</span>
        </button>
        {user && <LogoutButton />}
      </div>
    </header>
  );
}
