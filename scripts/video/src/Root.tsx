import React, { useEffect, useState } from "react";
import { Audio, Composition, continueRender, delayRender, Sequence, staticFile, Still } from "remotion";
import "@fontsource/source-serif-4/400.css";
import "@fontsource/source-serif-4/400-italic.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/600.css";
import { FPS, LANDSCAPE_CUES, LANDSCAPE_SCENES, VERTICAL_CUES, VERTICAL_SCENES, Scene } from "./lib/timeline";
import { Captions, Paper } from "./lib/ui";
import { GraphScene } from "./scenes/Graph";
import { CertificateScene } from "./scenes/Certificate";
import { ProductScene } from "./scenes/Product";
import { OnChainScene } from "./scenes/OnChain";
import { RecoveryScene } from "./scenes/Recovery";
import { ResultScene } from "./scenes/Result";
import { EndScene } from "./scenes/End";
import { Thumbnail } from "./scenes/Thumbnail";
import vo from "../public/audio/vo/vo.json";

type Clip = { file: string; start: number; duration: number; tempo?: number };

const FontGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    const faces = ['400 40px "Source Serif 4"', 'italic 400 40px "Source Serif 4"', '400 40px "Inter"', '600 40px "Inter"', '700 40px "Inter"', '400 40px "JetBrains Mono"', '600 40px "JetBrains Mono"'];
    Promise.all(faces.map((x) => document.fonts.load(x))).then(() => continueRender(h));
  }, [h]);
  return <>{children}</>;
};

const sceneFor = (s: Scene, vertical: boolean, prev: number) => {
  switch (s.id) {
    case "cold-open": return <GraphScene mode="cold" vertical={vertical} offset={0} />;
    case "constraints": return <GraphScene mode="constraints" vertical={vertical} offset={prev * FPS} />;
    case "certificate": return <CertificateScene />;
    case "product": return <ProductScene vertical={vertical} />;
    case "onchain": return <OnChainScene vertical={vertical} />;
    case "recovery": return <RecoveryScene />;
    case "result": return <ResultScene vertical={vertical} />;
    default: return <EndScene vertical={vertical} />;
  }
};

const Film: React.FC<{ vertical: boolean }> = ({ vertical }) => {
  const scenes = vertical ? VERTICAL_SCENES : LANDSCAPE_SCENES;
  return (
    <FontGate>
      <Paper>
        {scenes.map((s) => (<Sequence key={s.id} from={Math.round(s.start * FPS)} durationInFrames={Math.round((s.end - s.start) * FPS)} name={s.id}>{sceneFor(s, vertical, s.start)}</Sequence>))}
        <Captions cues={vertical ? VERTICAL_CUES : LANDSCAPE_CUES} vertical={vertical} />
        <Audio src={staticFile(vertical ? "audio/sound-vertical.wav" : "audio/sound-landscape.wav")} volume={((vertical ? vo.vertical : vo.landscape) as Clip[]).length ? 0.45 : 1} />
        {((vertical ? vo.vertical : vo.landscape) as Clip[]).map((c) => (
          <Sequence key={c.file} from={Math.round(c.start * FPS)} durationInFrames={Math.ceil((c.duration / (c.tempo ?? 1) + 0.2) * FPS)} name={c.file}><Audio src={staticFile(`audio/vo/${c.file}`)} playbackRate={c.tempo ?? 1} /></Sequence>
        ))}
      </Paper>
    </FontGate>
  );
};

export const Root: React.FC = () => (<>
  <Composition id="Main" component={Film} defaultProps={{ vertical: false }} durationInFrames={160 * FPS} fps={FPS} width={1920} height={1080} />
  <Composition id="Vertical" component={Film} defaultProps={{ vertical: true }} durationInFrames={60 * FPS} fps={FPS} width={1080} height={1920} />
  <Still id="Thumbnail" component={() => <FontGate><Thumbnail /></FontGate>} width={1920} height={1080} />
</>);
