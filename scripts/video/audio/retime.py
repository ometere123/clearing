# Re-times scenes and captions to the generated voice-over (public/audio/vo/vo.json), keeping each line's
# original moment inside its scene where possible, and writes timeline.ts, sound.json and vo.json back.
import json, re, pathlib
here = pathlib.Path(__file__).resolve().parent.parent
tlp = here / "src/lib/timeline.ts"; tl = tlp.read_text()
vo = json.loads((here / "public/audio/vo/vo.json").read_text())
snd = json.loads((here / "src/lib/sound.json").read_text())
NEW = {  # new scene lengths in seconds (same totals: 160 and 60)
  "landscape": {"cold-open": 13.5, "constraints": 26.5, "certificate": 19, "product": 35, "onchain": 23, "recovery": 16, "result": 17, "end": 10},
  "vertical": {"cold-open": 8, "constraints": 15, "product": 11, "onchain": 10, "result": 9, "end": 7},
}
GAP = 0.3
for comp, sname, cname in (("landscape", "LANDSCAPE_SCENES", "LANDSCAPE_CUES"), ("vertical", "VERTICAL_SCENES", "VERTICAL_CUES")):
    blk = tl[tl.index(f"export const {sname}"):].split("];")[0]
    scenes = re.findall(r'\{ id: "([^"]+)",(?: fig: "[^"]+",)? title: "[^"]+", start: (\d+(?:\.\d+)?), end: (\d+(?:\.\d+)?) \}', blk)
    old = [(i, float(a), float(b)) for i, a, b in scenes]
    t = 0.0; new = {}
    for i, a, b in old: new[i] = (t, t + NEW[comp][i]); t += NEW[comp][i]
    assert abs(t - old[-1][2]) < 1e-6, (comp, t)
    newblk = blk
    for i, a, b in old:
        newblk = re.sub(rf'(\{{ id: "{i}",(?: fig: "[^"]+",)? title: "[^"]+", start: )[\d.]+(, end: )[\d.]+', lambda m: f"{m.group(1)}{new[i][0]:g}{m.group(2)}{new[i][1]:g}", newblk)
    tl = tl.replace(blk, newblk)
    def remap(x):  # map an old absolute time to the new timeline (same offset inside its scene, clamped)
        for i, a, b in old:
            if a <= x < b: s, e = new[i]; return min(s + (x - a), e - 0.2)
        return x
    clips = vo[comp]; prev_end = 0.0
    for idx, c in enumerate(clips):
        sc = next(i for i, a, b in old if a <= c["start"] < b); s, e = new[sc]
        nxt = clips[idx + 1] if idx + 1 < len(clips) else None
        same_next = nxt is not None and next(i for i, a, b in old if a <= nxt["start"] < b) == sc
        st = max(remap(c["start"]), prev_end + GAP, s + 0.3)
        rest = [x for x in clips[idx:] if next(i for i, a, b in old if a <= x["start"] < b) == sc]
        need = sum(x["duration"] for x in rest) + GAP * (len(rest) - 1)
        tempo = max(1.0, need / max(0.1, (e - 0.25) - st))
        if tempo > 1.0: st = max(prev_end + GAP, s + 0.3) if idx and prev_end > s else s + 0.3; tempo = max(1.0, need / ((e - 0.25) - st))
        c["tempo"] = round(min(tempo, 1.25), 3); c["start"] = round(st, 2)
        c["end"] = round(st + c["duration"] / c["tempo"] + 0.15, 2); prev_end = c["end"] - 0.15
    # captions follow the voice
    cblk = tl[tl.index(f"export const {cname}"):].split("];")[0]; texts = re.findall(r'text: "((?:[^"\\]|\\.)*)"', cblk)
    lines = [f'  {{ start: {c["start"]:g}, end: {c["end"]:g}, text: "{tx}" }},' for c, tx in zip(clips, texts)]
    tl = tl.replace(cblk, cblk[:cblk.index("= [") + 3] + "\n" + "\n".join(lines) + "\n")
    for k in ("ticks", "swells", "chimes"): snd[comp][k] = [round(remap(x), 2) for x in snd[comp][k]]
    for c in clips: print(comp, c["file"], c["start"], c["end"], "tempo", c["tempo"])
tlp.write_text(tl); (here / "src/lib/sound.json").write_text(json.dumps(snd, indent=1))
(here / "public/audio/vo/vo.json").write_text(json.dumps(vo, indent=1) + "\n")
