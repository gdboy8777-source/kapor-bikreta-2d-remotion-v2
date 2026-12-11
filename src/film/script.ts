import { FPS, Who } from "./consts";
import { LINES, Line } from "./dialogue";
import { LIP } from "./lip";
import { BASE_POSE, LipState, Pose } from "./Actor";
import { clamp, lerp, smooth, V2 } from "./math";
import type { SceneId } from "./Scenes";

// ───────────────────────── lipsync ─────────────────────────
export const lineAt = (t: number): Line | null => {
  for (const l of LINES) if (t >= l.t0 - 0.05 && t <= l.t1 + 0.08) return l;
  return null;
};
export const speakerAt = (t: number): Who | null => lineAt(t)?.who ?? null;
/** 0..1 "stress pulse" that fires at the start of every spoken word (drives nods, brow flashes, hand beats) */
export const beatAt = (t: number): number => {
  const l = lineAt(t);
  if (!l) return 0;
  let b = 0;
  for (let i = 0; i < l.words.length; i++) {
    const d = t - l.words[i].s;
    if (d >= -0.02 && d < 0.5) {
      const strong = i === 0 || i === l.words.length - 1 || l.words[i].e - l.words[i].s > 0.45 ? 1 : 0.62;
      b = Math.max(b, strong * Math.exp(-Math.max(0, d) * 7.5));
    }
  }
  return b;
};
export const lipAt = (frame: number): LipState => {
  const i = clamp(frame, 0, LIP.length - 1);
  const c = LIP.charCodeAt(i) - 48;
  const open = (c >> 2) / 7;
  const prev = (LIP.charCodeAt(Math.max(0, i - 1)) - 48) >> 2;
  const nxt = (LIP.charCodeAt(Math.min(LIP.length - 1, i + 1)) - 48) >> 2;
  return { open, shape: c & 3, energy: clamp(((prev + 2 * (c >> 2) + nxt) / 4) / 7 * 1.15) };
};

// ───────────────────────── pose keyframes ─────────────────────────
export type Key = Partial<Pose> & { t: number; d?: number };
const K = (t: number, p: Partial<Pose> = {}, d = 0.5): Key => ({ t, d, ...p });

const NUM = ["lean", "tx", "hx", "hy", "tilt", "ex", "ey", "bro", "ang", "lid", "smile", "mo", "chew", "ga", "gb", "drop", "rise"] as const;
const mergePose = (a: Pose, k: Key): Pose => {
  const o: any = { ...a };
  for (const key of Object.keys(k)) if (key !== "t" && key !== "d") o[key] = (k as any)[key];
  return o as Pose;
};
const blend = (a: Pose, b: Pose, u: number): Pose => {
  const o: any = {};
  for (const n of NUM) o[n] = lerp(a[n], b[n], u);
  o.a = [lerp(a.a[0], b.a[0], u), lerp(a.a[1], b.a[1], u)] as V2;
  o.b = [lerp(a.b[0], b.b[0], u), lerp(a.b[1], b.b[1], u)] as V2;
  o.pa = u > 0.4 ? b.pa : a.pa;
  o.pb = u > 0.4 ? b.pb : a.pb;
  o.carry = u > 0.3 ? b.carry : a.carry;
  return o as Pose;
};

class Timeline {
  fulls: Pose[] = [];
  constructor(public keys: Key[]) {
    let cur = BASE_POSE;
    for (const k of keys) {
      cur = mergePose(cur, k);
      this.fulls.push(cur);
    }
  }
  at(t: number, hi = this.keys.length - 1): Pose {
    let i = -1;
    for (let j = 0; j <= hi; j++) if (this.keys[j].t <= t) i = j;
    if (i < 0) return BASE_POSE;
    const from = i === 0 ? BASE_POSE : this.at(this.keys[i].t - 1e-6, i - 1);
    const d = this.keys[i].d ?? 0.5;
    return blend(from, this.fulls[i], smooth((t - this.keys[i].t) / Math.max(1e-3, d)));
  }
}

