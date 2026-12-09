import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Input } from "@danielterwiel/effect-ui-sdk/input"
import {
  Menu,
  menuCheckable,
  type MenuData,
  type MenuDataItem,
} from "@danielterwiel/effect-ui-sdk/menu"
import {
  createMenubarController,
  Menubar,
} from "@danielterwiel/effect-ui-sdk/menubar"
import { NumberInput } from "@danielterwiel/effect-ui-sdk/number-input"
import { contents } from "@danielterwiel/effect-ui-sdk/primitive"
import { formInputs, Select } from "@danielterwiel/effect-ui-sdk/select"
import { Toggle, ToggleGroup } from "@danielterwiel/effect-ui-sdk/toggle"
import {
  createToolbarController,
  Toolbar,
} from "@danielterwiel/effect-ui-sdk/toolbar"
import { Schema } from "effect"
import { mountRoot, settled } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import { menus, type Variant } from "./variants"

const MenuWithChecks = Menu.with(menuCheckable)

const Message = UiSchema.TaggedEnum({
  Noted: {},
})
type Message = typeof Message.Type
type H = Html.H<Message>
type MenuParts = Parameters<
  NonNullable<Parameters<typeof MenuWithChecks>[1]["view"]>
>[0]
type ToolbarParts = Parameters<
  NonNullable<Parameters<typeof Toolbar>[1]["view"]>
>[0]

function stateless(
  name: string,
  view: (h: H) => View.Content<Message, any>
) {
  return Html.component({ name, model: Schema.Null, message: Message }).make({
    init: () => null,
    update: () => null,
    view: (h) => view(h),
  })
}

function basic(h: H, toolbar: ToolbarParts, variant: Variant, env: Env) {
  const id = (key: string) => h.id("toolbar-item", key)
  const scope = () => toolbar.api.internal.scopeIn(false)
  const log = (message: string) => () => {
    env.log(message)
    return undefined
  }
  return [
    ToggleGroup(h, {
      key: "style",
      props: {
        multiple: true,
        toolbar: scope,
        onValueChange: (value: ReadonlyArray<string>) =>
          env.log(`style [${value}]`),
      } as never,
      view: (toggles) =>
        toggles
          .group(h.div)
          .class(classes.group)
          .attr("aria-label", "Style")
          .children(
            ...[
              ["bold", "Bold"],
              ["italic", "Italic"],
            ].map(([value, label]) =>
              Toggle(h, {
                key: value,
                props: { value, group: () => toggles.api, toolbar: scope },
                view: (toggle) =>
                  toggle.root(h.button).class(classes.item).children(label),
              })
            )
          ),
    }),
    toolbar.separator(h.div.key("separator")).class(classes.separator),
    toolbar
      .button(h.button.key("undo"), { id: id("undo") })
      .class(classes.item)
      .on("click", log("undo"))
      .children("Undo"),
    toolbar
      .button(h.button.key("redo"), {
        id: id("redo"),
        disabled: true,
        focusableWhenDisabled: !variant.skipDisabled,
      })
      .class(classes.item)
      .on("click", log("redo"))
      .children("Redo"),
    toolbar
      .link(h.a.key("help"), { id: id("help") })
      .class(classes.item)
      .attr("href", "#kitchen-sink-help")
      .children("Help"),
  ]
}

