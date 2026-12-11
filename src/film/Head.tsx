import React from "react";
import { INK, SW } from "./consts";

export type HairKind = "curly" | "messy" | "crop" | "woman" | "sidepart" | "wave" | "elder" | "saree" | "burqa";

export interface Spec {
  id: string;
  skin: string;
  skinShade: string;
  hair: HairKind;
  hairColor: string;
  mustache: "walrus" | "thin" | "none";
  stubble: boolean;
  browW: number;
  browColor: string;
  eyeScale: number;
  rx: number;
  ry: number;
  jaw: number; // chin fullness (0 narrow .. 1 round)
  bags: boolean;
  wrinkles: boolean;
  lashes: boolean;
  bindi: boolean;
  noseRing: boolean;
  earring: boolean;
  noseSize: number;
  cloth?: string; // saree / veil colour
  cloth2?: string;
}

export interface FaceState {
  hx: number;
  hy: number;
  ex: number;
  ey: number;
  bro: number;
  ang: number;
  lid: number; // droop 0..1 (before blink)
  blink: number;
  smile: number;
  mo: number;
  chew: number;
  speaking: boolean;
  open: number; // 0..1
  shape: number; // 0 A, 1 O, 2 E, 3 teeth
  f: number; // frame, for chew oscillation
  push?: number; // emphasis 0..1 (brow flash)
}

const DARK = "#5a2330";

const Eye: React.FC<{ id: string; side: -1 | 1; spec: Spec; lid: number; px: number; py: number; scaleX: number }> = ({ id, side, spec, lid, px, py, scaleX }) => {
  const rx = 19 * spec.eyeScale;
  const ry = 22 * spec.eyeScale;
  const L = Math.max(-0.1, Math.min(1, lid));
  const lidY = -ry + 2 * ry * L;
  const clip = `eye-${id}-${side}`;
  return (
    <g transform={`scale(${scaleX},1)`}>
      <defs>
        <radialGradient id={`iris-${id}-${side}`} cx="0.45" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#a87a45" />
          <stop offset="0.55" stopColor="#5e3b1f" />
          <stop offset="1" stopColor="#24130a" />
        </radialGradient>
      </defs>
      <clipPath id={clip}>
        <ellipse rx={rx} ry={ry} />
      </clipPath>
      <ellipse rx={rx} ry={ry} fill="#fffdf6" />
      <g clipPath={`url(#${clip})`}>
        <ellipse rx={rx} ry={ry} fill="#d9cfc0" opacity={0.0} />
        <rect x={-rx} y={-ry} width={rx * 2} height={ry * 0.9} fill="#b9a99a" opacity={0.35} />
        <circle cx={px} cy={py + 3} r={12.6 * spec.eyeScale} fill={`url(#iris-${id}-${side})`} stroke="#1a0e08" strokeWidth={1.6} />
        <circle cx={px} cy={py + 3} r={6.2 * spec.eyeScale} fill="#0d0708" />
        <circle cx={px + 4.2} cy={py - 2.2} r={4.3} fill="#fff" />
        <circle cx={px - 4.4} cy={py + 7.6} r={1.9} fill="#fff" opacity={0.85} />
        {L > 0.01 && <rect x={-rx - 3} y={-ry - 3} width={rx * 2 + 6} height={lidY + ry + 3} fill={spec.skin} />}
      </g>
      <ellipse rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={spec.lashes ? 4.6 : 4} />
      <path d={`M ${-rx - 1},-2 A ${rx + 1} ${ry + 1} 0 0 1 ${rx + 1},-2`} stroke={INK} strokeWidth={spec.lashes ? 8 : 6.4} fill="none" strokeLinecap="round" />
      <path d={`M ${-rx + 4},${ry + 9} Q 0,${ry + 17} ${rx - 4},${ry + 9}`} stroke={INK} strokeOpacity={0.22} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      {L > 0.04 && <path d={`M ${-rx},${lidY} Q 0,${lidY + 3} ${rx},${lidY}`} stroke={INK} strokeWidth={4.2} fill="none" />}
      {spec.lashes && <path d={`M ${side * 16},-16 l ${side * 11},-9 M ${side * 19},-8 l ${side * 11},-3`} stroke={INK} strokeWidth={3.6} strokeLinecap="round" />}
      {spec.bags && <path d={`M ${-rx + 2},${ry + 6} Q 0,${ry + 14} ${rx - 2},${ry + 6}`} stroke={INK} strokeOpacity={0.45} strokeWidth={2.6} fill="none" strokeLinecap="round" />}
    </g>
  );
};

