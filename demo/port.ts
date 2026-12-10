import { mountView } from "../oracle/port.ts"
import { shown } from "../oracle/samples.ts"
import { sectionFor } from "./sections.ts"

export const mount = async (root: HTMLElement): Promise<void> => {
  for (const name of shown) {
    await mountView(name, sectionFor(root, name), () => () => undefined)
  }
}
