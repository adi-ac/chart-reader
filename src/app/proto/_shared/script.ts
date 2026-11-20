// PROTOTYPE (2026-11-20): the pre-paint script for the shared panel (Panel.tsx), kept out of
// the client module so a server page can call it. Delete with src/app/proto/_shared.
import type { PanelControl } from "./Panel";

// Runs before the page paints: the choices from the URL onto <html>.
export function panelScript(prefix: string, controls: PanelControl[]) {
  const spec = controls.map((c) => ({ id: c.id, today: c.today, values: c.options.map((o) => o.value) }));
  return `(() => {
  const p = new URLSearchParams(location.search);
  const r = document.documentElement;
  r.setAttribute("data-${prefix}-view", p.get("view") === "today" ? "today" : "picks");
  for (const c of ${JSON.stringify(spec)}) {
    const v = p.get(c.id);
    r.setAttribute("data-${prefix}-" + c.id, c.values.includes(v) ? v : c.today);
  }
})();`;
}
