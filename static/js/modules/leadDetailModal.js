import { renderLeadCard, initLeadCard } from "./leadCard.js";

// Same glyph as Lead Review's Pass icon (already fidelity-matched against Figma's
// "Icon / Close 24px" export — identical path/viewBox) reused here for the modal's close button.
const CLOSE_ICON = `<svg viewBox="0 0 20 20"><path d="M1 1L19 19M1 19L19 1" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

let activeOverlay = null;
let activeReturnFocus = null;
let activeFallbackFocus = null;

function getFocusable(container) {
  return Array.from(container.querySelectorAll("button:not(:disabled), a[href]"));
}

function handleKeydown(event) {
  if (!activeOverlay) return;

  if (event.key === "Escape") {
    closeLeadDetailModal();
    return;
  }

  if (event.key === "Tab") {
    const focusable = getFocusable(activeOverlay);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

function handleOverlayMousedown(event) {
  // .lead-detail-modal is a transparent, full-width flex wrapper around the close button and
  // Lead Card (needed so the close button can center independently above the narrower card) —
  // a click landing directly on it (not on either of its children) is visually a scrim click,
  // so it must count as "outside" too, not just a click on the overlay element itself.
  if (event.target === activeOverlay || event.target.classList.contains("lead-detail-modal")) {
    closeLeadDetailModal();
  }
}

// Module / Lead Detail Modal — global, screen-level composition (mounted on <body>, not inside
// any .stage) showing the existing Lead Card in an overlay. Opened from Saved/Passed's Lead List
// Item rows without losing their scroll position, since the underlying list is never re-rendered
// by a plain close.
export function openLeadDetailModal(lead, { showMoveToSaved = false, onMoveToSaved, showMoveToPassed = false, onMoveToPassed, returnFocusTo, fallbackFocus } = {}) {
  closeLeadDetailModal();

  const overlay = document.createElement("div");
  overlay.className = "lead-detail-modal-overlay";
  overlay.innerHTML = `
    <div class="lead-detail-modal" role="dialog" aria-modal="true" aria-label="${escapeAttr(lead.title)}">
      <button class="circle-cta" type="button" data-lead-detail-modal-close aria-label="Close">${CLOSE_ICON}</button>
      ${renderLeadCard(lead, { showMoveToSaved, showMoveToPassed })}
    </div>
  `;
  document.body.appendChild(overlay);
  document.body.style.overflow = "hidden";

  activeOverlay = overlay;
  activeReturnFocus = returnFocusTo || null;
  activeFallbackFocus = fallbackFocus || null;

  initLeadCard(overlay.querySelector(".lead-card"));

  overlay.querySelector("[data-lead-detail-modal-close]").addEventListener("click", () => closeLeadDetailModal());
  overlay.addEventListener("mousedown", handleOverlayMousedown);
  document.addEventListener("keydown", handleKeydown);

  if (showMoveToSaved) {
    const moveButton = overlay.querySelector("[data-lead-card-move-to-saved]");
    if (moveButton) {
      moveButton.addEventListener("click", async () => {
        moveButton.disabled = true;
        await onMoveToSaved?.(lead);
        closeLeadDetailModal();
      });
    }
  }

  if (showMoveToPassed) {
    const moveButton = overlay.querySelector("[data-lead-card-move-to-passed]");
    if (moveButton) {
      moveButton.addEventListener("click", async () => {
        moveButton.disabled = true;
        await onMoveToPassed?.(lead);
        closeLeadDetailModal();
      });
    }
  }

  overlay.querySelector("[data-lead-detail-modal-close]").focus();
}

export function closeLeadDetailModal() {
  if (!activeOverlay) return;
  const overlay = activeOverlay;
  const returnFocusTo = activeReturnFocus;
  const fallbackFocus = activeFallbackFocus;
  activeOverlay = null;
  activeReturnFocus = null;
  activeFallbackFocus = null;

  document.removeEventListener("keydown", handleKeydown);
  document.body.style.overflow = "";
  overlay.remove();

  if (returnFocusTo && document.contains(returnFocusTo)) {
    returnFocusTo.focus();
  } else if (fallbackFocus && document.contains(fallbackFocus)) {
    fallbackFocus.focus();
  }
}
