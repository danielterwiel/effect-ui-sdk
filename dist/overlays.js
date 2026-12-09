import { AlertDialog } from "./alert-dialog.js";
import "./primitive.js";
import { t as contents } from "./chunks/create-parts-DSoJWbBW.js";
import { ToastRegion } from "./toast.js";
import { toasterInternals } from "@ui-sdk/core/renderer";
import { Mount, Subscription, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Effect, Schema, Stream } from "effect";
import { createOverlays, overlays, overlays as overlays$1 } from "@ui-sdk/core/overlays";
// src/overlays.ts
var regionOptions = /* @__PURE__ */ new Set([
	"side",
	"align",
	"maxVisible",
	"expanded",
	"shortcut",
	"pendingAnnouncement",
	"debug"
]);
var HostProps = Schema.declare((value) => typeof value === "object" && value !== null, { identifier: "UiSdk.OverlayHostProps" });
var HostMessage = UiSchema.TaggedEnum({ Changed: {} });
var opened = /* @__PURE__ */ new WeakSet();
var answerNo = (question) => {
	if (!opened.has(question)) {
		opened.add(question);
		question.done();
	}
};
var OpenWhenAttached = Mount.makeStream("UiSdk.OpenWhenAttached", { args: { entry: Schema.Any } }, (_node, { entry }) => {
	const question = entry;
	return Stream.fromEffect(Effect.sync(() => {
		let frame = 0;
		const attempt = () => {
			if (opened.has(question)) return;
			if (question.controller && isAttached(question.controller)) {
				opened.add(question);
				question.open();
			} else if (frame++ < 60) requestAnimationFrame(attempt);
		};
		queueMicrotask(attempt);
	})).pipe(Stream.concat(Stream.never), Stream.ensuring(Effect.sync(() => answerNo(question))), Stream.drain);
});
var attached = Symbol.for("ui-sdk.controller.attached");
var isAttached = (controller) => !!controller[attached];
var dataToast = (h, region, { toast }) => {
	const part = { id: toast.id };
	return region.root(h.li.key(toast.id), part).children(h.div.children(toast.title != null ? region.title(h.div, part).children(String(toast.title)) : null, toast.description != null ? region.description(h.div, part).children(String(toast.description)) : null), toast.action ? region.action(h.button, {
		id: `${toast.id}-action`,
		toast: toast.id
	}).attr("type", "button").children(String(toast.action.label)) : null, toast.cancel ? region.close(h.button, {
		id: `${toast.id}-close`,
		toast: toast.id,
		...toast.cancel.onCancel ? { action: toast.cancel.onCancel } : {}
	}).attr("type", "button").children(String(toast.cancel.label)) : null);
};
function splitToastProps(props) {
	const options = {};
	const attributes = {};
	for (const [key, value] of Object.entries(props ?? {})) if (key === "max") options.maxVisible = value;
	else if (regionOptions.has(key)) options[key] = value;
	else if (typeof value === "string" || typeof value === "number") attributes[key] = String(value);
	return {
		options,
		attributes
	};
}
var OverlayHost = Html.component({
	name: "OverlayHost",
	props: HostProps,
	model: Schema.Number,
	message: HostMessage
}).make({
	init: () => 0,
	update: ($) => $.model + 1,
	subscriptions: ({ props }) => {
		const registry = props.overlays ?? overlays$1;
		return [Subscription.direct("ui-sdk-overlays", void 0, registry, (_context, { emit }) => {
			const changed = () => emit(HostMessage.Changed());
			const toasters = /* @__PURE__ */ new Map();
			const watch = () => {
				const live = /* @__PURE__ */ new Set();
				for (const entry of registry.entries()) {
					if (entry.type !== "toaster") continue;
					const { toaster } = entry.data;
					live.add(toaster);
					if (!toasters.has(toaster)) {
						let placed = toasterInternals(toaster).hasPlacedRegion();
						toasters.set(toaster, toaster.subscribe(() => {
							const now = toasterInternals(toaster).hasPlacedRegion();
							if (now !== placed) {
								placed = now;
								changed();
							}
						}));
					}
				}
				for (const [toaster, stop] of toasters) if (!live.has(toaster)) {
					stop();
					toasters.delete(toaster);
				}
			};
			watch();
			const unsubscribe = registry.subscribe(() => {
				watch();
				changed();
			});
			const release = registry.attachHost();
			changed();
			return () => {
				release();
				unsubscribe();
				if (!registry.hasHost()) {
					for (const entry of registry.entries()) if (entry.type === "confirm") answerNo(entry.data);
				}
				toasters.forEach((stop) => stop());
				toasters.clear();
			};
		})];
	},
	view: (h, changes) => {
		if (changes === 0) return contents(h);
		const registry = h.props.overlays ?? overlays$1;
		const { options, attributes } = splitToastProps(h.props.toast);
		const render = h.props.renderToast ?? dataToast;
		return contents(h).children(...registry.entries().map((entry) => {
			if (entry.type === "toaster") {
				const { toaster } = entry.data;
				if (toasterInternals(toaster).hasPlacedRegion()) return null;
				return ToastRegion(h, {
					key: entry.id,
					props: {
						...options,
						toaster,
						placed: false
					},
					view: (region) => region.region(h.section).attrs(attributes).children(region.list(h.ol).children(...region.stateOf("region").toasts.map((item) => render(h, region, {
						toast: item.toast,
						item
					}))))
				});
			}
			if (entry.type === "confirm") {
				const question = entry.data;
				const asked = question.payload ?? {};
				return AlertDialog(h, {
					key: entry.id,
					props: {
						controller: question.controller,
						onOpenChangeComplete: (open) => {
							if (!open) question.done();
						}
					},
					view: (dialog) => contents(h).onMount(OpenWhenAttached({ entry: question })).children(dialog.present("backdrop") ? dialog.backdrop(h.div) : null, dialog.present("content") ? dialog.content(h.div).children(dialog.title(h.h2).children(asked.title ?? ""), asked.description ? dialog.description(h.p).children(asked.description) : null, h.div.children(dialog.close(h.button).attr("type", "button").children(asked.cancelLabel ?? "Cancel"), dialog.close(h.button, { value: "confirm" }).attr("type", "button").children(asked.confirmLabel ?? "Continue"))) : null)
				});
			}
			return null;
		}));
	}
});
export { OverlayHost, createOverlays, overlays };
