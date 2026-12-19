<script lang="ts">
  import PageTitle from "../components/PageTitle.svelte";
  import { pageAt } from "../lib/pages";

  /** The address of a hand-written page, such as guide/dungeon */
  let { route }: { route: string } = $props();

  const page = $derived(pageAt(route));
</script>

{#if page}
  <page.component />
{:else}
  <PageTitle title="Not found" />
  <h1>No such guide page</h1>
{/if}
