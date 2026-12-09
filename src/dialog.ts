import { dialog } from "@ui-sdk/core/dialog"
import { createConnected, createParts } from "./create-parts.ts"

const Dialog = /* @__PURE__ */ createParts(
  dialog,
  {
    trigger: "button",
    backdrop: "div",
    content: "div",
    title: "h2",
    description: "p",
    close: "button",
    shortcut: "kbd",
    viewport: "div",
  },
  { ownKey: ["viewport"] }
)

const ConnectedDialog = /* @__PURE__ */ createConnected(dialog, {
  trigger: { type: "button" },
  shortcut: {},
})

export { createDialogController } from "@ui-sdk/core/dialog"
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
  DialogApi,
  DialogBackdropState,
  DialogCloseActionDetails,
  DialogCloseProps,
  DialogCloseState,
  DialogContentProps,
  DialogContentState,
  DialogController,
  DialogDismissAttemptDetails,
  DialogDismissReason,
  DialogFinalFocus,
  DialogInitialFocus,
  DialogOpenChangeDetails,
  DialogOpenChangeReason,
  DialogOptions,
  DialogPayloadChangeReason,
  DialogPrimitive,
  DialogSharedOptions,
  DialogShortcutProps,
  DialogShortcutState,
  DialogTriggerProps,
  DialogTriggerState,
} from "@ui-sdk/core/dialog"

export { ConnectedDialog, Dialog }
