#!/usr/bin/env bash
# Local release verification. Runs the checks against the CURRENT checkout and writes
# evidence/local-verification/<sha>.json with commands, exit codes and the commit.
# These are LOCAL results; they are never GitHub Actions results.
# Usage: scripts/verify-local.sh [quick|full]   (full adds web build, browser tests, localnet integration)
set -uo pipefail
cd "$(dirname "$0")/.."
MODE=${1:-quick}
SHA=$(git rev-parse HEAD); DIRTY=$(git status --porcelain | wc -l)
OUT=evidence/local-verification; mkdir -p "$OUT"
REC=$(mktemp); : > "$REC"
FAIL=0
STEP_RC=0
CONTAINER_NAME=""
docker_cmd() {
  env -u DOCKER_HOST -u DOCKER_CONTEXT -u DOCKER_TLS -u DOCKER_TLS_VERIFY -u DOCKER_CERT_PATH \
    docker --host=unix:///run/codex-docker/docker.sock "$@"
}
cleanup() {
  if [ -n "$CONTAINER_NAME" ]; then docker_cmd rm -f "$CONTAINER_NAME" >/dev/null 2>&1 || true; fi
}
trap cleanup EXIT
step() { # name, command...
  local name=$1; shift
  local t0=$SECONDS; echo "== $name"
  if "$@" > "$REC.log" 2>&1; then rc=0; else rc=$?; FAIL=1; tail -20 "$REC.log"; fi
  STEP_RC=$rc
  printf '%s\t%s\t%s\t%s\n' "$name" "$*" "$rc" "$((SECONDS-t0))" >> "$REC"
}
run_localnet_integration() {
  local port url response ready=0
  CONTAINER_NAME="clearing-verify-$$-$RANDOM"
  docker_cmd run -d --name "$CONTAINER_NAME" --label clearing.local-verification=true \
    -p 127.0.0.1::8000 stellar/quickstart:latest --local --enable rpc,lab --limits unlimited >/dev/null
  port=$(docker_cmd port "$CONTAINER_NAME" 8000/tcp | sed -n '1s/.*:\([0-9][0-9]*\)$/\1/p')
  if [ -z "$port" ]; then echo "could not resolve the disposable Quickstart host port" >&2; return 1; fi
  url="http://127.0.0.1:$port"
  for _ in $(seq 1 90); do
    response=$(curl -sS --max-time 3 -H 'content-type: application/json' \
      --data '{"jsonrpc":"2.0","id":1,"method":"getHealth"}' "$url/rpc" 2>/dev/null || true)
    if printf '%s' "$response" | grep -q 'healthy'; then ready=1; break; fi
    sleep 2
  done
  if [ "$ready" -ne 1 ]; then
    echo "Quickstart did not become healthy at $url/rpc" >&2
    docker_cmd logs --tail=60 "$CONTAINER_NAME" >&2
    return 1
  fi
  echo "Quickstart ready on an ephemeral loopback port"
  STELLAR_LOCALNET_URL="$url" pnpm exec tsx scripts/integration.ts
}
step workflow-lint python3 -c "import yaml,glob;[yaml.safe_load(open(f)) for f in glob.glob('.github/workflows/*.yml')]"
step no-legacy-db scripts/check-no-legacy-db.sh
step rust-fmt cargo fmt --all -- --check
step rust-clippy cargo clippy --workspace --all-targets --release --locked -- -D warnings
step rust-test cargo test --workspace --profile ci --locked
step native-solver cargo build --release -p clearing-optimizer --locked
W=packages/optimizer/clearing_optimizer.wasm; COMMITTED=$(sha256sum "$W" | cut -d' ' -f1)
step solver-wasm bash scripts/build-solver-wasm.sh
# Informational: a local toolchain may produce different WASM bytes than the pinned CI build. The committed artifact is restored
# so local runs never alter tracked release files; the reproducibility gate is the release workflow's.
LOCALHASH=$(sha256sum "$W" | cut -d' ' -f1)
echo "wasm committed=$COMMITTED local=$LOCALHASH"
step ts-typecheck pnpm typecheck
step ts-test pnpm test
step docs-check pnpm docs:check
step benchmark-smoke bash -c 'pnpm exec tsx scripts/benchmark.ts > /dev/null'
if [ "$MODE" = full ]; then
  step web-build env CLEARING_API_ORIGIN=https://clearing-api.delealufejoel.workers.dev pnpm --filter @clearing/web build
  step no-test-signer-in-bundle bash -c "! grep -rl '__clr""Sign' apps/web/.next"
  CLEARING_API_ORIGIN=https://clearing-api.delealufejoel.workers.dev pnpm --filter @clearing/web exec next start -p 3100 > "$REC.web" 2>&1 &
  WEBPID=$!; timeout 60 bash -c 'until curl -sf localhost:3100 >/dev/null; do sleep 1; done'
  step a11y node apps/web/qa/a11y.cjs
  step docs-ui node apps/web/qa/docs-ui.cjs
  step playground-mutation node apps/web/qa/playground-mutation.cjs
  kill $WEBPID 2>/dev/null
  step contract-build stellar contract build --package clearing
  if docker_cmd info >/dev/null 2>&1; then step localnet-integration run_localnet_integration
  else echo "== localnet-integration SKIPPED (no Docker here; the CI localnet job runs it)"; printf '%s\t%s\t%s\t%s\n' "localnet-integration-SKIPPED-no-docker" "-" "0" "0" >> "$REC"; fi
  PK=$(mktemp -d); for n in schema verifier optimizer stellar sdk cli baselines; do (cd packages/$n && pnpm pack --pack-destination "$PK" >/dev/null 2>&1); done
  step archive-validation node scripts/validate-archives.mjs "$PK"
  V=$(node -p 'require("./packages/sdk/package.json").version')
  step smoke-install node scripts/smoke-install.mjs "$PK" "$V"
fi
git checkout -- packages/optimizer apps/api/src/solver benchmarks 2>/dev/null || true
cp packages/optimizer/clearing_optimizer.wasm apps/api/src/solver/clearing_optimizer.wasm 2>/dev/null || true
python3 - "$REC" "$SHA" "$DIRTY" "$MODE" "$OUT" <<'PY'
import sys,json,datetime
rec,sha,dirty,mode,out=sys.argv[1:]
steps=[dict(zip(("name","command","exit","seconds"),l.rstrip("\n").split("\t"))) for l in open(rec)]
for s in steps: s["exit"]=int(s["exit"]); s["seconds"]=int(s["seconds"])
d={"kind":"LOCAL verification (not GitHub Actions)","commit":sha,"dirty_files":int(dirty),"mode":mode,
   "at":datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None).isoformat()+"Z","passed":all(s["exit"]==0 for s in steps),"steps":steps}
json.dump(d,open(f"{out}/{sha[:12]}-{mode}.json","w"),indent=1); print("passed" if d["passed"] else "FAILED",sha[:12])
PY
exit $FAIL
