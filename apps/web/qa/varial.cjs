// Drives the REAL Varial (formerly Freighter) browser extension in a dedicated Chromium profile with disposable Testnet accounts.
// The extension package is downloaded from the Chrome Web Store id published on docs.varialwallet.com and checked against the
// maintained source (github.com/stellar/freighter extension/package.json version) by scripts/fetch-varial.sh. Nothing here is loaded into the app.
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("@playwright/test")); }
// Never store an extension-wallet password in the repository. Set
// VARIAL_TEST_PASSWORD in the private QA environment when a profile needs
// creation or unlocking; already-unlocked profiles do not require it.
function testPassword() {
  const password = process.env.VARIAL_TEST_PASSWORD;
  if (!password) throw new Error("VARIAL_TEST_PASSWORD must be set in the private QA environment before creating or unlocking a Varial profile");
  return password;
}
async function launch(profile, extDir, viewport = { width: 1280, height: 900 }) {
  const ctx = await chromium.launchPersistentContext(profile, { headless: false, args: [`--disable-extensions-except=${extDir}`, `--load-extension=${extDir}`, "--headless=new"], viewport, ...(process.env.REC_DIR ? { recordVideo: { dir: process.env.REC_DIR + "/" + profile.split("/").pop(), size: viewport } } : {}) });
  const sw = ctx.serviceWorkers()[0] || (await ctx.waitForEvent("serviceworker", { timeout: 30000 }));
  const id = sw.url().split("/")[2];
  const popups = []; ctx.on("page", (pg) => { if (pg.url().startsWith("chrome-extension://") || pg.url() === "about:blank") popups.push(pg); });
  return { ctx, id, popups, ext: (h) => `chrome-extension://${id}/index.html#${h}` };
}
async function onboard(v) {
  const p = await v.ctx.newPage(); await p.goto(v.ext("/account")); await p.waitForTimeout(2500);
  // An existing wallet shows the unlock screen or the account view; only a pristine profile is onboarded (never overwrite an account).
  const existing = (await p.getByRole("button", { name: "Unlock" }).count()) || (await p.getByText(/Account 1|Add at least 2 XLM|Tokens/).count());
  if (!existing) { await p.goto(v.ext("/welcome")); await p.waitForTimeout(2500); }
  if (!existing && await p.getByText("Create new wallet").count()) {
    await p.getByText("Create new wallet").click(); await p.waitForTimeout(1200);
    const password = testPassword();
    const ins = p.locator("input"); await ins.nth(0).fill(password); await ins.nth(1).fill(password);
    await p.locator("input[type=checkbox], label:has-text('Terms')").first().click({ force: true }); await p.getByRole("button", { name: "Confirm" }).click(); await p.waitForTimeout(2500);
    await p.getByRole("button", { name: "Do this later" }).click(); await p.waitForTimeout(2500);
  }
  await unlock(v, p);
  // Some extension versions close the unlock popup/tab when the wallet opens.
  // Re-open the extension settings page instead of reusing a closed tab.
  if (p.isClosed()) p = await v.ctx.newPage();
  await setTestnet(v, p); await p.close();
}
async function unlock(v, p) {
  await p.goto(v.ext("/account")); await p.waitForTimeout(2500);
  if (await p.getByRole("button", { name: "Unlock" }).count()) {
    await p.locator("input").first().fill(testPassword());
    await p.getByRole("button", { name: "Unlock" }).click();
    try { await p.waitForTimeout(3000); } catch (error) { if (!p.isClosed()) throw error; }
  }
}
async function setTestnet(v, p) {
  const network = p.locator("[data-testid=network-settings-select]").first();
  let lastError;
  for (let attempt = 0; attempt < 3; attempt++) {
    await p.goto(v.ext("/manage-network/network-settings"));
    try {
      await network.waitFor({ state: "visible", timeout: 12000 });
      await network.selectOption("Test Net");
      if (await network.inputValue() !== "Test Net") throw new Error("network selector did not retain Test Net");
      return;
    } catch (error) {
      lastError = error;
      await p.waitForTimeout(1000);
    }
  }
  const buttons = await p.getByRole("button").allInnerTexts().catch(() => []);
  throw new Error(`Varial Testnet selector unavailable after three loads (${p.url().split("#")[1]?.split("?")[0] || "unknown route"}; buttons=${buttons.join(",") || "none"}; ${lastError?.message?.split("\n")[0] || "unknown error"})`);
}
// Resolve the next extension popup window (connection / signing approval) and click the named action.
async function approvePopup(v, labels, { timeout = 30000 } = {}) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    for (const pg of v.ctx.pages()) {
      if (pg.isClosed()) continue;
      if (!pg.url().startsWith(`chrome-extension://${v.id}/`) || pg.url().includes("#/account") && !pg.url().includes("grant")) continue;
      const route = pg.url().split("#")[1] ?? "";
      if (/^\/(grant-access|sign-transaction|sign-message|sign-auth-entry|add-token)/.test(route)) {
        try { await pg.waitForTimeout(800); } catch { if (pg.isClosed()) continue; else throw new Error(`Varial approval page closed while waiting (${route})`); }
        let warningAcknowledged = false;
        const feeWarning = pg.getByTestId("InsufficientBalanceWarning");
        const re = Array.isArray(labels) ? new RegExp("^(" + labels.join("|") + ")", "i") : /^(connect|confirm|approve|sign)/i;
        const target = labels === "reject" ? pg.getByRole("button", { name: /^(cancel|reject)/i }) : pg.getByRole("button", { name: re });
        const warningReady = feeWarning.waitFor({ state: "visible", timeout: 15000 }).then(() => true).catch(() => false);
        const targetReady = target.first().waitFor({ state: "visible", timeout: 15000 }).then(() => false).catch(() => false);
        const warningFirst = await Promise.race([warningReady, targetReady]);
        if (warningFirst || await feeWarning.count()) {
          const acknowledge = pg.getByRole("button", { name: /^Got it$/i });
          await acknowledge.first().click({ timeout: 10000 });
          warningAcknowledged = true;
        }
        if (labels === "reject") {
          const b = pg.getByRole("button", { name: /^(cancel|reject)/i });
          try { await b.first().waitFor({ state: "visible", timeout: 15000 }); } catch {}
          if (await b.count()) { await b.first().click(); return { route, action: "reject", warningAcknowledged, page: pg }; }
        }
        const b = pg.getByRole("button", { name: re });
        try { await b.first().waitFor({ state: "visible", timeout: 15000 }); } catch {}
        if (await b.count()) { const txt = await b.first().innerText(); const w0 = Date.now(); while (!(await b.first().isEnabled()) && Date.now() - w0 < 60000) await pg.waitForTimeout(500); if (!(await b.first().isEnabled())) { await pg.screenshot({ path: "qa/varial-popup-disabled.png" }); console.log("POPUP TEXT", (await pg.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 700)); } await b.first().click({ timeout: 5000 }); return { route, action: txt, warningAcknowledged, page: pg }; }
        return { route, action: null, warningAcknowledged, page: pg };
      }
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  return null;
}
// Background approver for the REAL extension's signing popups. Counts each approval per route so the run can report exactly what the wallet signed.
function autoApprove(V, counters, mode = "approve") {
  let stop = false; const done = new WeakSet();
  (async () => { while (!stop) {
    for (const pg of V.ctx.pages()) {
      if (done.has(pg) || !pg.url().startsWith(`chrome-extension://${V.id}/`)) continue;
      const route = (pg.url().split("#")[1] ?? "").split("?")[0];
      if (!/^\/(sign-transaction|sign-auth-entry|sign-message|grant-access)/.test(route)) continue;
      done.add(pg);
      try {
        await pg.waitForTimeout(700);
        const feeWarning = pg.getByTestId("InsufficientBalanceWarning");
        const target = mode === "reject" ? pg.getByRole("button", { name: /^(cancel|reject)/i }) : pg.getByRole("button", { name: /^(connect|confirm|approve|sign)/i });
        const warningReady = feeWarning.waitFor({ state: "visible", timeout: 15000 }).then(() => true).catch(() => false);
        const targetReady = target.first().waitFor({ state: "visible", timeout: 15000 }).then(() => false).catch(() => false);
        const warningFirst = await Promise.race([warningReady, targetReady]);
        if (warningFirst || await feeWarning.count()) {
          const acknowledge = pg.getByRole("button", { name: /^Got it$/i });
          await acknowledge.first().click({ timeout: 10000 });
          counters.warning_acknowledged = (counters.warning_acknowledged || 0) + 1;
        }
        if (mode === "reject") { await pg.getByRole("button", { name: /^(cancel|reject)/i }).first().click({ timeout: 8000 }); counters[route + ":reject"] = (counters[route + ":reject"] || 0) + 1; continue; }
        const b = pg.getByRole("button", { name: /^(connect|confirm|approve|sign)/i }).first();
        await b.waitFor({ state: "visible", timeout: 30000 });
        const w0 = Date.now();
        while (!(await b.isEnabled()) && Date.now() - w0 < 60000) await pg.waitForTimeout(400);
        await b.click({ timeout: 8000 }); counters[route] = (counters[route] || 0) + 1;
      } catch { counters["error:" + route] = (counters["error:" + route] || 0) + 1; }
    }
    await new Promise((r) => setTimeout(r, 400));
  } })();
  return { stop: () => { stop = true; }, setMode: (m) => { mode = m; } };
}
module.exports = { autoApprove, launch, onboard, unlock, setTestnet, approvePopup, testPassword };
