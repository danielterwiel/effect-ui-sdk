import type { Json, MountedSubject } from "./kit/types.ts"

export type Place = "one" | "two" | "none"

export interface Containers {
  readonly of: (place: Place) => HTMLElement | undefined
  readonly commands: (move: (place: Place) => void) => NonNullable<MountedSubject["commands"]>
  readonly remove: () => void
}

export const moving = ["dialog", "alertDialog", "popover", "menu", "select", "combobox", "tooltip", "drawer"] as const

export const makeContainers = (): Containers => {
  const make = (name: string): HTMLElement => {
    const element = document.body.appendChild(document.createElement("div"))
    element.setAttribute("data-testid", `container-${name}`)
    return element
  }
  const elements = { one: make("one"), two: make("two") }
  const placeOf = (value: Json | undefined): Place => (value === "one" || value === "two" ? value : "none")
  return {
    of: (place) => (place === "none" ? undefined : elements[place]),
    commands: (move) => ({
      move: (place) => move(placeOf(place)),
      remove: (place) => elements[place as "one" | "two"].remove(),
      removeAndMove: (from, to) => {
        elements[from as "one" | "two"].remove()
        move(placeOf(to))
      },
      shown: () =>
        Array.from(document.querySelectorAll("[data-slot$=-content], [data-slot$=-backdrop], [data-slot$=-viewport]")).map(
          (element) => [
            element.getAttribute("data-slot"),
            element.parentElement?.getAttribute("data-testid") ?? null,
            element.checkVisibility(),
            element.matches(":popover-open")
          ]
        )
    }),
    remove: () => {
      elements.one.remove()
      elements.two.remove()
    }
  }
}
