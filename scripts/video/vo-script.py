# Writes docs/submission/media/VO_SCRIPT.md from src/lib/timeline.ts (the same cues that are burned in and exported as .srt).
import re, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
tl = (root / "scripts/video/src/lib/timeline.ts").read_text()
def block(name): return tl[tl.index(f"export const {name}"):].split("];")[0]
def cues(name): return [(float(a), float(b), t) for a, b, t in re.findall(r'\{ start: ([\d.]+), end: ([\d.]+), text: "((?:[^"\\]|\\.)*)" \}', block(name))]
def scenes(name): return re.findall(r'\{ id: "([^"]+)",(?: fig: "([^"]+)",)? title: "([^"]+)", start: (\d+), end: (\d+) \}', block(name))
mm = lambda s: f"{int(s//60)}:{s%60:04.1f}"
out = ["# Voice-over script", "", "Timed to the edit of `clearing-demo.mp4` (1920×1080, 2:40) and `clearing-demo-vertical.mp4` (1080×1920, 1:00). The same lines are burned in as captions and exported as `.srt`, so the video also works muted. Generated from `scripts/video/src/lib/timeline.ts` by `scripts/video/vo-script.py`.", "", "Stellar Testnet only · not audited · no real funds.", "", "Every number spoken here traces to a file or a Testnet transaction: see the comments in `scripts/video/src/lib/data.ts`.", ""]
for title, sc, cu in (("Main cut (2:40)", "LANDSCAPE_SCENES", "LANDSCAPE_CUES"), ("Vertical cut (1:00)", "VERTICAL_SCENES", "VERTICAL_CUES")):
    out.append(f"## {title}\n"); cs = cues(cu)
    for _, fig, ttl, a, b in scenes(sc):
        a, b = int(a), int(b)
        out += [f"### {mm(a)}–{mm(b)} · {(fig + '. ') if fig else ''}{ttl}\n", "| In | Out | Line |", "|---|---|---|"]
        out += [f"| {mm(s)} | {mm(e)} | {t} |" for s, e, t in cs if a <= s < b]; out.append("")
(root / "docs/submission/media/VO_SCRIPT.md").write_text("\n".join(out))
