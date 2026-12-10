import { Schema } from "effect"
import type { View } from "effect/ui"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { describe, expect, it } from "vitest"
import { type Control, controls, placesOfTheName } from "../oracle/forms.ts"
import { formSubjects } from "../oracle/forms.port.ts"
import { Checkbox } from "../src/checkbox.ts"
import { Combobox } from "../src/combobox.ts"
import { DatePicker } from "../src/date-picker.ts"
import { Field } from "../src/field.ts"
import { Listbox } from "../src/listbox.ts"
import { NumberInput } from "../src/number-input.ts"
import { formInputs, Select } from "../src/select.ts"

Element.prototype.getAnimations ??= () => []
globalThis.ResizeObserver ??= class {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

type H = Html.H<any>
type Decorate = (element: any) => any
type Named = { readonly name?: string }

const entries = (container: Element) =>
  Array.from(new FormData(container.querySelector("form")!)).map(([name, value]) => [name, value instanceof File ? `file ${value.name}` : value])

const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 20))

const values: Record<Control, ReadonlyArray<string>> = {
  checkbox: ["on"],
  checkboxGroup: ["pro"],
  switch: ["on"],
  radioGroup: ["pro"],
  segmentedControl: ["pro"],
  rating: ["1.5"],
  numberInput: ["1200.5"],
  dateInput: ["2026-03-04"],
  timeInput: ["09:30"],
  otpInput: ["12"],
  slider: ["40"],
  sliderRange: ["20/60"],
  select: ["pro"],
  selectMultiple: ["pro", "scale"],
  combobox: ["pro"],
  comboboxMultiple: ["pro", "scale"],
  listbox: ["pro"],
  listboxMultiple: ["pro", "scale"],
  colorPicker: ["#336699"],
  datePicker: ["2026-03-04"],
  datePickerRange: ["2026-03-04", "2026-03-09"],
  tokenInput: ["hello"],
  fileInput: ["file "],
  autocomplete: ["pro"],
  passwordInput: ["secret"],
  input: ["text"],
  textarea: ["text"]
}

describe("a control in a field submits its value once, under its own name or the field's", () => {
  const cases = controls.flatMap((name) => Object.keys(placesOfTheName).map((place) => [name, place] as const))
  it.each(cases)("%s, the name %s", async (name, place) => {
    const root = document.body.appendChild(document.createElement("div"))
    const names = placesOfTheName[place]!
    const mounted = await formSubjects[`field:${name}`]!({ root, params: names as never, callback: () => () => {} })
    const submitted = (index: number) =>
      names.component === undefined ? "around" : name === "datePickerRange" && index === 1 ? "until" : "field"
    expect(entries(root)).toEqual(values[name].map((value, index) => [submitted(index), value]))
    await mounted?.unmount?.()
    root.remove()
  })
})

const placing: Record<string, (h: H, own: Named, control: Decorate) => View.Content<any, any>> = {
  checkbox: (h, own, control) =>
    Checkbox(h, {
      props: { ...own, defaultChecked: true },
      view: (box) => h.div.children(box.input(h.input), box.root(control(h.button)))
    }),
  select: (h, own, control) =>
    Select(h, {
      props: { ...own, defaultValue: "pro" },
      view: (select) => h.div.children(select.trigger(control(h.button)), ...formInputs(h, select))
    }),
  combobox: (h, own, control) =>
    Combobox(h, {
      props: { ...own, items: [{ value: "pro", label: "Professional" }], defaultValue: "pro" },
      view: (combobox) => h.div.children(...formInputs(h, combobox), control(combobox.input(h.input)))
    }),
  "combobox, several": (h, own, control) =>
    Combobox(h, {
      props: { ...own, multiple: true, defaultValue: ["pro", "scale"] },
      view: (combobox) => h.div.children(combobox.input(control(h.input)), ...formInputs(h, combobox))
    }),
  listbox: (h, own, control) =>
    Listbox(h, {
      props: { ...own, defaultValue: "pro" },
      view: (listbox) => h.div.children(listbox.root(control(h.div)), ...formInputs(h, listbox))
    }),
  numberInput: (h, own, control) =>
    NumberInput(h, {
      props: { ...own, defaultValue: 5 },
      view: (number) => number.root(h.div).children(number.hiddenInput(h.input), control(number.control(h.input)))
    }),
  datePicker: (h, own, control) =>
    DatePicker(h, {
      props: { ...own, defaultValue: "2026-03-04", locale: "en-US" },
      view: (picker) => picker.root(h.div).children(control(picker.input(h.input)), picker.hiddenInput(h.input))
    })
}
const placed: Record<string, ReadonlyArray<string>> = {
  checkbox: ["on"],
  select: ["pro"],
  combobox: ["pro"],
  "combobox, several": ["pro", "scale"],
  listbox: ["pro"],
  numberInput: ["5"],
  datePicker: ["2026-03-04"]
}

const Message = Schema.Struct({ name: Schema.optionalKey(Schema.String), disabled: Schema.optionalKey(Schema.Boolean) })

const pageOf = (first: typeof Message.Type, own: Named, next: typeof Message.Type, view: (typeof placing)[string]) =>
  Html.component({ name: "Page", model: Message, message: Message }).make({
    init: () => first,
    update: (_$, message) => message,
    view: (h, around) =>
      h.form.children(
        h.button.attrs({ type: "button", id: "next" }).on("click", () => next),
        Field(h, {
          props: around,
          view: (field) => field.root(h.div).children(view(h, own, (element) => field.control(element)) as View.Content<never>)
        })
      )
  })

describe("the view places the hidden input of a control in a field itself", () => {
  const cases = Object.keys(placing).flatMap((name) => Object.keys(placesOfTheName).map((place) => [name, place] as const))
  it.each(cases)("%s, the name %s", async (name, place) => {
    const { field, component } = placesOfTheName[place]!
    const own = component === undefined ? {} : { name: component }
    const { container, unmount } = await mountProduction(
      pageOf(field === undefined ? {} : { name: field }, own, {}, placing[name]!),
      {}
    )
    expect(entries(container)).toEqual(placed[name]!.map((value) => [component ?? field, value]))
    await unmount()
  })
})

describe("a field that changes", () => {
  const changed = async (next: typeof Message.Type) => {
    const { container, unmount } = await mountProduction(pageOf({ name: "plan" }, {}, next, placing.combobox!), {})
    const input = container.querySelector("input")
    expect(entries(container)).toEqual([["plan", "pro"]])
    container.querySelector<HTMLElement>("#next")!.click()
    await settled()
    const after = entries(container)
    expect(container.querySelector("input")).toBe(input)
    await unmount()
    return after
  }

  it("gives its control the new name", async () => {
    expect(await changed({ name: "other" })).toEqual([["other", "pro"]])
  })
  it("takes the name away", async () => {
    expect(await changed({})).toEqual([])
  })
  it("disables its control", async () => {
    expect(await changed({ name: "plan", disabled: true })).toEqual([])
  })
})
