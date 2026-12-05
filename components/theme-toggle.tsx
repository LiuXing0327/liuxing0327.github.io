"use client";

import { useEffect } from "react";
import { Icon } from "./icons";

function applySystemTheme() {
  const root = document.documentElement;
  root.dataset.themePreference = "system";
  root.dataset.theme = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function ThemeToggle() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", applySystemTheme);
    return () => media.removeEventListener("change", applySystemTheme);
  }, []);

  function toggleTheme(event: React.MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    const updateTheme = () => {
      root.dataset.theme = theme;
      root.dataset.themePreference = theme;
    };

    if (typeof document.startViewTransition !== "function") {
      updateTheme();
      return;
    }

    const button = event.currentTarget.getBoundingClientRect();
    const x = button.left + button.width / 2;
    const y = button.top + button.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    root.style.setProperty("--theme-wipe-x", `${x}px`);
    root.style.setProperty("--theme-wipe-y", `${y}px`);
    root.style.setProperty("--theme-wipe-radius", `${radius}px`);
    document.startViewTransition(updateTheme);
  }

  return (
    <button
      type="button"
      className="icon-button theme-trigger"
      aria-label="切换浅色/深色主题"
      title="切换浅色/深色主题"
      onClick={toggleTheme}
    >
      <span className="theme-icon-light" aria-hidden="true">
        <Icon name="sun" size={19} />
      </span>
      <span className="theme-icon-dark" aria-hidden="true">
        <Icon name="moon" size={19} />
      </span>
    </button>
  );
}
