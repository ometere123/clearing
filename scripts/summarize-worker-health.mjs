#!/usr/bin/env node
// Summarize a JSONL produced by worker-health-monitor.mjs. Exit 2 while the
// requested observation is incomplete so a partial run cannot be called a pass.
import { readFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.error('usage: node scripts/summarize-worker-health.mjs <monitor.jsonl>');
  process.exit(64);
}

const lines = readFileSync(file, 'utf8').split(/\r?\n/u).filter(Boolean);
const records = lines.map((line, index) => {
  try { return JSON.parse(line); }
  catch { throw new Error(`invalid JSON on line ${index + 1}`); }
});
const start = records.find((row) => row.kind === 'monitor_start');
if (!start || !Number.isFinite(Date.parse(start.started_at)) || !Number.isFinite(start.duration_ms) || !Number.isFinite(start.interval_ms)) {
  throw new Error('monitor_start record with valid timing fields is required');
}
const samples = records.filter((row) => row.kind === 'sample').sort((a, b) => Date.parse(a.sampled_at) - Date.parse(b.sampled_at));
const end = records.findLast((row) => row.kind === 'monitor_end') ?? null;
const startedAt = Date.parse(start.started_at);
const expectedEnd = startedAt + start.duration_ms;
const expectedSamples = Math.ceil(start.duration_ms / start.interval_ms);
const at = (row) => Date.parse(row.sampled_at);
const pct = (values, p) => {
  if (!values.length) return null;
  const ordered = [...values].sort((a, b) => a - b);
  return ordered[Math.max(0, Math.ceil(p * ordered.length) - 1)];
};
const latency = samples.map((row) => row.latency_ms).filter(Number.isFinite);
const lag = samples.map((row) => row.indexer?.lag_ledgers).filter(Number.isFinite);
const failed = samples.filter((row) => row.http_status !== 200 || row.status !== 'ok' || row.rpc_ok !== true).length;
const indexGaps = samples.filter((row) => row.indexer?.gap_detected === true).length;
const gaps = [];
for (let i = 1; i < samples.length; i++) {
  const gap = at(samples[i]) - at(samples[i - 1]);
  if (gap > start.interval_ms * 1.5) gaps.push({ from: samples[i - 1].sampled_at, to: samples[i].sampled_at, gap_ms: gap });
}
const actualEnd = end ? Date.parse(end.ended_at) : null;
const complete = end?.reason === 'duration_elapsed' && actualEnd >= expectedEnd && samples.length >= expectedSamples && gaps.length === 0;
const summary = {
  file,
  complete,
  monitor: { started_at: start.started_at, intended_end_at: new Date(expectedEnd).toISOString(), ended_at: end?.ended_at ?? null, end_reason: end?.reason ?? null, interval_ms: start.interval_ms, duration_ms: start.duration_ms, expected_samples: expectedSamples, samples: samples.length },
  health: { failed_samples: failed, indexer_gap_samples: indexGaps, sampling_gaps: gaps, latency_ms: { p50: pct(latency, 0.5), p95: pct(latency, 0.95), p99: pct(latency, 0.99), max: latency.length ? Math.max(...latency) : null }, indexer_lag_ledgers: { p50: pct(lag, 0.5), p95: pct(lag, 0.95), p99: pct(lag, 0.99), max: lag.length ? Math.max(...lag) : null } },
  interpretation: 'This monitor records public health, RPC/indexer status and response latency. It does not measure scheduled Worker CPU or D1 queue depth; join it with Cloudflare scheduled invocation analytics and read-only D1 cursor/queue snapshots before a capacity conclusion.',
};
console.log(JSON.stringify(summary, null, 2));
if (!complete) process.exitCode = 2;
