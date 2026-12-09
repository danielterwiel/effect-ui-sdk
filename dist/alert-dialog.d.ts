declare const AlertDialog: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/alert-dialog").AlertDialogPrimitive, {
    readonly trigger: "button";
    readonly backdrop: "div";
    readonly content: "div";
    readonly title: "h2";
    readonly description: "p";
    readonly close: "button";
    readonly shortcut: "kbd";
}, {}>;
declare const ConnectedAlertDialog: import("./create-parts.js").ConnectedComponent<import("@ui-sdk/core/alert-dialog").AlertDialogPrimitive, {
    readonly trigger: {
        readonly type: "button";
    };
    readonly shortcut: {};
}>;
export { confirm, createAlertDialogController, createConfirm, } from "@ui-sdk/core/alert-dialog";
export type { AlertDialogBackdropState, AlertDialogCloseActionDetails, AlertDialogCloseProps, AlertDialogCloseState, AlertDialogContentProps, AlertDialogContentState, AlertDialogController, AlertDialogOpenChangeReason, AlertDialogOptions, AlertDialogPayloadChangeReason, AlertDialogPrimitive, AlertDialogShortcutProps, AlertDialogShortcutState, AlertDialogTriggerProps, AlertDialogTriggerState, ConfirmEntry, ConfirmOptions, } from "@ui-sdk/core/alert-dialog";
export { ConnectedAlertDialog, AlertDialog };
