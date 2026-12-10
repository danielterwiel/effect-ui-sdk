import type { Html } from "effect/ui/html"
import { Accordion } from "../src/accordion.ts"
import { CheckboxGroup } from "../src/checkbox.ts"
import { Combobox, comboboxChips } from "../src/combobox.ts"
import { Listbox } from "../src/listbox.ts"
import { Menu, menuCheckable } from "../src/menu.ts"
import { NavigationMenu } from "../src/navigation-menu.ts"
import { RadioGroup } from "../src/radio.ts"
import { Select } from "../src/select.ts"
import { ToggleGroup } from "../src/toggle.ts"
import { Tree } from "../src/tree.ts"
import { TriggerMenu } from "../src/trigger-menu.ts"

declare const h: Html.H<never>

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false
const exactly = <T, Expected>(_value: T, _same: Equal<T, Expected>): void => {}

type User = { id: number; name: string }
declare const ada: User
declare const section: "shipping" | "returns"
declare const channel: "email" | "sms"
declare const size: "small" | "large"
declare const format: "bold" | "italic"
declare const area: "products" | "docs"
declare const order: "asc" | "desc"
declare const labels: Array<string>
declare const setLabels: (labels: Array<string>) => void
declare const range: Array<number>
declare const setRange: (range: Array<number> | null) => void
declare const rangeItems: Array<{ value: Array<number>; label: string }>

export const accordions = [
  Accordion(h, {
    props: { value: [section], onValueChange: (value) => exactly<typeof value, Array<"shipping" | "returns">>(value, true) },
    view: (parts) => parts.root(h.div)
  }),
  Accordion(h, {
    // @ts-expect-error `multiple` is a boolean.
    props: { multiple: "yes" },
    view: (parts) => parts.root(h.div)
  })
]

export const checkboxGroup = CheckboxGroup(h, {
  props: { allValues: [channel], onValueChange: (value) => exactly<typeof value, Array<"email" | "sms">>(value, true) },
  view: (group) => group.group(h.div)
})

export const radioGroups = [
  RadioGroup(h, {
    props: { value: size, onValueChange: (value) => exactly<typeof value, "small" | "large" | null>(value, true) },
    view: (group) => group.group(h.div)
  }),
  RadioGroup(h, { props: { onValueChange: (value) => void value?.toUpperCase() }, view: (group) => group.group(h.div) }),
  RadioGroup(h, {
    // @ts-expect-error Values are strings.
    props: { value: 1 },
    view: (group) => group.group(h.div)
  })
]

export const toggleGroup = ToggleGroup(h, {
  props: { value: [format], onValueChange: (value) => exactly<typeof value, Array<"bold" | "italic">>(value, true) },
  view: (group) => group.group(h.div)
})

export const navigationMenu = NavigationMenu(h, {
  props: { value: area, onValueChange: (value) => exactly<typeof value, "products" | "docs" | null>(value, true) },
  view: (menu) => menu.root(h.nav)
})

export const menuRadioGroup = Menu.with(menuCheckable)(h, {
  view: (menu) =>
    menu.radioGroup(h.div, { name: "order", value: order, onValueChange: (value) => void value.toUpperCase() })
})

export const comboboxes = [
  Combobox.with(comboboxChips)(h, {
    props: { items: [{ value: ada, label: "Ada" }], onValueChange: (value) => exactly<typeof value, User | null>(value, true) },
    view: (combobox) => h.div.children(combobox.item(h.div, { value: ada }), combobox.chip(h.div, { value: ada }))
  }),
  Combobox(h, {
    props: { multiple: true, value: [ada], onValueChange: (value) => exactly<typeof value, Array<User>>(value, true) },
    view: (combobox) => combobox.input(h.input)
  }),
  Combobox(h, { props: { onValueChange: (value) => void value?.toUpperCase() }, view: (combobox) => combobox.input(h.input) }),
  Combobox(h, {
    // @ts-expect-error An item needs a value.
    view: (combobox) => combobox.item(h.div)
  }),
  Combobox(h, {
    props: { multiple: true, value: [{ id: 1 }], onValueChange: (value) => exactly<typeof value, Array<{ id: number }>>(value, true) },
    view: (combobox) => combobox.input(h.input)
  }),
  Combobox(h, {
    props: { multiple: true, value: labels, onValueChange: (value) => setLabels(value) },
    view: (combobox) => combobox.input(h.input)
  })
]

export const listboxes = [
  Listbox(h, {
    props: { value: 1, onValueChange: (value) => exactly<typeof value, number | null>(value, true) },
    view: (listbox) => listbox.root(h.div)
  }),
  Listbox(h, {
    props: { multiple: true, onValueChange: (value) => exactly<typeof value, Array<string>>(value, true) },
    view: (listbox) => listbox.root(h.div)
  }),
  Listbox(h, {
    props: { multiple: true, value: [{ id: 1 }], onValueChange: (value) => exactly<typeof value, Array<{ id: number }>>(value, true) },
    view: (listbox) => listbox.item(h.div, { value: { id: 1 } })
  }),
  Listbox(h, {
    props: { multiple: true, value: labels, onValueChange: (value) => setLabels(value) },
    view: (listbox) => listbox.root(h.div)
  })
]

export const selects = [
  Select(h, {
    props: { multiple: true, value: labels, onValueChange: (value) => setLabels(value) },
    view: (select) => select.trigger(h.button)
  }),
  Select(h, {
    props: { items: rangeItems, value: range, onValueChange: (value) => setRange(value) },
    view: (select) => select.trigger(h.button)
  })
]

export const trees = [
  Tree(h, {
    props: { onValueChange: (value) => exactly<typeof value, string | null>(value, true) },
    view: (tree) => tree.root(h.div)
  }),
  Tree(h, {
    props: { mode: "multiple", onValueChange: (value) => exactly<typeof value, Array<string>>(value, true) },
    view: (tree) => tree.root(h.div)
  })
]

export const triggerMenu = TriggerMenu(h, {
  props: {
    triggers: [{ char: "@", items: [{ value: ada, label: "Ada" }] }],
    onSelect: (value) => exactly<typeof value, User>(value, true)
  },
  view: (menu) => menu.item(h.div, { value: ada })
})
