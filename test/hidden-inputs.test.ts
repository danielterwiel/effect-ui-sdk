import { Schema } from "effect"
import type { View } from "effect/ui"
import { Html } from "effect/ui/html"
import { mountProduction } from "effect-ui-harness/production.ts"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { type Submitting, submitting } from "../oracle/forms.ts"
import { formSubjects } from "../oracle/forms.port.ts"
import { Checkbox, CheckboxGroup } from "../src/checkbox.ts"
import { Field } from "../src/field.ts"
import { Listbox } from "../src/listbox.ts"
import { OTPInput } from "../src/otp-input.ts"
import { RadioGroup } from "../src/radio.ts"
import { formInputs, Select } from "../src/select.ts"
import { Slider } from "../src/slider.ts"
import { Switch } from "../src/switch.ts"

const withoutAnimations = (): Array<Animation> => []
Element.prototype.getAnimations ??= withoutAnimations

class NoResizes {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
globalThis.ResizeObserver ??= NoResizes

type H = Html.H<never>

const pageOf = (view: (h: H) => View.Content<never, any>) =>
  Html.component({ name: "Page", model: Schema.Struct({}), message: Schema.Never }).make({
    init: () => ({}),
    update: ($) => $.model,
    view: (h) => h.form.children(view(h) as View.Content<never>)
  })

const mount = async (view: (h: H) => View.Content<never, any>) => {
  const mounted = await mountProduction(pageOf(view), {})
  return { ...mounted, form: mounted.container.querySelector("form")! }
}

const entries = (form: HTMLFormElement) =>
  Array.from(new FormData(form)).map(([name, value]) => [name, value instanceof File ? `file ${value.name}` : value])

const expected: Record<Submitting, ReadonlyArray<readonly [string, string]>> = {
  checkbox: [["field", "on"]],
  checkboxGroup: [["field", "pro"]],
  switch: [["field", "on"]],
  radioGroup: [["field", "pro"]],
  segmentedControl: [["field", "pro"]],
  rating: [["field", "1.5"]],
  numberInput: [["field", "1200.5"]],
  dateInput: [["field", "2026-03-04"]],
  timeInput: [["field", "09:30"]],
  otpInput: [["field", "12"]],
  slider: [["field", "40"]],
  sliderRange: [["field", "20/60"]],
  select: [["field", "pro"]],
  selectMultiple: [["field", "pro"], ["field", "scale"]],
  combobox: [["field", "pro"]],
  comboboxMultiple: [["field", "pro"], ["field", "scale"]],
  listbox: [["field", "pro"]],
  listboxMultiple: [["field", "pro"], ["field", "scale"]],
  colorPicker: [["field", "#336699"]],
  datePicker: [["field", "2026-03-04"]],
  datePickerRange: [["field", "2026-03-04"], ["until", "2026-03-09"]],
  tokenInput: [["field", "hello"]],
  fileInput: [["field", "file "]]
}

let root: HTMLElement
beforeEach(() => {
  root = document.createElement("div")
  document.body.append(root)
})
afterEach(() => {
  root.remove()
})

describe("a named control submits its value when the view places its main part only", () => {
  it.each(submitting)("%s", async (name) => {
    const mounted = await formSubjects[`form:${name}`]!({ root, params: null, callback: () => () => {} })
    expect(entries(root.querySelector("form")!)).toEqual(expected[name])
    if (mounted?.unmount) {
      await mounted.unmount()
    }
  })
})

describe("the view places the hidden input itself", () => {
  it("the component adds no second one", async () => {
    const page = await mount((h) =>
      h.div.children(
        Checkbox(h, {
          key: "checkbox",
          props: { name: "agree", defaultChecked: true },
          view: (box) => h.label.children(box.input(h.input.id("mine")), box.root(h.button))
        }),
        Switch(h, {
          key: "switch",
          props: { name: "sound", defaultChecked: true },
          view: (parts) => h.label.children(parts.root(h.button), parts.input(h.input))
        }),
        RadioGroup(h, {
          key: "radio",
          props: { name: "plan", defaultValue: "pro" },
          view: (group) =>
            group
              .group(h.div)
              .children(
                ...["basic", "pro"].map((value) =>
                  h.label.key(value).children(group.root(h.button, { value }), group.input(h.input, { value }))
                )
              )
        }),
        Select(h, {
          key: "select",
          props: { name: "sizes", multiple: true, defaultValue: ["s", "m"], items: ["s", "m"] },
          view: (select) => h.div.children(select.trigger(h.button), ...formInputs(h, select))
        }),
        Slider(h, {
          key: "slider",
          props: { name: "volume", defaultValue: 40 },
          view: (slider) =>
            slider
              .root(h.div)
              .children(slider.control(h.div).children(slider.thumb(h.div, { index: 0 })), slider.input(h.input))
        }),
        OTPInput(h, {
          key: "otp",
          props: { name: "code", maxLength: 2, defaultValue: "12" },
          view: (otp) => otp.root(h.div).children(otp.control(h.input.id("code")))
        })
      )
    )
    expect(entries(page.form)).toEqual([
      ["agree", "on"],
      ["sound", "on"],
      ["plan", "pro"],
      ["sizes", "s"],
      ["sizes", "m"],
      ["volume", "40"],
      ["code", "12"]
    ])
    const counted = (slot: string) => page.container.querySelectorAll(`[data-slot="${slot}"]`).length
    expect({
      checkbox: counted("checkbox-input"),
      switch: counted("switch-input"),
      radio: counted("radio-input"),
      select: counted("select-form-input"),
      values: counted("select-value-input"),
      slider: counted("slider-input"),
      otp: counted("otp-input-control")
    }).toEqual({ checkbox: 1, switch: 1, radio: 2, select: 1, values: 2, slider: 1, otp: 1 })
    expect(page.container.querySelector("#mine")).not.toBeNull()
    await page.unmount()
  })

  it("in the view of another component that stands inside its own", async () => {
    const page = await mount((h) =>
      Select(h, {
        props: { name: "plan", defaultValue: "pro", items: ["basic", "pro"] },
        view: (select) =>
          h.div.children(
            Field(h, {
              props: {},
              view: (field) => field.root(h.div).children(select.trigger(h.button), ...formInputs(h, select))
            })
          )
      })
    )
    expect(entries(page.form)).toEqual([["plan", "pro"]])
    expect(page.container.querySelectorAll("textarea")).toHaveLength(1)
    await page.unmount()
  })
})

describe("where the main part stands", () => {
  it("in the view of another component", async () => {
    const page = await mount((h) =>
      RadioGroup(h, {
        props: { name: "plan", defaultValue: "pro" },
        view: (group) =>
          group
            .group(h.div)
            .children(
              ...["basic", "pro"].map((value) =>
                Field(h, {
                  key: value,
                  props: {},
                  view: (field) => field.root(h.div).children(group.root(h.button, { value }), field.label(h.label).children(value))
                })
              )
            )
      })
    )
    expect(entries(page.form)).toEqual([["plan", "pro"]])
    expect(page.container.querySelectorAll("input")).toHaveLength(2)
    await page.unmount()
  })

  it("in a part that is drawn lazily", async () => {
    const option = (h: H, parts: any, value: string) => parts.root(h.button.key(value), { value }).children(value)
    const page = await mount((h) =>
      RadioGroup(h, {
        props: { name: "plan", defaultValue: "pro" },
        view: (group) =>
          group.group(h.div).children(...["basic", "pro"].map((value) => (group as any).lazy(h, option, value)))
      })
    )
    expect(entries(page.form)).toEqual([["plan", "pro"]])
    page.container.querySelector("button")!.click()
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(entries(page.form)).toEqual([["plan", "basic"]])
    expect(page.container.querySelectorAll("input")).toHaveLength(2)
    await page.unmount()
  })

  it("alone in the view: one element without a box holds both", async () => {
    const page = await mount((h) => Switch(h, { props: { name: "sound" }, view: (parts) => parts.root(h.button) }))
    const holder = page.form.firstElementChild!
    expect(holder.outerHTML).toMatch(/^<span role="none" style="display: ?contents;?"><button .*<\/button><input /)
    await page.unmount()
  })
})

it("the value follows a controlled change, and a form reset takes it back", async () => {
  const page = await mount((h) =>
    CheckboxGroup(h, {
      props: { name: "plan", defaultValue: ["pro"] },
      view: (group) =>
        group
          .group(h.div)
          .children(
            ...["basic", "pro"].map((value) =>
              Checkbox(h, { key: value, props: { value, group: () => group.api }, view: (box) => box.root(h.button) })
            )
          )
    })
  )
  page.container.querySelector("button")!.click()
  await new Promise((resolve) => setTimeout(resolve, 20))
  expect(entries(page.form)).toEqual([["plan", "basic"], ["plan", "pro"]])
  page.form.reset()
  await new Promise((resolve) => setTimeout(resolve, 20))
  expect(entries(page.form)).toEqual([["plan", "pro"]])
  await page.unmount()
})

it("a listbox whose root is the whole view keeps its items and its text field apart", async () => {
  const page = await mount((h) =>
    Listbox(h, {
      props: { name: "plan", defaultValue: "pro" },
      view: (listbox) =>
        listbox.root(h.div).children(...["basic", "pro"].map((value) => listbox.item(h.div.key(value), { value }).children(value)))
    })
  )
  expect(entries(page.form)).toEqual([["plan", "pro"]])
  expect(page.container.querySelector('[role="listbox"] textarea')).toBeNull()
  await page.unmount()
})

it("a select whose view draws no part of it still submits its value", async () => {
  const page = await mount((h) =>
    Select(h, { props: { name: "plan", multiple: true, value: ["a", "b"] }, view: () => h.div })
  )
  expect(entries(page.form)).toEqual([["plan", "a"], ["plan", "b"]])
  await page.unmount()
})
