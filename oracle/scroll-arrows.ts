import type { MountedSubject } from "./kit/types.ts"

export const numbers = Array.from({ length: 30 }, (_, index) => `Item ${index + 1}`)

const styles = `
  [data-slot=select-list] { height: 120px; overflow: auto }
  [data-slot^=select-scroll] { height: 20px }
`

export const styled = () => {
  const sheet = document.head.appendChild(document.createElement("style"))
  sheet.textContent = styles
  return () => sheet.remove()
}

const list = () => document.querySelector<HTMLElement>("[data-slot=select-list]")!
const hidden = (direction: string) =>
  document.querySelector<HTMLElement>(`[data-slot=select-scroll-${direction}-arrow]`)?.hidden ?? null

export const commands: NonNullable<MountedSubject["commands"]> = {
  arrows: () => ({
    upHidden: hidden("up"),
    downHidden: hidden("down"),
    atTop: list().scrollTop < 1,
    atBottom: list().scrollHeight - list().clientHeight - list().scrollTop < 1
  }),
  middle: () => {
    list().scrollTop = 100
  }
}
