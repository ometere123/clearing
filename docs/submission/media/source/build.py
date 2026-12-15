import json,subprocess,re,os
P="/home/user/clearing/docs/screenshots/prod-final/prod-%s-1280.png"
CAP="unveo-out/.work/capture/%s.mp4"
FONT="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
words=json.load(open("vo/words.json"))
import wave
def adur(k):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"vo/{k}.wav"]))
def run(a):
    r=subprocess.run(["ffmpeg","-y","-hide_banner","-loglevel","error"]+a,capture_output=True,text=True)
    if r.returncode: print(r.stderr[-800:]); raise SystemExit(1)
VF="fps=30,format=yuv420p"
def lab(txt):
    return f",drawtext=fontfile={FONT}:text='{txt}':fontsize=26:fontcolor=white:box=1:boxcolor=0x142039@0.8:boxborderw=12:x=40:y=h-70"
def still(img,d,out,label,crop=None,y0=0.0,y1=1.0):
    pre=f"crop={crop}," if crop else ""
    vf=f"{pre}scale=1920:-2,crop=1920:1080:0:'(in_h-1080)*({y0}+({y1}-{y0})*t/{d})',{VF}"+lab(label)
    run(["-loop","1","-framerate","30","-t",f"{d:.3f}","-i",img,"-vf",vf,"-an","-c:v","libx264","-crf","16","-preset","medium",out])
def card(img,d,out,fade=True):
    run(["-loop","1","-framerate","30","-t",f"{d:.3f}","-i",img,"-vf","scale=1920:1080,"+VF,"-an","-c:v","libx264","-crf","16",out])
def clip(src,ss,d,out,label,stretch=None):
    sp=f"setpts={stretch}*PTS," if stretch else ""
    run(["-ss",str(ss),"-i",src,"-t",f"{d/(stretch or 1):.3f}","-vf",f"{sp}scale=1920:1080,{VF}"+lab(label),"-an","-c:v","libx264","-crf","16",out])
APP="Production app screenshot (Testnet acceptance run)"
REC="Live recording of the production app"
D={k:adur(k)+0.6 for k,_,_ in words}
S={}  # scene -> list of (kind,...,dur)
def plan():
    d=D
    return {
 "s1":[("card","title",3.0),("ring",6.0),("card","ring_090",d["s1"]-9.0)],
 "s2":[("clip","s01",2,d["s2"],REC)],
 "s3":[("still",P%"01-overview",4.0,APP),("still",P%"04-obligations-accepted",d["s3"]-4.0,APP)],
 "s4":[("card","constraints",5.0),("still",P%"05-policy-dialog-0",d["s4"]-5.0,APP)],
 "s5":[("still",P%"06-engine-network-selected",5.0,APP),("still",P%"07-settlement-plan",5.5,APP),("card","result",d["s5"]-10.5)],
 "s6":[("card","remain",d["s6"])],
 "s7":[("still",P%"08-review-0",5.0,APP+" · independent verification"),("still",P%"09-approved-0",4.5,APP+" · real Varial approvals"),("still",P%"09-approved-1",d["s7"]-9.5,APP+" · real Varial approvals")],
 "s8":[("still",P%"10-settled",5.5,APP+" · settled on Testnet"),("still",P%"11-proof-verified",d["s8"]-5.5,APP+" · proof page",True)],
 "s9":[("clip","s03",0,6.2,REC),("card","terminal",d["s9"]-6.2)],
 "s10":[("clip","s04",0,d["s10"],REC,d["s10"]/12.7)],
 "s11":[("card","close",d["s11"])],
 }
