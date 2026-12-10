import { Effect, Exit, Scope } from "effect"
import { BrowserHost, HtmlHydrate, HtmlServer } from "effect/ui/html"
import { pageOf } from "./render.ts"

let lastState: unknown

const reactSpelling: Readonly<Record<string, string>> = { autocomplete: "autoComplete", contenteditable: "contentEditable", spellcheck: "spellCheck" }

const asReactWrites = (html: string): string => {
  const written = html.replace(/<[a-z](?:"[^"]*"|[^">])*>/g, (tag) =>
    tag.replace(/(\s)([^\s=>"/]+)(="[^"]*")?/g, (_all, space: string, name: string, value: string | undefined) =>
      `${space}${reactSpelling[name] ?? name}${name === "style" ? value?.replace(/(: |; )/g, (mark) => mark[0]!).replace(/;"$/, '"') : (value ?? '=""')}`
    )
  )
  return typeof document === "undefined" ? written.replace(/<!--(?:(?!-->)[\s\S])*-->/g, "") : written
}

export const renderToString = (tree: unknown): string => {
  const rendered = Effect.runSync(HtmlServer.renderToHtml(pageOf(() => tree), {} as never, { budget: 0 }) as Effect.Effect<any>)
  lastState = rendered.state
  return asReactWrites(rendered.html)
}

const rootIn = (start: (page: any) => Effect.Effect<unknown, never, Scope.Scope>, first?: unknown) => {
  const hooks = { render: () => {} }
  let tree: unknown = first
  let scope: Scope.Closeable | undefined
  const mount = () => {
    scope = Effect.runSync(Scope.make())
    Effect.runSync(start(pageOf(() => tree, hooks)).pipe(Scope.provide(scope)) as Effect.Effect<unknown>)
  }
  if (first !== undefined) mount()
  return {
    render: (next: unknown) => {
      tree = next
      if (scope === undefined) mount()
      else hooks.render()
    },
    unmount: () => {
      if (scope !== undefined) Effect.runFork(Scope.close(scope, Exit.void))
      scope = undefined
    }
  }
}

export const createRoot = (container: HTMLElement) =>
  rootIn((page) => BrowserHost.mountEffect(page, {} as never, container) as never)

export const hydrateRoot = (container: HTMLElement, tree: unknown) =>
  rootIn((page) => HtmlHydrate.hydrateEffect(page, {} as never, container, lastState as never) as never, tree)
