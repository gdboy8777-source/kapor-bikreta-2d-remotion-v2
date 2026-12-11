// QA helper: renders FilmFrame (pure SVG) to PNG with resvg.   usage: npx tsx scripts/still.tsx 12.5 30 ...  (seconds)
// (resvg panics on translucent groups that fall completely outside the canvas → render on a 5x bigger canvas, crop later)
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Resvg } from "@resvg/resvg-js";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { FilmFrame } from "../src/film/Film";

const FF = process.env.FFMPEG || "/tmp/work/ff/node_modules/ffmpeg-static/ffmpeg";
const secs = process.argv.slice(2).map(Number);
fs.mkdirSync("_ref/st", { recursive: true });
for (const s of secs) {
  const frame = Math.round(s * 30);
  const svg = renderToStaticMarkup(<FilmFrame frame={frame} />)
    .replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" `)
    .replace('width="1080" height="1920" viewBox="0 0 1080 1920"', 'width="5400" height="9600" viewBox="-2160 -3840 5400 9600"');
  const png = new Resvg(svg, { fitTo: { mode: "width", value: 2700 } }).render().asPng();
  fs.writeFileSync(`/tmp/big.png`, png);
  execFileSync(FF, ["-v", "error", "-y", "-i", "/tmp/big.png", "-vf", "crop=540:960:1080:1920", `_ref/st/s_${s}.png`]);
}
console.log("done", secs.join(","));
