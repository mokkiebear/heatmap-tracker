import {
  BasesAllOptions,
  BasesView,
  Plugin,
  QueryController,
  requireApiVersion,
} from "obsidian";

import i18n from "src/localization/i18n";
import type { getRenderHeatmapTracker, MountedHeatmap } from "src/render";
import { TrackerSettings } from "src/types";
import { buildEntriesFromBases } from "src/utils/basesEntries";
import { renderHint } from "src/utils/codeblockError";

/** Stored in users' `.base` files; renaming it breaks their views. */
const VIEW_TYPE = "heatmap-tracker";

/** Also stored in `.base` files, as the names of the view's options. */
const OPTION = {
  value: "valueProperty",
  date: "dateProperty",
  layout: "layout",
  palette: "palette",
} as const;

function getOptions(settings: TrackerSettings): BasesAllOptions[] {
  return [
    {
      type: "property",
      key: OPTION.value,
      displayName: i18n.t("bases.value"),
      placeholder: i18n.t("bases.valuePlaceholder"),
    },
    {
      type: "property",
      key: OPTION.date,
      displayName: i18n.t("bases.date"),
      placeholder: i18n.t("bases.datePlaceholder"),
    },
    {
      type: "dropdown",
      key: OPTION.layout,
      displayName: i18n.t("bases.layout"),
      default: "default",
      options: {
        default: i18n.t("bases.layoutDefault"),
        monthly: i18n.t("bases.layoutMonthly"),
        month: i18n.t("bases.layoutMonth"),
        week: i18n.t("bases.layoutWeek"),
      },
    },
    {
      type: "dropdown",
      key: OPTION.palette,
      displayName: i18n.t("bases.palette"),
      default: "default",
      options: Object.fromEntries(
        Object.keys(settings.palettes).map((name) => [name, name]),
      ),
    },
  ];
}

/**
 * Offers the heatmap as a view of an Obsidian base, which needs no Dataview:
 * the base's own filters decide which notes count.
 *
 * Does nothing before Obsidian 1.10, where the API doesn't exist. The class is
 * declared in here for the same reason: `extends BasesView` at module level
 * would throw there and take the whole plugin down.
 */
export function registerHeatmapBasesView(
  plugin: Plugin,
  settings: TrackerSettings,
  renderHeatmap: ReturnType<typeof getRenderHeatmapTracker>,
): void {
  if (!requireApiVersion("1.10.0")) return;

  class HeatmapBasesView extends BasesView {
    type = VIEW_TYPE;
    private rootEl: HTMLElement;
    private heatmap: MountedHeatmap | null = null;
    private hintEl: HTMLElement | null = null;
    private shownOptions = "";

    constructor(controller: QueryController, parentEl: HTMLElement) {
      super(controller);
      this.rootEl = parentEl.createDiv({ cls: "heatmap-tracker-bases-view" });
    }

    onDataUpdated(): void {
      const palette = this.config.get(OPTION.palette);
      /** The part of `trackerData` that comes from the view's options. */
      const options = {
        layout: this.config.get(OPTION.layout) ?? "default",
        colorScheme: {
          paletteName: typeof palette === "string" ? palette : "default",
        },
      };
      const entries = buildEntriesFromBases(this.data.data, {
        valueProperty: this.config.getAsPropertyId(OPTION.value),
        dateProperty: this.config.getAsPropertyId(OPTION.date),
      });

      // Only an option change starts over; new data keeps the reader on the
      // year and tab they were looking at.
      const nextOptions = JSON.stringify(options);
      if (this.heatmap && nextOptions === this.shownOptions) {
        this.heatmap.setEntries(entries);
      } else {
        this.shownOptions = nextOptions;
        this.clear();
        renderHeatmap(
          this.rootEl,
          { ...options, entries },
          settings,
          (heatmap) => {
            this.heatmap = heatmap;
          },
        );
        this.hintEl = this.rootEl.createDiv();
      }

      this.hintEl?.empty();
      if (this.hintEl && entries.length === 0) {
        renderHint(
          this.hintEl,
          i18n.t("errors.noMatches.title"),
          i18n.t("bases.noEntries"),
        );
      }
    }

    onunload(): void {
      this.clear();
    }

    private clear(): void {
      this.heatmap?.unmount();
      this.heatmap = null;
      this.rootEl.empty();
    }
  }

  plugin.registerBasesView(VIEW_TYPE, {
    name: i18n.t("bases.viewName"),
    icon: "lucide-calendar-days",
    factory: (controller, containerEl) =>
      new HeatmapBasesView(controller, containerEl),
    options: () => getOptions(settings),
  });
}
