// Single source for scene timing, captions (burned in and exported as .srt) and the voice-over script.
export const FPS = 30;
export type Cue = { start: number; end: number; text: string };
export type Scene = { id: string; fig?: string; title: string; start: number; end: number };

export const LANDSCAPE_SCENES: Scene[] = [
  { id: "cold-open", fig: "Fig. 1", title: "Companies owe each other in circles.", start: 0, end: 12 },
  { id: "constraints", fig: "Fig. 2", title: "Each party's limits decide what can clear.", start: 12, end: 35 },
  { id: "certificate", fig: "Fig. 3", title: "The plan carries a checkable certificate.", start: 35, end: 55 },
  { id: "product", fig: "Fig. 4", title: "The live application.", start: 55, end: 90 },
  { id: "onchain", fig: "Fig. 6", title: "One atomic Soroban transaction.", start: 90, end: 115 },
  { id: "recovery", fig: "Fig. 7", title: "Refusal and recovery.", start: 115, end: 135 },
  { id: "result", fig: "Fig. 8", title: "Measured result, synthetic benchmark.", start: 135, end: 150 },
  { id: "end", title: "Clearing", start: 150, end: 160 },
];

export const LANDSCAPE_CUES: Cue[] = [
  { start: 0.6, end: 5.6, text: "Three companies owe each other in a circle: A owes B 100, B owes C 80, C owes A 60." },
  { start: 6.0, end: 11.5, text: "Each one is waiting for the others to pay first." },
  { start: 12.5, end: 17.8, text: "Each company also has limits. A can pay out at most 20." },
  { start: 18.2, end: 23.5, text: "B and C take part only if each receives at least 10." },
  { start: 24.0, end: 29.5, text: "Set-off cancels what offsets: 210 of the 240 owed is discharged, and only 20 moves as cash." },
  { start: 30.0, end: 34.6, text: "30 stays open, because clearing it would break a limit. Plain netting would need A to pay 40." },
  { start: 35.5, end: 41.5, text: "The plan carries a certificate: the solver's flows and the potentials that show no better plan exists." },
  { start: 42.0, end: 48.5, text: "An independently written checker rebuilds the network from the snapshot and checks every arc." },
  { start: 49.0, end: 54.5, text: "If any condition fails, the certificate is rejected." },
  { start: 55.5, end: 62.0, text: "This is the live app. Lower A's cap to 10 and no plan can meet every limit; the app says so, with a verified witness." },
  { start: 62.5, end: 74.6, text: "Raise it to 40 and everything clears with 40 in cash. Back at 20: 210 discharged, 20 moved." },
  { start: 75.3, end: 80.5, text: "In the lab, load a certificate and verify it: verified." },
  { start: 80.8, end: 85.0, text: "Then add one unit to the result and verify again." },
  { start: 85.3, end: 89.6, text: "The checker rejects it. This is the failure that should happen." },
  { start: 90.5, end: 97.0, text: "The flagship settled on Stellar Testnet in one Soroban transaction, read back from the chain." },
  { start: 97.5, end: 106.0, text: "On the explorer: one call to the Clearing contract, and inside it the two 10 USDC transfers." },
  { start: 106.5, end: 114.5, text: "Every affected party signed the same plan. Nothing moves unless all of them do." },
  { start: 115.5, end: 122.0, text: "Approvals expire. When this plan's window had passed, the API refused it: PLAN_EXPIRED." },
  { start: 122.5, end: 134.5, text: "A replacement plan was built, signed by all three parties, and settled." },
  { start: 135.5, end: 142.0, text: "On 718 synthetic networks with these limits, plain multilateral netting reached a lower weighted discharge in 307." },
  { start: 142.5, end: 149.5, text: "It tied in 411 and was never ahead. Where the outcome is equal, so is the cash." },
  { start: 150.5, end: 159.0, text: "Clearing. Stellar Testnet only, not audited. Try the judge path at clearing-web.vercel.app." },
];

export const VERTICAL_SCENES: Scene[] = [
  { id: "cold-open", fig: "Fig. 1", title: "Companies owe each other in circles.", start: 0, end: 8 },
  { id: "constraints", fig: "Fig. 2", title: "Limits decide what can clear.", start: 8, end: 23 },
  { id: "product", fig: "Fig. 4", title: "The live application.", start: 23, end: 38 },
  { id: "onchain", fig: "Fig. 6", title: "One atomic Soroban transaction.", start: 38, end: 48 },
  { id: "result", fig: "Fig. 8", title: "Synthetic benchmark.", start: 48, end: 54 },
  { id: "end", title: "Clearing", start: 54, end: 60 },
];

export const VERTICAL_CUES: Cue[] = [
  { start: 0.5, end: 7.5, text: "Three companies owe each other in a circle: 240 in total." },
  { start: 8.0, end: 14.5, text: "A can pay out at most 20. B and C each need to receive at least 10." },
  { start: 15.0, end: 22.5, text: "210 is discharged and only 20 moves as cash. 30 stays open; clearing it would break a limit." },
  { start: 23.0, end: 37.5, text: "Live app: change A's cap and the certified plan recomputes." },
  { start: 38.0, end: 47.5, text: "One atomic Soroban transaction on Testnet: two 10 USDC transfers, every party signed." },
  { start: 48.0, end: 53.5, text: "Plain netting reached a lower weighted discharge in 307 of 718 synthetic networks, and was never ahead." },
  { start: 54.0, end: 59.5, text: "Clearing · Stellar Testnet only · not audited · clearing-web.vercel.app" },
];

// Sound design events live in sound.json (ticks on discharges, a low swell on settlement); audio/make-sound.mjs synthesizes them.


