import i18n from "./localization/i18n";
import HeatmapTracker from "./main";
import {
  App,
  PluginSettingTab,
  Setting,
  SettingDefinitionItem,
} from "obsidian";
import languages from "./localization/languages.json";
import { IHeatmapView, WeekDisplayMode } from "./types";
import { PaletteSettings } from "./settings/palette.settings";

/** Prefix of the control keys for `settings.viewTabsVisibility[view]`. */
const VIEW_TAB_KEY = "viewTabsVisibility.";

const weekStartDayOptions = () => ({
  0: i18n.t("weekdaysLong.Sunday"),
  1: i18n.t("weekdaysLong.Monday"),
  2: i18n.t("weekdaysLong.Tuesday"),
  3: i18n.t("weekdaysLong.Wednesday"),
  4: i18n.t("weekdaysLong.Thursday"),
  5: i18n.t("weekdaysLong.Friday"),
  6: i18n.t("weekdaysLong.Saturday"),
});

const weekDisplayModeOptions = () => ({
  even: i18n.t("weekDisplayMode.even"),
  odd: i18n.t("weekDisplayMode.odd"),
  all: i18n.t("weekDisplayMode.all"),
  none: i18n.t("weekDisplayMode.none"),
});

/** Empties a declarative row so it can hold a whole block of its own. */
function blockRow(setting: Setting): HTMLElement {
  setting.settingEl.empty();
  setting.setClass("heatmap-tracker-settings-block");
  return setting.settingEl;
}

export default class HeatmapTrackerSettingsTab extends PluginSettingTab {
  plugin: HeatmapTracker;
  paletteSettings: PaletteSettings;

  constructor(app: App, plugin: HeatmapTracker) {
    super(app, plugin);
    this.plugin = plugin;
    this.paletteSettings = new PaletteSettings(this.plugin, this);
  }

  private displayWeekStartDaySettings() {
    const { containerEl } = this;
    new Setting(containerEl)
      .setName(i18n.t("settings.weekStartDay"))
      .setDesc(i18n.t("settings.weekStartDayDescription"))
      .addDropdown((dropdown) =>
        dropdown
          .addOptions(weekStartDayOptions())
          .setValue(this.plugin.settings.weekStartDay.toString())
          .onChange(async (value) => {
            this.plugin.settings.weekStartDay = Number(value);
            await this.plugin.saveSettings();
          }),
      );
  }

  private displayWeekDisplayModeSettings() {
    const { containerEl } = this;
    new Setting(containerEl)
      .setName(i18n.t("settings.weekDisplayMode.label"))
      .setDesc(i18n.t("settings.weekDisplayMode.description"))
      .addDropdown((dropdown) =>
        dropdown
          .addOptions(weekDisplayModeOptions())
          .setValue(this.plugin.settings.weekDisplayMode.toString())
          .onChange(async (value) => {
            this.plugin.settings.weekDisplayMode = value as WeekDisplayMode;
            await this.plugin.saveSettings();
          }),
      );
  }

  private displayLanguageSettings() {
    new Setting(this.containerEl)
      .setName(i18n.t("settings.language"))
      .setDesc(i18n.t("settings.chooseYourPreferredLanguage"))
      .addDropdown((dropdown) => {
        dropdown
          .addOptions(languages)
          .setValue(this.plugin.settings.language)
          .onChange(async (value) => {
            await this.setLanguage(value);
          });
      });
  }

  private async setLanguage(language: string) {
    await i18n.changeLanguage(language);
    this.plugin.settings.language = language;
    await this.plugin.saveSettings();
    this.refresh(); // Every label on the page is translated.
  }

