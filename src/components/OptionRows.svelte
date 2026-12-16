<script lang="ts">
  // One tier of the options list. Each row explains an option and sets it for the config lines.
  import type { LinesControl, OptionTier, OptionValue, SetControl } from "../data/option-notes";
  import { importedSettings, optionSettings, restoreImported, setOption, unsetOption } from "../lib/option-settings.svelte";
  import { chosenValues, configLines, OPTION_ROWS, typedLines, writeSameLines, type OptionRow, type TypedLine } from "../lib/options";

  interface Props {
    tier: OptionTier;
  }

  let { tier }: Props = $props();

  const STARTS_WITH = "The game starts with this.";

  /** Sets the option to the value, or leaves the option out when the value is the one already set */
  function toggle(name: string, value: boolean | string): void {
    if (optionSettings[name] === value) unsetOption(name);
    else setOption(name, value);
  }

  function toggleInSet(name: string, control: SetControl, value: string): void {
    const chosen = chosenValues(control, optionSettings[name]);
    const without = chosen.filter((other) => other !== value);
    const next = chosen.includes(value) ? without : [...chosen, value];
    setOption(name, next);
  }

  function typeValue(name: string, typed: string): void {
    if (typed.trim()) setOption(name, typed);
    else unsetOption(name);
  }

  function typedValue(name: string): string {
    const setting = optionSettings[name];
    return typeof setting === "string" ? setting : "";
  }

  /** The typed lines, followed by an empty one to type the next into unless one is already empty */
  function lineSlots(name: string, control: LinesControl): TypedLine[] {
    const typed = typedLines(optionSettings[name]);
    const hasEmpty = typed.some((typedLine) => !typedLine.text.trim());
    if (hasEmpty) return typed;
    const lastChoice = typed.at(-1)?.choice;
    const firstChoice = control.choices?.[0].value;
    return [...typed, { choice: lastChoice ?? firstChoice ?? "", text: "" }];
  }

  function changeLine(name: string, control: LinesControl, index: number, change: Partial<TypedLine>): void {
    const slots = lineSlots(name, control);
    const changed = slots.map((slot, slotIndex) => (slotIndex === index ? { ...slot, ...change } : slot));
    setOption(name, changed);
  }

  function removeLine(name: string, index: number): void {
    const kept = typedLines(optionSettings[name]).filter((_, lineIndex) => lineIndex !== index);
    if (kept.length > 0) setOption(name, kept);
    else unsetOption(name);
  }

  function booleanTip(row: OptionRow, on: boolean): string {
    const line = configLines(row, on)[0];
    return row.startsOn === on ? `${line}\n${STARTS_WITH}` : line;
  }

  function valueTip(value: OptionValue, starts: boolean): string {
    return starts ? `${value.tip}\n${STARTS_WITH}` : value.tip;
  }
</script>

