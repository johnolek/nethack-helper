<script lang="ts">
  // The run being shown: its name, role and status, a form for a new note, then its notes
  import { lastPrayerTurn, noteCountText, RUN_STATUSES, runsStore, type Run } from "../lib/runs.svelte";
  import NoteForm from "./NoteForm.svelte";
  import RoleSelect from "./RoleSelect.svelte";
  import RunNotes from "./RunNotes.svelte";

  let { run }: { run: Run } = $props();

  const lastPrayer = $derived(lastPrayerTurn(run));

  function dayText(iso: string): string {
    return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  }

  function rename(event: Event & { currentTarget: HTMLInputElement }): void {
    run.name = event.currentTarget.value.trim() || run.name;
    event.currentTarget.value = run.name;
    runsStore.save();
  }

  function deleteRun(): void {
    if (window.confirm(`Delete the run "${run.name}" and its ${noteCountText(run)}? This cannot be undone.`)) runsStore.delete(run);
  }
</script>

<div class="run-head">
  <input type="text" class="run-name" value={run.name} aria-label="Run name" onchange={rename} />
  <div class="run-meta">
    <RoleSelect label="Role" bind:value={run.role} onchange={() => runsStore.save()} />
    <select aria-label="Status" bind:value={run.status} onchange={() => runsStore.save()}>
      {#each Object.entries(RUN_STATUSES) as [key, title]}
        <option value={key}>{title}</option>
      {/each}
    </select>
    {#if run.started}<span class="mute">Started {dayText(run.started)}</span>{/if}
    {#if lastPrayer !== null}<span class="last-prayer">Last prayed on turn {lastPrayer}</span>{/if}
    <button class="btn danger" type="button" onclick={deleteRun}>Delete run</button>
  </div>
</div>
<NoteForm {run} />
<RunNotes {run} />

<style>
  .run-head { display: grid; gap: 0.5rem; padding-bottom: 0.9rem; border-bottom: 1px solid var(--rule); }
  .run-name { font: 700 1.3rem var(--mono); color: var(--hi); border-color: transparent; padding: 0.1rem 0.3rem; margin-left: -0.3rem; width: 100%; }
  .run-name:hover, .run-name:focus { border-color: var(--rule-hi); }
  .run-meta { display: flex; flex-wrap: wrap; gap: 0.5rem 0.8rem; align-items: center; font-family: var(--mono); font-size: 0.86rem; }
  .run-meta .btn.danger { margin-left: auto; }
  .last-prayer { color: var(--hi); }

  @media (max-width: 820px) {
    .run-meta .btn.danger { margin-left: 0; }
  }
</style>
