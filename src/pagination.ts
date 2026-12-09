import { pagination } from "@ui-sdk/core/pagination"
import { createParts } from "./create-parts.ts"

const Pagination = /* @__PURE__ */ createParts(
  pagination,
  {
    root: "div",
    list: "ul",
    item: "li",
    link: "a",
    previous: "button",
    next: "button",
    first: "button",
    last: "button",
    ellipsis: "span",
  },
  { keyBy: { link: "page" } }
)

export {
  createPaginationController,
  paginationRange,
} from "@ui-sdk/core/pagination"
export type {
  PaginationChangeOptions,
  PaginationController,
  PaginationLinkProps,
  PaginationLinkState,
  PaginationOptions,
  PaginationPageChangeReason,
  PaginationPrimitive,
  PaginationRangeItem,
  PaginationRangeOptions,
  PaginationState,
  PaginationStepState,
} from "@ui-sdk/core/pagination"

export { Pagination }
