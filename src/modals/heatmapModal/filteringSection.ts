import { Setting } from "obsidian";
import i18n from "src/localization/i18n";
import { normalizeTag } from "src/utils/dataviewEntries";
import { ChipList } from "../components/ChipList";
import { getVaultTags } from "../vaultSuggestions";
import { FilterOperator } from "../heatmapModal.utils";
import {
  HeatmapFormHost,
  PROPERTY_DATALIST_ID,
  addListButton,
} from "./formControls";

/** Tag filter plus the "additional conditions" (frontmatter) filter rows. */
export function renderFilteringSection(
  host: HeatmapFormHost,
  contentEl: HTMLElement,
) {
  new Setting(contentEl)
    .setName(i18n.t("heatmapForm.tags"))
    .setDesc(i18n.t("heatmapForm.tagsDesc"));

  new ChipList(contentEl, {
    getValues: () => host.state.tags,
    add: (value) => host.state.tags.push(normalizeTag(value)),
    remove: (value) => {
      host.state.tags = host.state.tags.filter((t) => t !== value);
    },
    getSuggestions: () => getVaultTags(host.app),
    addPlaceholder: i18n.t("heatmapForm.tagPlaceholder"),
    emptyLabel: i18n.t("heatmapForm.noTags"),
    onChange: () => host.refresh(),
  });

  new Setting(contentEl)
    .setName(i18n.t("heatmapForm.conditions"))
    .setDesc(i18n.t("heatmapForm.conditionsDesc"));

  const filtersEl = contentEl.createDiv({
    cls: "heatmap-create-modal__filters",
  });

  function renderFiltersEditor() {
    filtersEl.empty();

    host.state.filters.forEach((filter, index) => {
      const row = new Setting(filtersEl).setClass(
        "heatmap-create-modal__filter-row",
      );

      row.addText((text) => {
        text.setPlaceholder(i18n.t("heatmapForm.property"));
        text.inputEl.setAttribute("list", PROPERTY_DATALIST_ID);
        text.setValue(filter.property);
        text.onChange((value) => {
          host.state.filters[index].property = value;
          host.refresh();
        });
      });

      row.addDropdown((dropdown) => {
        dropdown.addOption("equals", i18n.t("heatmapForm.equals"));
        dropdown.addOption("contains", i18n.t("heatmapForm.contains"));
        dropdown.addOption("notEmpty", i18n.t("heatmapForm.notEmpty"));
        dropdown.setValue(filter.operator);
        dropdown.onChange((value) => {
          host.state.filters[index].operator = value as FilterOperator;
          renderFiltersEditor();
          host.refresh();
        });
      });

      if (filter.operator !== "notEmpty") {
        row.addText((text) => {
          text.setPlaceholder(i18n.t("heatmapForm.value"));
          text.setValue(filter.value);
          text.onChange((value) => {
            host.state.filters[index].value = value;
            host.refresh();
          });
        });
      }

      row.addExtraButton((btn) => {
        btn
          .setIcon("x")
          .setTooltip(i18n.t("heatmapForm.removeCondition"))
          .onClick(() => {
            host.state.filters.splice(index, 1);
            renderFiltersEditor();
            host.refresh();
          });
      });
    });

    addListButton(filtersEl, i18n.t("heatmapForm.addCondition"), () => {
      host.state.filters.push({ property: "", operator: "equals", value: "" });
      renderFiltersEditor();
      host.refresh();
    });
  }

  renderFiltersEditor();
}
