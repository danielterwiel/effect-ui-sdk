import { Mount, type View } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { renderStaticHtml } from "@ui-sdk/core/renderer"
import {
  type Token,
  tokenInput,
  type TokenInputValue,
} from "@ui-sdk/core/token-input"
import { Effect, Exit, Schema, Scope, Stream } from "effect"
import {
  type ConnectedParts,
  createConnected,
  createParts,
} from "./create-parts.ts"
import { type OwnPartsRule } from "./own-parts.ts"

const submitted: OwnPartsRule = {
  at: "end",
  parts: (_props, { options }) =>
    options.name ? [{ slot: "form-input", tag: "textarea" }] : [],
}

type Built = {
  attrs: (a: object) => Built
  children: (...c: unknown[]) => Built
}

function elementsOf(markup: string) {
  const unescape = (text: string) =>
    text.replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCharCode(Number(code))
    )
  const attrsOf = (source: string) =>
    Object.fromEntries(
      [...source.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [
        name,
        unescape(value!),
      ])
    )
  const tag = (name: string) =>
    (Html.tags as unknown as Record<string, Built>)[name]!
  const open: Array<{ name: string; attrs: object; children: unknown[] }> = [
    { name: "", attrs: {}, children: [] },
  ]
  for (const [, close, name, attrs, text] of markup.matchAll(
    /<(\/?)(\w+)([^>]*)>|([^<]+)/g
  )) {
    const into = open.at(-1)!.children
    if (text !== undefined) {
      into.push(unescape(text))
    } else if (close) {
      const done = open.pop()!
      open.at(-1)!.children.push(
        tag(done.name)
          .attrs(done.attrs)
          .children(...done.children)
      )
    } else if (name === "br") {
      into.push(tag(name).attrs(attrsOf(attrs!)))
    } else {
      open.push({ name: name!, attrs: attrsOf(attrs!), children: [] })
    }
  }
  return open[0]!.children as unknown as View.Content<never>
}

const TokenInput = /* @__PURE__ */ createParts(
  tokenInput,
  {
    root: "div",
    editor: "div",
    token: "span",
    "token-remove": "button",
    "form-input": "input",
  },
  {
    given: ["onSubmit"],
    joinsField: ["editor"],
    ownParts: { root: submitted, editor: submitted },
    serverContent: {
      editor: (instance) => {
        const input = instance as unknown as {
          get: () => { value: TokenInputValue }
          api: { internal: { describe: (token: Token) => string } }
        }
        return elementsOf(
          renderStaticHtml(input.get().value, input.api.internal.describe)
        )
      },
    },
  }
)

const tokenTags = { token: {}, "token-remove": {} } as const

type Connected = ConnectedParts<typeof tokenInput, typeof tokenTags>

type TokenInputTokenParts = Omit<Connected, "token" | "tokenRemove"> & {
  readonly token: View.Part<string, []>
  readonly tokenRemove: View.Part<string, []>
}

type TokenInputRenderToken = (
  h: Html.H<never>,
  parts: TokenInputTokenParts,
  token: Token
) => View.Content<never>

const TokenParts = /* @__PURE__ */ createConnected(tokenInput, tokenTags)

type TokenInstance = Connected["instance"] & object

const Opaque = Schema.declare(
  (
    value
  ): value is {
    instance: TokenInstance
    id: string
    render: TokenInputRenderToken
  } => typeof value === "object" && value !== null,
  { identifier: "UiSdk.TokenInputTokenProps" }
)

const TokenView = Html.component({
  name: "TokenInputToken",
  props: Opaque,
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) => {
    const { instance, id, render } = h.props
    return TokenParts(h, {
      props: { instance } as never,
      view: (parts) => {
        const token = instance.api.internal
          .hosts()
          .find((entry: { id: string }) => entry.id === id)?.token
        const own = { id, token: id }
        const tokenParts = {
          ...parts,
          token: (builder: never) => parts.token(builder, own),
          tokenRemove: (builder: never) => parts.tokenRemove(builder, own),
        } as unknown as TokenInputTokenParts
        return token ? render(h as never, tokenParts, token) : h.span
      },
    })
  },
})

let inputs = 0

const TokenInputTokens = Mount.makeStream(
  "UiSdk.TokenInputTokens",
  { args: { input: Schema.Any, render: Schema.Any } },
  (_node, args) =>
    Stream.callback<never>(() =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const instance = args.input as TokenInstance
          const render = args.render as TokenInputRenderToken
          const internal = instance.api.internal
          const shown = new Map<string, { host: Element; close: () => void }>()
          const prefix = `token-input-${++inputs}`
          const sync = () => {
            const live = new Set<string>()
            for (const { id, host } of internal.hosts()) {
              live.add(id)
              if (shown.get(id)?.host === host) {
                continue
              }
              shown.get(id)?.close()
              const scope = Effect.runSync(Scope.make())
              Effect.runSync(
                BrowserHost.mountEffect(
                  TokenView,
                  { instance, id, render },
                  host,
                  { key: `${prefix}-${id}` }
                ).pipe(Scope.provide(scope)) as Effect.Effect<unknown>
              )
              shown.set(id, {
                host,
                close: () => Effect.runSync(Scope.close(scope, Exit.void)),
              })
            }
            for (const [id, entry] of shown) {
              if (!live.has(id)) {
                entry.close()
                shown.delete(id)
              }
            }
          }
          internal.setCustom(true)
          sync()
          const unsubscribe = instance.subscribe(sync)
          return () => {
            unsubscribe()
            shown.forEach((entry) => entry.close())
            shown.clear()
            internal.setCustom(false)
          }
        }),
        (stop) => Effect.sync(stop)
      ).pipe(Effect.andThen(Effect.never))
    )
)

export {
  createTokenInputController,
  defaultCodec,
  fromText,
  toLabel,
  toText,
} from "@ui-sdk/core/token-input"
export type {
  UndoStackOptions,
  TextEditorAdapter,
  TextRange,
  Token,
  TokenCodec,
  TokenDeletion,
  TokenInputApi,
  TokenInputChangeOptions,
  TokenInputController,
  TokenInputEditorProps,
  TokenInputEditorState,
  TokenInputOptions,
  TokenInputPrimitive,
  TokenInputTokenProps,
  TokenInputTokenState,
  TokenInputValue,
  TokenInputSubmitDetails,
  TokenInputValueChangeDetails,
  TokenInputValueChangeReason,
  TokenInsert,
} from "@ui-sdk/core/token-input"

export {
  TokenInput,
  type TokenInputRenderToken,
  TokenInputTokens,
  type TokenInputTokenParts,
}
