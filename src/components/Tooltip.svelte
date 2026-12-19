<script lang="ts">
  // Any element with a data-tip attribute shows that text on hover and on keyboard focus.
  // One tooltip serves the whole page.
  import { tick } from "svelte";
  import BucText from "./BucText.svelte";

  const GAP_PX = 6;
  const EDGE_PX = 8;

  let tip: HTMLElement;
  let text = $state("");
  let shown = $state(false);
  let left = $state(0);
  let top = $state(0);
  let target: Element | null = null;

  function tipTarget(event: Event): Element | null {
    return event.target instanceof Element ? event.target.closest("[data-tip]") : null;
  }

  async function show(element: Element): Promise<void> {
    target?.removeAttribute("aria-describedby");
    target = element;
    text = element.getAttribute("data-tip") ?? "";
    shown = true;
    if (element.matches(":focus-visible") || (element as HTMLElement).tabIndex >= 0) element.setAttribute("aria-describedby", "tip");
    // the tooltip has to hold its new text before it can be measured
    await tick();
    if (target !== element) return;
    const box = element.getBoundingClientRect();
    const centered = box.left + box.width / 2 - tip.offsetWidth / 2;
    left = Math.max(EDGE_PX, Math.min(window.innerWidth - tip.offsetWidth - EDGE_PX, centered));
    const below = box.bottom + GAP_PX;
    const fitsBelow = below + tip.offsetHeight <= window.innerHeight - EDGE_PX;
    top = Math.max(EDGE_PX, fitsBelow ? below : box.top - tip.offsetHeight - GAP_PX);
  }

  function hide(): void {
    shown = false;
    target?.removeAttribute("aria-describedby");
    target = null;
  }

  function onpointerover(event: PointerEvent): void {
    const element = tipTarget(event);
    if (element === target) return;
    if (!element) {
      hide();
      return;
    }
    show(element);
  }

  function onfocusin(event: FocusEvent): void {
    const element = tipTarget(event);
    if (element) show(element);
    else hide();
  }
</script>

<svelte:document {onpointerover} onpointerleave={hide} {onfocusin} onkeydown={(event) => event.key === "Escape" && hide()} />
<svelte:window onscroll={hide} onhashchange={hide} />

<div id="tip" role="tooltip" class:on={shown} style:left="{left}px" style:top="{top}px" bind:this={tip}><BucText {text} /></div>

<style>
  #tip {
    position: fixed; z-index: 50; max-width: 21rem; pointer-events: none;
    background: var(--bg); color: var(--hi); border: 1px solid var(--hi);
    font: 0.8rem/1.45 var(--mono); padding: 0.35rem 0.55rem; white-space: pre-line;
    visibility: hidden;
  }
  #tip.on { visibility: visible; }
  :global([data-tip]) { cursor: help; }
  :global(a[data-tip], a [data-tip]) { cursor: pointer; }
</style>
