"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("kitty-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const shouldBeDark = saved === "dark" || (!saved && prefersDark);

    if (shouldBeDark) {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    }
    setMounted(true);
  }, []);

  const toggle = () => {
    const next = !isDark;
    setIsDark(next);
    if (next) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("kitty-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("kitty-theme", "light");
    }
  };

  // Tránh hydration mismatch
  if (!mounted) return <div className="w-10 h-10" />;

  return (
    <button
      onClick={toggle}
      title={isDark ? "Chuyển sang Light Mode" : "Chuyển sang Dark Mode"}
      className="w-10 h-10 border-2 border-current flex items-center justify-center hover:bg-[#FF3000] hover:border-[#FF3000] hover:text-white transition-all duration-200 flex-shrink-0"
      aria-label="Toggle dark mode"
    >
      <span className="material-symbols-outlined text-[18px]">
        {isDark ? "light_mode" : "dark_mode"}
      </span>
    </button>
  );
}
