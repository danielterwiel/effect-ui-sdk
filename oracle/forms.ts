import type { MountedSubject, SubjectContext } from "./kit/types.ts"
import { plans } from "./samples.ts"

export const submitting = [
  "checkbox",
  "checkboxGroup",
  "switch",
  "radioGroup",
  "segmentedControl",
  "rating",
  "numberInput",
  "dateInput",
  "timeInput",
  "otpInput",
  "slider",
  "sliderRange",
  "select",
  "selectMultiple",
  "combobox",
  "comboboxMultiple",
  "listbox",
  "listboxMultiple",
  "colorPicker",
  "datePicker",
  "datePickerRange",
  "tokenInput",
  "fileInput"
] as const

export type Submitting = (typeof submitting)[number]

export const controls = [...submitting, "autocomplete", "passwordInput", "input", "textarea"] as const

export type Control = (typeof controls)[number]

export const wrapped: ReadonlyArray<Control> = [
  "checkbox",
  "checkboxGroup",
  "switch",
  "select",
  "selectMultiple",
  "combobox",
  "comboboxMultiple",
  "listbox",
  "listboxMultiple",
  "tokenInput",
  "autocomplete"
]

export type Names = { readonly field?: string; readonly component?: string; readonly disabled?: boolean }

export const placesOfTheName: Readonly<Record<string, Names>> = {
  "on the field": { field: "around" },
  "on the component": { component: "field" },
  "on both": { field: "around", component: "field" }
}

export type Own = { readonly name?: string }

export const ownOf = ({ component }: Names): Own => (component === undefined ? {} : { name: component })

export const rangeOf = ({ name }: Own) => (name === undefined ? {} : { startName: name, endName: "until" })

export const choices = plans.filter((plan) => !plan.disabled)

export const reportSubmits = ({ root, callback }: SubjectContext) => {
  const submitted = callback("submit")
  root.addEventListener("submit", (event) => {
    event.preventDefault()
    submitted()
  })
}

export const commands = (root: HTMLElement): NonNullable<MountedSubject["commands"]> => ({
  submitted: () =>
    Array.from(new FormData(root.querySelector("form")!)).map(([name, value]) => [name, value instanceof File ? `file ${value.name}` : value]),
  reset: () => {
    root.querySelector("form")!.reset()
  }
})
