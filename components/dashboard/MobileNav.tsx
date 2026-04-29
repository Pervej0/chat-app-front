"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { useTab } from "@/contexts/TabContext";
import { useRouter } from "next/navigation";
import { TABS } from "@/lib/dashboard/constants";

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileNav({ isOpen, onClose }: MobileNavProps) {
  const { tab, setTab } = useTab();
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleNavClick = (key: string, href: string) => {
    setTab(key);
    router.push(href);
    onClose();
  };

  return (
    <>
      {/* Backdrop overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Slide-in drawer from left */}
      <aside
        className={`
          fixed left-0 top-0 z-50 h-full w-80 bg-surface-container-lowest
          shadow-xl transition-transform duration-300 ease-in-out
          lg:hidden
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg hover:bg-surface-container transition-colors"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5 text-on-surface-variant" />
        </button>

        {/* Workspace Header */}
        <div className="px-2 py-6 flex flex-col gap-4">
          <div className="flex items-center gap-3 px-2 pt-8">
            <div className="w-10 h-10 rounded-lg bg-secondary-container flex items-center justify-center text-secondary font-black text-lg">
              WK
            </div>
            <div>
              <h3 className="text-on-surface font-bold text-lg leading-tight">
                Workspace
              </h3>
              <p className="text-on-surface-variant font-normal text-xs uppercase tracking-widest">
                Direct Messages
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex-1 space-y-1 px-4">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => handleNavClick(t.key, `/${t.key === "all" ? "dashboard" : t.key}`)}
              className={`
                flex items-center gap-3 p-4 rounded-xl transition-all duration-200 w-full text-left
                min-h-[48px] touch-manipulation
                ${tab === t.key
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant hover:bg-surface-container"
                }
              `}
            >
              <t.icon className="w-5 h-5" />
              <span className="font-medium">{t.label}</span>
            </button>
          ))}
        </nav>

        {/* Help link at bottom */}
        <div className="px-4 pb-6">
          <a
            className="flex items-center gap-3 p-4 text-on-surface-variant hover:bg-surface-container rounded-xl transition-all duration-200 min-h-[48px]"
            href="/dashboard"
            onClick={(e) => {
              e.preventDefault();
              onClose();
            }}
          >
            <span className="text-xl">❓</span>
            <span className="font-medium">Help</span>
          </a>
        </div>
      </aside>
    </>
  );
}