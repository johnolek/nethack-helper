<script lang="ts">
  // Adds a note to a run, or edits one in place when a note is given
  import { NOTE_TYPES, noteType, runsStore, type Run, type RunNote } from "../lib/runs.svelte";

  interface Props {
    run: Run;
    /** The note being edited */
    note?: RunNote;
    /** Called when an edit is saved or cancelled */
    ondone?: () => void;
  }

  let { run, note, ondone }: Props = $props();

  const FIRST_TYPE = "stash";

  // svelte-ignore state_referenced_locally
  let type = $state(note?.type ?? FIRST_TYPE);
  // svelte-ignore state_referenced_locally
  let where = $state(note?.where ?? "");
  // svelte-ignore state_referenced_locally
  let text = $state(note && note.type !== "prayer" ? note.text : "");
  // svelte-ignore state_referenced_locally
  let turn: number | null = $state(note?.type === "prayer" ? note.turn! : null);
  let typeSelect: HTMLSelectElement;
  let textBox: HTMLTextAreaElement;
  let turnBox: HTMLInputElement;

  const takesTurn = $derived(!!noteType(type).takesTurn);

  function save(event?: SubmitEvent): void {
    event?.preventDefault();
    if (takesTurn) {
      const prayedOn = Math.trunc(turn ?? 0);
      if (!(prayedOn > 0)) {
        turnBox.focus();
        return;
      }
      commit({ type, where: "", text: "", turn: prayedOn });
    } else {
      const written = text.trim();
      if (!written) {
        textBox.focus();
        return;
      }
      commit({ type, where: where.trim(), text: written });
    }
  }

  function commit(fields: { type: string; where: string; text: string; turn?: number }): void {
    if (note) {
      runsStore.editNote(note, fields);
      ondone?.();
      return;
    }
    runsStore.addNote(run, fields);
    type = FIRST_TYPE;
    where = "";
    text = "";
    turn = null;
    typeSelect.focus();
  }

  function saveOnCtrlEnter(event: KeyboardEvent): void {
    if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    save();
  }

  function focusFirstField(): void {
    (takesTurn ? turnBox : textBox).focus();
  }
</script>

<form class={["note-form", { editing: !!note }]} onsubmit={save}>
  <div class="row">
    <select aria-label="Kind of note" bind:value={type} bind:this={typeSelect} onchange={focusFirstField}>
      {#each NOTE_TYPES as noteKind}
        <option value={noteKind.key}>{noteKind.glyph}{"  "}{noteKind.title}</option>
      {/each}
    </select>
    <input type="text" placeholder="Where: Dlvl 3, Mines 2, Sokoban" aria-label="Where" hidden={takesTurn} bind:value={where} />
    <label class="turn" hidden={!takesTurn}
      >Prayed on turn<input type="number" min="1" step="1" inputmode="numeric" placeholder="Turn" aria-label="Turn you prayed on" bind:value={turn} bind:this={turnBox} /></label
    >
  </div>
  <textarea aria-label="Note" rows="3" placeholder={noteType(type).hint ?? ""} hidden={takesTurn} bind:value={text} bind:this={textBox} onkeydown={saveOnCtrlEnter}></textarea>
  <div class="row">
    <button class="btn" type="submit">{note ? "Save note" : "Add note"}</button>
    {#if note}
      <button class="btn" type="button" onclick={ondone}>Cancel</button>
    {:else}
      <span class="mute">Saved with the time you add it. Ctrl or ⌘ + Enter adds it too.</span>
    {/if}
  </div>
</form>

<style>
  .note-form { display: grid; gap: 0.45rem; margin: 1.1rem 0 1.4rem; }
  .note-form .row { display: flex; flex-wrap: wrap; gap: 0.5rem 0.8rem; align-items: center; }
  .note-form .row input[type="text"] { flex: 1; min-width: 12rem; }
  .note-form textarea { min-height: 4.6rem; }
  .note-form .mute { font: 0.8rem var(--mono); }
  .note-form.editing { margin: 0; }
  .note-form .turn { display: inline-flex; gap: 0.5rem; align-items: center; font: 0.86rem var(--mono); color: var(--mute); }
  .note-form .turn[hidden], .note-form [hidden] { display: none; }
</style>
