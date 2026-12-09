import { Component, Mount, Subscription } from "effect/ui";
import { Effect, Queue, Schema, Stream } from "effect";
// src/preferences.ts
var FollowPreferences = Mount.make("UiSdk.Preferences", { args: { preferences: Schema.Any } }, (node, _args, changes) => {
	let stop = () => {};
	const follow = (list) => {
		stop();
		const write = () => {
			for (const preference of list) (preference.global ? document.documentElement : node).setAttribute(preference.attribute, preference.get().value);
		};
		const stops = list.map((preference) => preference.subscribe(write));
		write();
		stop = () => stops.forEach((each) => each());
	};
	return Stream.runForEach(changes, ({ preferences }) => Effect.sync(() => follow(preferences))).pipe(Effect.ensuring(Effect.sync(() => stop())), Effect.as(Component.noop));
});
function Preferences(h, options) {
	const shown = { "data-slot": "preferences" };
	for (const preference of options.preferences) if (!preference.global) shown[preference.attribute] = preference.initialState.value;
	return h.div.attrs(shown).style({ display: "contents" }).onMount(FollowPreferences({ preferences: options.preferences }));
}
function preferenceSubscription(preference, toMessage) {
	return Subscription.make(`ui-sdk-preference:${preference.attribute}`, Stream.callback((queue) => Effect.acquireRelease(Effect.sync(() => {
		const send = () => {
			Queue.offerUnsafe(queue, toMessage(preference.get()));
		};
		const stop = preference.subscribe(send);
		send();
		return stop;
	}), (stop) => Effect.sync(stop))));
}
export { Preferences, preferenceSubscription };
