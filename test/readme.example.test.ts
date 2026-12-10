import { readFileSync } from "node:fs"
import path from "node:path"
import { mountProduction } from "effect-ui-harness/production.ts"
import { describe, expect, it } from "vitest"
import { Details } from "../examples/collapsible.ts"
import { ViewMenu } from "../examples/menu-checkable.ts"

const readmeHolds = (example: string) => {
  const readme = readFileSync(path.join(root, "README.md"), "utf8")
  expect(readme).toContain(readFileSync(path.join(root, example), "utf8").trim())
}

const root = path.join(import.meta.dirname, "..")
const withoutAnimations = (): Array<Animation> => []
Element.prototype.getAnimations ??= withoutAnimations
Element.prototype.scrollIntoView ??= () => {}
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

describe("the README example of a component with a feature", () => {
  it("is the text of examples/menu-checkable.ts", () => {
    readmeHolds("examples/menu-checkable.ts")
  })

  it("shows what is checked, and the Model follows a choice", async () => {
    const mounted = await mountProduction(ViewMenu, {})
    await settled()
    const trigger = mounted.container.querySelector("button")!
    const checked = () =>
      [...document.querySelectorAll('[aria-checked="true"]')].map((item) => item.textContent)
    const choose = async (text: string) => {
      const item = [...document.querySelectorAll<HTMLElement>("[aria-checked]")].find((each) => each.textContent?.startsWith(text))!
      item.click()
      await settled()
    }
    const open = async () => {
      trigger.click()
      await settled()
    }
    await open()
    expect(checked()).toEqual(["Wrap lines*", "left"])
    await choose("right")
    if (checked().length === 0) await open()
    expect(checked()).toEqual(["Wrap lines*", "right"])
    await choose("Wrap lines")
    if (checked().length === 0) await open()
    expect(checked()).toEqual(["right"])
    await mounted.unmount()
  })
})
