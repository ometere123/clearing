// Strict obligation CSV parser (browser-safe: no node imports).
// ---- CSV import: strict canonical decimals; refuses to guess.
export interface CsvObligation { ref: string; debtor: string; creditor: string; amount: string; weight: number; partial_allowed: boolean }
export function parseObligationCsv(text: string): { rows: CsvObligation[]; errors: { line: number; message: string }[] } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== "");
  const errors: { line: number; message: string }[] = []; const rows: CsvObligation[] = [];
  if (!lines.length) return { rows, errors: [{ line: 0, message: "empty file" }] };
  const head = lines[0]!.split(",").map((s) => s.trim().toLowerCase());
  const need = ["ref", "debtor", "creditor", "amount"];
  for (const n of need) if (!head.includes(n)) errors.push({ line: 1, message: `missing column ${n}` });
  if (errors.length) return { rows, errors };
  const col = (r: string[], n: string) => (r[head.indexOf(n)] ?? "").trim();
  const seen = new Set<string>();
  lines.slice(1).forEach((l, i) => {
    const ln = i + 2, r = l.split(",");
    const ref = col(r, "ref"), debtor = col(r, "debtor"), creditor = col(r, "creditor"), amount = col(r, "amount");
    const weightS = head.includes("weight") ? col(r, "weight") : "1", partialS = head.includes("partial") ? col(r, "partial").toLowerCase() : "true";
    if (!ref) return void errors.push({ line: ln, message: "ref required" });
    if (seen.has(`${creditor}|${ref}`)) return void errors.push({ line: ln, message: `duplicate ref ${ref} for creditor` });
    if (!/^G[A-Z2-7]{55}$/.test(debtor) || !/^G[A-Z2-7]{55}$/.test(creditor)) return void errors.push({ line: ln, message: "debtor/creditor must be Stellar G… addresses" });
    if (debtor === creditor) return void errors.push({ line: ln, message: "debtor and creditor are the same" });
    if (!/^(0|[1-9][0-9]{0,38})$/.test(amount) || amount === "0") return void errors.push({ line: ln, message: "amount must be a positive canonical integer in base units (no decimals/exponent)" });
    const weight = Number(weightS);
    if (!Number.isInteger(weight) || weight < 0 || weight > 1_000_000) return void errors.push({ line: ln, message: "weight must be an integer 0..1000000" });
    if (!["true", "false"].includes(partialS)) return void errors.push({ line: ln, message: "partial must be true|false" });
    seen.add(`${creditor}|${ref}`);
    rows.push({ ref, debtor, creditor, amount, weight, partial_allowed: partialS === "true" });
  });
  return { rows, errors };
}
