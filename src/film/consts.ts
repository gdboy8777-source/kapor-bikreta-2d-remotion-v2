export const W = 1080;
export const H = 1920;
export const FPS = 30;
/** original audio length 65.29 s */
export const AUDIO_FRAMES = 1960;
export const TAIL = 14;
export const TOTAL = AUDIO_FRAMES + TAIL;

export const INK = "#2b1d33";
export const SW = 5;

export type Who = "Y" | "M" | "W" | "E" | "B";

/**
 * WHO SPEAKS WHEN  (seconds on the audio clock).
 * Verified frame-by-frame against the reference clip (mouth crops at 2–4 frames/s in every dialogue shot),
 * plus pitch (M is the low voice, E / W higher) and mouth-region motion energy:
 *  - 13.4–26 s  : close-up duologue – Y's mouth stays shut the whole time, M talks (mouth open in every crop)
 *  - 26.8–34 s  : W keeps her head down (mouth shut), M talks to her
 *  - 35.1–35.9 s: W turns to camera (the only W line)
 *  - 36–44.5 s  : M talks / laughs, W silent
 *  - forest     : E ↔ M alternate; shot-by-shot (E close-up = E, M close-up = M)
 */
export const SPEECH: { t0: number; t1: number; who: Who }[] = [
  { t0: 0.42, t1: 2.22, who: "M" },
  { t0: 2.92, t1: 9.28, who: "M" },
  { t0: 10.12, t1: 11.2, who: "M" },
  { t0: 11.64, t1: 12.78, who: "M" },
  { t0: 13.2, t1: 13.88, who: "M" },
  { t0: 14.56, t1: 15.98, who: "M" },
  { t0: 16.68, t1: 20.3, who: "M" },
  { t0: 20.98, t1: 23.76, who: "M" },
  { t0: 24.3, t1: 25.64, who: "M" },
  { t0: 26.4, t1: 27.62, who: "M" },
  { t0: 28.02, t1: 28.64, who: "M" },
  { t0: 29.2, t1: 30.32, who: "M" },
  { t0: 30.84, t1: 33.32, who: "M" },
  { t0: 33.66, t1: 34.52, who: "M" },
  { t0: 35.1, t1: 35.9, who: "W" },
  { t0: 35.9, t1: 37.92, who: "M" },
  { t0: 38.28, t1: 43.04, who: "M" },
  { t0: 43.36, t1: 44.56, who: "M" },
  { t0: 45.14, t1: 45.96, who: "E" },
  { t0: 46.78, t1: 47.98, who: "E" },
  { t0: 48.3, t1: 48.58, who: "E" },
  { t0: 49.0, t1: 49.78, who: "E" },
  { t0: 50.34, t1: 51.37, who: "M" },
  { t0: 51.4, t1: 54.32, who: "E" },
  { t0: 54.66, t1: 55.4, who: "M" },
  { t0: 55.74, t1: 56.4, who: "E" },
  { t0: 56.82, t1: 59.0, who: "M" },
  { t0: 59.96, t1: 60.36, who: "E" },
  { t0: 60.4, t1: 61.66, who: "M" },
  { t0: 62.2, t1: 63.56, who: "M" },
  { t0: 64.02, t1: 65.24, who: "E" },
];
