import json,subprocess,re,os,glob
B="/tmp/claude-0/s/925556134148/scratchpad/"
F0=glob.glob(B+"footage/profile/page@431a*.webm")[0]
FP={"A":glob.glob(B+"footage/profile/page@4eedd*.webm")[0],"B":glob.glob(B+"footage/profile1/page@698232*.webm")[0],"C":glob.glob(B+"footage/profile2/page@b2b15*.webm")[0]}
FPROOF=glob.glob(B+"footage2/profile/page@0025*.webm")[0]
SE=glob.glob(B+"se/page@*.webm")[0]
CAP=B+"media/unveo-out/.work/capture/%s.mp4"
data=json.load(open("vo2/words.json"))
def dur(k): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"vo2/{k}.wav"]))
D={k:dur(k)+0.5 for k,_,_,_ in data}
def run(a):
    r=subprocess.run(["ffmpeg","-y","-hide_banner","-loglevel","error"]+a,capture_output=True,text=True)
    if r.returncode: print(r.stderr[-900:]); raise SystemExit(1)
OUT=["-an","-c:v","libx264","-crf","17","-preset","medium","-pix_fmt","yuv420p","-r","30"]
def fit(d): # scale to scene piece length using setpts
    return d
def clip(src,ss,real,d,out,crop=None,hold=False):
    """real seconds from source, stretched to d (speed = real/d), crop=(x,y,w,h) before scaling to 1920x1080"""
    c=f"crop={crop[2]}:{crop[3]}:{crop[0]}:{crop[1]}," if crop else ""
    vf=f"{c}scale=1920:1080:flags=lanczos,setpts=PTS*{d/real:.5f},fps=30"+(f",tpad=stop_mode=clone:stop_duration={d:.3f}" if hold else "")
    run(["-ss",str(ss),"-t",f"{real:.3f}","-i",src,"-vf",vf,"-t",f"{d:.3f}"]+OUT+[out])
def frames(pat,fps,n,d,out):
    run(["-framerate",str(fps),"-i",pat,"-vf",f"fps=30,tpad=stop_mode=clone:stop_duration={d:.3f}","-t",f"{d:.3f}"]+OUT+[out])
def push(img,d,out,z=0.06):
    run(["-loop","1","-framerate","30","-t",f"{d:.3f}","-i",img,"-vf",f"scale=3840:2160,zoompan=z='1+{z}*on/({d}*30)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1920x1080:fps=30"]+OUT+[out])
FULL=(0,40,1280,720); METR=(170,90,1100,619); POP=(200,400,880,495); PROOF=(0,60,1280,720)
def plan():
    d=D
    return {
 "n1":[("frames","cards2/hook_%03d.png",15,61,d["n1"])],
 "n2":[("frames","cards2/ring_%03d.png",15,91,d["n2"])],
 "n3":[("push","cards2/compare.png",d["n3"])],
 "n4":[("clip",F0,9,4,d["n4"]/4,FULL),("clip",F0,72,4,d["n4"]/4,FULL),("clip",F0,113,4,d["n4"]/4,(0,0,1280,720)),("clip",F0,189,4,d["n4"]/4,(0,0,1280,720))],
 "n5":[("clip",F0,217,6,d["n5"]*0.45,FULL),("clip",F0,224,6,d["n5"]*0.55,METR)],
 "n6":[("clip",F0,240,6,d["n6"]*0.28,FULL),("clip",FP["A"],0,1.7,d["n6"]*0.2,POP,True),("clip",FP["B"],0,1.6,d["n6"]*0.2,POP,True),("clip",FP["C"],0,1.9,d["n6"]*0.2,POP,True),("clip",F0,272,5,d["n6"]*0.12,FULL)],
 "n7":[("clip",F0,276,6,d["n7"]*0.4,METR),("clip",SE,4,10,d["n7"]*0.6,(160,60,1600,900))],
 "n8":[("clip",FPROOF,15,14,d["n8"]*0.5,FULL),("frames","cards2/term_%03d.png",8,41,d["n8"]*0.5)],
 "n9":[("clip",CAP%"s04",0,12.7,d["n9"],None)],
 "n10":[("clip",CAP%"s01",3,14,d["n10"]-4.5,None),("img","cards2/close.png",4.5)],
 }
