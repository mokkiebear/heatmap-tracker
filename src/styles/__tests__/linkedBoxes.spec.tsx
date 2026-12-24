/**
 * A box with a `filePath` or `customHref` leaves the click to its anchor, so
 * the anchor has to cover the box. Its sizing rule used to apply to the default
 * grid only: every other layout drew a 0x0 anchor and clicking an existing note
 * did nothing (issue #132).
 *
 * jsdom has no layout, so this checks the compiled stylesheet's effect on the
 * anchor rather than its measured size.
 */
import { join } from "path";
import { compileString } from "sass";

import ReactApp from "src/App";
import { renderWithHeatmap } from "src/test-utils";

const LAYOUTS = ["default", "monthly", "month", "week"] as const;

const LINKS = [
  ["a note", { filePath: "Test/2024-03-05.md" }],
  ["an internal customHref", { customHref: "Other note" }],
  ["an external customHref", { customHref: "https://example.com/report" }],
] as const;

describe("linked boxes", () => {
  const style = document.createElement("style");

  beforeAll(() => {
    // Same `$isDev` prelude the build prepends (esbuild.config.mjs).
    style.textContent = compileString(
      '$isDev: false;\n@use "styles/heatmap-tracker-box";\n' +
        '@use "styles/heatmap-tracker-boxes";\n' +
        '@use "styles/heatmap-monthly";\n' +
        '@use "styles/heatmap-calendar";',
      { loadPaths: [join(__dirname, "../..")] },
    ).css;
    document.head.append(style);
  });

  afterAll(() => style.remove());

  function renderAnchor(layout: (typeof LAYOUTS)[number], link: object) {
    const { container } = renderWithHeatmap(<ReactApp />, {
      trackerData: {
        layout,
        startDate: "2024-03-04",
        endDate: "2024-03-10",
        entries: [{ date: "2024-03-05", intensity: 1, ...link }],
      },
    });

    return (date: string) =>
      container.querySelector<HTMLElement>(
        `[data-htp-date="${date}"] .heatmap-tracker-content`,
      )!;
  }

  describe.each(LAYOUTS)('layout: "%s"', (layout) => {
    it.each(LINKS)("covers the box with the link to %s", (_name, link) => {
      const anchor = renderAnchor(layout, link)("2024-03-05");

      expect(anchor.getAttribute("href")).toBeTruthy();
      const { position, width, height } = getComputedStyle(anchor);
      expect({ position, width, height }).toEqual({
        position: "absolute",
        width: "100%",
        height: "100%",
      });
    });

    it("leaves a day without a link to the box's own click handler", () => {
      const anchor = renderAnchor(layout, {})("2024-03-06");

      expect(anchor.hasAttribute("href")).toBe(false);
      expect(getComputedStyle(anchor).position).not.toBe("absolute");
    });
  });
});
