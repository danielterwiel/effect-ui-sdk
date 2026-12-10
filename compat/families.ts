import { formInputs } from "../src/form-inputs.ts"
import { formatShortcut } from "@ui-sdk/core"
import { jsx, type Tree } from "./react.ts"

type Made = any
type Props = Record<string, any>
type State = any

export interface Glue {
  readonly control?: string
  readonly controlId?: string
  readonly only?: (made: Made) => boolean
  readonly after?: (h: any, made: Made) => ReadonlyArray<any>
  readonly siblings?: Readonly<Record<string, (h: any, made: Made, own: Props) => ReadonlyArray<any>>>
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
  },
  inside: { root: (h, made) => [made.hiddenInput(h.input)] }
}

const picker: Glue = {
  control: "trigger",
  after: (h, made) => formInputs(h, made),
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
    wrap: {
      item: (children, own, made, slot) =>
        own.shortcut
          ? [children, jsx(slot("shortcut"), { children: formatShortcut(own.shortcut, made.state.apple) }, "shortcut")]
          : children
    }
  },
  Checkbox: { control: "root", joins: { group: "CheckboxGroup" }, siblings: { root: (h, made) => [made.input(h.input)] } },
  CheckboxGroup: { control: "group", siblings: { group: (h, made) => [made.groupInput(h.input)] } },
  Switch: { control: "root", siblings: { root: (h, made) => [made.input(h.input)] } },
  RadioGroup: {
    control: "group",
    siblings: { root: (h, made, own) => [made.input(h.input, { value: own.value, disabled: own.disabled })] }
  },
  Select: { ...picker, fallback: { value: nothingSelected, trigger: { placeholder: true } } },
  Combobox: { ...picker, control: "input", content: { ...picker.content, chip: (state) => state.label, trigger: () => undefined } },
  Autocomplete: { control: "input", sheet: true, fillsContent: true, content: { content: body, list: listed, "item-text": marked } },
  Command: { content: { list: listed, "item-text": marked } },
  Listbox: { after: (h, made) => formInputs(h, made), control: "root", content: { root: body } },
  Slider: {
    control: "root",
    controlId: "thumbInputId",
    only: (made) => Array.isArray(made.state.value),
    after: (h, made) => [made.input(h.input)],
    content: { value: textOf },
    inside: {
      thumb: (h, made, own, rest, field) => [
        made.thumbInput(field ? field.control(h.input) : h.input, own).attrs(
          Object.fromEntries(
            ["aria-label", "aria-labelledby", "aria-describedby"].flatMap((name) => (rest[name] === undefined ? [] : [[name, rest[name]]]))
          )
        )
      ]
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
        const moved = Object.keys(rest).filter((name) => name.startsWith("aria-"))
        const attrs = Object.fromEntries(moved.map((name) => [name, String(rest[name])]))
        for (const name of moved) delete rest[name]
        return [made.control((field ? field.control(h.input) : h.input).attrs(attrs))]
      }
    }
  },
  Tree: {
    parts: { item: (own, children, tree, holds) => ({ branch: own.branch ?? (holds("group", children) || undefined), parent: own.parent ?? tree.value }) }
  },
  DatePicker: { control: "input", sheet: true },
  TimeInput: segmented,
  Progress: { content: { value: textOf } },
  Meter: { content: { value: textOf } },
  Input: { control: "root" },
  Textarea: { control: "root" },
  NumberInput: { control: "control", controlId: "controlId", siblings: { control: (h, made) => [made.hiddenInput(h.input)] } },
  PasswordInput: { control: "control", controlId: "controlId" },
  Pagination: { tags: { root: "nav" }, content: { link: (state) => String(state.page), ellipsis: () => "\u2026" } },
  TokenInput: { control: "editor", after: (h, made) => (made.state.name === undefined ? [] : [made.formInput(h.textarea)]) },
  Toggle: { joins: { group: "ToggleGroup", toolbar: "Toolbar" } },
  ToggleGroup: { joins: { toolbar: "Toolbar" } }
}
