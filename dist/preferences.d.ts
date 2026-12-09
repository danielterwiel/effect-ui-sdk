import { Subscription } from "effect/ui";
import type { PreferenceLike } from "@ui-sdk/core";
type PreferencesOptions = {
    readonly preferences: readonly PreferenceLike[];
};
declare function Preferences<Div>(h: {
    readonly div: {
        attrs(attributes: Readonly<Record<string, string>>): Div;
    };
}, options: PreferencesOptions): Div;
declare function preferenceSubscription<State extends object, Msg>(preference: {
    readonly attribute: string;
    get: () => State;
    subscribe: (listener: () => void) => () => void;
}, toMessage: (state: State) => Msg): Subscription.Subscription<Msg, never>;
export { Preferences, type PreferencesOptions, preferenceSubscription };
