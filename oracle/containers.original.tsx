import { AlertDialog, AlertDialogBackdrop, AlertDialogClose, AlertDialogContent, AlertDialogTitle, AlertDialogTrigger } from "@ui-sdk/react/alert-dialog"
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@ui-sdk/react/combobox"
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@ui-sdk/react/dialog"
import { Drawer, DrawerBackdrop, DrawerClose, DrawerContent, DrawerTitle, DrawerTrigger } from "@ui-sdk/react/drawer"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@ui-sdk/react/menu"
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui-sdk/react/select"
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip"
import type { ReactNode } from "react"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { makeContainers, moving, type Place } from "./containers.ts"
import type { Subject, Subjects } from "./kit/types.ts"
import { plans } from "./samples.ts"

type OnOpenChange = (open: boolean, details: { readonly reason: string }) => void

const views: Record<(typeof moving)[number], (container: HTMLElement | null, onOpenChange: OnOpenChange) => ReactNode> = {
  dialog: (container, onOpenChange) => (
    <Dialog container={container} onOpenChange={onOpenChange}>
      <DialogTrigger data-testid="trigger">Open</DialogTrigger>
      <DialogBackdrop />
      <DialogContent>
        <DialogTitle>Title</DialogTitle>
        <input data-testid="name" aria-label="Name" />
        <DialogClose data-testid="close">Close</DialogClose>
      </DialogContent>
    </Dialog>
  ),
  alertDialog: (container, onOpenChange) => (
    <AlertDialog container={container} onOpenChange={onOpenChange}>
      <AlertDialogTrigger data-testid="trigger">Open</AlertDialogTrigger>
      <AlertDialogBackdrop />
      <AlertDialogContent>
        <AlertDialogTitle>Title</AlertDialogTitle>
        <AlertDialogClose data-testid="close">Close</AlertDialogClose>
      </AlertDialogContent>
    </AlertDialog>
  ),
  popover: (container, onOpenChange) => (
    <Popover container={container} onOpenChange={onOpenChange}>
      <PopoverTrigger data-testid="trigger">Open</PopoverTrigger>
      <PopoverContent>
        <input data-testid="name" aria-label="Name" />
        <PopoverClose data-testid="close">Close</PopoverClose>
      </PopoverContent>
    </Popover>
  ),
  menu: (container, onOpenChange) => (
    <Menu container={container} onOpenChange={onOpenChange}>
      <MenuTrigger data-testid="trigger">Open</MenuTrigger>
      <MenuContent>
        <MenuItem value="new">New</MenuItem>
        <MenuItem value="save">Save</MenuItem>
      </MenuContent>
    </Menu>
  ),
  select: (container, onOpenChange) => (
    <Select container={container} defaultValue="pro" onOpenChange={onOpenChange}>
      <SelectTrigger aria-label="Plan" data-testid="trigger">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {plans.map((plan) => (
          <SelectItem key={plan.value} value={plan.value} disabled={plan.disabled}>
            {plan.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  ),
  combobox: (container, onOpenChange) => (
    <Combobox container={container} onOpenChange={onOpenChange}>
      <ComboboxInput aria-label="Plan" data-testid="trigger" />
      <ComboboxContent>
        <ComboboxList>
          {plans.map((plan) => (
            <ComboboxItem key={plan.value} value={plan.value} label={plan.label} disabled={plan.disabled}>
              {plan.label}
            </ComboboxItem>
          ))}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  ),
  tooltip: (container, onOpenChange) => (
    <Tooltip container={container} onOpenChange={onOpenChange}>
      <TooltipTrigger data-testid="trigger">Open</TooltipTrigger>
      <TooltipContent>Text</TooltipContent>
    </Tooltip>
  ),
  drawer: (container, onOpenChange) => (
    <Drawer container={container} onOpenChange={onOpenChange}>
      <DrawerTrigger data-testid="trigger">Open</DrawerTrigger>
      <DrawerBackdrop />
      <DrawerContent>
        <DrawerTitle>Title</DrawerTitle>
        <input data-testid="name" aria-label="Name" />
        <DrawerClose data-testid="close">Close</DrawerClose>
      </DrawerContent>
    </Drawer>
  )
}

const subject =
  (name: (typeof moving)[number]): Subject =>
  ({ root, callback }) => {
    const containers = makeContainers()
    const opened = callback("onOpenChange")
    const onOpenChange: OnOpenChange = (open, details) => opened(open, details.reason)
    const reactRoot = createRoot(root)
    const draw = (place: Place) =>
      flushSync(() => {
        reactRoot.render(<div>{views[name](containers.of(place) ?? null, onOpenChange)}</div>)
      })
    draw("one")
    return {
      commands: containers.commands(draw),
      unmount: () => {
        reactRoot.unmount()
        containers.remove()
      }
    }
  }

export const containerSubjects: Subjects = Object.fromEntries(moving.map((name) => [`container:${name}`, subject(name)]))
