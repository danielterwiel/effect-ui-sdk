export const tabs = [
  { value: "one", label: "One", content: "First panel", disabled: false },
  { value: "two", label: "Two", content: "Second panel", disabled: false },
  { value: "three", label: "Three", content: "Third panel", disabled: true },
  { value: "four", label: "Four", content: "Fourth panel", disabled: false }
]

export const sections = [
  { value: "shipping", label: "Shipping", content: "Ships in two days.", disabled: false },
  { value: "returns", label: "Returns", content: "Thirty days.", disabled: false },
  { value: "warranty", label: "Warranty", content: "One year.", disabled: true }
]

export const toggles = [
  { value: "bold", label: "Bold", disabled: false },
  { value: "italic", label: "Italic", disabled: false },
  { value: "underline", label: "Underline", disabled: true },
  { value: "strike", label: "Strike", disabled: false }
]

export const names = ["collapsible", "dialog", "popover", "tabs", "accordion", "progress", "toggles"] as const

export const plans = [
  { value: "basic", label: "Basic", disabled: false },
  { value: "pro", label: "Pro", disabled: false },
  { value: "team", label: "Team", disabled: true },
  { value: "scale", label: "Scale", disabled: false }
]

export const shown = [
  ...names,
  "alertDialog",
  "avatar",
  "checkboxes",
  "combobox",
  "contextMenu",
  "drawer",
  "menu",
  "radios",
  "scrollArea",
  "select",
  "switch",
  "tooltip"
] as const
