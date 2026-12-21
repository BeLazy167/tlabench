import {
  createChange,
  createReorder,
  createRovingFocus,
  definePrimitive,
  elements,
  type ChangeDetails,
  type ReorderDraft,
  type ReorderReason,
} from "@ui-sdk/core";
import { flushSync } from "react-dom";

interface PriorityOptions {
  value: string[];
  onValueChange: (value: string[], details: ChangeDetails<ReorderReason>) => void;
}

interface PriorityState {
  value: string[];
  focused: string | null;
  moving: ReorderDraft | null;
}

/**
 * Commits a new order and slides every element from its old place to its new one.
 *
 * @param list The elements that may move, read before and after the change.
 * @param commit Writes the change.
 */
export function glide(list: () => { key: string; el: HTMLElement }[], commit: () => void) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return commit();
  const before = new Map(list().map(({ key, el }) => [key, el.getBoundingClientRect()]));
  flushSync(commit);
  const items = list().filter(({ el }) => !el.hasAttribute("data-dragging"));
  for (const { el } of items) el.getAnimations().find((a) => a.id === "glide")?.cancel();
  const after = items.map(({ el }) => el.getBoundingClientRect());
  items.forEach(({ key, el }, i) => {
    const from = before.get(key);
    const to = after[i];
    if (!from || !to || (from.x === to.x && from.y === to.y)) return;
    el.animate(
      { transform: [`translate(${from.x - to.x}px, ${from.y - to.y}px)`, "none"] },
      { id: "glide", duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  });
}

/** An ordered list of metrics, most important first, that people sort by drag or by keyboard. */
export const priority = /* @__PURE__ */ definePrimitive({
  name: "priority",
  options: { value: "list", onValueChange: "callback" },
  state: (options: PriorityOptions): PriorityState => ({ value: options.value, focused: null, moving: null }),
  sync: (options) => ({ value: options.value }),
  controlled: ["value"],
  api: (context) => {
    const change = createChange(context);
    return {
      roving: createRovingFocus<PriorityState, { value: string }>(context, { slot: "item", key: "focused", orientation: () => "horizontal" }),
      reorder: createReorder<PriorityState>(context, {
        slot: "item",
        key: "value",
        draft: "moving",
        orientation: () => "grid",
        set: (value, details) => change("value", value, details),
        step: (commit) => glide(() => elements(context, "item"), commit),
      }),
    };
  },
  slots: (slot) => ({
    root: slot<object, { order: string[] }>({
      state: (state, { api }) => ({ order: api.reorder.order(state) }),
      attrs: (_state, { id }) => ({
        role: "listbox",
        "aria-roledescription": "sortable list",
        "aria-orientation": "horizontal",
        "aria-describedby": `${id}-help`,
      }),
    }),
    item: slot<{ value: string }>({
      props: { value: "string" },
      attrs: (state, part) => ({
        role: "option",
        "aria-roledescription": "sortable item",
        "aria-selected": part.api.reorder.moving(state, part.key) ? "true" : "false",
        tabindex: part.api.roving.tabIndex(state, part),
        "data-moving": part.api.reorder.moving(state, part.key) ? "" : undefined,
        "data-dragging": part.api.reorder.dragging(state, part.key) ? "" : undefined,
      }),
      on: {
        keydown: (event, { el, api, key }) => {
          if (!api.reorder.keydown(event, key) && el) api.roving.keydown(event, el);
        },
        pointerdown: (event, { api, key }) => api.reorder.pointerdown(event, key),
      },
      bind: (el, part) => {
        const cleanups = [part.api.roving.bind(el, part), part.api.reorder.bind(el, part)];
        return () => cleanups.forEach((cleanup) => cleanup?.());
      },
    }),
    help: slot({ attrs: (_state, { id }) => ({ id: `${id}-help`, hidden: "" }) }),
  }),
});
