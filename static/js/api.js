// Demo replacement for job-discovery's static/js/api.js. Same exported shape (every function the
// view modules call, same names/args/return shapes) so searchSetup.js, searchConfirmation.js,
// loading.js, leadReview.js, saved.js, and passed.js — all copied unmodified from the real V1
// frontend — work against this without any changes. Backed by demoState.js (localStorage) instead
// of fetch() + Flask; no network requests are made anywhere in this module.
import * as demoState from "./demoState.js";

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Simulated discovery progress, polled by loading.js exactly like the real
// GET /api/leads/discover/progress endpoint. Total runtime kept short (~4s) so a portfolio
// visitor isn't stuck watching a fake search for long, while still passing through every stage
// loading.js knows how to render (see DISCOVERY_STAGE_COPY in views/loading.js).
const DISCOVERY_STEPS = [
  { stage: "preparing", detail: undefined, wait: 450 },
  { stage: "searching", detail: { current: 1, total: 3 }, wait: 550 },
  { stage: "searching", detail: { current: 3, total: 3 }, wait: 550 },
  { stage: "reviewing", detail: { count: 8 }, wait: 500 },
  { stage: "evaluating", detail: { evaluated: 4, total: 8 }, wait: 550 },
  { stage: "evaluating", detail: { evaluated: 8, total: 8 }, wait: 550 },
  { stage: "finalizing", detail: undefined, wait: 450 },
];

let discoveryProgress = { stage: "preparing", detail: undefined };

async function runDiscoverySimulation() {
  for (const step of DISCOVERY_STEPS) {
    discoveryProgress = { stage: step.stage, detail: step.detail };
    await delay(step.wait);
  }
}

export const api = {
  getSearch: async () => demoState.getSearch(),

  saveSearch: async (data) => demoState.saveSearch(data),

  // Real V1 calls OpenAI here; the demo always resolves to the fixed scenario after a short,
  // clearly-simulated delay — no interpretation of what a visitor actually typed occurs.
  interpretSearch: async () => {
    await delay(900);
    return demoState.interpretSearchDemo();
  },

  // Real V1 runs live LinkedIn discovery + OpenAI evaluation here. The demo just waits through
  // the same simulated stages getDiscoveryProgress() reports, then resolves — the sample leads
  // themselves are seeded once up front (see demoState.js), not "discovered" per run.
  discoverLeads: async () => {
    await runDiscoverySimulation();
    return { demo: true };
  },

  getDiscoveryProgress: async () => ({ ...discoveryProgress }),

  getLeadsForReview: async () => demoState.getLeadsForReview(),
  getLeadsByStatus: async (status) => demoState.getLeadsByStatus(status),
  setLeadStatus: async (id, status) => demoState.setLeadStatus(id, status),
  undoLastAction: async () => demoState.undoLastAction(),
  moveLeadToSaved: async (id) => demoState.moveLeadToSaved(id),
  moveLeadToPassed: async (id) => demoState.moveLeadToPassed(id),
  deleteLead: async (id) => demoState.deleteLead(id),
};
