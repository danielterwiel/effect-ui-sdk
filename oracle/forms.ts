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
