<script lang="ts">
  // The frame of a hand-written page: its heading, an opening line, the list of its sections, then its text
  import type { Snippet } from "svelte";
  import Contents from "./Contents.svelte";
  import PageTitle from "./PageTitle.svelte";

  interface Props {
    title: string;
    /** The map symbol beside the heading, and its color */
    glyph: string;
    color: string;
    lead?: Snippet;
    children: Snippet;
  }

  let { title, glyph, color, lead, children }: Props = $props();
</script>

<PageTitle {title} />
<h1><span class="g c-{color}">{glyph}</span>{title}</h1>
{#if lead}<p class="intro">{@render lead()}</p>{/if}
<Contents />
<div class="prose">{@render children()}</div>
