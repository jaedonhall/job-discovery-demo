import { initSearchSetup } from "./views/searchSetup.js";
import { initSearchConfirmation } from "./views/searchConfirmation.js";
import { initLoading } from "./views/loading.js";
import { initLeadReview } from "./views/leadReview.js";
import { initSaved } from "./views/saved.js";
import { initPassed } from "./views/passed.js";
import { initGlobalNavHeader } from "./modules/globalNavHeader.js";

const STAGES = [
  "search-setup",
  "search-confirmation",
  "loading",
  "lead-review",
  "saved",
  "passed",
];

const stageInitializers = {
  "search-setup": initSearchSetup,
  "search-confirmation": initSearchConfirmation,
  "loading": initLoading,
  "lead-review": initLeadReview,
  "saved": initSaved,
  "passed": initPassed,
};

// Global nav section each stage belongs to. Search Setup/Loading/Search Confirmation are all
// part of the "Search" flow (CLAUDE.md: "Search → returns to Search Setup").
const STAGE_NAV_SECTION = {
  "search-setup": "search",
  "search-confirmation": "search",
  "loading": "search",
  "lead-review": "leads",
  "saved": "saved",
  "passed": "passed",
};

function updateNavCurrent(stageId) {
  const section = STAGE_NAV_SECTION[stageId];
  document.querySelectorAll("[data-nav-item]").forEach((item) => {
    if (item.dataset.navItem === section) {
      item.setAttribute("aria-current", "page");
    } else {
      item.removeAttribute("aria-current");
    }
  });
}

function showStage(stageId, context = {}) {
  STAGES.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.hidden = id !== stageId;
  });

  updateNavCurrent(stageId);

  const init = stageInitializers[stageId];
  if (init) init({ goToStage: showStage, ...context });
}

document.addEventListener("DOMContentLoaded", () => {
  const navHeader = document.querySelector("[data-nav-header]");
  if (navHeader) initGlobalNavHeader(navHeader);

  document.querySelectorAll("[data-nav-item]").forEach((item) => {
    item.addEventListener("click", () => {
      switch (item.dataset.navItem) {
        case "search":
          showStage("search-setup");
          break;
        case "leads":
          showStage("lead-review");
          break;
        case "saved":
          showStage("saved");
          break;
        case "passed":
          showStage("passed");
          break;
      }
    });
  });

  showStage("search-setup");
});
