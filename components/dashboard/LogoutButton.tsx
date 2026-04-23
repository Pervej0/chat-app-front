"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useCallback } from "react";
import { toast } from "sonner";

export default function LogoutButton() {
  const { logout } = useAuth();

  const handleLogout = useCallback(() => {
    logout();
    toast.success("Logged out successfully");
  }, [logout]);

  return (
    <button
      onClick={handleLogout}
      className="flex items-center gap-3 p-3 text-zinc-600 hover:bg-zinc-100 rounded-xl transition-all duration-200 hover:translate-x-1 w-full"
    >
      <span className="text-zinc-600">🚪</span>
      <span>Logout</span>
    </button>
  );
}