os.makedirs("seg",exist_ok=True)
for sc,items in plan().items():
    parts=[]
    for i,it in enumerate(items):
        o=f"seg/{sc}_{i}.mp4"; parts.append(o)
        if it[0]=="card": card(f"cards/{it[1]}.png",it[2],o)
        elif it[0]=="ring":
            run(["-framerate","15","-i","cards/ring_%03d.png","-t","6","-vf","fps=30,"+VF.split(",",1)[1],"-an","-c:v","libx264","-crf","16",o])
        elif it[0]=="still":
            if len(it)>4: still(it[1],it[2],o,it[3],crop="1280:1230:0:0",y0=0.0,y1=0.9)
            else: still(it[1],it[2],o,it[3],y0=0,y1=0.35)
        elif it[0]=="clip":
            clip(CAP%it[1],it[2],it[3],o,it[4],it[5] if len(it)>5 else None)
    open(f"seg/{sc}.txt","w").write("".join(f"file '{os.path.abspath(p)}'\n" for p in parts))
    run(["-f","concat","-safe","0","-i",f"seg/{sc}.txt","-c","copy",f"seg/{sc}_v.mp4"])
    run(["-i",f"seg/{sc}_v.mp4","-i",f"vo/{sc}.wav","-filter_complex","[1:a]adelay=300|300,apad[a]","-map","0:v","-map","[a]","-t",f"{D[sc]:.3f}","-c:v","copy","-c:a","aac","-b:a","192k","-ar","48000",f"seg/{sc}.mp4"])
    print(sc,round(D[sc],2),flush=True)
order=[k for k,_,_ in words]
def cat(keys,out):
    open("seg/_l.txt","w").write("".join(f"file '{os.path.abspath('seg/'+k+'.mp4')}'\n" for k in keys))
    run(["-f","concat","-safe","0","-i","seg/_l.txt","-c","copy",out])
cat(order,"out/clearing-demo-full-noburn.mp4")
cut=["s1","s5","s7","s9","s11"]
cat(cut,"out/clearing-demo-cut-noburn.mp4")
# captions
def ts(t,vtt=False):
    h=int(t//3600);m=int(t%3600//60);s=t%60
    return f"{h:02d}:{m:02d}:{s:06.3f}".replace(".",","if not vtt else ".")
def fix(t):
    return t.replace("clearing dash web dot vercel dot app","clearing-web.vercel.app").replace("S D K","SDK")
def caps(keys):
    off=0;cues=[]
    for k in keys:
        ws=[w for kk,_,w in words if kk==k][0]
        cur=[]
        for w in ws:
            cur.append(w)
            if re.search(r"[.!?]$",w["w"]):
                cues.append((off+0.3+cur[0]["t0"],off+0.3+cur[-1]["t1"]+0.15,fix(" ".join(x["w"] for x in cur))));cur=[]
        if cur: cues.append((off+0.3+cur[0]["t0"],off+0.3+cur[-1]["t1"]+0.15,fix(" ".join(x["w"] for x in cur))))
        off+=D[k]
    return cues
def wrap(t):
    ws=t.split();lines=[];cur=""
    for w in ws:
        if len(cur)+len(w)>64 and cur: lines.append(cur);cur=w
        else: cur=(cur+" "+w).strip()
    lines.append(cur);return "\n".join(lines)
for name,keys in (("full",order),("cut",cut)):
    c=caps(keys)
    open(f"out/clearing-demo-{name}.srt","w").write("".join(f"{i+1}\n{ts(a)} --> {ts(b)}\n{wrap(t)}\n\n" for i,(a,b,t) in enumerate(c)))
    open(f"out/clearing-demo-{name}.vtt","w").write("WEBVTT\n\n"+"".join(f"{ts(a,True)} --> {ts(b,True)}\n{wrap(t)}\n\n" for a,b,t in c))
    run(["-i",f"out/clearing-demo-{name}-noburn.mp4","-vf",f"subtitles=out/clearing-demo-{name}.srt:force_style='FontName=Inter,FontSize=11,Outline=2,Shadow=0,MarginV=22,PrimaryColour=&HFFFFFF&,OutlineColour=&H39201400&,BorderStyle=3'","-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p","-c:a","copy","-movflags","+faststart",f"out/clearing-demo-{name}.mp4"])
    print(name,"done")
