# Market validation

## Evidence available

- Repository materials describe supplier/distributor/buyer networks as a hypothesized initial segment (`docs/market/SUPPLIER_NETWORK_SCENARIOS.md`).
- There are no customer interviews, signed pilot commitments, customers, revenue, external beta results, or verified production users recorded in the acceptance matrix. This remains a hypothesis.
- Benchmarks use seeded synthetic graphs. They establish reproducibility of selected mathematical comparisons, not willingness to pay or market size.

## Narrow hypotheses to test

1. A platform/cooperative managing repeated invoices among the same members sees enough reciprocal obligations within a settlement window to justify integration.
2. Its treasury or operations lead can identify a measurable cost: cash reserved, settlement delay, failed/late payments, or reconciliation effort.
3. The operator can provide a legally authorized snapshot and obtain consent from every participant without disclosing unnecessary invoice detail.
4. A pilot can reconcile each on-chain discharge back to ERP/accounting records without changing invoice origin or replacing existing payment rails.

## Discovery plan (no outreach performed)

Prioritize buyer-led interviews with operators of distributor/dealer networks, procurement marketplaces, and closed B2B payment platforms, followed by treasury/accounting leads at several network members. Use the existing interview guide in `docs/beta/` as a starting point. Ask about actual last settlement windows, obligation overlap, payment rails, cash constraints, rejected/late invoices, fees, reconciliation steps, approval authority, privacy rules, and procurement/security requirements. Request anonymized aggregate data only after permission and legal review.

Pass criteria should be set before interviews: repeated linked obligations in a representative sample; demonstrated baseline cost; willing network operator and member consent; feasible integration path; credible reconciliation and legal/accounting treatment; and willingness to test. Record negative findings and avoid extrapolated TAM claims.

## Commercial hypothesis

Possible neutral business models to test are a hosted workflow/reconciliation subscription, platform integration/support fees, or optional managed operations. Protocol execution and verification should remain open and vendor-neutral. No pricing, revenue, demand, or customer commitment is validated.
