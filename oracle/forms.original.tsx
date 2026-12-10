import { Autocomplete, AutocompleteInput } from "@ui-sdk/react/autocomplete"
import { Checkbox, CheckboxGroup } from "@ui-sdk/react/checkbox"
import { ColorPicker, ColorPickerInput } from "@ui-sdk/react/color-picker"
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@ui-sdk/react/combobox"
import { DateInput } from "@ui-sdk/react/date-input"
import { DatePicker, DatePickerInput } from "@ui-sdk/react/date-picker"
import { Field } from "@ui-sdk/react/field"
import { FileInput, FileInputTrigger } from "@ui-sdk/react/file-input"
import { Input } from "@ui-sdk/react/input"
import { Listbox, ListboxItem } from "@ui-sdk/react/listbox"
import { NumberInput, NumberInputControl, NumberInputGroup } from "@ui-sdk/react/number-input"
import { OTPInput, OTPInputSlot } from "@ui-sdk/react/otp-input"
import { PasswordInput, PasswordInputControl } from "@ui-sdk/react/password-input"
import { Radio, RadioGroup } from "@ui-sdk/react/radio"
import { Rating } from "@ui-sdk/react/rating"
import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/react/segmented-control"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui-sdk/react/select"
import { Slider, SliderControl, SliderThumb, SliderTrack } from "@ui-sdk/react/slider"
import { Switch } from "@ui-sdk/react/switch"
import { Textarea } from "@ui-sdk/react/textarea"
import { TimeInput } from "@ui-sdk/react/time-input"
import { fromText, TokenInput, TokenInputEditor } from "@ui-sdk/react/token-input"
import type { ReactNode } from "react"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { choices, commands, type Control, controls, type Names, type Own, ownOf, rangeOf, reportSubmits, submitting, wrapped } from "./forms.ts"
import type { MountedSubject, Subject, SubjectContext, Subjects } from "./kit/types.ts"

const selectParts = [
  <SelectTrigger key="trigger" aria-label="Plan" data-testid="main">
    <SelectValue />
  </SelectTrigger>,
  <SelectContent key="content">
    {choices.map(({ value, label }) => (
      <SelectItem key={value} value={value} data-testid={`choice-${value}`}>
        {label}
      </SelectItem>
    ))}
  </SelectContent>
]

const comboboxParts = [
  <ComboboxInput key="input" aria-label="Plan" data-testid="main" />,
  <ComboboxContent key="content">
    <ComboboxList>
      {choices.map(({ value, label }) => (
        <ComboboxItem key={value} value={value} label={label} data-testid={`choice-${value}`}>
          {label}
        </ComboboxItem>
      ))}
    </ComboboxList>
  </ComboboxContent>
]

const listboxItems = choices.map(({ value, label }) => (
  <ListboxItem key={value} value={value} data-testid={`choice-${value}`}>
    {label}
  </ListboxItem>
))

