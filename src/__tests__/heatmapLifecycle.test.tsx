/**
 * A heatmap must not outlive the element it was drawn into. Every mounted tree
 * subscribes to the `i18n` singleton, so a tree nobody unmounts stays reachable
 * from it unless the subscription is weak.
 */
import { setFlagsFromString } from "node:v8";
import { runInNewContext } from "node:vm";
import { act } from "@testing-library/react";
import { App } from "obsidian";

import i18n from "src/localization/i18n";
import { getRenderHeatmapTracker, MountedHeatmap } from "src/render";
import { makeSettings, makeTrackerData } from "src/test-utils";

setFlagsFromString("--expose_gc");
const collectGarbage = runInNewContext("gc") as () => void;

const listenerCount = () =>
  (i18n as unknown as { listeners: Set<unknown> }).listeners.size;

const renderHeatmap = getRenderHeatmapTracker(new App(), makeSettings());

describe("heatmap lifecycle", () => {
  it("hands itself to the caller, and unmounting it unsubscribes", async () => {
    const before = listenerCount();
    const el = document.createElement("div");
    let heatmap: MountedHeatmap | undefined;

    await act(async () => {
      renderHeatmap(
        el,
        makeTrackerData({ year: 2024 }),
        undefined,
        (mounted) => {
          heatmap = mounted;
        },
      );
    });
    expect(el.querySelector(".heatmap-tracker__container")).not.toBeNull();
    expect(listenerCount()).toBeGreaterThan(before);

    await act(async () => heatmap?.unmount());
    expect(listenerCount()).toBe(before);
  });

  it("does not keep a dropped listener alive", async () => {
    const before = listenerCount();
    (() => {
      for (let i = 0; i < 50; i++) i18n.onLanguageChanged(() => void i);
    })();
    expect(listenerCount()).toBe(before + 50);

    // A WeakRef target survives until the current job ends.
    await new Promise((resolve) => setTimeout(resolve, 0));
    collectGarbage();

    // Subscribing sweeps the collected ones.
    const kept = jest.fn();
    const unsubscribe = i18n.onLanguageChanged(kept);
    expect(listenerCount()).toBe(before + 1);

    await i18n.changeLanguage("ru");
    expect(kept).toHaveBeenCalledWith("ru");

    unsubscribe();
    await i18n.changeLanguage("en");
    expect(kept).toHaveBeenCalledTimes(1);
  });
});
