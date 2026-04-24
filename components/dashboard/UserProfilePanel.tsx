"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { X, Settings, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function UserProfilePanel() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // Don't show on login page or if no user
  if (pathname === "/login" || !user) return null;

  return (
    <>
      {/* Mobile toggle button - fixed at bottom right */}
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 lg:hidden w-14 h-14 rounded-full shadow-lg"
        size="icon"
        aria-label="Open profile"
      >
        <User className="w-6 h-6" />
      </Button>

      {/* Mobile overlay backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Panel - responsive slide-in from right on mobile */}
      <aside
        className={`
          fixed right-0 top-16 z-50 h-[calc(100vh-4rem)]
          w-80 bg-surface-container-lowest flex flex-col
          border-l border-surface-container shadow-xl
          transition-transform duration-300 ease-in-out
          lg:translate-x-0 lg:static lg:z-40 lg:h-screen lg:w-80
          ${isOpen ? "translate-x-0" : "translate-x-full"}
        `}
      >
        {/* Close button - only visible on mobile */}
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-4 right-4 lg:hidden p-1 rounded-lg hover:bg-zinc-200 transition-colors"
          aria-label="Close profile"
        >
          <X className="w-5 h-5 text-zinc-600" />
        </button>

        {/* User Header */}
        <div className="p-6 border-b border-surface-container">
          <div className="flex items-center gap-4">
            <div className="relative">
              {user.avatar ? (
                <Image
                  alt={user.name || "User"}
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
              {/* Online status indicator */}
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-4 border-surface-container-low rounded-full" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-900">{user.name}</h3>
              <p className="text-xs text-zinc-500">{user.email}</p>
            </div>
          </div>
        </div>

        {/* Stats Section */}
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
        <div className="flex-1 p-6 space-y-2 overflow-y-auto">
          <Button
            variant="ghost"
            className="w-full justify-between"
            onClick={() => setIsOpen(false)}
          >
            <span className="text-sm font-medium">Profile</span>
            <User className="w-4 h-4 text-zinc-400" />
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-between"
            onClick={() => setIsOpen(false)}
          >
            <span className="text-sm font-medium">Settings</span>
            <Settings className="w-4 h-4 text-zinc-400" />
          </Button>
        </div>

        {/* Logout Button at Bottom */}
        <div className="p-6 border-t border-surface-container">
          <Button
            variant="destructive"
            className="w-full justify-between"
            onClick={() => {
              setIsOpen(false);
              logout();
            }}
          >
            <span>Logout</span>
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </aside>
    </>
  );
}
