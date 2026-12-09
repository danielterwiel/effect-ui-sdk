import { drawer } from "@ui-sdk/core/drawer"
import { createConnected, createParts } from "./create-parts.ts"

const Drawer = /* @__PURE__ */ createParts(
  drawer,
  {
    trigger: "button",
    title: "h2",
    description: "p",
    close: "button",
    shortcut: "kbd",
    backdrop: "div",
    viewport: "div",
    content: "div",
    handle: "button",
    outlet: "div",
  },
  { ownKey: ["viewport"], staysInPlace: true }
)

const ConnectedDrawer = /* @__PURE__ */ createConnected(drawer, {
  trigger: { type: "button" },
  shortcut: {},
  outlet: {},
})

export { createDrawerController, sheetPhysics } from "@ui-sdk/core/drawer"
export type {
  DrawerApi,
  DrawerBackdropState,
  DrawerContentProps,
  DrawerContentState,
  DrawerController,
  DrawerDismissAttemptDetails,
  DrawerDismissReason,
  DrawerDriver,
  DrawerHandleState,
  DrawerKeyframes,
  DrawerOpenChangeReason,
  DrawerOptions,
  DrawerOutletProps,
  DrawerOutletState,
  DrawerPayloadChangeReason,
  DrawerPrimitive,
  DrawerSide,
  DrawerSnapPointChangeReason,
  DrawerTriggerProps,
  SheetPhysics,
  SnapPoint,
} from "@ui-sdk/core/drawer"

export { ConnectedDrawer, Drawer }
