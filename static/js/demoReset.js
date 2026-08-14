// Wires the demo-only "Reset Demo" control in the footer (see index.html). Kept as a separate,
// self-initializing module — rather than folded into app.js — so app.js stays an unmodified copy
// of job-discovery's stage-switcher.
import { resetDemoState } from "./demoState.js";

document.addEventListener("DOMContentLoaded", () => {
  const button = document.querySelector("[data-demo-reset]");
  if (!button) return;

  button.addEventListener("click", () => {
    const confirmed = window.confirm(
      "Reset the demo? This clears all saved, passed, and reviewed leads and starts over."
    );
    if (!confirmed) return;
    resetDemoState();
    window.location.reload();
  });
});
