import React from "react";
import { INK, SW } from "./consts";
import { Head, SPECS, FaceState, CastId } from "./Head";
import { blinkAt, drift, solveArm, V2 } from "./math";

// ───────────────────────── pose ─────────────────────────
export interface Pose {
  lean: number; // torso rotation about hips (deg, + = towards screen-right *in actor space*)
  tx: number; // torso shift x
  hx: number; // head turn -1..1
  hy: number; // head pitch (+ down)
  tilt: number; // head roll (deg)
  ex: number;
  ey: number;
  bro: number;
  ang: number;
  lid: number;
  smile: number;
  mo: number;
  chew: number;
  a: V2; // screen-left hand, relative to its shoulder
  b: V2; // screen-right hand, relative to its shoulder
  ga: number; // talk-gesture amount (left hand)
  gb: number; // talk-gesture amount (right hand)
  pa: string; // prop in left hand
  pb: string; // prop in right hand
  carry: string; // two-handed carry ("cloth1".."cloth4")
  drop: number; // 0 stand … 1 sit on the ground
  rise: number; // extra body lift
}

export const BASE_POSE: Pose = {
  lean: 0, tx: 0, hx: 0, hy: 0, tilt: 0, ex: 0, ey: 0, bro: 0, ang: 0, lid: 0, smile: 0, mo: 0, chew: 0,
  a: [-16, 222], b: [16, 222], ga: 0, gb: 0, pa: "", pb: "", carry: "", drop: 0, rise: 0,
};

export interface LipState {
  open: number; // 0..1
  shape: number; // 0 aa, 1 o/u, 2 e/i, 3 teeth
  energy: number; // 0..1 loudness (for gestures / nods)
}

// ───────────────────────── defs ─────────────────────────
export const CastDefs: React.FC = () => (
  <defs>
    <radialGradient id="contactShadow">
      <stop offset="0" stopColor="#120a05" stopOpacity="0.55" />
      <stop offset="0.6" stopColor="#120a05" stopOpacity="0.22" />
      <stop offset="1" stopColor="#120a05" stopOpacity="0" />
    </radialGradient>
    <pattern id="lungiMaroon" width="38" height="38" patternUnits="userSpaceOnUse">
      <rect width="38" height="38" fill="#5a2230" />
      <path d="M19,3 L33,19 L19,35 L5,19 Z" fill="none" stroke="#e8d6b4" strokeWidth="2.6" opacity="0.9" />
      <circle cx="19" cy="19" r="3.4" fill="#e8d6b4" opacity="0.9" />
      <circle cx="0" cy="0" r="3" fill="#c9a070" opacity="0.8" />
      <circle cx="38" cy="0" r="3" fill="#c9a070" opacity="0.8" />
      <circle cx="0" cy="38" r="3" fill="#c9a070" opacity="0.8" />
      <circle cx="38" cy="38" r="3" fill="#c9a070" opacity="0.8" />
    </pattern>
    <pattern id="pinstripe" width="13" height="13" patternUnits="userSpaceOnUse">
      <rect width="13" height="13" fill="#34332f" />
      <rect x="0" width="2.6" height="13" fill="#9d9b90" />
    </pattern>
    <pattern id="sareeStripe" width="30" height="30" patternUnits="userSpaceOnUse">
      <rect width="30" height="30" fill="#e8c63a" />
      <rect x="22" width="3.4" height="30" fill="#fbf6e4" />
      <rect x="6" width="1.6" height="30" fill="#c9a22a" opacity="0.6" />
    </pattern>
    <pattern id="scarfE" width="26" height="26" patternUnits="userSpaceOnUse">
      <rect width="26" height="26" fill="#1f3f5d" />
      <rect y="8" width="26" height="6" fill="#2f7048" />
      <rect y="18" width="26" height="4" fill="#a8423b" />
    </pattern>
    <pattern id="embroid" width="22" height="22" patternUnits="userSpaceOnUse">
      <rect width="22" height="22" fill="#d6cdd8" />
      <circle cx="11" cy="11" r="5" fill="none" stroke="#8d7f9a" strokeWidth="2" />
      <path d="M0,0 L22,22 M22,0 L0,22" stroke="#8d7f9a" strokeWidth="1" opacity="0.6" />
    </pattern>
  </defs>
);

