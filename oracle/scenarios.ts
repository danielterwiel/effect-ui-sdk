import { moving } from "./containers.ts"
import { type Control, controls, placesOfTheName, submitting } from "./forms.ts"
import { defaultCompareOptions, type OracleSuite, type Scenario, type Step } from "./kit/types.ts"

const click = (id: string): Step => ({ type: "click", target: `[data-testid=${id}]` })
const focus = (id: string): Step => ({ type: "focus", target: `[data-testid=${id}]` })
const key = (name: string): Step => ({ type: "key", key: name })
const call = (command: string, ...args: ReadonlyArray<string>): Step => ({ type: "call", command, args })
const keys = (...names: ReadonlyArray<string>): ReadonlyArray<Step> => names.map(key)

const opening = (name: (typeof moving)[number]): ReadonlyArray<Step> =>
  name === "tooltip" ? [key("Tab")] : name === "combobox" ? [focus("trigger"), key("ArrowDown")] : [focus("trigger"), key("Enter")]

const containers = moving.flatMap((name): ReadonlyArray<Scenario> => [
  {
    name: `${name}: another container while it is open`,
    subject: `container:${name}`,
    steps: [...opening(name), call("shown"), call("move", "two"), call("shown"), key("Tab"), call("move", "one"), call("shown"), key("Escape"), call("shown"), ...opening(name), call("shown")]
  },
  {
    name: `${name}: no container any more while it is open`,
    subject: `container:${name}`,
    steps: [...opening(name), call("move", "none"), call("shown"), call("move", "two"), call("shown"), key("Escape"), call("shown")]
  },
  {
    name: `${name}: its container leaves the page while it is open`,
    subject: `container:${name}`,
    steps: [...opening(name), call("remove", "one"), call("shown"), call("move", "two"), call("shown"), key("Escape"), call("shown")]
  },
  {
    name: `${name}: its container leaves the page and another takes its place at once`,
    subject: `container:${name}`,
    steps: [...opening(name), call("removeAndMove", "one", "two"), call("shown"), key("Escape"), call("shown")]
  }
])

const changing: Record<Control, ReadonlyArray<Step>> = {
  checkbox: [click("main")],
  checkboxGroup: [click("main"), click("choice-scale")],
  switch: [click("main")],
  radioGroup: [click("choice-scale")],
  segmentedControl: [click("choice-scale")],
  rating: keys("Tab", "ArrowRight"),
  numberInput: [click("main"), ...keys("ArrowUp", "Tab")],
  dateInput: keys("Tab", "ArrowUp"),
  timeInput: keys("Tab", "ArrowUp"),
  otpInput: [key("Tab"), { type: "type", text: "34" }],
  slider: keys("Tab", "ArrowRight"),
  sliderRange: keys("Tab", "ArrowRight", "Tab", "ArrowLeft"),
  select: [click("main"), click("choice-scale")],
  selectMultiple: [click("main"), click("choice-scale"), key("Escape")],
  combobox: [click("main"), click("choice-scale")],
  comboboxMultiple: [click("main"), click("choice-scale"), key("Escape")],
  listbox: [click("choice-scale")],
  listboxMultiple: [click("choice-scale")],
  colorPicker: [click("main"), key("End"), key("Backspace"), { type: "type", text: "0" }, key("Enter")],
  datePicker: [click("main"), key("End"), key("Backspace"), { type: "type", text: "7" }, key("Enter")],
  datePickerRange: [click("main"), key("End"), key("Backspace"), { type: "type", text: "7" }, key("Enter")],
  tokenInput: [click("main"), { type: "type", text: "!" }],
  fileInput: [key("Tab")],
  autocomplete: [click("main"), { type: "type", text: "!" }],
  passwordInput: [click("main"), { type: "type", text: "!" }],
  input: [click("main"), { type: "type", text: "!" }],
  textarea: [click("main"), { type: "type", text: "!" }]
}

const forms = submitting.map(
  (name): Scenario => ({
    name: `form with ${name}: what it submits with the main part only`,
    subject: `form:${name}`,
    steps: [call("submitted"), ...changing[name], call("submitted"), call("reset"), call("submitted")]
  })
)

const fields = controls.flatMap((name): ReadonlyArray<Scenario> => [
  ...Object.entries(placesOfTheName).map(([place, names]) => ({
    name: `field around ${name}: the name ${place}`,
    subject: `field:${name}`,
    params: names,
    steps: [call("submitted"), ...changing[name], call("submitted"), call("reset"), call("submitted")]
  })),
  {
    name: `field around ${name}: a disabled field`,
    subject: `field:${name}`,
    params: { field: "around", disabled: true },
    steps: [call("submitted"), key("Tab")]
  }
])

const hover = (id: string): Step => ({ type: "hover", target: `[data-testid=${id}]` })
const wait = (ms: number): Step => ({ type: "wait", ms })

const openedByHand = [hover("trigger"), wait(300), click("trigger")]