const Mouth: React.FC<{ s: FaceState; spec: Spec }> = ({ s, spec }) => {
  const line = { stroke: INK, strokeWidth: 4.6, fill: "none", strokeLinecap: "round" as const };
  const chewY = s.chew > 0.05 ? (0.5 + 0.5 * Math.sin(s.f * 0.85)) * 6 * s.chew : 0;
  if (s.speaking && s.open > 0.06) {
    const o = s.open;
    const id = `m-${spec.id}`;
    const rg = Math.max(0, Math.min(1, (s.ang - 0.35) / 0.55)); // rage: keeps the lip-sync, only restyles the mouth
    const w = ([17, 11, 23, 21][s.shape] + o * 3) * (1 + rg * 0.1);
    const hgt = [5 + o * 17, 4 + o * 15, 2 + o * 9, 3 + o * 11][s.shape] * (1 + rg * 0.12);
    const sm = s.smile * 5 - rg * 6;
    const d = `M ${-w},${-2 - sm * 0.4} Q 0,${-6} ${w},${-2 - sm * 0.4} Q 0,${hgt * 2 + 2 + sm} ${-w},${-2 - sm * 0.4} Z`;
    return (
      <g>
        <clipPath id={id}>
          <path d={d} />
        </clipPath>
        <path d={d} fill={DARK} />
        <g clipPath={`url(#${id})`}>
          <ellipse cy={hgt * 1.7} rx={w * 0.62} ry={hgt * 0.85 + 2} fill="#e0707f" />
          {(s.shape === 3 || rg > 0.4) && <path d={`M ${-w + 3},-4 Q 0,-8 ${w - 3},-4 L ${w - 5},${3 + o * 2} Q 0,0 ${-w + 5},${3 + o * 2} Z`} fill="#fffdf6" />}
          {rg > 0.4 && o > 0.25 && <path d={`M ${-w + 4},${hgt * 2 - 2} Q 0,${hgt * 2 + 4} ${w - 4},${hgt * 2 - 2} L ${w - 6},${hgt * 2 - 7 - o * 2} Q 0,${hgt * 2 - 4 - o * 2} ${-w + 6},${hgt * 2 - 7 - o * 2} Z`} fill="#fffdf6" />}
          {s.shape === 2 && o > 0.35 && <path d={`M ${-w + 4},-4 Q 0,-8 ${w - 4},-4 L ${w - 6},2 Q 0,-1 ${-w + 6},2 Z`} fill="#fffdf6" />}
        </g>
        <path d={d} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
    );
  }
  if (s.mo > 0.15) {
    return <ellipse cy={6 + chewY} rx={10 + s.mo * 4} ry={5 + 13 * s.mo} fill={DARK} stroke={INK} strokeWidth={4} />;
  }
  const w = 22;
  const cy = s.smile * 22 + chewY;
  const ey = -s.smile * 5;
  return (
    <g>
      <path d={`M ${-w * 0.55},${ey + 11 + chewY * 0.3 + s.smile * 3} Q 0,${cy + 12 + chewY * 0.4} ${w * 0.55},${ey + 11 + chewY * 0.3 + s.smile * 3}`} stroke="#7a3328" strokeOpacity={0.4} strokeWidth={3.4} fill="none" strokeLinecap="round" />
      <path d={`M ${-w},${ey + chewY * 0.3} Q 0,${cy} ${w},${ey + chewY * 0.3}`} {...line} />
      {s.smile > 0.55 && <path d={`M ${-w + 2},${ey + 1} Q 0,${cy + 3} ${w - 2},${ey + 1} Q 0,${cy - 3} ${-w + 2},${ey + 1} Z`} fill="#fffdf6" opacity={Math.min(1, (s.smile - 0.55) * 2.4)} />}
      {s.chew > 0.2 && <path d={`M ${-w * 0.6},${chewY + 3} Q 0,${chewY + 8} ${w * 0.6},${chewY + 3}`} stroke={INK} strokeWidth={2.4} fill="none" opacity={0.45} />}
    </g>
  );
};

