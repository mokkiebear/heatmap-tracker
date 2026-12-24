# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/), and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [2.18.0] - 2026-12-24

### Added
- Heatmap view for Obsidian [Bases](https://help.obsidian.md/bases) (Obsidian 1.10 and later). It works without Dataview: the base's filters choose the notes, and the view's options choose the value, the date, the layout and the palette.
- Heatmaps in `heatmap-tracker` codeblocks update by themselves when a tracked note changes. The year and tab you are looking at stay as they are.

### Changed
- KaTeX, which only exported reports with formulas need, no longer runs every time Obsidian starts.
- The form for creating and editing a heatmap, the insert command, the edit button, the legend table, the confirmation dialogs and the notices are translated into all 9 languages.

### Fixed
- The example in the Documentation tab named the codeblock `heatmaptracker`; it is `heatmap-tracker`.

## [2.17.0] - 2026-12-24

### Added
- On Obsidian 1.13 and later, the plugin's settings show up in Obsidian's settings search. Older versions keep the same settings tab as before.

### Changed
- The donation buttons in the settings tab are plain links now. They used to load images from Buy Me a Coffee and Ko-fi every time the tab was opened.
- The README lists the one network request the plugin makes: the KaTeX stylesheet from jsDelivr, for exported reports that contain math.

### Fixed
- Heatmaps that Obsidian or Dataview has re-rendered or closed are released from memory. Until now each one stayed there until Obsidian was restarted.

## [2.16.3] - 2026-12-24

### Changed
- Updated Preact, the library that renders the heatmap, from version 10 to 11. Nothing should look or work differently.
- CI also runs the test suite on Preact, which is what the plugin ships. Until now the tests only ran on React.

## [2.16.2] - 2026-12-24

### Fixed
- The create/edit window and the export dialogs no longer call a method added in Obsidian 1.5.1. The plugin supports Obsidian 1.4.0 and up, where that method is missing.

### Security
- Updated `zod`, which could run out of memory while validating oversized collections ([GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)).

## [2.16.1] - 2026-12-24

### Fixed
- Clicking a day opens its note in every layout ([#132](https://github.com/mokkiebear/heatmap-tracker/issues/132)). In the `monthly`, `month` and `week` layouts the link inside the box had no size, so clicking a day with an existing note did nothing. Days with an external `customHref` had the same problem in all layouts, including the default one.

## [2.16.0] - 2026-10-31

### Added
- Drop-in compatibility with the unmaintained [heatmap-calendar](https://github.com/Richardsl/heatmap-calendar-obsidian) plugin: `renderHeatmapCalendar()` is now provided by Heatmap Tracker, so existing `dataviewjs` blocks render as-is once the old plugin is disabled — no note edits needed. Its named palettes are read from its plugin data so `colors: "blue"` keeps resolving. Per-entry `color` is ignored; those days use the main palette. Left alone if the old plugin is still enabled, so running both side by side doesn't race over which one wins the global.
- `countAs` entry field: count a day toward several summary categories, fractionally if needed — e.g. `{ "Workday": 0.5, "Annual Leave": 0.5 }` for a half day of leave that still shows the hours worked.
- Configurable date-range presets in the export tab: show, hide, reorder and rename them, and add your own from a unit (day to year) and a start and end that are each N periods ago or a fixed date. New quarter presets.
- HTML exports render notes like reading view: code, callouts, tables, task lists and math (KaTeX; needs an internet connection for its stylesheet).

### Changed
- The export tab, its dialogs and exported reports follow the plugin language.
- Default presets are Logged, Last week, WTD, Last month and MTD; Last year and YTD are now hidden by default, alongside the new quarter presets.
- Exported file names separate the dates with " – " instead of " to ".
- A more compact export tab: the date fields and preset buttons share one line.

### Fixed
- A change to the export options made just before leaving the tab is no longer lost.
- Several translations, e.g. "Legend" in Portuguese and Hindi, and the "Logged" and "Last month" presets.
- In the legend editor, the gear icon now dims with the rest of a gradient row that is hidden or hidden from summaries.
- Clicking a row's drag handle without dragging no longer leaves that row draggable from anywhere, in the legend editor and the date-range presets dialog.

### Security
- Saved HTML reports no longer carry executable markup from a note: `<script>`, `<iframe>`, `<object>`, `<embed>` and `on*` handlers are stripped when the note body is rendered. The in-app preview was already sandboxed; the saved file is opened directly in a browser.

## [2.15.0] - 2026-09-25

### Added
- All eight non-English locales are now complete: 540 missing strings translated across German, Spanish, French, Hindi, Polish, Portuguese, Russian and Chinese. The export/report panel, the in-app documentation view and every validation error message previously rendered in English regardless of the selected language, because `i18n.t` silently falls back to English for a missing key — a locale drifting behind `en.json` was only visible to someone who reads that language. A test now fails when any locale lacks a key English has.
- The `ui` object is documented in the README's configuration reference. `ui.hideTabs`, `hideYear`, `hideTitle`, `hideSubtitle`, `showWeekNums` and `defaultView` all worked but appeared nowhere outside the schema, so they were undiscoverable unless you read the source or the create dialog.

## [2.14.2] - 2026-09-24

### Fixed
- The first two month labels no longer overlap on a range that starts mid-month ([#118](https://github.com/mokkiebear/heatmap-tracker/issues/118)). `daysToShow: 365` starts partway through a month, leaving a stub of a few days whose label was drawn one column before the next month's — "Sep" and "Oct" printed on top of each other in the top-left corner. A label is wider than the box column it sits in, so the stub is now dropped and the first full month owns the space.

## [2.14.1] - 2026-09-24

### Fixed
- The heatmap editor hides the `Year` field while a date range is set ([#118](https://github.com/mokkiebear/heatmap-tracker/issues/118)). The field's own description said it was ignored when a range was set, but it stayed visible and editable, so the dialog showed both "Last N days: 365" and "Year: 2026" and invited you to change a value that did nothing.

## [2.14.0] - 2026-09-24

### Added
- `intensityConfig.aggregation: "sum" | "average"` ([#117](https://github.com/mokkiebear/heatmap-tracker/issues/117)). A day whose value comes from several numbers — several tracked properties, or several entries on the same date — was always scored on their sum, which penalises a day with a missing reading: tracking a rating twice a day, a day you only logged once scored half of what it should. With `aggregation: average` the day is scored on the values it actually has — only the values present count towards the divisor. The default stays `"sum"`, which is what cumulative trackers (minutes, pages, steps) want.

### Fixed
- The default week-column layout honours a date range ([#118](https://github.com/mokkiebear/heatmap-tracker/issues/118)). `daysToShow`, `startDate`/`endDate` and `monthsToShow` only affected `layout: "monthly"` and the calendar layouts; the GitHub-style grid ignored them and always drew January–December of the selected year, including future days. It now starts on the range's first day and ends on its last, so `daysToShow: 365` gives a rolling year ending on the current week. The month labels above the grid are derived from the days actually shown instead of being a fixed Jan…Dec strip, so they stay over the weeks they name and read correctly for a range that starts mid-month or crosses a year boundary.
- Intensity scaling for a date range no longer ignores entries outside the current calendar year, so colours stay stable when a range crosses a year boundary.

## [2.13.2] - 2026-09-22

### Fixed
- The monthly layout is usable in a narrow pane again (phone, sidebar, split view). Its 31 columns had no minimum width, so below ~400px the cells shrank to a few pixels — a row of dots — and the two-digit day numbers above them wrapped one digit per line. Columns now have a floor and the grid scrolls sideways instead, with the month label staying pinned to the left. Nothing changes at desktop width, where the cells still stretch to fill the pane.

## [2.13.1] - 2026-09-22

### Changed
- Internal only, no behavior change: the three largest files were split along what they actually do. `ExportView` (792 lines) is now a view plus `useExportOptions`/`useReportPreview`/`exportRange`/`exportLegendDefaults`/`ExportOptionsForm`; `HeatmapModal` (978) keeps only the modal shell, with each form section in `src/modals/heatmapModal/`; `LegendModal` (620) keeps the shell, with row rendering, drag-reordering and list logic in `src/modals/legendModal/`. Export options live in a single `ExportOptions` object, so a new option can no longer be persisted without also being watched for saving.

### Fixed
- The test/harness Obsidian mock implements `Element.appendText`, so the legend modal's footnote renders in the render harness instead of throwing.

## [2.13.0] - 2026-09-22
### Fixed
- A filter (`filters:`) no longer matches a frontmatter value that Dataview hands back as a plain object. Such a value used to be stringified to `[object Object]`, so `contains: "object"` matched every note that had the key at all.
- Merging two entries for the same day no longer concatenates an `HTMLElement` `content` into the string `"[object HTMLDivElement]"`; the first element wins and only two strings are joined.
- Async button handlers in the settings tab, the edit-codeblock pencil and the Export view now report failures with a Notice instead of a silent unhandled rejection — a failed save used to look like a button that did nothing.
- Timers use `window.setTimeout`/`window.clearTimeout`, so waiting for Dataview works in a popout window.

### Changed
- `minAppVersion` is now `1.4.0`, which is the truth: the plugin calls `Vault.process`, `Vault.createFolder`, `CachedMetadata.frontmatterPosition` and `ButtonComponent.setDisabled`, all newer than the `1.0.0` the manifest claimed. On an older Obsidian these failed at runtime rather than being caught at install time.
- The command and ribbon entry are named "Insert heatmap" rather than "Insert Heatmap Tracker" — Obsidian already shows the plugin name next to a command. The command *id* is unchanged, so existing hotkeys keep working.
- Release assets carry GitHub build-provenance attestations, verifiable with `gh attestation verify main.js -R mokkiebear/heatmap-tracker`.

### Internal
- `npm run lint:obsidian` runs `eslint-plugin-obsidianmd`, the rule set behind the community directory's automated review, and it runs in CI so a release can't regress on it.

## [2.12.1] - 2026-09-22
### Changed
- Clicking a square now opens the note in the active tab, with `Cmd`/`Ctrl` + click for a new one ([#113](https://github.com/mokkiebear/heatmap-tracker/issues/113)). It always forced a new tab before, which broke back/forward navigation. Squares that carry a `filePath` or `customHref` already behaved this way — Obsidian handles those links itself.

### Added
- A fourth website guide, [Custom statistics for your Obsidian heatmap](https://mokkiebear.github.io/heatmap-tracker/guides/obsidian-heatmap-insights.html): twelve copy-paste `insights` (longest streak, days at goal, most active weekday, weekend vs weekday, year coverage, longest gap, trend, intensity distribution), the `{ yearEntries }` API, and the rules for writing your own. Linked from the landing page, the other guides, `sitemap.xml` and `llms.txt`.

## [2.12.0] - 2026-09-20
### Added
- Two single-period layouts, `layout: "month"` and `layout: "week"` ([#73](https://github.com/mokkiebear/heatmap-tracker/issues/73)). `"month"` draws one calendar month with weekdays as columns and weeks as rows; `"week"` draws a single row of seven days. Both open on the current period and the header arrows page through it, the way they page through years in the default layout. They honour the `weekStartDay` setting, and setting an explicit date range (`startDate`/`endDate`, `daysToShow`, `monthsToShow`) pins them to that range instead. Available in the insert/edit modal's Layout dropdown too.

## [2.11.0] - 2026-09-20
### Changed
- The Export tab's start/end date fields are now native `<input type="date">` controls instead of a hand-written three-level picker. Deletes ~750 lines (picker, grid builder, stylesheet, calendar icon, 9 translation keys); the create modal already used the native control for the same job.
- Views are imported statically again. `React.lazy` + `Suspense` + a loading skeleton could never do anything here: an Obsidian plugin ships as a single `main.js` and the bundle has no code splitting, so the skeleton never had a chance to render.
- `npm run dev` now writes straight into `EXAMPLE_VAULT/.obsidian/plugins/heatmap-tracker`. The previous watch-and-copy pipeline used Windows-style backslash paths, so on macOS and Linux it created a file literally named `EXAMPLE_VAULT\.obsidian\plugins\heatmap-tracker` and the vault never received the build.
- Dropped eight unused dev dependencies (`cpx`, `concurrently`, `rimraf`, `builtin-modules`, `tslib`, `typedoc`, `@types/react-window`, `@testing-library/dom`) — `node:module` and `fs.rmSync` cover the two that were doing real work. The zod JSON-Schema strip plugin lost its regex export-scraper for an explicit list, halving its size.
- CI drops the duplicate `Test (UTC)` step: GitHub's runners are already UTC, so it re-ran the previous step verbatim. `test:usa` still covers a non-UTC zone.
- Removed dead CSS (`heatmap-breaking-changes.scss`, `heatmap-skeleton.scss`, `.heatmap-tracker-legend`, `.heatmap-statistics__header/__title`) and the orphaned `statistics.title` translation key.

### Removed
- The heatmap footer. Its only job was an "Actions Required" banner telling users to migrate the `colors` parameter, which was replaced by `colorScheme` in 1.9.0 — two years and eleven minor versions ago. Codeblocks still carrying `colors` keep rendering exactly as before; they just no longer get the nag.


## [2.10.0] - 2026-09-20
### Added
- An **Edit heatmap** button on every rendered heatmap (hover, or focus it with the keyboard). It reopens the create modal pre-filled from that codeblock and writes the changes back to the note — a heatmap created through the modal no longer has to be maintained by hand-editing YAML.
- A ribbon icon that opens the insert modal, so the modal is reachable in one click instead of only through the command palette.
- The modal's preview now reports how many notes the current property/path/tag combination matches, and says so explicitly when nothing matches — an empty preview and a misspelled property name used to look identical.

### Changed
- **The Insert Heatmap Tracker modal is now the recommended way to use the plugin.** README, the website, the in-plugin Documentation tab and the example vault all lead with it; the codeblock reference is now documented as what the modal writes, for people who prefer typing YAML.
- The create/edit modal now shows only the essentials up front (properties to track, folder path, title); tags and conditions, layout and date range, appearance, intensity scale, and visible elements each moved into their own collapsed section.
- The modal is restyled against Obsidian's own CSS variables: chevron-headed collapsible cards, a framed preview column, tag-styled chips, and a full-width primary action. It follows the active theme (light/dark) and any theme that overrides those variables, instead of carrying its own hardcoded spacing and colours.
- The render harness can now mount the modal (`npm run harness` → "Open create modal"), so its layout is reviewable without opening Obsidian. The `obsidian` mock gained working `Setting`/`Modal`/component stubs and the DOM helpers Obsidian patches onto `HTMLElement`.

### Security
- Replaced the two regular expressions used to normalise user-supplied paths and titles (`/^\/+|\/+$/` and `/<[^>]*>/`) with linear scans in `src/utils/path.ts`. Both were polynomial on adversarial input — stripping markup from a title of 100k `<` took over four seconds — and a heatmap's `title` and `basePath` come from the user's note. Tag stripping now counts nesting depth, so `<scr<b>ipt>` can no longer reassemble into `<script>` after one pass. Clears five CodeQL alerts.
- Both GitHub Actions workflows now declare an explicit `permissions` block (`contents: read` for CI, `contents: write` for the release) instead of inheriting the repository default. Clears two CodeQL alerts.


## [2.9.2] - 2026-09-20
### Changed
- The bundle drops from 333 KB to 254 KB (-24%). Three changes: `i18next` and `react-i18next` are replaced by a ~1 KB in-repo translation layer using only the features this plugin needs (dot-path lookup, `{{name}}` interpolation, English fallback, re-render on language change); zod's unused JSON-Schema emitter is stubbed out at build time; and esbuild now emits UTF-8 instead of escaping every Cyrillic, Devanagari and Chinese character in the bundled translations as `\uXXXX`. Translations, validation messages and rendering are unchanged.

### Fixed
- The support section in the plugin settings showed raw translation keys (`support.header`, `support.text1`, ...) instead of text, in every language. Introduced by the translation-layer change above and caught before release.

## [2.9.1] - 2026-09-20
### Changed
- Zod is now imported as `import * as z`, which lets esbuild tree-shake it properly. Combined with the zod bump this takes the bundle from 429 KB to 333 KB (gzipped 126 KB to 100 KB) — smaller than before the bump.
- Dependency updates: i18next, preact and zod to their latest minor/patch releases.

### Security
- Cleared the four high-severity advisories in the dev toolchain (js-yaml, browserslist, brace-expansion, baseline-browser-mapping) via transitive patch bumps. None of these shipped in the plugin.

## [2.9.0] - 2026-09-20
### Added
- An `emoji` field on entries: a glyph drawn inside the day's box while it keeps its palette color, so yes/no habits read at a glance instead of as a color gradient ([#49](https://github.com/mokkiebear/heatmap-tracker/issues/49)). Works in both the default and monthly layouts. Unlike a glyph placed in `content`, it stays out of the exported report and the accessible label, leaving those for the day's actual note text.
- An `emoji` page in the example vault's parameter documentation.

## [2.8.1] - 2026-09-20
### Added
- Three guide pages on the website — building a habit tracker, `dataviewjs` heatmaps, and a GitHub-style contribution graph — each with its own structured data and linked from the landing page.
- A README section listing exactly which `date` formats are accepted, and a FAQ entry for heatmaps that look different on phone and desktop.

### Changed
- Website screenshots are now WebP at 1600px with a purpose-built 1200x630 social card, taking the page from 2.9 MB of images to 320 KB.
- ROADMAP.md removed — it listed things that were never being worked on, and the issue tracker already says what's planned.

### Fixed
- Entry dates are parsed by the plugin instead of the JavaScript engine, so a note renders identically on desktop and mobile. Formats like `01-31-2025` and `Jan 5, 2024` were accepted by desktop Obsidian (V8) but rejected on iOS (JavaScriptCore), which silently produced an empty heatmap on the phone ([#29](https://github.com/mokkiebear/heatmap-tracker/issues/29)).

## [2.8.0] - 2026-09-19
### Added
- A `heatmap-tracker` codeblock that cannot render now explains why in the note itself — Dataview not installed, no `property` set, invalid YAML, or an unexpected failure — instead of writing to the developer console and leaving an empty space.
- A hint under heatmaps whose query matched no notes, naming the property and path it looked for.

### Fixed
- A codeblock rendered while Dataview is still starting up now waits for its index instead of reporting Dataview as missing.
- The plugin language is now applied on load, so codeblock messages and modals are translated before any heatmap renders.


## [2.7.12] - 2026-08-31
### Fixed
- **Six promises were started and then dropped on the floor**, so anything that went wrong inside them vanished as an unhandled rejection. Each is now handled at the point where something can actually be done about it. The one with a user-visible consequence is the export preview: `readNoteBodies` had a `.then` that set the loaded bodies and cleared `isLoading`, and no rejection path — a single unreadable note in the selected range left the preview spinning forever with no explanation. It now logs the failure and clears the loading state either way. The rest are quieter: `i18n.changeLanguage` in `ReactApp` and `i18n.init` in `src/localization/i18n.ts` log a failure instead of discarding it, the add-colour handler in the palette settings now `await`s `saveSettings()` like the three handlers beside it already did, and the box click keeps its fire-and-forget shape — `handleBoxClick` catches and notifies internally, so that one is an explicit `void` rather than a new handler.
- **Three test mocks returned `undefined` from `changeLanguage`**, which the real i18next types as `Promise<TFunction>`. Nothing depended on the difference until the caller started handling the rejection, at which point seven `ReactApp` tests failed on `Cannot read properties of undefined (reading 'catch')`. The mocks now resolve a promise, so they model the API they stand in for.

### Changed
- **Settings headings and containers now go through the Obsidian APIs meant for them**, matching what the plugin guidelines expect and what the rest of the settings tab already looked like. The two section headings — "tabs visibility" and the support card's title — were raw `h3` and `h5` elements; they are now `new Setting(...).setName(...).setHeading()`, and the support one keeps its separator styling through `setClass()` rather than a `cls` on the element. Seven `createEl("div", ...)` calls in `src/settings.ts` and `src/settings/palette.settings.ts` became `createDiv(...)`. One visual consequence worth naming: the support card is `text-align: center`, but a `.setting-item` lays its name out with flex, so that title now reads left-aligned rather than centred. Its stylesheet rule gained `border-top: none`, since `.setting-item` draws a top border of its own that would otherwise double up against the existing `border-bottom`.

## [2.7.11] - 2026-08-30
### Changed
- **The two support buttons in settings are built from DOM calls instead of an HTML string.** The Buy Me a Coffee and Ko-fi links were assigned to `innerHTML` as raw markup, which a static scanner flags as an unsafe sink even though both strings are literals with nothing interpolated into them. They are now created with `createEl("a")` / `createEl("img")` and their attributes passed through `attr`, so no HTML is parsed at runtime. The rendered markup is unchanged apart from two additions: the inline `style` attributes moved into `.heatmap-tracker-settings-support-section__buymeacoffee-image` and `__kofi-image` in the settings stylesheet (dropping the `!important` the inline sizing needed), and both external links gained `rel="noopener noreferrer"`.

## [2.7.10] - 2026-08-23
### Changed
- **The heatmap grid is now laid out by one algorithm instead of two.** `getBoxes` (the live year grid) and `placeDays` (the exported HTML) each carried their own copy of the same day-placement rule — same start offset, same whole-week jump before each month — and the code said so in a comment rather than sharing the code. A month-boundary fix in one would have left the export silently disagreeing with what the user sees on screen. Both now call `placeDays` from a new `src/utils/grid.ts`; `getBoxes` just materialises the slots it returns into boxes, and `countWeeksInRange` is a thin wrapper over `countWeeks`. Net 53 lines lighter, with a test asserting that every dated box in the live grid sits at exactly the slot the exporter would place it in, across five year / week-start / separate-months combinations. Verified by mutation: breaking the gap fill or the month-split width fails that test.

## [2.7.9] - 2026-08-23
### Fixed
- **On iOS Safari before 15.4, day boxes had no hover or focus styling at all.** The three rules that style the boxes each listed `:hover`, `:focus-visible` and `:focus-within` together, and a CSS selector list is all-or-nothing — one selector the browser doesn't recognise invalidates the entire rule. `:focus-visible` arrived in Safari 15.4, so on anything older the hover magnification, the focus ring and the reduced-motion opt-out were all silently dropped along with it. `:focus-visible` now sits in its own rule, so it can fail on its own without taking the others with it. Desktop and modern mobile render exactly as before.
- **The monthly layout collapsed to a row of thin lines where `aspect-ratio` is unsupported** (iOS Safari before 15). Those cells take their width from the grid column and their height from `aspect-ratio` alone, so without it they had no height. They now fall back to a `min-height` of one box size behind `@supports not (aspect-ratio: 1)` — not square, but legible. The year grid never had this problem: its rows are a fixed height, so the grid sizes those boxes itself.

### Changed
- **The plugin now styles itself from Obsidian's own design tokens** instead of hardcoded values, so it follows the user's theme — including custom themes — rather than approximating the default one. Distinct Obsidian variables in use went from 22 to 34.
  - The empty-day colour was a hardcoded `#ebedf0` with a `.theme-dark` rule swapping it to `#333`. It is now `--color-base-30`, which is `#e4e4e4` in the default light theme and `#333333` in dark — the dark value is identical to what was there before, and light shifts imperceptibly while losing its fixed blue tint. The current-day ring was `rgb(61, 61, 61)` with a `.theme-dark` override to `white`; it is now `--text-normal`, which inverts on its own. **Both `.theme-dark` override rules are deleted** — the theme no longer needs special-casing.
  - Palette swatches were outlined in pure `#000`, a colour no Obsidian theme uses; they now use `--background-modifier-border`.
  - The breaking-changes hazard stripe used two fixed RGB values; it now uses `--color-green` and `--color-yellow`.
  - Radii, spacing, border widths and font weights map onto `--radius-*`, `--size-*`, `--border-width` and `--font-semibold`. Sixty of these are exact same-pixel swaps with no visual change; the only measurable shifts are one swatch radius (3px to 4px, matching the swatch beside it) and four legend-modal text sizes moving from `em` values onto `--font-ui-small`/`--font-ui-smaller`, which is what the surrounding Obsidian UI uses.
  - Two things were deliberately left alone: the 2px radius on day boxes (`--radius-s` is 4px, too round for a 12px cell — a design decision, not an oversight), and the heatmap's `em`-based type scale, which is proportional on purpose so the whole grid scales together.

Both were found while checking whether `lightningcss` would help this project. It would not — it saves 249 bytes (1.2%, 49 gzipped) over the existing esbuild minifier and adds no vendor prefixes at all for this stylesheet, even targeting iOS Safari 14. These two issues are feature-support gaps, which no prefixer or transpiler can fix.

## [2.7.8] - 2026-08-23
### Changed
Cleanup pass over `src/styles/`. No functional change — verified by compiling the stylesheet before and after and comparing the normalised rule sets: 221 rules, same selectors, same declarations on both sides. The only two differences are the `grid-gap` modernisations noted below.

- Deleted code that produced no CSS at all: five empty rulesets (`.heatmap-statistics`, `.heatmap-tracker-boxes .today`, and three in the palette settings) and 17 lines of commented-out rules at the bottom of `styles.scss`.
- The `53`/`64` week-column counts were hardcoded in both `heatmap-tracker-boxes.scss` and `heatmap-tracker-week-nums.scss`. These two grids sit on top of each other and have to agree or the week numbers stop lining up with the weeks they label; they now share `$week-columns` / `$week-columns-separated` from a new `_shared.scss`.
- `date-picker.scss` repeated the same three-property `!important` button reset in five places. Extracted as an `unstyled-button` mixin, with the explanation of why `!important` is needed attached to the mixin rather than to one arbitrary use of it. Its `.is-today` and `.is-current` rules were identical and are now one selector.
- `heatmap-export.scss` repeated a six-selector list verbatim for `.is-excluded` and `.is-hidden`, which differ only in opacity. Extracted as a `dim-row-controls($opacity)` mixin.
- `heatmap-settings.scss` had the same five-declaration card panel written out for the palette containers and the support section, and the same magnify-on-hover color chip written out at two sizes. Both are now mixins.
- `grid-gap` (a deprecated alias for `gap`) replaced with `gap` in the months grid. In the week-numbers grid, `grid-gap: 0` immediately followed by a `column-gap` override collapsed into a single `gap: 0 var(--heatmap-tracker-box-gap)`.
- Dropped a comment describing a declaration that had already been removed, and reworded a few others to say why rather than what.
- Every file now uses `&__element` nesting rather than repeating the block name on each rule, and the responsive rules live inside the block they modify instead of in a separate `@media` slab at the bottom of the file. `heatmap-tracker-header.scss` and `heatmap-settings.scss` gain the most: their breakpoint overrides used to sit dozens of lines away from the rules they override. The breakpoints themselves are named (`$narrow-screen`, `$narrow-modal`) instead of being repeated as literals.
- The narrow-screen override for `.heatmap-tracker-header__subtitle` re-declared `font-size: 0.7em` and `text-align: center`, both identical to the base rule. Removed; only `grid-column` actually changes at that breakpoint.

## [2.7.7] - 2026-08-23
### Fixed
Stabilization pass over `src/utils/`. Each item was reproduced with a failing test first; the suite grew from 328 to 548 tests and runs clean in UTC, `America/New_York` and `Asia/Tokyo`.

- **Streaks broke on any day logged more than once.** `calculateStreaks` receives the raw, unaggregated entry list, so a day with two entries produced a zero-day gap that reset the run. Streaks are now computed over distinct days.
- **Streaks broke twice a year on the DST boundary.** Entry dates were parsed with `new Date(...)`, which reads a date-only string as *local* midnight, so consecutive days were 23 or 25 hours apart across a clock change and the whole-day comparison failed. Parsing now goes through `parseUTCDate` like everything else.
- **One unparseable date silently broke every streak after it.** The NaN comparison it produced reset the run; bad dates are now skipped, and a set of entries with no usable date at all reports no streak instead of a phantom streak of 1.
- **Invalid dates corrupted the heatmap.** `fillEntriesWithIntensity` carried its own copy of the date-parsing rules, which had drifted from `parseUTCDate`. An unparseable date became an entry filed under a literal `NaN` key, and its intensity still fed the min/max that build the colour scale for every other day of the year. It now shares the one parser and skips what it can't read, matching `fillEntriesWithIntensityByDate`.
- **Out-of-range dates landed on the wrong box.** `Date.UTC` rolls overflowing components forward, so a typo'd `2024-02-30` became March 1 and `isValidDate` called it valid. Components must now survive the round-trip.
- **Non-ISO date-only strings were off by one day** east of Greenwich. Formats without a recognisable `YYYY-MM-DD` part (`12/31/2021`, `Jan 5, 2024`) were parsed as local midnight and then read back through the UTC getters, shifting them to the previous day. The written calendar date is now preserved.
- **A single `NaN` or `Infinity` intensity blanked out the whole year.** It poisoned `Math.min`/`Math.max`, making every intensity range NaN so nothing matched a colour. `parseIntensity` no longer emits non-finite numbers and the scale filters them out regardless of origin.
- **Deleting the `default` palette crashed the heatmap.** `getColors` returned `undefined`, which threw on the first `colorsList.length`. It now falls back to any surviving palette and finally to a built-in ramp, and skips palettes that exist but are empty.
- **`mapRange` returned NaN for a zero-width input range** (every entry sharing one value) — `clamp` passed it straight through. It now returns the output range's start.
- **Padding boxes were all the same object.** `Array(n).fill(obj)` put one shared reference in every slot; they are now built individually.
- **Daily-note formats that describe folders never matched.** For a Periodic Notes setup like `YYYY/MM-MMMM/YYYY-MM-DD`, Dataview's `file.name` is only the last segment, so the full format could never match it and the fix shipped in 2.7.6 didn't reach these vaults. `normalizeDailyNoteFileName` now retries against the filename part of the format — but only when that part identifies a whole date on its own, so a format like `YYYY/MM/DD` is left alone rather than guessing the current year.
- **A failed note creation left the click doing nothing.** `vault.create` rejects when the parent folder is missing or the path was taken; from a click handler that surfaced as an invisible rejected promise. `handleBoxClick` now reports failures via a notice, and rejects an unparseable box date instead of creating a file literally named `Invalid date.md`.
- **One bad user insight took down the Statistics view.** `Insight.calculate` is user-written dataviewjs; an exception in one metric killed every other metric on the page. Each is now isolated.
- Invalid `weekStartDay` values (`NaN`, non-integers) were silently accepted by `getShiftedWeekdays`, producing an unshifted header row while the grid below it used the real setting. Non-finite `daysToShow`/`monthsToShow` produced a range containing an `Invalid Date`, which read downstream as "no day is in range". Both are now rejected.

### Added
- Test coverage for `getBoxes` (grid size, leap years, month separation, colour mapping), which had none, and for the click-handling failure paths above.

### Changed
Simplification pass over the same folder, no behaviour change:

- The two `fillEntriesWithIntensity*` functions were near-identical — same aggregation, same bucket mapping, differing only in how a day is keyed. They now share one implementation parameterised by the key function, which also removes a redundant second pass over the min/max intensities on every call.
- The rule for a day's colour (`customColor`, else the palette entry for its intensity) was written out four times, in `getBoxes`, `buildReportModel`, `buildHeatmapGridHtml` and `MonthlyHeatmapView`. Extracted as `getEntryColor`.
- `getColors` was four sequential fallback branches; it is now one ordered list of candidates with a single "first non-empty wins" rule.
- Removed logic that could not run: the null check in `formatDateToISO8601` (the `instanceof Date` check below it already covered null and undefined), the `isValidDate` pre-filter in `getEntriesForYear` (an unparseable date yields NaN, which matches no year), and the argument validation in the private `getPrefilledBoxes`, whose only caller passes an already-validated value.
- `parseUTCDate` now handles a missing date itself instead of relying on each caller to pre-check, which is what the removed `getEntriesForYear` guard had been doing for it.
- The `weekStartDay` bounds check existed twice with two slightly different messages; it is now one helper. `getNumberOfEmptyDaysBeforeYearStarts` also bounds the year to 1-9999 — `Number.isFinite` let a year like `1e21` through, which produced an Invalid Date and NaN padding.
- `isEmpty` moved from `core.ts` to `colors.ts`, its only consumer, which also avoids an import cycle between the two.
- `parseIntensity` takes `unknown` rather than `any`; it narrows identically.
- Trimmed comments that narrated what the code used to do (that history lives here in the changelog) down to what a reader needs to know about the code as it stands.

## [2.7.6] - 2026-08-23
### Fixed
- Daily notes named in a non-ISO format (e.g. `DD-MM-YYYY`) showed no data on the heatmap. Frontmatter-based entries used Dataview's `page.file.name` verbatim as the entry date, assuming it was already `YYYY-MM-DD`. `normalizeDailyNoteFileName()` now reads the vault's configured Daily Notes / Periodic Notes date format and converts the filename to canonical `YYYY-MM-DD` first. Filenames that don't match the configured format are left untouched, and any failure falls back to the original filename. Covers the `heatmap-tracker` codeblock path; the Advanced Usage dataviewjs example in the README builds entries by hand and still needs the same normalization applied manually.

## [2.7.5] - 2026-08-04
### Added
- Add SupporterCard.

## [2.7.4] - 2026-08-04
### Changed
- **Plugin bundle shrank from 724 KB to 355 KB (-51%)**, which is loaded in full every time Obsidian starts. Three separate causes, none of them affecting behaviour:
  - zod's `locales` barrel re-exports error messages for ~20 languages and is consumed as a namespace object, so it could not be tree-shaken — 197 KB, over a quarter of the plugin, for strings that were never used (only the default English errors are). An esbuild plugin now stubs the barrel down to `en`; validation messages were verified byte-identical before and after.
  - `moment` was imported from the package (59 KB) rather than from `obsidian`, which re-exports the copy Obsidian already ships. `obsidian-daily-notes-interface` was already using the global one.
  - `obsidian-dataview` was bundled whole (112 KB) for `getAPI`, a four-line property lookup on an already-loaded plugin. Replaced by a local `getDataviewApi` with the same behaviour; the `DataviewApi` type is still imported from the package, but type-only imports are erased at build.
- Six `Insight` metrics in `statistics.ts` (most active weekday, total/average value, most frequent intensity, highest-value day, intensity distribution) were fully written but referenced nowhere — superseded by the user-defined `insights` API that does the same thing. Moved to the example vault as ready-to-copy recipes and removed from the source. The highest-value-day version there also gains an empty-input guard the original was missing, where `reduce` would have thrown before its `|| "No data"` fallback could apply.
- `react`/`react-dom` moved to devDependencies: the build aliases them to `preact/compat`, so neither ever shipped.

### Added
- Dependabot for npm and GitHub Actions, with dev and patch/minor updates grouped so majors still get their own reviewable PR.
- Pull request template listing the checks CI runs.

## [2.7.3] - 2026-08-04
### Added
- CI workflow running type-check, lint, format check, the test suite (in three timezones) and a build on every pull request and push to `main`. Previously nothing ran automatically until a release tag was pushed.
- Prettier, `.editorconfig` and a `format`/`format:check` script pair, so code style stops being a review topic. `.git-blame-ignore-revs` keeps the one-time reformat out of `git blame`.
- Test coverage for `MonthlyHeatmapView` (previously 0%) and for the export path helpers.

### Changed
- Test coverage now includes `.tsx` files. It previously matched `src/**/*.ts` only, so every component, view and the whole context data pipeline were silently absent from the report — the real number was 69.68%, not the 74.41% being reported. Coverage is no longer collected on every local run; use `npm run test:coverage`.
- Replaced the seven whole-app snapshots in `ReactApp.test.tsx` (23,618 lines of `.snap`) with targeted assertions. A one-line DOM change used to rewrite thousands of snapshot lines, which made real regressions indistinguishable from formatting noise in review.
- ESLint no longer ignores `.ts` test files (it already linted `.tsx` ones), and now ignores nested git worktrees under `.claude/` that were producing most of its output. Fixed the 15 errors this surfaced: tests used `require()` for modules that `jest.mock` hoisting already makes importable.
- Moved the export filename/path helpers out of the 675-line `ExportView` into `src/utils/report/exportPath.ts`, alongside the rest of the report logic, and made `nextAvailablePath` take a predicate instead of the Obsidian `App` so it is pure.
- Release workflow uses Node 20 (18 is end-of-life) and `npm ci` instead of `npm install`.

## [2.7.2] - 2026-08-04
### Added
- Heatmap boxes can now be activated from the keyboard with `Enter` or `Space`, and show a visible focus ring when focused.
- Screen readers now announce the tracked value alongside the date (e.g. "2024-01-01, value: 42", or "no data" for days without an entry) instead of the bare date.
- Lazily-loaded views (statistics, legend, export, documentation) now render a placeholder while loading, so switching tabs no longer collapses the heatmap container and shifts the surrounding note content.

### Changed
- Year navigation arrows now use the same Lucide chevron icons as the date picker instead of the `◀`/`▶` text glyphs, which rendered inconsistently across platforms and ignored the icon sizing of the rest of the UI. Their size now scales with the Obsidian font size.
- The heatmap box hover border uses the theme's border color instead of a hardcoded dark gray, so it stays visible on dark themes.

### Fixed
- Box magnification and the loading placeholder animation now respect the `prefers-reduced-motion` system setting.
- The month spacers and the padding cells before January are no longer exposed as focusable buttons — they carry no date and did nothing when activated, but added ~80 dead stops to the keyboard tab order.
- Boxes that link to a note no longer nest an interactive element inside another one, which made screen readers announce the same day twice.
- `npm run build` no longer fails with `sh: node_modules/.bin/cpx: Permission denied` on macOS/Linux. The `cpx` package ships its bin without the executable bit and npm no longer sets it on install, so the copy steps now invoke it through `node` directly.

## [2.7.1] - 2026-08-04
### Changed
- Export tab: redesigned the legend editor. Intensity colors can now be combined into a single gradient row, with a gear icon for setting each color’s day-count weight and fixed value. Category visibility now uses a three-state toggle: shown everywhere, hidden from summaries, or fully hidden. Drag-to-reorder interactions are smoother and provide clearer visual feedback. Refresh and reset functions are redesigned and they now behave more intuitively.
- Export tab: redesigned the DatePicker.

### Fixed
- Export tab: month labels in the weeks-as-rows layout would no longer overlap the week start dates.

## [2.7.0] - 2026-07-23
### Added
- Export tab: turn tracked data and daily notes into a single shareable Markdown or HTML report — a customizable heatmap-matching grid (weeks-as-columns or weeks-as-rows, month-splitting, week start day, weekend skipping, etc) with automatic band-wrapping for long ranges, followed by each day's own note content aggregated underneath it (grouped by week, frontmatter stripped). This comes with a legend editor to define meaning of colors with drag-to-reorder and per-category summary inclusion, a customizable summary line, quick date-range presets, and a configurable export folder. Preferences persist across sessions.

### Fixed
- `getToday()` now depends on locale.

## [2.6.2] - 2026-07-04
### Fixed
- Heatmap boxes now clip and contain their content (`overflow: hidden`, `contain: layout paint`) so icons/buttons injected by other community plugins (e.g. Meta Data Menu decorating internal links) can no longer blow up box size and break the whole grid layout ([#41](https://github.com/mokkiebear/heatmap-tracker/issues/41)).

## [2.6.1] - 2026-07-04
### Fixed
- Heatmap box grid spacing (`row-gap`/`column-gap`) could be collapsed to `0` by community CSS snippets that reset spacing globally, making adjacent day-boxes touch and look like a single box rendered with two colors ([#83](https://github.com/mokkiebear/heatmap-tracker/issues/83)).

## [2.6.0] - 2026-07-03
### Added
- HeatmapModal & codeblock: `tags` — only include notes with at least one of the given tags. Exposed in the modal as an add/remove chip list, with suggestions drawn from tags already used in the vault.
- HeatmapModal & codeblock: `filters` — additional frontmatter conditions (`property` + `equals`/`contains`/`notEmpty` + `value`) a note must satisfy, all of which must match. Exposed in the modal as a dynamic list of condition rows with a property autocomplete.

### Changed
- HeatmapModal: extracted the "pick from vault suggestions, or type your own, shown as removable chips" UI (previously duplicated for properties) into a shared internal `ChipList` control, now reused for both properties and tags.

## [2.5.0] - 2026-07-03
### Added
- HeatmapModal: track multiple properties via add/remove chips instead of a single dropdown, matching the existing `property: [a, b]` aggregation behavior.
- HeatmapModal: `layout` (`default`/`monthly`) picker and a date-range picker (full year / last N days / last N months / custom start-end) covering `monthsToShow`, `daysToShow`, `startDate`/`endDate`.
- HeatmapModal: custom colors editor (`colorScheme.customColors`) as an alternative to picking a palette.
- HeatmapModal: full `intensityConfig` controls — `scaleStart`, `scaleEnd`, `defaultIntensity`, `showOutOfRange` (previously only `excludeFalsy` was exposed).
- HeatmapModal: inline validation banner that disables "Insert Heatmap" until required fields (property, date range, custom colors, etc.) are valid.
- HeatmapModal: the preview now queries Dataview using the selected property/path and renders real matching entries instead of an empty grid.

### Changed
- HeatmapModal: widened and reorganized into sections (Basic, Data source, Layout & date range, Appearance, Intensity scale, Behavior, UI settings) with a dedicated preview/submit column that stays visible while scrolling through the other options.
- Extracted the Dataview query + intensity-summing logic shared by the codeblock processor and the modal preview into `src/utils/dataviewEntries.ts`.

### Fixed
- Codeblock processor no longer searches for a literal folder named `"undefined"` when no `path` is set — it now searches the whole vault, as intended.
- `renderApp` now hands its React root back via a callback so callers (the modal preview) can unmount it between re-renders instead of leaking a root on every keystroke.
- HeatmapModal: validation error banner text was unreadable (red text on a red background).
- HeatmapModal: preview/fields columns could collapse to near-zero width on mobile due to a flexbox `align-items` cross-axis bug when the layout switches to a single column.

## [2.4.0] - 2026-07-03
### Removed
- Deprecated `defaultEntryIntensity`, `intensityScaleStart`, and `intensityScaleEnd` `trackerData` parameters. Use `intensityConfig` instead — old codeblocks/dataviewjs scripts using the deprecated fields keep working (they're migrated automatically).

### Changed
- Rewrote the "Insert Heatmap Tracker" modal (`HeatmapModal`) around a single form-state object instead of ~15 separate variables, cutting the file from 543 to 359 lines and removing a lot of duplicated preview-update code.
- README's "Tracker Settings Documentation" is now the single source of truth for `trackerData` parameters (added missing `heatmapTitle`, `heatmapSubtitle`, `disableFileCreation`, and `intensityConfig` sections); EXAMPLE_VAULT's parameter doc pages now link back to it instead of duplicating definitions.
- Documented the date-range precedence (`monthsToShow` > `daysToShow` > `startDate`/`endDate`) in one place, `resolveDateRange` in `src/utils/date.ts`, and added test coverage for it.

### Fixed
- `intensityConfig.scaleStart`/`scaleEnd` set directly by a user could be silently overwritten with `undefined` when the deprecated intensity fields weren't also set.
- Fixed a missing comma in the `intensityConfig` example in EXAMPLE_VAULT that would throw if copy-pasted into a `dataviewjs` block.
- `npm test` could fail non-deterministically due to Jest's haste module map crawling nested git worktrees under `.claude/worktrees/`.

### Added
- `ARCHITECTURE.md`: a one-page map of how data flows from a codeblock/dataviewjs script through validation, context, and views, for new contributors.
- README's language list corrected from "English, German, and Russian" to all 9 currently supported languages.

## [2.3.0] - 2026-07-03
### Fixed
- Entries with weekday-suffixed filenames (e.g. `YYYY-MM-DD-dddd`) not showing in heatmap.

## [2.2.0] - 2026-03-12
### Added
- Monthly layout mode (`layout: "monthly"`) — renders one row per month with days 1–31 as columns.
- Date range parameters: `monthsToShow`, `daysToShow`, `startDate`, `endDate` for partial year views.
- Year navigation is automatically hidden when a date range is active.

## [2.1.7] - 2026-03-10
### Added
- Comprehensive RTL (Right-to-Left) support for improved usability in languages like Hebrew and Arabic.

### Fixed
- Year navigation buttons now maintain intuitive order `[◀] [Year] [▶]` even in RTL mode.
- Corrected alignment and spacing for week day labels and settings using logical CSS properties.

## [2.1.6] - 2026-03-06
### Added
- Implement `ConfirmModal` for user confirmation prompts.

### Changed
- Migrate ESLint configuration to flat config.
- Internal cleanup: remove unused `trackerData` from `LegendView`.

## [2.1.5] - 2026-02-28
### Added
- Prominent `Prerequisites` and `Getting Started` sections to README.
- Better description for the `Property` field in the Heatmap creation modal.

### Fixed
- Fix bug where tracking multiple properties in a single heatmap failed to aggregate their values.
- Improve data parsing to correctly handle boolean values and numeric strings in frontmatter.
- Internal refactor: centralize `parseIntensity` logic and add unit tests.

## [2.1.4] - 2026-02-28
### Fixed
- Internal typing fixes for `HeatmapModal`.

## [2.1.3] - 2026-02-28
### Added
- Add `Exclude zero/falsy values` toggle to the `Create new Heatmap` modal for better discoverability.

### Fixed
- Fix bug where intensity `0` was colored when `scaleStart` was greater than `0`.
- Stability improvements for `HeatmapModal` preview.

## [2.1.2] - 2026-02-28
### Fixed
- Fix bug where `currentStreakStartDate` was incorrectly calculated when gaps (missing daily notes) were present.
- Issue: https://github.com/mokkiebear/heatmap-tracker/issues/80

## [2.1.1] - 2026-02-28
### Fixed
- Fix streak calculation when `excludeFalsy` is enabled.
- Ensure "Total Tracking Days" and Legend reflect the `excludeFalsy` setting.
- Extract streak calculation logic to a testable utility.
- Issue: https://github.com/mokkiebear/heatmap-tracker/issues/80

## [2.1.0] - 2026-01-02
### Added
- Add option to exclude zero/falsy values from heatmap.

## [2.0.1] - 2025-12-26
### Fixed
- Possible fix for these issues:
- - https://github.com/mokkiebear/heatmap-tracker/issues/7
- - https://github.com/mokkiebear/heatmap-tracker/issues/25
- - https://github.com/mokkiebear/heatmap-tracker/issues/35

## [2.0.0] - 2025-12-11
### Added
- Add UI (modal) for generating heatmap tracker 🔥

## [1.20.0] - 2025-12-10
### Added
- Add week numbers under the heatmap.

## [1.19.3] - 2025-12-09
### Fixed
- Fix issue with zero intensity not displaying correct color.

## [1.19.2] - 2025-12-08
### Added
- Add `ui` option with `defaultView` property to display legend or statistics separately.

## [1.19.1] - 2025-12-08
### Fixed
- Schema changed to not strict.
- Issue: https://github.com/mokkiebear/heatmap-tracker/issues/64

## [1.19.0] - 2025-12-07
### Added
- Add zod.
- Add `disableFileCreation` option.
- A lot of tests.
- Updated EXAMPLE_VAULT.

## [1.18.2] - 2025-11-02
### Changed
- Fix zh translations.

## [1.18.1] - 2025-10-12
### Changed
- Translations for support section

---
## [1.18.0] - 2025-08-30
### Added
- Obsidian hover preview on boxes by adding `data-href`/`href` and `internal-link` when applicable.
- `customHref` for boxes (highest priority): supports external URLs and internal linktext.

### Changed
- Click behavior generalized and deterministic:
  - Priority: `customHref` → `filePath` → `basePath` → Daily Notes.
  - Opens exact files via `openFile(TFile)` when `filePath` is provided (no ambiguous "closest" resolution).
  - Confirmation dialogs now display the exact target path for creation.
- Dataview examples updated to include `filePath` and `basePath`; removed redundant link `content` where not needed.

## [1.17.0] - 2025-08-03
- Add codeblock preprocessor for `heatmap-tracker`. This codeblock accepts parameter property and uses it to aggregate data across pages with that property. By default, the pages searched will be in the Daily Notes folder, but this can be overridden with the path parameter. Contributed by [@dsynkd](https://github.com/dsynkd).


## [1.16.0] - 2025-07-30
- Add Polish language. Contributed by [@qoqosz](https://github.com/qoqosz).


## [1.15.7] - 2025-07-28
- Fix de.json. Contributed by [@LucEast](https://github.com/LucEast).

## [1.15.6] - 2025-04-27
- Add new support option: Ko-fi.

## [1.15.5] - 2025-04-27
### Fixed
- Add support section in settings.

## [1.15.4] - 2025-04-27
### Fixed
- Set `separateMonths` to `true` by default.
- Split styles to separate files

## [1.15.3] - 2025-04-26
### Fixed
- Remove `moment` from bundle.
  

## [1.15.2] - 2025-04-26
### Fixed
- Fix week days vertical alignment. Bug was related to horizontal scroll. It's different when you connect mouse. Github issue: [Issue](https://github.com/mokkiebear/heatmap-tracker/issues/38).
- Add `isSameDate`. Now the current date is highlighted only if the date is the same as the current date.
  

## [1.15.1] - 2025-03-30
### Added
- Frozen column with the days of the week.
- Add CSS variables: `--heatmap-box-size` and `--heatmap-box-gap`.
- Heatmap is centered in the container.
  
## [1.15.0] - 2025-02-08
### Added
- Change the view of palettes in the settings.
- Edit palette color in the settings.
  
## [1.14.4] - 2025-02-02
### Added
- Return container ref.
- Change tabs order.
- Update styles.

## [1.14.3] - 2025-01-26
### Fixed
- Fix streak calculation.

## [1.14.2] - 2025-01-26
### Fixed
- Remove `font-family`.
- Add header fro `StatisticsView`. Hide tabs.

## [1.14.1] - 2025-01-26
### Fixed
- `overflow-x: auto;`

## [1.14.0] - 2025-01-25
### Removed
- Hide donation view.

### Added
- Add user insights 🎉
- Add more examples to EXAMPLE_VAULT.


## [1.13.12] - 2025-01-25
### Fixed
- Use UTC consistently.

### Added
- Improved test coverage.


## [1.13.11] - 2025-01-21
### Fixed
- Fix date shift: [Issue](https://github.com/mokkiebear/heatmap-tracker/issues/25).

## [1.13.10] - 2025-01-18
### Removed
- Remove entry color property. customColor is used instead.

## [1.13.9] - 2025-01-17
### Fixed
- Fix intensities function.
- Fix defaultIntensity.
- Update example notes.

## [1.13.8] - 2025-01-17
### Fixed
- Fix heatmap tracker markup.


## [1.13.3] - 2025-01-15
### Fixed
- Flexible box size.

## [1.13.2] - 2025-01-14
### Added
- `html` is allowed for `title` and `subtitle`.

## [1.13.1] - 2025-01-14
### Fixed
- Fix for empty `customColors`.

## [1.13.0] - 2025-01-14
### Added
- Added missing translations.
- Added `weekDisplayMode` setting to display `even/odd/all/none` days.
- Added start/end dates for streaks in statistics view.

## [1.12.7] - 2025-01-14
### Added
- Now you can add Legend for tracker separately. Check [example](https://github.com/mokkiebear/heatmap-tracker/blob/main/EXAMPLE_VAULT/Documentation%20with%20Examples/2.%20Features/How%20to%20display%20legend%20separately%3F.md).

## [1.12.6] - 2025-01-14
### Fixed
- [Randomnerminox](https://github.com/Randomnerminox) spotted the issue related to Calendarium plugin. It ruined Heatmap tracker overview.


## [1.12.5] - 2025-01-14

### Added
- Add Portuguese language. Thanks to [edusanzio](https://github.com/edusanzio) for provided translations.

## [1.12.4] - 2025-01-12

### Fixed
- Fix week days alignment.

## [1.12.3] - 2025-01-11

### Removed
- Remove snowfall.

## [1.12.0] - 2025-01-06

### Added
- Add legend view.
- Add `showOutOfRange` property.
- Add tests for utils.

## Changed
- Update intensity calculation.
- Change font-size of documentation view.

## [1.11.1] - 2025-01-01

### Fixed
- Fix default year (2024 -> 2025).

## [1.11.0] - 2024-12-28

### Added
- Add tabs visibility in settings. In allows users to show/hide specific tabs.

### Changed
- Other small changes. Refactoring.

## [1.10.6] - 2024-12-22

### Fixed
- Fix link.

## [1.10.5] - 2024-12-22

### Added
- Add Donation view.

## [1.10.4] - 2024-12-20

### Added
- Add `preact` to optimize bundle size.

## [1.10.3] - 2024-12-20

### Changed
- Added scss. Optimized styles.


## [1.10.1] - 2024-12-20

### Removed
- Removed `react-window` library to simplify implementation.

### Changed
- Verified plugin's performance remains high after the removal of `react-window`.

## [1.10.0] - 2024-12-19

### Added

- Integrated `react-window` library to enhance heatmap rendering performance.
- Implemented lazy loading for improved efficiency.

### Changed

- Removed hover effect on certain boxes for a cleaner user interface.

## [1.9.6] - 2024-12-17

### Changed

- Updated snowfall color; feature is now disabled by default.

## [1.9.3] - 2024-12-17

### Added

- Introduced CSS snowfall effect for a festive appearance.

## [1.9.2] - 2024-12-17

### Removed

- Removed snowfall effect due to performance issues.

## [1.9.1] - 2024-12-17

### Added

- Added snowfall effect and Santa Claus hat to the heatmap for Christmas celebrations.
- Feature can be disabled in the settings.

## [1.9.0] - 2024-12-13

### Changed

- Updated colors API:
  - Removed `colors`.
  - Added `colorScheme.paletteName` and `colorScheme.customColors`.

## [1.8.0] - 2024-12-13

### Added

- Introduced documentation view.
- Added heatmap footer.
- Included note about breaking changes.

## [1.7.2] - 2024-12-10

### Fixed

- Resolved issue with color removal.

## [1.7.1] - 2024-12-10

### Fixed

- Improved styles for mobile devices.

## [1.7.0] - 2024-12-10

### Added

- Simplified process for adding new palettes:
  - Navigate to settings, add a new palette name, and then add colors to your palette.

## [1.6.0] - 2024-12-09

### Added

- Introduced new color palettes: `Blues`, `Greens`, `Greys`, `Oranges`, `Purples`, `Reds`.

## [1.5.0] - 2024-12-09

### Added

- Implemented `colorScheme` setting to select color palettes.

## [1.4.0] - 2024-12-09

### Added

- Added `separateMonths` setting to visually separate months in the heatmap.

## [1.3.0] - 2024-12-09

### Added

- Introduced `weekStartDay` setting to define the starting day of the week.

## [1.2.0] - 2024-12-09

### Added

- Added `showCurrentDayBorder` setting to highlight the current day.

## [1.1.5] - 2024-11-30

### Changed

- Updated `README.md` with additional information.

## [1.1.4] - 2024-11-30

### Fixed

- Removed minimum width constraint.

## [1.1.3] - 2024-11-30

### Fixed

- Improved styles for mobile devices.

## [1.1.2] - 2024-11-30

### Changed

- Made heatmap tracker scrollable for better display on mobile devices.
- Adjusted box shapes in the heatmap to be more square.
- In separate months mode, non-hoverable empty spaces between months.

## [1.1.1] - 2024-11-30

### Added

- Introduced `heatmapTitle` setting for the heatmap.
- Introduced `heatmapSubtitle` setting for the heatmap.

## [1.1.0] - 2024-11-30

### Added

- Migrated plugin to React for easier maintenance and future feature additions.
- Began translating the plugin; added English, German, and Russian languages (partial translations).

### Fixed

- Addressed issues related to NaN values.

### Removed

- Eliminated manual rendering implementation.

## [1.0.0] - 2024-11-29

### Added

- Initial release of Heatmap Tracker plugin for Obsidian.
- Plugin is now available for use.