// ───────────────────────── props ─────────────────────────
const CLOTH_PAL: Record<string, string[]> = {
  cloth1: ["#e7c53d", "#d9922f", "#e8d98a", "#caa22c"], // yellow stack
  cloth2: ["#8fc16a", "#d8873f", "#3b5d8f", "#c0603d", "#e3c88a"], // green-topped stack
  cloth3: ["#3f4f86", "#c8693f", "#7c3b4a", "#d9b25a"], // dark stack
  cloth4: ["#9b7bb0", "#d89aa8", "#6aa0b8", "#e6c866"],
};

export const ClothStack: React.FC<{ x?: number; y?: number; w?: number; layers?: number; pal?: string; lh?: number; tilt?: number }> = ({
  x = 0, y = 0, w = 150, layers = 5, pal = "cloth2", lh = 20, tilt = 0,
}) => {
  const cols = CLOTH_PAL[pal] ?? CLOTH_PAL.cloth2;
  return (
    <g transform={`translate(${x},${y}) rotate(${tilt})`}>
      {Array.from({ length: layers }).map((_, i) => {
        const yy = -i * lh;
        const ww = w + ((i * 7) % 11) - 5;
        const c = cols[i % cols.length];
        return (
          <g key={i}>
            <rect x={-ww / 2} y={yy - lh} width={ww} height={lh} rx={5} fill={c} stroke={INK} strokeWidth={3.6} />
            <path d={`M ${-ww / 2 + 8},${yy - lh * 0.5} L ${ww / 2 - 8},${yy - lh * 0.5}`} stroke={INK} strokeOpacity={0.18} strokeWidth={2.2} />
            <path d={`M ${ww / 2 - 4},${yy - lh + 4} L ${ww / 2 - 4},${yy - 4}`} stroke="#fff" strokeOpacity={0.25} strokeWidth={2.4} />
          </g>
        );
      })}
    </g>
  );
};

export const Gourd: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M -6,-130 C -4,-110 -14,-96 -34,-70 C -62,-36 -58,14 -26,34 C 4,48 44,32 52,-4 C 60,-40 30,-70 14,-96 C 8,-110 10,-122 8,-136 Z" fill="#8fc27a" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    <path d="M -2,-134 C 2,-146 14,-150 18,-144" stroke="#6b5a2a" strokeWidth={7} strokeLinecap="round" fill="none" />
    <path d="M -30,-10 q 8,-22 28,-30 M 8,-36 q 20,-6 28,10 M -22,16 q 16,8 34,2" stroke="#e9f6d9" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
    <path d="M 30,-60 C 50,-30 56,0 40,24" stroke="#4f8a45" strokeWidth={5} fill="none" opacity={0.35} strokeLinecap="round" />
  </g>
);

const Sack: React.FC = () => (
  <g>
    <path d="M -22,0 C -48,40 -52,100 -26,128 C -6,146 30,140 42,108 C 54,70 38,30 20,0 Z" fill="#79b66a" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    <path d="M -22,0 C -10,-22 10,-22 20,0" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <path d="M -22,40 q 14,30 6,64 M 10,20 q 14,36 4,70" stroke="#c8e8b6" strokeWidth={4} fill="none" opacity={0.6} strokeLinecap="round" />
  </g>
);

const Pot: React.FC = () => (
  <g>
    <ellipse cx={0} cy={0} rx={46} ry={12} fill="#cdd3d8" stroke={INK} strokeWidth={4} />
    <path d="M -46,0 L -40,40 Q 0,52 40,40 L 46,0" fill="#bcc3c9" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={0} cy={2} rx={34} ry={7} fill="#7a838a" opacity={0.5} />
  </g>
);