// ─────────── hair ───────────
const CAP = "M -104,-6 C -112,-128 112,-128 104,-6 C 92,-52 44,-84 0,-82 C -44,-84 -92,-52 -104,-6 Z";
const FRINGE = "M -104,-6 C -112,-128 112,-128 104,-6 C 96,-34 70,-52 40,-50 C 20,-64 -20,-64 -40,-50 C -70,-52 -96,-34 -104,-6 Z";

const curls: [number, number, number][] = (() => {
  const out: [number, number, number][] = [];
  for (let i = 0; i < 11; i++) {
    const a = (200 + i * 14) * (Math.PI / 180);
    out.push([Math.cos(a) * 104, -6 + Math.sin(a) * 112, 29]);
  }
  for (let i = 0; i < 8; i++) {
    const a = (212 + i * 19) * (Math.PI / 180);
    out.push([Math.cos(a) * 78, -18 + Math.sin(a) * 92, 31]);
  }
  out.push([-102, -30, 22], [102, -30, 22], [-106, 2, 16], [106, 2, 16], [-40, -62, 20], [38, -64, 20], [0, -70, 21]);
  return out;
})();

const HairBack: React.FC<{ spec: Spec }> = ({ spec }) => {
  const c = spec.hairColor;
  if (spec.hair === "saree") {
    const y = spec.cloth ?? "#e8c63a";
    return (
      <g strokeLinejoin="round">
        <path d="M -128,190 C -150,-30 -128,-150 0,-152 C 128,-150 150,-30 128,190 Z" fill={y} stroke={INK} strokeWidth={SW} />
        <path d="M -128,190 C -150,-30 -134,-110 -92,-136 C -104,-60 -108,60 -100,190 Z" fill={spec.cloth2 ?? "#f1ece0"} stroke={INK} strokeWidth={4} />
        <path d="M -118,40 q 6,60 2,130 M -108,20 q 8,70 4,150" stroke="#8f7fa0" strokeWidth={3} fill="none" opacity={0.7} />
      </g>
    );
  }
  if (spec.hair === "woman")
    return (
      <g>
        <circle cx={70} cy={-112} r={46} fill={c} stroke={INK} strokeWidth={SW} />
        <path d="M 62,-150 q 24,16 22,44 M 44,-130 q 30,6 40,34" stroke="#6a5a78" strokeWidth={3} fill="none" opacity={0.5} />
        
      </g>
    );
  return null;
};

