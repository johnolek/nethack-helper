<script lang="ts">
  let { facts }: { facts: string[] } = $props();
</script>

<ul class="facts">
  {#each facts as fact}
    <li>{fact}</li>
  {/each}
</ul>
