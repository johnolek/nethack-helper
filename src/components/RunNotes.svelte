<script lang="ts">
  // A run's notes, newest first or grouped by dungeon level, filtered by kind and by text
  import { notesByPlace } from "../lib/run-places";
  import { NOTE_TYPES, noteText, noteType, runsStore, type Run, type RunNote } from "../lib/runs.svelte";
  import NoteForm from "./NoteForm.svelte";

  let { run }: { run: Run } = $props();

  let shownType = $state("");
  let query = $state("");
  let editing: RunNote | null = $state(null);

  const countByType = $derived(Object.fromEntries(NOTE_TYPES.map((type) => [type.key, run.notes.filter((note) => note.type === type.key).length])));
  // The kind being shown may lose its last note
  const type = $derived(countByType[shownType] ? shownType : "");
  const wanted = $derived(query.trim().toLowerCase());
  const newestFirst = $derived([...run.notes].reverse().filter((note) => (!type || note.type === type) && (!wanted || `${noteText(note)} ${note.where}`.toLowerCase().includes(wanted))));
  const byPlace = $derived(notesByPlace([...newestFirst].reverse()));

  function timeText(iso: string): string {
    const time = new Date(iso);
    const thisYear = time.getFullYear() === new Date().getFullYear();
    return time.toLocaleString(undefined, { month: "short", day: "numeric", year: thisYear ? undefined : "numeric", hour: "numeric", minute: "2-digit" });
  }

  function deleteNote(note: RunNote): void {
    if (window.confirm("Delete this note?")) runsStore.deleteNote(run, note);
  }
</script>

{#snippet noteItem(note: RunNote)}
  {#if editing === note}
    <li class="note"><NoteForm {run} {note} ondone={() => (editing = null)} /></li>
  {:else}
    {@const kind = noteType(note.type)}
    <li class="note t-{kind.key}">
      <div class="note-top">
        <span class="ntype c-{kind.color}"><span class="g" aria-hidden="true">{kind.glyph}</span>{kind.title}</span>
        {#if note.where && !runsStore.byLevel}<span class="where">{note.where}</span>{/if}
        {#if note.at}
          <time datetime={note.at} title={note.edited ? `Edited ${timeText(note.edited)}` : undefined}>{timeText(note.at)}</time>
        {:else}
          <span class="mute">Written before notes had times</span>
        {/if}
        <span class="note-act">
          <button class="x" type="button" onclick={() => (editing = note)}>Edit</button>
          <button class="x" type="button" onclick={() => deleteNote(note)}>Delete</button>
        </span>
      </div>
      <p class="note-text">{noteText(note)}</p>
    </li>
  {/if}
{/snippet}

<div class="notes">
  {#if !run.notes.length}
    <p class="empty">No notes yet for this run.</p>
  {:else}
    <div class="filterbar">
      <div class="note-filter" role="group" aria-label="Show notes of one kind">
        <button type="button" aria-pressed={!type} onclick={() => (shownType = "")}>All {run.notes.length}</button>
        {#each NOTE_TYPES.filter((kind) => countByType[kind.key]) as kind}
          <button type="button" aria-pressed={type === kind.key} onclick={() => (shownType = type === kind.key ? "" : kind.key)}
            ><span class="g c-{kind.color}" aria-hidden="true">{kind.glyph}</span>{kind.title} {countByType[kind.key]}</button
          >
        {/each}
      </div>
      <div class="seg" role="group" aria-label="Order of notes">
        <button type="button" aria-pressed={!runsStore.byLevel} onclick={() => runsStore.setByLevel(false)}>Newest first</button>
        <button type="button" aria-pressed={runsStore.byLevel} onclick={() => runsStore.setByLevel(true)}>By level</button>
      </div>
      <input type="search" placeholder="Search this run" aria-label="Search notes" bind:value={query} />
    </div>
    <div class="notes-out">
      {#if !newestFirst.length}
        <p class="empty">No notes match.</p>
      {:else if !runsStore.byLevel}
        <ol class="notelist">
          {#each newestFirst as note (note)}{@render noteItem(note)}{/each}
        </ol>
      {:else}
        {#each byPlace as { branch, levels }}
          <h3 class="branch no-id">{branch}</h3>
          <div class="levels">
            {#each levels as level}
              <section class="level">
                {#if level.label !== null}<h4>{level.label}</h4>{/if}
                <ol class="notelist">
                  {#each level.notes as note (note)}{@render noteItem(note)}{/each}
                </ol>
              </section>
            {/each}
          </div>
        {/each}
      {/if}
    </div>
  {/if}
</div>

<style>
  .note-filter { display: flex; flex-wrap: wrap; gap: 0.3rem; }
  .note-filter button { background: none; border: 1px solid var(--rule-hi); padding: 0.05rem 0.55rem; cursor: pointer; font-size: 0.8rem; display: inline-flex; gap: 0.5ch; }
  .note-filter button:hover { border-color: var(--hi); }
  .note-filter button[aria-pressed="true"] { background: var(--sel-bg); color: var(--sel-ink); border-color: var(--sel-bg); }
  .note-filter button[aria-pressed="true"] .g { color: inherit; }
  .notes .filterbar input[type="search"] { min-width: 11rem; margin-left: auto; }
  .notelist { list-style: none; padding: 0; margin: 0.4rem 0 0; }
  .notelist > li { margin: 0; padding: 0.6rem 0 0.7rem; border-bottom: 1px solid var(--rule); }
  .note-top { display: flex; flex-wrap: wrap; gap: 0.2rem 0.9rem; align-items: baseline; font: 0.8rem var(--mono); }
  .ntype { font-weight: 700; color: var(--hi); display: inline-flex; gap: 0.6ch; }
  .note-top .where { color: var(--hi); }
  .note-top time, .note-top .mute { color: var(--mute); }
  .note-act { margin-left: auto; display: inline-flex; gap: 0.2rem; }
  .note-act .x { font-size: 0.8rem; }
  .note-act .x:last-child:hover { color: var(--c-red); }
  .note-text { margin: 0.3rem 0 0; white-space: pre-wrap; max-width: 42rem; }
  .notelist .t-death .note-text { color: var(--mute); }
  h3.branch { margin: 1.8rem 0 0.2rem; padding: 0 0.5rem; background: var(--sel-bg); color: var(--sel-ink); font-size: 0.86rem; display: inline-block; }
  .level h4 { margin: 0.9rem 0 0; color: var(--hi); }
  .level .notelist { margin-top: 0; }
</style>
