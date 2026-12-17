// Scene timing and captions come from audio/build-cuts.py, which derives them from the single narration take
// (src/lib/vo-timing.json). Nothing here is timed by hand.
import cuts from "./cuts.json";
export const FPS = 30;
export type Cue = { start: number; end: number; text: string };
export type Scene = { id: string; start: number; end: number };
export const LANDSCAPE: { duration: number; scenes: Scene[]; cues: Cue[] } = cuts.landscape;
export const VERTICAL: { duration: number; scenes: Scene[]; cues: Cue[] } = cuts.vertical;
