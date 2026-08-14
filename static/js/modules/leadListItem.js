const CHEVRON_ICON = `<svg viewBox="0 0 22 19"><path d="M11.5549 0.377657C12.0601 -0.126013 12.8794 -0.125758 13.3848 0.377657L21.621 8.58789C22.1263 9.09169 22.1263 9.90831 21.621 10.4121L13.3848 18.6223C12.8794 19.1258 12.0601 19.126 11.5549 18.6223C11.0496 18.1187 11.0499 17.302 11.5549 16.7981L17.5819 10.7901H1.29412C0.579399 10.7901 0 10.2125 0 9.5C0 8.78752 0.579399 8.20995 1.29412 8.20995H17.5819L11.5549 2.20187C11.0499 1.69805 11.0496 0.881327 11.5549 0.377657Z"/></svg>`;

// Icon / Menu 44px — the "..." Action Menu trigger, same glyph/hit-target size at every
// breakpoint (Figma reuses one "Icon / Menu 44px" component across Mobile/Tablet/Laptop/Desktop
// Lead List Item variants, not a per-breakpoint icon).
const MENU_ICON = `<svg viewBox="0 0 25 5"><path d="M5 2.5C5 3.88071 3.88071 5 2.5 5C1.11929 5 0 3.88071 0 2.5C0 1.11929 1.11929 0 2.5 0C3.88071 0 5 1.11929 5 2.5Z"/><path d="M15 2.5C15 3.88071 13.8807 5 12.5 5C11.1193 5 10 3.88071 10 2.5C10 1.11929 11.1193 0 12.5 0C13.8807 0 15 1.11929 15 2.5Z"/><path d="M25 2.5C25 3.88071 23.8807 5 22.5 5C21.1193 5 20 3.88071 20 2.5C20 1.11929 21.1193 0 22.5 0C23.8807 0 25 1.11929 25 2.5Z"/></svg>`;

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

function formatRelativeTime(isoString) {
  const then = new Date(isoString).getTime();
  const diffMs = Date.now() - then;
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));
  if (diffHours < 1) return "just now";
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.round(diffHours / 24);
  return `${diffDays}d ago`;
}

// Module / Lead List Item — Saved/Passed's compact row summarizing a lead. `divider` controls
// only the trailing <hr> (the last item in a list omits it); it's a per-instance render option,
// not a variant of the module's own styling. The "..." Action Menu trigger (top-right corner,
// per the corrected Figma mobile Lead List Item) is always rendered — this module is only ever
// used by Saved/Passed, both of which support Remove; Lead Review uses Lead Card instead, so no
// prop is needed to omit it.
export function renderLeadListItem(lead, { divider = true } = {}) {
  const fit = FIT_TAG[lead.aiFit] || FIT_TAG.weak;
  return `
    <div class="lead-list-item">
      <button class="lead-list-item__trigger" type="button" data-lead-list-item="${escapeHtml(lead.id)}">
        <span class="lead-list-item__content">
          <span class="lead-list-item__title">${escapeHtml(lead.title)}</span>
          <span class="lead-list-item__meta">${escapeHtml(lead.company)} - ${escapeHtml(lead.location)} - ${escapeHtml(lead.workArrangement)}</span>
          <span class="tag ${fit.className}">${fit.label}</span>
          <span class="lead-list-item__poster">Posted by ${escapeHtml(lead.posterName)}</span>
          <span class="lead-list-item__poster-meta">${escapeHtml(lead.posterTitle)} - ${formatRelativeTime(lead.postedAt)}</span>
        </span>
        <span class="lead-list-item__icon" aria-hidden="true">${CHEVRON_ICON}</span>
      </button>
      <button class="lead-list-item__menu" type="button" data-lead-list-item-menu="${escapeHtml(lead.id)}" aria-label="More actions" aria-haspopup="true">${MENU_ICON}</button>
      ${divider ? `<hr class="lead-list-item__divider">` : ""}
    </div>
  `;
}
