function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

let activeOverlay = null;
let activeItems = null;
let activeReturnFocus = null;
let activeFallbackFocus = null;

function getFocusable(container) {
  return Array.from(container.querySelectorAll("button:not(:disabled)"));
}

function handleKeydown(event) {
  if (!activeOverlay) return;

  if (event.key === "Escape") {
    closeActionMenu();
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
  if (event.target === activeOverlay) {
    closeActionMenu();
  }
}

// Module / Action Menu — global, screen-level overlay (mounted on <body>) composed from
// Primitive / Action Menu Item, per Figma's "Module / Action Menu". V1 callers (Saved/Passed's
// "..." Lead List Item trigger) pass exactly one item ("Remove"), but the module itself renders
// any number of items with a divider between them (last item omits its divider), so it
// naturally supports more later without changes here.
export function openActionMenu(items, { returnFocusTo, fallbackFocus } = {}) {
  closeActionMenu();

  const overlay = document.createElement("div");
  overlay.className = "action-menu-overlay";
  overlay.innerHTML = `
    <div class="action-menu" role="menu">
      ${items
        .map(
          (item, index) => `
            <div class="action-menu-item">
              <button class="action-menu-item__trigger" type="button" role="menuitem" data-action-menu-item="${index}">${escapeHtml(item.label)}</button>
              ${index < items.length - 1 ? `<hr class="action-menu-item__divider">` : ""}
            </div>
          `
        )
        .join("")}
    </div>
  `;
  document.body.appendChild(overlay);
  document.body.style.overflow = "hidden";

  activeOverlay = overlay;
  activeItems = items;
  activeReturnFocus = returnFocusTo || null;
  activeFallbackFocus = fallbackFocus || null;

  overlay.querySelectorAll("[data-action-menu-item]").forEach((button) => {
    button.addEventListener("click", async () => {
      const item = activeItems[Number(button.dataset.actionMenuItem)];
      button.disabled = true;
      await item?.onSelect?.();
      closeActionMenu();
    });
  });

  overlay.addEventListener("mousedown", handleOverlayMousedown);
  document.addEventListener("keydown", handleKeydown);

  overlay.querySelector("[data-action-menu-item]").focus();
}

export function closeActionMenu() {
  if (!activeOverlay) return;
  const overlay = activeOverlay;
  const returnFocusTo = activeReturnFocus;
  const fallbackFocus = activeFallbackFocus;
  activeOverlay = null;
  activeItems = null;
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
