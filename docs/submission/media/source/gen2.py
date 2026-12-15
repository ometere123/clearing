import sys,json
sys.path.insert(0,"/root/.claude/skills/unveo/scripts")
import voice
out=[]
for k,tts,cap in json.load(open("narr2.json")):
    w=voice.kokoro_clip(" ".join(tts),"af_heart","-10%",f"vo2/{k}.wav")
    out.append((k,tts,cap,w)); print(k,len(w or []),flush=True)
json.dump(out,open("vo2/words.json","w"))
