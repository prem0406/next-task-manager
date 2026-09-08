"use client";

import { Dispatch, SetStateAction } from "react";

export default function ThemeToggle({
  isDark,
  setIsDark,
}: {
  isDark: boolean;
  setIsDark: Dispatch<SetStateAction<boolean>>;
}) {
  function toggleTheme() {
    const newValue = !isDark;
    setIsDark(newValue);
    document.documentElement.classList.toggle("dark", newValue);
    localStorage.setItem("theme", newValue ? "dark" : "light");
  }

  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      className="text-lg px-2 py-1"
    >
      {isDark ? "☀️" : "🌙"}
    </button>
  );
}
