<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    placeholder: string;
    /** A table written out in full */
    children: Snippet;
  }

  let { placeholder, children }: Props = $props();

  let query = $state("");
  let wrap: HTMLElement;

  // The rows are plain markup, so they are hidden in place
  $effect(() => {
    const wanted = query.trim().toLowerCase();
    for (const row of wrap.querySelectorAll<HTMLTableRowElement>("tbody tr")) {
      row.hidden = !!wanted && !row.textContent.toLowerCase().includes(wanted);
    }
  });
</script>

<div class="filterbar"><input type="search" {placeholder} aria-label="Filter table" bind:value={query} /></div>
<div class="table-wrap" bind:this={wrap}>{@render children()}</div>
