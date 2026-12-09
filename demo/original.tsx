import { mountView } from "../oracle/original.tsx"
import { names } from "../oracle/samples.ts"
import { sectionFor } from "./sections.ts"

export const mount = (root: HTMLElement): void => {
  for (const name of names) {
    mountView(name, sectionFor(root, name), () => () => undefined)
  }
}
