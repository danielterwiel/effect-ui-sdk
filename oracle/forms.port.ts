import { Effect, Exit, Schema, Scope } from "effect"
import type { View } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { Autocomplete } from "../src/autocomplete.ts"
import { Checkbox, CheckboxGroup } from "../src/checkbox.ts"
import { ColorPicker } from "../src/color-picker.ts"
import { Combobox } from "../src/combobox.ts"
import { DateInput } from "../src/date-input.ts"
import { DatePicker } from "../src/date-picker.ts"
import { Field } from "../src/field.ts"
import { FileInput } from "../src/file-input.ts"
import { Input } from "../src/input.ts"
import { Listbox } from "../src/listbox.ts"
import { NumberInput } from "../src/number-input.ts"
import { OTPInput } from "../src/otp-input.ts"
import { PasswordInput } from "../src/password-input.ts"
import { RadioGroup } from "../src/radio.ts"
import { Rating } from "../src/rating.ts"
import { SegmentedControl } from "../src/segmented-control.ts"
import { Select } from "../src/select.ts"
import { Slider } from "../src/slider.ts"
import { Switch } from "../src/switch.ts"
import { Textarea } from "../src/textarea.ts"
import { TimeInput } from "../src/time-input.ts"
import { fromText, TokenInput } from "../src/token-input.ts"
import { choices, commands, type Control, controls, type Names, type Own, ownOf, rangeOf, reportSubmits, submitting, wrapped } from "./forms.ts"
import type { MountedSubject, Subject, SubjectContext, Subjects } from "./kit/types.ts"

type H = Html.H<never>
type Drawn = View.Content<never, any>
type Decorate = (element: any) => any

const testId = (value: string) => (value === "pro" ? "main" : `choice-${value}`)

