import { api } from "../api.js";
import { renderContentBanner } from "../modules/contentBanner.js";
import { renderLeadCard, initLeadCard } from "../modules/leadCard.js";
import { renderEmptyState, initEmptyState } from "../modules/emptyState.js";

// Undo CTA icon — Figma now provides genuinely different vector paths per breakpoint (not one
// path scaled down). Re-queried directly from the current Figma source (not reused from earlier
// exports) after the Desktop/Tablet/Laptop vector was outlined/flattened to remove SVG/stroke
// ambiguity — it's now a single filled path (24px), geometry taken as-is from Figma's export, not
// redrawn. Mobile's export came back byte-identical to what was already implemented (a separate
// filled 3-path glyph, 20px), so it's untouched. Both are rendered and toggled via CSS
// (.circle-cta__icon--tablet-up / --mobile-only, see components.css) so each breakpoint gets its
// actual designed icon rather than a resized approximation of the other.
const UNDO_ICON_DESKTOP = `<svg class="circle-cta__icon--tablet-up" viewBox="0 0 19.5 16.7919" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8.50293 0.219658C8.79582 -0.0732124 9.27059 -0.0732263 9.56348 0.219658C9.85634 0.512545 9.85634 0.987317 9.56348 1.2802L6.38379 4.45989H13.4932C15.4568 4.45989 16.9811 5.22744 18.0039 6.41302C19.0132 7.58309 19.5 9.11823 19.5 10.6259C19.5 12.1338 19.0134 13.6696 18.0039 14.8398C16.9811 16.0253 15.4568 16.7919 13.4932 16.7919H0.75C0.335786 16.7919 0 16.4561 0 16.0419C0.0000164925 15.6277 0.335797 15.2919 0.75 15.2919H13.4932C15.0339 15.2919 16.1388 14.7047 16.8682 13.8593C17.6107 12.9985 18 11.8259 18 10.6259C18 9.42588 17.6108 8.2533 16.8682 7.39251C16.1388 6.54712 15.0339 5.95989 13.4932 5.95989H6.38379L9.56348 9.13958C9.85629 9.4324 9.85614 9.90721 9.56348 10.2001C9.27058 10.493 8.79582 10.493 8.50293 10.2001L4.04297 5.74017C3.75008 5.44727 3.75008 4.97251 4.04297 4.67962L8.50293 0.219658ZM0.15918 8.39642V2.02435C0.159233 1.61023 0.495077 1.27444 0.90918 1.27435C1.32336 1.27435 1.65913 1.61018 1.65918 2.02435V8.39642C1.65902 8.81049 1.32329 9.14642 0.90918 9.14642C0.495145 9.14632 0.159343 8.81043 0.15918 8.39642Z" fill="currentColor"/></svg>`;

const UNDO_ICON_MOBILE = `<svg class="circle-cta__icon--mobile-only" viewBox="0 0 17.25 14.8427" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0.141662 7.42219V1.75813C0.141662 1.41295 0.421484 1.13313 0.766662 1.13313C1.11184 1.13313 1.39166 1.41295 1.39166 1.75813V7.42219C1.39146 7.7672 1.11172 8.04719 0.766662 8.04719C0.421606 8.04719 0.14186 7.7672 0.141662 7.42219Z" fill="currentColor"/><path d="M11.9521 3.96482C13.6856 3.96482 15.0286 4.64138 15.9297 5.68552C16.8196 6.71705 17.25 8.07251 17.25 9.40427C17.2499 10.7359 16.8196 12.0906 15.9297 13.122C15.0286 14.1663 13.6858 14.8427 11.9521 14.8427H0.625C0.279822 14.8427 0 14.5629 0 14.2177C0.000191651 13.8727 0.27994 13.5927 0.625 13.5927H11.9521C13.3333 13.5927 14.3269 13.0664 14.9834 12.3056C15.6509 11.5319 15.9999 10.4795 16 9.40427C16 8.32901 15.6509 7.27666 14.9834 6.5029C14.3269 5.74199 13.3334 5.21482 11.9521 5.21482H4.02344C3.67826 5.21482 3.39844 4.93499 3.39844 4.58982C3.39844 4.24464 3.67826 3.96482 4.02344 3.96482H11.9521Z" fill="currentColor"/><path d="M7.54569 0.182814C7.78966 -0.0610201 8.18541 -0.0608561 8.42948 0.182814C8.67356 0.426892 8.67356 0.823503 8.42948 1.06758L4.90702 4.58906L8.42948 8.1125C8.67356 8.35658 8.67356 8.75221 8.42948 8.99629C8.18539 9.24023 7.78972 9.24032 7.54569 8.99629L3.58085 5.03145C3.46392 4.91433 3.39851 4.75531 3.39844 4.58982C3.39844 4.42412 3.46372 4.26486 3.58085 4.14766L7.54569 0.182814Z" fill="currentColor"/></svg>`;

