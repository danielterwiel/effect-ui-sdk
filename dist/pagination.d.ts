declare const Pagination: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/pagination").PaginationPrimitive, {
    readonly root: "div";
    readonly list: "ul";
    readonly item: "li";
    readonly link: "a";
    readonly previous: "button";
    readonly next: "button";
    readonly first: "button";
    readonly last: "button";
    readonly ellipsis: "span";
}, {}>;
export { createPaginationController, paginationRange, } from "@ui-sdk/core/pagination";
export type { PaginationChangeOptions, PaginationController, PaginationLinkProps, PaginationLinkState, PaginationOptions, PaginationPageChangeReason, PaginationPrimitive, PaginationRangeItem, PaginationRangeOptions, PaginationState, PaginationStepState, } from "@ui-sdk/core/pagination";
export { Pagination };
