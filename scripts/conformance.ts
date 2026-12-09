import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { parseArgs } from "node:util"
import { repositoryRoot } from "./shared/config.ts"
import { code, table } from "./shared/markdown.ts"

const sides = ["effect", "react"] as const
type Side = (typeof sides)[number]

const variants = ["", "-data", "-ssr", "-portal", "-sheet"] as const
const playgroundPort = "4613"
const cacheDir = path.join(repositoryRoot, ".cache/conformance")
const rawFile = (side: Side): string => path.join(cacheDir, `${side}.json`)

interface RawTest {
  readonly projectName: string
  readonly status: "expected" | "unexpected" | "flaky" | "skipped"
  readonly expectedStatus: string
}

interface RawSpec {
  readonly title: string
  readonly file: string
  readonly line: number
  readonly tests: ReadonlyArray<RawTest>
}

interface RawSuite {
  readonly title: string
  readonly specs?: ReadonlyArray<RawSpec>
  readonly suites?: ReadonlyArray<RawSuite>
}

interface Counts {
  listed: number
  passed: number
  failed: number
  flaky: number
  skipped: number
  expectedFailures: number
}

interface Failure {
  readonly project: string
  readonly file: string
  readonly title: string
}

interface SideResult {
  readonly projects: Record<string, Counts>
  readonly failures: ReadonlyArray<Failure>
}

const emptyCounts = (): Counts => ({ listed: 0, passed: 0, failed: 0, flaky: 0, skipped: 0, expectedFailures: 0 })

const summarize = (file: string): SideResult => {
  const raw = JSON.parse(readFileSync(file, "utf8")) as { suites: ReadonlyArray<RawSuite> }
  const projects: Record<string, Counts> = {}
  const failures: Array<Failure> = []
  const walk = (suite: RawSuite, titles: ReadonlyArray<string>): void => {
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests) {
        const counts = (projects[test.projectName] ??= emptyCounts())
        counts.listed++
        if (test.status === "skipped") counts.skipped++
        else if (test.status === "flaky") counts.flaky++
        else if (test.status === "unexpected") {
          counts.failed++
          failures.push({
            project: test.projectName,
            file: `${spec.file}:${spec.line}`,
            title: [...titles, spec.title].join(" › ")
          })
        } else if (test.expectedStatus === "failed") counts.expectedFailures++
        else counts.passed++
      }
    }
    for (const child of suite.suites ?? []) walk(child, [...titles, child.title])
  }
  for (const suite of raw.suites) walk(suite, [])
  return { projects, failures }
}

const total = (result: SideResult): Counts => {
  const sum = emptyCounts()
  for (const counts of Object.values(result.projects)) {
    for (const key of Object.keys(sum) as Array<keyof Counts>) sum[key] += counts[key]
  }
  return sum
}

const cells = (counts: Counts | undefined): ReadonlyArray<string> =>
  counts === undefined
    ? ["-", "-", "-", "-"]
    : [String(counts.listed), String(counts.passed), String(counts.failed + counts.flaky), String(counts.skipped)]

const line = (side: Side, counts: Counts): string =>
  `${side}: listed ${counts.listed}, passed ${counts.passed}, failed ${counts.failed}, flaky ${counts.flaky}, skipped ${counts.skipped}, expected failures ${counts.expectedFailures}`

