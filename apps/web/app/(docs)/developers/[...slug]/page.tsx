import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleView, RefPage } from "@/components/docs/ArticleView";
import { Endpoint, ContractRef, SdkRef, CliRef, ErrorsRef, TypesRef } from "@/components/docs/Reference";
import { Playground } from "@/components/docs/Playground";
import { VerifyPlayground } from "@/components/docs/VerifyPlayground";
import { article, articles, developersNav, readGenerated } from "@/lib/docs/content";
import snapshot from "../../../../content/fixtures/flagship-snapshot.json";
import result from "../../../../content/fixtures/flagship-result.json";

export const dynamicParams = false;
const SPECIAL = ["contract", "sdk", "cli", "errors", "types", "downloads", "playground", "verify", "deployment"];
export function generateStaticParams() {
  const api = readGenerated("api");
  return [...articles("developers").map((a) => ({ slug: [a.slug] })), ...SPECIAL.map((s) => ({ slug: [s] })), ...Object.keys(api.tags).map((t) => ({ slug: ["api", t.toLowerCase()] }))];
}
const TITLES: Record<string, string> = { contract: "Soroban contract", sdk: "SDK reference", cli: "CLI reference", errors: "Error codes", types: "Data schemas", downloads: "Downloads", playground: "API playground", verify: "Certificate verifier", deployment: "Deployment & evidence" };
export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  const { slug } = await params; if (slug[0] === "api") return { title: `${slug[1]![0]!.toUpperCase()}${slug[1]!.slice(1)} API` };
  const a = article("developers", slug[0]!); return { title: a?.title ?? TITLES[slug[0]!] ?? "Developers", description: a?.summary };
}
const root = { href: "/developers", title: "Developers" };
const Table = ({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) => <div className="table-wrap" tabIndex={0}><table><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>;

export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params; const nav = developersNav();
  if (slug[0] === "api" && slug[1]) {
    const api = readGenerated("api"); const tag = Object.keys(api.tags).find((t) => t.toLowerCase() === slug[1]); if (!tag) notFound();
    const eps = api.endpoints.filter((e: any) => e.tag === tag); const map = Object.fromEntries(api.errors.map(([c, s]: [string, number]) => [c, s]));
    return <RefPage title={`${tag} API`} summary={api.tags[tag]} nav={nav} root={root} toc={eps.map((e: any) => ({ id: e.id, text: `${e.method} ${e.path}`, depth: 2 }))}>
      <p className="label">Base URL <code>https://clearing-api.delealufejoel.workers.dev</code> (also reachable as <code>/v1/*</code> on the web app). All amounts are canonical decimal strings in token base units (7 decimals). {api.rateLimitNote}</p>
      {eps.map((e: any) => <Endpoint key={e.id} e={e} map={map} />)}
    </RefPage>;
  }
  const a = article("developers", slug[0]!);
  if (a && slug.length === 1) return <ArticleView a={a} nav={nav} root={root} />;
  switch (slug[0]) {
    case "contract": { const c = readGenerated("contract"); return <RefPage title="Soroban contract" summary="Every function, type, event and error of the Clearing contract, generated from the compiled contract spec." nav={nav} root={root} toc={[{ id: "functions", text: "Functions", depth: 2 }, { id: "types", text: "Types", depth: 2 }, { id: "events", text: "Events", depth: 2 }, { id: "contract-errors", text: "Contract errors", depth: 2 }]}><ContractRef c={c} /></RefPage>; }
    case "sdk": { const s = readGenerated("sdk"); return <RefPage title="SDK reference" summary="Public exports of @clearing-stellar/sdk and the packages it builds on, generated from the TypeScript declarations." nav={nav} root={root} toc={s.packages.map((p: any) => ({ id: p.package.replace(/[^a-z]+/g, "-"), text: p.package, depth: 2 }))}><div className="callout warn"><p><b>Not published to npm.</b> These are workspace packages in the repository. Install from source (see Quickstart); there is no registry package to <code>npm install</code>.</p></div><SdkRef s={s} /></RefPage>; }
    case "cli": return <RefPage title="CLI reference" summary="Every implemented command of the clearing CLI." nav={nav} root={root} toc={readGenerated("cli").commands.map((c: any) => ({ id: c.name, text: c.name, depth: 2 }))}><CliRef c={readGenerated("cli")} /></RefPage>;
    case "errors": return <RefPage title="Error codes" summary="The HTTP error envelope and every typed error code the API returns." nav={nav} root={root} toc={[{ id: "envelope", text: "Error envelope", depth: 2 }, { id: "codes", text: "HTTP API error codes", depth: 2 }]}><ErrorsRef api={readGenerated("api")} /><p className="label" style={{ marginTop: 16 }}>Contract-level errors (numeric codes 1–36) are listed on the <Link href="/developers/contract#contract-errors">contract page</Link>.</p></RefPage>;
    case "types": return <RefPage title="Data schemas" summary="Snapshot, result and proof-bundle types, extracted from the TypeScript source." nav={nav} root={root}><TypesRef t={readGenerated("types")} /></RefPage>;
    case "playground": { const api = readGenerated("api"); const eps = api.endpoints.map((e: any) => ({ id: e.id, tag: e.tag, method: e.method, path: e.path, summary: e.summary, auth: e.auth, role: e.role, idempotency: e.idempotency, pathParams: e.pathParams, query: e.query, example: e.capture?.request, notImplemented: e.notImplemented })); return <RefPage title="API playground" summary="Send real requests to the Clearing Testnet API. Public endpoints work immediately; stateful ones need your wallet session and explicit confirmation." nav={nav} root={root}><Playground endpoints={eps} /></RefPage>; }
    case "verify": return <RefPage title="Certificate verifier" summary="Check an optimality certificate with the independent TypeScript verifier, in your browser." nav={nav} root={root}><VerifyPlayground snapshot={snapshot} result={result} /></RefPage>;
    case "deployment": {
      const ev = readGenerated("evidence"); const d = ev.deployment;
      return <RefPage title="Deployment & evidence" summary="The pinned Testnet deployment and every recorded Testnet transaction." nav={nav} root={root}>
        <h2 id="deployment">Pinned deployment</h2>
        <Table head={["Item", "Value"]} rows={[["Network", <code key="n">{d.passphrase}</code>], ["Clearing contract", <a key="c" href={`https://stellar.expert/explorer/testnet/contract/${d.contract_id}`}><code>{d.contract_id}</code></a>], ["Settlement token (CLRUSD SAC)", <code key="t">{d.settlement_token_contract}</code>], ["Contract WASM sha256", <code key="w">{d.wasm_sha256}</code>], ["Deploy transaction", <a key="dt" href={`https://stellar.expert/explorer/testnet/tx/${d.deploy_tx}`}><code>{d.deploy_tx}</code></a>], ["Soroban RPC", <code key="r">https://soroban-testnet.stellar.org</code>], ["API", <code key="a">https://clearing-api.delealufejoel.workers.dev</code>]]} />
        <p className="label">The web app pins these values at build time and refuses to sign if the API or the deployed contract code disagrees. Live release ids: <a href="/v1/health">/v1/health</a> and <a href="/release">/release</a>.</p>
        <h2 id="evidence">Testnet evidence ({ev.scenarios.length} scenarios)</h2>
        <p className="label">Each row links to genuine Stellar Testnet transactions recorded by <code>scripts/evidence-scenarios.ts</code>. Failed-by-design scenarios (tamper, replay, stale) record the rejection reason; a simulation rejection is distinct from a submitted-and-failed transaction.</p>
        <Table head={["Scenario", "Result", "Observed", "Transactions"]} rows={ev.scenarios.map((s: any) => [<><b>{s.id}</b> {s.title}</>, <span key="p" className={`chip ${s.pass ? "ok" : "err"}`}>{s.pass ? "PASS" : "FAIL"}</span>, s.observed, s.txs.length ? s.txs.slice(0, 4).map((t: any, i: number) => <span key={t.hash}>{i ? " · " : ""}<a href={t.url}>{t.label}</a></span>) : "n/a"])} />
      </RefPage>;
    }
    case "downloads": return <RefPage title="Downloads" summary="Machine-readable specifications, reference fixtures and runnable integration examples. Regenerated from the code on every release." nav={nav} root={root}>
      <Table head={["File", "What it is"]} rows={[["openapi.json", "OpenAPI 3.1 for all HTTP endpoints, generated from the server's validation schemas"], ["contract-spec.json", "Soroban contract functions, types, events and errors from the compiled spec"], ["flagship-snapshot.json", "Real Testnet snapshot (A→B 100, B→C 80, C→A 60)"], ["flagship-result.json", "Its optimal result with certificate"], ["bundle-flagship-clrusd.json", "Proof bundle v2 of the flagship settlement (CLRUSD)"], ["bundle-flagship-usdc.json", "Proof bundle v2 of the flagship settlement (Circle Testnet USDC)"], ["deployment-testnet.json", "Pinned Testnet deployment manifest"]].map(([f, d]) => [<a key={f} href={`/spec/${f}`} download>{f}</a>, d])} />
      <h2 id="examples">Runnable examples</h2>
      <Table head={["File", "Language", "Run"]} rows={[["solve-and-verify.mjs", "JavaScript", "node solve-and-verify.mjs"], ["frontier.mjs", "JavaScript", "node frontier.mjs"], ["verify_certificate.py", "Python 3 + requests", "python verify_certificate.py"], ["wallet-login.mjs", "JavaScript + @stellar/stellar-sdk", "TESTNET_SECRET=S… node wallet-login.mjs"]].map(([f, l, r]) => [<a key={f} href={`/spec/examples/${f}`} download>{f}</a>, l, <code key="r">{r}</code>])} />
      <p className="label">The first three call only public endpoints. <code>wallet-login.mjs</code> signs the login challenge with a Testnet key you supply in your own shell; never use a key that controls real funds.</p>
    </RefPage>;
  }
  notFound();
}
