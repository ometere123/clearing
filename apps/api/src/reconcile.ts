/** Reconciler / indexer. The only code that writes chain_* tables and the only path to proposal status CONFIRMED.
 *  Everything it writes is read back from Soroban; D1 never "decides" an outcome. */
import { planFromJson } from "./plan-json";
import { chainWriter, chainReader, intentRepo } from "@clearing/db";
import type { ChainClient } from "./chain";
import type { Env } from "./env";

const nowS = () => Math.floor(Date.now() / 1000);

export async function withLease<T>(env: Env, name: string, ttl: number, now: number, fn: () => Promise<T>): Promise<T | "LEASE_HELD"> {
  const holder = crypto.randomUUID();
  const claimed = await env.DB.prepare(`INSERT INTO job_leases (name,holder,expires_at) VALUES (?,?,?)
      ON CONFLICT (name) DO UPDATE SET holder = excluded.holder, expires_at = excluded.expires_at WHERE job_leases.expires_at < ?`).bind(name, holder, now + ttl, now).run();
  if (claimed.meta.changes !== 1) return "LEASE_HELD";
  try { return await fn(); }
  finally { await env.DB.prepare("DELETE FROM job_leases WHERE name = ? AND holder = ?").bind(name, holder).run(); }
}

const HEX64 = /^[0-9a-f]{64}$/;

/** Pull new contract events, store them idempotently, and re-read every touched obligation/policy from chain state. */
export async function indexOnce(env: Env, chain: ChainClient, contractId: string, now = nowS(), pageSize = 200, maxPages = 5) {
  const w = chainWriter(env.DB, () => now);
  const cur = await chainReader(env.DB).cursor(contractId);
  const latest = await chain.latestLedger();
  // a previously detected gap stays flagged until an operator resolves it: it is never cleared automatically
  let gap = !!cur?.gap_detected, newGap = false;
  let from: { ledger: number } | { cursor: string } = cur?.last_event_id ? { cursor: cur.last_event_id } : { ledger: cur ? cur.last_ledger : Math.max(1, latest - 1000) };
  const touchedObl = new Set<string>(), touchedPol = new Set<string>();
  let lastLedger = cur?.last_ledger ?? 0, lastId: string | null = cur?.last_event_id ?? null, total = 0, ledgerNow = latest;
  for (let pageNo = 0; pageNo < maxPages; pageNo++) {
    let page;
    try { page = await chain.getEvents(contractId, from, pageSize); }
    catch (e) {
      if (!("cursor" in from)) throw e;
      // the stored cursor has fallen out of the RPC retention window: events were lost. Record it, then resume from the oldest ledger still served.
      const h = await chain.health().catch(() => null as any);
      const oldest = Number(h?.oldestLedger ?? 0);
      if (!oldest) throw e;
      newGap = true; gap = true;
      await env.DB.batch([w.recordDiscrepancy(contractId, "EVENT_GAP", `cursor ${from.cursor} not servable; resuming at ledger ${oldest}`, cur, { oldest })]);
      from = { ledger: oldest };
      page = await chain.getEvents(contractId, from, pageSize);
    }
    if (!newGap && !("cursor" in from) && cur && page.oldestLedger && cur.last_ledger < page.oldestLedger) {
      newGap = true; gap = true;
      await env.DB.batch([w.recordDiscrepancy(contractId, "EVENT_GAP", `last indexed ledger ${cur.last_ledger} < oldest ${page.oldestLedger}`, cur, { oldest: page.oldestLedger })]);
    }
    ledgerNow = page.latestLedger;
    const stmts: D1PreparedStatement[] = [];
    for (const e of page.events) {
      stmts.push(w.insertEvent({ event_id: e.id, contract_id: contractId, ledger: e.ledger, tx_hash: e.tx_hash, topic: e.topic, payload_json: JSON.stringify(e.payload) })); // idempotent on event_id
      const p = e.payload as any;
      if (p && typeof p === "object") {
        if (typeof p.id === "string" && HEX64.test(p.id)) touchedObl.add(p.id);
        if (e.topic.startsWith("policy") && typeof p.owner === "string") touchedPol.add(p.owner);
      }
      lastLedger = Math.max(lastLedger, e.ledger); lastId = e.id;
    }
    total += page.events.length;
    // events and the cursor advance together so an interrupted run never skips events
    if (page.events.length) { stmts.push(w.setCursor(contractId, lastLedger, lastId, gap)); for (let i = 0; i < stmts.length; i += 80) await env.DB.batch(stmts.slice(i, i + 80)); from = { cursor: lastId! }; }
    if (page.events.length < pageSize) break;
  }
  const stmts: D1PreparedStatement[] = [];
  for (const id of touchedObl) { const o = await chain.getObligation(contractId, id); if (o) stmts.push(w.upsertObligation(contractId, o, ledgerNow)); }
  for (const owner of touchedPol) { const pol = await chain.getPolicy(contractId, owner); if (pol) stmts.push(w.upsertPolicy(contractId, pol, ledgerNow)); }
  // no events: only refresh the cursor's heartbeat; the event cursor itself is untouched
  stmts.push(w.setCursor(contractId, Math.max(lastLedger, total ? lastLedger : Math.min(latest, ledgerNow)), lastId, gap));
  for (let i = 0; i < stmts.length; i += 80) await env.DB.batch(stmts.slice(i, i + 80));
  return { events: total, obligations: touchedObl.size, policies: touchedPol.size, gap };
}

