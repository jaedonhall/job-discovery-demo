const CLAMPED_CLASS = "lead-card__description-text--clamped";
const REVERSED_ICON_CLASS = "cta__icon--reversed";

const AI_TAG_ICON = `<svg viewBox="0 0 17.5277 17.5277"><path d="M8.43663 0.202985C8.51455 -0.0676616 9.01313 -0.0676617 9.09105 0.202985C10.2548 4.24529 13.2824 7.27286 17.3247 8.43664C17.5953 8.51455 17.5953 9.01314 17.3247 9.09106C13.2824 10.2548 10.2548 13.2824 9.09105 17.3247C9.01313 17.5953 8.51455 17.5953 8.43663 17.3247C7.27286 13.2824 4.24529 10.2548 0.202985 9.09106C-0.0676615 9.01314 -0.0676619 8.51455 0.202985 8.43664C4.24529 7.27286 7.27286 4.24529 8.43663 0.202985Z"/></svg>`;

const SHOW_MORE_ICON = `<svg viewBox="0 0 12 10"><path d="M6.30265 0.198767C6.57824 -0.0663227 7.02513 -0.0661885 7.30081 0.198767L11.7933 4.51994C12.0689 4.7851 12.0689 5.2149 11.7933 5.48006L7.30081 9.80123C7.02513 10.0662 6.57824 10.0663 6.30265 9.80123C6.02705 9.53614 6.02719 9.10629 6.30265 8.84112L9.59012 5.67898H0.705885C0.316036 5.67898 0 5.37499 0 5C0 4.62501 0.316036 4.32102 0.705885 4.32102H9.59012L6.30265 1.15888C6.02719 0.893708 6.02705 0.463856 6.30265 0.198767Z"/></svg>`;

const FIT_TAG = {
  strong: { className: "tag--strong", label: "STRONG FIT" },
  medium: { className: "tag--medium", label: "MEDIUM FIT" },
  weak: { className: "tag--weak", label: "WEAK FIT" },
};

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// LinkedIn's own "…more"/"...more" expansion-toggle label sometimes ends up captured as part of
// the collected post text even though the full body is already present. We show the complete
// text either way, so a trailing occurrence is a stale UI artifact, not content — strip only an
// exact match at the very end (never a mid-sentence "..."), so legitimate ellipses in post
// content are left untouched.
const TRAILING_MORE_ARTIFACT_RE = /\s*(?:…|\.{3})\s*more\s*$/i;

function stripTrailingMoreArtifact(text) {
  return String(text).replace(TRAILING_MORE_ARTIFACT_RE, "");
}

function formatRelativeTime(isoString) {
  const then = new Date(isoString).getTime();
  const diffMs = Date.now() - then;
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));
  if (diffHours < 1) return "just now";
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.round(diffHours / 24);
  return `${diffDays}d ago`;
}

// Module / Lead Card — Show more/less state lives in initLeadCard(); "Move to Saved"/"Move to
// Passed" CTAs are an optional second footer child, reciprocal Saved<->Passed actions surfaced
// only in their respective modal context. The caller decides whether to show either — this
// module doesn't know about Saved/Passed/modals.
export function renderLeadCard(lead, { showMoveToSaved = false, showMoveToPassed = false } = {}) {
  const fit = FIT_TAG[lead.aiFit] || FIT_TAG.weak;
  // destinationUrl/destinationLabel (Checkpoint 4) reflect the genuine LinkedIn destination
  // hierarchy (job posting / original post / author profile / company page / homepage) with an
  // accurate CTA label. Fall back to postUrl + "View Original Post" for pre-existing leads that
  // predate this field pair.
  const destinationUrl = lead.destinationUrl || lead.postUrl || "";
  const destinationLabel = lead.destinationLabel || "View Original Post";
  // Omit empty segments (e.g. no workArrangement) instead of rendering a dangling " - ".
  const meta = [lead.company, lead.location, lead.workArrangement].filter(Boolean).join(" - ");
  return `
    <article class="lead-card">
      <div class="lead-card__role">
        <p class="lead-card__title">${escapeHtml(lead.title)}</p>
        <p class="lead-card__meta">${escapeHtml(meta)}</p>
      </div>
      <hr class="lead-card__divider">
      <div class="lead-card__tags">
        <span class="tag tag--ai">
          <span class="tag__icon">${AI_TAG_ICON}</span>
          AI
        </span>
        <span class="tag ${fit.className}">${fit.label}</span>
      </div>
      <p class="lead-card__rationale">${escapeHtml(lead.aiRationale)}</p>
      <hr class="lead-card__divider">
      <div class="lead-card__post">
        <p class="lead-card__poster">Posted by ${escapeHtml(lead.posterName)}</p>
        <p class="lead-card__poster-meta">${escapeHtml(lead.posterTitle)} - ${formatRelativeTime(lead.postedAt)}</p>
      </div>
      <div class="lead-card__description">
        <p class="lead-card__description-text lead-card__description-text--clamped" data-lead-card-text>${escapeHtml(stripTrailingMoreArtifact(lead.postText))}</p>
        <button class="cta cta--tertiary" type="button" data-lead-card-toggle aria-expanded="false">
          <span class="cta__icon" data-lead-card-toggle-icon>${SHOW_MORE_ICON}</span>
          <span data-lead-card-toggle-label>Show more</span>
        </button>
      </div>
      <div class="lead-card__footer">
        <a class="text-link" href="${escapeHtml(destinationUrl)}" target="_blank" rel="noopener">${escapeHtml(destinationLabel)}</a>
        ${showMoveToSaved ? `<button class="cta" type="button" data-lead-card-move-to-saved>Move to Saved</button>` : ""}
        ${showMoveToPassed ? `<button class="cta" type="button" data-lead-card-move-to-passed>Move to Passed</button>` : ""}
      </div>
    </article>
  `;
}

export function initLeadCard(root) {
  const toggle = root.querySelector("[data-lead-card-toggle]");
  const text = root.querySelector("[data-lead-card-text]");
  const label = root.querySelector("[data-lead-card-toggle-label]");
  const icon = root.querySelector("[data-lead-card-toggle-icon]");
  if (!toggle || !text || !label || !icon) return;

  toggle.addEventListener("click", () => {
    const wasCollapsed = text.classList.contains(CLAMPED_CLASS);
    text.classList.toggle(CLAMPED_CLASS, !wasCollapsed);
    label.textContent = wasCollapsed ? "Show less" : "Show more";
    icon.classList.toggle(REVERSED_ICON_CLASS, wasCollapsed);
    toggle.setAttribute("aria-expanded", String(wasCollapsed));
  });
}
