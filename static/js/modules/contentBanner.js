function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function renderContentBanner({ eyebrow, heading, body }) {
  return `
    <div class="content-banner">
      <div class="content-banner__content">
        <div class="content-banner__eyebrow-heading">
          ${eyebrow ? `<p class="content-banner__eyebrow">${escapeHtml(eyebrow)}</p>` : ""}
          <p class="content-banner__heading">${escapeHtml(heading)}</p>
        </div>
        ${body ? `<p class="content-banner__body">${escapeHtml(body)}</p>` : ""}
      </div>
    </div>
  `;
}
