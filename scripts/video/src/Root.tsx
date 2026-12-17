import React, { useEffect, useState } from "react";
import { Audio, Composition, continueRender, delayRender, Sequence, staticFile, Still } from "remotion";
import "@fontsource/source-serif-4/400.css";
import "@fontsource/source-serif-4/400-italic.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/600.css";
import { FPS, LANDSCAPE, VERTICAL, Scene } from "./lib/timeline";
import { Captions, Paper, Warp } from "./lib/ui";
import { GraphScene } from "./scenes/Graph";
import { CertificateScene } from "./scenes/Certificate";
import { DemoScene, LabScene } from "./scenes/Product";
import { OnChainScene } from "./scenes/OnChain";
import { RecoveryScene } from "./scenes/Recovery";
import { ResultScene } from "./scenes/Result";
import { EndScene } from "./scenes/End";
import { Thumbnail } from "./scenes/Thumbnail";

const FontGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    const faces = ['400 40px "Source Serif 4"', 'italic 400 40px "Source Serif 4"', '400 40px "Inter"', '600 40px "Inter"', '700 40px "Inter"', '400 40px "JetBrains Mono"', '600 40px "JetBrains Mono"'];
    Promise.all(faces.map((x) => document.fonts.load(x))).then(() => continueRender(h));
  }, [h]);
  return <>{children}</>;
};

// Every scene starts at its first sentence and ends at the next scene's first sentence (see audio/build-cuts.py).
const sceneFor = (s: Scene, vertical: boolean) => {
  const dur = s.end - s.start;
  switch (s.id) {
    case "cold-open": return <Warp design={12} dur={dur}><GraphScene mode="cold" vertical={vertical} offset={0} /></Warp>;
    case "constraints": return <Warp design={23} dur={dur}><GraphScene mode="constraints" vertical={vertical} offset={4} /></Warp>;
    case "certificate": return <Warp design={8} dur={dur}><CertificateScene /></Warp>;
    case "demo": return <DemoScene dur={dur} />;
    case "lab": return <LabScene dur={dur} />;
    case "onchain": return <OnChainScene dur={dur} vertical={vertical} />;
    case "recovery": return <Warp design={7.5} dur={dur}><RecoveryScene /></Warp>;
    case "result": return <Warp design={7.5} dur={dur}><ResultScene vertical={vertical} /></Warp>;
    default: return <EndScene vertical={vertical} />;
  }
};

const Film: React.FC<{ vertical: boolean }> = ({ vertical }) => {
  const cut = vertical ? VERTICAL : LANDSCAPE;
  return (
    <FontGate>
      <Paper>
        {cut.scenes.map((s) => (<Sequence key={s.id} from={Math.round(s.start * FPS)} durationInFrames={Math.round((s.end - s.start) * FPS)} name={s.id}>{sceneFor(s, vertical)}</Sequence>))}
        <Captions cues={cut.cues} vertical={vertical} />
        <Audio src={staticFile(vertical ? "audio/vo-vertical.mp3" : "audio/vo-main.mp3")} />
        <Audio src={staticFile(vertical ? "audio/sound-vertical.wav" : "audio/sound-landscape.wav")} volume={0.35} />
      </Paper>
    </FontGate>
  );
};

export const Root: React.FC = () => (<>
  <Composition id="Main" component={Film} defaultProps={{ vertical: false }} durationInFrames={Math.round(LANDSCAPE.duration * FPS)} fps={FPS} width={1920} height={1080} />
  <Composition id="Vertical" component={Film} defaultProps={{ vertical: true }} durationInFrames={Math.round(VERTICAL.duration * FPS)} fps={FPS} width={1080} height={1920} />
  <Still id="Thumbnail" component={() => <FontGate><Thumbnail /></FontGate>} width={1920} height={1080} />
</>);
