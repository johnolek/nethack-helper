<script lang="ts">
  // Text with each "blessed" in green, each "uncursed" in yellow and each "cursed" in red
  import { bucParts } from "../lib/text";

  let { text }: { text: string } = $props();
</script>

{#each bucParts(text) as part}{#if part.buc}<span class={part.buc}>{part.text}</span>{:else}{part.text}{/if}{/each}
