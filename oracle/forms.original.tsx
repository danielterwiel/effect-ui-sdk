import { Checkbox, CheckboxGroup } from "@ui-sdk/react/checkbox"
import { ColorPicker, ColorPickerInput } from "@ui-sdk/react/color-picker"
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@ui-sdk/react/combobox"
import { DateInput } from "@ui-sdk/react/date-input"
import { DatePicker, DatePickerInput } from "@ui-sdk/react/date-picker"
import { FileInput, FileInputTrigger } from "@ui-sdk/react/file-input"
import { Listbox, ListboxItem } from "@ui-sdk/react/listbox"
import { NumberInput, NumberInputControl, NumberInputGroup } from "@ui-sdk/react/number-input"
import { OTPInput, OTPInputSlot } from "@ui-sdk/react/otp-input"
import { Radio, RadioGroup } from "@ui-sdk/react/radio"
import { Rating } from "@ui-sdk/react/rating"
import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/react/segmented-control"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui-sdk/react/select"
import { Slider, SliderControl, SliderThumb, SliderTrack } from "@ui-sdk/react/slider"
import { Switch } from "@ui-sdk/react/switch"
import { TimeInput } from "@ui-sdk/react/time-input"
import { fromText, TokenInput, TokenInputEditor } from "@ui-sdk/react/token-input"
import type { ReactNode } from "react"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { choices, commands, reportSubmits, type Submitting, submitting } from "./forms.ts"
import type { Subject, Subjects } from "./kit/types.ts"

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

const views: Record<Submitting, () => ReactNode> = {
  checkbox: () => <Checkbox name="field" defaultChecked aria-label="Agree" data-testid="main" />,
  checkboxGroup: () => (
    <CheckboxGroup name="field" required defaultValue={["pro"]} aria-label="Plans">
      {choices.map(({ value, label }) => (
        <div key={value}>
          <Checkbox value={value} aria-label={label} data-testid={value === "pro" ? "main" : `choice-${value}`} />
        </div>
      ))}
    </CheckboxGroup>
  ),
  switch: () => <Switch name="field" defaultChecked aria-label="Sound" data-testid="main" />,
  radioGroup: () => (
    <RadioGroup name="field" defaultValue="pro" aria-label="Plan">
      {choices.map(({ value, label }) => (
        <Radio key={value} value={value} aria-label={label} data-testid={value === "pro" ? "main" : `choice-${value}`} />
      ))}
    </RadioGroup>
  ),
  segmentedControl: () => (
    <SegmentedControl name="field" defaultValue="pro" aria-label="Plan">
      {choices.map(({ value, label }) => (
        <SegmentedControlItem key={value} value={value} data-testid={value === "pro" ? "main" : `choice-${value}`}>
          {label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  ),
  rating: () => <Rating name="field" defaultValue={1.5} step={0.5} max={3} aria-label="Quality" data-testid="main" />,
  numberInput: () => (
    <NumberInput name="field" defaultValue={1200.5}>
      <NumberInputGroup>
        <NumberInputControl aria-label="Amount" data-testid="main" />
      </NumberInputGroup>
    </NumberInput>
  ),
  dateInput: () => <DateInput name="field" defaultValue="2026-03-04" locale="en-US" aria-label="Day" data-testid="main" />,
  timeInput: () => <TimeInput name="field" defaultValue="09:30" locale="en-US" aria-label="Time" data-testid="main" />,
  otpInput: () => (
    <OTPInput name="field" maxLength={4} defaultValue="12" id="code" aria-label="Code" data-testid="main">
      {[0, 1, 2, 3].map((index) => (
        <OTPInputSlot key={index} index={index} />
      ))}
    </OTPInput>
  ),
  slider: () => (
    <Slider name="field" defaultValue={40}>
      <SliderControl>
        <SliderTrack />
        <SliderThumb aria-label="Volume" data-testid="main" />
      </SliderControl>
    </Slider>
  ),
  sliderRange: () => (
    <Slider name="field" defaultValue={[20, 60]}>
      <SliderControl>
        <SliderTrack />
        <SliderThumb index={0} aria-label="From" data-testid="main" />
        <SliderThumb index={1} aria-label="To" />
      </SliderControl>
    </Slider>
  ),
  select: () => (
    <Select name="field" defaultValue="pro">
      {selectParts}
    </Select>
  ),
  selectMultiple: () => (
    <Select name="field" multiple defaultValue={["pro", "scale"]}>
      {selectParts}
    </Select>
  ),
  combobox: () => (
    <Combobox name="field" defaultValue="pro">
      {comboboxParts}
    </Combobox>
  ),
  comboboxMultiple: () => (
    <Combobox name="field" multiple defaultValue={["pro", "scale"]}>
      {comboboxParts}
    </Combobox>
  ),
  listbox: () => (
    <Listbox name="field" defaultValue="pro" aria-label="Plan" data-testid="main">
      {listboxItems}
    </Listbox>
  ),
  listboxMultiple: () => (
    <Listbox name="field" multiple defaultValue={["pro", "scale"]} aria-label="Plans" data-testid="main">
      {listboxItems}
    </Listbox>
  ),
  colorPicker: () => (
    <ColorPicker name="field" defaultValue="#336699" aria-label="Color">
      <ColorPickerInput aria-label="Hex" data-testid="main" />
    </ColorPicker>
  ),
  datePicker: () => (
    <DatePicker name="field" defaultValue="2026-03-04" locale="en-US">
      <DatePickerInput aria-label="Day" data-testid="main" />
    </DatePicker>
  ),
  datePickerRange: () => (
    <DatePicker mode="range" startName="field" endName="until" defaultValue={["2026-03-04", "2026-03-09"]} locale="en-US">
      <DatePickerInput aria-label="From" data-testid="main" />
      <DatePickerInput end aria-label="To" />
    </DatePicker>
  ),
  tokenInput: () => (
    <TokenInput name="field" defaultValue={fromText("hello")}>
      <TokenInputEditor aria-label="Message" data-testid="main" />
    </TokenInput>
  ),
  fileInput: () => (
    <FileInput name="field">
      <FileInputTrigger data-testid="main">Choose</FileInputTrigger>
    </FileInput>
  )
}

const subject =
  (name: Submitting): Subject =>
  (context) => {
    const { root } = context
    reportSubmits(context)
    const reactRoot = createRoot(root)
    flushSync(() => {
      reactRoot.render(
        <form>
          <div>{views[name]()}</div>
          <button type="submit">Save</button>
        </form>
      )
    })
    return { commands: commands(root), unmount: () => reactRoot.unmount() }
  }

export const formSubjects: Subjects = Object.fromEntries(submitting.map((name) => [`form:${name}`, subject(name)]))
