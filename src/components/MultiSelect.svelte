<script lang="ts" module>
  export interface Option {
    value: string;
    label: string;
    /** Whether typed text finds the option. Text inside the label finds it unless given. */
    matches?: (typed: string) => boolean;
  }
</script>

<script lang="ts">
  // A text box that offers matching options as you type and keeps the ones you pick as removable chips
  import type { Snippet } from "svelte";

  interface Props {
    options: Option[];
    selected: string[];
    /** What is being chosen, for screen readers */
    label: string;
    placeholder: string;
    /** Orders the matches for typed text, highest first */
    rank?: (option: Option, typed: string) => number;
    /** Draws an option in the list and on its chip. Its label unless given. */
    optionContent?: Snippet<[Option]>;
  }

  let { options, selected = $bindable(), label, placeholder, rank, optionContent }: Props = $props();

  const listId = $props.id();
  let input: HTMLInputElement;
  let list: HTMLElement;
  let typed = $state("");
  let open = $state(false);
  let active = $state(0);

  const offered = $derived.by(() => {
    const matching = options.filter((option) => !typed || (option.matches ? option.matches(typed) : option.label.toLowerCase().includes(typed.toLowerCase())));
    if (typed && rank) matching.sort((a, b) => rank(b, typed) - rank(a, typed));
    return matching;
  });
  const chosen = $derived(selected.map((value) => options.find((option) => option.value === value)!));

  function toggle(value: string): void {
    selected = selected.includes(value) ? selected.filter((other) => other !== value) : [...selected, value];
    typed = "";
    active = 0;
  }

  function onkeydown(event: KeyboardEvent): void {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (open) active = Math.min(offered.length - 1, active + 1);
      else open = true;
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      active = Math.max(0, active - 1);
    } else if (event.key === "Enter") {
      if (!open || !offered[active]) return;
      event.preventDefault();
      toggle(offered[active].value);
    } else if (event.key === "Escape") {
      if (!open) return;
      // keeps Escape from also closing whatever the box sits in
      event.stopPropagation();
      open = false;
    } else if (event.key === "Backspace" && !typed && selected.length) {
      toggle(selected[selected.length - 1]);
    }
  }

  function focusInput(event: MouseEvent): void {
    const clicked = event.target as HTMLElement;
    if (clicked === event.currentTarget || clicked.classList.contains("ms-chips")) input.focus();
  }

  $effect(() => {
    if (open) list.children[active]?.scrollIntoView({ block: "nearest" });
  });
</script>

{#snippet content(option: Option)}
  {#if optionContent}{@render optionContent(option)}{:else}{option.label}{/if}
{/snippet}

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="ms" onclick={focusInput}>
  <ul class="ms-chips" aria-label="{label}, chosen">
    {#each chosen as option (option.value)}
      <li>
        <span>{@render content(option)}</span><button
          type="button"
          class="x"
          aria-label="Remove {option.label}"
          onclick={() => {
            toggle(option.value);
            input.focus();
          }}>×</button
        >
      </li>
    {/each}
  </ul>
  <input
    type="text"
    role="combobox"
    aria-expanded={open}
    aria-controls={listId}
    aria-autocomplete="list"
    aria-label={label}
    aria-activedescendant={open && offered.length ? `${listId}-${active}` : undefined}
    placeholder={selected.length ? "" : placeholder}
    autocomplete="off"
    bind:value={typed}
    bind:this={input}
    onfocus={() => (open = true)}
    onblur={() => (open = false)}
    oninput={() => {
      open = true;
      active = 0;
    }}
    {onkeydown}
  />
  <ul class="ms-list" role="listbox" id={listId} aria-label={label} hidden={!open} bind:this={list}>
    {#if open}
      {#each offered as option, index (option.value)}
        <!-- the press must not take focus from the text box, or the list closes before the click lands -->
        <li
          role="option"
          id="{listId}-{index}"
          aria-selected={selected.includes(option.value)}
          class:active={index === active}
          onmousedown={(event) => {
            event.preventDefault();
            toggle(option.value);
          }}
        >
          {@render content(option)}
        </li>
      {:else}
        <li class="none">Nothing matches</li>
      {/each}
    {/if}
  </ul>
</div>

<style>
  .ms {
    position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem;
    min-width: 19rem; max-width: 34rem; border: 1px solid var(--rule-hi); padding: 0.2rem 0.3rem; cursor: text;
  }
  .ms:focus-within { border-color: var(--ink); }
  .ms-chips { display: contents; list-style: none; }
  .ms-chips li { display: inline-flex; align-items: center; margin: 0; padding-left: 0.4rem; border: 1px solid var(--rule-hi); font: 0.8rem/1.5 var(--mono); }
  .ms input { border: 0; flex: 1; min-width: 9rem; padding: 0.15rem 0.2rem; outline: none; }
  .ms-list {
    position: absolute; z-index: 30; top: 100%; left: -1px; right: -1px; margin: 0; padding: 0.2rem 0; list-style: none;
    max-height: 19rem; overflow-y: auto; background: var(--bg); border: 1px solid var(--ink); font: 0.84rem/1.4 var(--mono);
  }
  .ms-list li { margin: 0; padding: 0.15rem 0.6rem; cursor: pointer; white-space: nowrap; }
  .ms-list li::before { content: "- "; color: var(--mute); }
  .ms-list li[aria-selected="true"]::before { content: "+ "; color: var(--cursor); }
  .ms-list li.active { background: var(--sel-bg); color: var(--sel-ink); }
  .ms-list li.active :global(.g), .ms-list li.active::before { color: inherit; }
  .ms-list li.none { color: var(--mute); cursor: default; }
  .ms-list li.none::before { content: none; }

  @media (max-width: 820px) {
    .ms { min-width: 0; width: 100%; }
  }
</style>