// ───────────────────────── common hand poses ─────────────────────────
const REST_A: V2 = [-16, 222];
const REST_B: V2 = [16, 222];
const CARRY_A: V2 = [8, 185];
const CARRY_B: V2 = [-8, 185];
const GIVE_A: V2 = [100, 172];
const GIVE_B: V2 = [80, 172];
const BEND_A: V2 = [10, 205];
const BEND_B: V2 = [-10, 205];
const HIP_A: V2 = [-18, 120];
const CLASP_A: V2 = [78, 152];
const CLASP_B: V2 = [-78, 152];

// M – the moustache man (the only talker of the first 45 s)
const M_KEYS: Key[] = [
  // ── yard: hauling cloth, complaining about his lot
  K(0, { hx: -0.45, bro: 0.35, ang: -0.55, smile: -0.4, lid: 0.22, ga: 0.5, gb: 0.5 }, 0.01),
  K(1.9, { hx: -0.8, bro: 0.5, ang: -0.6, lean: 3 }, 0.5),
  K(2.35, { a: [44, 168], b: [-44, 168], ga: 0, gb: 0, hx: -0.9 }, 0.3),
  K(3.0, { carry: "cloth1", a: CARRY_A, b: CARRY_B, hx: 0.5, lean: 4, smile: -0.35 }, 0.3),
  K(4.2, { hx: 0.6, bro: 0.55, ang: -0.7, tilt: -4 }, 0.6),
  K(5.0, { drop: 0.72, lean: 15, hy: 0.45, hx: 0.55, a: [32, 232], b: [-26, 236] }, 0.55),
  K(5.45, { carry: "" }, 0.05),
  K(5.95, { drop: 0, lean: 1, hy: 0, hx: -0.7, a: REST_A, b: REST_B, ga: 0.6, gb: 0.6, bro: 0.6, tilt: 4, smile: -0.5 }, 0.7),
  K(7.3, { carry: "cloth3", a: CARRY_A, b: CARRY_B, ga: 0, gb: 0, hx: 0.3, lean: 3 }, 0.3),
  K(8.3, { hx: 0.7, bro: 0.7, ang: -0.8, tilt: -4 }, 0.5),
  // pile close-up: crouch & place
  K(9.0, { drop: 0.7, lean: 13, hy: 0.5, hx: 0.6, carry: "cloth3", a: [14, 190], b: [-12, 192], ga: 0, gb: 0 }, 0.01),
  K(9.5, { carry: "", a: [34, 236], b: [-22, 238] }, 0.4),
  K(10.0, { drop: 0, lean: 0, hy: 0, a: REST_A, b: REST_B, hx: -0.7, bro: 0.5, ga: 0.8, gb: 0.8 }, 0.35),
  // ── CU duologue
  K(10.375, { hx: -0.6, ga: 0.8, gb: 0.8, a: [-60, 190], b: [60, 190], lid: 0.3, smile: -0.5, ang: -0.7, bro: 0.7 }, 0.01),
  K(11.9, { a: [60, 180], b: [-60, 180], ga: 0, gb: 0, hx: -0.5 }, 0.4),
  K(12.35, { carry: "cloth2", a: CARRY_A, b: CARRY_B, hx: -0.45, bro: 0.45, ang: -0.6, smile: -0.5, lid: 0.25 }, 0.3),
  K(13.2, { bro: 0.55, tilt: -4, hx: -0.45 }, 0.3),
  K(14.6, { ang: -0.8, bro: 0.7, smile: -0.6, tilt: 4, hy: 0.08 }, 0.4),
  K(16.68, { bro: 0.5, ang: -0.45, tilt: -5, lean: -3, hx: -0.5, hy: 0 }, 0.25),
  K(18.0, { tilt: 5, lean: 3, bro: 0.75, ang: -0.85, ex: 0.5, ey: -0.1 }, 0.4),
  K(19.1, { ang: 0.35, bro: -0.1, smile: -0.65, tilt: -3, ex: -0.8, lean: 6 }, 0.25),
  K(20.4, { hy: 0.3, ey: 0.55, bro: 0.1, ang: -0.3, lid: 0.5, smile: -0.75, ex: 0, lean: 0 }, 0.4),
  K(21.0, { hy: 0.12, ey: 0, lid: 0.2, ang: -0.75, bro: 0.65, tilt: 5 }, 0.3),
  K(22.5, { lean: -4, hx: -0.6, bro: 0.85, ang: -0.9, smile: -0.5, tilt: -3 }, 0.5),
  K(23.8, { ey: -0.7, hy: -0.2, bro: 1, ang: -0.9, tilt: -4, lid: 0 }, 0.3),
  K(24.3, { hx: -0.3, ex: -0.6, lean: 2, hy: 0, ey: -0.2, tilt: 3 }, 0.3),
  K(25.7, { hy: 0.35, ey: 0.6, bro: 0.2, ang: -0.4, lid: 0.35, smile: -0.5 }, 0.4),
  // ── by the wall: sitting, wheedling at the woman, grinning hopefully
  K(26.04, { carry: "", drop: 0.95, a: CLASP_A, b: CLASP_B, hx: -0.8, ex: -0.9, ey: 0.2, hy: 0, lean: -6, bro: 0.6, ang: -0.6, smile: 0.35, lid: 0, tilt: -4, ga: 0, gb: 0 }, 0.01),
  K(27.5, { bro: 0.8, smile: 0.45, tilt: 3 }, 0.5),
  K(28.5, { bro: 0.8, smile: 0.5, tilt: 4, lean: -10 }, 0.5),
  K(30.3, { ang: -0.3, smile: 0.55, bro: 0.5, gb: 0.9, b: [-30, 160], tilt: -3 }, 0.5),
  K(32.0, { lean: -12, smile: 0.3, bro: 0.9, ang: -0.8, gb: 0.3, hx: -0.7 }, 0.5),
  K(33.2, { gb: 1.3, ga: 0.7, b: [-40, 150], a: [50, 150], smile: 0.6, lean: -5, bro: 0.8 }, 0.35),
  K(35.9, { hx: -0.8, lean: -4, smile: 0.6, bro: 0.5, ga: 1, gb: 1.6, a: [40, 120], b: [-60, 110], tilt: 4 }, 0.01),
  K(37.5, { smile: 0.75, lid: 0.15, lean: -2, bro: 0.7, tilt: -4 }, 0.5),
  K(38.3, { smile: 0.95, lid: 0.3, gb: 1.8, ga: 1.2, lean: -7, tilt: 5, bro: 0.6 }, 0.35),
  K(40.0, { bro: 0.9, ang: -0.3, smile: 0.7, lean: -3, tilt: -4, lid: 0.1 }, 0.5),
  K(41.5, { gb: 2.0, ga: 1.5, smile: 1, lean: -6, tilt: 5, lid: 0.3 }, 0.4),
  K(43.0, { smile: 0.5, lean: 0, tilt: 2, gb: 0.5, ga: 0.3, bro: 0.6 }, 0.4),
  K(43.4, { drop: 0.0, a: REST_A, b: REST_B, ga: 0.6, gb: 0.6, hx: -0.9, lean: -12, hy: 0.1, smile: 0.4 }, 0.55),
  K(44.4, { lean: -6, hx: -0.9, smile: 0.2, ga: 0, gb: 0 }, 0.3),
  // ── forest: nervous man with a bottle gourd on his shoulder and a sack in his hand
  K(45.375, { drop: 0, lean: 0, tilt: 0, pa: "sack", pb: "gourd", a: [-30, 190], b: [26, 30], hx: 0.7, hy: 0, ex: 0.6, ey: 0, bro: 0.4, ang: -0.3, smile: -0.1, lid: 0.1, ga: 0, gb: 0 }, 0.01),
  K(46.8, { bro: 0.65, ang: -0.5, ex: 0.8, tilt: -3 }, 0.5),
  K(48.5, { bro: 0.75, hx: 0.6, tilt: 3 }, 0.5),
  K(49.75, { bro: 0.95, ang: -0.6, hx: 0.55, ex: 0.8, ey: 0, lid: 0, tilt: 0, smile: -0.2 }, 0.01),
  K(50.34, { bro: 0.7, ang: -0.55, tilt: -4, hx: 0.6, smile: -0.1 }, 0.2),
  K(51.0, { bro: 0.85, tilt: 3, hy: 0.05 }, 0.3),
  K(52.5, { bro: 0.5, ang: 0.05, lid: 0.2, hy: 0.1, ey: 0.3, smile: -0.3 }, 0.6),
  K(54.54, { bro: 0.8, ang: -0.4, ex: 0.85, ey: 0, lid: 0, hy: 0, smile: -0.1 }, 0.01),
  K(54.66, { bro: 0.6, tilt: -4, ang: -0.5 }, 0.2),
  K(56.5, { hx: 0.7, bro: 0.45, ang: -0.35, ex: 0.7, tilt: 0 }, 0.01),
  K(56.82, { bro: 0.7, ang: -0.6, tilt: -4, ga: 0.5, a: [-50, 150], smile: -0.2 }, 0.3),
  K(59.2, { ga: 0, a: [-30, 190], bro: 0.5, ang: -0.2, tilt: 2, ey: 0.2 }, 0.5),
  K(60.4, { bro: 0.8, tilt: -3, ang: -0.5, smile: 0.15 }, 0.25),
  K(61.8, { bro: 0.5, ang: 0, tilt: 0, smile: 0.1 }, 0.4),
  K(62.2, { bro: 0.8, ang: -0.3, tilt: -4, smile: 0.35, hy: -0.05 }, 0.25),
  K(63.7, { bro: 0.3, ang: 0.2, smile: -0.2, hx: -0.4, ex: -0.5 }, 0.4),
  K(64.2, { hx: -0.9, lean: -6, ang: 0.1, smile: -0.3, bro: 0.1, ex: -0.9 }, 0.35),
];

