import { App } from "obsidian";

import { createRoot } from "react-dom/client";
import { StrictMode } from "react";

import { Entry, TrackerData, TrackerSettings } from "./types";
import ReactApp from "./App";
import { HeatmapProvider } from "./context/heatmap/heatmap.context";

import { mergeTrackerData } from "./utils/core";

import { notify } from "./utils/notify";
import { validateTrackerData } from "./schemas/validation";
import { AppContext } from "./context/app/app.context";
import { DEFAULT_TRACKER_DATA } from "./constants/defaultTrackerData";

/** A heatmap on screen, for a caller that outlives a single render. */
export interface MountedHeatmap {
  /** Redraws with new data, keeping the year and tab the reader is on. */
  setEntries(entries: Entry[]): void;
  unmount(): void;
}

export function renderApp(
  container: HTMLDivElement,
  app: App,
  pluginSettings: TrackerSettings,
  inputTrackerData: unknown,
  component: React.JSX.Element,
  onMounted?: (heatmap: MountedHeatmap) => void,
  onSettingsChange?: (settings: TrackerSettings) => void,
) {
  const root = createRoot(container);

  let trackerData = mergeTrackerData(
    DEFAULT_TRACKER_DATA,
    inputTrackerData as TrackerData,
  );

  try {
    trackerData = validateTrackerData(trackerData);
  } catch (e) {
    notify((e as Error).message, 0);
  }

  const draw = (data: TrackerData) =>
    root.render(
      <StrictMode>
        <AppContext.Provider value={app}>
          <HeatmapProvider
            trackerData={data}
            settings={pluginSettings}
            onSettingsChange={onSettingsChange}
          >
            {component}
          </HeatmapProvider>
        </AppContext.Provider>
      </StrictMode>,
    );

  draw(trackerData);
  onMounted?.({
    // Not validated again: the entries are built by the plugin, and repeating a
    // complaint about the rest of the config on every refresh would be noise.
    setEntries: (entries) => draw({ ...trackerData, entries }),
    unmount: () => root.unmount(),
  });

  return container;
}

export function getRenderHeatmapTracker(
  app: App,
  pluginSettings: TrackerSettings,
  onSettingsChange?: (settings: TrackerSettings) => void,
) {
  return function renderHeatmapTracker(
    el: HTMLElement,
    inputTrackerData: unknown = DEFAULT_TRACKER_DATA,
    settings: TrackerSettings = pluginSettings,
    onMounted?: (heatmap: MountedHeatmap) => void,
  ) {
    const container = el.createDiv({
      cls: "heatmap-tracker-container",
      attr: {
        "data-htp-name": (inputTrackerData as TrackerData)?.heatmapTitle ?? "",
      },
    });

    return renderApp(
      container,
      app,
      settings,
      inputTrackerData,
      <ReactApp />,
      onMounted,
      onSettingsChange,
    );
  };
}
