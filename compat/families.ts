import { formatShortcut } from "@ui-sdk/core"
import { jsx, type Tree } from "./react.ts"

type Made = any
type Props = Record<string, any>
type State = any

export interface Glue {
  readonly control?: string
  readonly controlId?: string
  readonly only?: (made: Made) => boolean
  readonly inside?: Readonly<Record<string, (h: any, made: Made, own: Props, rest: Props, field?: any) => ReadonlyArray<any>>>
  readonly content?: Readonly<Record<string, (state: State, own: Props, made: Made, slot: SlotType) => unknown>>
  readonly fallback?: Readonly<Record<string, State>>
  readonly sheet?: boolean
  readonly fillsContent?: boolean
  readonly tags?: Readonly<Record<string, string>>
  readonly joins?: Readonly<Record<string, string>>
  readonly parts?: Readonly<
    Record<string, (own: Props, children: unknown, around: Props, holds: (slot: string, tree: unknown) => boolean) => Props>
  >
  readonly wrap?: Readonly<Record<string, (children: unknown, own: Props, made: Made, slot: SlotType) => unknown>>
  readonly items?: (made: Made, slot: SlotType, items: ReadonlyArray<any>) => unknown
}

export type SlotType = (slot: string) => unknown

export const aliases: Readonly<Record<string, readonly [family: string, slot: string, tag?: string]>> = {
  Radio: ["RadioGroup", "root"],
  RadioIndicator: ["RadioGroup", "indicator"],
  FieldLegend: ["FieldSet", "legend"],
  InputClear: ["InputGroup", "clear"],
  TreeItemLabel: ["Tree", "label"],
  TreeItemIndicator: ["Tree", "indicator"],
  MenuSubTrigger: ["Menu", "trigger", "div"],
  MenuSubContent: ["Menu", "content", "div"]
}

export const nestedRoots: ReadonlySet<string> = new Set(["MenuSub"])

const textOf = (state: State) => state.text
const shortcut = { shortcut: textOf }

export const entries = (slot: SlotType, items: ReadonlyArray<any>, keyOf: (value: unknown) => string): ReadonlyArray<Tree> =>
  items.map((entry, index) => {
    if (typeof entry === "string") return jsx(slot("item"), { value: entry, children: entry }, entry)
    if (entry.type === "separator") return jsx(slot("separator"), {}, `separator-${index}`)
    if (entry.type === "group") {
      return jsx(
        slot("group"),
        { children: [entry.label && jsx(slot("group-label"), { children: entry.label }), entries(slot, entry.items, keyOf)] },
        `group-${entry.label ?? index}`
      )
    }
    const { value, label, disabled, keywords } = entry
    return jsx(slot("item"), { value, label, disabled, ...(keywords ? { keywords } : {}), children: label }, keyOf(value))
  })

const listed = (state: State, _own: Props, made: Made, slot: SlotType) =>
  entries(slot, state.items ?? made.state.items ?? [], made.api.internal.keyOf)

export const givenOptions = new WeakMap<object, Props>()

const menuEntries = (made: Made, slot: SlotType, items: ReadonlyArray<any>): ReadonlyArray<Tree> =>
  items.map((entry, index) => {
    const item = typeof entry === "string" ? { value: entry, label: entry } : entry
    const { type, label, items: inner, ...own } = item
    const heading = label && jsx(slot("group-label"), { children: label })
    if (type === "separator") return jsx(slot("separator"), {}, `separator-${index}`)
    if (type === "group") return jsx(slot("group"), { children: [heading, menuEntries(made, slot, inner)] }, `group-${index}`)
    if (type === "radio-group") {
      const radios = inner.map((radio: Props) =>
        jsx(slot("radio-item"), { value: radio.value, disabled: radio.disabled, children: radio.label }, radio.value)
      )
      return jsx(slot("radio-group"), { ...own, children: [heading, radios] }, item.name)
    }
    if (type === "submenu") {
      return jsx(slot("sub"), {
        children: [
          jsx(slot("sub-trigger"), { disabled: item.disabled, children: label }),
          jsx(slot("content"), { children: menuEntries(made, slot, inner) })
        ]
      }, `submenu-${index}`)
    }
    return jsx(slot(type === "checkbox" ? "checkbox-item" : "item"), { ...own, children: label }, item.value)
  })

const body = (state: State, own: Props, made: Made, slot: SlotType) =>
  state.items && made.state.items ? listed(state, own, made, slot) : undefined

const marked = (state: State) =>
  (state.segments ?? []).map((segment: { text: string; match: boolean }) =>
    segment.match ? jsx("mark", { children: segment.text }) : segment.text
  )

const segments = (state: State, _own: Props, _made: Made, slot: SlotType) =>
  state.segments.map((segment: { key: string; editable: boolean; text: string }) =>
    jsx(slot("segment"), { segment, ...(segment.editable ? {} : { children: segment.text }) }, segment.key)
  )

const segmented: Glue = {
  control: "root",
  content: {
    root: segments,
    segment: (_state, own) => (own.segment.editable ? undefined : own.segment.text)
  }
}

const picker: Glue = {
  control: "trigger",
  sheet: true,
  fillsContent: true,
  content: {
    trigger: (_state, _own, _made, slot) => jsx(slot("value"), {}),
    content: body,
    list: listed,
    "item-text": marked,
    value: (state, own, made) =>
      state.placeholder ? (own.placeholder ?? made?.state?.placeholder ?? null) : state.label,
    "chips-overflow": (state) => `+${state.count} more`
  }
}

