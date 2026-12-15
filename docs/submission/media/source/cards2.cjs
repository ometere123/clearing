const { chromium } = require("playwright"); const fs = require("fs");
const css = `*{box-sizing:border-box}body{margin:0;width:1920px;height:1080px;background:#142039;color:#f7f5f0;font-family:Inter,Arial,sans-serif;position:relative;overflow:hidden}
h1{position:absolute;left:96px;top:64px;margin:0;font-size:60px;font-weight:650;letter-spacing:-.01em;max-width:1500px;line-height:1.1}
.mono{font-family:"DejaVu Sans Mono",monospace}.big{font-weight:700;line-height:1}.lbl{color:#b9c3d8}.br{color:#b88a50}.ok{color:#6fd3a3}.bad{color:#ff8a7a}`;
const page = (b) => `<html><style>${css}</style><body>${b}</body></html>`;
const ease = (x) => { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); };
const hook = (p) => { const n = (a, b, v) => Math.round(v * ease((p - a) / b)); const o = (a) => ease((p - a) / 0.12);
  return page(`<div style="position:absolute;left:96px;top:90px;font-size:44px" class="lbl">Three businesses. One ring of debt. Individual liquidity limits.</div>
  <div style="position:absolute;left:96px;top:250px;display:flex;gap:70px">
  <div style="width:520px;opacity:${o(0.05)}"><div class="big" style="font-size:190px">${n(0.05, 0.3, 240)}</div><div style="font-size:40px" class="lbl">USDC owed</div></div>
  <div style="width:520px;opacity:${o(0.38)}"><div class="big br" style="font-size:190px">${n(0.38, 0.3, 210)}</div><div style="font-size:40px" class="lbl">USDC discharged</div></div>
  <div style="width:520px;opacity:${o(0.7)}"><div class="big ok" style="font-size:190px">${n(0.7, 0.25, 20)}</div><div style="font-size:40px" class="lbl">USDC of actual cash moved</div></div></div>
  <div style="position:absolute;left:96px;top:620px;font-size:54px;opacity:${o(0.85)}">Every liquidity limit preserved. <span class="br">How is that possible?</span></div>`); };
const ring = (p) => { const N = { A: [960, 330], B: [1330, 800], C: [590, 800] };
  const edge = (a, b, amt, q) => { const [x1, y1] = N[a], [x2, y2] = N[b]; const k = Math.max(0, Math.min(1, (p - q) / 0.2)); const x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return `<line x1="${x1}" y1="${y1}" x2="${x}" y2="${y}" stroke="#b88a50" stroke-width="8" opacity="${k > 0 ? 1 : 0}"/><text x="${mx + (mx > 960 ? 70 : -70)}" y="${my + 10}" fill="#f7f5f0" font-size="46" text-anchor="middle" opacity="${k > .9 ? 1 : 0}">${amt}</text>`; };
  const node = (n, t) => `<circle cx="${N[n][0]}" cy="${N[n][1]}" r="78" fill="#283c78" stroke="#b88a50" stroke-width="5"/><text x="${N[n][0]}" y="${N[n][1] + 20}" fill="#fff" font-size="58" text-anchor="middle" font-weight="700">${n}</text><text x="${N[n][0]}" y="${N[n][1] + 125}" fill="#b9c3d8" font-size="28" text-anchor="middle">${t}</text>`;
  const net = ease((p - 0.8) / 0.2);
  return page(`<h1>A owes B 100. B owes C 80. C owes A 60.</h1><svg width="1920" height="1080" style="position:absolute;left:0;top:0">${edge("A", "B", "owes 100", 0.05)}${edge("B", "C", "owes 80", 0.3)}${edge("C", "A", "owes 60", 0.55)}${node("A", "Alder")}${node("B", "Birch")}${node("C", "Cedar")}</svg>
  <div style="position:absolute;left:96px;top:300px;width:520px;font-size:38px;line-height:1.5;opacity:${net}" class="lbl">Plain netting cancels the whole ring — but only if <span style="color:#f7f5f0">Alder pays 40 USDC in cash</span>.</div>`); };
