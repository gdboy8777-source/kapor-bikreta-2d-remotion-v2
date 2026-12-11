import React from "react";
import { AbsoluteFill, Audio, useCurrentFrame } from "remotion";
import { FPS, H, TOTAL, W, Who } from "./consts";
import { Actor, CastDefs } from "./Actor";
import { Backdrop, PileCutaway, WashProps, YardTable } from "./Scenes";
import { cameraAt, lipAt, placeAt, poseAt, speakerAt } from "./script";
import { clamp, hash } from "./math";

const Dust: React.FC<{ t: number }> = ({ t }) => (
  <g fill="#fff4d0">
    {Array.from({ length: 26 }).map((_, i) => {
      const x = ((hash(i) * W + t * (8 + hash(i + 3) * 18) + Math.sin(t * 0.6 + i) * 20) % (W + 40)) - 20;
      const y = (hash(i + 9) * H - t * (10 + hash(i + 5) * 22) + H * 4) % H;
      return <circle key={i} cx={x} cy={y} r={1.5 + hash(i + 2) * 3} opacity={0.08 + hash(i + 7) * 0.2} />;
    })}
  </g>
);

const Overlay: React.FC<{ t: number }> = ({ t }) => (
  <g pointerEvents="none">
    <defs>
      <radialGradient id="vig" cx="0.5" cy="0.47" r="0.78">
        <stop offset="0.52" stopColor="#1a0d06" stopOpacity="0" />
        <stop offset="1" stopColor="#1a0d06" stopOpacity="0.5" />
      </radialGradient>
      <linearGradient id="shaft" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffe3a0" stopOpacity="0.26" />
        <stop offset="0.6" stopColor="#ffe3a0" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#shaft)" />
    <Dust t={t} />
    <rect width={W} height={H} fill="url(#vig)" />
  </g>
);

const ORDER: Record<string, Who[]> = {
  yard: ["Y", "M"],
  wall: ["M", "W"],
  forest: ["B", "E", "M"],
};

export const FilmFrame: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const cam = cameraAt(t);
  const speaker = speakerAt(t);
  const lipRaw = lipAt(frame);
  const fade = Math.min(1, (frame + 1) / 6) * Math.min(1, (TOTAL - 1 - frame) / 12);

  const actor = (w: Who) => {
    const p = placeAt(w, t);
    let opacity = 1;
    if (w === "M" && t > 44.45 && t < 45.4) opacity = clamp(1 - (t - 44.55) / 0.5);
    const seed = { Y: 2, M: 5, W: 8, E: 11, B: 14 }[w];
    return (
      <Actor
        key={w}
        id={w}
        pose={poseAt(w, t)}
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
      />
    );
  };

  const order = ORDER[cam.scene].filter((w) => cam.cast.includes(w));
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <CastDefs />
      <g transform={`translate(${W / 2},${H / 2}) scale(${cam.z}) translate(${-cam.cx},${-cam.cy})`}>
        <Backdrop scene={cam.scene} t={t} />
        {cam.scene === "yard" && t >= 9.0 && t < 10.375 ? (
          <PileCutaway t={t} />
        ) : cam.scene === "yard" ? (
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
      <Overlay t={t} />
      <rect width={W} height={H} fill="#000" opacity={1 - fade} />
    </svg>
  );
};

export type FilmProps = { voice: string; sfx: string };

export const Film: React.FC<FilmProps> = ({ voice, sfx }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <FilmFrame frame={clamp(frame, 0, TOTAL - 1)} />
      <Audio src={voice} volume={1} />
      <Audio src={sfx} volume={1} />
    </AbsoluteFill>
  );
};
