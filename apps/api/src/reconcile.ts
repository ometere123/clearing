/** Reconciler / indexer. The only code that writes chain_* tables and the only path to proposal status CONFIRMED.
 *  Everything it writes is read back from Soroban; D1 never "decides" an outcome. */
import { planFromJson } from "./plan-json";
import { chainWriter, chainReader, intentRepo, randomId } from "@clearing/db";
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

/** Only an RPC answer that says "this cursor/ledger is outside the served range" is an expired cursor. Timeouts, 5xx, rate limits and
 *  network errors are temporary outages and must NOT be recorded as lost history. */
export function isCursorExpiredError(e: unknown): boolean {
  const m = String((e as any)?.message ?? e);
  if (/timeout|timed out|unavailable|fetch failed|network|econn|enotfound|429|too many|5\d\d\b|internal|socket|abort/i.test(m)) return false;
  return /cursor|outside|out of range|range|retention|older|start ?ledger|not (found|within)/i.test(m);
}

/** Re-read queued obligations/policies from chain state. Each item is removed in the same batch that writes its projection, so a crash or an RPC
 *  failure at any point leaves the item queued. Returns how many are still pending. */
export async function drainProjections(env: Env, chain: ChainClient, contractId: string, now = nowS(), limit = 60) {
  const w = chainWriter(env.DB, () => now);
  const rows = (await env.DB.prepare("SELECT kind, subject FROM pending_projection WHERE contract_id = ? ORDER BY enqueued_at, subject LIMIT ?").bind(contractId, limit).all<{ kind: string; subject: string }>()).results;
  let done = 0;
  const ledger = rows.length ? await chain.latestLedger().catch(() => null) : null;
  if (rows.length && ledger === null) return { done: 0, pending: (await countPending(env, contractId)) };
  for (const r of rows) {
    const del = env.DB.prepare("DELETE FROM pending_projection WHERE contract_id = ? AND kind = ? AND subject = ?").bind(contractId, r.kind, r.subject);
    try {
      if (r.kind === "obligation") {
        const o = await chain.getObligation(contractId, r.subject);
        if (o) await env.DB.batch([w.upsertObligation(contractId, o, ledger!), del]);
        else await env.DB.batch([w.recordDiscrepancy(contractId, "OBLIGATION_MISSING_ON_CHAIN", r.subject, null, null), del]);
      } else {
        const pol = await chain.getPolicy(contractId, r.subject);
        if (pol) await env.DB.batch([w.upsertPolicy(contractId, pol, ledger!), del]);
        else await env.DB.batch([del]);
      }
      done++;
    } catch (e) {
      await env.DB.prepare("UPDATE pending_projection SET attempts = attempts + 1, last_error = ? WHERE contract_id = ? AND kind = ? AND subject = ?").bind(String((e as any)?.message ?? e).slice(0, 200), contractId, r.kind, r.subject).run();
    }
  }
  return { done, pending: await countPending(env, contractId) };
}
const countPending = async (env: Env, contractId: string) => (await env.DB.prepare("SELECT COUNT(*) n FROM pending_projection WHERE contract_id = ?").bind(contractId).first<{ n: number }>())?.n ?? 0;

