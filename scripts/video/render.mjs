// One command: `pnpm render` (from scripts/video). Synthesizes the sound, bundles the Remotion project, renders the
// 1920×1080 main cut, the 1080×1920 vertical cut and the thumbnail, writes .srt captions from the same cue list that
// is burned in, and copies everything to docs/submission/media/. `node render.mjs stills` renders QA stills only.
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, "out"); const MEDIA = join(here, "..", "..", "docs", "submission", "media");
mkdirSync(OUT, { recursive: true });
const browserExecutable = process.env.REMOTION_BROWSER ?? "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: "swangle" };
const mode = process.argv[2] ?? "all";

execFileSync("node", [join(here, "audio", "make-sound.mjs")], { stdio: "inherit" });
const serveUrl = await bundle({ entryPoint: join(here, "src", "index.ts"), publicDir: join(here, "public") });
const comp = (id) => selectComposition({ serveUrl, id, browserExecutable, chromiumOptions });

// Captions: parse the cue arrays out of timeline.ts (the same source the video burns in).
const tl = readFileSync(join(here, "src", "lib", "timeline.ts"), "utf8");
const cues = (name) => [...tl.slice(tl.indexOf(`export const ${name}`)).split("];")[0].matchAll(/\{ start: ([\d.]+), end: ([\d.]+), text: "((?:[^"\\]|\\.)*)" \}/g)].map((m) => ({ start: +m[1], end: +m[2], text: m[3].replace(/\\"/g, '"') }));
const ts = (s) => { const ms = Math.round(s * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`; };
const srt = (list) => list.map((c, i) => `${i + 1}\n${ts(c.start)} --> ${ts(c.end)}\n${c.text}\n`).join("\n");

if (mode === "encode") { /* re-run only the final encode and copy below */ }
else if (mode === "stills") {
  const frames = (process.env.FRAMES ?? "").split(",").filter(Boolean);
  const id = process.env.COMP ?? "Main"; const c = await comp(id);
  for (const fr of frames) { await renderStill({ composition: c, serveUrl, frame: +fr, output: join(OUT, `still-${id}-${fr}.png`), browserExecutable, chromiumOptions }); console.log("still", id, fr); }
  process.exit(0);
}
const opts = { serveUrl, codec: "h264", crf: 18, pixelFormat: "yuv420p", audioCodec: "aac", audioBitrate: "192k", browserExecutable, chromiumOptions, concurrency: Number(process.env.CONCURRENCY ?? 3), onProgress: ({ progress }) => { if (Math.round(progress * 100) % 5 === 0) process.stdout.write(`\r${Math.round(progress * 100)}%`); } };
if (mode === "all" || mode === "main") { await renderMedia({ ...opts, composition: await comp("Main"), outputLocation: join(OUT, "clearing-demo.mp4") }); console.log("\nmain done"); }
if (mode === "all" || mode === "vertical") { await renderMedia({ ...opts, composition: await comp("Vertical"), outputLocation: join(OUT, "clearing-demo-vertical.mp4") }); console.log("\nvertical done"); }
await renderStill({ composition: await comp("Thumbnail"), serveUrl, output: join(OUT, "thumbnail.png"), browserExecutable, chromiumOptions });
writeFileSync(join(OUT, "clearing-demo.srt"), srt(cues("LANDSCAPE_CUES")));
writeFileSync(join(OUT, "clearing-demo-vertical.srt"), srt(cues("VERTICAL_CUES")));
// Final encode with ffmpeg: H.264 High, CRF 22, 30 fps, AAC copied, faststart for web playback.
mkdirSync(MEDIA, { recursive: true });
for (const f of ["clearing-demo.mp4", "clearing-demo-vertical.mp4"]) {
  if (!existsSync(join(OUT, f))) continue;
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", join(OUT, f), "-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", "22", "-r", "30", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", join(MEDIA, f)]);
}
for (const f of ["thumbnail.png", "clearing-demo.srt", "clearing-demo-vertical.srt"]) copyFileSync(join(OUT, f), join(MEDIA, f));
console.log("copied to docs/submission/media/");
