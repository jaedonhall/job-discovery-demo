// Loading.io "heart" animation (supplied HTML/CSS, integrated as-is — see .loading__icon
// .lds-heart rules in layout.css for the scoped styles/keyframes). This module remains the
// single swap point: loading.js only calls renderLoadingIndicator().
export function renderLoadingIndicator() {
  return `<span class="loading__icon" aria-hidden="true"><div class="lds-heart"><div></div></div></span>`;
}
