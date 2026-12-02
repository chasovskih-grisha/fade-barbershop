"use client";

import { useTheme } from "./theme-context";
import { cn } from "@fade/ui";

export function ThemeToggleButton() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      aria-label={theme === "light" ? "Переключити на темну тему" : "Переключити на світлу тему"}
      className={cn(
        "rounded-full p-2 transition-colors hover:bg-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue",
        theme === "light"
          ? "bg-[var(--color-interactive-default)] text-[var(--color-text-fg)]"
          : "bg-[var(--color-interactive-dark)] text-[var(--color-text-fg)]"
      )}
    >
      {theme === "light" ? (
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="21" />
          <line x1="21" y1="12" x2="23" y2="21" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
      ) : (
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="8" />
          <line x1="12" y1="8" x2="12.01" y2="12.01" />
          <line x1="8" y1="12" x2="8.01" y2="12.01" />
          <line x1="16" y1="16" x2="20" />
          <line x1="8" y1="16" x2="12" />
          <line x1="16" y1="8" x2="16" />
          <line x1="8" y1="8" x2="12" />
        </svg>
      )}
    </button>
  );
}