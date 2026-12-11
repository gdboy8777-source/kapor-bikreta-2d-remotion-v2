# Kapor-er Hisab v2 — 2D code-based animation (Remotion, 1080×1920, 30 fps)

Second pass of the vector re-staging of the Bangladeshi comedy clip, in the flat thick-outline style of
[ghor-er-khabar-2d-remotion](https://github.com/gdboy8777-source/ghor-er-khabar-2d-remotion).
Every character is a code-driven SVG rig (IK arms, walk cycle, sit/crouch, blink, brows, gaze, props).

## What was re-checked against the original footage (frame-by-frame)
Method: contact sheets of mouth crops at 2–4 fps in every shot, per-shot *audio-envelope ↔ mouth-motion* correlation heat-maps
(`analysis/tools/mouth_audio_heatmap.py`) and a pitch timeline (`analysis/tools/pitch_timeline.py`).

| time (s) | who speaks (mouth actually moving) | evidence |
|---|---|---|
| 0.4–12.8 | **M** (moustache, striped kurta) | wide yard shot: M's mouth open on 1.6 / 3.2 / 3.9 s, Y busy with the cloth; Y silent |
| 12.8–25.6 | **M** | duologue crops 14.8–23.4 s: M mouth open in every crop, Y's closed; heat-map hot-spot on M's face |
| 26–34.5 | **M** (W head bowed, mouth hidden) | M's mouth wide open 28.2–33.3 s, W looks at the pots |
| 34.7–35.9 | **W** (turns to camera) | heat-map hot-spot exactly on her mouth |
| 35.9–44.5 | **M** (laughing, then stands up and walks to the door) | mouth open 41.5–43.5 s; he exits through the door at 44.2 s |
| 45–50 | **E** (elder) asks M | |
| 50.3–51.4, 54.7–55.4 | **M** (gourd close-up) | heat-map hot-spot on the moustache/mouth |
| 51.4–54.3, 55.7–56.4 | **E** (close-up, finger raised) | |
| 56.8–59, 60.4–63.6 | **M**, 59.96–60.4 and 64–65.2 **E** | low voice (~125 Hz) = M, higher/louder = E |

Only the *current speaker's* mouth is driven (`SPEECH` in `src/film/consts.ts`) – nobody lip-syncs someone else's line.

## Visual fixes in v2
* yard wide shot: camera auto-frames both men (Y was cut by the frame edge); table/pile layering fixed
* 9.0–10.4 s is a **pile-of-cloth cut-away** in the original (nobody on screen) – now reproduced, with the lungi walking out of shot
* wall scene: W is bowed over the pots (head pitch/drop strengthened) exactly like the actress; wide shot pulled out to match the original
* skin tones matched to the actors (Y lighter, M mid-brown instead of near-black)

## Audio
`public/voice.mp3` = untouched original dialogue. `public/sfx.mp3` (scripts/sfx.py) is ≈10× (−20 dB) quieter ambience + foley.

```bash
npm i
npx remotion studio src/remotion/index.ts
npx remotion render src/remotion/index.ts Film out/video.mp4 --codec=h264 --crf=16
python3 scripts/lipgen.py analysis/audio16k.wav   # regenerate lip track
```
The GitHub Action `render.yml` renders the 1080×1920 video on every push and publishes it as an artifact + Release.