const stars = (_state: State, _own: Props, made: Made, slot: SlotType) =>
  Array.from({ length: givenOptions.get(made.api)?.max ?? 5 }, (_, at) => jsx(slot("item"), { index: at + 1 }, at))

const branches = (slot: SlotType, checkable: boolean, items: ReadonlyArray<any>): ReadonlyArray<Tree> =>
  items.map((item) =>
    jsx(
      slot("item"),
      {
        value: item.value,
        branch: item.children !== undefined,
        disabled: item.disabled,
        children: [
          checkable && jsx(slot("checkbox"), {}, "checkbox"),
          jsx(slot("label"), { render: item.href ? jsx("a", { href: item.href }) : undefined, children: item.label }, "label"),
          item.children && jsx(slot("group"), { children: branches(slot, checkable, item.children) }, "group")
        ]
      },
      item.value
    )
  )

const treeItems = (_state: State, _own: Props, made: Made, slot: SlotType) => {
  const items = made.api.internal.items()
  return items && branches(slot, made.state.checkable, items)
}

const datePickerParts = (state: State, _own: Props, _made: Made, slot: SlotType) => [
  jsx(slot("input"), {}, "input"),
  state.mode === "range" && jsx(slot("input"), { end: true }, "end"),
  jsx(slot("trigger"), {}, "trigger"),
  jsx(slot("content"), {}, "content")
]

const months = (_state: State, _own: Props, made: Made, slot: SlotType) => [
  jsx("div", { children: ["previous", "heading", "next"].map((name) => jsx(slot(name), {}, name)) }, "steps"),
  ...Array.from({ length: made.state.months }, (_, offset) => jsx(slot("grid"), { offset }, `grid-${offset}`))
]

const nothingSelected = { value: null, label: "", labels: [], placeholder: true }

export const glue: Readonly<Record<string, Glue>> = {
  AlertDialog: { content: shortcut },
  Dialog: { content: shortcut, sheet: true },
  Drawer: { content: shortcut, tags: { shortcut: "span" } },
  NavigationMenu: { tags: { root: "nav" } },
  Separator: { tags: { root: "hr" } },
  Popover: { content: shortcut, sheet: true, tags: { shortcut: "span" } },
  Tooltip: { content: shortcut },
  Menu: {
    sheet: true,
    fillsContent: true,
    content: {
      content: (_state, _own, made, slot) => menuEntries(made, slot, givenOptions.get(made.api)?.items ?? [])
    },
    items: menuEntries,
    parts: {
      "item-indicator": (_own, _children, around) => ({
        item: around.group === undefined ? "checkbox-item" : "radio-item",
        itemKey: around.value,
        group: around.group
      })
    },
    wrap: {
      item: (children, own, made, slot) =>
        own.shortcut
          ? [children, jsx(slot("shortcut"), { children: formatShortcut(own.shortcut, made.state.apple) }, "shortcut")]
          : children
    }
  },
  Checkbox: { control: "root", joins: { group: "CheckboxGroup" } },
  CheckboxGroup: { control: "group" },
  Switch: { control: "root" },
  RadioGroup: { control: "group" },
  Select: { ...picker, fallback: { value: nothingSelected, trigger: { placeholder: true } } },
  Combobox: { ...picker, control: "input", content: { ...picker.content, chip: (state) => state.label, trigger: () => undefined } },
  Autocomplete: { control: "input", sheet: true, fillsContent: true, content: { content: body, list: listed, "item-text": marked } },
  Command: { content: { list: listed, "item-text": marked } },
  Listbox: { control: "root", content: { root: body } },
  Slider: {
    control: "root",
    controlId: "thumbInputId",
    only: (made) => Array.isArray(made.state.value),
    content: { value: textOf },
    inside: {
      thumb: (h, made, own, rest, field) =>
        field
          ? [
              made.thumbInput(field.control(h.input), own).attrs(
                Object.fromEntries(
                  ["aria-label", "aria-labelledby", "aria-describedby"].flatMap((name) =>
                    rest[name] === undefined ? [] : [[name, rest[name]]]
                  )
                )
              )
            ]
          : []
    }
  },
  Field: { content: { error: (state) => state.message } },
  FieldSet: { tags: { set: "fieldset" } },
  DateInput: segmented,
  OTPInput: {
    control: "control",
    content: { slot: (state) => state.char },
    inside: {
      root: (h, made, _own, rest, field) => {
        if (!field) return []
        const moved = Object.keys(rest).filter((name) => name.startsWith("aria-"))
        const attrs = Object.fromEntries(moved.map((name) => [name, String(rest[name])]))
        for (const name of moved) delete rest[name]
        return [made.control(field.control(h.input).attrs(attrs))]
      }
    }
  },
  Rating: { content: { root: stars } },
  Tree: {
    content: { root: treeItems },
    parts: { item: (own, children, tree, holds) => ({ branch: own.branch ?? (holds("group", children) || undefined), parent: own.parent ?? tree.value }) }
  },
  DatePicker: { control: "input", sheet: true, content: { root: datePickerParts, content: months, heading: (state) => state.label } },
  TimeInput: segmented,
  Progress: { content: { value: textOf } },
  Meter: { content: { value: textOf } },
  Input: { control: "root" },
  Textarea: { control: "root" },
  NumberInput: { control: "control", controlId: "controlId" },
  PasswordInput: { control: "control", controlId: "controlId" },
  Pagination: { tags: { root: "nav" }, content: { link: (state) => String(state.page), ellipsis: () => "\u2026" } },
  TokenInput: { control: "editor" },
  Toggle: { joins: { group: "ToggleGroup", toolbar: "Toolbar" } },
  ToggleGroup: { joins: { toolbar: "Toolbar" } }
}