<div class="options">
  {#each OPTION_ROWS[tier] as row (row.option.name)}
    {@const name = row.option.name}
    {@const control = row.control}
    <div class="option">
      <div class="what">
        <!-- the name takes keyboard focus so its tip can be read without a mouse -->
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <code tabindex="0" data-tip={row.tip}>{name}</code>
        {#if row.option.alias}<small>or {row.option.alias}</small>{/if}
        {#if row.option.description}<small class="menu-line">{row.option.description}</small>{/if}
      </div>
      <div class="set">
        {#if control.kind === "boolean"}
          <span class="seg">
            {#each [true, false] as on}
              <button type="button" class:starts={row.startsOn === on} aria-pressed={optionSettings[name] === on} data-tip={booleanTip(row, on)} onclick={() => toggle(name, on)}
                >{on ? "on" : "off"}</button
              >
            {/each}
          </span>
        {:else if control.kind === "switch"}
          <span class="seg">
            <button type="button" aria-pressed={optionSettings[name] === true} data-tip={configLines(row, true)[0]} onclick={() => toggle(name, true)}>on</button>
          </span>
        {:else if control.kind === "choice"}
          <span class="seg">
            {#each control.values as value}
              {@const starts = control.default === value.value}
              <button type="button" class:starts aria-pressed={optionSettings[name] === value.value} data-tip={valueTip(value, starts)} onclick={() => toggle(name, value.value)}
                >{value.label ?? value.value}</button
              >
            {/each}
          </span>
        {:else if control.kind === "set"}
          {@const chosen = chosenValues(control, optionSettings[name])}
          <span class="seg">
            {#each control.values as value}
              {@const starts = control.defaults.includes(value.value)}
              <button type="button" class:starts aria-pressed={chosen.includes(value.value)} data-tip={valueTip(value, starts)} onclick={() => toggleInSet(name, control, value.value)}
                >{value.label ?? value.value}</button
              >
            {/each}
          </span>
        {:else if control.kind === "text"}
          <input
            type="text"
            spellcheck="false"
            autocapitalize="off"
            aria-label={name}
            data-tip={row.tip}
            placeholder={control.placeholder}
            value={typedValue(name)}
            oninput={(event) => typeValue(name, event.currentTarget.value)}
          />
        {:else if control.kind === "lines"}
          {@const typedCount = typedLines(optionSettings[name]).length}
          <div class="typed-lines">
            {#each lineSlots(name, control) as slot, index}
              <div class="typed-line">
                {#if control.choices}
                  <span class="seg">
                    {#each control.choices as choice}
                      <button type="button" aria-pressed={slot.choice === choice.value} data-tip={choice.tip} onclick={() => changeLine(name, control, index, { choice: choice.value })}
                        >{choice.label ?? choice.value}</button
                      >
                    {/each}
                  </span>
                {/if}
                <input
                  type="text"
                  spellcheck="false"
                  autocapitalize="off"
                  aria-label="{name} {index + 1}"
                  data-tip={row.tip}
                  placeholder={control.placeholder}
                  value={slot.text}
                  oninput={(event) => changeLine(name, control, index, { text: event.currentTarget.value })}
                />
                {#if index < typedCount}
                  <button type="button" class="x" aria-label="Remove {name} {index + 1}" data-tip="Remove this line" onclick={() => removeLine(name, index)}>x</button>
                {/if}
              </div>
            {/each}
          </div>
        {/if}
        {#if importedSettings[name] === undefined}
          {#if optionSettings[name] !== undefined}
            <button type="button" class="reset" data-tip="Revert to the default setting. The option will not show up in your config." onclick={() => unsetOption(name)}>reset</button>
          {/if}
        {:else if writeSameLines(row, optionSettings[name], importedSettings[name])}
          <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
          <small class="imported" tabindex="0" data-tip={configLines(row, importedSettings[name]).join("\n")}>imported</small>
          <button type="button" class="reset" data-tip="Revert to the default setting. The option will not show up in your config." onclick={() => unsetOption(name)}>reset</button>
        {:else}
          <button type="button" class="reset" data-tip="Restore the imported setting" onclick={() => restoreImported(name)}>revert</button>
        {/if}
      </div>
    </div>
  {/each}
</div>

<style>
  .options { border-top: 1px solid var(--rule); font-family: var(--mono); }
  .option {
    display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 0.3rem 1rem; align-items: center;
    padding: 0.45rem 0; border-bottom: 1px solid var(--rule);
  }
  .what { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 0.7rem; }
  .what code { font-size: 0.88rem; }
  .what small { font-size: 0.78rem; }
  .menu-line { flex-basis: 100%; }
  .set { display: flex; flex-wrap: wrap; align-items: center; gap: 0.3rem 0.7rem; }
  /* a long row of values wraps, so each button keeps all four borders */
  .seg { flex-wrap: wrap; gap: 0.25rem; }
  .seg button { padding: 0.15rem 0.6rem; cursor: pointer; }
  .seg button + button { border-left: 1px solid var(--rule-hi); }
  .seg button + button:hover { border-color: var(--hi); }
  .seg button + button[aria-pressed="true"] { border-color: var(--sel-bg); }
  /* the value the game starts with keeps its green border whether or not it is pressed */
  .seg button.starts, .seg button.starts[aria-pressed="true"] { border-color: var(--c-green); }
  .seg button.starts:not([aria-pressed="true"]) { color: var(--c-green); }
  input { width: 100%; max-width: 20rem; padding: 0.15rem 0.5rem; cursor: text; }
  .typed-lines { display: grid; gap: 0.25rem; flex: 1 1 100%; }
  .typed-line { display: flex; align-items: center; gap: 0.4rem; }
  .typed-line .seg { flex-wrap: nowrap; }
  .typed-line input { flex: 1 1 8rem; min-width: 0; }
  .reset { background: none; border: 0; padding: 0; color: var(--mute); font-size: 0.78rem; text-decoration: underline; cursor: pointer; }
  .reset:hover { color: var(--hi); }
  .imported { color: var(--c-cyan); font-size: 0.78rem; }
  @media (max-width: 44rem) {
    .option { grid-template-columns: minmax(0, 1fr); }
  }
</style>
