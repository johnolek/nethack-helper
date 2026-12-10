<script lang="ts">
  import type { Snippet } from "svelte";
  import { tabSet } from "./Tabs.svelte";

  interface Props {
    name: string;
    children: Snippet;
  }

  let { name, children }: Props = $props();

  const tabs = tabSet();
  // svelte-ignore state_referenced_locally
  tabs.add(name);
</script>

<section data-tab={name} hidden={tabs.shown !== name}>{@render children()}</section>
