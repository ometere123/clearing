# Builds the two audio cuts and all timings from the single ElevenLabs take (public/audio/vo-take.mp3, src/lib/vo-timing.json).
# 1. Silences of 0.30 s or more (-40 dB) are shortened to 0.20 s (the first and last 0.10 s of each pause are kept, so breaths stay natural).
# 2. Main cut: 0.5 s lead, the tightened take, 1.4 s tail.  Vertical cut: five sentence groups joined with 100 ms crossfades.
# Output: src/lib/cuts.json (scenes, caption cues, sound-design events, durations), public/audio/vo-main.mp3, vo-vertical.mp3, src/lib/sound.json.
import json, re, subprocess, pathlib, wave, numpy as np
here = pathlib.Path(__file__).resolve().parent.parent
SR = 44100; KEEP = 0.10; GAP_MIN = 0.30; XF = 0.10
tmp = pathlib.Path("/tmp/claude-0/s/925556134148/scratchpad"); wav = tmp / "take.wav"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(here / "public/audio/vo-take.mp3"), "-ac", "1", "-ar", str(SR), str(wav)], check=True)
with wave.open(str(wav)) as w: x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
out = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(wav), "-af", f"silencedetect=n=-40dB:d={GAP_MIN}", "-f", "null", "-"], capture_output=True, text=True).stderr
st = [float(v) for v in re.findall(r"silence_start: ([\d.]+)", out)]; du = [float(v) for v in re.findall(r"silence_duration: ([\d.]+)", out)]
sil = [(a, a + d) for a, d in zip(st, du) if d >= GAP_MIN]
# piecewise map old time -> new time, and the tightened signal
segs = []; pos = 0.0; new_t = 0.0; knots = [(0.0, 0.0)]
for a, b in sil:
    segs.append(x[int(pos * SR):int((a + KEEP) * SR)]); new_t += (a + KEEP) - pos; knots.append((a + KEEP, new_t))
    knots.append((b - KEEP, new_t + 0.0)); pos = b - KEEP  # the pause's middle is dropped; (a+KEEP) and (b-KEEP) land on the same new time
segs.append(x[int(pos * SR):]); new_t += len(x) / SR - pos; knots.append((len(x) / SR, new_t))
tight = np.concatenate(segs)
def mp(t):
    for (o0, n0), (o1, n1) in zip(knots, knots[1:]):
        if o0 <= t <= o1: return n0 + (n1 - n0) * ((t - o0) / (o1 - o0) if o1 > o0 else 0)
    return knots[-1][1]
