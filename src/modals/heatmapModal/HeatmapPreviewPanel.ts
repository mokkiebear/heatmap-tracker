import { App } from "obsidian";
import i18n from "src/localization/i18n";
import React from "react";
import { Entry, TrackerSettings } from "src/types";
import { getDataviewApi } from "src/utils/dataviewApi";
import { buildEntriesFromDataview } from "src/utils/dataviewEntries";
import { MountedHeatmap, renderApp } from "src/render";
import ReactApp from "src/App";
import {
  HeatmapModalFormState,
  buildFilters,
  buildPreviewTrackerData,
  buildTags,
} from "../heatmapModal.utils";

const PREVIEW_DEBOUNCE_MS = 200;

/**
 * The modal's right-hand column: validation errors, a "N matching notes"
 * line, and a debounced live render of the heatmap the form describes.
 * Owns its own React root, so the modal only has to call `dispose()`.
 */
export class HeatmapPreviewPanel {
  private errorsEl: HTMLElement;
  private matchesEl: HTMLElement;
  private previewContainer: HTMLDivElement;
  private preview: MountedHeatmap | null = null;
  private timer: number | null = null;

  constructor(
    private app: App,
    private settings: TrackerSettings,
    containerEl: HTMLElement,
  ) {
    this.errorsEl = containerEl.createDiv({
      cls: "heatmap-create-modal__errors",
    });
    containerEl.createEl("h3", {
      text: i18n.t("heatmapForm.preview"),
      cls: "heatmap-create-modal__section-heading",
    });
    this.matchesEl = containerEl.createDiv({
      cls: "heatmap-create-modal__matches",
    });
    this.previewContainer = containerEl.createDiv({
      cls: "heatmap-modal-preview",
    });
  }

  showErrors(errors: string[]) {
    this.errorsEl.empty();
    if (errors.length === 0) return;
    const list = this.errorsEl.createEl("ul");
    errors.forEach((error) => list.createEl("li", { text: error }));
  }

  /** Re-renders the preview a short while after the last form change. */
  schedule(state: HeatmapModalFormState) {
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => {
      this.timer = null;
      this.update(state);
    }, PREVIEW_DEBOUNCE_MS);
  }

  dispose() {
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    this.preview?.unmount();
    this.preview = null;
  }

  private update(state: HeatmapModalFormState) {
    this.preview?.unmount();
    this.previewContainer.empty();

    const entries = this.getPreviewEntries(state);
    this.renderMatchesSummary(state, entries.length);

    const container = this.previewContainer.createDiv({
      cls: "heatmap-tracker-container",
    });

    renderApp(
      container,
      this.app,
      this.settings,
      buildPreviewTrackerData(state, entries),
      React.createElement(ReactApp),
      (heatmap) => {
        this.preview = heatmap;
      },
    );
  }

  private getPreviewEntries(state: HeatmapModalFormState): Entry[] {
    const properties = state.properties.filter(Boolean);
    if (properties.length === 0) return [];

    const dv = getDataviewApi(this.app);
    if (!dv) return [];

    try {
      return buildEntriesFromDataview(dv, {
        path: state.path,
        property: properties.length === 1 ? properties[0] : properties,
        tags: buildTags(state),
        filters: buildFilters(state),
        aggregation: state.aggregation,
      });
    } catch (e) {
      console.warn("Heatmap Tracker: failed to build preview entries", e);
      return [];
    }
  }

  /**
   * The one number that tells the user whether their property/path/tags
   * actually select anything — without it an empty preview is
   * indistinguishable from a misspelled property name.
   */
  private renderMatchesSummary(state: HeatmapModalFormState, count: number) {
    this.matchesEl.empty();

    if (state.properties.filter(Boolean).length === 0) {
      this.matchesEl.toggleClass("is-empty", false);
      return;
    }

    const noDataview = !getDataviewApi(this.app);
    this.matchesEl.toggleClass("is-empty", count === 0 || noDataview);
    this.matchesEl.textContent = noDataview
      ? i18n.t("heatmapForm.noDataview")
      : count === 0
        ? i18n.t("heatmapForm.noMatches")
        : i18n.t("heatmapForm.matches", { count });
  }
}
