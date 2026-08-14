import { api } from "../api.js";
import { renderEmptyState } from "../modules/emptyState.js";
import { renderContentBanner } from "../modules/contentBanner.js";
import { renderLeadListItem } from "../modules/leadListItem.js";
import { openLeadDetailModal } from "../modules/leadDetailModal.js";
import { openActionMenu } from "../modules/actionMenu.js";

export async function initSaved({ goToStage }) {
  const root = document.getElementById("saved");
  // Focusable-but-not-tabbable fallback target for when Move to Passed/Remove removes the row
  // that opened the modal/action menu, so focus has somewhere sane to return to.
  root.tabIndex = -1;
  let leads = await api.getLeadsByStatus("saved");

  function render() {
    if (leads.length === 0) {
      root.innerHTML = renderEmptyState({
        heading: "No saved leads yet",
        body: "Leads you save will appear here.",
      });
      return;
    }

    root.innerHTML = `
      ${renderContentBanner({
        eyebrow: "Your saved leads",
        heading: `${leads.length} lead${leads.length === 1 ? "" : "s"} saved`,
        body: "Revisit the opportunities you’ve saved.",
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
          showMoveToPassed: true,
          onMoveToPassed: handleMoveToPassed,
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

  async function handleMoveToPassed(lead) {
    await api.moveLeadToPassed(lead.id);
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
