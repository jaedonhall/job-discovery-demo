import { api } from "../api.js";
import { renderContentBanner } from "../modules/contentBanner.js";
import { renderLoadingIndicator } from "../modules/loadingIndicator.js";
import { renderEmptyState, initEmptyState } from "../modules/emptyState.js";

// Loading is reused for two distinct backend operations (CLAUDE.md/Checkpoint 4: "reuse the
// existing Loading screen, do not create another progress screen"): "interpret" (prompt ->
// criteria, from Search Setup) and "discovery" (live LinkedIn discovery + OpenAI evaluation,
// from Search Confirmation's Find Leads).
const COPY = {
  interpret: {
    heading: "Reviewing your search…",
    body: "Interpreting your preferences into search criteria.",
  },
  discovery: {
    heading: "Finding your leads…",
    body: "Searching for opportunities that match your criteria.",
  },
};

// Discovery-only: maps the genuine backend pipeline stages reported by GET
// /api/leads/discover/progress (set in lead_pipeline.py / pipeline_progress.py as the real
// pipeline advances) to copy. Never fabricates a percentage, count, or timer — only reflects
// what the pipeline actually just did or is doing. Falls back to the static COPY.discovery above
// whenever the stage is unknown/not yet reported (see updateDiscoveryCopy()), so Loading never
// shows blank or made-up content.
export const DISCOVERY_STAGE_COPY = {
  preparing: () => ({
    heading: "Preparing your search",
    body: "Getting everything ready…",
  }),
  searching: ({ current, total } = {}) => ({
    heading: "Searching LinkedIn",
    body: `Searching ${current} of ${total} quer${total === 1 ? "y" : "ies"}…`,
  }),
  reviewing: ({ count } = {}) => ({
    heading: "Reviewing results",
    body: `${count} potential opportunit${count === 1 ? "y" : "ies"} found…`,
  }),
  evaluating: ({ evaluated, total } = {}) => ({
    heading: "Evaluating opportunities",
    body: `Reviewing ${evaluated} of ${total} potential lead${total === 1 ? "" : "s"}…`,
  }),
  finalizing: () => ({
    heading: "Preparing your leads",
    body: "Almost there…",
  }),
};

const DISCOVERY_POLL_MS = 1200;

export function initLoading({ goToStage, mode = "interpret" }) {
  const root = document.getElementById("loading");
  const copy = COPY[mode] || COPY.interpret;
  let pollTimer = null;

  function updateDiscoveryCopy({ stage, detail }) {
    const toCopy = DISCOVERY_STAGE_COPY[stage];
    if (!toCopy) return;
    const { heading, body } = toCopy(detail);
    const headingEl = root.querySelector(".content-banner__heading");
    const bodyEl = root.querySelector(".content-banner__body");
    if (headingEl) headingEl.textContent = heading;
    if (bodyEl) bodyEl.textContent = body;
  }

  function stopPolling() {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  }

  async function pollDiscoveryProgress() {
    // The user may have navigated away (global nav) while discovery is still running server-side
    // — stop polling once this stage is no longer showing rather than polling forever.
    if (root.hidden) {
      stopPolling();
      return;
    }
    try {
      const progress = await api.getDiscoveryProgress();
      updateDiscoveryCopy(progress);
    } catch {
      // Best-effort only — a failed progress poll shouldn't affect the actual discovery
      // request or surface as an error; whatever copy is already showing stays in place.
    }
  }

  function renderLoadingState() {
    root.innerHTML = `
      <div class="lead-experience">
        ${renderLoadingIndicator()}
        ${renderContentBanner(copy)}
      </div>
    `;
    run();
  }

  function renderErrorState() {
    stopPolling();
    root.innerHTML = renderEmptyState({
      heading: "Something went wrong :(",
      body: "We couldn't complete your search. Please try again.",
      cta: "Try Again",
    });
    initEmptyState(root, { onCta: renderLoadingState });
  }

  async function run() {
    if (mode === "discovery") {
      pollDiscoveryProgress();
      pollTimer = setInterval(pollDiscoveryProgress, DISCOVERY_POLL_MS);
    }
    try {
      if (mode === "discovery") {
        await api.discoverLeads();
      } else {
        await api.interpretSearch();
      }
      stopPolling();
      // Guard against a stage change (e.g. via global nav) firing this late.
      if (!root.hidden) goToStage(mode === "discovery" ? "lead-review" : "search-confirmation");
    } catch (err) {
      stopPolling();
      if (!root.hidden) renderErrorState();
    }
  }

  renderLoadingState();
}