const run = (side: Side, filters: ReadonlyArray<string>, workers: string, projects: ReadonlyArray<string>): number => {
  mkdirSync(cacheDir, { recursive: true })
  const partial = filters.length > 0 || projects.length > 0
  const output = partial ? path.join(cacheDir, `${side}-partial.json`) : rawFile(side)
  const names = projects.length > 0 ? projects : variants.map((variant) => `${side}${variant}`)
  const result = spawnSync(
    process.execPath,
    [
      path.join(repositoryRoot, "node_modules/@playwright/test/cli.js"),
      "test",
      "-c",
      "playwright.config.ts",
      ...names.flatMap((name) => ["--project", name]),
      `--workers=${workers}`,
      "--reporter=dot,json",
      ...filters
    ],
    {
      cwd: path.join(repositoryRoot, "e2e/tests"),
      stdio: "inherit",
      env: {
        ...process.env,
        PATH: `${path.join(repositoryRoot, "node_modules/.bin")}${path.delimiter}${process.env.PATH ?? ""}`,
        PLAYGROUND_PORT: playgroundPort,
        PLAYWRIGHT_JSON_OUTPUT_NAME: output
      }
    }
  )
  if (!existsSync(output)) {
    console.error(`conformance: ${side}: no result file; the run did not finish`)
    return 2
  }
  const summary = summarize(output)
  console.log(`conformance: ${line(side, total(summary))}`)
  for (const failure of summary.failures) {
    console.log(`  failed: [${failure.project}] ${failure.file} › ${failure.title}`)
  }
  return result.status ?? 2
}

const report = (): number => {
  const missing = sides.filter((side) => !existsSync(rawFile(side)))
  if (missing.length > 0) {
    console.error(`conformance: no full run yet for: ${missing.join(", ")}; run "bun run conformance" first`)
    return 2
  }
  const results = { effect: summarize(rawFile("effect")), react: summarize(rawFile("react")) }
  const rows = variants.map((variant) => [
    variant === "" ? "browser" : variant.slice(1),
    ...cells(results.effect.projects[`effect${variant}`]),
    ...cells(results.react.projects[`react${variant}`])
  ])
  rows.push(["all", ...cells(total(results.effect)), ...cells(total(results.react))])
  const failed = (side: Side): string =>
    results[side].failures.length === 0
      ? "None."
      : results[side].failures
          .map((failure) => `- ${code(failure.project)} ${code(failure.file)}: ${failure.title}`)
          .join("\n")
  const markdown = [
    "# Conformance",
    "",
    "The cross-adapter conformance suite of the UI SDK (`e2e/tests/specs`, unchanged from upstream), run in Chromium",
    "against this adapter and against `@ui-sdk/react` from one playground build on one machine.",
    "",
    `Command: ${code("bun run conformance")}`,
    "",
    table(
      [
        "run",
        "Effect listed",
        "passed",
        "failed",
        "skipped",
        "React listed",
        "passed",
        "failed",
        "skipped"
      ],
      rows
    ),
    "",
    "`browser` mounts each fixture in the page, `data` renders it from a list of items, `ssr` hydrates server markup,",
    "`portal` renders every popup into a container, `sheet` presents popups as sheets. A skipped test is one the suite",
    "itself skips for that adapter or browser.",
    "",
    "## Failing against this adapter",
    "",
    failed("effect"),
    "",
    "## Failing against `@ui-sdk/react`",
    "",
    failed("react"),
    ""
  ].join("\n")
  writeFileSync(path.join(repositoryRoot, "CONFORMANCE.md"), markdown)
  writeFileSync(path.join(repositoryRoot, "conformance.json"), `${JSON.stringify(results, null, 2)}\n`)
  for (const side of sides) console.log(`conformance: ${line(side, total(results[side]))}`)
  console.log("conformance: wrote CONFORMANCE.md and conformance.json")
  return 0
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    side: { type: "string" },
    workers: { type: "string", default: "3" },
    project: { type: "string", multiple: true, default: [] },
    report: { type: "boolean", default: false }
  }
})

if (values.report) process.exit(report())

const chosen = values.side === undefined ? sides : sides.filter((side) => side === values.side)
if (chosen.length === 0) {
  console.error('conformance: --side expects "effect" or "react"')
  process.exit(2)
}

let status = 0
for (const side of chosen) {
  const projects = values.project.filter((name) => name === side || name.startsWith(`${side}-`))
  if (values.project.length > 0 && projects.length === 0) continue
  status = Math.max(status, run(side, positionals, values.workers, projects))
}
if (positionals.length === 0 && values.project.length === 0 && values.side === undefined) {
  status = Math.max(status, report())
}
process.exit(status)