// Y – the young man in the cream jacket: silent, the straight man
const Y_KEYS: Key[] = [
  K(0, { hx: 0.4, lean: 20, a: BEND_A, b: BEND_B, hy: 0.35, lid: 0.15, ang: 0.1 }, 0.01),
  K(0.9, { carry: "cloth1", lean: 8, a: CARRY_A, b: CARRY_B, hx: 0.9, hy: 0.05 }, 0.5),
  K(2.3, { a: GIVE_A, b: GIVE_B, lean: 3, hx: 0.95, bro: 0.2 }, 0.45),
  K(2.95, { carry: "", a: REST_A, b: REST_B, lean: 0, hx: 0.3 }, 0.4),
  K(3.6, { hx: -0.2, lean: 18, a: BEND_A, b: BEND_B, hy: 0.35 }, 0.8),
  K(4.7, { carry: "cloth3", lean: 6, a: CARRY_A, b: CARRY_B, hy: 0, hx: 0.7 }, 0.5),
  K(5.7, { hx: 0.95, lean: 2, bro: 0.15 }, 0.5),
  K(7.0, { a: GIVE_A, b: GIVE_B, lean: 4 }, 0.3),
  K(7.5, { carry: "", a: REST_A, b: REST_B, hx: 0.3, lean: 0 }, 0.35),
  K(8.0, { lean: 19, a: BEND_A, b: BEND_B, hy: 0.35, hx: 0.2 }, 0.6),
  // close-up: carries the big stack to M, then stands, hand on hip, listening
  K(10.375, { carry: "cloth2", lean: 0, a: CARRY_A, b: CARRY_B, hx: 0.8, hy: 0, bro: 0, lid: 0.2, ang: 0.2, ex: 0.9 }, 0.01),
  K(11.8, { a: GIVE_A, b: GIVE_B, lean: 3, bro: 0.2 }, 0.45),
  K(12.4, { carry: "", a: HIP_A, b: [14, 215], lean: 0, hx: 0.9, lid: 0.3, bro: 0.1, ang: 0.15, smile: -0.15 }, 0.55),
  K(14.0, { bro: 0.3, ex: 0.95, tilt: 3 }, 0.4),
  K(16.9, { bro: 0.15, ang: 0.3, lid: 0.35, hy: 0.06 }, 0.5),
  K(18.8, { ex: 0.6, hx: 0.75, bro: 0.4, lid: 0.15 }, 0.3),
  K(20.5, { hx: 0.45, hy: 0.14, ang: 0.35, lid: 0.4, bro: 0.1, ey: 0.2 }, 0.45),
  K(22.0, { hx: 0.7, bro: 0.3, tilt: -3, lid: 0.3, ey: 0 }, 0.5),
  K(24.0, { hx: 0.85, bro: 0.55, ang: 0, lid: 0.1, ex: 0.95 }, 0.35),
  K(25.4, { hy: 0.1, lid: 0.45, bro: 0.1, tilt: 2, smile: -0.2 }, 0.5),
];

