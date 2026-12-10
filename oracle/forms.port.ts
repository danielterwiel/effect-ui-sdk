import { Effect, Exit, Schema, Scope } from "effect"
import type { View } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { Checkbox, CheckboxGroup } from "../src/checkbox.ts"
import { ColorPicker } from "../src/color-picker.ts"
import { Combobox } from "../src/combobox.ts"
import { DateInput } from "../src/date-input.ts"
import { DatePicker } from "../src/date-picker.ts"
import { FileInput } from "../src/file-input.ts"
import { Listbox } from "../src/listbox.ts"
import { NumberInput } from "../src/number-input.ts"
import { OTPInput } from "../src/otp-input.ts"
import { RadioGroup } from "../src/radio.ts"
import { Rating } from "../src/rating.ts"
import { SegmentedControl } from "../src/segmented-control.ts"
import { Select } from "../src/select.ts"
import { Slider } from "../src/slider.ts"
import { Switch } from "../src/switch.ts"
import { TimeInput } from "../src/time-input.ts"
import { fromText, TokenInput } from "../src/token-input.ts"
import { choices, commands, reportSubmits, type Submitting, submitting } from "./forms.ts"
import type { Subject, Subjects } from "./kit/types.ts"

type H = Html.H<never>
type Drawn = View.Content<never, any>

const testId = (value: string) => (value === "pro" ? "main" : `choice-${value}`)

const selectView =
  (h: H) =>
  (select: any): Drawn =>
    h.div.children(
      select
        .trigger(h.button)
        .attrs({ "aria-label": "Plan", "data-testid": "main" })
        .children(select.value(h.span).children(select.stateOf("value").label)),
      select.present("content")
        ? select
            .content(h.div)
            .children(
              ...choices.map(({ value, label }) =>
                select.item(h.div.key(value), { value }).attr("data-testid", `choice-${value}`).children(label)
              )
            )
        : null
    )

const comboboxView =
  (h: H) =>
  (combobox: any): Drawn =>
    h.div.children(
      combobox.input(h.input).attrs({ "aria-label": "Plan", "data-testid": "main" }),
      combobox.present("content")
        ? combobox
            .content(h.div)
            .children(
              combobox
                .list(h.div)
                .children(
                  ...choices
                    .filter((choice) => combobox.present("item", { value: choice.value, label: choice.label }))
                    .map(({ value, label }) =>
                      combobox.item(h.div.key(value), { value, label }).attr("data-testid", `choice-${value}`).children(label)
                    )
                )
            )
        : null
    )

const listboxView =
  (h: H, label: string) =>
  (listbox: any): Drawn =>
    h.div.children(
      listbox
        .root(h.div)
        .attrs({ "aria-label": label, "data-testid": "main" })
        .children(
          ...choices.map(({ value, label }) =>
            listbox.item(h.div.key(value), { value }).attr("data-testid", `choice-${value}`).children(label)
          )
        )
    )

const segmentedView =
  (h: H, label: string) =>
  (input: any): Drawn =>
    input
      .root(h.div)
      .attrs({ "aria-label": label, "data-testid": "main" })
      .children(
        ...input.stateOf("root").segments.map((segment: { readonly key: string; readonly editable: boolean; readonly text: string }) =>
          segment.editable
            ? input.segment(h.input.key(segment.key), { segment, id: segment.key })
            : input.segment(h.span.key(segment.key), { segment, id: segment.key }).children(segment.text)
        )
      )

