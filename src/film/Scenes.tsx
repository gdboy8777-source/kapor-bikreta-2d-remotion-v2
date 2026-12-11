import React from "react";
import { INK } from "./consts";
import { hash } from "./math";
import { ForestFar, ForestNear, TexOverlay, WallFar, WallNear, YardFar, YardNear } from "./Decor";

export type SceneId = "yard" | "wall" | "forest";
export const FLOOR = 1300; // default floor line in all scenes

const Stk: React.FC<{ x: number; y: number; w: number; cols: string[]; lh?: number }> = ({ x, y, w, cols, lh = 22 }) => (
  <g transform={`translate(${x},${y})`}>
    {cols.map((c, i) => (
      <g key={i}>
        <rect x={-w / 2 + ((i * 5) % 7) - 3} y={-(i + 1) * lh} width={w} height={lh} rx={5} fill={c} stroke={INK} strokeWidth={3.6} />
        <path d={`M ${-w / 2 + 12},${-(i + 0.5) * lh} h ${w - 24}`} stroke={INK} strokeOpacity={0.16} strokeWidth={2.2} />
        <path d={`M ${w / 2 - 5},${-(i + 1) * lh + 4} v ${lh - 8}`} stroke="#fff" strokeOpacity={0.28} strokeWidth={2.4} />
      </g>
    ))}
  </g>
);