const views: Record<Control, (own: Own) => ReactNode> = {
  checkbox: (own) => <Checkbox {...own} defaultChecked aria-label="Agree" data-testid="main" />,
  checkboxGroup: (own) => (
    <CheckboxGroup {...own} required defaultValue={["pro"]} aria-label="Plans">
      {choices.map(({ value, label }) => (
        <div key={value}>
          <Checkbox value={value} aria-label={label} data-testid={value === "pro" ? "main" : `choice-${value}`} />
        </div>
      ))}
    </CheckboxGroup>
  ),
  switch: (own) => <Switch {...own} defaultChecked aria-label="Sound" data-testid="main" />,
  radioGroup: (own) => (
    <RadioGroup {...own} defaultValue="pro" aria-label="Plan">
      {choices.map(({ value, label }) => (
        <Radio key={value} value={value} aria-label={label} data-testid={value === "pro" ? "main" : `choice-${value}`} />
      ))}
    </RadioGroup>
  ),
  segmentedControl: (own) => (
    <SegmentedControl {...own} defaultValue="pro" aria-label="Plan">
      {choices.map(({ value, label }) => (
        <SegmentedControlItem key={value} value={value} data-testid={value === "pro" ? "main" : `choice-${value}`}>
          {label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  ),
  rating: (own) => <Rating {...own} defaultValue={1.5} step={0.5} max={3} aria-label="Quality" data-testid="main" />,
  numberInput: (own) => (
    <NumberInput {...own} defaultValue={1200.5}>
      <NumberInputGroup>
        <NumberInputControl aria-label="Amount" data-testid="main" />
      </NumberInputGroup>
    </NumberInput>
  ),
  dateInput: (own) => <DateInput {...own} defaultValue="2026-03-04" locale="en-US" aria-label="Day" data-testid="main" />,
  timeInput: (own) => <TimeInput {...own} defaultValue="09:30" locale="en-US" aria-label="Time" data-testid="main" />,
  otpInput: (own) => (
    <OTPInput {...own} maxLength={4} defaultValue="12" id="code" aria-label="Code" data-testid="main">
      {[0, 1, 2, 3].map((index) => (
        <OTPInputSlot key={index} index={index} />
      ))}
    </OTPInput>
  ),
  slider: (own) => (
    <Slider {...own} defaultValue={40}>
      <SliderControl>
        <SliderTrack />
        <SliderThumb aria-label="Volume" data-testid="main" />
      </SliderControl>
    </Slider>
  ),
  sliderRange: (own) => (
    <Slider {...own} defaultValue={[20, 60]}>
      <SliderControl>
        <SliderTrack />
        <SliderThumb index={0} aria-label="From" data-testid="main" />
        <SliderThumb index={1} aria-label="To" />
      </SliderControl>
    </Slider>
  ),
  select: (own) => (
    <Select {...own} defaultValue="pro">
      {selectParts}
    </Select>
  ),
  selectMultiple: (own) => (
    <Select {...own} multiple defaultValue={["pro", "scale"]}>
      {selectParts}
    </Select>
  ),
  combobox: (own) => (
    <Combobox {...own} defaultValue="pro">
      {comboboxParts}
    </Combobox>
  ),
  comboboxMultiple: (own) => (
    <Combobox {...own} multiple defaultValue={["pro", "scale"]}>
      {comboboxParts}
    </Combobox>
  ),
  listbox: (own) => (
    <Listbox {...own} defaultValue="pro" aria-label="Plan" data-testid="main">
      {listboxItems}
    </Listbox>
  ),
  listboxMultiple: (own) => (
    <Listbox {...own} multiple defaultValue={["pro", "scale"]} aria-label="Plans" data-testid="main">
      {listboxItems}
    </Listbox>
  ),
  colorPicker: (own) => (
    <ColorPicker {...own} defaultValue="#336699" aria-label="Color">
      <ColorPickerInput aria-label="Hex" data-testid="main" />
    </ColorPicker>
  ),
  datePicker: (own) => (
    <DatePicker {...own} defaultValue="2026-03-04" locale="en-US">
      <DatePickerInput aria-label="Day" data-testid="main" />
    </DatePicker>
  ),
  datePickerRange: (own) => (
    <DatePicker mode="range" {...rangeOf(own)} defaultValue={["2026-03-04", "2026-03-09"]} locale="en-US">
      <DatePickerInput aria-label="From" data-testid="main" />
      <DatePickerInput end aria-label="To" />
    </DatePicker>
  ),
  tokenInput: (own) => (
    <TokenInput {...own} defaultValue={fromText("hello")}>
      <TokenInputEditor aria-label="Message" data-testid="main" />
    </TokenInput>
  ),
  fileInput: (own) => (
    <FileInput {...own}>
      <FileInputTrigger data-testid="main">Choose</FileInputTrigger>
    </FileInput>
  ),
  autocomplete: (own) => (
    <Autocomplete {...own} defaultValue="pro">
      <AutocompleteInput aria-label="Word" data-testid="main" />
    </Autocomplete>
  ),
  passwordInput: (own) => (
    <PasswordInput {...own} defaultValue="secret">
      <PasswordInputControl aria-label="Password" data-testid="main" />
    </PasswordInput>
  ),
  input: (own) => <Input {...own} defaultValue="text" aria-label="Text" data-testid="main" />,
  textarea: (own) => <Textarea {...own} defaultValue="text" aria-label="Text" data-testid="main" />
}

const show = (context: SubjectContext, content: ReactNode): MountedSubject => {
  const { root } = context
  reportSubmits(context)
  const reactRoot = createRoot(root)
  flushSync(() => {
    reactRoot.render(
      <form>
        {content}
        <button type="submit">Save</button>
      </form>
    )
  })
  return { commands: commands(root), unmount: () => reactRoot.unmount() }
}

export const formSubjects: Subjects = {
  ...Object.fromEntries(
    submitting.map((name): [string, Subject] => [`form:${name}`, (context) => show(context, <div>{views[name]({ name: "field" })}</div>)])
  ),
  ...Object.fromEntries(
    controls.map((name): [string, Subject] => [
      `field:${name}`,
      (context) => {
        const names = context.params as Names
        return show(
          context,
          <Field {...(names.field === undefined ? {} : { name: names.field })} {...(names.disabled ? { disabled: true } : {})}>
            {wrapped.includes(name) ? <div>{views[name](ownOf(names))}</div> : views[name](ownOf(names))}
          </Field>
        )
      }
    ])
  )
}
