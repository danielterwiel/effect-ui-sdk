declare const Dialog: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/dialog").DialogPrimitive, {
    readonly trigger: "button";
    readonly backdrop: "div";
    readonly content: "div";
    readonly title: "h2";
    readonly description: "p";
    readonly close: "button";
    readonly shortcut: "kbd";
    readonly viewport: "div";
}, {}>;
declare const ConnectedDialog: import("./create-parts.js").ConnectedComponent<import("@ui-sdk/core/dialog").DialogPrimitive, {
    readonly trigger: {
        readonly type: "button";
    };
    readonly shortcut: {};
}>;
export { createDialogController } from "@ui-sdk/core/dialog";
export type { AlertDialogBackdropState, AlertDialogCloseActionDetails, AlertDialogCloseProps, AlertDialogCloseState, AlertDialogContentProps, AlertDialogContentState, AlertDialogController, AlertDialogOpenChangeReason, AlertDialogOptions, AlertDialogPayloadChangeReason, AlertDialogPrimitive, AlertDialogShortcutProps, AlertDialogShortcutState, AlertDialogTriggerProps, AlertDialogTriggerState, ConfirmEntry, ConfirmOptions, DialogApi, DialogBackdropState, DialogCloseActionDetails, DialogCloseProps, DialogCloseState, DialogContentProps, DialogContentState, DialogController, DialogDismissAttemptDetails, DialogDismissReason, DialogFinalFocus, DialogInitialFocus, DialogOpenChangeDetails, DialogOpenChangeReason, DialogOptions, DialogPayloadChangeReason, DialogPrimitive, DialogSharedOptions, DialogShortcutProps, DialogShortcutState, DialogTriggerProps, DialogTriggerState, } from "@ui-sdk/core/dialog";
export { ConnectedDialog, Dialog };
