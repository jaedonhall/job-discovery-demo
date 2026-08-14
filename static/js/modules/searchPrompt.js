import { initTextAreaAutosize } from "../textAreaAutosize.js";

const AI_TAG_ICON = `<svg viewBox="0 0 17.5277 17.5277"><path d="M8.43663 0.202985C8.51455 -0.0676616 9.01313 -0.0676617 9.09105 0.202985C10.2548 4.24529 13.2824 7.27286 17.3247 8.43664C17.5953 8.51455 17.5953 9.01314 17.3247 9.09106C13.2824 10.2548 10.2548 13.2824 9.09105 17.3247C9.01313 17.5953 8.51455 17.5953 8.43663 17.3247C7.27286 13.2824 4.24529 10.2548 0.202985 9.09106C-0.0676615 9.01314 -0.0676619 8.51455 0.202985 8.43664C4.24529 7.27286 7.27286 4.24529 8.43663 0.202985Z"/></svg>`;

const SEARCH_ICON = `
  <g transform="translate(10.8 10.8)">
    <path d="M9.7 18.2C14.3944 18.2 18.2 14.3944 18.2 9.7C18.2 5.00558 14.3944 1.2 9.7 1.2C5.00558 1.2 1.2 5.00558 1.2 9.7C1.2 14.3944 5.00558 18.2 9.7 18.2Z" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M15.8 15.8L21.9 21.9" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <g transform="translate(17.494 17.494)">
    <path d="M2.97144 0.0808864C3.004 -0.0269622 3.20798 -0.0269621 3.24054 0.0808865C3.66557 1.48878 4.7232 2.54641 6.13109 2.97144C6.23894 3.004 6.23894 3.20798 6.13109 3.24054C4.7232 3.66557 3.66557 4.7232 3.24054 6.13109C3.20798 6.23894 3.004 6.23894 2.97144 6.13109C2.54641 4.7232 1.48878 3.66557 0.0808864 3.24054C-0.0269622 3.20798 -0.0269621 3.004 0.0808865 2.97144C1.48878 2.54641 2.54641 1.48878 2.97144 0.0808864Z" fill="currentColor"/>
  </g>
  <g transform="translate(28.492 9.49)">
    <path d="M1.75512 0.0789166C1.79536 -0.0263056 2.02476 -0.0263055 2.065 0.0789168C2.36096 0.852987 2.96713 1.45916 3.7412 1.75512C3.84642 1.79536 3.84642 2.02476 3.7412 2.065C2.96713 2.36096 2.36096 2.96713 2.065 3.7412C2.02476 3.84643 1.79536 3.84643 1.75512 3.7412C1.45916 2.96713 0.852986 2.36096 0.0789167 2.065C-0.0263055 2.02476 -0.0263056 1.79536 0.0789167 1.75512C0.852986 1.45916 1.45916 0.852987 1.75512 0.0789166Z" fill="currentColor"/>
  </g>
`;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Module / Search Prompt. mode "input" is the editable Search Setup form
 * (CTA + optional hint copy); mode "confirmation" is the read-only review
 * shown on Search Confirmation (Edit Prompt link instead of a CTA).
 */
export function renderSearchPrompt({ mode = "input", value = "", bodyCopy = true } = {}) {
  const isInput = mode === "input";
  return `
    <div class="search-prompt ${isInput ? "search-prompt--input" : ""}">
      <div class="search-prompt__field">
        <span class="tag tag--ai">
          <span class="tag__icon">${AI_TAG_ICON}</span>
          AI
        </span>
        <div class="text-area">
          <textarea
            class="text-area__field"
            data-search-prompt-field
            placeholder="Describe what you’re looking for..."
            ${isInput ? "" : "readonly"}
          >${escapeHtml(value)}</textarea>
          <span class="text-area__icon" aria-hidden="true">
            <svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">${SEARCH_ICON}</svg>
          </span>
        </div>
      </div>
      ${
        isInput
          ? `
        <div class="search-prompt__action">
          <button class="cta" type="button" data-search-prompt-submit>Finds Leads</button>
          ${bodyCopy ? `<p class="search-prompt__hint">Include roles, locations, seniority, or anything else that matters to you.</p>` : ""}
        </div>
      `
          : `<button class="text-link" type="button" data-search-prompt-edit>Edit Prompt</button>`
      }
    </div>
  `;
}

export function initSearchPrompt(root, { onSubmit, onEdit } = {}) {
  const field = root.querySelector("[data-search-prompt-field]");
  if (field) initTextAreaAutosize(field);

  const submitButton = root.querySelector("[data-search-prompt-submit]");
  if (submitButton && onSubmit) {
    submitButton.addEventListener("click", () => onSubmit(field ? field.value : ""));
  }

  const editButton = root.querySelector("[data-search-prompt-edit]");
  if (editButton && onEdit) {
    editButton.addEventListener("click", onEdit);
  }
}
