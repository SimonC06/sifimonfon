// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*"],
  },
  {
    rules: {
      // Fetching on mount/dependency-change and setting state is the
      // standard pattern for this app's simple data layer (no TanStack
      // Query / Suspense) — not the anti-pattern this rule targets.
      "react-hooks/set-state-in-effect": "off",
    },
  },
]);
