"use client";

import { useAuth } from "@/contexts/AuthContext";
import Image from "next/image";
import { usePathname } from "next/navigation";

export default function UserProfilePanel() {
  const { user } = useAuth();
  const pathname = usePathname();

  // Don't show on login page
  if (pathname === "/login" || !user) return null;

  return (
    <aside className="fixed right-0 pt-16 top-0 z-40 h-screen w-100 bg-surface-container-lowest flex flex-col border-l border-surface-container shadow-xl">
      {/* Header */}
      <div className="p-6 border-b border-surface-container">
        <div className="flex items-center gap-4">
          <div className="relative">
            {user.avatar ? (
              <Image
                alt={user.name}
                className="w-14 h-14 rounded-full object-cover ring-2 ring-primary/20"
                src={user.avatar}
                width={56}
                height={56}
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-secondary-container flex items-center justify-center text-secondary font-black text-xl">
                {user.name?.charAt(0).toUpperCase() || "U"}
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-4 border-surface-container-low rounded-full" />
          </div>
          <div>
            <h3 className="font-bold text-zinc-900">{user.name}</h3>
            <p className="text-xs text-zinc-500">{user.email}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="p-6 grid grid-cols-2 gap-4 border-b border-surface-container">
        <div className="text-center">
          <div className="text-2xl font-bold text-primary">0</div>
          <div className="text-xs text-on-surface-variant">Conversations</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-primary">
            {user.name?.length || 0}
          </div>
          <div className="text-xs text-on-surface-variant">Name Length</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="p-6 space-y-3">
        <button className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-surface-container transition-colors">
          <span className="text-sm font-medium">Profile</span>
          <svg
            className="w-4 h-4 text-zinc-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </button>
        <button className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-surface-container transition-colors">
          <span className="text-sm font-medium">Settings</span>
          <svg
            className="w-4 h-4 text-zinc-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
            />
          </svg>
        </button>
      </div>
    </aside>
  );
}
