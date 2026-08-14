// Client-side persistence for the public static demo — the localStorage-backed equivalent of
// job-discovery's storage.py, adapted for a fixed demo scenario (no real backend, no arbitrary
// search interpretation). Mirrors storage.py's semantics closely (lastAction/undo,
// reviewedLeadIds, fit ordering, move-to-saved/passed bypassing lastAction) so the production
// view modules copied into this repo unmodified (leadReview.js, saved.js, passed.js, etc.) behave
// the same way they do against the real Flask backend.
import { getSampleLeads } from "./data/sampleLeads.js";

const STORAGE_KEY = "job-discovery-demo:v1";

export const DEMO_PROMPT =
  "I'm looking for Senior Product Designer roles in Canada, preferably Toronto or remote, posted within the past week.";

const DEMO_CRITERIA = {
  title: "Senior Product Designer — Toronto & Remote (Canada)",
  roles: ["Product Designer", "Senior Product Designer"],
  seniority: ["senior"],
  priorityLocations: ["Toronto", "Remote"],
  acceptableLocations: ["Canada"],
  openToRelocation: "not_specified",
  workArrangement: ["Remote", "Hybrid"],
  employmentType: [],
  recencyDays: 7,
  maxLeads: 8,
  excludeRoundups: true,
  keywords: ["hiring", "we're hiring", "product design", "product designer"],
  searchQueries: [
    '"senior product designer" Toronto hiring',
    '"senior product designer" remote Canada',
    '"product design" Canada recruiter',
    '"product designer" "we\'re hiring" Toronto',
  ],
  tags: ["Senior", "Toronto", "Remote", "Canada", "Posted: Past Week"],
};

const LEAD_STATUSES = new Set(["new", "saved", "passed", "not_relevant"]);
const FIT_ORDER = { strong: 0, medium: 1, weak: 2 };

function freshState() {
  return {
    search: {
      prompt: DEMO_PROMPT,
      criteria: DEMO_CRITERIA,
      reviewedLeadIds: [],
    },
    leads: {
      leads: getSampleLeads(),
      lastAction: null,
    },
  };
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage unavailable (private browsing, quota, etc.) — demo still works for the
    // current page load, it just won't survive a refresh.
  }
}

let state = load() || freshState();
if (!load()) persist();

export function resetDemoState() {
  state = freshState();
  persist();
}

function sortByFit(leads) {
  return [...leads].sort((a, b) => (FIT_ORDER[a.aiFit] ?? 99) - (FIT_ORDER[b.aiFit] ?? 99));
}

function markReviewed(leadId) {
  if (!state.search.reviewedLeadIds.includes(leadId)) {
    state.search.reviewedLeadIds.push(leadId);
  }
}

function unmarkReviewed(leadId) {
  state.search.reviewedLeadIds = state.search.reviewedLeadIds.filter((id) => id !== leadId);
}

export function getSearch() {
  return structuredClone(state.search);
}

export function saveSearch(data) {
  if (data.prompt !== undefined) state.search.prompt = data.prompt;
  if (data.criteria !== undefined) state.search.criteria = data.criteria;
  persist();
  return structuredClone(state.search);
}

// Demo stand-in for POST /api/search/interpret: always resolves to the fixed demo criteria,
// regardless of what a visitor typed — this app never performs real AI interpretation.
export function interpretSearchDemo() {
  state.search.criteria = DEMO_CRITERIA;
  persist();
  return structuredClone(state.search);
}

export function getAllLeads() {
  return structuredClone(state.leads.leads);
}

export function getLead(leadId) {
  const lead = state.leads.leads.find((item) => item.id === leadId);
  return lead ? structuredClone(lead) : null;
}

export function getLeadsForReview() {
  return sortByFit(state.leads.leads.filter((lead) => lead.status === "new")).map((lead) =>
    structuredClone(lead)
  );
}

export function getLeadsByStatus(status) {
  return state.leads.leads.filter((lead) => lead.status === status).map((lead) => structuredClone(lead));
}

export function setLeadStatus(leadId, newStatus) {
  if (!LEAD_STATUSES.has(newStatus)) throw new Error(`Invalid status: ${newStatus}`);
  const lead = state.leads.leads.find((item) => item.id === leadId);
  if (!lead) return null;
  state.leads.lastAction = {
    leadId,
    previousStatus: lead.status,
    newStatus,
  };
  lead.status = newStatus;
  markReviewed(leadId);
  persist();
  return structuredClone(lead);
}

// Passed -> Saved (Passed screen's modal). Deliberately bypasses lastAction/reviewedLeadIds, same
// as storage.py's move_lead_to_saved — this is not a Lead Review triage action and must never be
// reversible via Lead Review's Undo.
export function moveLeadToSaved(leadId) {
  const lead = state.leads.leads.find((item) => item.id === leadId);
  if (!lead) return null;
  lead.status = "saved";
  persist();
  return structuredClone(lead);
}

// Saved -> Passed (Saved screen's modal). Mirrors moveLeadToSaved for the same reason.
export function moveLeadToPassed(leadId) {
  const lead = state.leads.leads.find((item) => item.id === leadId);
  if (!lead) return null;
  lead.status = "passed";
  persist();
  return structuredClone(lead);
}

export function deleteLead(leadId) {
  state.leads.leads = state.leads.leads.filter((item) => item.id !== leadId);
  if (state.leads.lastAction && state.leads.lastAction.leadId === leadId) {
    state.leads.lastAction = null;
  }
  persist();
}

export function undoLastAction() {
  const action = state.leads.lastAction;
  if (!action) return null;
  const lead = state.leads.leads.find((item) => item.id === action.leadId);
  if (lead) lead.status = action.previousStatus;
  state.leads.lastAction = null;
  if (action.previousStatus === "new") unmarkReviewed(action.leadId);
  persist();
  return action;
}