const compare = () => page(`<h1>Why unconstrained netting is not enough</h1>
  <div style="position:absolute;left:96px;top:215px;display:flex;gap:44px">
  ${[["Alder", "may spend at most", "20"], ["Birch", "must receive at least", "10"], ["Cedar", "must receive at least", "10"]].map(([n, l, v]) => `<div style="width:560px;border:3px solid #b88a50;border-radius:14px;padding:26px 34px;background:#1f3066"><div style="font-size:34px" class="br">${n}</div><div style="display:flex;align-items:baseline;gap:16px"><div class="big" style="font-size:100px">${v}</div><div style="font-size:30px" class="lbl">USDC · ${l}</div></div></div>`).join("")}</div>
  <div style="position:absolute;left:96px;top:480px;display:flex;gap:44px">
  <div style="width:830px;border:3px solid #ff8a7a;border-radius:14px;padding:30px 36px"><div style="font-size:36px" class="bad">Unconstrained netting</div><div style="font-size:46px;margin-top:14px">240 discharged · <b>40 cash</b></div><div style="font-size:32px;margin-top:10px" class="lbl">Alder would pay 40 — beyond its 20 limit. Infeasible.</div></div>
  <div style="width:830px;border:3px solid #6fd3a3;border-radius:14px;padding:30px 36px"><div style="font-size:36px" class="ok">Clearing (constrained optimum)</div><div style="font-size:46px;margin-top:14px">210 discharged · <b>20 cash</b></div><div style="font-size:32px;margin-top:10px" class="lbl">Every limit holds. 30 stays open — by design.</div></div></div>
  <div style="position:absolute;left:96px;top:735px;font-size:36px;max-width:1700px;line-height:1.5" class="lbl">The optimizer finds the best feasible outcome under the stated constraints. A separately implemented verifier checks its mathematical certificate.</div>`);
const names = JSON.parse(fs.readFileSync("/tmp/claude-0/s/925556134148/scratchpad/cli/out2.txt", "utf8"));
const em = names.execution.checks.map((c) => c.name);
const pick = (re) => em.find((n) => re.test(n));
const lines = [
  `$ npx @clearing-stellar/cli@0.1.0-testnet.1 verify-bundle prod-rerun-bundle.json --online`,
  ``,
  `✓ math          ${names.math.checks.filter((c) => c.ok).length} / ${names.math.checks.length} checks   optimality certificate verifies against the snapshot`,
  `✓ execution     ${names.execution.checks.filter((c) => c.ok).length} / ${names.execution.checks.length} checks`,
  `    ✓ ${"envelope hashes to the claimed transaction hash"}`,
  `    ✓ invokes settle on the pinned Clearing contract`,
  `    ✓ ${"token transfers equal the plan's transfers"}`,
  `    ✓ ${"deployed contract code hash equals the trusted anchor"}`,
  ``,
  `status: ${names.status}`,
  `tx d534b2c65098eded07a93912d437e4b4720777d405c4f263c5526b0a00bd8309`];
const term = (k) => { const shown = Math.floor(lines.length * ease(k)); const body = lines.slice(0, shown).map((l) => l.startsWith("status") ? `<span class="ok" style="font-weight:700;font-size:54px">${l}</span>` : l.startsWith("tx ") ? `<span class="lbl">${l}</span>` : l.replace(/✓/g, '<span class="ok">✓</span>')).join("\n");
  return page(`<h1>Independent verification with the published CLI</h1><pre class="mono" style="position:absolute;left:96px;top:190px;margin:0;font-size:31px;line-height:1.6;color:#e8edf8;background:#0b1224;padding:40px;border-radius:12px;width:1728px;height:760px">${body}</pre>`); };
const close = () => page(`<div style="position:absolute;left:96px;top:250px"><div style="font-size:120px;font-weight:700">Clearing</div><div class="br" style="font-size:46px;margin-top:14px">Constraint-aware multilateral clearing on Stellar</div>
  <div class="mono" style="font-size:46px;margin-top:80px;line-height:1.7">clearing-web.vercel.app<br>github.com/ometere123/clearing</div></div>
  <div style="position:absolute;left:96px;bottom:44px;font-size:26px" class="lbl">Stellar Testnet only · test USDC · not independently audited · not for real funds · @clearing-stellar/*@0.1.0-testnet.1</div>`);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const shot = async (html, f) => { await p.setContent(html); await p.screenshot({ path: `cards2/${f}.png` }); };
  for (let i = 0; i <= 60; i++) await shot(hook(i / 60), `hook_${String(i).padStart(3, "0")}`);
  for (let i = 0; i <= 90; i++) await shot(ring(i / 90), `ring_${String(i).padStart(3, "0")}`);
  for (let i = 0; i <= 40; i++) await shot(term(i / 40), `term_${String(i).padStart(3, "0")}`);
  await shot(compare(), "compare"); await shot(close(), "close"); await b.close(); })();
