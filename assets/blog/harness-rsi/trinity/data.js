// The Trinity Research Team, arXiv:2610.36077v1, CC BY 4.0.
// Data and level previews adapted from https://arxiv.org/html/2610.36077v1
// using https://github.com/trinity-rsi/trinity-rsi.github.io/tree/00c4f6ab3578e2c379179ad36b9f7dd954867178/src
// License: https://creativecommons.org/licenses/by/4.0/
// Fig. 12 lists module ownership. Appendix E.2 records one event per round.
// A repeated ID is a revision. M29 occurs in the final tree only.
// Table 8 rows are [label, 1 if unseen, scores for H0 through H4].
const nodes = {
  c: {
    name: "Gate Planning & Reachability",
    modules: [7,8],
    events: [7,7,8,7],
    benchmarks: [
      ["PuzzleScript",0,[66.7,77.8,77.8,77.8,77.8]],
      ["DiG-bench",1,[32.5,33.3,34.2,35.1,36.8]],
      ["Chess Tactics",0,[66.7,92.6,96.3,96.3,100]],
      ["MiniHack Boxoban",1,[0,10,20,20,30]],
      ["MiniHack Maze",1,[55,80,80,80,85]]
    ],
  },
  cd: {
    name: "Value & Goal Commitment",
    modules: [12,13,14],
    events: [12,13,14,14],
    benchmarks: [
      ["WCA Cube",0,[13.3,51.1,80,80,80]],
      ["ALE-Bench",1,[81.3,85.4,86.4,87.4,91.9]],
      ["Saboteur",0,[55.6,77.8,77.8,77.8,77.8]],
      ["The Long Dark",0,[77.8,88.9,88.9,88.9,88.9]]
    ],
  },
  cda: {
    name: "Execution & Revision Memory",
    modules: [15,16],
    events: [15,15,16,15],
    benchmarks: [
      ["puzz.link",0,[33.3,44.4,44.4,44.4,44.4]],
      ["BuildArena",1,[73.3,93.3,95.6,95.6,97.8]],
      ["NetHack",1,[2.2,3,3,3,4]]
    ],
  },
  ca: {
    name: "Identity, Order & Memory",
    modules: [9,10,11],
    events: [10,9,11,9],
    benchmarks: [
      ["Master Keying",0,[45.5,84.8,84.8,84.8,84.8]],
      ["AdaPlanBench",0,[22.2,70.4,74.1,74.1,74.1]],
      ["Memory Maze",0,[0,11.1,11.1,11.1,11.1]],
      ["PHYRE",1,[42,82,86,86,90]],
      ["Pooltool",0,[33.3,66.7,66.7,66.7,66.7]],
      ["TextQuests",0,[0,11.1,11.1,11.1,22.2]],
      ["Crafter",1,[51,56,57,58,60]]
    ],
  },
  d: {
    name: "Evidence-Gated Commitment",
    modules: [17,18,29],
    events: [17,17,18,17],
    benchmarks: [
      ["Pencil Puzzle",1,[20,26.7,26.7,26.7,30]],
      ["PInVerify",0,[66.7,88.9,93.3,93.3,93.3]],
      ["Euro NCAP AEB",0,[66.7,77.8,88.9,88.9,88.9]],
      ["Among Us",0,[11.1,48.1,63,63,63]],
      ["Coup",1,[45,57.5,57.5,65,65]],
      ["GLEE Persuasion",0,[33.3,63,63,63,63]]
    ],
  },
  da: {
    name: "Exploration & Routing",
    modules: [19,20,21],
    events: [19,20,21,19],
    benchmarks: [
      ["ARC-AGI-3",0,[22.4,41,45.9,50.3,53.6]],
      ["SOON (sim.)",0,[0,20,20,80,80]],
      ["SOON (robot)",1,[0,20,20,60,60]],
      ["Micromouse",0,[55.6,66.7,66.7,77.8,77.8]],
      ["CaP-X (sim.)",0,[10,20,30,40,60]],
      ["CaP-X (robot)",1,[0,20,20,40,60]],
      ["Heads-Up NLHE",1,[60,80,80,80,85]]
    ],
  },
  db: {
    name: "Hypothesis Tracking & Probing",
    modules: [22,23],
    events: [22,23,22,22],
    benchmarks: [
      ["WILT",0,[80,94.2,94.2,94.2,94.2]],
      ["Eleusis",0,[43.3,82.2,81.1,81.1,81.1]],
      ["Mastermind",0,[53.3,88.9,88.9,88.9,88.9]],
      ["SciGym",1,[25.4,45.2,47.6,50,57.1]]
    ],
  },
  a: {
    name: "Evidence & Inspection",
    modules: [1,2,3],
    events: [1,2,3,1],
    benchmarks: [
      ["BoxingGym",0,[60,80,84.4,84.4,84.4]],
      ["DiscoverPhysics",0,[40,70,73.3,73.3,73.3]],
      ["Pallet Rack",0,[0,29.6,37,37,59.3]],
      ["ActiView",1,[73.5,93.7,94.6,95.7,97.4]]
    ],
  },
  b: {
    name: "Signaling & Counterpart Decisions",
    modules: [4,5,6],
    events: [6,4,5,6],
    benchmarks: [
      ["Entity Deduction",1,[64.5,95,95,94.5,95]],
      ["Codenames",0,[33.3,66.7,81.5,81.5,81.5]],
      ["Hanabi",1,[0,5,10,15,20]],
      ["Colonel Blotto",0,[55.6,85.2,85.2,85.2,88.9]]
    ],
  },
  e: {
    name: "Video Evidence Acquisition",
    modules: [24,25,26],
    events: [25,24,26,24],
    benchmarks: [],
  },
  ef: {
    name: "Video Events & Frame Association",
    modules: [27,28],
    events: [28,27,27,27],
    benchmarks: [
      ["Video-Index",0,[47.9,87.5,87.5,88.9,89.4]],
      ["Video-MME-v2",1,[48.4,77.4,79.5,80,80]]
    ],
  },
};

