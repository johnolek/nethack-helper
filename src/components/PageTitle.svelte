<script lang="ts">
  /** The browser tab's title. The site's name alone when empty. */
  let { title }: { title: string } = $props();
</script>

<svelte:head>
  <title>{title ? `${title} – ` : ""}NetHack helper</title>
</svelte:head>
