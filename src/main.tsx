import { MarkdownView, Notice, Plugin, stringifyYaml } from "obsidian";
import HeatmapTrackerSettingsTab from "./settings";
import { TrackerData, TrackerSettings } from "./types";

import "./localization/i18n";

import i18n from "./localization/i18n";
import { getRenderHeatmapTracker, MountedHeatmap } from "./render";
import { registerHeatmapBasesView } from "./bases/heatmapBasesView";
import { renderHeatmapCodeblock } from "./codeblock/heatmapCodeblock";
import { DEFAULT_SETTINGS } from "./constants/defaultSettings";
import { HeatmapModal } from "./modals/HeatmapModal";
import { asyncHandler } from "./utils/asyncHandler";
import {
  CalendarData,
  calendarDataToTrackerData,
  readLegacyPalettes,
} from "./utils/heatmapCalendarCompat";

/** `app.plugins` is not part of Obsidian's public typings. */
interface AppWithPlugins {
  plugins?: { enabledPlugins?: Set<string> };
}

declare global {
  interface Window {
    renderHeatmapTracker?: (
      el: HTMLElement,
      trackerData: TrackerData,
      settings: TrackerSettings,
      onMounted?: (heatmap: MountedHeatmap) => void,
    ) => void;
    /** Drop-in for the unmaintained heatmap-calendar plugin. */
    renderHeatmapCalendar?: (
      el: HTMLElement,
      calendarData: CalendarData,
    ) => void;
  }
}

export default class HeatmapTrackerPlugin extends Plugin {
  settings: TrackerSettings = DEFAULT_SETTINGS;
  private ownsHeatmapCalendarGlobal = false;

  async onload() {
    await this.loadSettings();
    // Codeblock errors and modals can be shown before any React tree mounts, so
    // the language has to be set here rather than in App.tsx's effect.
    // A rejection here must not take the whole plugin down with it — i18next
    // falls back to English on its own.
    try {
      await i18n.changeLanguage(this.settings.language);
    } catch (e) {
      console.warn("Heatmap Tracker: could not switch language.", e);
    }
    this.addSettingTab(new HeatmapTrackerSettingsTab(this.app, this));

    this.addCommand({
      id: "insert-heatmap-tracker",
      // No "Heatmap Tracker" in the name: Obsidian already shows the plugin
      // name next to the command. The id keeps its historical value — changing
      // it would silently drop users' existing hotkey bindings.
      name: i18n.t("commands.insertHeatmap"),
      editorCallback: () => this.openInsertModal(),
    });

    // The modal is the primary way to use the plugin, so it gets a one-click
    // entry point rather than only living behind the command palette.
    this.addRibbonIcon(
      "calendar-days",
      i18n.t("commands.insertHeatmap"),
      () => {
        if (!this.app.workspace.getActiveViewOfType(MarkdownView)) {
          new Notice(i18n.t("notices.openNoteFirst"));
          return;
        }
        this.openInsertModal();
      },
    );

    this.registerMarkdownCodeBlockProcessor(
      "heatmap-tracker",
      (source, el, ctx) =>
        renderHeatmapCodeblock(this.app, this.settings, source, el, ctx),
    );

    const renderHeatmapTracker = getRenderHeatmapTracker(
      this.app,
      this.settings,
      asyncHandler(() => this.saveSettings()),
    );
    window.renderHeatmapTracker = renderHeatmapTracker;
    registerHeatmapBasesView(this, this.settings, renderHeatmapTracker);

    // Old heatmap-calendar codeblocks keep calling this global. Serving it
    // means existing notes render as-is once the old plugin is disabled. If
    // the old plugin is still enabled, leave its global alone — whichever
    // plugin loaded second would otherwise silently win the race.
    const appWithPlugins = this.app as unknown as AppWithPlugins;
    if (appWithPlugins.plugins?.enabledPlugins?.has("heatmap-calendar")) {
      return;
    }

    const legacyPalettes = await readLegacyPalettes(this.app);

    window.renderHeatmapCalendar = (el, calendarData) => {
      window.renderHeatmapTracker?.(
        el,
        calendarDataToTrackerData(calendarData) as TrackerData,
        // The tracker's own palettes win on a name clash; the old plugin's are
        // only there so `colors: "blue"` still resolves to something.
        {
          ...this.settings,
          palettes: { ...legacyPalettes, ...this.settings.palettes },
        },
      );
    };
    this.ownsHeatmapCalendarGlobal = true;
  }

  private openInsertModal() {
    new HeatmapModal(this.app, this.settings, (result) => {
      const markdownView = this.app.workspace.getActiveViewOfType(MarkdownView);
      if (!markdownView) return;

      markdownView.editor.replaceSelection(
        `\`\`\`heatmap-tracker\n${stringifyYaml(result)}\`\`\`\n`,
      );
    }).open();
  }

  onunload() {
    if (window.renderHeatmapTracker) {
      delete window.renderHeatmapTracker;
    }
    if (window.renderHeatmapCalendar && this.ownsHeatmapCalendarGlobal) {
      delete window.renderHeatmapCalendar;
    }
  }

  async loadSettings() {
    const settingsData: TrackerSettings = await this.loadData();

    this.settings = {
      ...DEFAULT_SETTINGS,
      ...settingsData,
      viewTabsVisibility: {
        ...DEFAULT_SETTINGS?.viewTabsVisibility,
        ...settingsData?.viewTabsVisibility,
      },
      palettes: {
        ...DEFAULT_SETTINGS?.palettes,
        ...settingsData?.palettes,
      },
    };
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}
