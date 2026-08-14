import { api } from "../api.js";
import { renderEmptyState } from "../modules/emptyState.js";
import { renderContentBanner } from "../modules/contentBanner.js";
import { renderLeadListItem } from "../modules/leadListItem.js";
import { openLeadDetailModal } from "../modules/leadDetailModal.js";
import { openActionMenu } from "../modules/actionMenu.js";

export async function initPassed({ goToStage }) {
  const root = document.getElementById("passed");
  // Focusable-but-not-tabbable fallback target for when Move to Saved removes the row that
  // opened the modal, so focus has somewhere sane to return to (see leadDetailModal.js).
  root.tabIndex = -1;
  let leads = await api.getLeadsByStatus("passed");

  function render() {
    if (leads.length === 0) {
      root.innerHTML = renderEmptyState({
        heading: "No passed leads yet",
        body: "Leads you pass on will appear here.",
      });
      return;
    }

    root.innerHTML = `
      ${renderContentBanner({
        eyebrow: "Your passed leads",
        heading: `${leads.length} lead${leads.length === 1 ? "" : "s"} passed`,
        body: "Revisit the opportunities you’ve passed.",
      })}
      <div class="leads-list">
        ${leads.map((lead, index) => renderLeadListItem(lead, { divider: index < leads.length - 1 })).join("")}
      </div>
    `;

    root.querySelectorAll("[data-lead-list-item]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const lead = leads.find((item) => item.id === trigger.dataset.leadListItem);
        if (!lead) return;
        openLeadDetailModal(lead, {
          showMoveToSaved: true,
          onMoveToSaved: handleMoveToSaved,
          returnFocusTo: trigger,
          fallbackFocus: root,
        });
      });
    });

    root.querySelectorAll("[data-lead-list-item-menu]").forEach((menuButton) => {
      menuButton.addEventListener("click", () => {
        const lead = leads.find((item) => item.id === menuButton.dataset.leadListItemMenu);
        if (!lead) return;
        openActionMenu([{ label: "Remove", onSelect: () => handleRemove(lead) }], {
          returnFocusTo: menuButton,
          fallbackFocus: root,
        });
      });
    });
  }

  async function handleMoveToSaved(lead) {
    await api.moveLeadToSaved(lead.id);
    leads = leads.filter((item) => item.id !== lead.id);
    render();
  }

  async function handleRemove(lead) {
    await api.deleteLead(lead.id);
    leads = leads.filter((item) => item.id !== lead.id);
    render();
  }

  render();
}