// W – the woman washing pots (one line only, at 35.1 s)
const W_KEYS: Key[] = [
  K(26.04, { drop: 0.92, lean: 16, hx: 0.3, hy: 1.1, tilt: -6, a: [40, 200], b: [-20, 215], ga: 2.2, gb: 2.2, lid: 0.5, bro: -0.1, ang: 0.1, smile: -0.1, ex: 0.3, ey: 0.8 }, 0.01),
  K(29.5, { bro: 0.15, ang: 0.3, lid: 0.4 }, 0.8),
  K(31.4, { lid: 0.5, ang: 0.15, tilt: 2 }, 0.8),
  K(33.3, { ang: 0.55, bro: 0.1, lid: 0.3, smile: -0.25 }, 0.6),
  K(34.6, { hx: -0.6, ex: -0.9, ey: 0.05, hy: -0.05, lean: 6, drop: 0.85, ga: 0, gb: 0, a: [30, 190], b: [-10, 200], bro: 0.45, ang: 0.6, lid: 0, smile: -0.3 }, 0.25),
  K(35.9, { hx: 0.3, ex: 0.3, ey: 0.8, hy: 1.0, lean: 16, drop: 0.92, ga: 2, gb: 2, a: [40, 200], b: [-20, 215], ang: 0.45, bro: 0.05, lid: 0.35, smile: -0.2 }, 0.45),
  K(38.5, { ang: 0.3, lid: 0.45, ex: -0.3, ey: 0.5 }, 0.7),
  K(41.0, { smile: 0.25, ang: 0, bro: 0.25, lid: 0.35 }, 0.6),
  K(42.5, { smile: 0.1, ang: 0.4, bro: 0.1, hx: -0.2 }, 0.5),
  K(44.2, { hx: -0.5, ex: -0.8, ey: 0.1, hy: 0.4, ang: 0.3 }, 0.4),
];