// ───────────────────────── drawing helpers ─────────────────────────
const Limb: React.FC<{ pts: V2[]; w: number; color: string; outline?: boolean }> = ({ pts, w, color, outline = true }) => {
  const d = "M " + pts.map((p) => p.join(",")).join(" L ");
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {outline && <path d={d} stroke={INK} strokeWidth={w + SW * 2} />}
      <path d={d} stroke={color} strokeWidth={w} />
    </g>
  );
};
const mix = (a: V2, b: V2, t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const rotp = (p: V2, deg: number, c: V2): V2 => {
  const r = (deg * Math.PI) / 180;
  const x = p[0] - c[0];
  const y = p[1] - c[1];
  return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)];
};

interface Outfit {
  sleeve: string;
  upper: number; // 0..1 sleeve coverage of upper arm
  fore: number; // coverage of forearm
  skin: string;
  hip: number; // hip half-width
}
const OUTFIT: Record<CastId, Outfit> = {
  Y: { sleeve: "#e9dec3", upper: 1, fore: 1, skin: "#c99a6b", hip: 92 },
  M: { sleeve: "url(#pinstripe)", upper: 0.78, fore: 0, skin: "#a8714a", hip: 100 },
  W: { sleeve: "#1d1a1e", upper: 0.62, fore: 0, skin: "#d6a074", hip: 84 },
  E: { sleeve: "#a79cae", upper: 1, fore: 1, skin: "#b88660", hip: 96 },
  B: { sleeve: "#1c1a1f", upper: 1, fore: 1, skin: "#d8b08c", hip: 84 },
};

const Arm: React.FC<{ s: V2; target: V2; side: -1 | 1; id: CastId; prop: string; l1?: number; l2?: number }> = ({ s, target, side, id, prop, l1 = 118, l2 = 118 }) => {
  const o = OUTFIT[id];
  const { elbow, hand } = solveArm(s, target, l1, l2, side);
  const w = 36;
  const parts: React.ReactNode[] = [];
  parts.push(<Limb key="skin" pts={[s, elbow, hand]} w={w - 4} color={o.skin} />);
  if (o.upper > 0) {
    const pts: V2[] = o.fore > 0 ? [s, elbow, mix(elbow, hand, o.fore)] : [s, mix(s, elbow, o.upper)];
    parts.push(<Limb key="sl" pts={pts} w={w + 4} color={o.sleeve} />);
    if (id === "Y") {
      const c = mix(elbow, hand, 0.96);
      parts.push(<circle key="cuff" cx={c[0]} cy={c[1]} r={21} fill="#d9cdae" stroke={INK} strokeWidth={4} />);
    }
  }
  const deg = (Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]) * 180) / Math.PI;
  return (
    <g>
      {parts}
      <g transform={`translate(${hand[0]},${hand[1]}) rotate(${deg})`}>
        {[-38, -14, 12, 36].map((a, i) => (
          <ellipse key={i} cx={Math.cos((a * Math.PI) / 180) * 25} cy={Math.sin((a * Math.PI) / 180) * 25} rx={13 - (i === 3 ? 2 : 0)} ry={6.4} fill={o.skin} stroke={INK} strokeWidth={3.2} transform={`rotate(${a * 0.8} ${Math.cos((a * Math.PI) / 180) * 25} ${Math.sin((a * Math.PI) / 180) * 25})`} />
        ))}
        <ellipse cx={8} cy={side * -13} rx={13} ry={7.4} fill={o.skin} stroke={INK} strokeWidth={3.5} transform={`rotate(${side * -30} 8 ${side * -13})`} />
        <circle r={21} fill={o.skin} stroke={INK} strokeWidth={4} />
        <path d="M -8,12 q 8,8 18,2" stroke="#fff" strokeOpacity={0.22} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M 6,-7 q 9,0 12,5 M 6,0 q 10,2 13,7" stroke={INK} strokeOpacity={0.4} strokeWidth={2.5} fill="none" strokeLinecap="round" />
      </g>
      {prop === "gourd" && (
        <g transform={`translate(${hand[0] - 6},${hand[1] - 20}) rotate(-10)`}>
          <Gourd s={1.05} />
        </g>
      )}
      {prop === "sack" && (
        <g transform={`translate(${hand[0]},${hand[1] + 8})`}>
          <Sack />
        </g>
      )}
      {prop === "pot" && (
        <g transform={`translate(${hand[0]},${hand[1] + 6})`}>
          <Pot />
        </g>
      )}
      {prop === "blackbag" && (
        <g transform={`translate(${hand[0]},${hand[1] + 4})`}>
          <path d="M -30,0 C -44,40 -40,80 -18,96 L 30,96 C 50,80 52,36 34,0 Z" fill="#2a2630" stroke={INK} strokeWidth={4.5} />
          <path d="M -20,6 C -12,-26 20,-26 28,6" fill="none" stroke={INK} strokeWidth={6} />
        </g>
      )}
    </g>
  );
};

