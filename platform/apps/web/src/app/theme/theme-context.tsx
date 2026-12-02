"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

// Check for saved theme preference or system preference
const getInitialTheme = (): "light" | "dark" | "system" => {
  if (typeof window === "undefined") return "system";

  // Check for saved preference
  const saved = localStorage.getItem("fade-theme");
  if (saved === "light" || saved === "dark") return saved;

  // Check for prefers-color-scheme media query
  if (window.matchMedia) {
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    if (mql.matches) return "dark";
  }

  return "system";
};

export const ThemeContext = createContext<{
  theme: "light" | "dark";
  toggleTheme: () => void;
  setTheme: (theme: "light" | "dark") => void;
}>({
  theme: "light",
  toggleTheme: () => {},
  setTheme: () => {},
});

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const initialTheme = getInitialTheme();
  const [theme, setThemeInternal] = useState<"light" | "dark">(
    initialTheme === "system" ? "light" : initialTheme
  );

  // Apply theme to html element and save preference
  useEffect(() => {
    const html = document.documentElement;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

    if (theme === "system") {
      html.setAttribute("data-theme", prefersDark ? "dark" : "light");
      html.style.colorScheme = prefersDark ? "dark" : "light";
    } else {
      html.setAttribute("data-theme", theme);
      html.style.colorScheme = theme;
    }

    localStorage.setItem("fade-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setThemeInternal((prev) => (prev === "light" ? "dark" : "light"));
  };

  const setThemeDirect = (newTheme: "light" | "dark") => {
    setThemeInternal(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme: setThemeInternal }}>
      {children}
    </ThemeContext.Provider>
  );
};