const UNDO_ICON = UNDO_ICON_MOBILE + UNDO_ICON_DESKTOP;

const PASS_ICON = `<svg viewBox="0 0 20 20"><path d="M1 1L19 19M1 19L19 1" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;

const SAVE_ICON = `<svg viewBox="0 0 24 24"><path d="M12 21s-6.7-4.35-9.3-8.1C1 10.5 1.6 7 4.6 5.7 7 4.7 9.4 5.6 12 8.3c2.6-2.7 5-3.6 7.4-2.6 3 1.3 3.6 4.8 1.9 7.2C18.7 16.65 12 21 12 21z"/></svg>`;

export async function initLeadReview({ goToStage }) {
  const root = document.getElementById("lead-review");
  const queue = await api.getLeadsForReview();
  const total = queue.length;
  let position = 0;
  // Mirrors the server's single-slot lastAction: set right after a triage action, consumed
  // (cleared) by one Undo. Drives the Undo button's disabled state.
  let canUndo = false;

  function render() {
    // Two distinct empty states (Figma: "Empty/no-leads state" vs "Lead Review completion"):
    // total === 0 means discovery found nothing new to review; position >= total (with total > 0)
    // means the user has triaged every lead surfaced by this search.
    if (total === 0) {
      root.innerHTML = renderEmptyState({
        heading: "No new leads right now :/",
        body: "We couldn't find any new opportunities matching your preferences.",
        cta: "Edit Search",
      });
      initEmptyState(root, { onCta: () => goToStage("search-setup") });
      return;
    }

    if (position >= total) {
      root.innerHTML = renderEmptyState({
        heading: "You’re all caught up :)",
        body: `You've reviewed all ${total} lead${total === 1 ? "" : "s"}. We'll surface new opportunities as they're found.`,
        cta: "Edit Search",
      });
      initEmptyState(root, { onCta: () => goToStage("search-setup") });
      return;
    }

    const lead = queue[position];
    root.innerHTML = `
      <div class="lead-experience">
        ${renderContentBanner({
          eyebrow: "Your leads",
          heading: `${position + 1} of ${total}`,
          body: "Review each lead and decide what’s worth pursuing ;)",
        })}
        <button class="circle-cta" type="button" data-lead-review-undo aria-label="Undo" ${canUndo ? "" : "disabled"}>
          ${UNDO_ICON}
        </button>
        ${renderLeadCard(lead)}
      </div>
      <div class="lead-review__actions-dock">
        <div class="lead-actions">
          <button class="circle-cta" type="button" data-lead-review-action="passed" aria-label="Pass">${PASS_ICON}</button>
          <button class="cta" type="button" data-lead-review-action="not_relevant">Not Relevant</button>
          <button class="circle-cta" type="button" data-lead-review-action="saved" aria-label="Save">${SAVE_ICON}</button>
        </div>
      </div>
    `;

    initLeadCard(root.querySelector(".lead-card"));

    root.querySelectorAll("[data-lead-review-action]").forEach((button) => {
      button.addEventListener("click", () => triage(button.dataset.leadReviewAction));
    });

    const undoButton = root.querySelector("[data-lead-review-undo]");
    if (undoButton) undoButton.addEventListener("click", undo);
  }

  async function triage(status) {
    const lead = queue[position];
    await api.setLeadStatus(lead.id, status);
    canUndo = true;
    position += 1;
    render();
  }

  async function undo() {
    if (!canUndo) return;
    await api.undoLastAction();
    canUndo = false;
    position -= 1;
    render();
  }

  render();
}
