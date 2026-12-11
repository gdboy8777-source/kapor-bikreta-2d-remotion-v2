import React from "react";
import { staticFile } from "remotion";
import { INK, H, W } from "./consts";
import { hash } from "./math";
import type { SceneId } from "./Scenes";

// ───────────────────────── shared defs: blur levels, textures, per-scene "toon light" filters ─────────────────────────
const ToonFilter: React.FC<{ id: string; rim: string; rimOp: number; fill: string; fillOp: number; azimuth: number; shade: number; tint: string }> = ({
  id, rim, rimOp, fill, fillOp, azimuth, shade, tint,
}) => (
  <filter id={id} x={-460} y={-780} width={920} height={940} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
    {/* soft volume shading from a key light on the left */}
    <feGaussianBlur in="SourceAlpha" stdDeviation="14" result="hgt" />
    <feDiffuseLighting in="hgt" surfaceScale="7" diffuseConstant={shade} lightingColor={tint} result="diff">
      <feDistantLight azimuth={azimuth} elevation="48" />
    </feDiffuseLighting>
    <feComposite in="diff" in2="SourceAlpha" operator="in" result="diffIn" />
    <feBlend in="SourceGraphic" in2="diffIn" mode="multiply" result="shaded" />
    {/* inner edge (just inside the ink outline) */}
    <feMorphology in="SourceAlpha" operator="erode" radius="5" result="inner" />
    {/* warm rim light on the sun side (right) */}
    <feOffset in="inner" dx="-9" dy="4" result="innerL" />
    <feComposite in="inner" in2="innerL" operator="out" result="rimEdge" />
    <feGaussianBlur in="rimEdge" stdDeviation="2.4" result="rimSoft" />
    <feFlood floodColor={rim} floodOpacity={rimOp} result="rimC" />
    <feComposite in="rimC" in2="rimSoft" operator="in" result="rimCol" />
    {/* cool bounce light on the shadow side (left) */}
    <feOffset in="inner" dx="11" dy="-3" result="innerR" />
    <feComposite in="inner" in2="innerR" operator="out" result="fillEdge" />
    <feGaussianBlur in="fillEdge" stdDeviation="3" result="fillSoft" />
    <feFlood floodColor={fill} floodOpacity={fillOp} result="fillC" />
    <feComposite in="fillC" in2="fillSoft" operator="in" result="fillCol" />
    <feMerge>
      <feMergeNode in="shaded" />
      <feMergeNode in="fillCol" />
      <feMergeNode in="rimCol" />
    </feMerge>
  </filter>
);

export const DecorDefs: React.FC = () => (
  <defs>
    <filter id="blurFar" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="5" />
    </filter>
    <filter id="blurMid" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="2.2" />
    </filter>
    <filter id="blurFG" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="10" />
    </filter>
    <filter id="blurSoft" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="26" />
    </filter>
    <pattern id="texSoil" width="512" height="512" patternUnits="userSpaceOnUse">
      <image href={staticFile("tex/soil.png")} width={512} height={512} />
    </pattern>
    <pattern id="texStraw" width="512" height="512" patternUnits="userSpaceOnUse">
      <image href={staticFile("tex/straw.png")} width={512} height={512} />
    </pattern>
    <pattern id="texGrain" width="256" height="256" patternUnits="userSpaceOnUse">
      <image href={staticFile("tex/grain.png")} width={256} height={256} />
    </pattern>
    <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff2d0" stopOpacity="0" />
      <stop offset="1" stopColor="#fff2d0" stopOpacity="0.5" />
    </linearGradient>
    <radialGradient id="sunGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#fff6c8" stopOpacity="0.95" />
      <stop offset="0.35" stopColor="#ffe29a" stopOpacity="0.45" />
      <stop offset="1" stopColor="#ffd37a" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#fff0b8" stopOpacity="0.55" />
      <stop offset="1" stopColor="#fff0b8" stopOpacity="0" />
    </linearGradient>
    <linearGradient id="eave" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#1a0f08" stopOpacity="0.7" />
      <stop offset="1" stopColor="#1a0f08" stopOpacity="0" />
    </linearGradient>
    <linearGradient id="capShade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#0b0604" stopOpacity="0" />
      <stop offset="1" stopColor="#0b0604" stopOpacity="0.62" />
    </linearGradient>
    <radialGradient id="grdSun" cx="0.92" cy="0.06" r="0.85">
      <stop offset="0" stopColor="#ffe3a0" stopOpacity="0.38" />
      <stop offset="1" stopColor="#ffe3a0" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="grdCool" cx="0.1" cy="0.95" r="0.95">
      <stop offset="0" stopColor="#6d86b8" stopOpacity="0.55" />
      <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="vig2" cx="0.5" cy="0.46" r="0.8">
      <stop offset="0.5" stopColor="#190c05" stopOpacity="0" />
      <stop offset="1" stopColor="#190c05" stopOpacity="0.55" />
    </radialGradient>
    <ToonFilter id="toon-yard" rim="#ffd48a" rimOp={0.85} fill="#a9d4ff" fillOp={0.16} azimuth={228} shade={1.28} tint="#ffffff" />
    <ToonFilter id="toon-wall" rim="#ffc98a" rimOp={0.8} fill="#b9c8ff" fillOp={0.14} azimuth={232} shade={1.3} tint="#fff8f0" />
    <ToonFilter id="toon-forest" rim="#f4ffb0" rimOp={0.8} fill="#8fe0c8" fillOp={0.14} azimuth={225} shade={1.32} tint="#f4fff0" />
  </defs>
);

