<script lang="ts">
  import BucText from "./BucText.svelte";

  let { facts }: { facts: string[] } = $props();
</script>

<ul class="facts">
  {#each facts as fact}
    <li><BucText text={fact} /></li>
  {/each}
</ul>