// E – the elder: all rhetoric, big hands
const E_KEYS: Key[] = [
  K(45.375, { hx: -0.75, ex: -0.8, bro: 0.45, ang: 0.1, lid: 0, a: [-16, 222], b: [16, 222], ga: 0.5, gb: 0.9, lean: 0 }, 0.01),
  K(46.78, { bro: 0.7, lean: 3, gb: 1.2, b: [30, 150], tilt: -3 }, 0.4),
  K(48.3, { bro: 0.5, tilt: 3, gb: 1, lean: 1 }, 0.4),
  K(49.75, { bro: 0.8, ang: 0.15, gb: 1.2 }, 0.2),
  K(51.375, { lean: 5, bro: 1, ang: 0.15, hx: -0.55, ex: -0.5, b: [40, 70], gb: 1.9, ga: 0.5, a: [-30, 170], smile: -0.1, tilt: -4, lid: 0 }, 0.01),
  K(52.4, { ang: 0.45, bro: 0.8, lean: 7, tilt: 4, b: [55, 40], hy: -0.05 }, 0.5),
  K(53.5, { bro: 1, ang: 0.1, tilt: -3, b: [45, 60], gb: 2.2, ey: -0.1 }, 0.4),
  K(54.5, { bro: 0.6, ang: 0.35, b: [20, 150], gb: 0.5, lean: 2, tilt: 0 }, 0.3),
  K(55.625, { bro: 0.9, ang: 0.3, lean: 4, tilt: 4, gb: 1.6, b: [40, 90], hx: -0.6 }, 0.01),
  K(56.5, { hx: -0.7, bro: 0.65, ang: 0.25, lean: 1, gb: 0.4, b: [20, 160], tilt: 0 }, 0.01),
  K(59.5, { bro: 0.8, ang: 0.1, lean: 3, gb: 1.2, b: [30, 120], tilt: -3 }, 0.4),
  K(61.7, { bro: 0.6, ang: 0.35, tilt: 2, gb: 0.3, b: [20, 170], lean: 2 }, 0.4),
  K(63.9, { bro: 1, ang: 0.1, b: [60, 20], gb: 1.5, lean: 6, tilt: -5, hx: -0.8, ga: 0.6 }, 0.25),
];

