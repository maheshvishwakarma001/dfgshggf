import { Contrast, Moon } from "lucide-react";
import { useThemeStore } from "../store/themeStore";

export function ThemeToggle() {
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="group inline-flex h-8 items-center gap-2 rounded-full border border-slate-200 bg-slate-100 px-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#243B64]/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600"
    >
      <span
        className={`relative flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
          isDark ? "bg-[#10B981]/25" : "bg-slate-300"
        }`}
      >
        <span
          className={`flex h-4 w-4 items-center justify-center rounded-full shadow-xs transition-transform duration-200 ${
            isDark
              ? "translate-x-4 bg-[#10B981] text-slate-950"
              : "translate-x-0 bg-white text-[#243B64]"
          }`}
        >
          {isDark ? <Moon className="h-2.5 w-2.5" /> : <Contrast className="h-2.5 w-2.5" />}
        </span>
      </span>
      <span className="hidden pr-1 sm:inline">{isDark ? "Dark" : "Light"}</span>
    </button>
  );
}