/** Re-verify a sample of projected obligations directly against chain state; repair and record any divergence. */
export async function reconcileObligations(env: Env, chain: ChainClient, contractId: string, sample = 20, now = nowS()) {
  const w = chainWriter(env.DB, () => now);
  const rows = (await env.DB.prepare("SELECT * FROM chain_obligations WHERE contract_id = ? ORDER BY verified_ledger ASC, id LIMIT ?").bind(contractId, sample).all<any>()).results;
  const ledger = await chain.latestLedger();
  let repaired = 0;
  for (const r of rows) {
    const o = await chain.getObligation(contractId, r.id);
    if (!o) { await env.DB.batch([w.recordDiscrepancy(contractId, "OBLIGATION_MISSING_ON_CHAIN", r.id, r, null)]); continue; }
    if (o.version !== r.version || o.remaining !== r.remaining || o.state !== r.state) {
      await env.DB.batch([w.recordDiscrepancy(contractId, "OBLIGATION_DIVERGED", r.id, r, o), w.upsertObligation(contractId, { ...o }, ledger)]); repaired++;
    } else await env.DB.batch([w.upsertObligation(contractId, o, ledger)]); // refresh verified_ledger
  }
  return { checked: rows.length, repaired };
}

/** Resolve one in-flight proposal against chain truth. Only here can a proposal become CONFIRMED. */
export async function reconcileProposal(env: Env, chain: ChainClient, orgId: string, proposalId: string, now = nowS()) {
  const repo = intentRepo(env.DB, orgId, () => now);
  const w = chainWriter(env.DB, () => now);
  const p = await repo.getProposal(proposalId);
  if (!p) return { status: "NOT_FOUND" as const };
  if (!["SUBMITTING", "UNKNOWN", "READY"].includes(p.status)) return { status: p.status };
  const att = await env.DB.prepare("SELECT * FROM execution_attempts WHERE org_id = ? AND proposal_id = ? ORDER BY submitted_at DESC, id DESC LIMIT 1").bind(orgId, proposalId).first<any>();
  const contractId = env.CLEARING_CONTRACT_ID;
  if (!att || !p.batch_id) return { status: p.status };
  const tx = await chain.txStatus(att.tx_hash);
  if (tx.status === "SUCCESS") {
    const r = await chain.getReceipt(contractId, p.batch_id);
    // Bind the confirmation to everything the signers approved, not only the certificate hash: the on-chain receipt must carry the
    // plan's own snapshot hash, transfers hash and gross discharge, and sit in the very ledger this attempt's tx landed in.
    let plan: ReturnType<typeof planFromJson> | null = null;
    try { plan = p.plan_json ? planFromJson(JSON.parse(p.plan_json)) : null; } catch { plan = null; }
    const gross = plan ? plan.clearings.reduce((a, c) => a + c.amount, 0n).toString() : null;
    const bound = !!r && !!plan && r.ledger === tx.ledger && r.cert_hash === p.cert_hash && r.snapshot_hash === plan.snapshot_hash
      && r.transfers_hash === plan.expected_transfers_hash && r.gross_discharge === gross && r.batch_id === plan.batch_id;
    if (!r || !bound) {
      await env.DB.batch([w.recordDiscrepancy(contractId, "TX_SUCCESS_WITHOUT_MATCHING_RECEIPT", att.tx_hash, p, r)]);
      await env.DB.prepare("UPDATE execution_attempts SET status='UNKNOWN' WHERE org_id=? AND id=?").bind(orgId, att.id).run();
      if (p.status === "SUBMITTING") await repo.transition(proposalId, p.version, "SUBMITTING", "UNKNOWN").catch(() => {});
      return { status: "UNKNOWN" as const };
    }
    await env.DB.batch([w.upsertReceipt(contractId, { batch_id: r.batch_id, tx_hash: att.tx_hash, ledger: r.ledger, gross_discharge: r.gross_discharge, cash_moved: r.cash_moved, snapshot_hash: r.snapshot_hash, cert_hash: r.cert_hash, transfers_hash: r.transfers_hash, receipt_json: JSON.stringify(r.raw) })]);
    await w.confirmProposal(orgId, proposalId, p.version, contractId, att.tx_hash);
    await env.DB.prepare("UPDATE execution_attempts SET status='CONFIRMED', resolved_at=? WHERE org_id=? AND id=?").bind(now, orgId, att.id).run();
    return { status: "CONFIRMED" as const, tx_hash: att.tx_hash, ledger: r.ledger };
  }
  if (tx.status === "FAILED") {
    await env.DB.prepare("UPDATE execution_attempts SET status='FAILED', resolved_at=? WHERE org_id=? AND id=?").bind(now, orgId, att.id).run();
    if (p.status === "SUBMITTING" || p.status === "UNKNOWN") await repo.transition(proposalId, p.version, p.status, "READY").catch(() => {});
    return { status: "FAILED" as const };
  }
  // NOT_FOUND: tx may still be in flight. After the tx's validity window (120 s + slack) the attempt can never land.
  if (att.submitted_at && now - att.submitted_at > 300) {
    const landed = await chain.getReceipt(contractId, p.batch_id);
    if (landed) {
      await env.DB.batch([w.recordDiscrepancy(contractId, "BATCH_SETTLED_BY_UNKNOWN_TX", p.batch_id, att, landed)]);
      await env.DB.prepare("UPDATE execution_attempts SET status='UNKNOWN' WHERE org_id=? AND id=?").bind(orgId, att.id).run();
      return { status: "UNKNOWN" as const };
    }
    await env.DB.prepare("UPDATE execution_attempts SET status='FAILED', error='expired unseen', resolved_at=? WHERE org_id=? AND id=?").bind(now, orgId, att.id).run();
    if (p.status === "SUBMITTING" || p.status === "UNKNOWN") await repo.transition(proposalId, p.version, p.status, "READY").catch(() => {});
    return { status: "READY" as const };
  }
  return { status: p.status };
}

export async function resolveInFlight(env: Env, chain: ChainClient, now = nowS(), limit = 20) {
  const rows = (await env.DB.prepare(`SELECT DISTINCT org_id, proposal_id FROM execution_attempts WHERE status IN ('SUBMITTING','PENDING','UNKNOWN') LIMIT ?`).bind(limit).all<any>()).results;
  const out: Record<string, string> = {};
  for (const r of rows) out[r.proposal_id] = String((await reconcileProposal(env, chain, r.org_id, r.proposal_id, now)).status);
  return out;
}

export async function housekeeping(env: Env, now = nowS()) {
  const q = (sql: string, ...b: unknown[]) => env.DB.prepare(sql).bind(...b);
  await env.DB.batch([
    q("DELETE FROM challenges WHERE expires_at < ?", now - 3600),
    q("DELETE FROM sessions WHERE expires_at < ?", now),
    q("DELETE FROM approvals WHERE expires_at < ?", now),          // signed auth entries are deleted on expiry
    q("DELETE FROM idempotency_keys WHERE created_at < ?", now - 7 * 86400),
    q("DELETE FROM rate_limits WHERE window_start < ?", now - 3600),
  ]);
}
