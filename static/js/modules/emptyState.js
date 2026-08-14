import { renderContentBanner } from "./contentBanner.js";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Module / Empty State — its own module per Figma, composed from Module / Content Banner
// (no eyebrow) plus an optional CTA below. `cta` is the button label; omit it for the
// no-CTA variant (Figma: Saved/Passed empty).
export function renderEmptyState({ heading, body, cta }) {
  return `
    <div class="empty-state">
      ${renderContentBanner({ heading, body })}
      ${cta ? `<button class="cta" type="button" data-empty-state-cta>${escapeHtml(cta)}</button>` : ""}
    </div>
  `;
}

export function initEmptyState(root, { onCta } = {}) {
  const button = root.querySelector("[data-empty-state-cta]");
  if (button && onCta) button.addEventListener("click", onCta);
}
