// Writes the color tokens into src/app/globals.css, between the BEGIN and END markers,
// from src/lib/color/palette.ts. Run after changing the palette: npm run color:tokens
import { readFileSync, writeFileSync } from "node:fs";
import { BEGIN, END, css } from "../src/lib/color/palette";

const path = new URL("../src/app/globals.css", import.meta.url);
const file = readFileSync(path, "utf8");
const start = file.indexOf(BEGIN);
const end = file.indexOf(END);
if (start === -1 || end === -1) throw new Error("globals.css has no color token markers");
writeFileSync(path, file.slice(0, start) + css() + file.slice(end + END.length));
console.log("Wrote the color tokens to src/app/globals.css");