// ───────────────────────── lower body ─────────────────────────
const Skirt: React.FC<{ id: CastId; hipY: number; drop: number; phase: number; walk: number; fill: string; hemFill?: string }> = ({ id, hipY, drop, phase, walk, fill, hemFill }) => {
  const hw = OUTFIT[id].hip;
  const bw = hw + 38 + drop * 92;
  const sw = Math.sin(phase) * walk;
  const top = hipY - 6;
  const mid = hipY * 0.5;
  const bell = 22 * (1 + drop);
  const lx = -bw + sw * 16;
  const rx = bw + sw * 16;
  const knee = drop > 0.15 ? drop * 120 : 0;
  const d =
    `M ${-hw},${top} C ${-hw - bell},${mid - knee * 0.4} ${lx - 6},${-knee * 0.8 - 40 * (1 - drop)} ${lx},0 ` +
    `L ${rx},0 C ${rx + 6},${-knee * 0.8 - 40 * (1 - drop)} ${hw + bell},${mid - knee * 0.4} ${hw},${top} Z`;
  return (
    <g>
      <path d={d} fill={fill} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d={`M ${-hw * 0.5},${top + 10} q ${-6 + sw * 4},${-top * 0.5} ${-14 + sw * 6},${-top * 0.92} M ${hw * 0.4},${top + 10} q ${8 + sw * 4},${-top * 0.5} ${14 + sw * 6},${-top * 0.92}`} stroke={INK} strokeOpacity={0.28} strokeWidth={3.2} fill="none" strokeLinecap="round" />
      {drop > 0.3 && <path d={`M ${-hw * 0.9},${-knee * 0.75} q ${hw * 0.9},-16 ${hw * 1.8},0`} stroke={INK} strokeOpacity={0.3} strokeWidth={3} fill="none" />}
      {hemFill && <path d={`M ${lx},0 L ${rx},0 L ${rx - 2},-12 L ${lx + 2},-12 Z`} fill={hemFill} stroke={INK} strokeWidth={3} strokeLinejoin="round" />}
    </g>
  );
};

const Feet: React.FC<{ phase: number; walk: number; drop: number; color: string; shoe?: boolean }> = ({ phase, walk, drop, color, shoe }) => {
  const s = Math.sin(phase) * walk;
  const c = Math.cos(phase) * walk;
  const fl: V2 = [-46 + s * 62, -Math.max(0, c) * 26 - drop * 6];
  const fr: V2 = [46 - s * 62, -Math.max(0, -c) * 26 - drop * 6];
  const fill = shoe ? "#2a2528" : color;
  return (
    <g>
      {[fl, fr].map((p, i) => (
        <ellipse key={i} cx={p[0] + 8} cy={p[1] - 4} rx={36} ry={16} fill={fill} stroke={INK} strokeWidth={4} />
      ))}
    </g>
  );
};

