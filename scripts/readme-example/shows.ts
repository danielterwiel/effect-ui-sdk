import assert from "node:assert/strict"
import type { Page } from "./usage.ts"

export const prepare = (page: Page): void => {
  const withoutAnimations = (): Array<Animation> => []
  page.window.Element.prototype.getAnimations ??= withoutAnimations
}

export const shows = async (page: Page): Promise<string> => {
  const trigger = await page.until("the trigger", () => page.document.querySelector<HTMLButtonElement>("#root .details-trigger"))
  assert.equal(trigger.textContent, "Details")
  assert.equal(trigger.getAttribute("data-slot"), "collapsible-trigger")
  assert.equal(trigger.getAttribute("aria-expanded"), "false")
  assert.equal(page.document.querySelector("#root .details-panel"), null)

  trigger.click()

  const panel = await page.until("the panel", () => page.document.querySelector("#root .details-panel"))
  assert.equal(panel.textContent, "More text")
  assert.equal(panel.getAttribute("data-slot"), "collapsible-panel")
  assert.equal(trigger.getAttribute("aria-expanded"), "true")
  assert.equal(trigger.getAttribute("aria-controls"), panel.id)
  return 'a "Details" button that is collapsed, and after a click is expanded and controls a panel with "More text"'
}
