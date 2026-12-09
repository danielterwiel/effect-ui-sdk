type PopupTarget = Element | DocumentFragment;
declare const relayed = "ui-sdk-relay";
declare const homeAttr = "data-ui-sdk-home";
declare function placeIn(el: Element, target: PopupTarget): (() => void) | undefined;
declare function targetOf(slot: string, own: Record<string, unknown>, options: Record<string, unknown>): PopupTarget | undefined;
export { homeAttr, placeIn, type PopupTarget, relayed, targetOf };