/** Pull new contract events, store them idempotently, queue every touched obligation/policy durably, then project the queue from chain state. */
export async function indexOnce(env: Env, chain: ChainClient, contractId: string, now = nowS(), pageSize = 200, maxPages = 5) {
  const w = chainWriter(env.DB, () => now);
  // 0. finish whatever a previous (possibly crashed) run left queued BEFORE reading new events
  await drainProjections(env, chain, contractId, now);
  const cur = await chainReader(env.DB).cursor(contractId);
  const latest = await chain.latestLedger();
  // a previously detected gap stays flagged until an operator resolves it: it is never cleared automatically
  let gap = !!cur?.gap_detected, newGap = false;
  let from: { ledger: number } | { cursor: string } = cur?.last_event_id ? { cursor: cur.last_event_id } : { ledger: cur ? cur.last_ledger : Math.max(1, latest - 1000) };
  let lastLedger = cur?.last_ledger ?? 0, lastId: string | null = cur?.last_event_id ?? null, total = 0, ledgerNow = latest;
  const touched = { obl: new Set<string>(), pol: new Set<string>() };
  for (let pageNo = 0; pageNo < maxPages; pageNo++) {
    let page;
    try { page = await chain.getEvents(contractId, from, pageSize); }
    catch (e) {
      if (!("cursor" in from) || !isCursorExpiredError(e)) throw e;   // temporary outage: retry next run, record nothing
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
    const enqueue = (kind: string, subject: string) => stmts.push(env.DB.prepare("INSERT OR IGNORE INTO pending_projection (contract_id, kind, subject, enqueued_at) VALUES (?,?,?,?)").bind(contractId, kind, subject, now));
    for (const e of page.events) {
      stmts.push(w.insertEvent({ event_id: e.id, contract_id: contractId, ledger: e.ledger, tx_hash: e.tx_hash, topic: e.topic, payload_json: JSON.stringify(e.payload) })); // idempotent on event_id
      const p = e.payload as any;
      if (p && typeof p === "object") {
        if (typeof p.id === "string" && HEX64.test(p.id)) { touched.obl.add(p.id); enqueue("obligation", p.id); }
        if (e.topic.startsWith("policy") && typeof p.owner === "string") { touched.pol.add(p.owner); enqueue("policy", p.owner); }
      }
      lastLedger = Math.max(lastLedger, e.ledger); lastId = e.id;
    }
    total += page.events.length;
    // The RPC scans a bounded window of ledgers per call. After a quiet period longer than that window a call returns no events but a cursor at the end of the
    // scanned range; without following it the indexer would stay stuck behind the first event it had stored. Follow it (no events were skipped: the range was scanned).
    if (!page.events.length && page.cursor && page.cursor !== lastId && !(("cursor" in from) && from.cursor === page.cursor)) {
      lastId = page.cursor; from = { cursor: page.cursor }; continue;
    }
    // events, the projection to-do list and the cursor advance in ONE atomic batch (chunked only if D1's statement cap forces it, with the cursor last),
    // so a crash at any point leaves either nothing, or events + to-do list recorded, never a cursor ahead of unrecorded work.
    if (page.events.length) {
      stmts.push(w.setCursor(contractId, lastLedger, lastId, gap));
      for (let i = 0; i < stmts.length; i += 80) await env.DB.batch(stmts.slice(i, i + 80));
      from = { cursor: lastId! };
    }
    if (page.events.length < pageSize) break;
  }
  // heartbeat only when nothing new was read; the event cursor itself is untouched
  if (!total) await env.DB.batch([w.setCursor(contractId, Math.max(lastLedger, Math.min(latest, ledgerNow)), lastId, gap)]);
  const drained = await drainProjections(env, chain, contractId, now);
  return { events: total, obligations: touched.obl.size, policies: touched.pol.size, gap, pending_projection: drained.pending };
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


async function storeEvidence(env: Env, ev: { tx_hash: string; ledger: number }, now: number) {
  await env.DB.prepare("INSERT OR IGNORE INTO tx_evidence (tx_hash, ledger, evidence_json, captured_at) VALUES (?,?,?,?)").bind(ev.tx_hash, ev.ledger, JSON.stringify(ev), now).run();
}

/** A batch can be settled by a transaction this system never recorded (another relayer, a participant submitting the signed plan themselves, or an
 *  attempt whose submission response was lost). Find the settling transaction from the indexed `batch_settled` event, then require the SAME
 *  execution binding as for our own attempts before the proposal is confirmed with that transaction. */
export async function adoptExternalSettlement(env: Env, chain: ChainClient, orgId: string, p: any, now = nowS()): Promise<"CONFIRMED" | "UNKNOWN" | "NONE"> {
  if (!p.batch_id || !p.plan_json) return "NONE";
  const contractId = env.CLEARING_CONTRACT_ID;
  const r = await chain.getReceipt(contractId, p.batch_id);
  if (!r) return "NONE";
  const rows = (await env.DB.prepare("SELECT tx_hash, payload_json FROM chain_events WHERE contract_id = ? AND topic = 'batch_settled' ORDER BY event_id DESC LIMIT 400").bind(contractId).all<any>()).results;
  const hit = rows.find((x) => { try { return JSON.parse(x.payload_json).batch_id === p.batch_id; } catch { return false; } });
  if (!hit) return "NONE";   // event not indexed yet: try again after the next indexer run
  const plan = planFromJson(JSON.parse(p.plan_json));
  const w = chainWriter(env.DB, () => now);
  const gross = plan.clearings.reduce((a, c) => a + c.amount, 0n).toString();
  const bound = r.cert_hash === p.cert_hash && r.snapshot_hash === plan.snapshot_hash && r.transfers_hash === plan.expected_transfers_hash && r.gross_discharge === gross && r.batch_id === plan.batch_id;
  const exec: { ok: boolean; unavailable?: boolean; checks: any[]; evidence?: any } = bound ? await chain.verifyExecution(contractId, env.SETTLEMENT_TOKEN_ID, hit.tx_hash, plan, r.ledger).catch(() => ({ ok: false, unavailable: true, checks: [] as any[] })) : { ok: false, unavailable: false, checks: [] as any[] };
  if (bound && !exec.ok && exec.unavailable) return "NONE";
  if (!bound || !exec.ok) { await env.DB.batch([w.recordDiscrepancy(contractId, "EXTERNAL_SETTLEMENT_NOT_BOUND", p.batch_id, { tx: hit.tx_hash }, { receipt: r, failed: exec.checks.filter((c: any) => !c.ok) })]); return "UNKNOWN"; }
  if (exec.evidence) await storeEvidence(env, exec.evidence, now);
  const attId = randomId("att");
  const repo = intentRepo(env.DB, orgId, () => now);
  await env.DB.prepare(`INSERT OR IGNORE INTO execution_attempts (org_id,id,proposal_id,idempotency_key,tx_hash,status,submitted_at,resolved_at) VALUES (?,?,?,?,?,'CONFIRMED',?,?)`).bind(orgId, attId, p.id, `external:${hit.tx_hash}`, hit.tx_hash, now, now).run();
  await env.DB.batch([w.upsertReceipt(contractId, { batch_id: r.batch_id, tx_hash: hit.tx_hash, ledger: r.ledger, gross_discharge: r.gross_discharge, cash_moved: r.cash_moved, snapshot_hash: r.snapshot_hash, cert_hash: r.cert_hash, transfers_hash: r.transfers_hash, receipt_json: JSON.stringify(r.raw) })]);
  const cur = await repo.getProposal(p.id);
  await w.confirmProposal(orgId, p.id, cur!.version, contractId, hit.tx_hash);
  return "CONFIRMED";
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
    // Causality: the receipt and the tx being in the same ledger is not enough. Decode the transaction itself and require that IT is the settle of
    // THIS plan (envelope, invocation, authorizations, token transfers and settlement events).
    let exec: { ok: boolean; unavailable?: boolean; checks: any[]; evidence?: any } = { ok: false, checks: [] };
    if (bound && plan) exec = await chain.verifyExecution(contractId, env.SETTLEMENT_TOKEN_ID, att.tx_hash, plan, r!.ledger).catch(() => ({ ok: false, unavailable: true, checks: [] }));
    if (bound && !exec.ok && exec.unavailable) return { status: p.status };   // evidence temporarily unavailable: stay in flight, never confirm, never fail
    if (!r || !bound || !exec.ok) {
      await env.DB.batch([w.recordDiscrepancy(contractId, bound ? "TX_NOT_THE_PLANNED_SETTLEMENT" : "TX_SUCCESS_WITHOUT_MATCHING_RECEIPT", att.tx_hash, p, bound ? { failed: exec.checks.filter((c: any) => !c.ok) } : r)]);
      await env.DB.prepare("UPDATE execution_attempts SET status='UNKNOWN' WHERE org_id=? AND id=?").bind(orgId, att.id).run();
      if (p.status === "SUBMITTING") await repo.transition(proposalId, p.version, "SUBMITTING", "UNKNOWN").catch(() => {});
      return { status: "UNKNOWN" as const };
    }
    if (exec.evidence) await storeEvidence(env, exec.evidence, now);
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
      const adopted = await adoptExternalSettlement(env, chain, orgId, p, now);
      if (adopted === "CONFIRMED") { await env.DB.prepare("UPDATE execution_attempts SET status='FAILED', error='superseded: batch settled by another transaction', resolved_at=? WHERE org_id=? AND id=?").bind(now, orgId, att.id).run(); return { status: "CONFIRMED" as const }; }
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
  // proposals still READY whose batch may already have been settled by someone else's submission
  const ready = (await env.DB.prepare(`SELECT org_id, id FROM proposals WHERE status = 'READY' AND batch_id IS NOT NULL ORDER BY updated_at DESC LIMIT ?`).bind(limit).all<any>()).results;
  for (const rp of ready) {
    const p = await intentRepo(env.DB, rp.org_id, () => now).getProposal(rp.id);
    if (p) { const a = await adoptExternalSettlement(env, chain, rp.org_id, p, now).catch(() => "NONE" as const); if (a !== "NONE") out[rp.id] = a; }
  }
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
