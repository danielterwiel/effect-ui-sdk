import { Mount, type View } from "effect/ui";
import { Html } from "effect/ui/html";
import { type Token, tokenInput } from "@ui-sdk/core/token-input";
import { type ConnectedParts } from "./create-parts.js";
declare const TokenInput: import("./create-parts.js").PartsComponentWith<import("@ui-sdk/core/token-input").TokenInputPrimitive, {
    readonly root: "div";
    readonly editor: "div";
    readonly token: "span";
    readonly "token-remove": "button";
    readonly "form-input": "input";
}, {}>;
declare const tokenTags: {
    readonly token: {};
    readonly "token-remove": {};
};
type Connected = ConnectedParts<typeof tokenInput, typeof tokenTags>;
type TokenInputTokenParts = Omit<Connected, "token" | "tokenRemove"> & {
    readonly token: View.Part<string, []>;
    readonly tokenRemove: View.Part<string, []>;
};
type TokenInputRenderToken = (h: Html.H<never>, parts: TokenInputTokenParts, token: Token) => View.Content<never>;
declare const TokenInputTokens: Mount.Factory<{
    readonly input: any;
    readonly render: any;
}, never, unknown, never>;
export { createTokenInputController, defaultCodec, fromText, toLabel, toText, } from "@ui-sdk/core/token-input";
export type { UndoStackOptions, TextEditorAdapter, TextRange, Token, TokenCodec, TokenDeletion, TokenInputApi, TokenInputChangeOptions, TokenInputController, TokenInputEditorProps, TokenInputEditorState, TokenInputOptions, TokenInputPrimitive, TokenInputTokenProps, TokenInputTokenState, TokenInputValue, TokenInputSubmitDetails, TokenInputValueChangeDetails, TokenInputValueChangeReason, TokenInsert, } from "@ui-sdk/core/token-input";
export { TokenInput, type TokenInputRenderToken, TokenInputTokens, type TokenInputTokenParts, };