const HairFront: React.FC<{ spec: Spec }> = ({ spec }) => {
  const c = spec.hairColor;
  const hi = "#6a5a78";
  switch (spec.hair) {
    case "curly":
      return (
        <g strokeLinejoin="round">
          {curls.map(([x, y, r], i) => (
            <circle key={"s" + i} cx={x} cy={y} r={r} fill={c} stroke={INK} strokeWidth={SW} />
          ))}
          {curls.map(([x, y, r], i) => (
            <circle key={"f" + i} cx={x} cy={y} r={r - 1} fill={c} />
          ))}
          <path d={FRINGE} fill={c} />
          <path d="M -70,-92 q 10,-14 26,-12 M -10,-104 q 14,-12 28,-6 M 52,-92 q 12,-8 24,2 M -96,-48 q 6,-16 20,-22" stroke={hi} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.55} />
          <path d="M -102,-6 C -96,-34 -70,-52 -40,-50 C -20,-64 20,-64 40,-50 C 70,-52 96,-34 102,-6" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    case "messy": {
      const spikes = [
        [-92, -58, -112, -80], [-62, -90, -74, -118], [-24, -104, -26, -132], [14, -106, 26, -134],
        [50, -96, 70, -120], [80, -74, 106, -90],
      ];
      return (
        <g strokeLinejoin="round">
          {spikes.map(([x1, y1, x2, y2], i) => {
            const nx = -(y2 - y1) * 0.42;
            const ny = (x2 - x1) * 0.42;
            return <path key={i} d={`M ${x1 - nx},${y1 - ny} Q ${(x1 + x2) / 2 + nx * 0.5},${(y1 + y2) / 2 + ny * 0.5} ${x2},${y2} Q ${(x1 + x2) / 2 - nx * 0.2},${(y1 + y2) / 2 - ny * 0.2} ${x1 + nx},${y1 + ny} Z`} fill={c} stroke={INK} strokeWidth={SW - 1} />;
          })}
          <path d={CAP} fill={c} stroke={INK} strokeWidth={SW} />
          <path d="M -60,-70 q -6,-18 4,-34 M 8,-80 q 4,-16 -2,-32 M 60,-64 q 10,-12 8,-30" stroke={hi} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.5} />
          <path d="M -104,-6 C -112,-128 112,-128 104,-6 C 98,-36 84,-58 60,-62 L 44,-74 L 24,-62 L 4,-76 L -14,-60 L -30,-74 L -44,-58 L -52,-70 C -80,-62 -98,-40 -104,-6 Z" fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        </g>
      );
    }
    case "sidepart":
      return (
        <g strokeLinejoin="round">
          <path d="M -104,-6 C -116,-152 116,-152 104,-6 C 100,-38 84,-62 56,-70 C 30,-58 -4,-66 -34,-60 C -68,-56 -92,-40 -104,-6 Z" fill={c} stroke={INK} strokeWidth={SW} />
          <path d="M -26,-112 C -22,-94 -16,-78 -20,-64 M 10,-114 C 30,-104 52,-92 70,-76 M -60,-100 C -66,-84 -76,-72 -88,-60" stroke={hi} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.5} />
        </g>
      );
    case "wave":
      return (
        <g strokeLinejoin="round">
          <path d="M -108,-4 C -132,-118 -54,-156 10,-150 C 76,-154 134,-112 108,-4 C 102,-40 86,-70 58,-80 C 20,-68 -20,-84 -58,-76 C -88,-66 -102,-36 -108,-4 Z" fill={c} stroke={INK} strokeWidth={SW} />
          <path d="M -74,-96 q 10,-26 40,-30 M -24,-118 q 18,-22 50,-14 M 40,-120 q 30,-4 52,22 M -96,-60 q 0,-16 14,-28" stroke={hi} strokeWidth={4.5} fill="none" strokeLinecap="round" opacity={0.5} />
        </g>
      );
    case "elder":
      return (
        <g strokeLinejoin="round">
          <path d="M -104,-6 C -116,-150 116,-150 104,-6 C 100,-38 92,-58 80,-70 C 56,-90 28,-94 0,-92 C -28,-94 -56,-90 -80,-70 C -92,-58 -100,-38 -104,-6 Z" fill={c} stroke={INK} strokeWidth={SW} />
          <path d="M -60,-100 C -30,-112 30,-112 60,-100 M -80,-70 C -82,-50 -88,-30 -94,-14 M 80,-70 C 82,-50 88,-30 94,-14" stroke="#ffffff" strokeWidth={3} fill="none" opacity={0.55} strokeLinecap="round" />
        </g>
      );
    case "saree": {
      const y = spec.cloth ?? "#e8c63a";
      return (
        <g strokeLinejoin="round">
          <path d="M -102,-6 C -114,-140 114,-140 102,-6 C 96,-40 62,-68 0,-72 C -62,-68 -96,-40 -102,-6 Z" fill={c} stroke={INK} strokeWidth={SW} />
          <path d="M 0,-72 C -2,-90 -2,-104 0,-112" stroke={hi} strokeWidth={3} fill="none" opacity={0.8} strokeLinecap="round" />
          <path d="M -106,-22 C -116,-156 116,-156 106,-22 C 104,-52 94,-84 60,-98 C 20,-110 -20,-110 -60,-98 C -94,-84 -104,-52 -106,-22 Z" fill={y} stroke={INK} strokeWidth={SW} />
          <path d="M 98,-30 C 114,20 120,90 106,160 L 82,160 C 96,84 92,12 78,-34 Z" fill={y} stroke={INK} strokeWidth={4.5} />
          <path d="M -100,-40 C -106,10 -108,80 -100,150" stroke={INK} strokeWidth={3} fill="none" opacity={0.35} />
        </g>
      );
    }
    case "burqa":
      return null;
    case "crop":
      return (
        <g strokeLinejoin="round">
          <path d="M -104,-8 C -112,-122 112,-122 104,-8 C 98,-40 76,-62 38,-68 C 0,-74 -44,-68 -76,-52 C -94,-44 -100,-26 -104,-8 Z" fill={c} stroke={INK} strokeWidth={SW} />
          <path d="M -30,-70 C -26,-96 0,-110 30,-108" stroke={hi} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.55} />
          <path d="M -58,-62 C -48,-86 -22,-100 4,-102" stroke={hi} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.4} />
        </g>
      );
    case "woman":
      return (
        <g strokeLinejoin="round">
          <path d="M -108,70 Q -112,52 -108,40 C -122,-146 122,-146 108,40 Q 112,52 108,70 Q 92,56 98,24 C 100,-12 76,-56 4,-82 C -76,-56 -100,-12 -98,24 Q -92,56 -108,70 Z" fill={c} stroke={INK} strokeWidth={SW} />
          <path d="M 4,-82 C 0,-100 2,-118 8,-130" stroke={hi} strokeWidth={3.5} fill="none" opacity={0.7} strokeLinecap="round" />
          <path d="M -90,-60 C -70,-90 -30,-108 0,-110 M 90,-60 C 70,-90 40,-106 10,-110" stroke={hi} strokeWidth={4} fill="none" opacity={0.4} strokeLinecap="round" />
        </g>
      );
  }
};

