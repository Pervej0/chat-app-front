"use client";

import { useAuth } from "@/contexts/AuthContext";
import { Button } from "../ui/button";
import { LogOut } from "lucide-react";

interface DashboardHeaderProps {
  onMenuClick?: () => void;
}

export default function DashboardHeader({ onMenuClick }: DashboardHeaderProps) {
  const { logout } = useAuth();

  return (
    <header className="fixed top-0 z-50 h-16 w-full px-4 md:px-8 flex items-center justify-between bg-white/60 backdrop-blur-xl shadow-sm border-b border-b-zinc-200">
      <div className="flex items-center gap-4 md:gap-12">
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            className="lg:hidden w-10 h-10 flex items-center justify-center rounded-lg hover:bg-zinc-100 transition-colors"
            aria-label="Open navigation menu"
          >
            <svg
              className="w-6 h-6 text-zinc-700"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        )}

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
      <div className="flex items-center gap-4 md:gap-6">
        <div className="p-6 border-t border-surface-container">
          <Button
            variant="destructive"
            className="w-full justify-between"
            onClick={() => {
              // setIsOpen(false);
              logout();
            }}
          >
            <span>Logout</span>
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
        <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-zinc-100 transition-colors duration-200">
          <span className="sr-only">Notifications</span>
        </button>
        <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-zinc-100 transition-colors duration-200">
          <span className="sr-only">Settings</span>
        </button>
      </div>
    </header>
  );
}
