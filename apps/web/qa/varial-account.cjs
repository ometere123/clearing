// Genuine-extension session-recovery and account-change checks (Varial, formerly Freighter) against the hosted app.
const ve = require("./varial-e2e.cjs"); const vl = require("./varial.cjs"); const fs = require("fs");
const SF = ve.S + "account-results.json"; const res = {}; const L = (s) => console.log(s); const keys = ve.st.addr; const base = ve.base;
const go = async (p, path) => { await p.goto(base + "/app" + path, { waitUntil: "domcontentloaded" }); await p.waitForTimeout(2500); };
(async () => {
  // This check can run from a clean isolated QA state. Create a third real
  // extension account first so the attempted mismatched-wallet transaction
  // uses a valid independently generated Stellar address.
  if (!keys[2]) {
    const { V: third } = await ve.session(2);
    await third.ctx.close();
  }
  const { V, p } = await ve.session(0);
  // The guard is reached after transaction preparation, so provision the
  // disposable signer on Testnet first; otherwise getAccount fails earlier.
  await go(p, "/wallet");
  const friendbot = p.getByRole("button", { name: /Fund with Friendbot/i });
  if (await friendbot.count() && await friendbot.isEnabled()) {
    await friendbot.click();
    await p.getByText(/funded with Testnet XLM/i).waitFor({ timeout: 60000 });
    res.first_account_funded = true;
  } else res.first_account_funded = false;
  // 1. session recovery: lose the CSRF token (new tab / cleared sessionStorage) while the cookie session is alive, then mutate
  await go(p, "/networks"); await p.evaluate(() => sessionStorage.removeItem("clearing_csrf"));
  await p.getByRole("button", { name: "Create network" }).first().click(); await p.locator("#net-form input").fill("Recovery test network"); await p.locator("button[form=net-form]").click();
  await p.getByText("Recovery test network").first().waitFor({ timeout: 30000 }); res.csrf_recovery = { ok: true, note: "mutation succeeded after the CSRF token was dropped; the client refreshed it via POST /v1/session/csrf" }; L("csrf recovery ok");
  // 2. reload keeps the session
  await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForTimeout(3000); res.reload_keeps_session = (await p.getByText(/Alder Foods|Network|Overview/).count()) > 0 && !(await p.getByRole("button", { name: /connect wallet/i }).count()); L("reload keeps session: " + res.reload_keeps_session);
  // 3. account change inside the extension
  const e = await V.ctx.newPage(); await e.goto(V.ext("/account")); await e.waitForTimeout(3000);
  const firstAccountName = (await e.locator("[data-testid=account-view-account-name]").first().innerText()).trim();
  await e.locator("[data-testid=account-chip]").first().click({ force: true }); await e.waitForTimeout(1200); await e.locator("[data-testid=add-wallet]").first().click({ force: true }); await e.waitForTimeout(1200);
  await e.getByText("Create a new wallet").first().click(); await e.waitForTimeout(1500);
  for (let k = 0; k < 4; k++) { const pw = e.locator("input[type=password]"); if (await pw.count()) { await pw.first().fill(vl.testPassword()); } const b = e.getByRole("button", { name: /^(Create|Confirm|Continue|Add|Next|Save)/i }).first(); if (await b.count() && await b.isEnabled()) { await b.click(); await e.waitForTimeout(1800); } }
  await e.screenshot({ path: ve.S + "acct-created.png" }); await e.goto(V.ext("/account")); await e.waitForTimeout(2500);
  const active = (await e.locator("[data-testid=account-view-account-name]").first().innerText()).trim(); L("extension active account name: " + active); res.extension_active_after_create = active;
  // the app (still signed in as the first account) now asks the wallet to sign
  await go(p, "/obligations"); await p.getByRole("button", { name: "Register obligation" }).first().click(); await p.getByLabel("Debtor address").fill(keys[2]); const ref = `EDGE-ACCOUNT-CHANGE-${Date.now()}`; await p.getByLabel("Reference").fill(ref); await p.getByLabel(/^Amount/).fill("1"); await p.locator("button[form=reg-form]").click();
  // Never approve a request from the newly active wallet. If the page reaches
  // Varial despite the client-side account guard, reject the real popup.
  const deadline = Date.now() + 20000; let alerts = []; let rejectedPopup = false;
  while (Date.now() < deadline) {
    const popup = await vl.approvePopup(V, "reject", { timeout: 350 });
    if (popup?.action) rejectedPopup = true;
    alerts = await p.getByRole("alert").allInnerTexts().catch(() => []);
    if (alerts.some((x) => /active account|not given this site access|declined in your wallet/i.test(x))) break;
    await p.waitForTimeout(250);
  }
  const alertText = alerts.join(" | ").replace(/G[A-Z2-7]{55}/g, "[public-address]").slice(0, 500);
  res.account_change = { blocked_before_submission: /active account|not given this site access/i.test(alertText), rejected_wallet_popup: rejectedPopup, alert_text: alertText || null, reference: ref };
  L("account change probe: " + JSON.stringify(res.account_change));
  await p.screenshot({ path: ve.S + "varial-account-change-probe.png" });
  // switch back to the first account and confirm signing works again
  await e.locator("[data-testid=account-chip]").first().click({ force: true }); await e.waitForTimeout(1200); await e.locator("[data-testid=wallet-row-select]").first().click({ force: true }); await e.waitForTimeout(1500);
  res.back_to_first_account = (await (async () => { await e.goto(V.ext("/account")); await e.waitForTimeout(2500); return (await e.locator("[data-testid=account-view-account-name]").first().innerText()).trim(); })());
  res.switched_back_to_first_account = res.back_to_first_account === firstAccountName;
  L("extension active after switching back: " + res.back_to_first_account);
  fs.mkdirSync(ve.S, { recursive: true }); fs.writeFileSync(SF, JSON.stringify(res, null, 2) + "\n"); L("DONE " + JSON.stringify(res)); await V.ctx.close(); process.exit(res.csrf_recovery && res.reload_keeps_session && res.switched_back_to_first_account && res.account_change.blocked_before_submission ? 0 : 1);
})().catch((e) => { console.error("ACCT FAIL", String(e?.stack ?? e?.message ?? e).split("\n").slice(0, 8).join("\n")); process.exit(1); });
