# Customer-discovery instrument (not yet run)

**Status: no interviews have been conducted.** This file is the instrument only. No finding, quote, customer, pilot or willingness-to-pay figure in this repository comes from a real conversation. Do not cite results from it until the log in `INTERVIEW_LOG.template.md` has real, consented entries.

## Who to talk to
Owners, finance leads or accountants in **supplier/distributor networks** with repeated mutual obligations (wholesalers and retailers, subcontracting chains, cooperatives, trade-association members), plus business-association coordinators and treasury/payments operators. Aim for 15 conversations; stop early only when answers repeat.

## Consent and handling
Ask permission before recording or note-taking; record only first name + role + company type unless they agree otherwise; never request bank credentials, wallet keys or invoices; let them skip any question; delete on request.

## Questions (30 minutes)
1. Walk me through the last time two or three of your counterparties owed each other money. What happened?
2. How many open payables / receivables do you have with your top 5 counterparties right now? How often do they offset each other, and who does that today?
3. How do you decide which invoice to pay first when cash is short? Who decides? What rules (priority, due date, relationship)?
4. What is your minimum cash buffer? Would you let a system pay out of your account at all, and under what limits?
5. How long does reconciliation take each month, and what does a dispute cost you?
6. How do you settle today (bank transfer, mobile money, stablecoin, cash)? Any cross-border legs?
7. What would you need to see before accepting a netted payment plan you didn't compute yourself?
8. Who must approve a payment in your company? Could they sign with a wallet?
9. What would make you refuse to use this?
10. What do you pay today for reconciliation / payment tooling? What would be a reasonable price for a tool that cleared X% of your volume? (Ask for ranges, not agreement.)

## Scenario card shown to the interviewee
A supplier network of 8–12 firms with 25–60 open invoices; three firms hold low cash; one is owed a lot by a firm that is itself waiting to be paid. Show the Judge Lab result (`/lab`) for a *synthetic* network and ask what is missing/unbelievable. Clearly say it is synthetic.

## Signals we will count (only from real interviews)
Number of networks with ≥3 mutually-indebted parties; share with cycles or paths; current manual effort (hours/month); stated willingness to let a cap-limited, signature-gated system settle; objections. Report counts with n, never percentages of an invented base.

## What would disprove the thesis
Obligations are almost always one-way; parties refuse to disclose obligations to a shared system; offset is already done in-house at near-zero cost; nobody will sign on-chain.