const TrouserLegs: React.FC<{ hipY: number; phase: number; walk: number; drop: number; color: string; shoeColor: string }> = ({ hipY, phase, walk, drop, color, shoeColor }) => {
  const s = Math.sin(phase) * walk;
  const c = Math.cos(phase) * walk;
  return (
    <g>
      {([-1, 1] as const).map((side) => {
        const hip: V2 = [side * 40, hipY];
        const foot: V2 = [side * (46 + drop * 40) + (side === -1 ? s : -s) * 66, -Math.max(0, side === -1 ? c : -c) * 30 - drop * 4];
        const l1 = 90;
        const l2 = 92;
        const dx = foot[0] - hip[0];
        const dy = foot[1] - hip[1];
        const len = Math.hypot(dx, dy) || 1;
        const d = Math.min(len, l1 + l2 - 1);
        const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
        const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
        const ux = dx / len;
        const uy = dy / len;
        const k1: V2 = [hip[0] + ux * a + uy * h, hip[1] + uy * a - ux * h];
        const k2: V2 = [hip[0] + ux * a - uy * h, hip[1] + uy * a + ux * h];
        const kn = k1[0] > k2[0] ? k1 : k2;
        const ft: V2 = [hip[0] + ux * d, hip[1] + uy * d];
        return (
          <g key={side}>
            <Limb pts={[hip, kn, ft]} w={58} color={color} />
            <ellipse cx={ft[0] + 14} cy={ft[1] + 2} rx={38} ry={17} fill={shoeColor} stroke={INK} strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );
};

// ───────────────────────── torso / clothes ─────────────────────────
const tp = (sw: number, hw: number, top = -240, bot = 14) =>
  `M ${-sw},${top + 20} C ${-sw - 6},${top + 6} ${-sw * 0.5},${top - 8} 0,${top - 8} C ${sw * 0.5},${top - 8} ${sw + 6},${top + 6} ${sw},${top + 20} C ${sw + 12},${top * 0.45} ${hw + 8},${bot * 0.2} ${hw},${bot} L ${-hw},${bot} C ${-hw - 8},${bot * 0.2} ${-sw - 12},${top * 0.45} ${-sw},${top + 20} Z`;

const Clothes: React.FC<{ id: CastId; breath: number }> = ({ id, breath }) => {
  switch (id) {
    case "Y":
      return (
        <g strokeLinejoin="round">
          <path d={tp(108, 104)} fill="#456c9b" stroke={INK} strokeWidth={SW} />
          <rect x={-4} y={-170} width={34} height={44} rx={4} fill="#d8c9a0" stroke={INK} strokeWidth={3} opacity={0.9} />
          <rect x={4} y={-162} width={18} height={26} fill="#a9743d" opacity={0.8} />
          <path d="M -108,-218 C -116,-130 -108,-40 -104,14 L -44,14 C -50,-60 -48,-150 -38,-236 C -64,-244 -92,-236 -108,-218 Z" fill="#eadfc6" stroke={INK} strokeWidth={SW} />
          <path d="M 108,-218 C 116,-130 108,-40 104,14 L 44,14 C 50,-60 48,-150 38,-236 C 64,-244 92,-236 108,-218 Z" fill="#eadfc6" stroke={INK} strokeWidth={SW} />
          <path d="M -36,-232 L -46,10 M 36,-232 L 46,10" stroke="#b9aa85" strokeWidth={4} />
          <path d="M -90,-150 q 14,60 4,140 M 90,-150 q -14,60 -4,140" stroke={INK} strokeOpacity={0.14} strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d="M -64,-246 C -50,-262 -20,-252 -6,-232 L -36,-224 Z M 64,-246 C 50,-262 20,-252 6,-232 L 36,-224 Z" fill="#f0e7d0" stroke={INK} strokeWidth={4} />
        </g>
      );
    case "M":
      return (
        <g strokeLinejoin="round">
          <path d={tp(112, 116)} fill="url(#pinstripe)" stroke={INK} strokeWidth={SW} />
          <path d="M 0,-232 L 0,-110" stroke={INK} strokeOpacity={0.5} strokeWidth={3.2} />
          {[-212, -176, -140].map((y) => (
            <circle key={y} cx={0} cy={y} r={5.5} fill="#cfcbbd" stroke={INK} strokeWidth={2.2} />
          ))}
          <path d="M -54,-244 C -30,-222 30,-222 54,-244 L 60,-226 C 30,-198 -30,-198 -60,-226 Z" fill="#2d2c29" stroke={INK} strokeWidth={4} />
          <path d="M -100,-150 q 14,60 6,150 M 100,-150 q -14,60 -6,150" stroke={INK} strokeOpacity={0.16} strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d="M -50,-100 q -10,30 -2,80 M 40,-90 q 10,40 4,90" stroke={INK} strokeOpacity={0.22} strokeWidth={3} fill="none" strokeLinecap="round" />
        </g>
      );
    case "W":
      return (
        <g strokeLinejoin="round">
          <path d={tp(92, 84)} fill="#1d1a1e" stroke={INK} strokeWidth={SW} />
          <path d="M -92,-218 C -40,-236 40,-200 88,-120 L 96,14 L -60,14 C -70,-60 -80,-140 -92,-218 Z" fill="url(#sareeStripe)" stroke={INK} strokeWidth={SW} />
          <path d="M -92,-218 C -40,-236 40,-200 88,-120" fill="none" stroke="#fbf6e4" strokeWidth={9} opacity={0.9} />
          <path d="M -60,-170 C -20,-150 30,-100 70,-30 M -70,-100 C -30,-80 10,-40 40,10" stroke="#a88a1d" strokeWidth={3} fill="none" opacity={0.5} />
          <path d="M -48,-244 C -30,-226 30,-226 48,-244 C 44,-216 -44,-216 -48,-244 Z" fill="#1d1a1e" stroke={INK} strokeWidth={3} />
        </g>
      );
    case "E":
      return (
        <g strokeLinejoin="round">
          <path d={tp(112, 124, -240, 116)} fill="#a79cae" stroke={INK} strokeWidth={SW} />
          <path d="M -28,-236 L -30,60 L 30,60 L 28,-236 Z" fill="url(#embroid)" stroke={INK} strokeWidth={3.4} />
          {[-190, -150, -110].map((y) => (
            <circle key={y} cx={0} cy={y} r={4.6} fill="#f2eadf" stroke={INK} strokeWidth={2} />
          ))}
          <path d="M -110,60 q 110,22 220,0" stroke={INK} strokeOpacity={0.25} strokeWidth={3} fill="none" />
          <path d="M -48,-244 C -26,-224 26,-224 48,-244 L 52,-228 C 30,-206 -30,-206 -52,-228 Z" fill="#cfc4d2" stroke={INK} strokeWidth={4} />
          <path d="M -98,-232 C -50,-208 50,-208 98,-232 L 100,-206 C 50,-176 -50,-176 -100,-206 Z" fill="url(#scarfE)" stroke={INK} strokeWidth={4.5} />
          <path d="M -64,-190 L -44,-40 L -8,-44 L -28,-186 Z" fill="url(#scarfE)" stroke={INK} strokeWidth={4.5} transform={`translate(0,${breath * 1.2})`} />
          <path d="M 28,-190 L 36,-30 L 74,-36 L 64,-194 Z" fill="url(#scarfE)" stroke={INK} strokeWidth={4.5} transform={`translate(0,${breath * 1.2})`} />
          <path d="M 84,-226 L -70,-20" stroke="#2a2630" strokeWidth={14} strokeLinecap="round" opacity={0.95} />
        </g>
      );
    case "B":
      return (
        <g strokeLinejoin="round">
          <path d={tp(110, 100, -240, 40)} fill="#1c1a1f" stroke={INK} strokeWidth={SW} />
          <path d="M -60,-200 q 20,80 10,200 M 50,-200 q -10,80 -4,200" stroke="#4a4552" strokeWidth={4} fill="none" opacity={0.55} strokeLinecap="round" />
          <path d="M -100,-130 q 14,60 4,140 M 100,-130 q -14,60 -4,140" stroke="#4a4552" strokeWidth={5} fill="none" opacity={0.35} />
        </g>
      );
  }
};

const Lower: React.FC<{ id: CastId; hipY: number; drop: number; phase: number; walk: number }> = ({ id, hipY, drop, phase, walk }) => {
  switch (id) {
    case "Y":
      return <TrouserLegs hipY={hipY} phase={phase} walk={walk} drop={drop} color="#3d3a47" shoeColor="#2a2528" />;
    case "E":
      return <TrouserLegs hipY={hipY} phase={phase} walk={walk} drop={drop} color="#f1eee6" shoeColor="#2a2528" />;
    case "M":
      return (
        <g>
          <Feet phase={phase} walk={walk} drop={drop} color="#a8714a" />
          <Skirt id="M" hipY={hipY} drop={drop} phase={phase} walk={walk} fill="url(#lungiMaroon)" />
        </g>
      );
    case "W":
      return (
        <g>
          <Feet phase={phase} walk={walk} drop={drop} color="#d6a074" />
          <Skirt id="W" hipY={hipY} drop={drop} phase={phase} walk={walk} fill="url(#sareeStripe)" hemFill="#f4eed8" />
        </g>
      );
    case "B":
      return (
        <g>
          <Feet phase={phase} walk={walk} drop={drop} color="#2a2528" shoe />
          <Skirt id="B" hipY={hipY} drop={drop} phase={phase} walk={walk} fill="#1c1a1f" hemFill="#7c715f" />
        </g>
      );
  }
};

// ───────────────────────── the actor ─────────────────────────
export interface ActorProps {
  id: CastId;
  pose: Pose;
  t: number; // seconds
  f: number; // frame
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  lip?: LipState; // only passed while this character is the one talking
  phase?: number;
  walk?: number;
  opacity?: number;
  seed?: number;
  beat?: number; // word-stress pulse of this speaker (0..1)
  react?: number; // stress pulse of the person this actor is listening to
  talk?: number; // 0..1 smoothed 'is in the middle of a line'
  filter?: string; // url(#…) lighting filter
}

export const Actor: React.FC<ActorProps> = ({ id, pose, t, f, x, y, scale = 1, flip = false, lip, phase = 0, walk = 0, opacity = 1, seed = 1, beat = 0, react = 0, talk = 0, filter }) => {
  const spec = SPECS[id];
  const talking = !!lip && lip.open > 0.04;
  const en = lip ? lip.energy : 0;
  const hipY = -168 + pose.drop * 128 - pose.rise;
  const bob = walk > 0.02 ? -Math.abs(Math.sin(phase)) * 11 * walk : 0;
  const breath = Math.sin(t * 2.1 + seed) * 2.2;
  const idle = drift(t * 0.7, seed * 3) * 1.4;
  const nod = (lip ? Math.sin(t * 9.5 + seed) * en * 1.8 : 0) + beat * 3.2 - react * 1.1;
  const lean = pose.lean + Math.sin(phase) * 2.2 * walk + walk * 3.2 + idle + nod * 0.5;
  const hip: V2 = [pose.tx, hipY + bob];
  const R = (p: V2): V2 => rotp([p[0] + hip[0], p[1] + hip[1]], lean, hip);

  const shL = R([-96, -216]);
  const shR = R([96, -216]);
  const neck = R([0, -236]);

  const swing = pose.carry || pose.pa || pose.pb ? 0 : walk;
  const free = !pose.carry && !pose.pa && !pose.pb && pose.drop < 0.3 && walk < 0.05;
  const hov = free ? talk : 0;
  const aRest = pose.a[1] > 150;
  const bRest = pose.b[1] > 150;
  const pa: V2 = aRest ? [pose.a[0] + (-72 - pose.a[0]) * hov, pose.a[1] + (124 - pose.a[1]) * hov] : pose.a;
  const pb: V2 = bRest ? [pose.b[0] + (72 - pose.b[0]) * hov, pose.b[1] + (112 - pose.b[1]) * hov] : pose.b;
  const gAmtA = Math.max(pose.ga, aRest ? hov * 0.95 : 0);
  const gAmtB = Math.max(pose.gb, bRest ? hov * 0.8 : 0);
  const gest = (amt: number, side: number): V2 => {
    if (amt <= 0.001) return [0, 0];
    const e = 0.35 + 0.9 * en + 1.0 * beat;
    const tt = t * 6.6 + side * 1.7 + seed;
    return [
      Math.sin(tt) * 26 * amt * e * side * -1 + side * beat * 14 * amt,
      Math.sin(tt * 0.83 + 1) * 24 * amt * e - Math.max(0, Math.sin(tt * 1.7)) * 8 * amt - beat * 30 * amt,
    ];
  };
  const ga = gest(gAmtA, -1);
  const gb = gest(gAmtB, 1);
  const wa = Math.sin(phase + Math.PI) * 44 * swing;
  const wb = Math.sin(phase) * 44 * swing;
  const tA: V2 = [shL[0] + pa[0] + ga[0] + wa * 0.5, shL[1] + pa[1] + ga[1] - Math.abs(wa) * 0.2];
  const tB: V2 = [shR[0] + pb[0] + gb[0] + wb * 0.5, shR[1] + pb[1] + gb[1] - Math.abs(wb) * 0.2];
  const carry = pose.carry;
  const mid: V2 = [(tA[0] + tB[0]) / 2, (tA[1] + tB[1]) / 2];

  const fs: FaceState = {
    hx: pose.hx, hy: pose.hy + beat * 0.22 + react * 0.08, ex: pose.ex, ey: pose.ey, bro: pose.bro + (talking ? en * 0.12 : 0) + beat * 0.28 + react * 0.12, ang: pose.ang, lid: pose.lid,
    blink: blinkAt(t, seed), smile: pose.smile, mo: pose.mo, chew: pose.chew,
    speaking: talking, open: lip ? lip.open : 0, shape: lip ? lip.shape : 0, f, push: 0,
  };
  const headC: V2 = [neck[0], neck[1] - 92 + pose.hy * 16];

  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -scale : scale},${scale})`} opacity={opacity}>
      <ellipse cx={34} cy={8} rx={(190 + pose.drop * 50) * 1.0} ry={26} fill="url(#contactShadow)" />
      <ellipse cx={4} cy={6} rx={118 + pose.drop * 40} ry={15} fill="#150c06" opacity={0.42} />
      <g filter={filter}>
      <g transform={`translate(0,${bob})`}>
        <Lower id={id} hipY={hipY - bob} drop={pose.drop} phase={phase} walk={walk} />
      </g>
      <g transform={`rotate(${lean} ${hip[0]} ${hip[1]}) translate(${hip[0]},${hip[1]})`}>
        <Clothes id={id} breath={breath} />
        {id === "E" && (
          <g transform="translate(-86,6)">
            <path d="M -38,0 C -52,46 -48,96 -22,112 L 34,112 C 56,92 58,40 38,0 Z" fill="#2a2630" stroke={INK} strokeWidth={4.5} />
            <path d="M -24,10 L 28,10" stroke="#555062" strokeWidth={4} />
          </g>
        )}
      </g>
      {carry && (
        <g transform={`translate(${mid[0]},${mid[1] - 14})`}>
          <ClothStack pal={carry} layers={carry === "cloth1" ? 3 : 6} w={176} lh={carry === "cloth1" ? 24 : 18} />
        </g>
      )}
      <g transform={`translate(${headC[0]},${headC[1]}) rotate(${pose.tilt + lean * 0.35 + nod * 0.6})`}>
        <Head spec={spec} s={fs} />
      </g>
      <Arm s={shL} target={tA} side={-1} id={id} prop={pose.pa} />
      <Arm s={shR} target={tB} side={1} id={id} prop={pose.pb} />
      </g>
    </g>
  );
};