// ───────────────────────── YARD ─────────────────────────
const Yard: React.FC<{ t: number }> = ({ t }) => {
  const slats = Array.from({ length: 64 }, (_, i) => i);
  return (
    <g>
      <defs>
        <linearGradient id="skyY" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9e6d0" />
          <stop offset="1" stopColor="#f2e6bd" />
        </linearGradient>
        <linearGradient id="gndY" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d6b988" />
          <stop offset="1" stopColor="#bf9d68" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-900} width={2800} height={2100} fill="url(#skyY)" />
      <YardFar t={t} />
      {/* far foliage */}
      <g fill="#7ba05a" stroke={INK} strokeWidth={4}>
        {Array.from({ length: 14 }).map((_, i) => (
          <ellipse key={i} cx={80 + i * 180 + hash(i) * 60} cy={470 + hash(i + 4) * 40} rx={150 + hash(i + 2) * 60} ry={110 + hash(i + 8) * 40} fill={i % 2 ? "#6f9650" : "#85ab63"} />
        ))}
      </g>
      {/* banana leaves */}
      <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M ${1500 + i * 120},640 C ${1480 + i * 120},470 ${1580 + i * 120},380 ${1700 + i * 120 + Math.sin(t * 1.2 + i) * 8},350 C ${1640 + i * 120},470 ${1620 + i * 120},560 ${1560 + i * 120},640 Z`} fill={i % 2 ? "#5f9248" : "#74a859"} />
        ))}
      </g>
      {/* thatched hut at right */}
      <g>
        <rect x={1720} y={600} width={700} height={520} fill="#caa965" stroke={INK} strokeWidth={5} />
        <path d="M 1660,640 L 1780,330 L 2480,330 L 2480,660 Z" fill="#a8864a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {Array.from({ length: 22 }).map((_, i) => (
          <path key={i} d={`M ${1700 + i * 36},${640 - (i % 5) * 4} L ${1790 + i * 34},340`} stroke="#7d6232" strokeWidth={3} opacity={0.7} />
        ))}
        <path d="M 1660,640 L 2480,660 L 2480,690 L 1650,670 Z" fill="#8c6c36" stroke={INK} strokeWidth={4} />
      </g>
      {/* straw fence */}
      <rect x={-200} y={560} width={1960} height={600} fill="#d9b556" stroke={INK} strokeWidth={5} />
      {slats.map((i) => (
        <path key={i} d={`M ${-190 + i * 32},566 L ${-190 + i * 32},1154`} stroke={i % 3 === 0 ? "#b48f34" : "#ecd07a"} strokeWidth={i % 3 === 0 ? 4 : 6} opacity={0.85} />
      ))}
      {[700, 860, 1010].map((y) => (
        <path key={y} d={`M -200,${y} L 1760,${y + 6}`} stroke="#8e6b25" strokeWidth={8} opacity={0.65} />
      ))}
      {[40, 640, 1240, 1740].map((x) => (
        <rect key={x} x={x} y={520} width={26} height={660} fill="#8a6a35" stroke={INK} strokeWidth={4} />
      ))}
      {/* ground */}
      <rect x={-200} y={1120} width={2800} height={1500} fill="url(#gndY)" />
      <path d="M -200,1124 L 2600,1124.6" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 40 }).map((_, i) => (
        <ellipse key={i} cx={hash(i + 30) * 2400} cy={1180 + hash(i + 50) * 700} rx={20 + hash(i) * 40} ry={5 + hash(i + 3) * 8} fill="#a78552" opacity={0.28} />
      ))}
      <YardNear t={t} />
      {/* ground pile (where the cloth is stacked) */}
      <g>
        <ellipse cx={1700} cy={1322} rx={230} ry={30} fill="#000" opacity={0.18} />
        <Stk x={1610} y={1300} w={170} cols={["#c9a24a", "#7ea1b8", "#c8693f", "#a8c56a", "#8a4a6a"]} />
        <Stk x={1780} y={1304} w={170} cols={["#3f4f86", "#d9922f", "#e8c5d0", "#6aa0b8"]} />
        <Stk x={1950} y={1296} w={130} cols={["#d6845c", "#8fc16a", "#e6d98a"]} />
      </g>
    </g>
  );
};

/** table with stacks – drawn IN FRONT of the actor standing behind it */
export const YardTable: React.FC = () => (
  <g>
    <ellipse cx={520} cy={1470} rx={560} ry={40} fill="#000" opacity={0.2} />
    {/* stacks */}
    <Stk x={180} y={1250} w={190} cols={["#c8a0d4", "#e3a0c4", "#9a77b0", "#d9b25a", "#e6c8d8", "#7a5d96"]} />
    <Stk x={380} y={1250} w={200} cols={["#e1c13a", "#d9822f", "#c8693f", "#e8d98a", "#b8452f", "#d99a3a", "#e1c13a"]} lh={24} />
    <Stk x={590} y={1250} w={200} cols={["#e8a07a", "#e6c8a0", "#f0d9a0", "#d89a68", "#e8b890", "#c8693f", "#e6c8a0"]} lh={24} />
    <Stk x={800} y={1250} w={190} cols={["#a8d09a", "#e8d98a", "#8fc16a", "#e6e0b0", "#7fb88a"]} />
    <Stk x={930} y={1250} w={110} cols={["#8a6a9a", "#c4a8d0", "#d9b25a"]} />
    {/* table top & blue cloth */}
    <path d="M 60,1250 L 1010,1250 L 1030,1290 L 40,1290 Z" fill="#bcd0dd" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 40,1290 L 1030,1290 L 1050,1480 C 800,1500 300,1500 20,1480 Z" fill="#a9c1d1" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 160,1300 q 10,80 -4,170 M 420,1300 q 8,80 -2,180 M 700,1300 q 10,80 0,184 M 920,1300 q 10,70 0,170" stroke="#7f9bb0" strokeWidth={6} fill="none" opacity={0.7} strokeLinecap="round" />
  </g>
);

// pile cutaway (9.0–10.375 s): nothing but the heap of cloth on the ground + a lungi walking out of frame
export const PileCutaway: React.FC<{ t: number }> = ({ t }) => {
  const u = Math.min(1, Math.max(0, (t - 9.0) / 1.2));
  const lx = 1180 - u * u * 420; // walking away to the left
  const step = Math.sin(t * 9) * 16;
  const cols = [
    ["#6a8fb8", "#e7c53d", "#c8693f", "#8fc16a", "#7c3b4a", "#d9b25a"],
    ["#c8a0d4", "#e3a0c4", "#9a77b0", "#d9b25a", "#e6c8d8"],
    ["#e8a07a", "#e6c8a0", "#d89a68", "#c8693f"],
    ["#3f4f86", "#c8693f", "#7c3b4a"],
  ];
  return (
    <g>
      <ellipse cx={1450} cy={1425} rx={470} ry={46} fill="#000" opacity={0.22} />
      <Stk x={1290} y={1400} w={250} cols={cols[1]} lh={26} />
      <Stk x={1480} y={1410} w={290} cols={cols[0]} lh={28} />
      <Stk x={1690} y={1396} w={230} cols={cols[2]} lh={26} />
      <Stk x={1560} y={1360} w={200} cols={cols[3]} lh={24} />
      {/* lungi + legs of the man walking out of shot */}
      <g transform={`translate(${lx},0)`}>
        <rect x={-70} y={900} width={150} height={330} rx={26} fill="url(#lungiMaroon)" stroke={INK} strokeWidth={5} />
        <rect x={-48} y={1226} width={34} height={150} rx={14} fill="#c0885a" stroke={INK} strokeWidth={5} transform={`rotate(${step * 0.4} -30 1226)`} />
        <rect x={20} y={1226} width={34} height={150} rx={14} fill="#c0885a" stroke={INK} strokeWidth={5} transform={`rotate(${-step * 0.4} 36 1226)`} />
        <ellipse cx={-30 + step * 0.4} cy={1384} rx={38} ry={15} fill="#9c6a42" stroke={INK} strokeWidth={5} />
        <ellipse cx={42 - step * 0.4} cy={1384} rx={38} ry={15} fill="#9c6a42" stroke={INK} strokeWidth={5} />
      </g>
    </g>
  );
};

// ───────────────────────── WALL / VERANDAH ─────────────────────────
const Wall: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs>
      <linearGradient id="gndW" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#d3b88f" />
        <stop offset="1" stopColor="#bda074" />
      </linearGradient>
    </defs>
    <rect x={-200} y={-900} width={2800} height={2400} fill="#cdd9b8" />
    <WallFar t={t} />
    {/* garden left: banana + bamboo fence */}
    <g>
      <rect x={-200} y={560} width={900} height={640} fill="#6f8a4a" stroke={INK} strokeWidth={4} />
      {Array.from({ length: 24 }).map((_, i) => (
        <path key={i} d={`M ${-190 + i * 40},560 L ${-190 + i * 40},1190`} stroke="#4c6234" strokeWidth={5} opacity={0.7} />
      ))}
      {[700, 880, 1040].map((y) => (
        <path key={y} d={`M -200,${y} L 700,${y}`} stroke="#3a4c28" strokeWidth={9} opacity={0.8} />
      ))}
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M ${40 + i * 70},720 C ${10 + i * 70},560 ${120 + i * 70},430 ${240 + i * 70 + Math.sin(t * 1.1 + i) * 8},410 C ${200 + i * 70},520 ${160 + i * 70},620 ${110 + i * 70},720 Z`} fill={i % 2 ? "#4f8a3f" : "#68a24d"} stroke={INK} strokeWidth={4} />
      ))}
      {[120, 330, 520].map((x) => (
        <g key={x}>
          <path d={`M ${x},1180 C ${x - 6},900 ${x + 6},700 ${x},560`} stroke="#a6bd78" strokeWidth={26} strokeLinecap="round" fill="none" />
          <path d={`M ${x},1180 C ${x - 6},900 ${x + 6},700 ${x},560`} stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.5} />
        </g>
      ))}
    </g>
    {/* mud house wall */}
    <path d="M 700,-400 L 2600,-400 L 2600,1240 L 700,1240 Z" fill="#cfb28a" stroke={INK} strokeWidth={6} />
    <rect x={700} y={60} width={50} height={1180} fill="#b99a72" opacity={0.7} />
    {Array.from({ length: 18 }).map((_, i) => (
      <ellipse key={i} cx={800 + hash(i + 7) * 1700} cy={200 + hash(i + 2) * 960} rx={50 + hash(i) * 90} ry={18 + hash(i + 1) * 30} fill={i % 2 ? "#bd9f77" : "#dcc3a0"} opacity={0.5} />
    ))}
    <path d="M 700,170 L 2600,170.6" stroke="#a98b64" strokeWidth={5} opacity={0.5} />
    {/* wooden door */}
    <g>
      <rect x={910} y={400} width={190} height={840} fill="#2b1f1a" stroke={INK} strokeWidth={6} />
      <rect x={890} y={380} width={30} height={860} fill="#6a4a34" stroke={INK} strokeWidth={5} />
      <rect x={1090} y={380} width={30} height={860} fill="#6a4a34" stroke={INK} strokeWidth={5} />
      <rect x={890} y={366} width={230} height={34} fill="#7a5a40" stroke={INK} strokeWidth={5} />
      <path d="M 935,420 L 1075,1230 M 1075,420 L 935,1230" stroke="#3a2a22" strokeWidth={5} opacity={0.5} />
    </g>
    {/* bamboo ladder */}
    <g>
      <path d="M 1250,1240 L 1480,150" stroke="#b79a4d" strokeWidth={26} strokeLinecap="round" />
      <path d="M 1250,1240 L 1480,150" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.5} />
      <path d="M 1330,1240 L 1560,150" stroke="#c8ab5d" strokeWidth={26} strokeLinecap="round" />
      {[300, 480, 660, 840, 1010].map((y, i) => (
        <path key={y} d={`M ${1470 - (y - 150) * 0.211 - 6},${y} L ${1550 - (y - 150) * 0.211 + 6},${y}`} stroke="#9c803a" strokeWidth={14} strokeLinecap="round" opacity={0.9 - i * 0.02} />
      ))}
    </g>
    {/* ground */}
    <rect x={-200} y={1240} width={2800} height={1400} fill="url(#gndW)" />
    <path d="M -200,1242 L 2600,1242.6" stroke={INK} strokeWidth={5} />
    {Array.from({ length: 22 }).map((_, i) => (
      <ellipse key={i} cx={hash(i + 71) * 2400} cy={1300 + hash(i + 9) * 520} rx={30 + hash(i) * 60} ry={7 + hash(i + 3) * 10} fill="#a98d62" opacity={0.3} />
    ))}
    <WallNear t={t} />
    {/* terracotta pitcher + aluminium things near the wall */}
    <g>
      <ellipse cx={1500} cy={1410} rx={90} ry={16} fill="#000" opacity={0.2} />
      <path d="M 1430,1300 C 1400,1340 1410,1400 1440,1412 L 1560,1412 C 1592,1400 1600,1340 1570,1300 C 1580,1280 1560,1270 1540,1266 L 1460,1266 C 1440,1270 1420,1280 1430,1300 Z" fill="#b8613a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <ellipse cx={1500} cy={1266} rx={44} ry={10} fill="#5b2a1a" stroke={INK} strokeWidth={4} />
      <path d="M 1440,1330 q 60,18 120,0" stroke="#8a4126" strokeWidth={4} fill="none" />
    </g>
  </g>
);

