// Voice-over with ElevenLabs. Reads every caption line from src/lib/timeline.ts (the same lines that are burned in),
// turns them into spoken form, and writes one MP3 per line to public/audio/vo/ plus vo.json with each clip's duration.
// The API key is read from ELEVENLABS_API_KEY and never written anywhere. The generated MP3s are committed, so the
// video re-renders without a key.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const VOICE = process.env.VOICE_ID ?? "onwK4e9ZLuTAKqWW03F9"; // "Daniel – Steady Broadcaster", an ElevenLabs default voice (available on every plan)
const MODEL = process.env.VOICE_MODEL ?? "eleven_multilingual_v2";
const key = process.env.ELEVENLABS_API_KEY;
const tl = readFileSync(join(here, "..", "src", "lib", "timeline.ts"), "utf8");
const cues = (name) => [...tl.slice(tl.indexOf(`export const ${name}`)).split("];")[0].matchAll(/\{ start: ([\d.]+), end: ([\d.]+), text: "((?:[^"\\]|\\.)*)" \}/g)].map((m) => ({ start: +m[1], end: +m[2], text: m[3] }));
const spoken = (t) => t
  .replace(/clearing-web\.vercel\.app/g, "clearing dash web dot vercel dot app")
  .replace(/PLAN_EXPIRED/g, "plan expired")
  .replace(/\bUSDC\b/g, "U S D C")
  .replace(/\bAPI\b/g, "A P I")
  .replace(/·/g, ",");
const out = join(here, "..", "public", "audio", "vo"); mkdirSync(out, { recursive: true });
const manifest = {};
for (const [comp, name] of [["landscape", "LANDSCAPE_CUES"], ["vertical", "VERTICAL_CUES"]]) {
  manifest[comp] = [];
  for (const [i, c] of cues(name).entries()) {
    const file = `${comp}-${String(i + 1).padStart(2, "0")}.mp3`; const path = join(out, file);
    const text = spoken(c.text);
    const prev = existsSync(join(out, "vo.json")) ? JSON.parse(readFileSync(join(out, "vo.json"), "utf8"))[comp]?.find((x) => x.file === file) : null;
    if (!(prev && prev.text === text && prev.voice === VOICE && existsSync(path))) {
      if (!key) throw new Error("ELEVENLABS_API_KEY is not set and " + file + " needs (re)generating");
      const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}?output_format=mp3_44100_128`, { method: "POST", headers: { "xi-api-key": key, "content-type": "application/json" }, body: JSON.stringify({ text, model_id: MODEL, voice_settings: { stability: 0.55, similarity_boost: 0.75, style: 0.1, use_speaker_boost: true, speed: 1.0 } }) });
      if (!r.ok) throw new Error(`${file}: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
      writeFileSync(path, Buffer.from(await r.arrayBuffer()));
    }
    const dur = +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]).toString().trim();
    manifest[comp].push({ file, start: c.start, end: c.end, text, voice: VOICE, duration: Math.round(dur * 1000) / 1000 });
    console.log(comp, file, dur.toFixed(2), "s, window", (c.end - c.start).toFixed(1), "s");
  }
}
writeFileSync(join(out, "vo.json"), JSON.stringify(manifest, null, 1) + "\n");
