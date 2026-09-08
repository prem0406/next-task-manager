"use client";

import { useEffect, useRef, useState } from "react";
import { logout } from "./login/action";
import ThemeToggle from "./theme-toggle";

export default function SettingsMenu() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const [isDark, setIsDark] = useState(() => {
    if (typeof window === "undefined") {
      return false;
    }

    const stored = localStorage.getItem("theme");

    if (stored) {
      return stored === "dark";
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Settings"
        className="text-muted px-2 py-1 text-lg"
      >
        ⋯
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-40 rounded-xl border border-border bg-bg shadow-lg py-1 z-10">
          <div className="flex items-center justify-between px-3 py-2 text-sm">
            <span className="text-text">Theme</span>
            <ThemeToggle isDark={isDark} setIsDark={setIsDark} />
          </div>
          <form action={logout}>
            <button
              type="submit"
              className="w-full text-left px-3 py-2 text-sm text-muted hover:text-text"
            >
              Log out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