function composed(h: H, toolbar: ToolbarParts, env: Env) {
  const id = (key: string) => h.id("toolbar-item", key)
  return [
    Menu(h, {
      key: "font",
      props: {
        onAction: (value: string) => env.log(`font ${value}`),
      } as never,
      view: (menu) =>
        contents(h).children(
          menu
            .trigger(toolbar.button(h.button, { id: id("font") }))
            .class(classes.item)
            .children("Font"),
          menu.present("content")
            ? menu
                .content(h.div.key("content"))
                .class(classes.popup)
                .children(
                  ...["Sans", "Serif", "Mono"].map((font) =>
                    menu
                      .item(h.div.key(font), { value: font })
                      .class(classes.menuItem)
                      .children(font)
                  )
                )
            : null
        ),
    }),
    Select(h, {
      key: "zoom",
      props: {
        defaultValue: "100",
        onValueChange: (value: unknown) => env.log(`zoom ${value}`),
      } as never,
      view: (select) => {
        const shown = select.stateOf("value", {})
        const content = select.present("content")
          ? select
              .content(h.div)
              .class(classes.popup)
              .children(
                ...["50", "100", "200"].map((zoom) =>
                  select
                    .item(h.div.key(zoom), { value: zoom })
                    .class(classes.menuItem)
                    .children(`${zoom}%`)
                )
              )
          : null
        return contents(h).children(
          select
            .trigger(toolbar.button(h.button, { id: id("zoom") }))
            .class(classes.item)
            .attr("aria-label", "Zoom")
            .children(
              select
                .value(h.span, {})
                .children(
                  shown.placeholder
                    ? (select.state.placeholder ?? null)
                    : shown.label
                )
            ),
          content && select.present("viewport")
            ? select.viewport(h.div).key("content").children(content)
            : content?.key("content"),
          ...formInputs(h, select)
        )
      },
    }),
    NumberInput(h, {
      key: "size",
      props: {
        defaultValue: 14,
        onValueChange: (value: number | null) => env.log(`size ${value}`),
      } as never,
      view: (size) =>
        size
          .control(toolbar.input(h.input, { id: id("size") }))
          .class(classes.input)
          .attr("aria-label", "Size"),
    }),
    Input(h, {
      key: "find",
      view: (input) =>
        input
          .root(toolbar.input(h.input, { id: id("find") }))
          .class(classes.input)
          .attrs({ "aria-label": "Find", placeholder: "Find" }),
    }),
  ]
}

function groups(h: H, toolbar: ToolbarParts, env: Env) {
  const id = (key: string) => h.id("toolbar-item", key)
  const log = (message: string) => () => {
    env.log(message)
    return undefined
  }
  const group = (
    label: string,
    disabled: boolean,
    buttons: ReadonlyArray<string>
  ) =>
    toolbar
      .group(h.div.key(label), { id: id(label), disabled })
      .class(classes.group)
      .attr("aria-label", label)
      .children(
        ...buttons.map((button) =>
          toolbar
            .button(h.button.key(button), {
              id: id(`${label}-${button}`),
              groupDisabled: disabled,
            })
            .class(classes.item)
            .on("click", log(button.toLowerCase()))
            .children(button)
        )
      )
  return [
    group("Clipboard", false, ["Cut", "Copy"]),
    toolbar.separator(h.div.key("separator")).class(classes.separator),
    group("History", true, ["Undo", "Redo"]),
    Toggle(h, {
      key: "wrap",
      props: {
        toolbar: () => toolbar.api.internal.scopeIn(false),
        onPressedChange: (pressed: boolean) => env.log(`wrap ${pressed}`),
      } as never,
      view: (toggle) =>
        toggle.root(h.button).class(classes.item).children("Wrap"),
    }),
  ]
}

function toolbarVariant(variant: Variant, env: Env) {
  const controller = variant.controller ? createToolbarController() : undefined
  if (controller) {
    env.controls([["focus()", () => controller.focus()]])
  }
  return stateless("ToolbarVariant", (h) =>
    Toolbar(h, {
      props: { ...variant.options, ...(controller && { controller }) } as never,
      view: (toolbar) =>
        toolbar
          .root(h.div)
          .class(classes.bar)
          .attr("aria-label", variant.title)
          .children(
            ...(variant.content === "basic"
              ? basic(h, toolbar, variant, env)
              : variant.content === "composed"
                ? composed(h, toolbar, env)
                : variant.content === "groups"
                  ? groups(h, toolbar, env)
                  : [])
          ),
    })
  )
}

const { file, edit, view, profiles } = menus

const share: MenuDataItem = {
  type: "submenu",
  label: "Share",
  items: file.share.map((label) => ({ value: label, label })),
}

const data: MenuData[] = [
  [...file.items, share],
  edit.items!,
  view.checkboxes.map((item) => ({ type: "checkbox" as const, ...item })),
  [
    {
      type: "radio-group",
      name: "profile",
      defaultValue: "Benoit",
      items: profiles.radios.map((label) => ({ value: label, label })),
    },
  ],
]

