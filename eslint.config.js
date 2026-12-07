//  @ts-check

import { tanstackConfig } from "@tanstack/eslint-config"

export default [
  {
    ignores: [
      ".output/**",
      "node_modules/**",
      // Client-space prototype, kept exactly as received.
      "espace-client-upstream/**",
      "public/espace-client-app/**",
    ],
  },
  ...tanstackConfig,
]
