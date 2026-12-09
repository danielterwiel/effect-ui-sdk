import { alertDialog } from "@ui-sdk/core/alert-dialog"
import { createConnected, createParts } from "./create-parts.ts"

const AlertDialog = /* @__PURE__ */ createParts(alertDialog, {
  trigger: "button",
  backdrop: "div",
  content: "div",
  title: "h2",
  description: "p",
  close: "button",
  shortcut: "kbd",
})

const ConnectedAlertDialog = /* @__PURE__ */ createConnected(alertDialog, {
  trigger: { type: "button" },
  shortcut: {},
})

export {
  confirm,
  createAlertDialogController,
  createConfirm,
} from "@ui-sdk/core/alert-dialog"
export type {
  AlertDialogBackdropState,
  AlertDialogCloseActionDetails,
  AlertDialogCloseProps,
  AlertDialogCloseState,
  AlertDialogContentProps,
  AlertDialogContentState,
  AlertDialogController,
  AlertDialogOpenChangeReason,
  AlertDialogOptions,
  AlertDialogPayloadChangeReason,
  AlertDialogPrimitive,
  AlertDialogShortcutProps,
  AlertDialogShortcutState,
  AlertDialogTriggerProps,
  AlertDialogTriggerState,
  ConfirmEntry,
  ConfirmOptions,
} from "@ui-sdk/core/alert-dialog"

export { ConnectedAlertDialog, AlertDialog }
