import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { FPS, H, TOTAL, W, Who } from "./consts";
import { Actor, CastDefs, Pose } from "./Actor";
import { Backdrop, WashProps, YardTable } from "./Scenes";
import { beatAt, cameraAt, lineAt, lipAt, partnerOf, placeAt, poseAt, speakerAt } from "./script";
import { LINES } from "./dialogue";
import { clamp, hash, lerp, smooth } from "./math";
import { DecorDefs, Foreground, Grade } from "./Decor";

const Dust: React.FC<{ t: number }> = ({ t }) => (
  <g fill="#fff4d0">
    {Array.from({ length: 34 }).map((_, i) => {
      const x = ((hash(i) * W + t * (8 + hash(i + 3) * 18) + Math.sin(t * 0.6 + i) * 20) % (W + 40)) - 20;
      const y = (hash(i + 9) * H - t * (10 + hash(i + 5) * 22) + H * 4) % H;
      return <circle key={i} cx={x} cy={y} r={1.5 + hash(i + 2) * 3.4} opacity={0.1 + hash(i + 7) * 0.28} />;
    })}
  </g>
);

const ORDER: Record<string, Who[]> = {
  yard: ["Y", "M"],
  wall: ["M", "W"],
  forest: ["B", "E", "M"],
};

// 0..1 : is `who` in the middle of a line (smooth in / out) – used to raise the hands and open up the body language
const talkAmount = (who: Who, t: number) => {
  let a = 0;
  for (const l of LINES) {
    if (l.who !== who) continue;
    const u = smooth((t - (l.t0 - 0.25)) / 0.3) * smooth((l.t1 + 0.45 - t) / 0.5);
    if (u > a) a = u;
  }
  return a;
};

/** eye contact: everybody looks at the person they are talking to (head + eyes), with tiny natural saccades */
const withGaze = (w: Who, pose: Pose, t: number, seed: number): Pose => {
  const pw = partnerOf(w, t);
  if (!pw || w === "B") return pose;
  const me = placeAt(w, t);
  const other = placeAt(pw, t);
  const dx = other.x - me.x;
  if (Math.abs(dx) < 30) return pose;
  const dir = dx > 0 ? 1 : -1;
  let wgt = 1;
  const working = pose.hy > 0.3 && pose.drop < 0.6;
  if (working) wgt = 0;
  if (w === "W") {
    // she works at the pots, but looks up at him whenever he is talking (and for her own line)
    const speaking = speakerAt(t);
    const glance = speaking === "M" ? smooth((Math.sin(t * 1.15 + 1) - 0.1) * 3) : 0;
    wgt = speaking === "W" || (t > 34.4 && t < 36.2) ? 1 : glance * 0.95;
  }
  if (wgt <= 0) return pose;
  const sac = Math.sin(t * 1.7 + seed) * 0.1 + Math.sin(t * 4.3 + seed * 2) * 0.05;
  const sacY = Math.sin(t * 2.3 + seed) * 0.08;
  const dropDiff = (placeAt(pw, t) ? 0 : 0) + (poseAt(pw, t).drop - pose.drop) * 0.25;
  const o: Pose = { ...pose };
  o.hx = lerp(pose.hx, dir * clamp(Math.abs(pose.hx), 0.5, 0.92), wgt);
  o.ex = lerp(pose.ex, dir * 0.95 + sac, wgt);
  o.ey = lerp(pose.ey, 0.05 + dropDiff + sacY, wgt);
  o.hy = lerp(pose.hy, Math.max(0, pose.hy * 0.3), wgt);
  return o;
};

export const FilmFrame: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const cam = cameraAt(t);
  const speaker = speakerAt(t);
  const lipRaw = lipAt(frame);
  const beat = beatAt(t);
  const fade = Math.min(1, (frame + 1) / 6) * Math.min(1, (TOTAL - 1 - frame) / 12);

  const actor = (w: Who) => {
    const p = placeAt(w, t);
    let opacity = 1;
    if (w === "M" && t > 44.45 && t < 45.4) opacity = clamp(1 - (t - 44.55) / 0.5);
    const seed = { Y: 2, M: 5, W: 8, E: 11, B: 14 }[w];
    const partner = partnerOf(w, t);
    const react = partner && speaker === partner ? beat : 0;
    return (
      <Actor
        key={w}
        id={w}
        pose={withGaze(w, poseAt(w, t), t, seed)}
        t={t}
        f={frame}
        x={p.x}
        y={p.y}
        scale={w === "B" ? 0.97 : 1}
        walk={p.walk}
        phase={p.phase}
        opacity={opacity}
        seed={seed}
        lip={speaker === w ? lipRaw : undefined}
        beat={speaker === w ? beat : 0}
        react={react}
        talk={talkAmount(w, t)}
        filter={`url(#toon-${cam.scene})`}
      />
    );
  };

  const order = ORDER[cam.scene].filter((w) => cam.cast.includes(w));
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <CastDefs />
      <DecorDefs />
      <g transform={`translate(${W / 2},${H / 2}) scale(${cam.z}) translate(${-cam.cx},${-cam.cy})`}>
        <Backdrop scene={cam.scene} t={t} />
        {cam.scene === "yard" ? (
          <>
            {actor("Y")}
            <YardTable />
            {actor("M")}
          </>
        ) : cam.scene === "wall" ? (
          <>
            {actor("M")}
            {actor("W")}
            <WashProps t={t} />
          </>
        ) : (
          order.map((w) => actor(w))
        )}
      </g>
      <Foreground scene={cam.scene} t={t} camX={cam.cx} />
      <Grade scene={cam.scene} t={t} frame={frame} />
      <Dust t={t} />
      <rect width={W} height={H} fill="#000" opacity={1 - fade} />
    </svg>
  );
};

