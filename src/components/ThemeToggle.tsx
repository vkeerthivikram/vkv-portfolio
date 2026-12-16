import { useEffect, useRef, useState } from "react";
import { Desktop, Moon, Sun } from "./icons";

type Theme = "light" | "dark";
const storageKey = "portfolio-theme";

// One reversible timeline: approach the eclipse, hold the rim, then settle.
function playEclipse(button: HTMLButtonElement, destination: Theme) {
  const running = button.getAnimations({ subtree: true });
  if (running.length) {
    running.forEach((animation) => animation.reverse());
    return;
  }

  const timing: KeyframeAnimationOptions = {
    duration: 650,
    direction: destination === "dark" ? "normal" : "reverse",
  };
  const glide = "cubic-bezier(0.77, 0, 0.175, 1)";
  const thumb = button.querySelector(".theme-thumb")!;
  thumb.animate([
    { transform: "translateX(0)", easing: glide },
    { transform: "translateX(50%)", offset: 0.38 },
    { transform: "translateX(50%)", offset: 0.62, easing: glide },
    { transform: "translateX(100%)" },
  ], timing);

  // Hide the outline icons while the glass crosses their positions.
  button.querySelectorAll(":scope > svg").forEach((icon) => {
    icon.animate([
      { opacity: 1 },
      { opacity: 0, offset: 0.16 },
      { opacity: 0, offset: 0.84 },
      { opacity: 1 },
    ], timing);
  });

  const fade = [
    { opacity: 1, transform: "scale(1)" },
    { opacity: 1, transform: "scale(1)", offset: 0.18 },
    { opacity: 0, transform: "scale(.9)", offset: 0.42 },
    { opacity: 0, transform: "scale(.9)" },
  ];
  thumb.querySelector(".theme-sun")!.animate(fade, timing);
  thumb.querySelector(".theme-moon")!.animate(fade, {
    ...timing,
    direction: destination === "dark" ? "reverse" : "normal",
  });
  thumb.querySelector(".theme-corona")!.animate([
    { opacity: 0 },
    { opacity: 0, offset: 0.23 },
    { opacity: 1, offset: 0.4 },
    { opacity: 1, offset: 0.6 },
    { opacity: 0, offset: 0.77 },
    { opacity: 0 },
  ], timing);
}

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
  const toggle = useRef<HTMLButtonElement>(null);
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

  function choose(value: Theme | null, pointer = false) {
    const button = toggle.current;
    if (button && value && pointer && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      playEclipse(button, value);
    } else {
      button?.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    }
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
          className="theme-reset"
          type="button"
          onClick={() => choose(null)}
          aria-label="Use browser theme"
          title="Use browser theme"
        >
          <Desktop size={19} aria-hidden />
        </button>
      )}
      <button
        ref={toggle}
        className="theme-toggle"
        type="button"
        onClick={(event) => choose(next, event.detail > 0)}
        aria-label={`Switch to ${next} mode`}
        title={`Switch to ${next === "light" ? "Alucard" : "Nosferatu"}`}
      >
        <Sun size={16} aria-hidden />
        <Moon size={16} aria-hidden />
        <span className="theme-thumb" aria-hidden="true">
          <Sun className="theme-sun" size={22} weight="fill" />
          <Moon className="theme-moon" size={20} weight="fill" />
          <span className="theme-corona" />
        </span>
      </button>
    </div>
  );
}
