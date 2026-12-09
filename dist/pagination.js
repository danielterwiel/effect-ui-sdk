import { i as createParts } from "./chunks/create-parts-GC1rGMKq.js";
import { createPaginationController, pagination, paginationRange } from "@ui-sdk/core/pagination";
// src/pagination.ts
var Pagination = /* @__PURE__ */ createParts(pagination, {
	root: "div",
	list: "ul",
	item: "li",
	link: "a",
	previous: "button",
	next: "button",
	first: "button",
	last: "button",
	ellipsis: "span"
}, { keyBy: { link: "page" } });
export { Pagination, createPaginationController, paginationRange };
