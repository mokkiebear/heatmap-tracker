import { Setting } from "obsidian";
import i18n from "src/localization/i18n";
import { ChipList } from "../components/ChipList";
import { getVaultProperties } from "../vaultSuggestions";
import {
  HeatmapFormHost,
  PROPERTY_DATALIST_ID,
  addTextSetting,
} from "./formControls";

/**
 * Everything needed for a working heatmap: which properties to read, where
 * to read them from, and the title. Stays visible; the rest of the form is
 * behind collapsible sections.
 */
export function renderEssentialsSection(
  host: HeatmapFormHost,
  contentEl: HTMLElement,
) {
  new Setting(contentEl).setName(i18n.t("heatmapForm.properties")).setDesc(
    i18n.t("heatmapForm.propertiesDesc", {
      setting: i18n.t("heatmapForm.combine"),
      average: i18n.t("heatmapForm.average"),
    }),
  );

  const propertyChipList = new ChipList(contentEl, {
    getValues: () => host.state.properties,
    add: (value) => host.state.properties.push(value),
    remove: (value) => {
      host.state.properties = host.state.properties.filter((p) => p !== value);
    },
    getSuggestions: () => getVaultProperties(host.app, host.state.path),
    addPlaceholder: i18n.t("heatmapForm.propertyPlaceholder"),
    emptyLabel: i18n.t("heatmapForm.noProperties"),
    onChange: () => host.refresh(),
  });

  addTextSetting(
    host,
    contentEl,
    "path",
    i18n.t("heatmapForm.path"),
    i18n.t("heatmapForm.pathDesc"),
    () => {
      propertyChipList.refreshSuggestions();
      refreshPropertyDatalist();
    },
  );

  addTextSetting(
    host,
    contentEl,
    "heatmapTitle",
    i18n.t("heatmapForm.title"),
    i18n.t("heatmapForm.titleDesc"),
  );

  // The property datalist is shared with the filter rows further down, so it
  // has to exist before any of them render.
  const datalistEl = contentEl.createEl("datalist", {
    attr: { id: PROPERTY_DATALIST_ID },
  });

  function refreshPropertyDatalist() {
    datalistEl.empty();
    getVaultProperties(host.app, host.state.path).forEach((p) => {
      datalistEl.createEl("option", { attr: { value: p } });
    });
  }

  refreshPropertyDatalist();
}