const scrollArrows: ReadonlyArray<Scenario> = [
  {
    name: "select scroll arrows hide where the list ends",
    subject: "selectScrollArrows",
    steps: [...openedByHand, call("arrows"), call("middle"), call("arrows"), key("End"), call("arrows"), key("Home"), call("arrows")]
  },
  {
    name: "select scroll arrows scroll the list while the pointer is on them",
    subject: "selectScrollArrows",
    steps: [...openedByHand, hover("down"), wait(2500), call("arrows"), hover("up"), wait(2500), call("arrows"), key("Escape")]
  }
]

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
    { name: "toggle group by keyboard", subject: "toggles", steps: [focus("toggle-bold"), ...keys("Space", "ArrowRight", "Enter", "ArrowRight", "End", "Home")] },
    { name: "alert dialog opens and closes with each button", subject: "alertDialog", steps: [click("alert-trigger"), click("alert-cancel"), click("alert-trigger"), click("alert-action")] },
    { name: "alert dialog by keyboard", subject: "alertDialog", steps: [focus("alert-trigger"), ...keys("Enter", "Tab", "Tab", "Escape")] },
    { name: "avatar shows its fallback for a broken image", subject: "avatar", steps: [key("Tab")] },
    { name: "checkbox group by pointer, with a disabled checkbox", subject: "checkboxes", steps: [click("check-basic"), click("check-pro"), click("check-team"), click("check-basic")] },
    { name: "checkbox group by keyboard", subject: "checkboxes", steps: [focus("check-basic"), ...keys("Space", "Tab", "Space", "Tab")] },
    { name: "combobox filters and picks", subject: "combobox", steps: [click("combo-input"), { type: "type", text: "s" }, ...keys("ArrowDown", "Enter")] },
    { name: "combobox closes with Escape and opens again", subject: "combobox", steps: [focus("combo-input"), ...keys("ArrowDown", "ArrowDown", "Escape", "ArrowUp", "Enter")] },
    { name: "context menu by keyboard", subject: "contextMenu", steps: [focus("context-area"), ...keys("Shift+F10", "ArrowDown", "Enter")] },
    { name: "drawer opens, takes text and closes with its button", subject: "drawer", steps: [click("drawer-trigger"), { type: "type", text: "Ada" }, ...keys("Tab", "Enter")] },
    { name: "drawer closes with Escape and gives focus back", subject: "drawer", steps: [click("drawer-trigger"), key("Escape")] },
    { name: "menu by pointer, with a disabled item", subject: "menu", steps: [click("menu-trigger"), click("menu-open"), click("menu-new")] },
    { name: "menu by keyboard", subject: "menu", steps: [focus("menu-trigger"), ...keys("Enter", "ArrowDown", "ArrowDown", "Home", "End", "s", "Enter")] },
    { name: "radio group by pointer, with a disabled radio", subject: "radios", steps: [click("radio-basic"), click("radio-team"), click("radio-pro")] },
    { name: "radio group by keyboard", subject: "radios", steps: [focus("radio-basic"), ...keys("Space", "ArrowDown", "ArrowDown", "ArrowUp")] },
    { name: "scroll area shows its scrollbar", subject: "scrollArea", steps: [key("Tab"), key("PageDown")] },
    { name: "select by pointer, with a disabled item", subject: "select", steps: [click("select-trigger"), click("select-team"), click("select-basic")] },
    { name: "select by keyboard", subject: "select", steps: [focus("select-trigger"), ...keys("ArrowDown", "ArrowDown", "Enter", "b", "Enter", "Home", "Escape")] },
    { name: "switch by pointer and keyboard", subject: "switch", steps: [click("switch"), ...keys("Space", "Enter")] },
    { name: "tooltip by focus, closed with Escape", subject: "tooltip", steps: [key("Tab"), key("Escape"), key("Tab")] },
    ...containers,
    ...forms,
    ...fields,
    ...scrollArrows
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
    },
    {
      name: "alert dialog, random clicks and keys",
      subject: "alertDialog",
      alphabet: [click("alert-trigger"), click("alert-cancel"), click("alert-action"), ...keys("Tab", "Shift+Tab", "Enter", "Escape")],
      sequences: 10,
      maxLength: 8
    },
    {
      name: "checkbox group, random clicks and keys",
      subject: "checkboxes",
      alphabet: [click("check-basic"), click("check-pro"), click("check-team"), ...keys("Tab", "Shift+Tab", "Space", "Enter")],
      sequences: 10,
      maxLength: 8
    },
    {
      name: "combobox, random clicks and keys",
      subject: "combobox",
      alphabet: [click("combo-input"), { type: "type", text: "s" }, ...keys("ArrowDown", "ArrowUp", "Enter", "Escape", "Backspace", "Tab")],
      sequences: 10,
      maxLength: 8
    },
    {
      name: "drawer, random clicks and keys",
      subject: "drawer",
      alphabet: [focus("drawer-trigger"), ...keys("Tab", "Shift+Tab", "Enter", "Escape")],
      sequences: 10,
      maxLength: 8
    },
    {
      name: "menu, random clicks and keys",
      subject: "menu",
      alphabet: [click("menu-trigger"), click("menu-new"), click("menu-save"), ...keys("ArrowDown", "ArrowUp", "Home", "End", "Enter", "Escape", "Tab")],
      sequences: 10,
      maxLength: 8
    },
    {
      name: "radio group, random clicks and keys",
      subject: "radios",
      alphabet: [click("radio-basic"), click("radio-pro"), click("radio-team"), ...keys("Tab", "ArrowDown", "ArrowUp", "Space")],
      sequences: 10,
      maxLength: 8
    },
    {
      name: "select, random clicks and keys",
      subject: "select",
      alphabet: [click("select-trigger"), click("select-basic"), click("select-scale"), ...keys("ArrowDown", "ArrowUp", "Enter", "Escape", "Tab", "b")],
      sequences: 10,
      maxLength: 8
    },
    {
      name: "switch, random clicks and keys",
      subject: "switch",
      alphabet: [click("switch"), ...keys("Tab", "Space", "Enter")],
      sequences: 10,
      maxLength: 8
    }
  ],
  ignore: [
    {
      kind: "element",
      selector: "[data-ui-sdk-home]:empty",
      reason: "the hidden element that keeps the place of a popup that renders into a container (README, Known differences)"
    }
  ],
  options: { generatedIds: [...defaultCompareOptions.generatedIds, "ui-sdk-_[0-9a-zA-Z_]+_-"] }
}
