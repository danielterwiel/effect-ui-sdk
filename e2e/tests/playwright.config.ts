import { defineConfig } from "@playwright/test"
import { agentRules, countGates, kitchenSinks, specsThatSkip } from "./fixture-files"

const port = process.env.PLAYGROUND_PORT ?? "4613"

const frameworks = ["effect", "effect-data", "effect-ssr", "react", "react-data", "react-ssr"]

const built = process.env.PLAYGROUND_BUILD !== "0"

const effectKitchenSinks = [
  "avatar",
  "collapsible",
  "dialog",
  "menu",
  "popover",
  "progress",
  "scroll-area",
  "select",
  "toggle",
  "tooltip",
  "toast",
  "timeline",
  "waterfall",
  "pagination",
  "carousel",
  "password-input",
  "otp-input",
  "resizable",
  "slider",
  "number-input",
  "hover-card",
  "file-input",
  "form",
  "forms",
  "accordion",
  "listbox",
  "menubar",
  "autocomplete",
  "command",
  "combobox",
  "drawer",
  "navigation-menu"
]

const skipped = (framework: string) =>
  specsThatSkip(framework).filter(
    (file) => !(framework === "effect" && effectKitchenSinks.some((name) => file === `${name}.kitchen-sink.spec.ts`))
  )

const sheetSpecs = ["menu", "popover", "dialog", "select", "combobox", "autocomplete"].map(
  (component) => `**/${component}.spec.ts`
)

const portalSpecs = [
  "alignment",
  "autocomplete",
  "combobox",
  "command",
  "date-picker",
  "dialog",
  "drawer",
  "hover-card",
  "list",
  "menu",
  "menubar",
  "navigation-menu",
  "popover",
  "popup",
  "presentation",
  "select",
  "toast",
  "token-input",
  "tooltip",
  "trigger-menu"
].map((component) => `**/${component}.*spec.ts`)

const serve = `vite preview --host 127.0.0.1 --port ${port} --strictPort`

export default defineConfig<{ playground: boolean }>({
  testDir: "specs",
  outputDir: "../../.cache/conformance/test-results",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "off",
    playground: true,
    launchOptions: { args: [`--host-rules=MAP localhost:${port} 127.0.0.1:${port}`] }
  },
  projects: [
    ...frameworks.map((framework) => ({
      name: framework,
      use: { browserName: "chromium" as const, framework },
      testIgnore: [...skipped(framework), ...(framework.includes("-") ? [agentRules] : [])]
    })),
    ...["effect", "react"].map((framework) => ({
      name: `${framework}-portal`,
      use: {
        browserName: "chromium" as const,
        framework,
        fixtureOptions: { container: "portal-root" }
      },
      testMatch: portalSpecs,
      testIgnore: [kitchenSinks, countGates, ...specsThatSkip(framework)]
    })),
    ...["effect", "react"].map((framework) => ({
      name: `${framework}-sheet`,
      use: {
        browserName: "chromium" as const,
        framework,
        fixtureOptions: { presentation: "sheet" }
      },
      testMatch: sheetSpecs,
      testIgnore: specsThatSkip(framework)
    }))
  ],
  webServer: {
    command: built
      ? `NODE_ENV=development vite build && NODE_ENV=development vite build --ssr src/ssr/effect.ts --outDir dist-ssr && ${serve}`
      : `vite --host 127.0.0.1 --port ${port} --strictPort`,
    cwd: "../apps/playground",
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
    timeout: 300_000
  }
})
