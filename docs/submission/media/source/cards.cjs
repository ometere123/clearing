const { chromium } = require("playwright");
const fs=require("fs");
const css=`*{box-sizing:border-box}body{margin:0;width:1920px;height:1080px;background:#142039;color:#f7f5f0;font-family:Inter,"Helvetica Neue",Arial,sans-serif;position:relative;overflow:hidden}
.tag{position:absolute;top:44px;right:56px;border:2px solid #b88a50;color:#b88a50;padding:10px 20px;font-size:26px;letter-spacing:.08em;text-transform:uppercase;border-radius:6px}
.tag.real{border-color:#6fd3a3;color:#6fd3a3}
h1{position:absolute;left:96px;top:70px;margin:0;font-size:58px;font-weight:600;letter-spacing:-.01em;max-width:1300px;line-height:1.1}
.foot{position:absolute;left:96px;bottom:44px;font-size:26px;color:#b9c3d8;max-width:1700px}
mono,.mono{font-family:"DejaVu Sans Mono",monospace}
.big{font-size:150px;font-weight:700;line-height:1}.lbl{font-size:30px;color:#b9c3d8;margin-top:12px}
`;
const ring=(p)=>{ // p 0..1 progress
 const N={A:[960,330],B:[1330,800],C:[590,800]};
 const edge=(a,b,amt,q,col)=>{const[x1,y1]=N[a],[x2,y2]=N[b];const k=Math.max(0,Math.min(1,(p-q)/0.2));const x=x1+(x2-x1)*k,y=y1+(y2-y1)*k;
  const mx=(x1+x2)/2,my=(y1+y2)/2;return `<line x1="${x1}" y1="${y1}" x2="${x}" y2="${y}" stroke="${col}" stroke-width="8" opacity="${k>0?1:0}"/><text x="${mx+(mx>960?60:-60)}" y="${my+10}" fill="#f7f5f0" font-size="46" text-anchor="middle" opacity="${k>0.9?1:0}">${amt}</text>`};
 const node=(n,t)=>`<circle cx="${N[n][0]}" cy="${N[n][1]}" r="78" fill="#283c78" stroke="#b88a50" stroke-width="5"/><text x="${N[n][0]}" y="${N[n][1]+20}" fill="#fff" font-size="58" text-anchor="middle" font-weight="700">${n}</text><text x="${N[n][0]}" y="${N[n][1]+125}" fill="#b9c3d8" font-size="28" text-anchor="middle">${t}</text>`;
 return `<svg width="1920" height="1080" style="position:absolute;left:0;top:0">${edge("A","B","owes 100",0.05,"#b88a50")}${edge("B","C","owes 80",0.3,"#b88a50")}${edge("C","A","owes 60",0.55,"#b88a50")}${node("A","Alder")}${node("B","Birch")}${node("C","Cedar")}</svg>`};
const page=(body)=>`<html><style>${css}</style><body>${body}</body></html>`;
const cards={
 ring:(p)=>page(`<div class="tag">Illustration</div><h1>Three businesses. One ring of debt.</h1>${ring(p)}<div class="foot">Illustration of the example scenario. Not an on-chain event.</div>`),
 constraints:()=>page(`<div class="tag">Illustration</div><h1>Not just cancelling a cycle: every limit must hold.</h1>
 <div style="position:absolute;left:96px;top:260px;display:flex;gap:70px">
 ${[["A","outgoing cash cap","20"],["B","must receive at least","10"],["C","must receive at least","10"]].map(([n,l,v])=>`<div style="width:540px;border:3px solid #b88a50;border-radius:14px;padding:44px;background:#1f3066"><div style="font-size:44px;color:#b88a50">Participant ${n}</div><div class="big" style="margin-top:30px">${v}</div><div class="lbl">${l}</div></div>`).join("")}</div>
 <div class="foot">A cycle can be cancelled only as far as each participant's own policy allows.</div>`),
 result:()=>page(`<div class="tag real">Real result · Testnet</div><h1>The flagship outcome, from the production settlement</h1>
 <div style="position:absolute;left:96px;top:300px;display:flex;gap:80px">
 ${[["240","original obligations"],["210","discharged"],["20","cash transferred (USDC)"],["30","remaining, by design"]].map(([v,l],i)=>`<div style="width:390px"><div class="big" style="color:${i==3?"#b88a50":"#f7f5f0"}">${v}</div><div class="lbl">${l}</div></div>`).join("")}</div>
 <div class="foot mono">settlement tx 4c6113a7c337370a…9b719abb · ledger 6261378 · batch 82279f8e…bed5182</div>`),
 remain:()=>page(`<div class="tag">Illustration</div><h1>Why 30 stays open — on purpose</h1>
 <div style="position:absolute;left:96px;top:270px;font-size:44px;line-height:1.6;max-width:1500px">Discharging the last 30 would need A to send more than its cap of 20,<br>or leave B or C below the 10 they must receive.<br><br><span style="color:#b88a50">The engine leaves it open instead of breaking a participant's limit.</span></div>
 <div class="foot">Maximum discharge subject to every constraint, solved exactly.</div>`),
 terminal:()=>{const t=fs.readFileSync("/tmp/claude-0/s/925556134148/scratchpad/cli/out.txt","utf8");return page(`<div class="tag real">Real CLI output</div><h1>Independent verification, published CLI</h1>
 <pre class="mono" style="position:absolute;left:96px;top:230px;margin:0;font-size:36px;line-height:1.5;color:#e8edf8;background:#0b1224;padding:40px;border-radius:12px;width:1728px">$ npx @clearing-stellar/cli@0.1.0-testnet.1 \\
    verify-bundle prod-final-flagship-bundle.json --online

<span style="color:#6fd3a3">status: EXECUTION_VERIFIED</span>
math      checks: 14 / 14 passed   (certificate, snapshot, plan)
execution checks: 24 / 24 passed   (tx, events, transfers, code hash)</pre>
 <div class="foot">Summary lines computed from the real JSON output (status, math.checks, execution.checks); full output is in the media package.</div>`)},
 close:()=>page(`<div style="position:absolute;left:96px;top:200px"><div style="font-size:120px;font-weight:700">Clearing</div><div style="font-size:44px;color:#b88a50;margin-top:14px">Constraint-aware multilateral clearing on Stellar</div>
 <div class="mono" style="font-size:44px;margin-top:90px;line-height:1.7">clearing-web.vercel.app<br>github.com/ometere123/clearing</div></div>
 <div class="foot">Stellar Testnet only · test USDC · not independently audited · not for real funds · 7 packages @clearing-stellar/*@0.1.0-testnet.1</div>`),
 title:()=>page(`<div style="position:absolute;left:96px;top:330px"><div style="font-size:130px;font-weight:700">Clearing</div><div style="font-size:48px;color:#b88a50;margin-top:16px">Stop paying each other in circles.</div></div><div class="foot">Stellar Hacks: Full Orbit · Testnet demonstration</div>`)
};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
 for(const k of Object.keys(cards)){ if(k==="ring")continue; await p.setContent(cards[k]()); await p.screenshot({path:`cards/${k}.png`}); }
 for(let i=0;i<=90;i++){await p.setContent(cards.ring(Math.min(1,i/75*0.95+0.05)));await p.screenshot({path:`cards/ring_${String(i).padStart(3,"0")}.png`});}
 await b.close();})();
