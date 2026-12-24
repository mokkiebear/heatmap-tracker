import {
  App,
  MarkdownPostProcessorContext,
  MarkdownRenderChild,
  parseYaml,
} from "obsidian";
import { getDailyNoteSettings } from "obsidian-daily-notes-interface";
import type { DataviewApi } from "obsidian-dataview";

import type { MountedHeatmap } from "src/render";
import { Entry, TrackerData, TrackerParams, TrackerSettings } from "src/types";
import {
  renderCodeblockIssue,
  renderNoMatchesHint,
} from "src/utils/codeblockError";
import { onDataviewChange, resolveDataviewApi } from "src/utils/dataviewApi";
import { buildEntriesFromDataview } from "src/utils/dataviewEntries";
import { renderEditButton } from "src/utils/editCodeblock";

/**
 * How long the vault has to stay quiet before a heatmap re-reads it. Dataview
 * reports every file separately, so a sync or a bulk edit arrives as a burst.
 */
export const REFRESH_DEBOUNCE_MS = 500;

/**
 * The codeblock carries `TrackerParams` (which drive the Dataview query) plus
 * any `TrackerData` field the user set; the rest of `TrackerData` is filled in
 * by `mergeTrackerData` downstream.
 */
type CodeblockParams = TrackerParams & Record<string, unknown>;

/**
 * One rendered codeblock. Follows the vault while its note is open and lets go
 * of the heatmap once Obsidian unloads it, which it does when the block is
 * re-rendered or the note is closed.
 */
class HeatmapCodeblock extends MarkdownRenderChild {
  private heatmap: MountedHeatmap | null = null;
  private hintEl: HTMLElement | null = null;
  private shownEntries = "";
  private timer: number | null = null;

  constructor(
    containerEl: HTMLElement,
    private app: App,
    private dv: DataviewApi,
    private params: CodeblockParams,
  ) {
    super(containerEl);
  }

  /** Draws the heatmap. Separate from `onload`, whose timing is Obsidian's. */
  render(ctx: MarkdownPostProcessorContext, settings: TrackerSettings): void {
    const { containerEl, params } = this;
    const entries = this.readEntries();
    this.shownEntries = fingerprint(entries);

    window.renderHeatmapTracker?.(
      containerEl,
      { entries, ...params } as unknown as TrackerData,
      settings,
      (heatmap) => {
        this.heatmap = heatmap;
      },
    );

    renderEditButton(containerEl, this.app, ctx, settings, params);
    this.hintEl = containerEl.createDiv();
    this.updateHint(entries);
  }

  onload(): void {
    // Entries written into the codeblock win over the query, so nothing in the
    // vault can change what this heatmap shows.
    if (this.params.entries !== undefined) return;

    this.registerEvent(
      onDataviewChange(this.app, () => this.scheduleRefresh()),
    );
  }

  onunload(): void {
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = null;
    this.heatmap?.unmount();
    this.heatmap = null;
  }

  private scheduleRefresh(): void {
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => {
      this.timer = null;
      this.refresh();
    }, REFRESH_DEBOUNCE_MS);
  }

  private refresh(): void {
    let entries: Entry[];
    try {
      entries = this.readEntries();
    } catch (error) {
      // The heatmap on screen is still right about everything but this change.
      console.warn("Heatmap Tracker: could not refresh a heatmap.", error);
      return;
    }

    // Most changes in a vault don't touch the tracked property.
    const next = fingerprint(entries);
    if (next === this.shownEntries) return;

    this.shownEntries = next;
    this.heatmap?.setEntries(entries);
    this.updateHint(entries);
  }

  private readEntries(): Entry[] {
    const { path, property, tags, filters, intensityConfig } = this.params;

    return buildEntriesFromDataview(
      this.dv,
      {
        path,
        property,
        tags,
        filters,
        // Several tracked properties in one note combine the same way
        // several entries on one day do — see `fillEntriesByKey`.
        aggregation: intensityConfig?.aggregation,
      },
      // Detached: the box copies the markup, and a refresh must not leave
      // another set of these behind in the note.
      (page) => createSpan(`[](${page.file.name})`),
    );
  }

  /**
   * An empty grid is a valid state, so the heatmap is rendered regardless; this
   * only explains why every square is blank.
   */
  private updateHint(entries: Entry[]): void {
    if (!this.hintEl) return;
    this.hintEl.empty();
    if (entries.length > 0) return;

    const { property, path } = this.params;
    renderNoMatchesHint(this.hintEl, {
      property: String(property),
      path: path ? String(path) : undefined,
    });
  }
}

/** Equal for two reads of the vault that would draw the same heatmap. */
function fingerprint(entries: Entry[]): string {
  return JSON.stringify(
    entries.map(({ date, filePath, intensity }) => [date, filePath, intensity]),
  );
}

/**
 * Renders a `heatmap-tracker` codeblock.
 *
 * Every failure is shown in the note: the reader cannot otherwise tell a broken
 * codeblock from a vault with no data in it yet.
 */
export async function renderHeatmapCodeblock(
  app: App,
  settings: TrackerSettings,
  source: string,
  el: HTMLElement,
  ctx: MarkdownPostProcessorContext,
): Promise<void> {
  let params: CodeblockParams;

  try {
    params = parseYaml(source) as CodeblockParams;
  } catch (e) {
    renderCodeblockIssue(el, {
      kind: "invalid-yaml",
      detail: (e as Error)?.message,
    });
    return;
  }

  if (params?.property === undefined) {
    renderCodeblockIssue(el, { kind: "missing-property" });
    return;
  }

  if (params.path === undefined) {
    // Use DailyNotes API to get the Daily Notes folder
    const { folder } = getDailyNoteSettings();
    if (folder !== undefined) params.path = folder;
  }

  // During Obsidian's startup a note can render before Dataview has installed
  // its API. Without the wait, a vault that *has* Dataview gets told to
  // install it.
  const dv = await resolveDataviewApi(app);

  if (!dv) {
    renderCodeblockIssue(el, { kind: "dataview-missing" });
    return;
  }

  try {
    const codeblock = new HeatmapCodeblock(el, app, dv, params);
    codeblock.render(ctx, settings);
    ctx.addChild(codeblock);
  } catch (e) {
    console.warn(e);
    renderCodeblockIssue(el, {
      kind: "unexpected",
      detail: (e as Error)?.message,
    });
  }
}
