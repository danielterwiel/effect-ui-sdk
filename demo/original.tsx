import { mountView } from "../oracle/original.tsx"
import { shown } from "../oracle/samples.ts"
import { sectionFor } from "./sections.ts"

export const mount = (root: HTMLElement): void => {
  for (const name of shown) {
    mountView(name, sectionFor(root, name), () => () => undefined)
  }
}
