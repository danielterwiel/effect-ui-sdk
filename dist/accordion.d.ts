declare const Accordion: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/accordion").AccordionPrimitive, {
    readonly root: "div";
    readonly item: "div";
    readonly header: "h3";
    readonly trigger: "button";
    readonly panel: "div";
}, {}>;
export { createAccordionController } from "@ui-sdk/core/accordion";
export type { AccordionApi, AccordionChangeOptions, AccordionController, AccordionHeaderProps, AccordionHeaderState, AccordionItemProps, AccordionItemState, AccordionOptions, AccordionPanelProps, AccordionPanelState, AccordionPrimitive, AccordionState, AccordionTriggerProps, AccordionTriggerState, AccordionValueChangeReason, } from "@ui-sdk/core/accordion";
export { Accordion };
