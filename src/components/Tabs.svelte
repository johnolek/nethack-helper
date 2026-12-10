<script lang="ts" module>
  import { getContext, setContext } from "svelte";

  const KEY = Symbol("tabs");

  /** The panels of one set of tabs, and which is showing */
  class TabSet {
    names: string[] = $state([]);
    shown: string | null = $state(null);

    add(name: string): void {
      this.names.push(name);
      this.shown ??= name;
    }
  }

  export function tabSet(): TabSet {
    return getContext(KEY);
  }
</script>

<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    /** What the tabs choose between, for screen readers */
    label: string;
    /** TabPanel components */
    children: Snippet;
  }

  let { label, children }: Props = $props();

  const tabs = new TabSet();
  setContext(KEY, tabs);
</script>

<div class="tabbed">
  <div class="tabs" role="group" aria-label={label}>
    {#each tabs.names as name}
      <button type="button" aria-pressed={tabs.shown === name} onclick={() => (tabs.shown = name)}>{name}</button>
    {/each}
  </div>
  {@render children()}
</div>
