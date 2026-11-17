"use client";
// The theme switch for the /components review page: System, Light, Dark as three icon
// toggle buttons in a floating pill, a group labelled "Theme". The chosen one is filled
// and pressed. D
// cycles the themes, except while typing in a field; the group's description says so.
import { type ReactElement, useEffect, useId, useSyncExternalStore } from "react";
import { FloatingPill, IconButton, MoonIcon, SunIcon, SystemIcon } from "@/components/ui";
import { PARAM, STORAGE_KEY, THEMES, type Theme, initialTheme, isTheme } from "./theme";

const buttons: Record<Theme, { label: string; icon: ReactElement }> = {
  system: { label: "System theme", icon: <SystemIcon /> },
  light: { label: "Light theme", icon: <SunIcon /> },
  dark: { label: "Dark theme", icon: <MoonIcon /> },
};

// The data-theme attribute on <html> is the one source of truth.
const read = (): Theme => {
  const t = document.documentElement.getAttribute("data-theme");
  return isTheme(t) ? t : "system";
};

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function apply(theme: Theme) {
  const root = document.documentElement;
  if (theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
}

function choose(theme: Theme) {
  apply(theme);

  const url = new URL(window.location.href);
  if (theme === "system") url.searchParams.delete(PARAM);
  else url.searchParams.set(PARAM, theme);
  window.history.replaceState(window.history.state, "", url);

  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage is blocked: the choice still holds for this page and its URL.
  }
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, read, () => "system" as const);
  const hint = useId();

  useEffect(() => {
    // The inline script has already applied the theme; apply it again here in case this
    // page was reached by client navigation, which doesn't run that script. A remembered
    // choice also goes into the URL so the address can be shared as it is. On the way out
    // the attribute is cleared, so other pages follow the system again.
    const current = initialTheme();
    apply(current);
    if (current !== "system" && !new URL(window.location.href).searchParams.has(PARAM)) choose(current);
    return () => document.documentElement.removeAttribute("data-theme");
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "d" && e.key !== "D") return;
      if (e.repeat || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (target.isContentEditable || target.closest("input, textarea, select")) return;
      choose(THEMES[(THEMES.indexOf(read()) + 1) % THEMES.length]);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="ms-auto">
      <FloatingPill layout="group" role="group" aria-label="Theme" aria-describedby={hint} aria-keyshortcuts="D">
        {THEMES.map((t) => (
          <IconButton
            key={t}
            icon={buttons[t].icon}
            label={buttons[t].label}
            pressed={t === theme}
            onClick={() => choose(t)}
          />
        ))}
      </FloatingPill>
      <span id={hint} hidden>
        Press D to cycle System, Light and Dark.
      </span>
    </div>
  );
}
