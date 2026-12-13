<script lang="ts">
  import { useRegisterSW } from "virtual:pwa-register/svelte";
  import Notice from "./Notice.svelte";

  const { needRefresh, updateServiceWorker } = useRegisterSW();

  let reloading = $state(false);

  function reload() {
    reloading = true;
    // vite-plugin-pwa reloads the page when workbox reports that the new service worker took control
    updateServiceWorker();
  }
</script>

{#if $needRefresh}
  <Notice>
    <span>New version available</span>
    <button type="button" disabled={reloading} onclick={reload}>{reloading ? "Reloading…" : "Reload"}</button>
  </Notice>
{/if}