const views: Record<Submitting, (h: H) => Drawn> = {
  checkbox: (h) =>
    Checkbox(h, {
      props: { name: "field", defaultChecked: true },
      view: (box) => h.div.children(box.root(h.button).attrs({ "aria-label": "Agree", "data-testid": "main" }))
    }),
  checkboxGroup: (h) =>
    CheckboxGroup(h, {
      props: { name: "field", required: true, defaultValue: ["pro"] },
      view: (group) =>
        h.div.children(
          group
            .group(h.div)
            .attr("aria-label", "Plans")
            .children(
              ...choices.map(({ value, label }) =>
                Checkbox(h, {
                  key: value,
                  props: { value, group: () => group.api },
                  view: (box) => h.div.children(box.root(h.button).attrs({ "aria-label": label, "data-testid": testId(value) }))
                })
              )
            )
        )
    }),
  switch: (h) =>
    Switch(h, {
      props: { name: "field", defaultChecked: true },
      view: (parts) => h.div.children(parts.root(h.button).attrs({ "aria-label": "Sound", "data-testid": "main" }))
    }),
  radioGroup: (h) =>
    RadioGroup(h, {
      props: { name: "field", defaultValue: "pro" },
      view: (group) =>
        group
          .group(h.div)
          .attr("aria-label", "Plan")
          .children(
            ...choices.map(({ value, label }) =>
              group.root(h.button.key(value), { value }).attrs({ "aria-label": label, "data-testid": testId(value) })
            )
          )
    }),
  segmentedControl: (h) =>
    SegmentedControl(h, {
      props: { name: "field", defaultValue: "pro" },
      view: (control) =>
        control
          .root(h.div)
          .attr("aria-label", "Plan")
          .children(
            ...choices.map(({ value, label }) =>
              control.item(h.button.key(value), { value }).attr("data-testid", testId(value)).children(label)
            )
          )
    }),
  rating: (h) =>
    Rating(h, {
      props: { name: "field", defaultValue: 1.5, step: 0.5, max: 3 },
      view: (rating) =>
        rating
          .root(h.div)
          .attrs({ "aria-label": "Quality", "data-testid": "main" })
          .children(...[1, 2, 3].map((index) => rating.item(h.span.key(String(index)), { index })))
    }),
  numberInput: (h) =>
    NumberInput(h, {
      props: { name: "field", defaultValue: 1200.5 },
      view: (number) =>
        number
          .root(h.div)
          .children(number.group(h.div).children(number.control(h.input).attrs({ "aria-label": "Amount", "data-testid": "main" })))
    }),
  dateInput: (h) => DateInput(h, { props: { name: "field", defaultValue: "2026-03-04", locale: "en-US" }, view: segmentedView(h, "Day") }),
  timeInput: (h) => TimeInput(h, { props: { name: "field", defaultValue: "09:30", locale: "en-US" }, view: segmentedView(h, "Time") }),
  otpInput: (h) =>
    OTPInput(h, {
      props: { name: "field", maxLength: 4, defaultValue: "12" },
      view: (otp) =>
        otp
          .root(h.div)
          .attrs({ id: "code", "aria-label": "Code", "data-testid": "main" })
          .children(
            ...[0, 1, 2, 3].map((index) => {
              const slot = { index, id: String(index) }
              return otp.slot(h.div.key(slot.id), slot).children(otp.stateOf("slot", slot).char)
            })
          )
    }),
  slider: (h) =>
    Slider(h, {
      props: { name: "field", defaultValue: 40 },
      view: (slider) =>
        slider
          .root(h.div)
          .children(
            slider
              .control(h.div)
              .children(
                slider.track(h.div),
                slider.thumb(h.div, { index: 0 }).attrs({ "aria-label": "Volume", "data-testid": "main" })
              )
          )
    }),
  sliderRange: (h) =>
    Slider(h, {
      props: { name: "field", defaultValue: [20, 60] },
      view: (slider) =>
        slider
          .root(h.div)
          .children(
            slider
              .control(h.div)
              .children(
                slider.track(h.div),
                slider.thumb(h.div.key("0"), { index: 0 }).attrs({ "aria-label": "From", "data-testid": "main" }),
                slider.thumb(h.div.key("1"), { index: 1 }).attr("aria-label", "To")
              )
          )
    }),
  select: (h) => Select(h, { props: { name: "field", defaultValue: "pro" }, view: selectView(h) }),
  selectMultiple: (h) => Select(h, { props: { name: "field", multiple: true, defaultValue: ["pro", "scale"] }, view: selectView(h) }),
  combobox: (h) => Combobox(h, { props: { name: "field", defaultValue: "pro" }, view: comboboxView(h) }),
  comboboxMultiple: (h) =>
    Combobox(h, { props: { name: "field", multiple: true, defaultValue: ["pro", "scale"] }, view: comboboxView(h) }),
  listbox: (h) => Listbox(h, { props: { name: "field", defaultValue: "pro" }, view: listboxView(h, "Plan") }),
  listboxMultiple: (h) =>
    Listbox(h, { props: { name: "field", multiple: true, defaultValue: ["pro", "scale"] }, view: listboxView(h, "Plans") }),
  colorPicker: (h) =>
    ColorPicker(h, {
      props: { name: "field", defaultValue: "#336699" },
      view: (picker) =>
        picker
          .root(h.div)
          .attr("aria-label", "Color")
          .children(picker.input(h.input).attrs({ "aria-label": "Hex", "data-testid": "main" }))
    }),
  datePicker: (h) =>
    DatePicker(h, {
      props: { name: "field", defaultValue: "2026-03-04", locale: "en-US" },
      view: (picker) => picker.root(h.div).children(picker.input(h.input).attrs({ "aria-label": "Day", "data-testid": "main" }))
    }),
  datePickerRange: (h) =>
    DatePicker(h, {
      props: {
        mode: "range",
        startName: "field",
        endName: "until",
        defaultValue: ["2026-03-04", "2026-03-09"],
        locale: "en-US"
      },
      view: (picker) =>
        picker
          .root(h.div)
          .children(
            picker.input(h.input.key("start")).attrs({ "aria-label": "From", "data-testid": "main" }),
            picker.input(h.input.key("end"), { end: true }).attr("aria-label", "To")
          )
    }),
  tokenInput: (h) =>
    TokenInput(h, {
      props: { name: "field", defaultValue: fromText("hello") },
      view: (input) => h.div.children(input.editor(h.div).attrs({ "aria-label": "Message", "data-testid": "main" }))
    }),
  fileInput: (h) =>
    FileInput(h, {
      props: { name: "field" },
      view: (input) => input.root(h.div).children(input.trigger(h.button).attr("data-testid", "main").children("Choose"))
    })
}

const subject =
  (name: Submitting): Subject =>
  async (context) => {
    const { root } = context
    reportSubmits(context)
    const App = Html.component({ name: `Form-${name}`, model: Schema.Null, message: Schema.Never }).make({
      init: () => null,
      update: ($) => $.model,
      view: (h) => {
        const drawn = views[name](h)
        const alone = ["checkbox", "checkboxGroup", "switch", "select", "selectMultiple", "combobox", "comboboxMultiple", "listbox", "listboxMultiple", "tokenInput"].includes(name)
        return h.form.children(alone ? drawn : h.div.children(drawn), h.button.attr("type", "submit").children("Save")) as never
      }
    })
    const scope = Effect.runSync(Scope.make())
    await Effect.runPromise(BrowserHost.mountEffect(App, {}, root, { head: false }).pipe(Scope.provide(scope)))
    return { commands: commands(root), unmount: () => Effect.runPromise(Scope.close(scope, Exit.void)) }
  }

export const formSubjects: Subjects = Object.fromEntries(submitting.map((name) => [`form:${name}`, subject(name)]))
