import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it, vi } from "vitest"

const slotsOf = vi.hoisted(() => new Map<unknown, ReadonlySet<string>>())

vi.mock("../src/create-parts.ts", async (importOriginal) => {
  const original = await importOriginal<typeof import("../src/create-parts.ts")>()
  return {
    ...original,
    createParts: (primitive: never, tags: object, options?: { readonly optional?: object }) => {
      const component = original.createParts(primitive, tags as never, options as never)
      slotsOf.set(component, new Set([...Object.keys(tags), ...Object.keys(options?.optional ?? {})]))
      return component
    }
  }
})

const ours = (entry: string) => import(`../src/${entry}.ts`) as Promise<Record<string, unknown>>
const reactRoot = path.join(import.meta.dirname, "../node_modules/@ui-sdk/react")
const manifest = JSON.parse(readFileSync(path.join(reactRoot, "package.json"), "utf8")) as {
  readonly exports: Record<string, string | { readonly import?: string; readonly default?: string }>
}
const entries = Object.keys(manifest.exports)
  .filter((key) => key !== "./package.json")
  .map((key) => key.slice(2))

const valuesOf = (entry: string): ReadonlyArray<string> => {
  const target = manifest.exports[`./${entry}`]!
  const file = typeof target === "string" ? target : (target.import ?? target.default)!
  return [...readFileSync(path.join(reactRoot, file), "utf8").matchAll(/^export \{([^}]*)\}/gm)]
    .flatMap(([, names]) => names!.split(","))
    .map((name) => name.trim().split(" as ").pop()!)
    .filter((name) => name !== "")
}

const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()

const partsUnderAnotherName: Record<string, readonly [component: string, slot: string]> = {
  CalendarWeeks: ["Calendar", "week"],
  FieldLegend: ["FieldSet", "legend"],
  InputClear: ["InputGroup", "clear"],
  MenuSubContent: ["Menu", "content"],
  MenuSubTrigger: ["Menu", "trigger"],
  Radio: ["RadioGroup", "root"],
  RadioIndicator: ["RadioGroup", "indicator"],
  Toast: ["ToastRegion", "root"],
  ToastAction: ["ToastRegion", "action"],
  ToastClose: ["ToastRegion", "close"],
  ToastDescription: ["ToastRegion", "description"],
  ToastTitle: ["ToastRegion", "title"],
  TreeItemCheckbox: ["Tree", "checkbox"],
  TreeItemIndicator: ["Tree", "indicator"],
  TreeItemLabel: ["Tree", "label"]
}

const entriesAreMapped = "it draws a list of entries with default elements; here the view maps the entries of `state` to elements of its own"
const partsMergeThemselves = "a part merges its attributes into the element that the view gives it"
const hooks = "a React hook; here the same job is a function or a component"

const valuesUnderAnotherName: Record<string, { readonly ours: string; readonly from: string; readonly reason: string }> = {
  AutocompleteItems: { ours: "Autocomplete", from: "autocomplete", reason: entriesAreMapped },
  ComboboxItems: { ours: "Combobox", from: "combobox", reason: entriesAreMapped },
  CommandItems: { ours: "Command", from: "command", reason: entriesAreMapped },
  ListboxItems: { ours: "Listbox", from: "listbox", reason: entriesAreMapped },
  MenuItems: { ours: "Menu", from: "menu", reason: entriesAreMapped },
  SelectItems: { ours: "Select", from: "select", reason: entriesAreMapped },
  TreeItems: { ours: "Tree", from: "tree", reason: entriesAreMapped },
  TriggerMenuItems: { ours: "TriggerMenu", from: "trigger-menu", reason: entriesAreMapped },
  MenuSub: { ours: "Menu", from: "menu", reason: "a submenu is a `Menu` whose `parent` is the api of the outer one" },
  mergeProps: { ours: "createParts", from: "primitive", reason: partsMergeThemselves },
  renderElement: { ours: "createParts", from: "primitive", reason: partsMergeThemselves },
  usePart: { ours: "createParts", from: "primitive", reason: hooks },
  usePrimitive: { ours: "createParts", from: "primitive", reason: hooks },
  useAsyncOptions: { ours: "createAsyncOptions", from: "async-options", reason: hooks },
  useFieldControl: { ours: "Field", from: "field", reason: "the `control` part of `Field` gives an own control the same attributes" },
  usePreference: { ours: "preferenceSubscription", from: "preferences", reason: hooks },
  useShortcut: { ours: "registerShortcut", from: "shortcuts", reason: hooks },
  useShortcutHint: { ours: "formatShortcut", from: "shortcuts", reason: hooks }
}

const componentIn = (entry: string, component: string) =>
  entry === "date-picker" && component === "Calendar" ? "DatePicker" : component

const prefixes = (entry: string) => (entry === "date-picker" ? ["Calendar"] : [])

const componentOf = (entry: string, name: string, module: Record<string, unknown>) =>
  [...Object.keys(module).filter((own) => slotsOf.has(module[own])), ...prefixes(entry)]
    .filter((own) => name.startsWith(own) && name !== own)
    .sort((a, b) => b.length - a.length)[0]

describe("every export of @ui-sdk/react has its counterpart here", () => {
  it.each(entries)("%s", async (entry) => {
    const module = await ours(entry)
    const missing: Array<string> = []
    for (const name of valuesOf(entry)) {
      if (name in module) {
        continue
      }
      const other = valuesUnderAnotherName[name]
      if (other) {
        const from = await ours(other.from)
        if (!(other.ours in from)) {
          missing.push(`${name} (as ${other.ours})`)
        }
        continue
      }
      const component = partsUnderAnotherName[name]?.[0] ?? componentOf(entry, name, module)
      const slot = partsUnderAnotherName[name]?.[1] ?? (component && kebab(name.slice(component.length)))
      if (!component || !slot || !slotsOf.get(module[componentIn(entry, component)])?.has(slot)) {
        missing.push(name)
      }
    }
    expect(missing).toEqual([])
  })

  it("no name in the two lists above is stale", () => {
    const all = new Set(entries.flatMap(valuesOf))
    expect([...Object.keys(partsUnderAnotherName), ...Object.keys(valuesUnderAnotherName)].filter((name) => !all.has(name))).toEqual([])
  })
})
