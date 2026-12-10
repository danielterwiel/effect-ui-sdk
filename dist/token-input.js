import { i as createParts, r as createConnected } from "./chunks/create-parts-BmukR0r6.js";
import { renderStaticHtml } from "@ui-sdk/core/renderer";
import { Mount } from "effect/ui";
import { BrowserHost, Html } from "effect/ui/html";
import { Effect, Exit, Schema, Scope, Stream } from "effect";
import { createTokenInputController, defaultCodec, fromText, toLabel, toText, tokenInput } from "@ui-sdk/core/token-input";
// src/token-input.ts
var submitted = {
	at: "end",
	parts: (_props, { options }) => options.name ? [{
		slot: "form-input",
		tag: "textarea"
	}] : []
};
function elementsOf(markup) {
	const unescape = (text) => text.replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
	const attrsOf = (source) => Object.fromEntries([...source.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, unescape(value)]));
	const tag = (name) => Html.tags[name];
	const open = [{
		name: "",
		attrs: {},
		children: []
	}];
	for (const [, close, name, attrs, text] of markup.matchAll(/<(\/?)(\w+)([^>]*)>|([^<]+)/g)) {
		const into = open.at(-1).children;
		if (text !== void 0) into.push(unescape(text));
		else if (close) {
			const done = open.pop();
			open.at(-1).children.push(tag(done.name).attrs(done.attrs).children(...done.children));
		} else if (name === "br") into.push(tag(name).attrs(attrsOf(attrs)));
		else open.push({
			name,
			attrs: attrsOf(attrs),
			children: []
		});
	}
	return open[0].children;
}
var TokenInput = /* @__PURE__ */ createParts(tokenInput, {
	root: "div",
	editor: "div",
	token: "span",
	"token-remove": "button",
	"form-input": "input"
}, {
	given: ["onSubmit"],
	joinsField: ["editor"],
	ownParts: {
		root: submitted,
		editor: submitted
	},
	serverContent: { editor: (instance) => {
		const input = instance;
		return elementsOf(renderStaticHtml(input.get().value, input.api.internal.describe));
	} }
});
var TokenParts = /* @__PURE__ */ createConnected(tokenInput, {
	token: {},
	"token-remove": {}
});
var Opaque = Schema.declare((value) => typeof value === "object" && value !== null, { identifier: "UiSdk.TokenInputTokenProps" });
var TokenView = Html.component({
	name: "TokenInputToken",
	props: Opaque,
	model: Schema.Null,
	message: Schema.Never
}).make({
	init: () => null,
	update: ($) => $.model,
	view: (h) => {
		const { instance, id, render } = h.props;
		return TokenParts(h, {
			props: { instance },
			view: (parts) => {
				const token = instance.api.internal.hosts().find((entry) => entry.id === id)?.token;
				const own = {
					id,
					token: id
				};
				const tokenParts = {
					...parts,
					token: (builder) => parts.token(builder, own),
					tokenRemove: (builder) => parts.tokenRemove(builder, own)
				};
				return token ? render(h, tokenParts, token) : h.span;
			}
		});
	}
});
var inputs = 0;
var TokenInputTokens = Mount.makeStream("UiSdk.TokenInputTokens", { args: {
	input: Schema.Any,
	render: Schema.Any
} }, (_node, args) => Stream.callback(() => Effect.acquireRelease(Effect.sync(() => {
	const instance = args.input;
	const render = args.render;
	const internal = instance.api.internal;
	const shown = /* @__PURE__ */ new Map();
	const prefix = `token-input-${++inputs}`;
	const sync = () => {
		const live = /* @__PURE__ */ new Set();
		for (const { id, host } of internal.hosts()) {
			live.add(id);
			if (shown.get(id)?.host === host) continue;
			shown.get(id)?.close();
			const scope = Effect.runSync(Scope.make());
			Effect.runSync(BrowserHost.mountEffect(TokenView, {
				instance,
				id,
				render
			}, host, { key: `${prefix}-${id}` }).pipe(Scope.provide(scope)));
			shown.set(id, {
				host,
				close: () => Effect.runSync(Scope.close(scope, Exit.void))
			});
		}
		for (const [id, entry] of shown) if (!live.has(id)) {
			entry.close();
			shown.delete(id);
		}
	};
	internal.setCustom(true);
	sync();
	const unsubscribe = instance.subscribe(sync);
	return () => {
		unsubscribe();
		shown.forEach((entry) => entry.close());
		shown.clear();
		internal.setCustom(false);
	};
}), (stop) => Effect.sync(stop)).pipe(Effect.andThen(Effect.never))));
export { TokenInput, TokenInputTokens, createTokenInputController, defaultCodec, fromText, toLabel, toText };
