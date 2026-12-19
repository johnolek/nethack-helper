<script lang="ts">
  // The list of a long page's sections, above its text
  import { pageContents } from "../lib/page-contents.svelte";
  import { sectionAddress } from "../lib/page-dom";
</script>

{#if pageContents.entries.length}
  <nav class="toc" aria-label="On this page">
    {#each pageContents.entries as entry}
      <a href={sectionAddress(pageContents.base, entry.id)} class={{ sub: entry.sub }}>{entry.text}</a>
    {/each}
  </nav>
{/if}

<style>
  .toc { font: 0.84rem/1.7 var(--mono); columns: 2; column-gap: 2rem; margin: 0 0 1.6rem; max-width: 42rem; }
  .toc a { display: block; break-inside: avoid; text-decoration: none; }
  .toc a::before { content: "- "; color: var(--mute); }
  .toc a.sub { padding-left: 2ch; }
  .toc a:hover { text-decoration: underline; }

  @media (max-width: 820px) {
    .toc { columns: 1; }
  }
</style>
