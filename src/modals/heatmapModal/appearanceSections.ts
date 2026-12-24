import { Setting, setIcon } from "obsidian";
import i18n from "src/localization/i18n";
import { IHeatmapView } from "src/types";
import { DateRangeMode, HeatmapLayout } from "../heatmapModal.utils";
import {
  HeatmapFormHost,
  addListButton,
  addNumberSetting,
  addTextSetting,
  addToggleSetting,
} from "./formControls";

/** Layout, date range and the year field. */
export function renderLayoutSection(
  host: HeatmapFormHost,
  contentEl: HTMLElement,
) {
  addTextSetting(
    host,
    contentEl,
    "heatmapSubtitle",
    i18n.t("heatmapForm.subtitle"),
    i18n.t("heatmapForm.subtitleDesc"),
  );

  new Setting(contentEl)
    .setName(i18n.t("heatmapForm.layout"))
    .addDropdown((dropdown) => {
      dropdown.addOption("default", i18n.t("heatmapForm.layoutDefault"));
      dropdown.addOption("monthly", i18n.t("heatmapForm.layoutMonthly"));
      dropdown.addOption("month", i18n.t("heatmapForm.layoutMonth"));
      dropdown.addOption("week", i18n.t("heatmapForm.layoutWeek"));
      dropdown.setValue(host.state.layout);
      dropdown.onChange((value) => {
        host.state.layout = value as HeatmapLayout;
        updateSeparateMonthsVisibility();
        host.refresh();
      });
    });

  new Setting(contentEl)
    .setName(i18n.t("heatmapForm.dateRange"))
    .setDesc(i18n.t("heatmapForm.dateRangeDesc"))
    .addDropdown((dropdown) => {
      dropdown.addOption("full-year", i18n.t("heatmapForm.fullYear"));
      dropdown.addOption("days", i18n.t("heatmapForm.lastDays"));
      dropdown.addOption("months", i18n.t("heatmapForm.lastMonths"));
      dropdown.addOption("custom", i18n.t("heatmapForm.customRange"));
      dropdown.setValue(host.state.dateRangeMode);
      dropdown.onChange((value) => {
        host.state.dateRangeMode = value as DateRangeMode;
        renderDateRangeFields();
        updateYearVisibility();
        host.refresh();
      });
    });

  const dateRangeFieldsEl = contentEl.createDiv();

  function renderDateRangeFields() {
    dateRangeFieldsEl.empty();

    switch (host.state.dateRangeMode) {
      case "days":
        addNumberSetting(
          host,
          dateRangeFieldsEl,
          "daysToShow",
          i18n.t("heatmapForm.daysToShow"),
        );
        break;
      case "months":
        addNumberSetting(
          host,
          dateRangeFieldsEl,
          "monthsToShow",
          i18n.t("heatmapForm.monthsToShow"),
          { desc: i18n.t("heatmapForm.monthsToShowDesc") },
        );
        break;
      case "custom":
        new Setting(dateRangeFieldsEl)
          .setName(i18n.t("heatmapForm.startEndDate"))
          .addText((text) => {
            text.inputEl.type = "date";
            text.setValue(host.state.startDate);
            text.onChange((value) => {
              host.state.startDate = value;
              host.refresh();
            });
          })
          .addText((text) => {
            text.inputEl.type = "date";
            text.setValue(host.state.endDate);
            text.onChange((value) => {
              host.state.endDate = value;
              host.refresh();
            });
          });
        break;
      case "full-year":
      default:
        break;
    }
  }

  renderDateRangeFields();

  const yearSettingEl = new Setting(contentEl)
    .setName(i18n.t("heatmapForm.year"))
    .setDesc(i18n.t("heatmapForm.yearDesc"))
    .addText((text) => {
      text.inputEl.type = "number";
      text.setValue(String(host.state.year));
      text.onChange((value) => {
        host.state.year = Number(value);
        host.refresh();
      });
    }).settingEl;

  function updateYearVisibility() {
    // A date range pins its own dates, so `year` does nothing — don't show a
    // field the heatmap will ignore.
    yearSettingEl.toggleClass(
      "is-hidden",
      host.state.dateRangeMode !== "full-year",
    );
  }

  updateYearVisibility();

  const separateMonthsSettingEl = addToggleSetting(
    host,
    contentEl,
    "separateMonths",
    i18n.t("settings.separateMonths"),
    i18n.t("heatmapForm.separateMonthsDesc"),
  ).settingEl;

  function updateSeparateMonthsVisibility() {
    // Only the default week-column grid draws month gaps.
    separateMonthsSettingEl.toggleClass(
      "is-hidden",
      host.state.layout !== "default",
    );
  }

  updateSeparateMonthsVisibility();
}

