import { act } from "@testing-library/react";
import { App, Component, MarkdownPostProcessorContext } from "obsidian";

import {
  REFRESH_DEBOUNCE_MS,
  renderHeatmapCodeblock,
} from "src/codeblock/heatmapCodeblock";
import { getRenderHeatmapTracker } from "src/render";
import { makeSettings } from "src/test-utils";

jest.mock("obsidian", () => ({
  ...jest.requireActual("src/__mocks__/obsidian"),
  parseYaml: JSON.parse,
}));
jest.mock("obsidian-daily-notes-interface", () => ({
  getDailyNoteSettings: () => ({}),
}));

type Page = Record<string, unknown> & { file: { name: string; path: string } };

const page = (name: string, steps?: number): Page => ({
  file: { name, path: `${name}.md` },
  ...(steps === undefined ? {} : { steps }),
});

/** A vault with Dataview: `pages` is what a query returns right now. */
function vault(pages: Page[]) {
  const listeners = new Set<() => void>();
  const state = { pages, queries: 0 };
  const wrap = (list: Page[]) => ({
    where: (test: (page: Page) => boolean) => wrap(list.filter(test)),
    [Symbol.iterator]: () => list[Symbol.iterator](),
  });
  const api = {
    pages: () => {
      state.queries++;
      return wrap(state.pages);
    },
  };
  const app = {
    plugins: { plugins: { dataview: { api } } },
    metadataCache: {
      on: (name: string, callback: () => void) => {
        expect(name).toBe("dataview:metadata-change");
        listeners.add(callback);
        return { off: () => listeners.delete(callback) };
      },
    },
  } as unknown as App;

  return { app, state, listeners, change: () => listeners.forEach((l) => l()) };
}

async function renderBlock(app: App, params: Record<string, unknown>) {
  const el = document.createElement("div");
  const children: Component[] = [];
  const ctx = {
    addChild: (child: Component) => {
      children.push(child);
      child.load();
    },
  } as unknown as MarkdownPostProcessorContext;

  await act(() =>
    renderHeatmapCodeblock(
      app,
      makeSettings(),
      JSON.stringify(params),
      el,
      ctx,
    ),
  );
  return { el, children };
}

const filledBoxes = (el: HTMLElement) =>
  [...el.querySelectorAll("[data-htp-date]")]
    .filter((box) => box.classList.contains("hasData"))
    .map((box) => box.getAttribute("data-htp-date"));

const hint = (el: HTMLElement) =>
  el.querySelector(".heatmap-tracker-message--hint");

const settle = () =>
  act(async () => {
    jest.advanceTimersByTime(REFRESH_DEBOUNCE_MS);
  });

beforeEach(() => {
  jest.useFakeTimers();
  window.renderHeatmapTracker = getRenderHeatmapTracker(
    new App(),
    makeSettings(),
  );
});

afterEach(() => {
  jest.useRealTimers();
  delete window.renderHeatmapTracker;
});

describe("heatmap-tracker codeblock", () => {
  const params = { property: "steps", year: 2024 };

  it("picks up a changed note without being rendered again", async () => {
    const { app, state, change } = vault([]);
    const { el } = await renderBlock(app, params);
    expect(filledBoxes(el)).toEqual([]);
    expect(hint(el)).not.toBeNull();

    state.pages = [page("2024-03-05", 10)];
    change();
    await settle();

    expect(filledBoxes(el)).toEqual(["2024-03-05"]);
    expect(hint(el)).toBeNull();
    expect(el.querySelectorAll(".heatmap-tracker__container")).toHaveLength(1);
  });

  it("keeps the year the reader paged to", async () => {
    const { app, state, change } = vault([page("2024-03-05", 10)]);
    const { el } = await renderBlock(app, params);

    const back = el.querySelector<HTMLElement>(".heatmap-tracker-arrow.left");
    await act(async () => back?.click());
    expect(filledBoxes(el)).toEqual([]);

    state.pages = [page("2024-03-05", 10), page("2023-07-01", 4)];
    change();
    await settle();

    expect(filledBoxes(el)).toEqual(["2023-07-01"]);
  });

  it("queries once for a burst of changes", async () => {
    const { app, state, change } = vault([page("2024-03-05", 10)]);
    await renderBlock(app, params);
    const before = state.queries;

    for (let i = 0; i < 20; i++) change();
    await settle();

    expect(state.queries).toBe(before + 1);
  });

  it("stops listening and drops its heatmap on unload", async () => {
    const { app, state, listeners, change } = vault([page("2024-03-05", 10)]);
    const { el, children } = await renderBlock(app, params);
    const before = state.queries;

    change();
    await act(async () => children.forEach((child) => child.unload()));
    await settle();

    expect(listeners.size).toBe(0);
    expect(state.queries).toBe(before);
    expect(el.querySelector(".heatmap-tracker__container")).toBeNull();
  });

  it("leaves entries written into the codeblock alone", async () => {
    const { app, state, change } = vault([]);
    const { el } = await renderBlock(app, {
      ...params,
      entries: [{ date: "2024-01-10", intensity: 1 }],
    });

    state.pages = [page("2024-03-05", 10)];
    change();
    await settle();

    expect(filledBoxes(el)).toEqual(["2024-01-10"]);
  });

  it("explains a codeblock without a property", async () => {
    const { el, children } = await renderBlock(vault([]).app, {});

    expect(el.querySelector(".heatmap-tracker-message--error")).not.toBeNull();
    expect(children).toEqual([]);
  });
});