export const Head: React.FC<{ spec: Spec; s: FaceState }> = ({ spec, s }) => {
  const { rx, ry } = spec;
  const hx = s.hx;
  const fx = hx * 30;
  const fy = s.hy * 25 + s.ey * 3;
  const px = s.ex * 8;
  const py = s.ey * 9;
  const lidL = Math.min(1, s.lid + s.blink * (1 - s.lid));
  // lid raised a touch on surprise / lowered on glare
  const lidAdj = Math.max(-0.12, lidL - s.bro * 0.12);
  const clipId = `head-${spec.id}`;
  const nose = hx * 40;
  const compress = (side: -1 | 1) => 1 - 0.24 * Math.max(0, side * hx);
  const browAng = s.ang * 17; // inner ends down (angry)
  const earY = 8;
  const rage = Math.max(0, Math.min(1, (s.ang - 0.4) / 0.5));
  if (spec.hair === "burqa") {
    const k = spec.cloth ?? "#1c1a1f";
    return (
      <g strokeLinejoin="round">
        <path d="M -118,170 C -150,40 -128,-140 0,-150 C 128,-140 150,40 118,170 Z" fill={k} stroke={INK} strokeWidth={SW} />
        <path d="M -70,-96 C -40,-132 40,-132 70,-96 C 88,-30 84,40 70,110 C 30,130 -30,130 -70,110 C -84,40 -88,-30 -70,-96 Z" fill="#2b272f" />
        <path d="M -60,-70 C -20,-96 40,-96 70,-60 M -84,30 C -60,70 -40,110 -30,150 M 80,10 C 70,60 56,110 40,150" stroke="#4a4552" strokeWidth={4} fill="none" opacity={0.55} strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g>
      <HairBack spec={spec} />
      {/* ears */}
      <g>
        <ellipse cx={-rx + 4} cy={earY} rx={16} ry={20} fill={spec.skin} stroke={INK} strokeWidth={SW} />
        <ellipse cx={rx - 4} cy={earY} rx={16} ry={20} fill={spec.skin} stroke={INK} strokeWidth={SW} />
        <path d={`M ${-rx + 2},${earY - 6} q 6,6 0,14 M ${rx - 2},${earY - 6} q -6,6 0,14`} stroke={INK} strokeWidth={2.6} fill="none" opacity={0.5} />
        {spec.earring && (
          <g>
            <circle cx={-rx + 4} cy={earY + 30} r={8} fill="#e6b33c" stroke={INK} strokeWidth={3} />
            <circle cx={rx - 4} cy={earY + 30} r={8} fill="#e6b33c" stroke={INK} strokeWidth={3} />
          </g>
        )}
      </g>
      <clipPath id={clipId}>
        <ellipse rx={rx} ry={ry} />
      </clipPath>
      <ellipse rx={rx} ry={ry} fill={spec.skin} />
      <g clipPath={`url(#${clipId})`}>
        <ellipse rx={rx} ry={ry} fill={spec.skinShade} opacity={0.55} />
        <ellipse cx={15 - hx * 8} cy={-8} rx={rx} ry={ry} fill={spec.skin} />
        {spec.stubble && <path d={`M -130,26 C -96,58 -70,84 ${fx * 0.4},88 C 70,84 96,58 130,26 L 130,170 L -130,170 Z`} fill={INK} opacity={0.2} />}
        {rage > 0.01 && <ellipse rx={rx} ry={ry} fill="#d8322a" opacity={rage * 0.26} />}
        <g transform={`translate(${fx * 0.7},${fy * 0.7})`}>
          <ellipse cx={-10} cy={-62} rx={52} ry={20} fill="#fff" opacity={0.12} />
          <ellipse cx={-48} cy={26} rx={20} ry={11} fill="#fff" opacity={0.11} />
          <ellipse cx={46} cy={26} rx={20} ry={11} fill="#fff" opacity={0.07} />
          <ellipse cx={nose * 0.5 + 8} cy={80} rx={40} ry={16} fill={spec.skinShade} opacity={0.28} />
        </g>
        {/* cheeks puff while chewing + blush */}
        <g transform={`translate(${fx},${fy})`}>
          <circle cx={-62} cy={40} r={19 + s.chew * 3} fill="#e8788a" opacity={0.22 + Math.max(0, s.smile) * 0.25} />
          <circle cx={62} cy={40} r={19 + s.chew * 3} fill="#e8788a" opacity={0.22 + Math.max(0, s.smile) * 0.25} />
        </g>
      </g>
      <ellipse rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={SW} />
      {s.chew > 0.3 && (
        <g stroke={INK} strokeWidth={3} fill="none" opacity={0.35} strokeLinecap="round">
          <path d={`M ${fx - 66},${54 + fy * 0.5} q 6,10 0,18`} />
          <path d={`M ${fx + 66},${54 + fy * 0.5} q -6,10 0,18`} />
        </g>
      )}
      <g transform={`translate(${fx},${fy})`}>
        {spec.wrinkles && (
          <g stroke={INK} strokeWidth={2.5} opacity={0.5} fill="none" strokeLinecap="round">
            <path d={`M -44,${-72 - s.bro * 8} Q 0,${-82 - s.bro * 10} 44,${-72 - s.bro * 8}`} />
            <path d="M -70,-8 l -13,-5 M -70,2 l -15,2" />
            <path d="M 70,-8 l 13,-5 M 70,2 l 15,2" />
            <path d={`M -36,58 q -7,12 -1,26 M 36,58 q 7,12 1,26`} />
          </g>
        )}
        {([-1, 1] as const).map((side) => {
          const cx = side * 40 * compress(side) + (side * hx > 0 ? -side * 2 : 0);
          return (
            <g key={side} transform={`translate(${cx},-2)`}>
              <Eye id={spec.id} side={side} spec={spec} lid={lidAdj} px={px} py={py} scaleX={compress(side)} />
            </g>
          );
        })}
        {/* brows */}
        {([-1, 1] as const).map((side) => {
          const cx = side * 41 * compress(side);
          const y = -46 - s.bro * 11 + s.lid * 6;
          return (
            <g key={"b" + side} transform={`translate(${cx},${y}) rotate(${-side * browAng})`}>
              <path d={side === -1 ? "M -20,3 Q 0,-9 20,0" : "M -20,0 Q 0,-9 20,3"} stroke={spec.browColor} strokeWidth={spec.browW} fill="none" strokeLinecap="round" />
            </g>
          );
        })}
        {rage > 0.55 && (
          <g stroke="#c4231c" strokeWidth={5} strokeLinecap="round" fill="none" opacity={Math.min(1, (rage - 0.55) * 3)} transform={`translate(${66},${14}) rotate(${Math.sin(s.f * 0.9) * 3})`}>
            <path d="M -14,-10 Q -4,-4 -4,-14 M 14,-10 Q 4,-4 4,-14 M -14,10 Q -4,4 -4,14 M 14,10 Q 4,4 4,14" />
          </g>
        )}
        {/* nose */}
        <path d={`M ${nose * 0.55},8 Q ${nose * 0.55 - 11 * spec.noseSize},${30 * spec.noseSize} ${nose * 0.55 + 6},${33 * spec.noseSize}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        <circle cx={nose * 0.55 + 1} cy={24 * spec.noseSize} r={6.5} fill="#fff" opacity={0.2} />
        <path d={`M ${nose * 0.55 - 12},${34 * spec.noseSize} q 3,5 8,3 M ${nose * 0.55 + 10},${34 * spec.noseSize} q -3,5 -8,3`} stroke={INK} strokeOpacity={0.55} strokeWidth={3} fill="none" strokeLinecap="round" />
        {spec.noseRing && <circle cx={nose * 0.55 + 10} cy={32} r={5} fill="none" stroke="#e6b33c" strokeWidth={3} />}
        {spec.bindi && <circle cx={fx * 0.1} cy={-70} r={7} fill="#c8222e" stroke={INK} strokeWidth={1.5} />}
        <g transform={`translate(${nose * 0.2},60)`}>
          <Mouth s={s} spec={spec} />
        </g>
        {spec.mustache === "walrus" && (
          <path
            d={`M ${nose * 0.4 - 52},58 Q ${nose * 0.4 - 30},34 ${nose * 0.4},44 Q ${nose * 0.4 + 30},34 ${nose * 0.4 + 52},58 Q ${nose * 0.4 + 28},54 ${nose * 0.4},52 Q ${nose * 0.4 - 28},54 ${nose * 0.4 - 52},58 Z`}
            fill={spec.hairColor}
            stroke={INK}
            strokeWidth={3.5}
            strokeLinejoin="round"
            transform={`translate(0,${-s.open * 0})`}
          />
        )}
        {spec.mustache === "thin" && (
          <path d={`M ${nose * 0.4 - 34},50 Q ${nose * 0.4},38 ${nose * 0.4 + 34},50 Q ${nose * 0.4},46 ${nose * 0.4 - 34},50 Z`} fill={spec.hairColor} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        )}
      </g>
      <HairFront spec={spec} />
    </g>
  );
};

export type CastId = "Y" | "M" | "W" | "E" | "B";
export const SPECS: Record<CastId, Spec> = {
  // Y – young man, cream jacket / blue tee: short side-parted hair, clean shaven, calm heavy-lidded eyes
  Y: {
    id: "Y", skin: "#dcb28a", skinShade: "#b98d63", hair: "sidepart", hairColor: "#1b1519", mustache: "none", stubble: false,
    browW: 9, browColor: "#1b1519", eyeScale: 0.98, rx: 99, ry: 106, jaw: 0.9, bags: false, wrinkles: false, lashes: false, bindi: false, noseRing: false, earring: false, noseSize: 1.05,
  },
  // M – the moustache man: thick wavy black hair, broad face, big walrus moustache, expressive brows
  M: {
    id: "M", skin: "#c0885a", skinShade: "#9c6a42", hair: "wave", hairColor: "#17111a", mustache: "walrus", stubble: true,
    browW: 10, browColor: "#17111a", eyeScale: 1.0, rx: 108, ry: 106, jaw: 1, bags: true, wrinkles: false, lashes: false, bindi: false, noseRing: false, earring: false, noseSize: 1.15,
  },
  // W – village woman: yellow saree anchal over centre-parted hair, bindi, nose stud
  W: {
    id: "W", skin: "#d6a074", skinShade: "#b98458", hair: "saree", hairColor: "#1d1418", mustache: "none", stubble: false,
    browW: 8, browColor: "#1d1418", eyeScale: 1.1, rx: 94, ry: 106, jaw: 0.6, bags: false, wrinkles: false, lashes: true, bindi: true, noseRing: true, earring: false, noseSize: 0.9,
    cloth: "#e8c63a", cloth2: "#f1ece0",
  },
  // E – the elder: receding grey hair, small grey moustache, deep lines, animated brows
  E: {
    id: "E", skin: "#b88660", skinShade: "#98693f", hair: "elder", hairColor: "#a9a4a8", mustache: "thin", stubble: false,
    browW: 8, browColor: "#8d878c", eyeScale: 1.0, rx: 100, ry: 110, jaw: 0.7, bags: true, wrinkles: true, lashes: false, bindi: false, noseRing: false, earring: false, noseSize: 1.2,
  },
  // B – woman in black burqa (face fully covered)
  B: {
    id: "B", skin: "#000", skinShade: "#000", hair: "burqa", hairColor: "#1c1a1f", mustache: "none", stubble: false,
    browW: 8, browColor: "#000", eyeScale: 1, rx: 96, ry: 106, jaw: 0.7, bags: false, wrinkles: false, lashes: false, bindi: false, noseRing: false, earring: false, noseSize: 1,
    cloth: "#1c1a1f",
  },
};
