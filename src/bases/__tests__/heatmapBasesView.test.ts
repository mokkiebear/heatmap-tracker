import { act } from "@testing-library/react";
import {
  App,
  BasesEntry,
  BasesViewRegistration,
  BooleanValue,
  DateValue,
  NullValue,
  NumberValue,
  Plugin,
  StringValue,
  Value,
} from "obsidian";

import { registerHeatmapBasesView } from "src/bases/heatmapBasesView";
import { getRenderHeatmapTracker } from "src/render";
import { makeSettings } from "src/test-utils";
import { buildEntriesFromBases } from "src/utils/basesEntries";

let supportsBases = true;
jest.mock("obsidian", () => ({
  ...jest.requireActual("src/__mocks__/obsidian"),
  requireApiVersion: () => supportsBases,
}));
jest.mock("obsidian-daily-notes-interface", () => ({
  getDailyNoteSettings: () => ({ format: "DD-MM-YYYY" }),
}));

// Obsidian builds these itself; its typings declare no usable constructor.
const make = (Type: unknown, value?: unknown) =>
  new (Type as new (value: unknown) => Value)(value);

const row = (basename: string, values: Record<string, Value> = {}) =>
  ({
    file: { basename, path: `${basename}.md` },
    getValue: (id: string) => values[id] ?? null,
  }) as unknown as BasesEntry;

describe("buildEntriesFromBases", () => {
  const value = "note.value";
  const read = (cell: Value) =>
    buildEntriesFromBases([row("2024-01-02", { [value]: cell })], {
      valueProperty: value,
      dateProperty: null,
    }).map((entry) => entry.intensity);

  it.each([
    ["a number", make(NumberValue, 7.5), [7.5]],
    ["zero", make(NumberValue, 0), [0]],
    ["numeric text", make(StringValue, "5 km"), [5]],
    ["a ticked checkbox", make(BooleanValue, true), [1]],
    ["an unticked checkbox", make(BooleanValue, false), [0]],
    ["a date", make(DateValue, "2024-01-02"), [1]],
    ["no value", make(NullValue), []],
  ])("reads %s", (_name, cell, expected) => {
    expect(read(cell)).toEqual(expected);
  });

  it("counts notes when no value is chosen", () => {
    const entries = buildEntriesFromBases([row("2024-01-02")], {
      valueProperty: null,
      dateProperty: null,
    });
    expect(entries).toEqual([
      { date: "2024-01-02", filePath: "2024-01-02.md", intensity: 1 },
    ]);
  });

  it("dates a note by its name, in ISO or the Daily Notes format", () => {
    const entries = buildEntriesFromBases(
      [row("2024-01-02 Tuesday"), row("03-01-2024"), row("Groceries")],
      { valueProperty: null, dateProperty: null },
    );
    expect(entries.map((entry) => entry.date)).toEqual([
      "2024-01-02",
      "2024-01-03",
    ]);
  });

  it("dates a note by the chosen property, whatever its name says", () => {
    const date = "note.date";
    const entries = buildEntriesFromBases(
      [
        row("2020-01-01", { [date]: make(DateValue, "2024-05-06T23:59:00") }),
        row("a", { [date]: make(StringValue, "2024-05-07") }),
        row("2020-01-02"),
      ],
      { valueProperty: null, dateProperty: date },
    );
    expect(entries.map((entry) => entry.date)).toEqual([
      "2024-05-06",
      "2024-05-07",
    ]);
  });
});

describe("heatmap view for Bases", () => {
  const settings = makeSettings();

  function register() {
    let registration: BasesViewRegistration | undefined;
    const plugin = {
      registerBasesView: (_id: string, view: BasesViewRegistration) => {
        registration = view;
        return true;
      },
    } as unknown as Plugin;
    registerHeatmapBasesView(
      plugin,
      settings,
      getRenderHeatmapTracker(new App(), settings),
    );
    return registration!;
  }

  function open(options: Record<string, string>) {
    const el = document.createElement("div");
    const view = register().factory({} as never, el);
    view.config = {
      get: (key: string) => options[key],
      getAsPropertyId: (key: string) => options[key] ?? null,
    } as never;
    const show = (rows: BasesEntry[]) =>
      act(async () => {
        view.data = { data: rows } as never;
        view.onDataUpdated();
      });
    return { el, view, show };
  }

  const year = new Date().getFullYear();
  const filled = (el: HTMLElement) => el.querySelectorAll(".hasData").length;

  it("stays out of the way before Obsidian 1.10", () => {
    supportsBases = false;
    try {
      expect(() =>
        registerHeatmapBasesView({} as Plugin, settings, jest.fn()),
      ).not.toThrow();
    } finally {
      supportsBases = true;
    }
  });

  it("offers every palette from the settings", () => {
    const options = register().options?.({} as never) ?? [];
    const palette = options.find(
      (option) => "key" in option && option.key === "palette",
    ) as { options: Record<string, string> };

    expect(Object.keys(palette.options)).toEqual(
      Object.keys(settings.palettes),
    );
  });

  it("draws, follows new data in place, and cleans up", async () => {
    const { el, view, show } = open({});

    await show([]);
    expect(el.querySelector(".heatmap-tracker-message--hint")).not.toBeNull();

    const grid = el.querySelector(".heatmap-tracker__container");
    await show([row(`${year}-02-03`), row(`${year}-02-04`)]);
    expect(filled(el)).toBe(2);
    expect(el.querySelector(".heatmap-tracker__container")).toBe(grid);
    expect(el.querySelector(".heatmap-tracker-message--hint")).toBeNull();

    await act(async () => view.unload());
    expect(el.querySelector(".heatmap-tracker__container")).toBeNull();
  });

  it("starts over when an option changes", async () => {
    const options: Record<string, string> = {};
    const { el, show } = open(options);
    await show([row(`${year}-02-03`)]);

    options.layout = "monthly";
    await show([row(`${year}-02-03`)]);

    expect(el.querySelectorAll(".heatmap-tracker__container")).toHaveLength(1);
    expect(el.querySelector("[class*='monthly']")).not.toBeNull();
  });
});
