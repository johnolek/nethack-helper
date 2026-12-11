<script lang="ts">
  import { IconShare2 } from "@tabler/icons-svelte-runes";
  import { loadSaved, saveValue } from "../lib/saved";
  import Notice from "./Notice.svelte";

  /** Chrome and Edge send this when the site can be installed. Safari never does */
  interface BeforeInstallPromptEvent extends Event {
    prompt(): Promise<unknown>;
  }

  const DISMISSED_KEY = "nethack-helper.install.dismissed";
  // Safari on iOS reports a home screen app through navigator.standalone only
  const installed = matchMedia("(display-mode: standalone)").matches || ("standalone" in navigator && navigator.standalone === true);
  // an iPad reports itself as a Mac with a touch screen
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  let dismissed = $state(loadSaved(DISMISSED_KEY, false));
  let installPrompt = $state<BeforeInstallPromptEvent | null>(null);

  function keepInstallPrompt(event: Event): void {
    // stops Chrome on Android showing its own install bar
    event.preventDefault();
    installPrompt = event as BeforeInstallPromptEvent;
  }

  function install(): void {
    const shown = installPrompt;
    // the browser allows one prompt() per event
    installPrompt = null;
    void shown?.prompt();
  }

  function dismiss(): void {
    dismissed = true;
    saveValue(DISMISSED_KEY, true);
  }
</script>

<svelte:window onbeforeinstallprompt={keepInstallPrompt} />

{#if !installed && !dismissed}
  {#if installPrompt}
    <Notice>
      <span>Install Pocket NetHack</span>
      <button type="button" onclick={install}>Install</button>
      <button type="button" class="quiet" onclick={dismiss}>Not now</button>
    </Notice>
  {:else if ios}
    <Notice>
      <span>Add Pocket NetHack to your Home Screen: tap <span class="share"><IconShare2 /> Share</span>, then Add to Home Screen</span>
      <button type="button" class="quiet" onclick={dismiss}>Not now</button>
    </Notice>
  {/if}
{/if}

<style>
  .share { white-space: nowrap; }
  .share :global(svg) { width: 1.1em; height: 1.1em; vertical-align: -0.2em; }
</style>
