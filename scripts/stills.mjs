// QA: node scripts/stills.mjs 3 18.5 31  -> out/stills/s_<sec>.png (needs Chrome libs). Optional env SCALE (default 0.5)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";
const secs = process.argv.slice(2).map(Number);
const scale = Number(process.env.SCALE || 0.5);
const serveUrl = await bundle({ entryPoint: path.resolve("src/remotion/index.ts") });
const comp = await selectComposition({ serveUrl, id: "Film" });
fs.mkdirSync("out/stills", { recursive: true });
for (const s of secs) {
  await renderStill({ composition: comp, serveUrl, frame: Math.round(s * 30), output: `out/stills/s_${s}.png`, scale });
  console.log("still", s);
}