const selectView =
  (h: H, control: Decorate) =>
  (select: any): Drawn =>
    h.div.children(
      select
        .trigger(control(h.button))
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
  (h: H, control: Decorate) =>
  (combobox: any): Drawn =>
    h.div.children(
      combobox.input(control(h.input)).attrs({ "aria-label": "Plan", "data-testid": "main" }),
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
  (h: H, control: Decorate, label: string) =>
  (listbox: any): Drawn =>
    h.div.children(
      listbox
        .root(control(h.div))
        .attrs({ "aria-label": label, "data-testid": "main" })
        .children(
          ...choices.map(({ value, label }) =>
            listbox.item(h.div.key(value), { value }).attr("data-testid", `choice-${value}`).children(label)
          )
        )
    )

const segmentedView =
  (h: H, control: Decorate, label: string) =>
  (input: any): Drawn =>
    input
      .root(control(h.div))
      .attrs({ "aria-label": label, "data-testid": "main" })
      .children(
        ...input.stateOf("root").segments.map((segment: { readonly key: string; readonly editable: boolean; readonly text: string }) =>
          segment.editable
            ? input.segment(h.input.key(segment.key), { segment, id: segment.key })
            : input.segment(h.span.key(segment.key), { segment, id: segment.key }).children(segment.text)
        )
      )

const views: Record<Control, (h: H, own: Own, control: Decorate, inField: boolean) => Drawn> = {
  checkbox: (h, own, control) =>
    Checkbox(h, {
      props: { ...own, defaultChecked: true },
      view: (box) => h.div.children(box.root(control(h.button)).attrs({ "aria-label": "Agree", "data-testid": "main" }))
    }),
  checkboxGroup: (h, own, control) =>
    CheckboxGroup(h, {
      props: { ...own, required: true, defaultValue: ["pro"] },
      view: (group) =>
        h.div.children(
          group
            .group(control(h.div))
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
  switch: (h, own, control) =>
    Switch(h, {
      props: { ...own, defaultChecked: true },
      view: (parts) => h.div.children(parts.root(control(h.button)).attrs({ "aria-label": "Sound", "data-testid": "main" }))
    }),
  radioGroup: (h, own, control) =>
    RadioGroup(h, {
      props: { ...own, defaultValue: "pro" },
      view: (group) =>
        group
          .group(control(h.div))
          .attr("aria-label", "Plan")
          .children(
            ...choices.map(({ value, label }) =>
              group.root(h.button.key(value), { value }).attrs({ "aria-label": label, "data-testid": testId(value) })
            )
          )
    }),
  segmentedControl: (h, own, control) =>
    SegmentedControl(h, {
      props: { ...own, defaultValue: "pro" },
      view: (segmented) =>
        segmented
          .root(control(h.div))
          .attr("aria-label", "Plan")
          .children(
            ...choices.map(({ value, label }) =>
              segmented.item(h.button.key(value), { value }).attr("data-testid", testId(value)).children(label)
            )
          )
    }),
  rating: (h, own, control) =>
    Rating(h, {
      props: { ...own, defaultValue: 1.5, step: 0.5, max: 3 },
      view: (rating) =>
        rating
          .root(control(h.div))
          .attrs({ "aria-label": "Quality", "data-testid": "main" })
          .children(...[1, 2, 3].map((index) => rating.item(h.span.key(String(index)), { index })))
    }),
  numberInput: (h, own, control) =>
    NumberInput(h, {
      props: { ...own, defaultValue: 1200.5 },
      view: (number) =>
        number
          .root(h.div)
          .children(number.group(h.div).children(number.control(control(h.input)).attrs({ "aria-label": "Amount", "data-testid": "main" })))
    }),
  dateInput: (h, own, control) => DateInput(h, { props: { ...own, defaultValue: "2026-03-04", locale: "en-US" }, view: segmentedView(h, control, "Day") }),
  timeInput: (h, own, control) => TimeInput(h, { props: { ...own, defaultValue: "09:30", locale: "en-US" }, view: segmentedView(h, control, "Time") }),
  otpInput: (h, own, control, inField) =>
    OTPInput(h, {
      props: { ...own, maxLength: 4, defaultValue: "12" },
      view: (otp) =>
        otp
          .root(h.div)
          .attrs({ "data-testid": "main", ...(inField ? {} : { id: "code", "aria-label": "Code" }) })
          .children(
            ...[0, 1, 2, 3].map((index) => {
              const slot = { index, id: String(index) }
              return otp.slot(h.div.key(slot.id), slot).children(otp.stateOf("slot", slot).char)
            }),
            inField ? otp.control(control(h.input.attrs({ id: "code", "aria-label": "Code" }))) : null
          )
    }),
  slider: (h, own, control, inField) =>
    Slider(h, {
      props: { ...own, defaultValue: 40 },
      view: (slider) =>
        slider
          .root(h.div)
          .children(
            slider
              .control(h.div)
              .children(
                slider.track(h.div),
                inField
                  ? slider
                      .thumb(h.div, { index: 0 })
                      .attr("data-testid", "main")
                      .children(slider.thumbInput(control(h.input.attr("aria-label", "Volume")), { index: 0 }))
                  : slider.thumb(h.div, { index: 0 }).attrs({ "aria-label": "Volume", "data-testid": "main" })
              )
          )
    }),
  sliderRange: (h, own, control) =>
    Slider(h, {
      props: { ...own, defaultValue: [20, 60] },
      view: (slider) =>
        slider
          .root(control(h.div))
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
  select: (h, own, control) => Select(h, { props: { ...own, defaultValue: "pro" }, view: selectView(h, control) }),
  selectMultiple: (h, own, control) => Select(h, { props: { ...own, multiple: true, defaultValue: ["pro", "scale"] }, view: selectView(h, control) }),
  combobox: (h, own, control) => Combobox(h, { props: { ...own, defaultValue: "pro" }, view: comboboxView(h, control) }),
  comboboxMultiple: (h, own, control) =>
    Combobox(h, { props: { ...own, multiple: true, defaultValue: ["pro", "scale"] }, view: comboboxView(h, control) }),
  listbox: (h, own, control) => Listbox(h, { props: { ...own, defaultValue: "pro" }, view: listboxView(h, control, "Plan") }),
  listboxMultiple: (h, own, control) =>
    Listbox(h, { props: { ...own, multiple: true, defaultValue: ["pro", "scale"] }, view: listboxView(h, control, "Plans") }),
  colorPicker: (h, own, control) =>
    ColorPicker(h, {
      props: { ...own, defaultValue: "#336699" },
      view: (picker) =>
        picker
          .root(control(h.div))
          .attr("aria-label", "Color")
          .children(picker.input(h.input).attrs({ "aria-label": "Hex", "data-testid": "main" }))
    }),
  datePicker: (h, own, control) =>
    DatePicker(h, {
      props: { ...own, defaultValue: "2026-03-04", locale: "en-US" },
      view: (picker) => picker.root(h.div).children(picker.input(control(h.input)).attrs({ "aria-label": "Day", "data-testid": "main" }))
    }),
  datePickerRange: (h, own, control) =>
    DatePicker(h, {
      props: {
        mode: "range",
        ...rangeOf(own),
        defaultValue: ["2026-03-04", "2026-03-09"],
        locale: "en-US"
      },
      view: (picker) =>
        picker
          .root(h.div)
          .children(
            picker.input(control(h.input.key("start"))).attrs({ "aria-label": "From", "data-testid": "main" }),
            picker.input(h.input.key("end"), { end: true }).attr("aria-label", "To")
          )
    }),
  tokenInput: (h, own, control) =>
    TokenInput(h, {
      props: { ...own, defaultValue: fromText("hello") },
      view: (input) => h.div.children(input.editor(control(h.div)).attrs({ "aria-label": "Message", "data-testid": "main" }))
    }),
  fileInput: (h, own, control) =>
    FileInput(h, {
      props: own,
      view: (input) => input.root(h.div).children(input.trigger(control(h.button)).attr("data-testid", "main").children("Choose"))
    }),
  autocomplete: (h, own, control) =>
    Autocomplete(h, {
      props: { ...own, defaultValue: "pro" },
      view: (parts) => h.div.children(parts.input(control(h.input)).attrs({ "aria-label": "Word", "data-testid": "main" }))
    }),
  passwordInput: (h, own, control) =>
    PasswordInput(h, {
      props: { ...own, defaultValue: "secret" },
      view: (password) =>
        password.root(h.div).children(password.control(control(h.input)).attrs({ "aria-label": "Password", "data-testid": "main" }))
    }),
  input: (h, own, control) =>
    Input(h, {
      props: { defaultValue: "text" },
      view: (parts) => parts.root(control(h.input.attrs(own))).attrs({ "aria-label": "Text", "data-testid": "main" })
    }),
  textarea: (h, own, control) =>
    Textarea(h, {
      props: { defaultValue: "text" },
      view: (parts) => parts.root(control(h.textarea.attrs(own))).attrs({ "aria-label": "Text", "data-testid": "main" })
    })
}

const show = async (context: SubjectContext, name: Control, view: (h: H) => Drawn): Promise<MountedSubject> => {
  const { root } = context
  reportSubmits(context)
  const App = Html.component({ name: `Form-${name}`, model: Schema.Null, message: Schema.Never }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) => h.form.children(view(h), h.button.attr("type", "submit").children("Save")) as never
  })
  const scope = Effect.runSync(Scope.make())
  await Effect.runPromise(BrowserHost.mountEffect(App, {}, root, { head: false }).pipe(Scope.provide(scope)))
  return { commands: commands(root), unmount: () => Effect.runPromise(Scope.close(scope, Exit.void)) }
}

export const formSubjects: Subjects = {
  ...Object.fromEntries(
    submitting.map((name): [string, Subject] => [
      `form:${name}`,
      (context) =>
        show(context, name, (h) => {
          const drawn = views[name](h, { name: "field" }, (element) => element, false)
          return wrapped.includes(name) ? drawn : h.div.children(drawn)
        })
    ])
  ),
  ...Object.fromEntries(
    controls.map((name): [string, Subject] => [
      `field:${name}`,
      (context) => {
        const names = context.params as Names
        const props = {
          ...(names.field === undefined ? {} : { name: names.field }),
          ...(names.disabled ? { disabled: true } : {})
        }
        return show(context, name, (h) =>
          Field(h, {
            props,
            view: (field) => field.root(h.div).children(views[name](h, ownOf(names), (element) => field.control(element), true))
          })
        )
      }
    ])
  )
}
