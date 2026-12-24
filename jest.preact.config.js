const base = require("./jest.config.js");

const preact = "<rootDir>/node_modules/preact";

/**
 * The same suite on Preact. The bundle aliases React to `preact/compat` (see
 * esbuild.config.mjs) while plain `jest` runs on real React, so only this run
 * notices when a Preact update breaks the plugin.
 *
 * @type {import('ts-jest').JestConfigWithTsJest}
 */
module.exports = {
  ...base,
  moduleNameMapper: {
    ...base.moduleNameMapper,
    "^react$": `${preact}/compat/dist/compat.mjs`,
    "^react-dom$": `${preact}/compat/dist/compat.mjs`,
    "^react-dom/client$": `${preact}/compat/client.mjs`,
    "^react-dom/test-utils$": `${preact}/test-utils/dist/testUtils.mjs`,
    "^react/jsx-runtime$": `${preact}/jsx-runtime/dist/jsxRuntime.mjs`,
    "^preact$": `${preact}/dist/preact.mjs`,
    "^preact/hooks$": `${preact}/hooks/dist/hooks.mjs`,
    "^preact/compat$": `${preact}/compat/dist/compat.mjs`,
  },
  // Preact ships ES modules only; jest needs CommonJS.
  transform: {
    ...base.transform,
    "\\.mjs$": [
      "ts-jest",
      { tsconfig: { allowJs: true, module: "CommonJS" }, diagnostics: false },
    ],
  },
  transformIgnorePatterns: ["/node_modules/(?!preact/)"],
};
