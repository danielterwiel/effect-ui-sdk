declare const Drawer: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/drawer").DrawerPrimitive, {
    readonly trigger: "button";
    readonly title: "h2";
    readonly description: "p";
    readonly close: "button";
    readonly shortcut: "kbd";
    readonly backdrop: "div";
    readonly viewport: "div";
    readonly content: "div";
    readonly handle: "button";
    readonly outlet: "div";
}, {}>;
declare const ConnectedDrawer: import("./create-parts.js").ConnectedComponent<import("@ui-sdk/core/drawer").DrawerPrimitive, {
    readonly trigger: {
        readonly type: "button";
    };
    readonly shortcut: {};
    readonly outlet: {};
}>;
export { createDrawerController, sheetPhysics } from "@ui-sdk/core/drawer";
export type { DrawerApi, DrawerBackdropState, DrawerContentProps, DrawerContentState, DrawerController, DrawerDismissAttemptDetails, DrawerDismissReason, DrawerDriver, DrawerHandleState, DrawerKeyframes, DrawerOpenChangeReason, DrawerOptions, DrawerOutletProps, DrawerOutletState, DrawerPayloadChangeReason, DrawerPrimitive, DrawerSide, DrawerSnapPointChangeReason, DrawerTriggerProps, SheetPhysics, SnapPoint, } from "@ui-sdk/core/drawer";
export { ConnectedDrawer, Drawer };
