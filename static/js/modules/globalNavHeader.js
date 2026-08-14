export function initGlobalNavHeader(root) {
  const toggle = root.querySelector("[data-nav-toggle]");
  if (!toggle) return;

  const setExpanded = (expanded) => {
    root.dataset.state = expanded ? "expanded" : "collapsed";
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.setAttribute("aria-label", expanded ? "Close menu" : "Open menu");
    document.body.style.overflow = expanded ? "hidden" : "";
  };

  toggle.addEventListener("click", () => {
    setExpanded(root.dataset.state !== "expanded");
  });

  root.querySelectorAll(".nav-item").forEach((item) => {
    item.addEventListener("click", () => setExpanded(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && root.dataset.state === "expanded") {
      setExpanded(false);
      toggle.focus();
    }
  });
}