// ───────────────────────── small props ─────────────────────────
const Palm: React.FC<{ x: number; y: number; h: number; t: number; seed: number; col?: string }> = ({ x, y, h, t, seed, col = "#4d7a3c" }) => {
  const sway = Math.sin(t * 0.7 + seed) * 8;
  return (
    <g>
      <path d={`M ${x},${y} C ${x + 18},${y - h * 0.4} ${x - 10 + sway * 0.4},${y - h * 0.75} ${x + sway},${y - h}`} stroke="#6b5a40" strokeWidth={26} fill="none" strokeLinecap="round" />
      {[-70, -40, -10, 20, 50, 80, 110, 150, 190].map((a, i) => {
        const r = ((a + sway) * Math.PI) / 180;
        const L = 190 + hash(i + seed) * 60;
        const ex = x + sway + Math.cos(r) * L;
        const ey = y - h + Math.sin(r) * L * 0.55 + 40;
        return <path key={i} d={`M ${x + sway},${y - h} Q ${x + sway + Math.cos(r) * L * 0.5},${y - h - 60 + Math.sin(r) * 40} ${ex},${ey}`} stroke={i % 2 ? col : "#5f9348"} strokeWidth={14} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};

const HangingSari: React.FC<{ x: number; y: number; w: number; h: number; c1: string; c2: string; c3: string; t: number; i: number }> = ({ x, y, w, h, c1, c2, c3, t, i }) => {
  const sw = Math.sin(t * 1.3 + i * 1.7) * 6;
  return (
    <g>
      <path d={`M ${x},${y} L ${x + w},${y} L ${x + w + sw},${y + h} Q ${x + w / 2 + sw * 1.4},${y + h + 16} ${x + sw},${y + h} Z`} fill={c1} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M ${x + 6},${y + h * 0.16} L ${x + w - 6},${y + h * 0.16} L ${x + w - 4 + sw * 0.8},${y + h * 0.3} L ${x + 4 + sw * 0.8},${y + h * 0.3} Z`} fill={c2} opacity={0.95} />
      <path d={`M ${x + 4 + sw * 0.9},${y + h * 0.84} L ${x + w - 4 + sw * 0.9},${y + h * 0.84} L ${x + w + sw},${y + h - 3} L ${x + sw},${y + h - 3} Z`} fill={c3} opacity={0.95} />
      <path d={`M ${x + w * 0.3},${y + 10} q 6,${h * 0.4} -4,${h * 0.8} M ${x + w * 0.7},${y + 10} q -6,${h * 0.4} 4,${h * 0.8}`} stroke="#000" strokeOpacity={0.14} strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d={`M ${x + w - 7},${y + 8} L ${x + w - 5 + sw * 0.9},${y + h - 8}`} stroke="#fff" strokeOpacity={0.32} strokeWidth={5} />
    </g>
  );
};

const Kolshi: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={4} cy={4} rx={70} ry={14} fill="#000" opacity={0.25} />
    <path d="M -50,-90 C -86,-50 -78,-4 -44,0 L 44,0 C 80,-4 88,-50 52,-90 C 60,-104 46,-116 28,-118 L -26,-118 C -44,-116 -58,-104 -50,-90 Z" fill="#b9633c" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <ellipse cx={0} cy={-118} rx={30} ry={8} fill="#4a2215" stroke={INK} strokeWidth={4} />
    <path d="M -60,-56 q 60,20 120,0 M -56,-30 q 56,16 112,0" stroke="#8a4328" strokeWidth={4} fill="none" />
    <path d="M 34,-96 C 62,-70 68,-30 44,-8" stroke="#ffd6a0" strokeOpacity={0.45} strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);

const Hen: React.FC<{ x: number; y: number; t: number; flip?: boolean }> = ({ x, y, t, flip }) => {
  const peck = Math.max(0, Math.sin(t * 3.4 + x)) * 14;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -1 : 1},1)`}>
      <ellipse cx={0} cy={6} rx={56} ry={10} fill="#000" opacity={0.22} />
      <path d="M -50,-34 C -66,-60 -40,-84 -4,-76 C 24,-72 44,-54 40,-32 C 30,-8 -30,-6 -50,-34 Z" fill="#b2542f" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -40,-44 q 20,-20 50,-6 M -34,-28 q 24,-10 52,0" stroke="#e8a36a" strokeWidth={4} fill="none" strokeLinecap="round" />
      <g transform={`rotate(${peck} 36 -50)`}>
        <path d="M 30,-56 C 34,-84 66,-86 66,-62 C 66,-50 50,-44 38,-48 Z" fill="#c4633a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M 60,-70 l 20,6 l -18,8 Z" fill="#f0b030" stroke={INK} strokeWidth={3} />
        <circle cx={56} cy={-70} r={3.6} fill={INK} />
        <path d="M 44,-86 q 4,-14 10,-2 q 6,-12 10,2" fill="#d8262e" stroke={INK} strokeWidth={3} />
      </g>
      <path d="M -6,-8 L -8,6 M 12,-8 L 14,6" stroke="#d29a3a" strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

const Leaf: React.FC<{ x: number; y: number; r: number; s: number; c: string; mid?: string }> = ({ x, y, r, s, c, mid = "#2c4a1c" }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <path d="M 0,0 C 90,-70 300,-80 480,-8 C 300,-26 100,26 0,0 Z" fill={c} />
    <path d="M 0,0 C 140,-30 320,-34 480,-8" stroke={mid} strokeWidth={5} fill="none" opacity={0.7} />
    {Array.from({ length: 9 }).map((_, i) => (
      <path key={i} d={`M ${50 + i * 46},${-26 - Math.min(i, 5) * 3} l 22,-30`} stroke={mid} strokeWidth={3} opacity={0.35} />
    ))}
  </g>
);

// ───────────────────────── YARD ─────────────────────────
export const YardFar: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <circle cx={2050} cy={190} r={420} fill="url(#sunGlow)" />
    <g fill="#fff" opacity={0.5} filter="url(#blurFar)">
      {[0, 1, 2, 3].map((i) => (
        <ellipse key={i} cx={260 + i * 620 + ((t * 6) % 80)} cy={150 + (i % 2) * 90} rx={240} ry={38} />
      ))}
    </g>
    <g filter="url(#blurFar)" opacity={0.78}>
      <Palm x={130} y={640} h={520} t={t} seed={1} col="#5a8a52" />
      <Palm x={880} y={620} h={430} t={t} seed={3} col="#5a8a52" />
      <Palm x={1560} y={640} h={560} t={t} seed={5} col="#5a8a52" />
      <g>
        <rect x={470} y={470} width={260} height={150} fill="#b89c78" />
        <path d="M 440,480 L 600,390 L 760,480 Z" fill="#8d9aa3" />
      </g>
    </g>
    <rect x={-200} y={380} width={2800} height={260} fill="url(#haze)" opacity={0.55} />
  </g>
);

export const YardNear: React.FC<{ t: number }> = ({ t }) => {
  const cols: [string, string, string][] = [
    ["#d8452f", "#f2d15a", "#2f3f86"],
    ["#2f7d5b", "#f4ead0", "#c8332f"],
    ["#e8a72d", "#8a2f56", "#f4ead0"],
    ["#4f5fb0", "#e8c63a", "#d8452f"],
    ["#c8467a", "#f4ead0", "#2c6f50"],
    ["#e0732b", "#2f3f86", "#f2d15a"],
    ["#7a56b4", "#f2c85a", "#e8e0c8"],
  ];
  return (
    <g>
      {/* bamboo pole with saris for sale, hung on the fence */}
      <path d="M 60,640 L 1740,646" stroke="#8a6a35" strokeWidth={18} strokeLinecap="round" />
      <path d="M 60,640 L 1740,646" stroke={INK} strokeWidth={2.5} opacity={0.5} />
      {cols.map((c, i) => (
        <HangingSari key={i} x={150 + i * 235} y={650} w={170} h={300 + (i % 3) * 50} c1={c[0]} c2={c[1]} c3={c[2]} t={t} i={i} />
      ))}
      <Kolshi x={1760} y={1290} s={0.9} />
      <Kolshi x={1850} y={1310} s={0.7} />
      <g transform="translate(40,1300)">
        <ellipse cx={30} cy={8} rx={110} ry={14} fill="#000" opacity={0.2} />
        <path d="M -40,0 C -50,-90 -20,-150 30,-160 C 80,-150 110,-90 100,0 Z" fill="#c9a94f" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -30,-20 q 70,18 124,0 M -34,-60 q 80,20 130,0 M -22,-100 q 60,16 106,0" stroke="#8d7330" strokeWidth={4} fill="none" />
      </g>
      <Hen x={1230 + Math.sin(t * 0.35) * 60} y={1235} t={t} flip={Math.cos(t * 0.35) < 0} />
      {Array.from({ length: 34 }).map((_, i) => (
        <path key={i} d={`M ${hash(i + 90) * 2400 - 100},${1150 + hash(i + 12) * 30} l -9,-40 l 14,30 l 4,-46 l 8,44 l 12,-34 l -6,46 Z`} fill={i % 2 ? "#5f8f3a" : "#79a548"} stroke={INK} strokeWidth={2.4} />
      ))}
    </g>
  );
};

// ───────────────────────── WALL / VERANDAH ─────────────────────────
export const WallFar: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <circle cx={140} cy={120} r={420} fill="url(#sunGlow)" opacity={0.8} />
    <g filter="url(#blurFar)" opacity={0.7}>
      <Palm x={-20} y={700} h={520} t={t} seed={2} col="#5a8a52" />
      <Palm x={360} y={680} h={420} t={t} seed={4} col="#5a8a52" />
    </g>
  </g>
);

export const WallNear: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <g stroke="#fff6e4" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.85}>
      <path d="M 1640,1170 q 40,-70 80,0 q 40,-70 80,0 q 40,-70 80,0 q 40,-70 80,0 q 40,-70 80,0 q 40,-70 80,0" />
      <path d="M 1640,1200 L 2120,1200" strokeWidth={4} />
      {[1680, 1760, 1840, 1920, 2000, 2080].map((x) => (
        <g key={x}>
          <circle cx={x} cy={1140} r={14} />
          <path d={`M ${x - 22},1140 q 22,-34 44,0`} />
        </g>
      ))}
    </g>
    <g transform={`translate(1210,520) rotate(${Math.sin(t * 1.1) * 2})`}>
      <path d="M 0,-110 L 0,-40" stroke={INK} strokeWidth={5} />
      <path d="M -26,-40 L 26,-40 L 34,60 L -34,60 Z" fill="#3a3f46" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -20,-30 L 20,-30 L 26,52 L -26,52 Z" fill="#ffd77a" opacity={0.9} />
      <ellipse cx={0} cy={10} rx={150} ry={150} fill="url(#sunGlow)" opacity={0.55} />
    </g>
    <g transform="translate(1900,330)">
      <path d="M 0,0 L 0,170" stroke="#6a4a34" strokeWidth={5} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path key={i} d={`M ${-8 + (i % 2) * 12},${22 + i * 22} q 14,10 4,26 q -14,-6 -4,-26 Z`} fill="#d62c25" stroke={INK} strokeWidth={2.5} />
      ))}
    </g>
    <Kolshi x={1990} y={1290} s={1.1} />
    <Kolshi x={2110} y={1300} s={0.85} />
    <Hen x={430 + Math.sin(t * 0.3) * 40} y={1330} t={t} />
    <rect x={700} y={60} width={1900} height={260} fill="url(#eave)" />
  </g>
);

