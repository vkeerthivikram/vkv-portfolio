import { useEffect, useState } from "react";
import { Desktop, Moon, Sun } from "./icons";

type Theme = "light" | "dark";
const storageKey = "portfolio-theme";

function savedTheme() {
  try {
    const value = localStorage.getItem(storageKey);
    if (value === "light" || value === "dark") return value;
  } catch {
    // Storage may be unavailable in private contexts.
  }
  return null;
}

export default function ThemeToggle() {
  const [override, setOverride] = useState<Theme | null>(null);
  const [system, setSystem] = useState<Theme | null>(null);
  const theme = override ?? system;
  const next = theme === "dark" ? "light" : "dark";

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const syncSystem = () => setSystem(media.matches ? "dark" : "light");
    const syncStorage = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null)
        setOverride(savedTheme());
    };
    syncSystem();
    setOverride(savedTheme());
    media.addEventListener("change", syncSystem);
    window.addEventListener("storage", syncStorage);
    return () => {
      media.removeEventListener("change", syncSystem);
      window.removeEventListener("storage", syncStorage);
    };
  }, []);

  useEffect(() => {
    // The inline head script has already applied the preference before hydration.
    if (!theme || document.documentElement.dataset.theme === theme) return;
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#17191b" : "#f5f5f5");
  }, [theme]);

  function choose(value: Theme | null) {
    setOverride(value);
    try {
      if (value) localStorage.setItem(storageKey, value);
      else localStorage.removeItem(storageKey);
    } catch {
      // Keep the choice in memory for this visit.
    }
  }

  return (
    <div className="theme-controls">
      {override && (
        <button
          type="button"
          onClick={() => choose(null)}
          aria-label="Use browser theme"
          title="Use browser theme"
        >
          <Desktop size={19} aria-hidden />
        </button>
      )}
      <button
        type="button"
        onClick={() => choose(next)}
        aria-label={`Switch to ${next} mode`}
        title={`Switch to ${next === "light" ? "Alucard" : "Nosferatu"}`}
      >
        {theme === "dark" ? (
          <Sun size={21} aria-hidden />
        ) : (
          <Moon size={21} aria-hidden />
        )}
      </button>
    </div>
  );
}
