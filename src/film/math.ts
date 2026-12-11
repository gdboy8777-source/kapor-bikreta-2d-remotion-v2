export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  t = clamp(t);
  return t * t * (3 - 2 * t);
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOut = (t: number) => {
  t = clamp(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** smooth pseudo-random drift in [-1,1] */
export const drift = (t: number, seed: number) => {
  const i = Math.floor(t);
  const f = smooth(t - i);
  return lerp(hash(i + seed * 17) * 2 - 1, hash(i + 1 + seed * 17) * 2 - 1, f);
};

/** blink amount 0..1 at time t (seconds) */
export const blinkAt = (t: number, seed: number) => {
  const period = 3.3;
  const i = Math.floor(t / period);
  const start = i * period + 0.4 + hash(i + seed * 9) * 2.3;
  const dur = 0.17;
  const d = t - start;
  if (d >= 0 && d <= dur) return 1 - Math.abs((d / dur) * 2 - 1);
  if (hash(i + seed * 5) > 0.7) {
    const d2 = t - (start + 0.34);
    if (d2 >= 0 && d2 <= dur) return 1 - Math.abs((d2 / dur) * 2 - 1);
  }
  return 0;
};

export type V2 = [number, number];

/** 2-bone IK. returns elbow + (clamped) hand */
export function solveArm(s: V2, target: V2, l1: number, l2: number, side: -1 | 1) {
  let dx = target[0] - s[0];
  let dy = target[1] - s[1];
  const d = Math.hypot(dx, dy) || 0.0001;
  const maxD = l1 + l2 - 0.5;
  const minD = Math.abs(l1 - l2) + 8;
  const dc = clamp(d, minD, maxD);
  dx /= d;
  dy /= d;
  const hand: V2 = [s[0] + dx * dc, s[1] + dy * dc];
  const a = (l1 * l1 - l2 * l2 + dc * dc) / (2 * dc);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const bx = s[0] + dx * a;
  const by = s[1] + dy * a;
  const e1: V2 = [bx - dy * h, by + dx * h];
  const e2: V2 = [bx + dy * h, by - dx * h];
  const score = (e: V2) => e[1] + 0.3 * side * (e[0] - s[0]);
  const elbow = score(e1) > score(e2) ? e1 : e2;
  return { elbow, hand };
}

export const rot = (p: V2, deg: number, c: V2): V2 => {
  const r = (deg * Math.PI) / 180;
  const x = p[0] - c[0];
  const y = p[1] - c[1];
  return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)];
};
