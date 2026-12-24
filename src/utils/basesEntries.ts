import {
  BasesEntry,
  BasesPropertyId,
  BooleanValue,
  DateValue,
  NumberValue,
  requireApiVersion,
  StringValue,
  Value,
} from "obsidian";

import { Entry } from "src/types";
import { normalizeDailyNoteFileName } from "src/utils/dataviewEntries";
import { parseIntensity } from "src/utils/intensity";

export interface BasesEntriesParams {
  /** Property that colors the day. Unset: every note counts as 1. */
  valueProperty: BasesPropertyId | null;
  /** Property that dates the note. Unset: the date in the note's name. */
  dateProperty: BasesPropertyId | null;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}/;

/** `YYYY-MM-DD`, or null for something that isn't a date. */
function toIsoDate(text: string): string | null {
  return (
    ISO_DATE.exec(text)?.[0] ??
    ISO_DATE.exec(normalizeDailyNoteFileName(text))?.[0] ??
    null
  );
}

/** Turns the notes a base matched into heatmap entries. */
export function buildEntriesFromBases(
  rows: BasesEntry[],
  { valueProperty, dateProperty }: BasesEntriesParams,
): Entry[] {
  // Always true for a caller that has rows to pass. The helpers sit below it so
  // that the version lint can see they never run on an older Obsidian.
  if (!requireApiVersion("1.10.0")) return [];

  const readDate = (row: BasesEntry): string | null => {
    if (!dateProperty) return toIsoDate(row.file.basename);

    const value = row.getValue(dateProperty);
    if (!value) return null;
    return toIsoDate(
      (value instanceof DateValue ? value.dateOnly() : value).toString(),
    );
  };

  /** Undefined when the note has no value: a missing reading is not a zero. */
  const toIntensity = (value: Value | null): number | undefined => {
    if (value instanceof BooleanValue) return value.isTruthy() ? 1 : 0;
    if (value instanceof NumberValue || value instanceof StringValue) {
      return parseIntensity(value.toString());
    }
    // What's left either says "something is here" (a date, a filled list) or is
    // null, an empty list or a failed formula, none of which are a reading.
    return value?.isTruthy() ? 1 : undefined;
  };

  return rows.flatMap((row) => {
    const date = readDate(row);
    const intensity = valueProperty
      ? toIntensity(row.getValue(valueProperty))
      : 1;
    if (date === null || intensity === undefined) return [];

    return [{ date, filePath: row.file.path, intensity }];
  });
}