// ───────────────────────── FOREST ─────────────────────────
export const ForestFar: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <g filter="url(#blurFar)" opacity={0.6}>
      {Array.from({ length: 12 }).map((_, i) => (
        <ellipse key={i} cx={hash(i + 33) * 2500} cy={520 + hash(i + 3) * 300} rx={200 + hash(i) * 120} ry={190 + hash(i + 5) * 90} fill={i % 2 ? "#8eae62" : "#a6c070"} />
      ))}
    </g>
    <circle cx={300} cy={80} r={520} fill="url(#sunGlow)" opacity={0.75} />
  </g>
);

export const ForestNear: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <g opacity={0.55 + Math.sin(t * 0.8) * 0.08} style={{ mixBlendMode: "screen" }} filter="url(#blurMid)">
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M ${200 + i * 330},-100 L ${360 + i * 330},-100 L ${900 + i * 330},1300 L ${620 + i * 330},1300 Z`} fill="url(#beam)" opacity={0.5 + 0.3 * hash(i + 4)} />
      ))}
    </g>
    <g filter="url(#blurMid)" opacity={0.5}>
      {Array.from({ length: 9 }).map((_, i) => (
        <ellipse key={i} cx={200 + i * 260 + Math.sin(t * 0.5 + i) * 10} cy={1360 + hash(i + 8) * 300} rx={90 + hash(i) * 70} ry={24 + hash(i + 2) * 12} fill="#fff4b0" />
      ))}
    </g>
    {Array.from({ length: 22 }).map((_, i) => (
      <path key={i} d={`M ${hash(i + 120) * 2400},${1250 + hash(i + 14) * 520} q 18,-12 36,0 q -18,12 -36,0 Z`} fill={i % 3 ? "#b88a3a" : "#c9a04a"} stroke={INK} strokeWidth={1.6} opacity={0.85} />
    ))}
    <rect x={-200} y={900} width={2800} height={420} fill="url(#haze)" opacity={0.5} />
  </g>
);

// ───────────────────────── texture overlay (multiply) per scene ─────────────────────────
export const TexOverlay: React.FC<{ scene: SceneId }> = ({ scene }) => {
  const groundY = scene === "yard" ? 1120 : scene === "wall" ? 1240 : 1180;
  return (
    <g style={{ mixBlendMode: "multiply" }}>
      <rect x={-300} y={groundY} width={3000} height={1600} fill="url(#texSoil)" opacity={0.7} />
      {scene === "wall" && <rect x={700} y={60} width={1900} height={1180} fill="url(#texSoil)" opacity={0.75} />}
      {scene === "yard" && <rect x={-200} y={560} width={1960} height={600} fill="url(#texStraw)" opacity={0.5} />}
    </g>
  );
};

// ───────────────────────── foreground (screen space, defocused) ─────────────────────────
export const Foreground: React.FC<{ scene: SceneId; t: number; camX: number }> = ({ scene, t, camX }) => {
  const par = -(camX % 4000) * 0.35;
  const sway = Math.sin(t * 0.9) * 2.4;
  const dark = scene === "forest" ? "#1f3d14" : scene === "wall" ? "#2a3d18" : "#27421a";
  return (
    <g filter="url(#blurFG)" opacity={0.92}>
      <Leaf x={-60 + par * 0.1} y={H - 40} r={-62 + sway} s={1.25} c={dark} />
      <Leaf x={-80 + par * 0.1} y={H + 20} r={-30 - sway} s={1.0} c="#2f5a1e" />
      <Leaf x={W + 70 + par * 0.1} y={H - 120} r={-120 - sway} s={1.15} c={dark} />
      
      {scene === "forest" && <Leaf x={-40} y={-20} r={28 - sway} s={1.0} c="#27481a" />}
    </g>
  );
};

// ───────────────────────── global grade overlay ─────────────────────────
export const Grade: React.FC<{ scene: SceneId; t: number; frame: number }> = ({ scene, t, frame }) => {
  const warm = scene === "forest" ? "#e6ffb0" : "#ffd58a";
  const gx = (hash(frame * 3 + 1) * 256) | 0;
  const gy = (hash(frame * 3 + 2) * 256) | 0;
  return (
    <g pointerEvents="none">
      <rect width={W} height={H} fill={warm} opacity={0.13} style={{ mixBlendMode: "soft-light" }} />
      <rect width={W} height={H} fill="url(#grdSun)" style={{ mixBlendMode: "screen" }} />
      <rect width={W} height={H} fill="url(#grdCool)" style={{ mixBlendMode: "multiply" }} />
      <g filter="url(#blurSoft)" opacity={scene === "wall" ? 0.16 : 0.2} style={{ mixBlendMode: "multiply" }}>
        {Array.from({ length: 9 }).map((_, i) => (
          <ellipse key={i} cx={((hash(i + 50) * W + t * (10 + i * 2)) % (W + 300)) - 150} cy={hash(i + 60) * H * 0.8} rx={110 + hash(i) * 120} ry={70 + hash(i + 4) * 80} fill="#1b2a0e" />
        ))}
      </g>
      <rect width={W} height={H} fill="url(#vig2)" />
      <rect x={0} y={H - 520} width={W} height={520} fill="url(#capShade)" />
      <g transform={`translate(${-gx},${-gy})`}>
        <rect x={0} y={0} width={W + 256} height={H + 256} fill="url(#texGrain)" opacity={0.2} style={{ mixBlendMode: "overlay" }} />
      </g>
    </g>
  );
};
