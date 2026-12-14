// Request examples are derived from the endpoint registry and a REAL captured exchange, never written by hand.
export const API_BASE = "https://clearing-api.delealufejoel.workers.dev";
export type Lang = "curl" | "typescript" | "javascript" | "python";
export const LANGS: { id: Lang; label: string; hl: string }[] = [{ id: "curl", label: "cURL", hl: "bash" }, { id: "typescript", label: "TypeScript", hl: "ts" }, { id: "javascript", label: "JavaScript", hl: "ts" }, { id: "python", label: "Python", hl: "python" }];

interface E { id: string; method: string; path: string; auth: string; idempotency: string; sdk?: string; query?: { name: string }[]; pathParams?: Record<string, string> }
const fill = (e: E, cap: any) => {
  let p = cap?.path ?? e.path; 
  if (!cap) for (const k of Object.keys(e.pathParams ?? {})) p = p.replace(`:${k}`, `<${k}>`);
  return p as string;
};
const compact = (v: unknown) => JSON.stringify(v);
const pretty = (v: unknown, pad: string) => JSON.stringify(v, null, 2).split("\n").join("\n" + pad);

export function examples(e: E, cap: any | null): Record<Lang, string> {
  const path = fill(e, cap); const hasBody = e.method !== "GET" && e.method !== "DELETE" && cap?.request !== undefined;
  const session = e.auth !== "none"; const mut = e.method !== "GET";
  const idem = e.idempotency === "required" ? (cap?.idempotency_key ?? "docs-example-0001") : null;
  const body = hasBody ? cap.request : undefined;
  // curl
  const c: string[] = [`curl -sS -X ${e.method} '${API_BASE}${path}'`];
  if (session) c.push(`  -b cookies.txt`);
  if (session && mut) c.push(`  -H 'x-csrf-token: '"$CSRF"`);
  if (idem) c.push(`  -H 'Idempotency-Key: ${idem}'`);
  if (hasBody) { c.push(`  -H 'content-type: application/json'`); c.push(`  -d '${compact(body).replace(/'/g, "'\\''")}'`); }
  const curl = (session ? `# 1) sign in once: POST /v1/session/challenge, sign, POST /v1/session/verify -c cookies.txt (see Authentication)\n# 2) export CSRF=<csrf_token from /v1/session/verify>\n` : "") + c.join(" \\\n");
  // fetch helper shared by ts/js
  const headers: string[] = [];
  if (hasBody) headers.push(`"content-type": "application/json"`);
  if (session && mut) headers.push(`"x-csrf-token": csrfToken`);
  if (idem) headers.push(`"idempotency-key": "${idem}"`);
  const init = [`method: "${e.method}"`, ...(headers.length ? [`headers: { ${headers.join(", ")} }`] : []), ...(session ? [`credentials: "include"`] : []), ...(hasBody ? [`body: JSON.stringify(${pretty(body, "      ")})`] : [])];
  const fetchBlock = (ts: boolean) => `${session && mut ? `// csrfToken comes from POST /v1/session/verify\n${ts ? "declare const csrfToken: string;\n" : ""}` : ""}const res = await fetch("${API_BASE}${path}", {\n  ${init.join(",\n  ")},\n});\nconst data${ts ? ": unknown" : ""} = await res.json();\nif (!res.ok) throw new Error(\`\${res.status} \${JSON.stringify(data)}\`);\nconsole.log(data);`;
  let typescript = fetchBlock(true);
  if (e.sdk && !session) {
    const m = e.sdk.split(" / ")[0]!.replace("ClearingClient.", "");
    const args = m === "solve" || m === "verifyCertificate" ? "snapshot" : m === "verifyReceipt" ? "batchId" : m === "frontier" ? "snapshot, party, caps" : m === "receipt" ? "batchId" : m === "events" ? '"", 50' : m === "obligations" ? "party" : "";
    typescript = `import { ClearingClient } from "@clearing-stellar/sdk";\n\nconst client = new ClearingClient({ baseUrl: "${API_BASE}" });\n${args.includes("snapshot") ? "// snapshot: see the flagship fixture in /developers/downloads\n" : ""}const out = await client.${m}(${args});\nconsole.log(out);`;
  }
  const javascript = fetchBlock(false);
  // python
  const ph: string[] = []; if (session && mut) ph.push(`"x-csrf-token": csrf_token`); if (idem) ph.push(`"Idempotency-Key": "${idem}"`);
  const py = `import requests\n\n${session ? "s = requests.Session()  # keep the cookie from /v1/session/verify\n" : ""}${session && mut ? "# csrf_token comes from POST /v1/session/verify\n" : ""}r = ${session ? "s" : "requests"}.request(\n    "${e.method}", "${API_BASE}${path}"${ph.length ? `,\n    headers={${ph.join(", ")}}` : ""}${hasBody ? `,\n    json=${pretty(body, "    ").replace(/\btrue\b/g, "True").replace(/\bfalse\b/g, "False").replace(/\bnull\b/g, "None")}` : ""},\n    timeout=30,\n)\nr.raise_for_status()\nprint(r.json())`;
  return { curl, typescript, javascript, python: py };
}
