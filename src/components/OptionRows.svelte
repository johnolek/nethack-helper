<script lang="ts">
  // One tier of the options list. Each row explains an option and sets it for the config lines.
  import type { OptionTier, OptionValue, SetControl } from "../data/option-notes";
  import { optionSettings, setOption, unsetOption } from "../lib/option-settings.svelte";
  import { chosenValues, OPTION_ROWS, optionText, type OptionRow } from "../lib/options";

  interface Props {
    tier: OptionTier;
  }

  let { tier }: Props = $props();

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

  function booleanTip(row: OptionRow, on: boolean): string {
    const line = `OPTIONS=${optionText(row, on)}`;
    return row.startsOn === on ? `${line}\nThe game starts this way.` : line;
  }

  function startsAt(values: OptionValue[], startValue: string): string {
    const value = values.find((candidate) => candidate.value === startValue);
    return value?.label ?? startValue;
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
            <button type="button" aria-pressed={optionSettings[name] === true} data-tip={booleanTip(row, true)} onclick={() => toggle(name, true)}>on</button>
            <button type="button" aria-pressed={optionSettings[name] === false} data-tip={booleanTip(row, false)} onclick={() => toggle(name, false)}>off</button>
          </span>
          {#if row.startsOn !== undefined}<small>starts {row.startsOn ? "on" : "off"}</small>{/if}
        {:else if control.kind === "switch"}
          <span class="seg">
            <button type="button" aria-pressed={optionSettings[name] === true} data-tip={`OPTIONS=${name}`} onclick={() => toggle(name, true)}>on</button>
          </span>
        {:else if control.kind === "choice"}
          <span class="seg">
            {#each control.values as value}
              <button type="button" aria-pressed={optionSettings[name] === value.value} data-tip={value.tip} onclick={() => toggle(name, value.value)}
                >{value.label ?? value.value}</button
              >
            {/each}
          </span>
          {#if control.default !== undefined}<small>starts at {startsAt(control.values, control.default)}</small>{/if}
        {:else if control.kind === "set"}
          {@const chosen = chosenValues(control, optionSettings[name])}
          <span class="seg">
            {#each control.values as value}
              <button type="button" aria-pressed={chosen.includes(value.value)} data-tip={value.tip} onclick={() => toggleInSet(name, control, value.value)}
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
  .what small, .set small { font-size: 0.78rem; }
  .menu-line { flex-basis: 100%; }
  .set { display: flex; flex-wrap: wrap; align-items: center; gap: 0.3rem 0.7rem; }
  /* a long row of values wraps, so each button keeps all four borders */
  .seg { flex-wrap: wrap; gap: 0.25rem; }
  .seg button { padding: 0.15rem 0.6rem; cursor: pointer; }
  .seg button + button { border-left: 1px solid var(--rule-hi); }
  .seg button + button:hover { border-color: var(--hi); }
  .seg button + button[aria-pressed="true"] { border-color: var(--sel-bg); }
  input { width: 100%; max-width: 20rem; padding: 0.15rem 0.5rem; cursor: text; }
  @media (max-width: 44rem) {
    .option { grid-template-columns: minmax(0, 1fr); }
  }
</style>