// B – woman in the burqa: stays put, bag in arms
const B_KEYS: Key[] = [K(45.375, { hx: -0.6, a: [40, 150], b: [-40, 150], lean: 0, ga: 0, gb: 0 }, 0.01), K(52, { hx: -0.45, lean: 1 }, 1.2), K(60, { hx: -0.6 }, 1.5)];

export const TL: Record<Who, Timeline> = {
  M: new Timeline(M_KEYS),
  Y: new Timeline(Y_KEYS),
  W: new Timeline(W_KEYS),
  E: new Timeline(E_KEYS),
  B: new Timeline(B_KEYS),
};
export const poseAt = (who: Who, t: number): Pose => TL[who].at(t);

// ───────────────────────── tracks (where they stand / walk) ─────────────────────────
interface TK {
  t: number;
  x: number;
  y?: number;
  cut?: boolean;
}
const TR: Record<Who, TK[]> = {
  Y: [
    { t: 0, x: 600, y: 1320 },
    { t: 1.4, x: 640 },
    { t: 5.6, x: 640 },
    { t: 6.9, x: 930 },
    { t: 7.6, x: 930 },
    { t: 8.4, x: 930 },
    { t: 9.0, x: 930 },
    { t: 10.375, x: 1230, y: 1330, cut: true },
    { t: 11.6, x: 1350 },
    { t: 26.04, x: 1350 },
  ],
  M: [
    { t: 0, x: 1230, y: 1370 },
    { t: 2.3, x: 900 },
    { t: 3.0, x: 900 },
    { t: 5.0, x: 1400 },
    { t: 6.0, x: 1380 },
    { t: 7.3, x: 1250 },
    { t: 7.6, x: 1250 },
    { t: 9.0, x: 1330 },
    { t: 9.0001, x: 1560, y: 1368, cut: true },
    { t: 10.375, x: 1560 },
    { t: 10.3751, x: 1820, y: 1330, cut: true },
    { t: 11.9, x: 1680 },
    { t: 26.04, x: 1680 },
    { t: 26.0401, x: 1180, y: 1300, cut: true },
    { t: 43.4, x: 1180 },
    { t: 44.5, x: 1010 },
    { t: 45.375, x: 1010 },
    { t: 45.3751, x: 850, y: 1340, cut: true },
    { t: 63.9, x: 850 },
    { t: 65.3, x: 470 },
  ],
  W: [{ t: 26.04, x: 760, y: 1330 }],
  E: [{ t: 45.375, x: 1150, y: 1330 }],
  B: [{ t: 45.375, x: 1430, y: 1320 }],
};

