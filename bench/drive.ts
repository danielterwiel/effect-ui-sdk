const tick = (): Promise<void> =>
  new Promise((resolve) => {
    const channel = new MessageChannel()
    channel.port1.onmessage = () => {
      channel.port1.close()
      resolve()
    }
    channel.port2.postMessage(0)
  })

const find = (root: HTMLElement, id: string): HTMLElement => {
  const element = root.querySelector<HTMLElement>(`[data-testid=${id}]`)
  if (element === null) {
    throw new Error(`no element with data-testid ${id}`)
  }
  return element
}

const clickUntil = async (root: HTMLElement, id: string, attribute: string, value: string): Promise<void> => {
  find(root, id).click()
  const deadline = performance.now() + 2000
  while (find(root, id).getAttribute(attribute) !== value) {
    if (performance.now() > deadline) {
      throw new Error(`${id} never got ${attribute}=${value}`)
    }
    await tick()
  }
}

export const toggleCollapsible = async (root: HTMLElement, times: number): Promise<void> => {
  for (let index = 0; index < times; index++) {
    await clickUntil(root, "trigger", "aria-expanded", index % 2 === 0 ? "true" : "false")
  }
}

export const switchTabs = async (root: HTMLElement, times: number): Promise<void> => {
  for (let index = 0; index < times; index++) {
    await clickUntil(root, index % 2 === 0 ? "tab-two" : "tab-one", "aria-selected", "true")
  }
}

export const pressToggles = async (root: HTMLElement, times: number): Promise<void> => {
  for (let index = 0; index < times; index++) {
    await clickUntil(root, index % 4 < 2 ? "toggle-bold" : "toggle-italic", "aria-pressed", index % 2 === 0 ? "true" : "false")
  }
}

export const openSelect = async (root: HTMLElement, times: number): Promise<void> => {
  for (let index = 0; index < times * 2; index++) {
    await clickUntil(root, "select-trigger", "aria-expanded", index % 2 === 0 ? "true" : "false")
  }
}
