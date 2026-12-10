<script lang="ts">
  import { tick } from "svelte";
  import PageTitle from "../components/PageTitle.svelte";
  import RoleSelect, { roleName } from "../components/RoleSelect.svelte";
  import RunView from "../components/RunView.svelte";
  import { noteCountText, RUN_STATUSES, runsStore, type Run } from "../lib/runs.svelte";

  let newName = $state("");
  let newRole = $state("");
  let exchange = $state("");
  let backupMessage = $state("");
  let exchangeBox: HTMLTextAreaElement;
  let runSection: HTMLElement;

  const activeRun = $derived(runsStore.activeRun);
  const newestFirst = $derived([...runsStore.runs].reverse());

  async function startRun(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    runsStore.start(newName.trim(), newRole);
    newName = "";
    newRole = "";
    // the new run's note form is on screen once Svelte has drawn it
    await tick();
    runSection.querySelector<HTMLTextAreaElement>(".note-form textarea")?.focus();
  }

  function runSummary(run: Run): string {
    const status = (RUN_STATUSES[run.status] ?? run.status).toLowerCase();
    return `${roleName(run.role) ?? "No role"}, ${status}, ${noteCountText(run)}`;
  }

  async function exportRuns(): Promise<void> {
    exchange = runsStore.exported();
    backupMessage = "Exported below. Copy it somewhere safe.";
    await tick();
    exchangeBox.select();
  }

  function importRuns(): void {
    try {
      const imported = runsStore.parseExport(exchange);
      if (!window.confirm(`Replace all ${runsStore.runs.length} runs in this browser with the ${imported.runs.length} you pasted?`)) return;
      runsStore.replaceAll(imported);
      exchange = "";
      backupMessage = "";
    } catch (error) {
      backupMessage = `That is not exported runs: ${(error as Error).message}.`;
    }
  }
</script>

<PageTitle title="Runs" />
<h1><span class="g c-yellow" aria-hidden="true">&lt;</span>Runs</h1>
<p class="intro">Notes for each character you play. Saved in this browser only.</p>
<div class="wide">
  <div class="runs">
    <div class="runs-side">
      <form class="newrun" onsubmit={startRun}>
        <h2>Start a run</h2>
        <input type="text" placeholder="Name, e.g. Valkyrie #1" aria-label="New run name" bind:value={newName} />
        <div class="row">
          <RoleSelect label="Role of the new run" bind:value={newRole} />
          <button class="btn" type="submit">Start run</button>
        </div>
      </form>
      {#if runsStore.runs.length}<h2>Your runs</h2>{/if}
      <ul class="runlist">
        {#each newestFirst as run (run)}
          <li>
            <button type="button" aria-current={run === activeRun ? "true" : undefined} onclick={() => runsStore.show(run)}
              ><span class="rn">{run.name}</span><span class="rm">{runSummary(run)}</span></button
            >
          </li>
        {/each}
      </ul>
    </div>
    <section class="run" aria-label={activeRun ? activeRun.name : "No run selected"} bind:this={runSection}>
      {#if activeRun}
        {#key activeRun}
          <RunView run={activeRun} />
        {/key}
      {:else}
        <p class="empty">No run selected.</p>
      {/if}
    </section>
  </div>
  <details class="backup">
    <summary>Back up or move your runs</summary>
    <p>Export copies every run as text. Paste it into Import in another browser.</p>
    <div class="filterbar">
      <button class="btn" type="button" onclick={exportRuns}>Export</button>
      <button class="btn" type="button" onclick={importRuns}>Import</button>
      <span class="mute" role="status">{backupMessage}</span>
    </div>
    <textarea aria-label="Saved runs" placeholder="Paste exported runs here, then press Import." bind:value={exchange} bind:this={exchangeBox}></textarea>
  </details>
</div>

<style>
  .runs { display: grid; grid-template-columns: 15rem minmax(0, 1fr); gap: 2.4rem; align-items: start; margin-top: 0.6rem; }
  .runs-side h2 { font-size: 0.86rem; margin: 0 0 0.5rem; }
  .newrun { display: grid; gap: 0.45rem; margin-bottom: 1.8rem; }
  .newrun .row { display: flex; gap: 0.45rem; }
  .newrun .row :global(select) { flex: 1; min-width: 0; }
  .runlist { list-style: none; padding: 0; margin: 0; border-top: 1px solid var(--rule); font-family: var(--mono); }
  .runlist li { margin: 0; border-bottom: 1px solid var(--rule); }
  .runlist button { display: block; width: 100%; text-align: left; background: none; border: 0; padding: 0.4rem 0.5rem; cursor: pointer; }
  .runlist button:hover .rn { text-decoration: underline; }
  .runlist button[aria-current="true"] { background: var(--sel-bg); color: var(--sel-ink); }
  .runlist button[aria-current="true"] .rn, .runlist button[aria-current="true"] .rm { color: inherit; }
  .runlist .rn { display: block; color: var(--hi); font-weight: 700; }
  .runlist .rm { display: block; color: var(--mute); font-size: 0.78rem; }
  .backup { margin-top: 3rem; border-top: 1px solid var(--rule); padding-top: 0.9rem; max-width: 42rem; }
  .backup summary { cursor: pointer; font: 0.86rem var(--mono); color: var(--mute); }
  .backup textarea { min-height: 6rem; font-family: var(--mono); font-size: 0.8rem; }

  @media (max-width: 820px) {
    .runs { grid-template-columns: 1fr; gap: 1.2rem; }
  }
</style>