const trackAt = (who: Who, t: number) => {
  const k = TR[who];
  let i = 0;
  for (let j = 0; j < k.length; j++) if (k[j].t <= t) i = j;
  const a = k[i];
  const b = k[i + 1];
  let y = a.y ?? 1330;
  // inherit y from the most recent key that has one
  for (let j = i; j >= 0; j--) if (k[j].y !== undefined) { y = k[j].y!; break; }
  if (!b || b.cut) return { x: a.x, y, v: 0 };
  const u = clamp((t - a.t) / (b.t - a.t));
  const e = smooth(u);
  const dv = ((b.x - a.x) / (b.t - a.t)) * (6 * u * (1 - u));
  return { x: lerp(a.x, b.x, e), y, v: Math.abs(dv) };
};

// walk phase table (integrated distance)
const PHASE: Record<Who, Float32Array> = {} as any;
const NF = Math.ceil(66.5 * FPS);
(["Y", "M", "W", "E", "B"] as Who[]).forEach((w) => {
  const arr = new Float32Array(NF);
  let ph = 0;
  for (let f = 1; f < NF; f++) {
    const s = trackAt(w, f / FPS);
    ph += (s.v / FPS) * (Math.PI / 135);
    arr[f] = ph;
  }
  PHASE[w] = arr;
});

export const placeAt = (who: Who, t: number) => {
  const s = trackAt(who, t);
  const f = clamp(Math.round(t * FPS), 0, NF - 1);
  return { x: s.x, y: s.y, walk: clamp((s.v - 25) / 120), phase: PHASE[who][f] };
};

// ───────────────────────── gaze (who looks at whom) ─────────────────────────
export const partnerOf = (who: Who, t: number): Who | null => {
  if (t < 26.04) return who === "Y" ? "M" : who === "M" ? "Y" : null;
  if (t < 45.375) return who === "M" ? "W" : who === "W" ? "M" : null;
  if (who === "M") return "E";
  if (who === "E") return "M";
  if (who === "B") return "E";
  return null;
};

// ───────────────────────── shots & camera ─────────────────────────
// Framing is computed from where the actors REALLY stand every frame, so nobody is ever cut by the frame edge.
export type Cut = "full" | "knee" | "waist";
export interface Shot { t0: number; t1: number; scene: SceneId; cast: Who[]; frame: Who[]; cut: Cut; lead?: Who; tight?: number }
export const SHOTS: Shot[] = [
  { t0: 0, t1: 9.0, scene: "yard", cast: ["Y", "M"], frame: ["Y", "M"], cut: "full" },
  { t0: 9.0, t1: 10.375, scene: "yard", cast: ["Y", "M"], frame: ["Y", "M"], cut: "knee" },
  { t0: 10.375, t1: 26.04, scene: "yard", cast: ["Y", "M"], frame: ["Y", "M"], cut: "waist" },
  { t0: 26.04, t1: 34.71, scene: "wall", cast: ["W", "M"], frame: ["W", "M"], cut: "knee" },
  { t0: 34.71, t1: 35.95, scene: "wall", cast: ["W", "M"], frame: ["W", "M"], cut: "waist", lead: "W" },
  { t0: 35.95, t1: 45.375, scene: "wall", cast: ["W", "M"], frame: ["W", "M"], cut: "full" },
  { t0: 45.375, t1: 49.75, scene: "forest", cast: ["M", "E", "B"], frame: ["M", "E", "B"], cut: "full" },
  { t0: 49.75, t1: 51.375, scene: "forest", cast: ["M", "E", "B"], frame: ["M", "E", "B"], cut: "waist", lead: "M" },
  { t0: 51.375, t1: 54.54, scene: "forest", cast: ["M", "E", "B"], frame: ["M", "E", "B"], cut: "waist", lead: "E" },
  { t0: 54.54, t1: 55.625, scene: "forest", cast: ["M", "E", "B"], frame: ["M", "E", "B"], cut: "waist", lead: "M" },
  { t0: 55.625, t1: 56.5, scene: "forest", cast: ["M", "E", "B"], frame: ["M", "E", "B"], cut: "waist", lead: "E" },
  { t0: 56.5, t1: 59.4, scene: "forest", cast: ["M", "E", "B"], frame: ["M", "E", "B"], cut: "full" },
  { t0: 59.4, t1: 62.0, scene: "forest", cast: ["M", "E", "B"], frame: ["M", "E", "B"], cut: "knee", lead: "E" },
  { t0: 62.0, t1: 99, scene: "forest", cast: ["M", "E", "B"], frame: ["M", "E", "B"], cut: "full" },
];
export const shotAt = (t: number) => {
  let s = SHOTS[0];
  for (const sh of SHOTS) if (t >= sh.t0) s = sh;
  return s;
};