/** wash-up props in front of W (drawn after W) */
export const WashProps: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <ellipse cx={920} cy={1388} rx={190} ry={28} fill="#000" opacity={0.18} />
    <ellipse cx={930} cy={1360} rx={150} ry={38} fill="#cfd5da" stroke={INK} strokeWidth={5} />
    <ellipse cx={930} cy={1362} rx={118} ry={26} fill="#7c8c98" stroke={INK} strokeWidth={3} opacity={0.9} />
    <ellipse cx={930 + Math.sin(t * 5) * 18} cy={1364} rx={44} ry={9} fill="#e8f2f8" opacity={0.55} />
    <ellipse cx={560} cy={1385} rx={95} ry={26} fill="#cfd5da" stroke={INK} strokeWidth={5} />
    <ellipse cx={560} cy={1388} rx={70} ry={15} fill="#9aa8b2" stroke={INK} strokeWidth={3} />
    <g transform="translate(1060,1330)">
      <ellipse cx={0} cy={0} rx={64} ry={16} fill="#cdd3d8" stroke={INK} strokeWidth={4.5} />
      <path d="M -64,0 L -52,66 Q 0,82 52,66 L 64,0" fill="#bcc3c9" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    </g>
  </g>
);

// ───────────────────────── FOREST ─────────────────────────
const Forest: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs>
      <linearGradient id="skyF" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c9d8a8" />
        <stop offset="1" stopColor="#9fba72" />
      </linearGradient>
      <linearGradient id="gndF" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c8b384" />
        <stop offset="1" stopColor="#a98f5e" />
      </linearGradient>
    </defs>
    <rect x={-200} y={-900} width={2800} height={2400} fill="url(#skyF)" />
    <ForestFar t={t} />
    {/* distant tree masses */}
    {Array.from({ length: 16 }).map((_, i) => (
      <ellipse key={i} cx={hash(i + 3) * 2400} cy={560 + hash(i + 1) * 360} rx={170 + hash(i + 9) * 90} ry={140 + hash(i + 5) * 70} fill={i % 3 ? "#82a45a" : "#6f9650"} opacity={0.75} />
    ))}
    {/* bamboo stalks (far → near) */}
    {Array.from({ length: 34 }).map((_, i) => {
      const x = -100 + i * 74 + hash(i + 11) * 40;
      const w = 16 + hash(i + 5) * 16;
      const sway = Math.sin(t * 0.9 + i) * 5;
      const top = -40 + hash(i + 2) * 120;
      return (
        <g key={i}>
          <path d={`M ${x},1250 C ${x + sway},800 ${x - sway},400 ${x + sway * 2},${top}`} stroke={INK} strokeWidth={w + 6} strokeLinecap="round" fill="none" />
          <path d={`M ${x},1250 C ${x + sway},800 ${x - sway},400 ${x + sway * 2},${top}`} stroke={i % 2 ? "#93b04e" : "#a9c25a"} strokeWidth={w} strokeLinecap="round" fill="none" />
          {[1100, 900, 700, 500, 300].map((y, k) => (
            <path key={k} d={`M ${x - w / 2 - 2},${y} h ${w + 4}`} stroke={INK} strokeWidth={4} opacity={0.6} />
          ))}
        </g>
      );
    })}
    {/* leaf clusters on bamboo */}
    {Array.from({ length: 34 }).map((_, i) => {
      const x = hash(i + 21) * 2400;
      const y = 120 + hash(i + 4) * 800;
      return <path key={i} d={`M ${x},${y} q 60,-30 120,${8 + Math.sin(t * 1.4 + i) * 6} q -60,30 -120,-8 Z`} fill={i % 2 ? "#5f8f3c" : "#79a64a"} stroke={INK} strokeWidth={3} opacity={0.9} />;
    })}
    {/* big tree */}
    <g>
      <path d="M 960,1260 C 950,900 980,600 1010,300 L 1110,300 C 1100,640 1130,940 1150,1260 Z" fill="#74604a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 1000,1100 C 990,900 1010,700 1030,420 M 1080,1100 C 1070,900 1085,700 1090,500" stroke="#4e3f2f" strokeWidth={5} fill="none" opacity={0.6} />
      {Array.from({ length: 10 }).map((_, i) => (
        <ellipse key={i} cx={1000 + (hash(i) - 0.5) * 520} cy={220 + (hash(i + 6) - 0.5) * 200} rx={150 + hash(i + 2) * 60} ry={100 + hash(i + 8) * 40} fill={i % 2 ? "#4d8a38" : "#659f48"} stroke={INK} strokeWidth={4} />
      ))}
    </g>
    {/* path */}
    <rect x={-200} y={1180} width={2800} height={1500} fill="url(#gndF)" />
    <path d="M -200,1184 C 400,1168 900,1196 1500,1176 C 2000,1166 2400,1186 2600,1178" stroke={INK} strokeWidth={5} fill="none" />
    <path d="M -200,1210 L 2600,1206" stroke="#6d8f3a" strokeWidth={46} opacity={0.65} />
    {Array.from({ length: 36 }).map((_, i) => (
      <path key={i} d={`M ${hash(i + 40) * 2400},${1260 + hash(i + 4) * 560} q 22,-9 44,2 q -22,10 -44,-2 Z`} fill={i % 2 ? "#8a6a3a" : "#6e5a30"} opacity={0.55} />
    ))}
    <ForestNear t={t} />
    {Array.from({ length: 30 }).map((_, i) => (
      <path key={i} d={`M ${hash(i + 70) * 2400},${1200 + hash(i + 8) * 40} l -8,-34 l 12,26 l 4,-38 l 6,38 l 10,-30 l -6,38 Z`} fill="#5d8e36" stroke={INK} strokeWidth={2.5} />
    ))}
  </g>
);

export const Backdrop: React.FC<{ scene: SceneId; t: number }> = ({ scene, t }) => {
  return (
    <g>
      {scene === "yard" ? <Yard t={t} /> : scene === "wall" ? <Wall t={t} /> : <Forest t={t} />}
      <TexOverlay scene={scene} />
    </g>
  );
};
