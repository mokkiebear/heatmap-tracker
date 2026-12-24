import { readdirSync, readFileSync } from "fs";
import { join } from "path";
import i18n from "src/localization/i18n";
import { TrackerDataSchema } from "src/schemas/trackerData.schema";
import {
  BUILTIN_PRESETS,
  RANGE_UNITS,
} from "src/views/ExportView/rangePresets";
import { IHeatmapView } from "src/types";
import { TOGGLE_GROUPS } from "src/views/ExportView/ExportOptionsForm";

const SKIP_DIRS = new Set(["__tests__", "localization", "test-utils"]);

function sourceFiles(dir: string): string[] {
  const result: string[] = [];

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) {
        result.push(...sourceFiles(join(dir, entry.name)));
      }
    } else if (/\.tsx?$/.test(entry.name)) {
      result.push(join(dir, entry.name));
    }
  }

  return result;
}

/**
 * Every `t("...")` / `i18n.t("...")` call site in `src`, with the literal key.
 * Guards the whole translation surface at once: the flat-vs-nested key bug in
 * `support.*` shipped because no test asserted that real call sites resolve.
 */
function collectKeys(): { key: string; file: string }[] {
  const found: { key: string; file: string }[] = [];

  for (const file of sourceFiles("src")) {
    const source = readFileSync(file, "utf8");
    // Only literal single-argument keys: template-literal keys
    // (`monthsShort.${...}`) are covered by the views' own tests.
    for (const match of source.matchAll(/\bt\(\s*"([^"]+)"/g)) {
      found.push({ key: match[1], file });
    }
  }

  return found;
}

describe("translation keys used in src", () => {
  const keys = collectKeys();

  it("finds call sites at all (the regex still matches the codebase)", () => {
    expect(keys.length).toBeGreaterThan(30);
  });

  it.each([...new Set(keys.map((k) => k.key))])(
    "resolves %s to a real string",
    (key) => {
      // A key that resolves to nothing is echoed back verbatim — exactly what
      // the settings tab rendered as "support.header".
      expect(i18n.t(key)).not.toBe(key);
    },
  );
});

/**
 * Keys built from a template literal are invisible to the scan above, so the
 * families that use one are checked against their real source of truth.
 */
describe("keys built from a template literal", () => {
  it.each(Object.values(IHeatmapView))("names the %s view", (view) => {
    expect(i18n.t(`view.${view}`)).not.toBe(`view.${view}`);
  });

  it.each(Object.keys(TrackerDataSchema.shape))(
    "documents the %s parameter",
    (name) => {
      expect(i18n.t(`docs.params.${name}`)).not.toBe(`docs.params.${name}`);
    },
  );

  it.each(BUILTIN_PRESETS.map((preset) => preset.labelKey))(
    "labels the %s export preset",
    (name) => {
      expect(i18n.t(`report.${name}`)).not.toBe(`report.${name}`);
    },
  );

  it.each(TOGGLE_GROUPS.flat())("labels the %s export toggle", (name) => {
    expect(i18n.t(`report.${name}`)).not.toBe(`report.${name}`);
  });

  it.each([
    ...RANGE_UNITS.flatMap((unit) => [
      unit,
      `${unit}sAgo`,
      `${unit}sAgoSuffix`,
    ]),
    ...["from", "to"].flatMap((end) =>
      ["", "Type", "Date", "Count"].map((suffix) => `${end}${suffix}`),
    ),
  ])("names the presets dialog's %s", (name) => {
    const key = `report.presetsDialog.${name}`;
    expect(i18n.t(key)).not.toBe(key);
  });
});