os.makedirs("seg2",exist_ok=True)
for sc,items in plan().items():
    parts=[]
    for i,it in enumerate(items):
        o=f"seg2/{sc}_{i}.mp4"; parts.append(o); k=it[0]
        if k=="frames": frames(it[1],it[2],it[3],it[4],o)
        elif k=="push": push(it[1],it[2],o)
        elif k=="clip":
            src,ss,real,dd,crop=it[1],it[2],it[3],it[4],it[5]; clip(src,ss,real,dd,o,crop,len(it)>6)
        elif k=="img": run(["-loop","1","-framerate","30","-t",f"{it[2]:.3f}","-i",it[1],"-vf","scale=1920:1080,fps=30"]+OUT+[o])
    open(f"seg2/{sc}.txt","w").write("".join(f"file '{os.path.abspath(p)}'\n" for p in parts))
    run(["-f","concat","-safe","0","-i",f"seg2/{sc}.txt","-c","copy",f"seg2/{sc}_v.mp4"])
    run(["-i",f"seg2/{sc}_v.mp4","-i",f"vo2/{sc}.wav","-filter_complex","[1:a]adelay=250|250,apad[a]","-map","0:v","-map","[a]","-t",f"{D[sc]:.3f}","-c:v","copy","-c:a","aac","-b:a","192k","-ar","48000",f"seg2/{sc}.mp4"])
    print(sc,round(D[sc],2),flush=True)
order=[k for k,_,_,_ in data]
def cat(keys,out):
    open("seg2/_l.txt","w").write("".join(f"file '{os.path.abspath('seg2/'+k+'.mp4')}'\n" for k in keys)); run(["-f","concat","-safe","0","-i","seg2/_l.txt","-c","copy",out])
os.makedirs("out2",exist_ok=True)
cat(order,"out2/full-noburn.mp4"); CUT=["n1","n3","n5","n6","n7","n10"]; cat(CUT,"out2/cut-noburn.mp4")
def ts(t,vtt=False):
    h=int(t//3600);m=int(t%3600//60);s=t%60; x=f"{h:02d}:{m:02d}:{s:06.3f}"; return x.replace(".",",") if not vtt else x
def caps(keys):
    off=0;cues=[]
    for k,tts,cap,words in data:
        if k not in keys: continue
        off=sum(D[x] for x in keys[:keys.index(k)])
        groups=[];cur=[]
        for w in words:
            cur.append(w)
            if re.search(r"[.!?]$",w["w"]): groups.append(cur);cur=[]
        if cur: groups.append(cur)
        for g,c in zip(groups,cap): cues.append((off+0.25+g[0]["t0"],off+0.25+g[-1]["t1"]+0.2,c))
    return cues
def wrap(t,n=58):
    lines=[];cur=""
    for w in t.split():
        if len(cur)+len(w)>n and cur: lines.append(cur);cur=w
        else: cur=(cur+" "+w).strip()
    lines.append(cur); return "\n".join(lines)
for name,keys in (("full",order),("cut",CUT)):
    c=caps(keys)
    open(f"out2/clearing-demo-{name}.srt","w").write("".join(f"{i+1}\n{ts(a)} --> {ts(b)}\n{wrap(t)}\n\n" for i,(a,b,t) in enumerate(c)))
    open(f"out2/clearing-demo-{name}.vtt","w").write("WEBVTT\n\n"+"".join(f"{ts(a,True)} --> {ts(b,True)}\n{wrap(t)}\n\n" for a,b,t in c))
    run(["-i",f"out2/{name}-noburn.mp4","-vf",f"subtitles=out2/clearing-demo-{name}.srt:force_style='FontName=Inter,FontSize=12,Outline=2,Shadow=0,MarginV=24,PrimaryColour=&HFFFFFF&,OutlineColour=&H39201400&,BorderStyle=3'","-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p","-c:a","copy","-movflags","+faststart",f"out2/clearing-demo-{name}.mp4"])
    print(name,"done",flush=True)
