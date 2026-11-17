// The theme choice: System (follow the OS), Light or Dark, set by the switch in the header
// row (ThemeToggle). The choice lives on <html> as data-theme (absent for System), which the
// color tokens already respond to. A shared link carries it as ?theme=; the last choice is
// also kept in localStorage. The URL wins over storage. The root layout runs
// applyThemeScript on every page.

export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export const STORAGE_KEY = "chartreader:theme";
export const PARAM = "theme";

export const isTheme = (v: unknown): v is Theme => THEMES.includes(v as Theme);

// Runs inline before the page paints, so the first frame is already in the right theme.
// Kept as plain ES5 with no imports: it is sent as a string. Storage can throw when
// blocked, so every access is wrapped.
export const applyThemeScript = `(function(){
var d=document.documentElement,t=null;
try{t=new URLSearchParams(location.search).get(${JSON.stringify(PARAM)})}catch(e){}
if(t!=="system"&&t!=="light"&&t!=="dark"){t=null;try{t=localStorage.getItem(${JSON.stringify(STORAGE_KEY)})}catch(e){}}
if(t==="light"||t==="dark")d.setAttribute("data-theme",t);else d.removeAttribute("data-theme");
})()`;

// The same lookup as the script, for the client after hydration.
export function initialTheme(): Theme {
  let t: string | null = new URLSearchParams(window.location.search).get(PARAM);
  if (!isTheme(t)) {
    try {
      t = localStorage.getItem(STORAGE_KEY);
    } catch {
      t = null;
    }
  }
  return isTheme(t) ? t : "system";
}
