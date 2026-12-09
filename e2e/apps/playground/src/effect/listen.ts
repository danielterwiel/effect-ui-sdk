import { Component, Mount } from "effect/ui"
import { Effect, Schema } from "effect"

const Attach = Mount.make(
  "Attach",
  { args: { attach: Schema.Any } },
  (node: HTMLElement, { attach }) =>
    Effect.acquireRelease(
      Effect.sync(() => (attach as (node: HTMLElement) => () => void)(node)),
      (stop) => Effect.sync(stop)
    ).pipe(Effect.andThen(Effect.never), Effect.as(Component.noop))
)

function listening<K extends keyof HTMLElementEventMap>(
  type: K,
  listener: (event: HTMLElementEventMap[K]) => void,
  options?: AddEventListenerOptions
) {
  return Attach({
    attach: (node: HTMLElement) => {
      node.addEventListener(type, listener, options)
      return () => node.removeEventListener(type, listener, options)
    },
  })
}

export { Attach, listening }