/** Palette choice, optional custom color list, current-day border. */
export function renderAppearanceSection(
  host: HeatmapFormHost,
  contentEl: HTMLElement,
) {
  new Setting(contentEl)
    .setName(i18n.t("heatmapForm.palette"))
    .addDropdown((dropdown) => {
      Object.keys(host.settings.palettes).forEach((p) => {
        dropdown.addOption(p, p);
      });
      dropdown.setValue(host.state.palette);
      dropdown.onChange((value) => {
        host.state.palette = value;
        host.refresh();
      });
    });

  new Setting(contentEl)
    .setName(i18n.t("heatmapForm.customColors"))
    .setDesc(i18n.t("heatmapForm.customColorsDesc"))
    .addToggle((toggle) => {
      toggle.setValue(host.state.useCustomColors);
      toggle.onChange((value) => {
        host.state.useCustomColors = value;
        customColorsEl.toggleClass("is-hidden", !value);
        host.refresh();
      });
    });

  const customColorsEl = contentEl.createDiv({
    cls: "heatmap-create-modal__custom-colors",
  });
  customColorsEl.toggleClass("is-hidden", !host.state.useCustomColors);

  function renderCustomColorsEditor() {
    customColorsEl.empty();

    const list = customColorsEl.createDiv({
      cls: "heatmap-create-modal__color-list",
    });

    host.state.customColors.forEach((color, index) => {
      const row = list.createDiv({ cls: "heatmap-create-modal__color-row" });

      const swatch = row.createDiv({
        cls: "heatmap-create-modal__color-swatch",
      });
      swatch.style.backgroundColor = color;

      const input = row.createEl("input", {
        cls: "heatmap-create-modal__color-input",
        attr: { type: "text" },
        value: color,
      });
      input.addEventListener("input", () => {
        swatch.style.backgroundColor = input.value;
        host.state.customColors[index] = input.value;
        host.refresh();
      });

      const removeBtn = row.createEl("button", {
        cls: "clickable-icon heatmap-create-modal__chip-remove",
        attr: { "aria-label": i18n.t("settings.removeColor") },
      });
      setIcon(removeBtn, "x");
      removeBtn.addEventListener("click", () => {
        host.state.customColors.splice(index, 1);
        renderCustomColorsEditor();
        host.refresh();
      });
    });

    addListButton(customColorsEl, i18n.t("settings.addColor"), () => {
      host.state.customColors.push("#7bc96f");
      renderCustomColorsEditor();
      host.refresh();
    });
  }

  renderCustomColorsEditor();

  addToggleSetting(
    host,
    contentEl,
    "showCurrentDayBorder",
    i18n.t("heatmapForm.currentDayBorder"),
  );
}

/** Intensity scale bounds and the out-of-range/falsy handling toggles. */
export function renderIntensitySection(
  host: HeatmapFormHost,
  contentEl: HTMLElement,
) {
  new Setting(contentEl)
    .setName(i18n.t("heatmapForm.scale"))
    .setDesc(i18n.t("heatmapForm.scaleDesc"))
    .addText((text) => {
      text.setPlaceholder(i18n.t("heatmapForm.min"));
      text.inputEl.type = "number";
      text.setValue(host.state.scaleStart);
      text.onChange((value) => {
        host.state.scaleStart = value;
        host.refresh();
      });
    })
    .addText((text) => {
      text.setPlaceholder(i18n.t("heatmapForm.max"));
      text.inputEl.type = "number";
      text.setValue(host.state.scaleEnd);
      text.onChange((value) => {
        host.state.scaleEnd = value;
        host.refresh();
      });
    });

  addNumberSetting(
    host,
    contentEl,
    "defaultIntensity",
    i18n.t("heatmapForm.defaultIntensity"),
    {
      desc: i18n.t("heatmapForm.defaultIntensityDesc"),
      placeholder: "4",
    },
  );

  addToggleSetting(
    host,
    contentEl,
    "showOutOfRange",
    i18n.t("heatmapForm.outOfRange"),
    i18n.t("heatmapForm.outOfRangeDesc"),
  );

  addToggleSetting(
    host,
    contentEl,
    "excludeFalsy",
    i18n.t("heatmapForm.excludeFalsy"),
    i18n.t("heatmapForm.excludeFalsyDesc"),
  );

  new Setting(contentEl)
    .setName(i18n.t("heatmapForm.combine"))
    .setDesc(
      i18n.t("heatmapForm.combineDesc", {
        average: i18n.t("heatmapForm.average"),
      }),
    )
    .addDropdown((dropdown) => {
      dropdown.addOption("sum", i18n.t("heatmapForm.sum"));
      dropdown.addOption("average", i18n.t("heatmapForm.average"));
      dropdown.setValue(host.state.aggregation);
      dropdown.onChange((value) => {
        host.state.aggregation = value as "sum" | "average";
        host.refresh();
      });
    });
}

/** Which chrome elements are visible, and the default tab. */
export function renderUiSection(host: HeatmapFormHost, contentEl: HTMLElement) {
  // The only toggle that doesn't re-render the preview: it changes nothing
  // visible, and re-running the preview on it would just be noise.
  new Setting(contentEl)
    .setName(i18n.t("heatmapForm.disableFileCreation"))
    .setDesc(i18n.t("heatmapForm.disableFileCreationDesc"))
    .addToggle((toggle) => {
      toggle.setValue(host.state.disableFileCreation);
      toggle.onChange((value) => {
        host.state.disableFileCreation = value;
      });
    });

  addToggleSetting(host, contentEl, "hideTabs", i18n.t("heatmapForm.hideTabs"));
  addToggleSetting(host, contentEl, "hideYear", i18n.t("heatmapForm.hideYear"));
  addToggleSetting(
    host,
    contentEl,
    "hideTitle",
    i18n.t("heatmapForm.hideTitle"),
  );
  addToggleSetting(
    host,
    contentEl,
    "hideSubtitle",
    i18n.t("heatmapForm.hideSubtitle"),
  );
  addToggleSetting(
    host,
    contentEl,
    "showWeekNums",
    i18n.t("settings.showWeekNums"),
  );

  new Setting(contentEl)
    .setName(i18n.t("heatmapForm.defaultView"))
    .addDropdown((dropdown) => {
      Object.values(IHeatmapView).forEach((v) => {
        dropdown.addOption(v, i18n.t(`view.${v}`));
      });
      dropdown.setValue(host.state.defaultView);
      dropdown.onChange((value) => {
        host.state.defaultView = value as IHeatmapView;
        host.refresh();
      });
    });
}
