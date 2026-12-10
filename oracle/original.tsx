import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "@ui-sdk/react/accordion"
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger
} from "@ui-sdk/react/alert-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@ui-sdk/react/avatar"
import { Checkbox, CheckboxGroup, CheckboxIndicator } from "@ui-sdk/react/checkbox"
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@ui-sdk/react/combobox"
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@ui-sdk/react/dialog"
import { Drawer, DrawerClose, DrawerContent, DrawerTitle, DrawerTrigger } from "@ui-sdk/react/drawer"
import { Menu, MenuContent, MenuContextTrigger, MenuItem, MenuSeparator, MenuTrigger } from "@ui-sdk/react/menu"
import { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@ui-sdk/react/popover"
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from "@ui-sdk/react/progress"
import { Radio, RadioGroup, RadioIndicator } from "@ui-sdk/react/radio"
import { ScrollArea, ScrollAreaContent, ScrollAreaScrollbar, ScrollAreaThumb, ScrollAreaViewport } from "@ui-sdk/react/scroll-area"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui-sdk/react/select"
import { Switch, SwitchThumb } from "@ui-sdk/react/switch"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs"
import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle"
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip"
import type { ReactNode } from "react"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { containerSubjects } from "./containers.original.tsx"
import { formSubjects } from "./forms.original.tsx"
import { scrollArrows } from "./scroll-arrows.original.tsx"
import type { Subjects } from "./kit/types.ts"
import { plans, sections, tabs, toggles } from "./samples.ts"

type Callback = (name: string) => (...args: ReadonlyArray<unknown>) => void

export const views: Record<string, (callback: Callback) => ReactNode> = {
  collapsible: (callback) => {
    const onOpenChange = callback("onOpenChange")
    return (
      <Collapsible onOpenChange={(open, details) => onOpenChange(open, details.reason)}>
        <CollapsibleTrigger data-testid="trigger">Details</CollapsibleTrigger>
        <CollapsiblePanel data-testid="panel">More text</CollapsiblePanel>
      </Collapsible>
    )
  },
  dialog: (callback) => {
    const onOpenChange = callback("onOpenChange")
    return (
      <div>
        <Dialog onOpenChange={(open, details) => onOpenChange(open, details.reason)}>
          <DialogTrigger data-testid="dialog-trigger">Settings</DialogTrigger>
          <DialogBackdrop data-testid="dialog-backdrop" />
          <DialogContent data-testid="dialog-content">
            <DialogTitle>Settings</DialogTitle>
            <DialogDescription>Change how it works.</DialogDescription>
            <input data-testid="dialog-name" aria-label="Name" />
            <DialogClose data-testid="dialog-close">Close</DialogClose>
          </DialogContent>
        </Dialog>
      </div>
    )
  },
  popover: (callback) => {
    const onOpenChange = callback("onOpenChange")
    return (
      <div>
        <Popover onOpenChange={(open, details) => onOpenChange(open, details.reason)}>
          <PopoverTrigger data-testid="popover-trigger">Share</PopoverTrigger>
          <PopoverContent data-testid="popover-content">
            <PopoverTitle>Share</PopoverTitle>
            <PopoverDescription>Anyone with the link can read.</PopoverDescription>
            <input data-testid="popover-name" aria-label="Link" />
            <PopoverClose data-testid="popover-close">Done</PopoverClose>
          </PopoverContent>
        </Popover>
      </div>
    )
  },
  tabs: (callback) => {
    const onValueChange = callback("onValueChange")
    return (
      <Tabs defaultValue="one" onValueChange={(value, details) => onValueChange(value, details.reason)}>
        <TabsList aria-label="Sections">
          {tabs.map((tab) => (
            <TabsTab key={tab.value} value={tab.value} disabled={tab.disabled} data-testid={`tab-${tab.value}`}>
              {tab.label}
            </TabsTab>
          ))}
        </TabsList>
        {tabs.map((tab) => (
          <TabsPanel key={tab.value} value={tab.value}>
            {tab.content}
          </TabsPanel>
        ))}
      </Tabs>
    )
  },
  accordion: (callback) => {
    const onValueChange = callback("onValueChange")
    return (
      <Accordion onValueChange={(value, details) => onValueChange(value, details.reason)}>
        {sections.map((section) => (
          <AccordionItem key={section.value} value={section.value} disabled={section.disabled}>
            <AccordionHeader>
              <AccordionTrigger data-testid={`section-${section.value}`}>{section.label}</AccordionTrigger>
            </AccordionHeader>
            <AccordionPanel>{section.content}</AccordionPanel>
          </AccordionItem>
        ))}
      </Accordion>
    )
  },
  progress: () => (
    <Progress value={40}>
      <ProgressLabel>Upload</ProgressLabel>
      <ProgressValue />
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </Progress>
  ),
  toggles: (callback) => {
    const onValueChange = callback("onValueChange")
    return (
      <ToggleGroup aria-label="Format" onValueChange={(value, details) => onValueChange(value, details.reason)}>
        {toggles.map((toggle) => (
          <Toggle key={toggle.value} value={toggle.value} disabled={toggle.disabled} data-testid={`toggle-${toggle.value}`}>
            {toggle.label}
          </Toggle>
        ))}
      </ToggleGroup>
    )
  },
  alertDialog: (callback) => {
    const onOpenChange = callback("onOpenChange")
    return (
      <div>
        <AlertDialog onOpenChange={(open, details) => onOpenChange(open, details.reason)}>
          <AlertDialogTrigger data-testid="alert-trigger">Delete</AlertDialogTrigger>
          <AlertDialogContent data-testid="alert-content">
            <AlertDialogTitle>Delete it?</AlertDialogTitle>
            <AlertDialogDescription>It does not come back.</AlertDialogDescription>
            <AlertDialogClose data-testid="alert-cancel">Keep</AlertDialogClose>
            <AlertDialogClose data-testid="alert-action">Delete</AlertDialogClose>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    )
  },
  avatar: () => (
    <Avatar>
      <AvatarImage src="data:image/png;base64,broken" alt="Ada" />
      <AvatarFallback>AL</AvatarFallback>
    </Avatar>
  ),
  checkboxes: (callback) => {
    const onValueChange = callback("onValueChange")
    return (
      <div>
      <CheckboxGroup
        aria-label="Plans"
        name="plans"
        defaultValue={["pro"]}
        onValueChange={(value, details) => onValueChange(value, details.reason)}
      >
        {plans.map((plan) => (
          <div key={plan.value} role="none" style={{ display: "contents" }}>
          <Checkbox value={plan.value} disabled={plan.disabled} aria-label={plan.label} data-testid={`check-${plan.value}`}>
            <CheckboxIndicator>x</CheckboxIndicator>
          </Checkbox>
          </div>
        ))}
      </CheckboxGroup>
      </div>
    )
  },
  combobox: (callback) => {
    const onValueChange = callback("onValueChange")
    const onOpenChange = callback("onOpenChange")
    const onQueryChange = callback("onQueryChange")
    return (
      <div>
        <Combobox
          onValueChange={(value, details) => onValueChange(value, details.reason)}
          onOpenChange={(open, details) => onOpenChange(open, details.reason)}
          onQueryChange={(query, details) => onQueryChange(query, details.reason)}
        >
          <ComboboxInput aria-label="Plan" data-testid="combo-input" />
          <ComboboxContent data-testid="combo-content">
            <ComboboxList>
              {plans.map((plan) => (
                <ComboboxItem key={plan.value} value={plan.value} label={plan.label} disabled={plan.disabled} data-testid={`combo-${plan.value}`}>
                  {plan.label}
                </ComboboxItem>
              ))}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>
    )
  },
  contextMenu: (callback) => {
    const onOpenChange = callback("onOpenChange")
    const onAction = callback("onAction")
    return (
      <div>
        <Menu onOpenChange={(open, details) => onOpenChange(open, details.reason)} onAction={(value) => onAction(value)}>
          <MenuContextTrigger data-testid="context-area" tabIndex={0}>
            Files
          </MenuContextTrigger>
          <MenuContent data-testid="context-content">
            <MenuItem value="rename">Rename</MenuItem>
            <MenuItem value="remove">Remove</MenuItem>
          </MenuContent>
        </Menu>
      </div>
    )
  },
  drawer: (callback) => {
    const onOpenChange = callback("onOpenChange")
    return (
      <div>
        <Drawer onOpenChange={(open, details) => onOpenChange(open, details.reason)}>
          <DrawerTrigger data-testid="drawer-trigger">Filters</DrawerTrigger>
          <DrawerContent data-testid="drawer-content">
            <DrawerTitle>Filters</DrawerTitle>
            <input data-testid="drawer-name" aria-label="Name" />
            <DrawerClose data-testid="drawer-close">Close</DrawerClose>
          </DrawerContent>
        </Drawer>
      </div>
    )
  },
  menu: (callback) => {
    const onOpenChange = callback("onOpenChange")
    const onAction = callback("onAction")
    return (
      <div>
        <Menu onOpenChange={(open, details) => onOpenChange(open, details.reason)} onAction={(value) => onAction(value)}>
          <MenuTrigger data-testid="menu-trigger">File</MenuTrigger>
          <MenuContent data-testid="menu-content">
            <MenuItem value="new" data-testid="menu-new">
              New
            </MenuItem>
            <MenuItem value="open" disabled data-testid="menu-open">
              Open
            </MenuItem>
            <MenuSeparator />
            <MenuItem value="save" data-testid="menu-save">
              Save
            </MenuItem>
          </MenuContent>
        </Menu>
      </div>
    )
  },
  radios: (callback) => {
    const onValueChange = callback("onValueChange")
    return (
      <RadioGroup aria-label="Plan" name="plan" onValueChange={(value, details) => onValueChange(value, details.reason)}>
        {plans.map((plan) => (
          <Radio key={plan.value} value={plan.value} disabled={plan.disabled} aria-label={plan.label} data-testid={`radio-${plan.value}`}>
            <RadioIndicator>o</RadioIndicator>
          </Radio>
        ))}
      </RadioGroup>
    )
  },
  scrollArea: () => (
    <ScrollArea style={{ width: 120, height: 80 }}>
      <ScrollAreaViewport data-testid="scroll-viewport" style={{ width: 120, height: 80 }}>
        <ScrollAreaContent>
          <div style={{ height: 400 }}>Long text</div>
        </ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar>
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
    </ScrollArea>
  ),
  select: (callback) => {
    const onValueChange = callback("onValueChange")
    const onOpenChange = callback("onOpenChange")
    return (
      <div>
        <Select
          defaultValue="pro"
          name="plan"
          onValueChange={(value, details) => onValueChange(value, details.reason)}
          onOpenChange={(open, details) => onOpenChange(open, details.reason)}
        >
          <SelectTrigger aria-label="Plan" data-testid="select-trigger">
            <SelectValue />
          </SelectTrigger>
          <SelectContent data-testid="select-content">
            {plans.map((plan) => (
              <SelectItem key={plan.value} value={plan.value} disabled={plan.disabled} data-testid={`select-${plan.value}`}>
                {plan.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    )
  },
  switch: (callback) => {
    const onCheckedChange = callback("onCheckedChange")
    return (
      <div>
        <Switch aria-label="Sound" name="sound" data-testid="switch" onCheckedChange={(checked, details) => onCheckedChange(checked, details.reason)}>
          <SwitchThumb />
        </Switch>
      </div>
    )
  },
  tooltip: (callback) => {
    const onOpenChange = callback("onOpenChange")
    return (
      <div>
        <Tooltip onOpenChange={(open, details) => onOpenChange(open, details.reason)}>
          <TooltipTrigger data-testid="tooltip-trigger">Save</TooltipTrigger>
          <TooltipContent data-testid="tooltip-content">Saves the file</TooltipContent>
        </Tooltip>
      </div>
    )
  }
}

export const mountView = (name: string, root: HTMLElement, callback: Callback): (() => void) => {
  const view = views[name]
  if (view === undefined) {
    throw new Error(`no view named ${name}`)
  }
  const reactRoot = createRoot(root)
  flushSync(() => {
    reactRoot.render(view(callback))
  })
  return () => reactRoot.unmount()
}

export const subjects: Subjects = {
  ...containerSubjects,
  ...formSubjects,
  selectScrollArrows: scrollArrows,
  ...Object.fromEntries(
    Object.keys(views).map((name) => [name, ({ root, callback }) => ({ unmount: mountView(name, root, callback) })])
  )
}
