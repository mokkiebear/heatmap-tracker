import { App, Modal, Setting } from "obsidian";
import i18n from "src/localization/i18n";
import { LegendEntry } from "src/utils/report/legend";
import {
  addColorCell,
  applyVisibilityClasses,
  numberInput,
  valueOverrideInput,
} from "./rowControls";

/**
 * Per-palette-color fixed value and day-count weight, which don't fit in the
 * gradient-mode squashed row (which has room for one shared label only).
 * A weight of 0 already excludes a color, so there is no separate toggle.
 * Mutates the parent modal's entry objects in place — closing is saving.
 */
export class GradientWeightsModal extends Modal {
  constructor(
    app: App,
    private entries: LegendEntry[],
  ) {
    super(app);
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.modalEl.addClass("heatmap-legend-modal");
    this.titleEl.setText(i18n.t("report.legendEditor.weightsTitle"));

    contentEl.createEl("p", {
      cls: "heatmap-legend-modal__hint heatmap-legend-modal__hint--italic",
      text: i18n.t("report.legendEditor.weightsIntro"),
    });

    this.renderRows(contentEl.createDiv({ cls: "heatmap-legend-modal__list" }));

    new Setting(contentEl).addButton((btn) =>
      btn
        .setButtonText(i18n.t("report.actions.done"))
        .setCta()
        .onClick(() => this.close()),
    );
  }

  onClose() {
    this.contentEl.empty();
  }

  private renderRows(container: HTMLElement) {
    container.empty();

    this.entries.forEach((entry) => {
      const row = container.createDiv({ cls: "heatmap-legend-modal__row" });
      applyVisibilityClasses(row, [entry]);
      addColorCell(row, entry.color, entry.color);

      valueOverrideInput(row, entry);

      numberInput(row, {
        cls: "heatmap-legend-modal__weight-input",
        placeholder: i18n.t("report.legendEditor.weightPlaceholder"),
        ariaLabel: i18n.t("report.legendEditor.weightTooltip"),
        get: () => entry.countWeight,
        set: (value) => {
          entry.countWeight = value;
        },
      }).setAttribute("min", "0");
    });
  }
}
