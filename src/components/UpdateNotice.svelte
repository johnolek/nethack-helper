<script lang="ts">
  import { useRegisterSW } from "virtual:pwa-register/svelte";
  import Notice from "./Notice.svelte";

  const { needRefresh, updateServiceWorker } = useRegisterSW();
</script>

{#if $needRefresh}
  <Notice>
    <span>New version available</span>
    <button type="button" onclick={() => updateServiceWorker()}>Reload</button>
  </Notice>
{/if}
