import path from "node:path"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"
import { reactNamesPlugin } from "./compat/plugin.ts"
import { testSettings } from "./scripts/shared/test-aliases.ts"

const root = path.dirname(fileURLToPath(import.meta.url))

const portTests = ["test/**/*.{test,spec}.{ts,tsx,js,jsx,mts,mjs}", "test/**/__tests__/**/*.{ts,tsx,js,jsx}"]
const endToEndSpecs: Array<string> = []
const baseTests = ["test/base/**/*.test.ts"]
const baseServerTests = ["test/base/**/*-ssr.test.ts"]
const kitTests = ["scripts/**/*.test.ts", "oracle/kit/**/*.test.ts"]
const kitDomTests = ["scripts/**/*.dom.test.ts", "oracle/kit/**/*.dom.test.ts"]

const upstreamCopies = ["test/*.test.tsx"]

const portSettings = testSettings(root)

export default defineConfig({
  test: {
    projects: [
      {
        ...portSettings,
        test: {
          name: "port",
          root,
          environment: "jsdom",
          globals: true,
          include: portTests,
          exclude: ["**/node_modules/**", ...baseTests, ...upstreamCopies, ...endToEndSpecs],
          setupFiles: ["./vitest.setup.ts"]
        }
      },
      {
        plugins: [reactNamesPlugin(root)],
        oxc: { jsx: { runtime: "automatic", importSource: "react" } },
        test: {
          name: "upstream",
          root,
          environment: "jsdom",
          include: upstreamCopies,
          exclude: ["**/node_modules/**"],
          setupFiles: ["./compat/setup.ts"]
        }
      },
      {
        test: {
          name: "base",
          root,
          environment: "happy-dom",
          include: baseTests,
          exclude: ["**/node_modules/**", ...baseServerTests],
          setupFiles: ["./test/base/setup.ts"]
        }
      },
      {
        test: {
          name: "base-server",
          root,
          environment: "node",
          include: baseServerTests,
          exclude: ["**/node_modules/**"]
        }
      },
      {
        ...portSettings,
        test: {
          name: "harness",
          root,
          environment: "jsdom",
          include: ["harness/test/**/*.test.{ts,tsx}"],
          exclude: ["**/node_modules/**"]
        }
      },
      {
        test: {
          name: "kit",
          root,
          environment: "node",
          include: kitTests,
          exclude: ["**/node_modules/**", ...kitDomTests],
          testTimeout: 30_000
        }
      },
      {
        test: {
          name: "kit-dom",
          root,
          environment: "jsdom",
          include: kitDomTests,
          exclude: ["**/node_modules/**"]
        }
      }
    ]
  }
})
