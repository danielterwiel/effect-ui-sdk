import { mountView } from "../oracle/port.ts"
import { names } from "../oracle/samples.ts"
import { sectionFor } from "./sections.ts"

export const mount = async (root: HTMLElement): Promise<void> => {
  for (const name of names) {
    await mountView(name, sectionFor(root, name), () => () => undefined)
  }
}
