import { Component, Mount, Subscription } from "effect/ui"
import type { PreferenceLike } from "@ui-sdk/core"
import { Effect, Queue, Schema, Stream } from "effect"

const FollowPreferences = Mount.make(
  "UiSdk.Preferences",
  { args: { preferences: Schema.Any } },
  (node: HTMLElement, _args, changes) => {
    let stop = () => {}
    const follow = (list: readonly PreferenceLike[]) => {
      stop()
      const write = () => {
        for (const preference of list) {
          ;(preference.global ? document.documentElement : node).setAttribute(
            preference.attribute,
            preference.get().value
          )
        }
      }
      const stops = list.map((preference) => preference.subscribe(write))
      write()
      stop = () => stops.forEach((each) => each())
    }
    return Stream.runForEach(changes, ({ preferences }) =>
      Effect.sync(() => follow(preferences as readonly PreferenceLike[]))
    ).pipe(
      Effect.ensuring(Effect.sync(() => stop())),
      Effect.as(Component.noop)
    )
  }
)

type PreferencesElement = {
  style(style: { readonly display: string }): PreferencesElement
  onMount(mount: ReturnType<typeof FollowPreferences>): PreferencesElement
}

type PreferencesOptions = {
  readonly preferences: readonly PreferenceLike[]
}

function Preferences<Div>(
  h: {
    readonly div: { attrs(attributes: Readonly<Record<string, string>>): Div }
  },
  options: PreferencesOptions
) {
  const shown: Record<string, string> = { "data-slot": "preferences" }
  for (const preference of options.preferences) {
    if (!preference.global) {
      shown[preference.attribute] = preference.initialState.value
    }
  }
  return (h.div.attrs(shown) as PreferencesElement & Div)
    .style({ display: "contents" })
    .onMount(FollowPreferences({ preferences: options.preferences })) as Div
}

function preferenceSubscription<State extends object, Msg>(
  preference: {
    readonly attribute: string
    get: () => State
    subscribe: (listener: () => void) => () => void
  },
  toMessage: (state: State) => Msg
) {
  return Subscription.make(
    `ui-sdk-preference:${preference.attribute}`,
    Stream.callback<Msg>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const send = () => {
            Queue.offerUnsafe(queue, toMessage(preference.get()))
          }
          const stop = preference.subscribe(send)
          send()
          return stop
        }),
        (stop) => Effect.sync(stop)
      )
    )
  )
}

export { Preferences, type PreferencesOptions, preferenceSubscription }