const moduleNames = {
  1: "Object Evidence Ledger and Rule Classification",
  2: "Complete Inspection Coverage and Report Reconciliation",
  3: "Identity Binding Across Reversed Views",
  4: "Parity Reversal and Two-Period Signal Selection",
  5: "Contingent Policy Search with Endogenous Signals",
  6: "Opponent Inference, Allocation Scoring and Archive Value",
  7: "Joint Gate Planning, Proposal Validation and Milestone Scheduling",
  8: "Return Reachability Under Asymmetric Gates",
  9: "Relational Orders, Identity Binding and Position Transforms",
  10: "Sealed Observation Archives and Unordered Collection Tours",
  11: "Ordered Prefix Validation and Capacity-Constrained Batch Planning",
  12: "Investment Timing and Scored Value Trade-offs",
  13: "Resource Reserves and Delivery Opportunity Trade-offs",
  14: "Goal Verification, Stopping Decisions and Plan Value",
  15: "Execution Receipt Verification and State-Difference Memory",
  16: "Stage Revision, Deduction Retraction and Execution Memory",
  17: "Evidence Verification, Counterexample Stopping and Submission Budget",
  18: "Relation Verification Within One Object and Coordinate Frame",
  19: "Target Collection, Current-Phase Routing and Frontier Exploration",
  20: "Product-State Routing for Ordered Collection",
  21: "Phase-Dependent Edge Repair and Static Corridor Reuse",
  22: "Candidate Ledger, Dynamic State Alignment and Dual-Objective Probing",
  23: "Decomposing Repeated Symbols into Multiplicity and Position",
  24: "Adaptive Frame, Region and Audio Evidence Acquisition",
  25: "Delivered Evidence Coverage and Acquisition Budget Verification",
  26: "Evidence Gap Acquisition and Unproductive Retry Suppression",
  27: "Handoff Episode Aggregation, Event Ledger and Endpoint Audit",
  28: "Candidate Identity Association Across Frames",
  29: "Fixed Goal Conditions, Evidence Ledger and Bounded Commit Review",
};