// emphasis kicks: sudden small push-ins on emotional beats (seconds)
const KICKS = [3.0, 7.0, 19.1, 23.8, 33.2, 38.3, 41.5, 46.8, 52.4, 59.5, 63.9];

const SAFE_BOTTOM = 1560; // captions live below this line

export const cameraAt = (t: number) => {
  const s = shotAt(t);
  const poseDrop = (w: Who) => poseAt(w, t).drop;
  let minX = 1e9, maxX = -1e9, top = 1e9, bot = -1e9, sx = 0, n = 0;
  for (const w of s.frame) {
    // average over a short window → smooth, never jumps while someone walks
    let x = 0, y = 0;
    const N = 5;
    for (let i = 0; i < N; i++) {
      const tt = clamp(t - 0.3 + (i / (N - 1)) * 0.6, s.t0 + 0.001, s.t1 - 0.001);
      const tr = trackAt(w, tt);
      x += tr.x / N;
      y += tr.y / N;
    }
    const d = poseDrop(w);
    const hw = w === "E" || w === "B" ? 205 : 195;
    minX = Math.min(minX, x - hw);
    maxX = Math.max(maxX, x + hw);
    top = Math.min(top, y - 560 + d * 170);
    const bottom = s.cut === "full" ? y + 60 : s.cut === "knee" ? y - 90 + d * 50 : y - 250 + d * 90;
    bot = Math.max(bot, bottom);
    if (w === s.lead || (!s.lead && w === speakerAt(t))) sx = x;
    n++;
  }
  const bw = maxX - minX;
  const bh = bot - top;
  let z = clamp(Math.min((1080 * 0.97) / bw, (SAFE_BOTTOM * 0.96) / bh), 0.82, s.cut === "full" ? 1.5 : s.cut === "knee" ? 1.85 : 2.1);
  const u = clamp((t - s.t0) / Math.max(0.5, Math.min(s.t1, s.t0 + 12) - s.t0));
  z *= 1 + 0.05 * u; // slow push-in
  const half = 540 / z;
  let cx = (minX + maxX) / 2;
  if (sx) {
    // lean towards whoever is talking, but keep everyone in frame
    const lo = maxX + 24 - half;
    const hi = minX - 24 + half;
    const want = cx + (sx - cx) * 0.3;
    cx = lo <= hi ? clamp(want, lo, hi) : cx;
  }
  const boxCy = (top + bot) / 2;
  let cy = boxCy + (960 - SAFE_BOTTOM / 2 - 10) / z;
  // punch-in on every cut
  const since = t - s.t0;
  z *= 1 + 0.04 * Math.exp(-since * 9);
  for (const kk of KICKS) {
    const d = t - kk;
    if (d >= 0 && d < 1.2) z *= 1 + 0.03 * Math.exp(-d * 3.2) * Math.min(1, d * 14);
  }
  // handheld
  cx += Math.sin(t * 1.7) * 3.5 + Math.sin(t * 4.1) * 1.4;
  cy += Math.sin(t * 1.3 + 1) * 3 + Math.sin(t * 3.7) * 1.2;
  return { cx, cy, z, scene: s.scene, cast: s.cast, since };
};