  private displaySeparateMonthsSettings() {
    const { containerEl } = this;
    new Setting(containerEl)
      .setName(i18n.t("settings.separateMonths"))
      .setDesc(i18n.t("settings.separateMonthsDescription"))
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.separateMonths)
          .onChange(async (value) => {
            this.plugin.settings.separateMonths = value;
            await this.plugin.saveSettings();
          }),
      );
  }

  private displayShowWeekNumsSettings() {
    const { containerEl } = this;
    new Setting(containerEl)
      .setName(i18n.t("settings.showWeekNums"))
      .setDesc(i18n.t("settings.showWeekNumsDescription"))
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.showWeekNums)
          .onChange(async (value) => {
            this.plugin.settings.showWeekNums = value;
            await this.plugin.saveSettings();
          }),
      );
  }

  private displayViewTabsSettings() {
    const { containerEl } = this;

    new Setting(containerEl)
      .setName(i18n.t("settings.tabsVisibility"))
      .setHeading();

    for (const view of Object.values(IHeatmapView)) {
      new Setting(containerEl)
        .setName(`${i18n.t("tab")}: ${i18n.t(`view.${view}`)}`)
        .setDesc(
          i18n.t("settings.tabsVisibilityDescription", {
            viewKey: i18n.t(`view.${view}`),
          }),
        )
        .addToggle((toggle) =>
          toggle
            .setValue(this.plugin.settings.viewTabsVisibility[view] ?? true)
            .onChange(async (value) => {
              this.plugin.settings.viewTabsVisibility[view] = value;
              await this.plugin.saveSettings();
            }),
        );
    }
  }

  private displaySupportSection(containerEl: HTMLElement) {
    const supportSection = containerEl.createDiv({
      cls: "heatmap-tracker-settings-support-section",
    });

    new Setting(supportSection)
      .setName(i18n.t("support.header"))
      .setHeading()
      .setClass("heatmap-tracker-settings-support-section__header");

    supportSection.createEl("p", {
      cls: "heatmap-tracker-settings-support-section__text",
      text: i18n.t("support.text1"),
    });

    supportSection.createEl("p", {
      cls: "heatmap-tracker-settings-support-section__text",
      text: i18n.t("support.text2"),
    });

    supportSection.createEl("p", {
      cls: "heatmap-tracker-settings-support-section__text--highlight",
      text: i18n.t("support.cta"),
    });

    const supportSectionOptions = supportSection.createDiv({
      cls: "heatmap-tracker-settings-support-section__options",
    });

    // NOTE: the Ko-fi URL here differs from FUNDING_LINKS.koFi
    // (X8X11E578R vs mrubanau); both resolve, left as-is deliberately.
    // Text links, not the services' button images: loading those would contact
    // their servers every time the settings tab is opened.
    const donationButtons = [
      {
        href: "https://www.buymeacoffee.com/mrubanau",
        text: i18n.t("supporter.buyMeACoffee"),
      },
      {
        href: "https://ko-fi.com/X8X11E578R",
        text: i18n.t("supporter.koFi"),
      },
    ];

    for (const { href, text } of donationButtons) {
      supportSectionOptions.createDiv().createEl("a", {
        cls: "heatmap-tracker-settings-support-section__link",
        text,
        attr: { href, target: "_blank", rel: "noopener noreferrer" },
      });
    }
  }

  /**
   * The settings tab on Obsidian 1.13 and later, which renders these itself and
   * lists them in its settings search. `display()` below draws the same tab on
   * older versions: a setting added to one has to be added to the other.
   */
  getSettingDefinitions(): SettingDefinitionItem[] {
    return [
      {
        name: i18n.t("settings.language"),
        desc: i18n.t("settings.chooseYourPreferredLanguage"),
        control: { type: "dropdown", key: "language", options: languages },
      },
      {
        name: i18n.t("settings.weekStartDay"),
        desc: i18n.t("settings.weekStartDayDescription"),
        control: {
          type: "dropdown",
          key: "weekStartDay",
          options: weekStartDayOptions(),
        },
      },
      {
        name: i18n.t("settings.weekDisplayMode.label"),
        desc: i18n.t("settings.weekDisplayMode.description"),
        control: {
          type: "dropdown",
          key: "weekDisplayMode",
          options: weekDisplayModeOptions(),
        },
      },
      {
        name: i18n.t("settings.separateMonths"),
        desc: i18n.t("settings.separateMonthsDescription"),
        control: { type: "toggle", key: "separateMonths" },
      },
      {
        name: i18n.t("settings.showWeekNums"),
        desc: i18n.t("settings.showWeekNumsDescription"),
        control: { type: "toggle", key: "showWeekNums" },
      },
      {
        name: i18n.t("support.header"),
        searchable: false,
        render: (setting) => this.displaySupportSection(blockRow(setting)),
      },
      {
        type: "group",
        heading: i18n.t("settings.tabsVisibility"),
        items: Object.values(IHeatmapView).map((view) => ({
          name: `${i18n.t("tab")}: ${i18n.t(`view.${view}`)}`,
          desc: i18n.t("settings.tabsVisibilityDescription", {
            viewKey: i18n.t(`view.${view}`),
          }),
          control: { type: "toggle", key: `${VIEW_TAB_KEY}${view}` },
        })),
      },
      {
        type: "group",
        heading: i18n.t("settings.palettes"),
        items: [
          {
            name: i18n.t("settings.palettes"),
            desc: i18n.t("settings.addPaletteNote"),
            aliases: Object.keys(this.plugin.settings.palettes),
            render: (setting) =>
              this.paletteSettings.renderPalettes(blockRow(setting)),
          },
        ],
      },
    ];
  }

  getControlValue(key: string): unknown {
    const { settings } = this.plugin;

    if (key.startsWith(VIEW_TAB_KEY)) {
      const view = key.slice(VIEW_TAB_KEY.length) as IHeatmapView;
      return settings.viewTabsVisibility[view] ?? true;
    }
    // Dropdowns only deal in strings; the stored day is a number.
    if (key === "weekStartDay") return String(settings.weekStartDay);

    return settings[key as keyof typeof settings];
  }

  async setControlValue(key: string, value: unknown): Promise<void> {
    const { settings } = this.plugin;

    if (key === "language") return this.setLanguage(String(value));

    if (key.startsWith(VIEW_TAB_KEY)) {
      const view = key.slice(VIEW_TAB_KEY.length) as IHeatmapView;
      settings.viewTabsVisibility[view] = Boolean(value);
    } else if (key === "weekStartDay") {
      settings.weekStartDay = Number(value);
    } else {
      Object.assign(settings, { [key]: value });
    }

    await this.plugin.saveSettings();
  }

  /** Re-renders the tab after a change that alters its rows or labels. */
  refresh() {
    // `update()` exists from 1.13 on, where `display()` no longer redraws.
    if (typeof this.update === "function") {
      this.update();
    } else {
      this.display();
    }
  }

  display() {
    const { containerEl } = this;

    containerEl.empty();

    this.displayLanguageSettings();
    this.displayWeekStartDaySettings();
    this.displayWeekDisplayModeSettings();
    this.displaySeparateMonthsSettings();
    this.displayShowWeekNumsSettings();

    this.displaySupportSection(containerEl);

    this.displayViewTabsSettings();

    new Setting(containerEl).setName(i18n.t("settings.palettes")).setHeading();
    this.paletteSettings.renderPalettes(containerEl);
  }
}
