import React from "react";
import { Composition, staticFile } from "remotion";
import { Film } from "../film/Film";
import { FPS, H, TOTAL, W } from "../film/consts";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Film"
    component={Film}
    durationInFrames={TOTAL}
    fps={FPS}
    width={W}
    height={H}
    defaultProps={{ voice: staticFile("voice.mp3"), sfx: staticFile("sfx.mp3") }}
  />
);
