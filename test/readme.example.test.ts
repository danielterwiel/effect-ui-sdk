import { readFileSync } from "node:fs"
import path from "node:path"
import { mountProduction } from "effect-ui-harness/production.ts"
import { describe, expect, it } from "vitest"
import { Details } from "../examples/collapsible.ts"

const root = path.join(import.meta.dirname, "..")
const withoutAnimations = (): Array<Animation> => []
Element.prototype.getAnimations ??= withoutAnimations
const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 30))

describe("the README example", () => {
  it("is the text of examples/collapsible.ts", () => {
    const readme = readFileSync(path.join(root, "README.md"), "utf8")
    const example = readFileSync(path.join(root, "examples/collapsible.ts"), "utf8")
    expect(readme).toContain(example.trim())
  })

  it("mounts with the scheduling a page gets, and shows its panel after a click with the attributes the core writes", async () => {
    const mounted = await mountProduction(Details, {})
    await settled()
    const trigger = mounted.container.querySelector<HTMLElement>(".details-trigger")
    expect(trigger?.getAttribute("data-slot")).toBe("collapsible-trigger")
    expect(trigger?.getAttribute("aria-expanded")).toBe("false")
    expect(mounted.container.querySelector(".details-panel")).toBeNull()
    trigger?.click()
    await settled()
    expect(trigger?.getAttribute("aria-expanded")).toBe("true")
    const panel = mounted.container.querySelector(".details-panel")
    expect(panel?.getAttribute("data-slot")).toBe("collapsible-panel")
    expect(trigger?.getAttribute("aria-controls")).toBe(panel?.id)
    await mounted.unmount()
  })
})
