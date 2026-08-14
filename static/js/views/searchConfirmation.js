import { api } from "../api.js";
import { renderContentBanner } from "../modules/contentBanner.js";
import { renderSearchPrompt, initSearchPrompt } from "../modules/searchPrompt.js";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function initSearchConfirmation({ goToStage }) {
  const root = document.getElementById("search-confirmation");
  const search = await api.getSearch();
  const criteria = search.criteria || {};
  const title = criteria.title || "";
  const tags = criteria.tags || [];

  root.innerHTML = `
    <div class="lead-experience">
      ${renderContentBanner({
        eyebrow: "REVIEW YOUR SEARCH",
        heading: "What are you looking for?",
        body: "Review your prompt and the criteria we’ve identified.",
      })}
      ${renderSearchPrompt({ mode: "confirmation", value: search.prompt || "" })}
    </div>
    <div class="search-parameter">
      <p class="search-parameter__prompt">Does this align with what you’re looking for?</p>
      <div class="search-parameter__card">
        <div class="search-parameter__details">
          <p class="search-parameter__title">${escapeHtml(title)}</p>
          <hr class="search-parameter__divider">
          <div class="search-parameter__tags">
            ${tags.map((tag) => `<span class="tag tag--neutral">${escapeHtml(tag)}</span>`).join("")}
          </div>
        </div>
        <button class="cta" type="button">Find Leads</button>
      </div>
    </div>
  `;

  initSearchPrompt(root, {
    onEdit: () => goToStage("search-setup"),
  });

  root.querySelector(".cta").addEventListener("click", () => {
    goToStage("loading", { mode: "discovery" });
  });
}
