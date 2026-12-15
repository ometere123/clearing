import sys,json
sys.path.insert(0,"/root/.claude/skills/unveo/scripts")
import voice
out=[]
for k,t in json.load(open("narr.json")):
    w=voice.kokoro_clip(t,"af_heart","-10%",f"vo/{k}.wav")
    out.append((k,t,w)); print(k,len(w or []),flush=True)
json.dump([(k,t,w) for k,t,w in out],open("vo/words.json","w"))