// ───────────────────────── captions (TikTok / Reels style, Bangla) ─────────────────────────
const FONT = "HindSiliguri, 'Hind Siliguri', 'Noto Sans Bengali', sans-serif";
const easeOutBack = (x: number) => {
  const c1 = 1.9;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

const paginate = (words: { w: string; s: number; e: number }[]) => {
  const pages: { w: string; s: number; e: number }[][] = [];
  let cur: typeof words = [];
  let chars = 0;
  for (const wd of words) {
    const n = [...wd.w].length;
    if (cur.length >= 4 || (cur.length >= 2 && chars + n > 15)) {
      pages.push(cur);
      cur = [];
      chars = 0;
    }
    cur.push(wd);
    chars += n;
  }
  if (cur.length) pages.push(cur);
  return pages;
};
const PAGES = LINES.map((l) => ({ who: l.who, pages: paginate(l.words) }));

export const Captions: React.FC<{ t: number }> = ({ t }) => {
  // find the page that should be on screen
  let page: { w: string; s: number; e: number }[] | null = null;
  let nextStart = 99;
  for (const L of PAGES) {
    for (let i = 0; i < L.pages.length; i++) {
      const p = L.pages[i];
      const start = p[0].s - 0.1;
      const nxt = L.pages[i + 1];
      const end = nxt ? nxt[0].s - 0.1 : p[p.length - 1].e + 0.35;
      if (t >= start && t < end) {
        page = p;
        nextStart = end;
      }
    }
  }
  if (!page) return null;
  const appear = clamp((t - (page[0].s - 0.1)) / 0.12);
  const lift = (1 - easeOutBack(appear)) * 26;
  let active = -1;
  for (let i = 0; i < page.length; i++) if (t >= page[i].s - 0.02) active = i;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 128,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "4px 40px",
        padding: "0 56px",
        transform: `translateY(${lift}px) scale(${0.94 + 0.06 * appear})`,
        opacity: clamp(appear * 1.4) * (nextStart - t < 0.08 ? clamp((nextStart - t) / 0.08) : 1),
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 90,
        lineHeight: 1.28,
        textAlign: "center",
      }}
    >
      {page.map((wd, i) => {
        const isActive = i === active;
        const k = isActive ? clamp((t - wd.s) / 0.16) : 1;
        const pop = isActive ? 1 + 0.24 * Math.sin(Math.min(1, k) * Math.PI * 0.5) * (1 - 0.35 * k) + 0.06 * easeOutBack(k) : 1;
        const spoken = i < active;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              color: isActive ? "#FFE53B" : spoken ? "#FFFFFF" : "rgba(255,255,255,0.92)",
              WebkitTextStroke: "11px #1b0b05",
              paintOrder: "stroke fill",
              transform: `scale(${pop}) translateY(${isActive ? -6 * (1 - k * 0.4) : 0}px)`,
              transformOrigin: "50% 70%",
              textShadow: isActive
                ? "0 0 26px rgba(255,214,64,0.95), 0 0 58px rgba(255,150,0,0.65), 0 8px 0 rgba(0,0,0,0.35)"
                : "0 6px 0 rgba(0,0,0,0.4), 0 10px 22px rgba(0,0,0,0.55)",
              filter: isActive ? "brightness(1.08)" : undefined,
              willChange: "transform",
            }}
          >
            {wd.w}
          </span>
        );
      })}
    </div>
  );
};

// ───────────────────────── channel watermark ─────────────────────────
export const Watermark: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: 74,
      right: 54,
      opacity: 0.25,
      display: "flex",
      alignItems: "center",
      gap: 14,
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: 54,
      letterSpacing: 1,
      color: "#fff",
      textShadow: "0 3px 10px rgba(0,0,0,0.6)",
    }}
  >
    <svg width={46} height={46} viewBox="0 0 46 46">
      <circle cx={23} cy={23} r={21} fill="none" stroke="#fff" strokeWidth={4} />
      <path d="M 12,30 L 23,10 L 34,30 M 16,24 L 30,24" stroke="#fff" strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    Amagolpo
  </div>
);

export type FilmProps = { voice: string; sfx: string };

export const Film: React.FC<FilmProps> = ({ voice, sfx }) => {
  const frame = useCurrentFrame();
  const [handle] = useState(() => delayRender("load Bangla font"));
  useEffect(() => {
    const f = new FontFace("HindSiliguri", `url(${staticFile("fonts/HindSiliguri-Bold.ttf")})`, { weight: "700" });
    f.load()
      .then((ff) => {
        document.fonts.add(ff);
        continueRender(handle);
      })
      .catch(() => continueRender(handle));
  }, [handle]);
  const fr = clamp(frame, 0, TOTAL - 1);
  const t = fr / FPS;
  const fade = Math.min(1, (fr + 1) / 6) * Math.min(1, (TOTAL - 1 - fr) / 12);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <FilmFrame frame={fr} />
      <AbsoluteFill style={{ opacity: fade }}>
        <Captions t={t} />
        <Watermark />
      </AbsoluteFill>
      <Audio src={voice} volume={1} />
      <Audio src={sfx} volume={1} />
    </AbsoluteFill>
  );
};
