import { Player } from "@remotion/player";
import { Film } from "./film/Film";
import { FPS, H, TOTAL, W } from "./film/consts";
import voice from "../public/voice.mp3";
import sfx from "../public/sfx.mp3";

export default function App() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center gap-4 bg-[#140b07] text-amber-50 p-4">
      <div className="text-center">
        <h1 className="text-xl font-semibold tracking-wide">Kapor-er Hisab · 2D shadow-cut animation</h1>
        <p className="text-sm text-amber-200/70">Remotion · 1080×1920 · 30fps · lipsync driven by the original audio (speaker-verified)</p>
      </div>
      <div className="rounded-xl overflow-hidden shadow-2xl ring-1 ring-amber-900/60" style={{ height: "min(82vh, 960px)", aspectRatio: `${W} / ${H}` }}>
        <Player
          component={Film}
          inputProps={{ voice, sfx }}
          durationInFrames={TOTAL}
          fps={FPS}
          compositionWidth={W}
          compositionHeight={H}
          controls
          loop
          clickToPlay
          acknowledgeRemotionLicense
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </div>
  );
}
