// Adapted from job-discovery's static/js/views/searchSetup.js for the public static demo.
// Behavior differs from production in exactly one way: the prompt is fixed and read-only (this
// demo never performs real AI interpretation of arbitrary text — CLAUDE.md-equivalent contract
// for this repo, see README). Everything else — module reuse, markup shape, submit flow — matches
// production searchSetup.js. The demo disclosure lives in the footer (index.html), not here, to
// keep demo-specific copy out of production V1 screen content.
import { api } from "../api.js";
import { renderContentBanner } from "../modules/contentBanner.js";
import { renderSearchPrompt, initSearchPrompt } from "../modules/searchPrompt.js";

export async function initSearchSetup({ goToStage }) {
  const root = document.getElementById("search-setup");
  const search = await api.getSearch();

  root.innerHTML = `
    <div class="lead-experience">
      ${renderContentBanner({
        eyebrow: "SET UP YOUR SEARCH",
        heading: "What are you looking for?",
        body: "Describe the opportunities you want to find.",
      })}
      ${renderSearchPrompt({ mode: "input", value: search.prompt || "" })}
    </div>
  `;

  // Fixed demo scenario: the field shows the one representative search prompt this demo is built
  // around, and can't be edited into an arbitrary prompt that would imply real interpretation.
  const field = root.querySelector("[data-search-prompt-field]");
  if (field) field.readOnly = true;

  initSearchPrompt(root, {
    onSubmit: async (value) => {
      await api.saveSearch({ prompt: value });
      goToStage("loading");
    },
  });
}