const composedMenus: MenuData[] = [
  data[0],
  data[1],
  data[2],
  [
    ...data[3],
    { type: "separator" },
    { value: "manage", label: "Manage…" },
  ],
]

function entries(
  h: H,
  menu: MenuParts,
  items: MenuData
): View.Children<Message> {
  return items.map((entry, index) => {
    const item: MenuDataItem =
      typeof entry === "string" ? { value: entry, label: entry } : entry
    switch (item.type) {
      case undefined:
      case "item":
        return menu
          .item(h.div.key(item.value), {
            value: item.value,
            shortcut: item.shortcut,
            disabled: item.disabled,
          })
          .class(classes.menuItem)
          .children(item.label)
      case "separator":
        return menu
          .separator(h.div.key(`separator-${index}`))
          .class(classes.separator)
      case "group": {
        const id = `group-${index}`
        return menu
          .group(h.div.key(id), { id })
          .children(...entries(h, menu, item.items))
      }
      case "checkbox":
        return menu
          .checkboxItem(h.div.key(item.value), { value: item.value })
          .class(classes.menuItem)
          .children(item.label)
      case "radio-group":
        return menu
          .radioGroup(h.div.key(item.name), {
            id: item.name,
            name: item.name,
            defaultValue: item.defaultValue,
          })
          .children(
            ...item.items.map((radio) =>
              menu
                .radioItem(h.div.key(radio.value), {
                  value: radio.value,
                  group: item.name,
                })
                .class(classes.menuItem)
                .children(radio.label)
            )
          )
      case "submenu":
        return MenuWithChecks(h, {
          key: `submenu-${index}`,
          props: { parent: menu.api },
          view: (sub) =>
            contents(h).children(
              sub.trigger(h.div).class(classes.menuItem).children(item.label),
              sub.present("content")
                ? sub
                    .content(h.div.key("content"))
                    .class(classes.popup)
                    .children(...entries(h, sub, item.items))
                : null
            ),
        })
    }
  })
}

function menubarVariant(variant: Variant, env: Env) {
  const controller = variant.controller ? createMenubarController() : undefined
  if (controller) {
    env.controls([
      ["focus()", () => controller.focus()],
      ["isOpen()", () => controller.isOpen()],
      ["close()", () => controller.close()],
    ])
  }
  const menuProps = {
    onAction: (value: string) => env.log(`action ${value}`),
    onOpenChange: (
      open: boolean,
      details: { reason: string; source: string }
    ) => env.log(`openChange ${open} (${details.reason}, ${details.source})`),
    onCheckedChange: (checked: boolean, details: { value: string }) =>
      env.log(`${details.value} ${checked}`),
    onValueChange: (value: string) => env.log(`profile ${value}`),
  }
  const lists = variant.data ? data : composedMenus
  return stateless("MenubarVariant", (h) =>
    Menubar(h, {
      props: { ...variant.options, ...(controller && { controller }) } as never,
      view: (bar) =>
        bar
          .root(h.div)
          .class(classes.bar)
          .attr("aria-label", variant.title)
          .children(
            ...[file, edit, view, profiles].map((entry, index) =>
              MenuWithChecks(h, {
                key: entry.trigger,
                props: {
                  ...menuProps,
                  menubar: () => bar.api,
                  ...(variant.data && { items: data[index] }),
                } as never,
                view: (menu) => {
                  const content = menu.present("content")
                    ? menu
                        .content(h.div)
                        .class(classes.popup)
                        .children(...entries(h, menu, lists[index]))
                    : null
                  return contents(h).children(
                    menu
                      .trigger(h.button)
                      .class(classes.item)
                      .children(entry.trigger),
                    content && menu.present("viewport")
                      ? menu.viewport(h.div).key("content").children(content)
                      : content?.key("content")
                  )
                },
              })
            )
          ),
    })
  )
}

async function mount(root: HTMLElement) {
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    mountRoot(
      variant.section === "Toolbar"
        ? toolbarVariant(variant, env)
        : menubarVariant(variant, env),
      slot
    )
  })
  await settled()
}

export { mount }
