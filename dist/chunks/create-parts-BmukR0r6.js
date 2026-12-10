import { attrs, directNames, handlers, keep, noteEarlyText, partState, present, ref, renderVersion, sameSlotState, schemaOf, selectedKeys, subscribe, takeOwnId, unwatched, yieldToAuthor } from "@ui-sdk/core/renderer";
import { Component, Mount, Subscription, UiSchema, View } from "effect/ui";
import { Html } from "effect/ui/html";
import { Effect, Schema, SchemaTransformation, Stream } from "effect";
var byMountOf = (drawn) => new Map([...drawn].map((each) => [each.mount, each]));
var heldBy = (node, byMount) => (node.owned ?? []).flatMap((layer) => {
	const each = layer.mount && byMount.get(layer.mount);
	return each ? [each] : [];
});
var byPlace = (a, b) => order.indexOf(a.rule.at) - order.indexOf(b.rule.at);
var around = (h, nodes) => View.build(h.span.attrs({
	role: "none",
	style: "display: contents"
}), nodes);
var after = (slot, takes = []) => ({
	at: "after",
	parts: (props) => [{
		slot,
		props: Object.fromEntries(takes.flatMap((name) => props[name] === void 0 ? [] : [[name, props[name]]]))
	}]
});
var inside = (slot) => ({
	at: "inside",
	parts: () => [{ slot }]
});
var formParts = {
	at: "end",
	parts: (_props, component) => [{
		slot: "form-input",
		tag: "textarea"
	}, ...component.options.multiple && component.state ? component.api.internal.serialized().map((value) => ({
		slot: "value-input",
		props: {
			id: value,
			value
		},
		unless: { slot: "form-input" }
	})) : []]
};
var pickerParts = {
	["*"]: {
		...formParts,
		parts: (props, component) => component.options.name ? formParts.parts(props, component) : []
	},
	label: formParts,
	trigger: formParts,
	input: formParts,
	value: formParts,
	content: formParts
};
function placedIn(root, drawn) {
	const placed = /* @__PURE__ */ new Set();
	const byMount = byMountOf(drawn);
	let holdsComponents = false;
	const visit = (node) => {
		if (placed.size === drawn.length) return;
		if (node._tag === "Child") {
			holdsComponents = true;
			for (const name in node.slots) View.children([node.slots[name]]).forEach(visit);
		} else if (node._tag === "Element") {
			heldBy(node, byMount).forEach((each) => placed.add(each));
			node.children.forEach(visit);
		}
	};
	visit(root);
	if (placed.size === 0 && !holdsComponents) return new Set(drawn.filter((each) => each.mount === void 0));
	return placed;
}
var order = [
	"inside",
	"after",
	"end"
];
function addOwnParts(view, drawn, h, content) {
	const root = View.toNode(content);
	const placed = placedIn(root, drawn);
	const claimed = /* @__PURE__ */ new Set();
	const wanted = /* @__PURE__ */ new Map();
	for (const each of [...placed].sort(byPlace)) {
		const parts = each.claim(view, claimed);
		if (parts.length > 0) wanted.set(each, parts);
	}
	if (wanted.size === 0) return root;
	const draw = (each, from) => {
		const taken = /* @__PURE__ */ new Set();
		return {
			nodes: wanted.get(each).map((part) => {
				const given = (part.takes ?? []).filter((name) => from?.attrs[name] !== void 0);
				given.forEach((name) => taken.add(name));
				return each.draw(part, h[part.tag ?? "input"].attrs(Object.fromEntries(given.map((name) => [name, from.attrs[name]]))));
			}),
			taken
		};
	};
	const atEnd = [];
	if (root._tag === "Element" && heldBy(root, byMountOf(drawn)).length === 0) {
		for (const each of [...wanted.keys()]) if (each.rule.at === "end") {
			atEnd.push(...draw(each, void 0).nodes);
			wanted.delete(each);
		}
	}
	const wantedByMount = byMountOf(wanted.keys());
	const beside = (node) => {
		if (node._tag === "Child") return [inSlots(node)];
		if (node._tag !== "Element") return [node];
		const after = [];
		let element = inChildren(node);
		for (const each of heldBy(node, wantedByMount).sort(byPlace)) {
			const { nodes, taken } = draw(each, element);
			if (taken.size > 0) element = {
				...element,
				attrs: Object.fromEntries(Object.entries(element.attrs).filter(([name]) => !taken.has(name)))
			};
			if (each.rule.at === "inside") element = {
				...element,
				children: [...element.children, ...nodes]
			};
			else after.push(...nodes);
		}
		return [element, ...after];
	};
	const changed = (before) => {
		const now = before.flatMap(beside);
		return now.length === before.length && now.every((node, index) => node === before[index]) ? void 0 : now;
	};
	const inChildren = (node) => {
		const children = changed(node.children);
		return children ? {
			...node,
			children
		} : node;
	};
	const inSlots = (node) => {
		const slots = Object.entries(node.slots ?? {}).map(([name, input]) => [name, changed(View.children([input])) ?? input]);
		return slots.some(([name, input]) => input !== node.slots[name]) ? {
			...node,
			slots: Object.fromEntries(slots)
		} : node;
	};
	const nodes = [...beside(root), ...[...wanted.keys()].filter((each) => each.mount === void 0).flatMap((each) => draw(each, void 0).nodes)];
	if (nodes.length > 1) return around(h, nodes);
	const only = nodes[0];
	return atEnd.length > 0 && only._tag === "Element" ? {
		...only,
		children: [...only.children, ...atEnd]
	} : only;
}
// src/portal.ts
var relayed = "ui-sdk-relay";
var homeAttr = "data-ui-sdk-home";
var portaledSlots = /* @__PURE__ */ new Set([
	"backdrop",
	"content",
	"viewport",
	"region"
]);
var relayNames = [
	relayed,
	"animationcancel",
	"animationend",
	"animationiteration",
	"animationstart",
	"auxclick",
	"beforeinput",
	"beforetoggle",
	"blur",
	"cancel",
	"change",
	"click",
	"close",
	"compositionend",
	"compositionstart",
	"compositionupdate",
	"contextmenu",
	"copy",
	"cut",
	"dblclick",
	"drag",
	"dragend",
	"dragenter",
	"dragleave",
	"dragover",
	"dragstart",
	"drop",
	"error",
	"focus",
	"focusin",
	"focusout",
	"gotpointercapture",
	"input",
	"invalid",
	"keydown",
	"keypress",
	"keyup",
	"load",
	"lostpointercapture",
	"mousedown",
	"mouseenter",
	"mouseleave",
	"mousemove",
	"mouseout",
	"mouseover",
	"mouseup",
	"paste",
	"pointercancel",
	"pointerdown",
	"pointerenter",
	"pointerleave",
	"pointermove",
	"pointerout",
	"pointerover",
	"pointerup",
	"reset",
	"scroll",
	"scrollend",
	"select",
	"submit",
	"toggle",
	"touchcancel",
	"touchend",
	"touchmove",
	"touchstart",
	"transitioncancel",
	"transitionend",
	"transitionrun",
	"transitionstart",
	"wheel"
];
var relays = /* @__PURE__ */ new WeakMap();
function ancestorsOf(node) {
	const out = [];
	let at = node;
	while (at) {
		out.push(at);
		at = at.parentNode ?? at.host ?? null;
	}
	const view = node.ownerDocument?.defaultView;
	if (view) out.push(view);
	return out;
}
function copyOf(event) {
	const Kind = event.constructor;
	try {
		return new Kind(relayed, event);
	} catch {
		return new Event(relayed);
	}
}
function relayFrom(el, home) {
	const forward = (event) => {
		const inner = relays.get(event);
		const from = inner?.from ?? event;
		const path = inner?.trail ?? event.composedPath();
		const at = path.indexOf(el);
		if (at === -1) return;
		const trail = [...path.slice(0, at + 1), ...ancestorsOf(home)];
		const copy = copyOf(from);
		relays.set(copy, {
			from,
			trail
		});
		Object.defineProperties(copy, {
			type: { value: from.type },
			target: { value: path[0] ?? from.target },
			bubbles: { value: from.bubbles },
			composedPath: { value: () => trail },
			defaultPrevented: { get: () => from.defaultPrevented },
			preventDefault: { value: () => from.preventDefault() },
			stopPropagation: { value: () => from.stopPropagation() },
			stopImmediatePropagation: { value: () => from.stopImmediatePropagation() }
		});
		home.dispatchEvent(copy);
	};
	for (const name of relayNames) el.addEventListener(name, forward, true);
	return () => {
		for (const name of relayNames) el.removeEventListener(name, forward, true);
	};
}
var viewportPart = "[data-slot$=\"-viewport\"]";
function besideItsPlace(el, home, viewport) {
	home.after(el);
	return () => {
		if (el.parentNode !== viewport) return;
		if (home.isConnected) home.append(el);
		else el.remove();
	};
}
function shownInPlace(home) {
	home.hidden = false;
	home.style.display = "contents";
	return () => {
		home.hidden = true;
		home.style.display = "";
	};
}
function placeIn(el, target) {
	const home = el.parentElement;
	if (!home?.hasAttribute("data-ui-sdk-home")) return;
	const around = home.parentElement;
	if (around?.matches(viewportPart)) return besideItsPlace(el, home, around);
	if (target.contains(el) || around?.closest(`[data-ui-sdk-home]`)) return shownInPlace(home);
	target.append(el);
	const unrelay = relayFrom(el, home);
	return () => {
		unrelay();
		if (el.parentNode !== target) return;
		if (home.isConnected) home.append(el);
		else el.remove();
	};
}
function targetOf(slot, own, options) {
	if (typeof document === "undefined" || !portaledSlots.has(slot) || own.inline) return;
	const container = own.container ?? options.container;
	return typeof container === "object" && container !== null ? container : void 0;
}
// src/create-parts.ts
var Core = class {
	instance = void 0;
	props = void 0;
	id = "";
	applying = false;
	emit = void 0;
	callbacks = {};
	slotCallbacks = /* @__PURE__ */ new Map();
	watched = /* @__PURE__ */ new Map();
	round = 0;
	whole = false;
	changes = 0;
	pending = false;
	tick = 0;
	lazies = /* @__PURE__ */ new Map();
	recording = void 0;
	firstValues = /* @__PURE__ */ new Map();
	field = void 0;
};
var fieldOf = /* @__PURE__ */ new WeakMap();
var namedByComponent = /* @__PURE__ */ new WeakSet();
var ownedBy = (node) => node.owned.flatMap((layer) => layer.mount ? [layer.mount] : []);
var learn = Symbol("ui-sdk.learn-labels");
var readAhead = "data-ui-sdk-read-ahead";
var aheadMark = "";
var learned = /* @__PURE__ */ new WeakMap();
var rendering = void 0;
var passOf = /* @__PURE__ */ new WeakMap();
var passFor = (owner) => {
	let pass = passOf.get(owner);
	if (!pass) {
		pass = {
			round: owner.round,
			run: 0,
			drawn: [],
			joinField: void 0
		};
		passOf.set(owner, pass);
	}
	if (pass.round !== owner.round) {
		pass.drawn = [];
		pass.run++;
	}
	pass.round = owner.round;
	return pass;
};
var viewsWithOwnParts = /* @__PURE__ */ new WeakMap();
var withOwnParts = (h, view) => {
	const known = viewsWithOwnParts.get(view);
	if (known && known.h === h) return known.view;
	const complete = (parts) => {
		const pass = rendering;
		const drawnBefore = pass?.drawn.slice() ?? [];
		try {
			let content = View.toNode(view(parts));
			if (pass?.joinField?.()) {
				pass.drawn = drawnBefore;
				pass.run++;
				content = View.toNode(view(parts));
			}
			return pass && pass.drawn.length > 0 ? addOwnParts(pass, pass.drawn, h, content) : content;
		} finally {
			if (pass) {
				pass.drawn = [];
				pass.joinField = void 0;
			}
		}
	};
	viewsWithOwnParts.set(view, {
		h,
		view: complete
	});
	return complete;
};
function tracked(ask, state) {
	if (!state || typeof state !== "object" || Array.isArray(state)) return state;
	const keys = ask.keys = /* @__PURE__ */ new Set();
	const all = () => {
		ask.keys = "all";
	};
	return new Proxy(state, {
		get(target, key, receiver) {
			keys.add(key);
			return Reflect.get(target, key, receiver);
		},
		has(target, key) {
			keys.add(key);
			return Reflect.has(target, key);
		},
		ownKeys(target) {
			all();
			return Reflect.ownKeys(target);
		},
		getOwnPropertyDescriptor(target, key) {
			keys.add(key);
			return Reflect.getOwnPropertyDescriptor(target, key);
		}
	});
}
function unchanged(ask, now) {
	const { keys, last } = ask;
	if (keys === void 0 || keys === "all" || !now || !last) return sameState(now, last);
	const before = last;
	const after = now;
	for (const key of keys) if (!sameSlotState(before[key], after[key])) return false;
	return true;
}
function changed(core) {
	if (core.applying || core.pending || !core.emit) return;
	core.pending = true;
	core.emit(CoreMessage.Rendered({ version: ++core.changes }));
}
function sameState(a, b) {
	if (Object.is(a, b)) return true;
	if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
	const left = a;
	const right = b;
	const keys = Object.keys(left);
	return keys.length === Object.keys(right).length && keys.every((key) => sameSlotState(left[key], right[key]));
}
var hubs = /* @__PURE__ */ new WeakMap();
function hear(part, listener) {
	const selected = selectedKeys(part);
	let hub = hubs.get(part);
	if (!hub || hub.selected !== selected) {
		hub?.off();
		const listeners = hub?.listeners ?? /* @__PURE__ */ new Set();
		hub = {
			listeners,
			selected,
			off: subscribe(part, (liveOnly) => {
				for (const each of [...listeners]) each(liveOnly);
			})
		};
		hubs.set(part, hub);
	}
	const joined = hub;
	joined.listeners.add(listener);
	return () => {
		joined.listeners.delete(listener);
		const now = hubs.get(part);
		if (joined.listeners.size === 0 && now?.listeners === joined.listeners) {
			now.off();
			hubs.delete(part);
		}
	};
}
function follow(core, part, watch) {
	const selected = selectedKeys(part);
	if (watch.unsubscribe && watch.selected === selected) return;
	watch.unsubscribe?.();
	watch.selected = selected;
	watch.unsubscribe = hear(part, () => {
		if (watch.asks.some((ask) => !unchanged(ask, ask.present ? present(part, ask.props) : partState(part, ask.props)))) {
			watch.stamp = ++core.tick;
			changed(core);
		}
	});
}
function watchPart(core, part) {
	let found = core.watched.get(part);
	if (!found) core.watched.set(part, found = {
		round: core.round,
		rendered: false,
		asks: [],
		selected: "",
		unsubscribe: void 0,
		stamp: ++core.tick
	});
	else if (found.round !== core.round) {
		found.round = core.round;
		found.rendered = false;
		found.asks = [];
	}
	if (core.emit) follow(core, part, found);
	return found;
}
function listenWhole(core, instance) {
	let version = renderVersion(instance);
	return instance.subscribe(() => {
		if (version !== (version = renderVersion(instance))) changed(core);
	});
}
function releaseUnused(core) {
	for (const [part, found] of core.watched) if (found.round !== core.round) {
		found.unsubscribe?.();
		core.watched.delete(part);
	}
}
function startRender(core) {
	for (const [key, lazy] of core.lazies) if (lazy.round !== core.round) core.lazies.delete(key);
	core.round++;
	core.pending = false;
	queueMicrotask(() => releaseUnused(core));
}
function swapNode(node, was, now) {
	if (node === was) return now;
	const children = node && typeof node === "object" ? node.children : void 0;
	if (!Array.isArray(children)) return;
	for (let index = 0; index < children.length; index++) {
		const swapped = swapNode(children[index], was, now);
		if (swapped !== void 0) {
			const copy = children.slice();
			copy[index] = swapped;
			return {
				...node,
				children: copy
			};
		}
	}
}
function record(core, part, watch, use) {
	const used = core.recording?.parts;
	if (!used) return;
	let entry = used.get(part);
	if (!entry) used.set(part, entry = {
		watch,
		stamp: watch.stamp,
		rendered: false,
		asks: []
	});
	if (use.rendered) entry.rendered = true;
	if (use.ask) entry.asks.push(use.ask);
}
var controlled = /* @__PURE__ */ new WeakMap();
function entryOf(controller) {
	let entry = controlled.get(controller);
	if (!entry) controlled.set(controller, entry = {
		instance: void 0,
		watchers: /* @__PURE__ */ new Set()
	});
	return entry;
}
function register(controller, instance) {
	if (typeof controller !== "object" || controller === null) return () => {};
	const entry = entryOf(controller);
	entry.instance = instance;
	entry.watchers.forEach((watch) => watch());
	return () => {
		if (entry.instance === instance) {
			entry.instance = void 0;
			entry.watchers.forEach((watch) => watch());
		}
	};
}
var objectKeys = /* @__PURE__ */ new WeakMap();
var lastKey = 0;
function keyOf(value) {
	if (typeof value !== "object" || value === null) return null;
	let key = objectKeys.get(value);
	if (key === void 0) objectKeys.set(value, key = ++lastKey);
	return key;
}
var CoreSlot = Schema.Null.pipe(Schema.decodeTo(Schema.declare((value) => value instanceof Core, { identifier: "UiSdk.Core" }), SchemaTransformation.transform({
	decode: () => new Core(),
	encode: () => null
})));
var CoreModel = Schema.Struct({
	version: Schema.Number,
	core: CoreSlot
});
var CoreMessage = UiSchema.TaggedEnum({
	Rendered: { version: Schema.Number },
	Called: {
		name: Schema.String,
		args: Schema.Array(Schema.Unknown),
		value: Schema.optional(Schema.Unknown)
	}
});
var Opaque = Schema.declare((value) => typeof value === "object" && value !== null, { identifier: "UiSdk.Options" });
var sameRecord = (a, b) => {
	if (a === b) return true;
	if (!a || !b) return false;
	const keys = Object.keys(a);
	return keys.length === Object.keys(b).length && keys.every((key) => Object.is(a[key], b[key]));
};
var BindArgs = Schema.Struct({
	part: Schema.declare((value) => typeof value === "object", { identifier: "UiSdk.Part" }),
	shown: Schema.declare((value) => typeof value === "object" && value !== null, { identifier: "UiSdk.Shown" }).pipe(Schema.overrideToEquivalence(() => (a, b) => sameRecord(a.attrs, b.attrs) && sameRecord(a.author, b.author) && sameRecord(a.native, b.native) && sameRecord(a.props, b.props))),
	target: Schema.UndefinedOr(Schema.declare((value) => typeof value === "object" && value !== null, { identifier: "UiSdk.Target" }))
});
var attrsNow = (part, shown) => ({
	...shown.author,
	...shown.native,
	...mergeAttrs(shown.author, attrs(part, shown.props), shown.yielded)
});
var ignoredInScheme = /[\u0000-\u0020]/g;
var schemeName = /^[a-zA-Z][a-zA-Z0-9+.-]*$/;
function scriptUrl(url) {
	const colon = url.indexOf(":");
	const found = colon === -1 ? "" : url.slice(0, colon).replace(ignoredInScheme, "");
	return schemeName.test(found) && ["javascript", "vbscript"].includes(found.toLowerCase());
}
var urlNames = /* @__PURE__ */ new Set([
	"href",
	"src",
	"action",
	"formaction",
	"xlink:href",
	"data"
]);
var scratch;
function writeAttr(el, name, value, previous) {
	const text = value === void 0 || value === null ? void 0 : String(value);
	const safe = text !== void 0 && urlNames.has(name) && scriptUrl(text) ? void 0 : text;
	if (name !== "style" || el.style === void 0 || el.style.length === 0) {
		if (safe === void 0) el.removeAttribute(name);
		else el.setAttribute(name, safe);
		return;
	}
	const style = el.style;
	const before = scratch ??= document.createElement("div").style;
	before.cssText = previous === void 0 ? "" : String(previous);
	const kept = [];
	for (let index = 0; index < style.length; index++) {
		const property = style[index];
		const own = style.getPropertyValue(property);
		const priority = style.getPropertyPriority(property);
		if (own !== before.getPropertyValue(property) || priority !== before.getPropertyPriority(property)) kept.push(property, own, priority);
	}
	if (safe === void 0) el.removeAttribute("style");
	else el.setAttribute("style", safe);
	for (let index = 0; index < kept.length; index += 3) style.setProperty(kept[index], kept[index + 1], kept[index + 2]);
}
function caretAtEnd(el) {
	const field = el;
	if (el.localName !== "input" && el.localName !== "textarea" || field.value === "" || field.value !== field.defaultValue || el.ownerDocument.activeElement === el) return;
	try {
		field.setSelectionRange(field.value.length, field.value.length);
	} catch {}
}
function followValue(el, value, previous) {
	const field = el;
	if (el.localName !== "input" && el.localName !== "select" || field.type === "file" || previous === void 0 || field.value !== String(previous)) return;
	const text = value === void 0 || value === null ? "" : String(value);
	if (field.value !== text) field.value = text;
}
function withText(node, attrs) {
	if (node.tag !== "textarea" || attrs.value === void 0) return node.attrs(attrs);
	const { value, ...rest } = attrs;
	return node.attrs(rest).prop(typeof document === "undefined" ? "value" : "defaultValue", value);
}
function attrsWhenPlaced(element, make) {
	let made;
	const now = () => made ??= {
		...element.attrs,
		...make()
	};
	const attrs = new Proxy({}, {
		get: (_target, name) => now()[name],
		has: (_target, name) => name in now(),
		ownKeys: () => Object.keys(now()),
		getOwnPropertyDescriptor: (_target, name) => ({
			value: now()[name],
			enumerable: true,
			configurable: true
		})
	});
	return {
		...element,
		attrs
	};
}
function keepAttrs(el, part, shown) {
	let current = {
		part,
		shown
	};
	let onElement = { ...shown.attrs };
	const sync = () => {
		const now = attrsNow(current.part, current.shown);
		const skip = [...directNames(current.part) ?? [], ...el.localName === "textarea" || current.shown.value === "first" ? ["value"] : []];
		for (const name of /* @__PURE__ */ new Set([...Object.keys(onElement), ...Object.keys(now)])) {
			const value = now[name];
			if (name === "value" && el.localName === "textarea" && current.shown.value === "default" && !Object.is(value, onElement[name])) el.defaultValue = String(value ?? "");
			if (skip.includes(name) || Object.is(value, onElement[name])) continue;
			writeAttr(el, name, value, onElement[name]);
			if (name === "value") followValue(el, value, onElement[name]);
		}
		onElement = now;
	};
	const listen = () => hear(current.part, (liveOnly) => {
		if (!liveOnly) sync();
	});
	let unsubscribe = listen();
	return {
		rendered(part, next) {
			const before = current.shown.attrs;
			for (const name of /* @__PURE__ */ new Set([...Object.keys(before), ...Object.keys(next.attrs)])) if (!Object.is(before[name], next.attrs[name])) {
				if (name === "value") followValue(el, next.attrs[name], onElement[name]);
				onElement[name] = next.attrs[name];
			}
			const resubscribe = part !== current.part || selectedKeys(part) !== hubs.get(part)?.selected;
			current = {
				part,
				shown: next
			};
			if (resubscribe) {
				unsubscribe();
				unsubscribe = listen();
			}
			sync();
		},
		release: () => unsubscribe()
	};
}
var host = {
	by: "framework",
	attaches: "all"
};
var settledText = /* @__PURE__ */ new WeakMap();
function replaysSettledText(event) {
	const el = event.currentTarget;
	const text = settledText.get(el);
	if (event.type !== "input" || text === void 0) return false;
	settledText.delete(el);
	return !event.isTrusted && el.value === text && !el.matches(":focus");
}
function listen(part, el) {
	const handlers$1 = Object.entries(handlers(part)).map(([type, handler]) => [type, (event) => {
		if (!replaysSettledText(event)) handler(event);
	}]);
	for (const [type, handler] of handlers$1) el.addEventListener(type, handler);
	return () => {
		for (const [type, handler] of handlers$1) el.removeEventListener(type, handler);
	};
}
var bound = /* @__PURE__ */ new WeakMap();
var ownControl = "a[href], button, input, select, textarea, [tabindex]";
var guards = /* @__PURE__ */ new WeakMap();
function guardAt(top) {
	let guard = guards.get(top);
	if (!guard) {
		const listener = (event) => {
			let node = event.target;
			while (node?.nodeType === 1 && !bound.has(node) && !node.matches(ownControl)) node = node.parentElement;
			if (node && bound.has(node) && node.getAttribute("aria-disabled") === "true") {
				event.preventDefault();
				event.stopImmediatePropagation();
			}
		};
		guards.set(top, guard = {
			count: 0,
			listener
		});
		top.addEventListener("click", listener, true);
	}
	const held = guard;
	held.count++;
	return () => {
		if (--held.count === 0) {
			guards.delete(top);
			top.removeEventListener("click", held.listener, true);
		}
	};
}
function guardDisabled(el) {
	bound.set(el, (bound.get(el) ?? 0) + 1);
	const view = el.ownerDocument.defaultView;
	const root = el.getRootNode();
	const unguards = [view && guardAt(view), root.nodeType === 11 && "host" in root && guardAt(root)];
	return () => {
		const left = bound.get(el) - 1;
		if (left === 0) bound.delete(el);
		else bound.set(el, left);
		for (const unguard of unguards) if (unguard) unguard();
	};
}
var served = /* @__PURE__ */ new WeakMap();
var bindings = /* @__PURE__ */ new WeakSet();
function keepServed(id) {
	const el = id ? document.getElementById(id) : null;
	if (el && !bindings.has(el) && !served.has(el)) {
		served.set(el, [...el.childNodes]);
		el.replaceChildren();
	}
}
var boundTo = /* @__PURE__ */ new WeakMap();
function bindTo(part, el, settlesText = false) {
	boundTo.set(part, el);
	const input = el;
	const typed = settlesText && input.value !== input.defaultValue;
	ref(part, host)(el);
	if (typed) settledText.set(el, input.value);
}
function unbindFrom(part, el) {
	if (boundTo.get(part) === el) {
		boundTo.delete(part);
		ref(part, host)(null);
	}
}
var placements = /* @__PURE__ */ new WeakMap();
var PlacePart = Mount.make("PlacePart", {
	args: { target: Schema.Any },
	beforeCommit: true
}, (home, { target }) => Effect.sync(() => {
	const el = home.firstElementChild;
	const unplace = el?.isConnected && !served.has(el) ? placeIn(el, target) : void 0;
	if (el && unplace) placements.set(el, unplace);
	return Component.noop;
}));
var BindPart = Mount.makeStream("BindPart", { args: BindArgs }, (node, args, changes) => {
	const state = { release: () => {} };
	return Stream.callback(() => Effect.acquireRelease(Effect.sync(() => {
		const el = node;
		let current = args.part;
		let unlisten = listen(args.part, el);
		const attrs = keepAttrs(el, args.part, args.shown);
		const unguard = guardDisabled(el);
		caretAtEnd(el);
		const kept = served.get(el);
		served.delete(el);
		bindings.add(el);
		if (kept) el.replaceChildren(...kept);
		let placed = false;
		let released = false;
		let waiting = 0;
		const { target } = args;
		let unplace;
		const place = () => {
			waiting = 0;
			if (released) return;
			if (el.isConnected) {
				placed = true;
				unplace = placements.get(el) ?? (target && placeIn(el, target));
				placements.delete(el);
				bindTo(current, el, args.shown.settlesText);
			} else waiting = requestAnimationFrame(place);
		};
		if (el.isConnected && !kept) place();
		else queueMicrotask(place);
		state.release = () => {
			released = true;
			cancelAnimationFrame(waiting);
			unlisten();
			unguard();
			attrs.release();
			if (placed) unbindFrom(current, el);
			unplace?.();
		};
		return (next, shown) => {
			attrs.rendered(next, shown);
			if (next !== current) {
				unlisten();
				if (placed) unbindFrom(current, el);
				current = next;
				unlisten = listen(next, el);
				if (placed) bindTo(current, el);
			}
		};
	}).pipe(Effect.tap((rebind) => Effect.forkScoped(Stream.runForEach(changes, ({ part, shown }) => Effect.sync(() => rebind(part, shown)))))), () => Effect.sync(() => state.release())).pipe(Effect.andThen(Effect.never)));
});
var kindOf = (spec) => typeof spec === "string" ? spec : typeof spec === "object" ? spec.kind : "value";
var pascal = (name) => name.replace(/(^|-)(\w)/g, (_, _dash, char) => char.toUpperCase());
var camel = (name) => name.replace(/-(\w)/g, (_, char) => char.toUpperCase());
function joined(name, author, own) {
	if (name === "class") return `${author} ${own}`;
	if (name === "style") return `${own.replace(/;?\s*$/, ";")}${author}`;
	return own;
}
function renderedKey(slot, props) {
	const item = props?.id ?? props?.value;
	return item === void 0 ? slot : `${slot}\u0000${String(item)}`;
}
function mergeAttrs(author, attrs, yielded) {
	const own = yieldToAuthor(attrs, (name) => author[name] != null);
	const result = {};
	for (const name in own) {
		const value = own[name];
		if (value === void 0 || author[name] != null && (name === "id" || yielded?.includes(name))) continue;
		const given = author[name];
		result[name] = given != null && (name === "class" || name === "style") ? joined(name, given, value) : value;
	}
	return result;
}
var controlAttrs = (props) => ({
	disabled: props.disabled ? "" : void 0,
	readonly: props.readOnly ? "" : void 0,
	required: props.required ? "" : void 0
});
function nativeAttrs(author, attrs) {
	const result = {};
	for (const name in attrs) {
		const value = attrs[name];
		if (value !== void 0 && author[name] == null) result[name] = value;
	}
	return result;
}
var callbacksOf = (schema) => Object.keys(schema).filter((key) => ["callback", "action"].includes(kindOf(schema[key])));
var eventOf = (key) => /^on[A-Z]/.test(key) ? key.slice(2) : pascal(key);
var isAction = (spec) => kindOf(spec) === "action";
var none = {};
function createParts(primitive, tags, options = {}) {
	const features = options.features ?? [];
	const base = schemaOf(primitive);
	const schema = {
		options: base.options,
		slots: Object.assign({}, base.slots, ...features.map((feature) => Object.fromEntries(Object.entries(feature.slots).map(([slot, definition]) => [slot, definition.props ?? {}]))))
	};
	const name = options.name ?? pascal(primitive.name);
	const featureOf = new Map(features.flatMap((feature) => Object.keys(feature.slots).map((slot) => [slot, feature])));
	const callbacks = callbacksOf(schema.options);
	const madeValue = new Set(options.madeValue ?? []);
	const ownKey = new Set(options.ownKey ?? []);
	const onlyGiven = new Set(options.given ?? []);
	const slotCallbacks = Object.fromEntries(Object.entries(schema.slots).map(([slot, props]) => [slot, callbacksOf(props)]));
	const slotEventOf = (slot, key) => `${pascal(slot)}${eventOf(key)}`;
	const eventNames = [...callbacks.map(eventOf), ...Object.entries(slotCallbacks).flatMap(([slot, keys]) => keys.map((key) => slotEventOf(slot, key)))];
	const keyed = new Set(Object.entries(schema.slots).flatMap(([slot, props]) => Object.values(props).some((spec) => kindOf(spec) === "key") ? [slot] : []));
	const ids = Object.fromEntries(Object.entries(schema.slots).map(([slot, props]) => [slot, Object.keys(props).filter((prop) => kindOf(props[prop]) === "id")]));
	const Events = eventNames.length === 0 ? Schema.Never : UiSchema.TaggedEnum(Object.fromEntries(eventNames.map((event) => [event, { args: Schema.Array(Schema.Unknown) }])));
	function optionsOf(core) {
		const options = {
			...core.props,
			...inField(core),
			id: core.id
		};
		for (const key of callbacks) {
			if (onlyGiven.has(key) && typeof core.props?.[key] !== "function") {
				delete options[key];
				continue;
			}
			options[key] = core.callbacks[key] ??= (...args) => {
				const result = (core.props?.[key])?.(...args);
				if (!args[1]?.canceled) core.emit?.(CoreMessage.Called({
					name: eventOf(key),
					args
				}));
				return result;
			};
		}
		return options;
	}
	function inField({ props, field }) {
		return {
			...props?.name === void 0 && field?.name !== void 0 && !props?.group ? { name: field.name } : {},
			...field?.disabled ? { disabled: true } : {}
		};
	}
	function applyOptions(core, options) {
		core.applying = true;
		try {
			core.instance?.setOptions(options);
		} finally {
			core.applying = false;
		}
	}
	function instanceOf(core, props, id) {
		if (!core.instance) {
			core.props = props;
			core.id = id;
			noteEarlyText();
			const options = optionsOf(core);
			const made = unwatched(() => primitive(options));
			core.instance = made;
			if (made.derives && made.preview(options)) applyOptions(core, options);
		} else if (core.props !== props) {
			core.props = props;
			applyOptions(core, optionsOf(core));
		}
		return core.instance;
	}
	function slotProps(instance, slot, given, unique, core, nth) {
		const props = { ...given };
		for (const prop of slotCallbacks[slot] ?? []) {
			const own = props[prop];
			const spec = schema.slots[slot][prop];
			if (typeof own !== "function" && (isAction(spec) || own != null)) continue;
			const name = `${slot}\u0000${prop}`;
			let wrapped = core.slotCallbacks.get(name);
			if (!wrapped) core.slotCallbacks.set(name, wrapped = /* @__PURE__ */ new WeakMap());
			const fn = own ?? none;
			let byValue = wrapped.get(fn);
			if (!byValue) wrapped.set(fn, byValue = /* @__PURE__ */ new Map());
			const value = props.value;
			let callback = byValue.get(value);
			if (!callback) {
				const event = slotEventOf(slot, prop);
				callback = (...args) => {
					const result = fn === none ? void 0 : fn(...args);
					if (!args[1]?.canceled) core.emit?.(CoreMessage.Called({
						name: event,
						args,
						...value !== void 0 && { value }
					}));
					return result;
				};
				byValue.set(value, callback);
			}
			props[prop] = callback;
		}
		if (keyed.has(slot) && "value" in props) props.id = instance.api.internal.keyOf(props.value);
		if (madeValue.has(slot)) {
			if (props.value == null && nth !== void 0) props.value = nth;
			return props;
		}
		const key = props.id ?? (props.value == null ? nth : String(props.value));
		if (nth !== void 0 && options.numbered?.includes(slot)) props.id = nth;
		for (const prop of ids[slot] ?? []) if (props[prop] === void 0) props[prop] = unique(slot, key);
		return props;
	}
	const made = options.made ?? [];
	const withFeatures = (...more) => {
		const optional = options.optional ?? {};
		for (const feature of more) if (!Object.keys(feature.slots).every((slot) => slot in optional)) throw new Error(`${name}.with() got a feature whose parts aren't ${name}'s optional parts.`);
		const all = /* @__PURE__ */ new Set([...features, ...more]);
		if (all.size === features.length) return called;
		const found = made.find(([set]) => set.size === all.size && [...all].every((f) => set.has(f)));
		if (found) return found[1];
		const added = Object.fromEntries(Object.entries(optional).filter(([slot]) => [...all].some((feature) => slot in feature.slots)));
		const next = createParts(primitive, {
			...tags,
			...added
		}, {
			...options,
			features: [...all],
			made
		});
		made.push([all, next]);
		return next;
	};
	const component = Html.component({
		name,
		props: Opaque,
		model: CoreModel,
		message: CoreMessage,
		events: Events
	}).make({
		init: () => ({
			version: 0,
			core: new Core()
		}),
		update: ($, message) => CoreMessage.match(message, {
			Rendered: ({ version }) => version === $.model.version ? $.model : $.evolve({ version }),
			Called: ({ name, args, value }) => $.emit({
				_tag: name,
				args,
				...value !== void 0 && { value }
			})
		}),
		subscriptions: ({ model, props }) => [Subscription.direct("ui-sdk", void 0, model.core, (_context, { emit }) => {
			const core = model.core;
			const instance = core.instance;
			if (!instance) return () => {};
			core.emit = (message) => emit(message);
			keep(instance);
			for (const [part, found] of core.watched) follow(core, part, found);
			if (core.whole === true) core.whole = listenWhole(core, instance);
			return () => {
				for (const found of core.watched.values()) {
					found.unsubscribe?.();
					found.unsubscribe = void 0;
				}
				if (typeof core.whole === "function") {
					core.whole();
					core.whole = true;
				}
				core.emit = void 0;
				instance.destroy();
			};
		}), Subscription.direct("ui-sdk-controller", keyOf(props.controller), model.core, () => model.core.instance ? register(props.controller, model.core.instance) : () => {})],
		parts: (p, model) => {
			startRender(model.core);
			rendering = passFor(model.core);
			const instance = instanceOf(model.core, p.props, `ui-sdk-${p.id("root")}`);
			const unique = (slot, key) => p.id(slot, key);
			const partOf = (slot, props, nth) => {
				const feature = featureOf.get(slot);
				if (feature) instance.use(feature);
				return instance.part(slot, slotProps(instance, slot, props, unique, model.core, nth));
			};
			const highest = /* @__PURE__ */ new Map();
			const passes = /* @__PURE__ */ new WeakMap();
			const placedNow = () => {
				const pass = rendering ?? passFor(model.core);
				let found = passes.get(pass);
				if (!found) passes.set(pass, found = {
					run: pass.run,
					first: /* @__PURE__ */ new Map(),
					next: /* @__PURE__ */ new Map()
				});
				else if (found.run !== pass.run) {
					found.run = pass.run;
					found.next = new Map(found.first);
				}
				return found;
			};
			const place = (slot, by) => {
				const placed = placedNow();
				let before = placed.next.get(slot);
				if (before === void 0) {
					before = highest.get(slot) ?? 0;
					placed.first.set(slot, before);
				}
				placed.next.set(slot, before + by);
				highest.set(slot, Math.max(highest.get(slot) ?? 0, before + by));
				return before;
			};
			const placeOf = (slot, props) => {
				if (!ids[slot]?.length && !madeValue.has(slot) && !options.numbered?.includes(slot) || props?.id != null || props?.value != null) return;
				const before = place(slot, 1);
				model.core.recording?.placed.push(slot);
				return before === 0 ? void 0 : `~${before}`;
			};
			const rendered = /* @__PURE__ */ new Map();
			const asked = (slot, props) => {
				const before = rendered.get(renderedKey(slot, props));
				return before ? {
					...before,
					...props
				} : props;
			};
			const drawnNow = (...drawn) => {
				(rendering ?? passFor(model.core)).drawn.push(...drawn);
			};
			const ownPartsIn = /* @__PURE__ */ new Map();
			let drawsOwnParts = false;
			const keyOfPart = ({ slot, props }) => renderedKey(slot, keyed(slot, props));
			const ownKeyOf = (part) => `${model.core.id}:${keyOfPart(part)}`;
			const ownPartsOf = (mount, rule, props) => ({
				mount,
				rule,
				claim: (view, claimed) => rule.parts(props, {
					options: {
						...p.props,
						...inField(model.core)
					},
					get state() {
						return parts.state;
					},
					get api() {
						return instance.api;
					}
				}).filter((part) => {
					const key = keyOfPart(part);
					const inOtherView = (ownPartsIn.get(key) ?? view) !== view;
					if (mount === void 0 && rendered.size > 0 || inOtherView || claimed.has(ownKeyOf(part)) || rendered.has(key) || part.unless && rendered.has(keyOfPart(part.unless))) return false;
					claimed.add(ownKeyOf(part));
					ownPartsIn.set(key, view);
					return true;
				}),
				draw: (part, element) => {
					const place = parts[camel(part.slot)];
					drawsOwnParts = true;
					try {
						return View.toNode(View.withFields(place(element, part.props), { elementKey: ownKeyOf(part) }));
					} finally {
						drawsOwnParts = false;
					}
				}
			});
			const { joinsField } = options;
			const join = (field) => {
				const before = inField(model.core);
				model.core.field = field;
				const now = inField(model.core);
				if (before.name === now.name && before.disabled === now.disabled) return false;
				applyOptions(model.core, optionsOf(model.core));
				return true;
			};
			let viewDone = false;
			let controlDrawn = false;
			let fieldAround;
			const controlIn = (field) => {
				if (viewDone) {
					if (field) join(field);
					return;
				}
				controlDrawn = true;
				fieldAround = field ?? fieldAround;
			};
			if (joinsField) (rendering ?? passFor(model.core)).joinField = () => {
				viewDone = true;
				const joined = controlDrawn && join(fieldAround);
				if (joined) model.core.lazies.clear();
				return joined;
			};
			const wholeRule = options.ownParts?.["*"];
			if (wholeRule) drawnNow(ownPartsOf(void 0, wholeRule, {}));
			const keyed = (slot, props) => {
				const by = options.keyBy?.[slot];
				if (!by || props?.id != null) return props;
				const id = typeof by === "function" ? by(props ?? {}, instance) : props?.[by] == null ? void 0 : String(props[by]);
				return id === void 0 ? props : {
					...props,
					id
				};
			};
			const read = (present$1) => (slot, given) => {
				const props = keyed(slot, given);
				const part = partOf(slot, asked(slot, props));
				const answer = present$1 ? present(part) : partState(part);
				const ask = {
					props: part.props,
					present: present$1,
					last: answer
				};
				const watch = watchPart(model.core, part);
				watch.asks.push(ask);
				record(model.core, part, watch, { ask });
				return present$1 ? answer : tracked(ask, answer);
			};
			const lazyNode = (core, key, h, fn, args) => {
				const before = core.lazies.get(key);
				let refreshing = false;
				if (before && before.round !== core.round && before.fn === fn && before.args.length === args.length && before.args.every((arg, index) => arg === args[index]) && (before.used.version === void 0 || before.used.version === renderVersion(instance)) && [...before.used.parts].every(([part, use]) => core.watched.get(part) === use.watch && use.watch.stamp === use.stamp)) {
					const used = before.used;
					for (const [part, use] of used.parts) {
						const watch = watchPart(core, part);
						watch.rendered ||= use.rendered;
						watch.asks.push(...use.asks);
					}
					for (const [renderKey, props] of used.rendered) rendered.set(renderKey, props);
					for (const slot of used.placed) place(slot, 1);
					drawnNow(...used.drawn);
					before.round = core.round;
					const outer = core.recording;
					const inner = [];
					core.recording = {
						...used,
						inner
					};
					try {
						for (const piece of used.inner) inner.push({
							...piece,
							node: lazyNode(core, piece.args.length === 0 ? piece.fn : piece.args[0], h, piece.fn, piece.args)
						});
					} finally {
						core.recording = outer;
					}
					let node = before.node;
					for (let index = 0; index < inner.length; index++) {
						const was = used.inner[index].node;
						const now = inner[index].node;
						if (was !== now) node = node === void 0 ? void 0 : swapNode(node, was, now);
					}
					if (node !== void 0) {
						before.node = node;
						before.used = {
							...used,
							inner
						};
						return node;
					}
					for (const slot of used.placed) place(slot, -1);
					refreshing = true;
				}
				const outer = core.recording;
				const used = {
					parts: /* @__PURE__ */ new Map(),
					rendered: [],
					placed: [],
					drawn: [],
					version: void 0,
					inner: []
				};
				core.recording = used;
				let node;
				try {
					node = View.toNode(fn(h, parts, ...args));
				} finally {
					core.recording = outer;
				}
				if (!before || before.round !== core.round || refreshing) core.lazies.set(key, {
					fn,
					args,
					node,
					round: core.round,
					used
				});
				return node;
			};
			const parts = {
				instance,
				get api() {
					return instance.api;
				},
				get state() {
					const core = model.core;
					if (!core.whole) core.whole = core.emit ? listenWhole(core, instance) : true;
					if (core.recording) core.recording.version = renderVersion(instance);
					return instance.get();
				},
				present: read(true),
				stateOf: read(false),
				lazy: (h, fn, ...args) => {
					const core = model.core;
					const key = args.length === 0 ? fn : args[0];
					const outer = core.recording;
					const node = lazyNode(core, key, h, fn, args);
					outer?.inner.push({
						fn,
						args,
						node
					});
					return node;
				}
			};
			const labels = options.itemLabels;
			const labelsAhead = (view, keys) => {
				const items = [];
				const later = [];
				let forcing = 0;
				const force = (entry) => {
					forcing++;
					try {
						entry.node = entry.run();
					} catch {
						entry.node = void 0;
					} finally {
						forcing--;
					}
					entry.done = true;
				};
				const ahead = {
					instance,
					get api() {
						return instance.api;
					},
					get state() {
						return instance.get();
					},
					present: () => true,
					stateOf: (_slot, props) => ({
						...props,
						segments: [{
							text: typeof props?.text === "string" ? props.text : "",
							match: false
						}]
					}),
					lazy: (h, fn, ...args) => {
						const run = () => View.toNode(fn(h, ahead, ...args));
						if (forcing > 0) return run();
						later.push({
							run,
							node: void 0,
							done: false,
							read: false
						});
						return View.text(`${aheadMark}${later.length - 1}${aheadMark}`);
					}
				};
				for (const slot in tags) ahead[camel(slot)] = (builder, props) => {
					if (slot === labels?.item) {
						items.push(props ?? {});
						return builder.attr(readAhead, String(items.length));
					}
					return labels?.besides.includes(slot) ? builder.attr(readAhead, "") : builder;
				};
				const texts = /* @__PURE__ */ new Map();
				const laterText = (index, inItem) => {
					const entry = later[Number(index)];
					if (!entry) return "";
					if (!entry.done && inItem) force(entry);
					entry.read = true;
					return entry.done ? textOf(entry.node, inItem) : "";
				};
				const textOf = (node, inItem) => {
					if (!node || typeof node !== "object") return "";
					const { _tag, text, attrs, children } = node;
					if (_tag === "Text") return (text ?? "").split(aheadMark).map((piece, index) => index % 2 === 1 ? laterText(piece, inItem) : piece).join("");
					if (_tag !== "Element") return "";
					const mark = attrs?.[readAhead];
					const inside = (children ?? []).map((child) => textOf(child, inItem || !!mark)).join("");
					if (mark) texts.set(mark, inside);
					const hidden = attrs?.["aria-hidden"];
					return mark === "" || hidden !== void 0 && hidden !== "false" ? "" : inside;
				};
				let root;
				try {
					root = View.toNode(view(ahead));
				} catch {
					root = void 0;
				}
				const keyOfItem = instance.api.internal.keyOf;
				const found = () => {
					texts.clear();
					for (const entry of later) entry.read = false;
					textOf(root, false);
					for (const entry of [...later]) if (entry.done && !entry.read) textOf(entry.node, false);
					return items.flatMap(({ value, label }, index) => {
						if (value === void 0 || !keys.has(keyOfItem(value))) return [];
						const shown = typeof label === "string" ? label : (texts.get(String(index + 1)) ?? "").replace(/\s+/g, " ").trim();
						return shown ? [{
							value,
							label: shown
						}] : [];
					});
				};
				let labelled = found();
				for (const entry of later) {
					if ([...keys].every((key) => labelled.some(({ value }) => keyOfItem(value) === key))) break;
					if (!entry.done) {
						force(entry);
						labelled = found();
					}
				}
				return labelled;
			};
			if (labels) parts[learn] = (view) => {
				const internal = instance.api.internal;
				if (!internal?.learnLabels || p.props.items != null) return;
				const core = model.core;
				const applying = core.applying;
				core.applying = true;
				try {
					internal.learnLabels((keys) => {
						let known = learned.get(instance);
						if (known?.view !== view) learned.set(instance, known = {
							view,
							keys: /* @__PURE__ */ new Set()
						});
						const { keys: read } = known;
						if (typeof document !== "undefined" && [...keys].every((key) => read.has(key))) return [];
						const found = labelsAhead(view, keys);
						for (const { value } of found) read.add(internal.keyOf(value));
						return found;
					});
				} finally {
					core.applying = applying;
				}
			};
			for (const slot in tags) parts[camel(slot)] = p.part((builder, given) => {
				const props = keyed(slot, given);
				if (!drawsOwnParts) {
					rendered.set(renderedKey(slot, props), props);
					model.core.recording?.rendered.push([renderedKey(slot, props), props]);
				}
				const part = partOf(slot, props, placeOf(slot, props));
				const watch = watchPart(model.core, part);
				watch.rendered = true;
				record(model.core, part, watch, { rendered: true });
				const own = part.props;
				const native = options.native?.[slot];
				const yielded = options.yieldTo?.[slot];
				const content = options.serverContent?.[slot];
				const text = options.textValue?.includes(slot);
				const shown = {
					settlesText: options.settlesText?.includes(slot) ?? false,
					value: options.startsWithValue?.includes(slot) ? "first" : slot === "form-input" ? "default" : void 0
				};
				const target = targetOf(slot, own, p.props);
				const mount = BindPart({
					part,
					shown,
					target
				});
				const joins = joinsField?.includes(slot);
				if (joins) namedByComponent.add(mount);
				if (options.ownsControl === slot) fieldOf.set(mount, p.props);
				const rule = options.ownParts?.[slot];
				if (rule) {
					const drawn = ownPartsOf(mount, rule, props ?? {});
					drawnNow(drawn);
					model.core.recording?.drawn.push(drawn);
				}
				const bound = builder.forward((node) => {
					const author = node.elementAttrs;
					takeOwnId(part, author.id);
					if (joins) controlIn(ownedBy(node).map((layer) => fieldOf.get(layer)).find((field) => field !== void 0));
					if (options.claimsInPageOrder && typeof document === "undefined" && node.hooks === void 0) return attrsWhenPlaced(View.build(node, []), () => mergeAttrs(author, attrs(part, own), yielded));
					const namesItself = options.ownsControl === slot && ownedBy(node).some((layer) => namedByComponent.has(layer));
					const given = native && !namesItself ? nativeAttrs(author, native(own, p.props, node.tag)) : void 0;
					const attrs$1 = {
						...given,
						...mergeAttrs(author, attrs(part, own), yielded)
					};
					const value = text ? p.props.value : void 0;
					const start = text && value === void 0 && author.value == null ? p.props.defaultValue : void 0;
					if (start !== void 0) attrs$1.value = start;
					if (shown.value === "first" && attrs$1.value !== void 0) {
						const key = renderedKey(slot, props);
						const { firstValues } = model.core;
						firstValues.set(key, firstValues.get(key) ?? attrs$1.value);
						attrs$1.value = firstValues.get(key);
					}
					shown.author = author;
					shown.native = start === void 0 ? given : {
						...given,
						value: start
					};
					shown.props = own;
					shown.yielded = yielded;
					shown.attrs = {
						...author,
						...attrs$1
					};
					if (!content) {
						const filled = withText(node, attrs$1);
						if (value === void 0) return filled;
						return typeof document === "undefined" ? filled.prop("value", value) : filled.prop("defaultValue", value).prop("value", value);
					}
					if (typeof document === "undefined") return node.attrs(attrs$1).children(content(instance));
					keepServed(attrs$1.id);
					return node.attrs(attrs$1);
				}).forward((node) => ownKey.has(slot) ? node.key(slot) : node).onMount(mount);
				return target ? bound.forward((node) => builder.attrs({
					[homeAttr]: slot,
					hidden: ""
				}).key(`${homeAttr}:${model.core.id}:${slot}:${keyOf(target)}`).on(relayed, () => void 0).onMount(PlacePart({ target })).children(node)) : bound;
			});
			return parts;
		}
	});
	const called = new Proxy(component, { apply: (target, self, args) => {
		const [h, given] = args;
		const view = withOwnParts(h, given.view);
		return Reflect.apply(target, self, [h, {
			...given,
			view: options.itemLabels ? (parts) => {
				parts[learn]?.(given.view);
				return view(parts);
			} : view
		}]);
	} });
	return Object.assign(called, { with: withFeatures });
}
var Connection = class {
	version = 0;
	round = 0;
	controller = void 0;
	mounted = false;
};
var ConnectionSlot = Schema.Null.pipe(Schema.decodeTo(Schema.declare((value) => value instanceof Connection, { identifier: "UiSdk.Connection" }), SchemaTransformation.transform({
	decode: () => new Connection(),
	encode: () => null
})));
var ConnectionModel = Schema.Struct({
	version: Schema.Number,
	connection: ConnectionSlot
});
var ConnectionMessage = UiSchema.TaggedEnum({ Rendered: { version: Schema.Number } });
function createConnected(primitive, tags, features = {}) {
	const schema = schemaOf(primitive);
	const ids = Object.fromEntries(Object.entries({
		...schema.slots,
		...Object.assign({}, ...Object.values(features).map((feature) => Object.fromEntries(Object.entries(feature.slots).map(([slot, spec]) => [slot, spec.props ?? {}]))))
	}).map(([slot, props]) => [slot, Object.keys(props).filter((prop) => kindOf(props[prop]) === "id")]));
	return Html.component({
		name: `${pascal(primitive.name)}Connected`,
		props: Opaque,
		model: ConnectionModel,
		message: ConnectionMessage
	}).make({
		init: () => ({
			version: 0,
			connection: new Connection()
		}),
		update: ($, message) => message.version === $.model.version ? $.model : $.evolve({ version: message.version }),
		subscriptions: ({ model, props }) => [Subscription.direct("ui-sdk-connected", [keyOf(props.controller), keyOf(props.instance)], model.connection, (_context, { emit }) => {
			const connection = model.connection;
			const given = props.instance;
			if (given) {
				connection.mounted = true;
				const unsubscribe = given.subscribe(() => emit(ConnectionMessage.Rendered({ version: ++connection.version })));
				emit(ConnectionMessage.Rendered({ version: ++connection.version }));
				return () => {
					connection.mounted = false;
					unsubscribe();
				};
			}
			const controller = props.controller;
			if (!controller) return () => {};
			const entry = entryOf(controller);
			let unsubscribe;
			const rendered = () => emit(ConnectionMessage.Rendered({ version: ++connection.version }));
			const watch = () => {
				unsubscribe?.();
				unsubscribe = entry.instance?.subscribe(rendered);
				rendered();
			};
			connection.mounted = true;
			entry.watchers.add(watch);
			watch();
			return () => {
				connection.mounted = false;
				entry.watchers.delete(watch);
				unsubscribe?.();
			};
		})],
		parts: (p, model) => {
			const connection = model.connection;
			connection.round++;
			rendering = passFor(connection);
			const given = p.props;
			connection.controller = given.controller;
			const instance = !connection.mounted ? void 0 : given.instance ?? (connection.controller ? controlled.get(connection.controller)?.instance : void 0);
			const partOf = (slot, given) => {
				const props = { ...given };
				for (const prop of ids[slot] ?? []) if (props[prop] === void 0) props[prop] = p.id(slot);
				const feature = features[slot];
				if (feature) instance.use(feature);
				return instance.part(slot, props);
			};
			const rendered = /* @__PURE__ */ new Map();
			const asked = (slot, props) => {
				const before = rendered.get(renderedKey(slot, props));
				return before ? {
					...before,
					...props
				} : props;
			};
			const parts = {
				instance,
				stateOf: (slot, props) => instance ? partState(partOf(slot, asked(slot, props))) : void 0
			};
			for (const slot in tags) {
				const fallback = tags[slot];
				parts[camel(slot)] = p.part((builder, props) => {
					if (!instance) return builder.forward((node) => node.attrs(Object.fromEntries(Object.entries(fallback).filter(([name]) => node.elementAttrs[name] == null))));
					rendered.set(renderedKey(slot, props), props);
					const part = partOf(slot, props);
					const own = part.props;
					const shown = {};
					return builder.forward((node) => {
						const author = node.elementAttrs;
						takeOwnId(part, author.id);
						const attrs$2 = mergeAttrs(author, attrs(part, own));
						shown.author = author;
						shown.native = void 0;
						shown.props = own;
						shown.attrs = {
							...author,
							...attrs$2
						};
						return node.attrs(attrs$2);
					}).onMount(BindPart({
						part,
						shown,
						target: void 0
					}));
				});
			}
			return parts;
		}
	});
}
function contents(h) {
	return h.div.attrs({ role: "none" }).style({ display: "contents" });
}
export { after as a, pickerParts as c, createParts as i, controlAttrs as n, formParts as o, createConnected as r, inside as s, contents as t };
