// Single source for scene timing, captions (burned in and exported as .srt) and the voice-over script.
export const FPS = 30;
export type Cue = { start: number; end: number; text: string };
export type Scene = { id: string; fig?: string; title: string; start: number; end: number };

export const LANDSCAPE_SCENES: Scene[] = [
  { id: "cold-open", fig: "Fig. 1", title: "Companies owe each other in circles.", start: 0, end: 13.5 },
  { id: "constraints", fig: "Fig. 2", title: "Each party's limits decide what can clear.", start: 13.5, end: 40 },
  { id: "certificate", fig: "Fig. 3", title: "The plan carries a checkable certificate.", start: 40, end: 59 },
  { id: "product", fig: "Fig. 4", title: "The live application.", start: 59, end: 94 },
  { id: "onchain", fig: "Fig. 6", title: "One atomic Soroban transaction.", start: 94, end: 117 },
  { id: "recovery", fig: "Fig. 7", title: "Refusal and recovery.", start: 117, end: 133 },
  { id: "result", fig: "Fig. 8", title: "Measured result, synthetic benchmark.", start: 133, end: 150 },
  { id: "end", title: "Clearing", start: 150, end: 160 },
];

export const LANDSCAPE_CUES: Cue[] = [
  { start: 0.3, end: 9.56, text: "Three companies owe each other in a circle: A owes B 100, B owes C 80, C owes A 60." },
  { start: 9.71, end: 13.4, text: "Each one is waiting for the others to pay first." },
  { start: 13.8, end: 18.39, text: "Each company also has limits. A can pay out at most 20." },
  { start: 18.54, end: 23.6, text: "B and C take part only if each receives at least 10." },
  { start: 23.75, end: 31.9, text: "Set-off cancels what offsets: 210 of the 240 owed is discharged, and only 20 moves as cash." },
  { start: 32.05, end: 39.9, text: "30 stays open, because clearing it would break a limit. Plain netting would need A to pay 40." },
  { start: 40.5, end: 47.99, text: "The plan carries a certificate: the solver's flows and the potentials that show no better plan exists." },
  { start: 48.14, end: 54.64, text: "An independently written checker rebuilds the network from the snapshot and checks every arc." },
  { start: 54.79, end: 58.78, text: "If any condition fails, the certificate is rejected." },
  { start: 59.5, end: 69.03, text: "This is the live app. Lower A's cap to 10 and no plan can meet every limit; the app says so, with a verified witness." },
  { start: 69.18, end: 77.92, text: "Raise it to 40 and everything clears with 40 in cash. Back at 20: 210 discharged, 20 moved." },
  { start: 79.3, end: 84.07, text: "In the lab, load a certificate and verify it: verified." },
  { start: 84.8, end: 88.42, text: "Then add one unit to the result and verify again." },
  { start: 89.3, end: 93.66, text: "The checker rejects it. This is the failure that should happen." },
  { start: 94.5, end: 101.57, text: "The flagship settled on Stellar Testnet in one Soroban transaction, read back from the chain." },
  { start: 101.72, end: 109.58, text: "On the explorer: one call to the Clearing contract, and inside it the two 10 USDC transfers." },
  { start: 110.5, end: 116.63, text: "Every affected party signed the same plan. Nothing moves unless all of them do." },
  { start: 117.5, end: 125.36, text: "Approvals expire. When this plan's window had passed, the API refused it: PLAN_EXPIRED." },
  { start: 125.51, end: 130.91, text: "A replacement plan was built, signed by all three parties, and settled." },
  { start: 133.3, end: 142.74, text: "On 718 synthetic networks with these limits, plain multilateral netting reached a lower weighted discharge in 307." },
  { start: 142.89, end: 149.9, text: "It tied in 411 and was never ahead. Where the outcome is equal, so is the cash." },
  { start: 150.5, end: 158.43, text: "Clearing, live on Stellar Testnet. Try the judge path at clearing-web.vercel.app." },
];

export const VERTICAL_SCENES: Scene[] = [
  { id: "cold-open", fig: "Fig. 1", title: "Companies owe each other in circles.", start: 0, end: 8 },
  { id: "constraints", fig: "Fig. 2", title: "Limits decide what can clear.", start: 8, end: 23 },
  { id: "product", fig: "Fig. 4", title: "The live application.", start: 23, end: 34 },
  { id: "onchain", fig: "Fig. 6", title: "One atomic Soroban transaction.", start: 34, end: 44 },
  { id: "result", fig: "Fig. 8", title: "Synthetic benchmark.", start: 44, end: 53 },
  { id: "end", title: "Clearing", start: 53, end: 60 },
];

export const VERTICAL_CUES: Cue[] = [
  { start: 0.5, end: 5.98, text: "Three companies owe each other in a circle: 240 in total." },
  { start: 8.3, end: 14.69, text: "A can pay out at most 20. B and C each need to receive at least 10." },
  { start: 14.84, end: 22.9, text: "210 is discharged and only 20 moves as cash. 30 stays open; clearing it would break a limit." },
  { start: 23.3, end: 28.13, text: "Live app: change A's cap and the certified plan recomputes." },
  { start: 34.3, end: 42.34, text: "One atomic Soroban transaction on Testnet: two 10 USDC transfers, every party signed." },
  { start: 44.3, end: 52.9, text: "Plain netting reached a lower weighted discharge in 307 of 718 synthetic networks, and was never ahead." },
  { start: 53.3, end: 59.72, text: "Clearing, live on Stellar Testnet: clearing-web.vercel.app." },
];

// Sound design events live in sound.json (ticks on discharges, a low swell on settlement); audio/make-sound.mjs synthesizes them.


