import { defaultCompareOptions, type OracleSuite, type Step } from "./kit/types.ts"

const click = (id: string): Step => ({ type: "click", target: `[data-testid=${id}]` })
const focus = (id: string): Step => ({ type: "focus", target: `[data-testid=${id}]` })
const key = (name: string): Step => ({ type: "key", key: name })
const keys = (...names: ReadonlyArray<string>): ReadonlyArray<Step> => names.map(key)

export const suite: OracleSuite = {
  scenarios: [
    { name: "collapsible opens and closes", subject: "collapsible", steps: [click("trigger"), click("trigger")] },
    { name: "collapsible by keyboard", subject: "collapsible", steps: [focus("trigger"), ...keys("Enter", "Space")] },
    { name: "dialog opens, takes text and closes with its button", subject: "dialog", steps: [click("dialog-trigger"), { type: "type", text: "Ada" }, click("dialog-close")] },
    { name: "dialog closes with Escape and gives focus back", subject: "dialog", steps: [click("dialog-trigger"), key("Escape")] },
    { name: "dialog keeps Tab inside", subject: "dialog", steps: [focus("dialog-trigger"), ...keys("Enter", "Tab", "Tab", "Tab", "Shift+Tab")] },
    { name: "popover opens and closes with its button", subject: "popover", steps: [click("popover-trigger"), click("popover-close")] },
    { name: "popover closes with Escape and on its trigger", subject: "popover", steps: [click("popover-trigger"), key("Escape"), click("popover-trigger"), click("popover-trigger")] },
    { name: "popover by keyboard", subject: "popover", steps: [focus("popover-trigger"), ...keys("Enter", "Tab", "Tab", "Escape")] },
    { name: "tabs by pointer, with a disabled tab", subject: "tabs", steps: [click("tab-two"), click("tab-three"), click("tab-four"), click("tab-one")] },
    { name: "tabs by arrow keys, Home and End", subject: "tabs", steps: [focus("tab-one"), ...keys("ArrowRight", "ArrowRight", "ArrowRight", "Home", "End", "ArrowLeft")] },
    { name: "accordion by pointer, with a disabled item", subject: "accordion", steps: [click("section-shipping"), click("section-returns"), click("section-warranty"), click("section-returns")] },
    { name: "accordion by keyboard", subject: "accordion", steps: [focus("section-shipping"), ...keys("Enter", "ArrowDown", "Space", "ArrowUp", "End", "Home")] },
    { name: "progress shows its value", subject: "progress", steps: [key("Tab")] },
    { name: "toggle group by pointer, with a disabled toggle", subject: "toggles", steps: [click("toggle-bold"), click("toggle-italic"), click("toggle-underline"), click("toggle-bold")] },
    { name: "toggle group by keyboard", subject: "toggles", steps: [focus("toggle-bold"), ...keys("Space", "ArrowRight", "Enter", "ArrowRight", "End", "Home")] }
  ],
  generated: [
    {
      name: "collapsible, random clicks and keys",
      subject: "collapsible",
      alphabet: [click("trigger"), ...keys("Tab", "Enter", "Space")],
      sequences: 10,
      maxLength: 8
    },
    {
      name: "dialog, random clicks and keys",
      subject: "dialog",
      alphabet: [click("dialog-trigger"), click("dialog-close"), click("dialog-name"), ...keys("Tab", "Shift+Tab", "Enter", "Escape")],
      sequences: 10,
      maxLength: 8
    },
    {
      name: "popover, random clicks and keys",
      subject: "popover",
      alphabet: [click("popover-trigger"), click("popover-close"), click("popover-name"), ...keys("Tab", "Shift+Tab", "Enter", "Escape")],
      sequences: 10,
      maxLength: 8
    },
    {
      name: "tabs, random clicks and keys",
      subject: "tabs",
      alphabet: [click("tab-one"), click("tab-two"), click("tab-three"), click("tab-four"), ...keys("Tab", "ArrowRight", "ArrowLeft", "Home", "End", "Enter")],
      sequences: 10,
      maxLength: 8
    },
    {
      name: "accordion, random clicks and keys",
      subject: "accordion",
      alphabet: [click("section-shipping"), click("section-returns"), click("section-warranty"), ...keys("Tab", "ArrowDown", "ArrowUp", "Enter", "Space")],
      sequences: 10,
      maxLength: 8
    },
    {
      name: "toggle group, random clicks and keys",
      subject: "toggles",
      alphabet: [click("toggle-bold"), click("toggle-italic"), click("toggle-underline"), click("toggle-strike"), ...keys("Tab", "ArrowRight", "ArrowLeft", "Space")],
      sequences: 10,
      maxLength: 8
    }
  ],
  ignore: [],
  options: { generatedIds: [...defaultCompareOptions.generatedIds, "ui-sdk-_[0-9a-zA-Z_]+_-"] }
}