timing = json.loads((here / "src/lib/vo-timing.json").read_text()); S = timing["sentences"]
for s in S: s["t0"] = mp(s["start"]); s["t1"] = mp(s["end"])
def enc(sig, path):
    p = tmp / "x.wav"
    with wave.open(str(p), "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(sig, -1, 1) * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(p), "-c:a", "libmp3lame", "-b:a", "192k", str(path)], check=True)
def chunks(sent, maxc):  # split a sentence into clauses (", " / ": ") when it is longer than maxc characters; timing proportional to characters
    txt = sent["text"]
    if len(txt) <= maxc: return [(txt, sent["t0"], sent["t1"])]
    parts = re.split(r"(?<=[,:]) ", txt); res = []; cur = ""
    for p in parts:
        if cur and len(cur) + len(p) + 1 > maxc: res.append(cur); cur = p
        else: cur = (cur + " " + p).strip()
    res.append(cur); n = sum(len(r) for r in res); t = sent["t0"]; outl = []
    for r in res:
        d = (sent["t1"] - sent["t0"]) * len(r) / n; outl.append((r, t, t + d)); t += d
    return outl
cuts = {}
# ---- main cut
LEAD, TAIL = 0.45, 0.95
audio = np.concatenate([np.zeros(int(LEAD * SR), np.float32), tight, np.zeros(int(TAIL * SR), np.float32)]); dur = len(audio) / SR
enc(audio, here / "public/audio/vo-main.mp3")
first = {"cold-open": 0, "constraints": 3, "certificate": 8, "demo": 9, "lab": 12, "onchain": 15, "recovery": 17, "result": 19, "end": 20}
ids = list(first); starts = [0.0 if i == "cold-open" else LEAD + S[first[i]]["t0"] for i in ids]
scenes = [{"id": i, "start": round(a, 3), "end": round((starts[n + 1] if n + 1 < len(ids) else dur), 3)} for n, (i, a) in enumerate(zip(ids, starts))]
cues = [{"start": round(LEAD + a, 3), "end": round(LEAD + b + 0.05, 3), "text": t} for s in S for t, a, b in chunks(s, 100)]
sc = {s["id"]: s for s in scenes}
sound = {"ticks": [round(sc["constraints"]["start"] + (sc["constraints"]["end"] - sc["constraints"]["start"]) * (0.62 + 0.035 * i), 2) for i in range(6)], "swells": [round(sc["onchain"]["start"], 2)], "chimes": [round(sc["certificate"]["start"] + 0.6 * (sc["certificate"]["end"] - sc["certificate"]["start"]), 2), round(sc["lab"]["start"] + 0.45 * (sc["lab"]["end"] - sc["lab"]["start"]), 2), round(sc["result"]["start"] + 1.0, 2)], "duration": round(dur, 2)}
cuts["landscape"] = {"duration": round(dur, 3), "scenes": scenes, "cues": cues, "sound": sound}
# ---- vertical cut: sentence groups, cut in the middle of the pauses between sentences, 100 ms crossfades
groups = [(0, 0, "cold-open"), (3, 7, "constraints"), (15, 16, "onchain"), (19, 19, "result"), (20, 21, "end")]
pieces = []; vt = 0.0; vscenes = []; vcues = []
for gi, (a, b, sid) in enumerate(groups):
    prev_end = S[a - 1]["t1"] if a > 0 else None; next_start = S[b + 1]["t0"] if b + 1 < len(S) else None
    c0 = 0.0 if prev_end is None else (prev_end + S[a]["t0"]) / 2; c1 = len(tight) / SR if next_start is None else (S[b]["t1"] + next_start) / 2
    c0 = max(c0, S[a]["t0"] - 0.12); c1 = min(c1, S[b]["t1"] + 0.12)  # at most 120 ms of pause around the words
    seg = tight[int(c0 * SR):int(c1 * SR)].copy(); pieces.append((seg, c0, sid, a, b))
LEADV, TAILV = 0.4, 0.9
cur = LEADV; xf = int(XF * SR); parts = []; pos = []
for i, (seg, c0, sid, a, b) in enumerate(pieces):
    start = cur if i == 0 else cur - XF
    pos.append(start); parts.append(seg); cur = start + len(seg) / SR
total = cur + TAILV; buf = np.zeros(int(total * SR) + SR, np.float32)
for i, (seg, c0, sid, a, b) in enumerate(pieces):
    s = seg.copy(); n = len(s)
    if i > 0: s[:xf] *= np.linspace(0, 1, xf)
    if i < len(pieces) - 1: s[-xf:] *= np.linspace(1, 0, xf)
    o = int(pos[i] * SR); buf[o:o + n] += s
audio_v = buf[:int(total * SR)]; enc(audio_v, here / "public/audio/vo-vertical.mp3")
for i, (seg, c0, sid, a, b) in enumerate(pieces):
    vscenes.append({"id": sid, "start": 0.0 if i == 0 else round(pos[i] + (S[a]["t0"] - c0) - 0.0, 3)})
    for s in S[a:b + 1]:
        for t, ta, tb in chunks(s, 70): vcues.append({"start": round(pos[i] + ta - c0, 3), "end": round(pos[i] + tb - c0 + 0.05, 3), "text": t})
for n, sc_ in enumerate(vscenes): sc_["end"] = round(vscenes[n + 1]["start"] if n + 1 < len(vscenes) else total, 3)
vsc = {s["id"]: s for s in vscenes}
vsound = {"ticks": [round(vsc["constraints"]["start"] + (vsc["constraints"]["end"] - vsc["constraints"]["start"]) * (0.62 + 0.04 * i), 2) for i in range(5)], "swells": [round(vsc["onchain"]["start"], 2)], "chimes": [round(vsc["result"]["start"] + 1.0, 2)], "duration": round(total, 2)}
cuts["vertical"] = {"duration": round(total, 3), "scenes": vscenes, "cues": vcues, "sound": vsound}
(here / "src/lib/cuts.json").write_text(json.dumps(cuts, indent=1) + "\n")
(here / "src/lib/sound.json").write_text(json.dumps({"landscape": sound, "vertical": vsound}, indent=1) + "\n")
print("tight take", round(len(tight) / SR, 2), "s (was", round(len(x) / SR, 2), ") main", round(dur, 2), "vertical", round(total, 2))
for k in cuts:
    print(k, [(s["id"], round(s["start"], 1), round(s["end"], 1)) for s in cuts[k]["scenes"]])
