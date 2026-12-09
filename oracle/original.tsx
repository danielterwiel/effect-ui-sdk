import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "@ui-sdk/react/accordion"
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@ui-sdk/react/dialog"
import { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@ui-sdk/react/popover"
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from "@ui-sdk/react/progress"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs"
import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle"
import type { ReactNode } from "react"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import type { Subjects } from "./kit/types.ts"
import { sections, tabs, toggles } from "./samples.ts"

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

export const subjects: Subjects = Object.fromEntries(
  Object.keys(views).map((name) => [name, ({ root, callback }) => ({ unmount: mountView(name, root, callback) })])
)
