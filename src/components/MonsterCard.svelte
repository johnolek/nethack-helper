<script lang="ts">
  // A monster's card: the game's own data and what its attacks do.
  // The small card is a link to the monster's page and leaves out the list of attacks.
  import { attackEffect, attackEffectColor, attackLineName, attackLines, attackNotes } from "../lib/monster-attacks";
  import { cardEffects, damageAverageText, damageLabel, damageTip, effectTip, frequencyTip, hpAverageText, hpLabel, hpTip, levelTip, smallCardEffects, smallCardLabel, symbolTip } from "../lib/monster-card";
  import { cardBadges, elberethText, portraitBadges, resistBadges, frequencyWord, groupsAndPlaces, ignoresElbereth, isRandomlyGenerated, rarityColor, smallCardBadges, statBars, type Badge } from "../lib/monster-traits";
  import { dangerLines } from "../lib/monster-dangers";
  import { isEmbedded } from "../lib/embedded";
  import { colorClass, displayName, monsterHref, symbolText, type Attack, type Monster } from "../lib/monsters";
  import { capitalize } from "../lib/text";
  import Icon from "./Icon.svelte";
  import Tile from "./Tile.svelte";

  interface Props {
    monster: Monster;
    small?: boolean;
  }

  let { monster, small = false }: Props = $props();

  // A name longer than this is cut off, so the whole of it goes in a tooltip
  const LONGEST_NAME = 20;
  const LONGEST_SMALL_NAME = 13;
  const FREQUENCY_STEPS = [1, 2, 3, 4, 5];
  // Whole multiples of the sheet's 64px tiles keep the pixels square
  const ART_SIZE = 192;
  const FRAMED_ART_SIZE = 128;

  const name = $derived(displayName(monster));
  const effects = $derived(small ? smallCardEffects(monster) : cardEffects(monster));
  const badges = $derived(small ? smallCardBadges(monster) : cardBadges(monster));
  const scaredByElbereth = $derived(!ignoresElbereth(monster));
  const lines = $derived(attackLines(monster));
  const resists = $derived(resistBadges(monster));
  const portrait = $derived(portraitBadges(monster));
  const dangers = $derived(dangerLines(monster));
  const groupsAndPlacesText = $derived(groupsAndPlaces(monster).map((words) => `, ${words}`).join(""));
  // A part with a tooltip is a button on the full card, so the keyboard reaches the tooltip.
  // The small card is one link, and a link cannot hold buttons.
  const tipTag = $derived(small ? "span" : "button");
  const tipType = $derived(small ? undefined : "button");

  function effectColorClass(attack: Attack): string {
    const color = attackEffectColor(attack);
    return color ? `c-${color}` : "";
  }
</script>

{#snippet effectIcons()}
  {#if effects.length}
    <span class="mc-effects">
      {#each effects as found}
        <svelte:element this={tipTag} type={tipType} class={["mc-effect", `b-${found.effect.color}`, { passive: found.passive }]} data-tip={effectTip(found)}
          ><Icon name={found.effect.icon} /><span class="visually-hidden">{found.effect.label}</span></svelte:element
        >
      {/each}
    </span>
  {/if}
{/snippet}

{#snippet damageAndHp()}
  <svelte:element this={tipTag} type={tipType} data-tip={damageTip(monster)}
    ><Icon name="sword" /><b>{damageAverageText(monster)}</b><small>{damageLabel(monster)}</small></svelte:element
  >
  <svelte:element this={tipTag} type={tipType} data-tip={hpTip(monster)}
    ><Icon name="heart" /><b>{hpAverageText(monster)}</b><small>{hpLabel(monster)}</small></svelte:element
  >
{/snippet}

{#snippet bars()}
  {#each statBars(monster) as bar}
    <svelte:element this={tipTag} type={tipType} class="mc-bar" data-tip={bar.tip}
      ><Icon name={bar.icon} /><span class="mc-bar-label">{bar.label}</span><span class="mc-bar-value">{bar.value}</span
      ><span class="mc-bar-track"
        ><span class="mc-bar-fill b-{bar.color}" style:width="{bar.fill * 100}%"></span
        >{#if bar.mark !== undefined}<span class="mc-bar-mark" style:left="{bar.mark * 100}%"></span>{/if}</span
      ></svelte:element
    >
  {/each}
{/snippet}

{#snippet resistIcons()}
  {#each resists as resist}
    <svelte:element this={tipTag} type={tipType} class="mresist b-{resist.color}" data-tip="Not affected by {resist.name}."
      ><Icon name={resist.icon} /><span class="visually-hidden">resists {resist.name}</span></svelte:element
    >
  {/each}
{/snippet}

{#snippet badgeRow(shown: Badge[])}
  {#if shown.length || (small && resists.length)}
    <span class="mc-badges">
      {#if small}{@render resistIcons()}{/if}
      {#each shown as badge}
        <svelte:element this={tipTag} type={tipType} class={["mbadge", `b-${badge.color}`, { passive: badge.outlined }]} data-tip={badge.tip}
          >{badge.label}</svelte:element
        >
      {/each}
    </span>
  {/if}
{/snippet}

{#if small}
  <a class="mcard mini" href={monsterHref(monster)} aria-label={smallCardLabel(monster)}>
    <span class="mc-head">
      <span class="mc-name" data-tip={name.length > LONGEST_SMALL_NAME ? name : undefined}>{name}</span>
      <span class="mc-level-row"><span class="mc-lvl" data-tip={levelTip(monster)}>{monster.level}</span>{@render effectIcons()}</span>
    </span>
    <span class="mc-art"><Tile tile={monster.tile} size={64} /></span>
    <span class="mc-damage-hp">
      <span class="mc-sym {colorClass(monster.color)}" data-tip="{capitalize(monster.kind)}. {symbolTip(monster)}">{symbolText(monster.symbol)}</span>
      {@render damageAndHp()}
    </span>
    <span class="mc-stats">{@render bars()}</span>
    {@render badgeRow(badges)}
  </a>
{:else}
  <article class="mcard" aria-label="Card: {name}">
    <header class="mc-head">
      <h2 class="mc-name" data-tip={name.length > LONGEST_NAME ? name : undefined}>{name}</h2>
      <div class="mc-level-row">
        <button type="button" class="mc-lvl" data-tip={levelTip(monster)} aria-label="Level {monster.level}">{monster.level}</button>
        {@render effectIcons()}
      </div>
    </header>
    {#if dangers.length}
      <ul class="mc-dangers" aria-label="Dangers">
        {#each dangers as danger}<li class="c-{danger.color}"><Icon name={danger.icon} /><span>{danger.text}</span></li>{/each}
      </ul>
    {/if}
    <div class="mc-art dark-screen">
      <div class="mc-portrait"><Tile tile={monster.tile} size={isEmbedded() ? FRAMED_ART_SIZE : ART_SIZE} label={capitalize(monster.name)} /></div>
      <div class="mc-traits">
        {@render resistIcons()}
        {#each portrait as badge}
          {#if badge.icon}
            <button type="button" class="mc-trait c-{badge.color}" data-tip={badge.tip}><Icon name={badge.icon} /><span class="visually-hidden">{badge.label}</span></button>
          {:else}
            <button type="button" class={["mbadge", `b-${badge.color}`, { passive: badge.outlined }]} data-tip={badge.tip}>{badge.label}</button>
          {/if}
        {/each}
      </div>
    </div>
    <div class="mc-type">
      <span>{capitalize(monster.kind)}</span>
      <button type="button" class="mc-sym {colorClass(monster.color)}" data-tip={symbolTip(monster)} aria-label="Map symbol {monster.symbol}">{symbolText(monster.symbol)}</button>
    </div>
    <div class="mc-damage-hp">{@render damageAndHp()}</div>
    <ul class="mc-attacks" aria-label="Attacks">
      {#each lines as line}
        <li>
          <b>{attackLineName(line)}{attackEffect(line.attack) ? ":" : ""}</b>
          {#if attackEffect(line.attack)}<span class={effectColorClass(line.attack)}>{attackEffect(line.attack)}</span>{/if}
          {#each attackNotes(line.attack) as note}<small>{note}</small>{/each}
        </li>
      {:else}
        <li>It has no attacks.</li>
      {/each}
    </ul>
    <div class="mc-stats">
      {@render bars()}
      <div class="mc-elbereth"><Icon name="writing-sign" /><b class={scaredByElbereth ? "c-green" : "c-red"}>{elberethText(monster)}</b></div>
      <button type="button" class="mc-gen b-{rarityColor(monster)}" data-tip={frequencyTip(monster)}
        >{#if isRandomlyGenerated(monster)}<span class="mc-pips" aria-hidden="true"
            >{#each FREQUENCY_STEPS as step}<span class={{ on: step <= monster.frequency }}></span>{/each}</span
          >{/if}<b>{frequencyWord(monster)}</b>{groupsAndPlacesText}</button
      >
    </div>
    {@render badgeRow(badges)}
  </article>
{/if}

<style>
  /* A part with a tooltip is a button that looks like the text around it.
     The color classes set its color, so this rule leaves color alone.
     :where() keeps the :not() from outranking the class rules below. */
  :where(button:not(.mbadge)) { font: inherit; background: none; border: 0; border-radius: 0; padding: 0; text-align: inherit; }
  .mcard {
    display: flex; flex-direction: column; width: 23rem; max-width: 100%;
    border: 1px solid var(--rule-hi); background: var(--bg); color: var(--ink); font-family: var(--mono);
  }
  .mc-head { display: grid; gap: 0.35rem; padding: 0.45rem 0.55rem 0.45rem 0.7rem; border-bottom: 1px solid var(--rule); }
  .mc-name { min-width: 0; font: 700 1.05rem/1.25 var(--mono); color: var(--hi); margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .mc-lvl {
    flex: none; display: grid; place-items: center; width: 1.95rem; height: 1.95rem;
    border: 1.5px solid var(--hi); border-radius: 50%; font: 700 0.92rem var(--mono); color: var(--hi);
  }
  .mc-art { display: grid; place-items: center; height: 13.5rem; background: #000; border-bottom: 1px solid var(--rule); }
  article > .mc-art { display: flex; flex-direction: column; height: auto; min-height: 13.5rem; }
  :global(:root.embedded) article > .mc-art { min-height: 9.5rem; }
  .mc-portrait { flex: 1; display: grid; place-items: center; padding: 0.4rem 0; }
  .mc-traits { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0.3rem; padding: 0 0.55rem 0.5rem 0.7rem; }
  .mc-trait { display: grid; place-items: center; width: 1.5rem; height: 1.5rem; padding: 0.15rem; }
  .mc-trait :global(.ic) { width: 100%; height: 100%; }
  .mc-type { display: flex; align-items: center; justify-content: space-between; gap: 0.6rem; padding: 0.3rem 0.55rem 0.3rem 0.7rem; border-bottom: 1px solid var(--rule); font-size: 0.86rem; }
  .mc-type > span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .mc-sym { flex: none; display: grid; place-items: center; width: 1.6rem; height: 1.6rem; background: #000; border: 1px solid var(--rule-hi); font-weight: 700; font-size: 1.05rem; }
  :global(:root[data-theme="light"]) .mc-sym { background: #fff; }
  .mc-dangers { list-style: none; margin: 0; padding: 0.4rem 0.7rem; border-bottom: 1px solid var(--rule); font: 700 0.82rem/1.35 var(--mono); }
  .mc-dangers li { display: flex; align-items: start; gap: 0.5rem; margin: 0; }
  .mc-dangers li + li { margin-top: 0.3rem; }
  .mc-dangers :global(.ic) { width: 1.1rem; height: 1.1rem; }
  .mc-level-row { display: flex; align-items: center; gap: 0.5rem; }
  .mc-effects { display: flex; flex-wrap: wrap; gap: 0.25rem; }
  .mc-effect { display: grid; place-items: center; width: 1.5rem; height: 1.5rem; padding: 0.2rem; background: var(--b); color: var(--bg); }
  .mc-effect :global(.ic) { width: 100%; height: 100%; }
  .mc-effect.passive { background: none; border: 1px solid var(--b); color: var(--b); }

  .mc-damage-hp { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid var(--rule); }
  .mc-damage-hp > * { display: grid; grid-template-columns: auto auto; column-gap: 0.55rem; align-items: center; justify-content: start; padding: 0.4rem 0.7rem; }
  .mc-damage-hp > * + * { border-left: 1px solid var(--rule); }
  .mc-damage-hp :global(.ic) { grid-row: 1 / 3; width: 1.35rem; height: 1.35rem; color: var(--mute); }
  .mc-damage-hp b { font-size: 1.3rem; line-height: 1.15; color: var(--hi); white-space: nowrap; }
  .mc-damage-hp small { font-size: 0.7rem; color: var(--mute); }

  .mc-attacks { list-style: none; margin: 0; padding: 0.4rem 0.7rem; border-bottom: 1px solid var(--rule); font-size: 0.86rem; line-height: 1.45; }
  .mc-attacks li { margin: 0; display: flex; flex-wrap: wrap; column-gap: 1ch; }
  .mc-attacks li + li { margin-top: 0.3rem; }
  .mc-attacks b { color: var(--hi); }
  .mc-attacks small { flex-basis: 100%; font-size: 0.78rem; color: var(--mute); }

  .mc-stats { padding: 0.45rem 0.7rem; border-bottom: 1px solid var(--rule); font-size: 0.86rem; line-height: 1.55; }
  .mc-bar { display: flex; align-items: center; gap: 0.5rem; width: 100%; }
  .mc-bar > :global(.ic), .mc-elbereth :global(.ic) { color: var(--mute); }
  .mc-bar-label { flex: none; width: 5ch; }
  .mc-bar-value { flex: none; width: 4ch; text-align: right; color: var(--hi); }
  .mc-bar-track { flex: 1; position: relative; height: 1em; padding: 1px; border: 1px solid var(--rule-hi); }
  .mc-bar-fill { display: block; height: 100%; background: var(--b); }
  /* a mark the height of the track would not show on a filled bar */
  .mc-bar-mark { position: absolute; top: -3px; bottom: -3px; width: 1px; background: var(--hi); }
  .mc-elbereth { display: flex; align-items: center; gap: 0.5rem; width: 100%; margin-top: 0.25rem; color: var(--mute); }
  .mc-gen { display: flex; align-items: center; width: 100%; margin-top: 0.15rem; padding-left: 1.5rem; color: var(--mute); }
  .mc-gen b { color: var(--b); }
  .mc-pips { flex: none; display: flex; gap: 3px; margin-right: 1ch; }
  .mc-pips span { width: 0.85rem; height: 0.7rem; border: 1px solid var(--rule-hi); }
  .mc-pips .on { background: var(--b); border-color: var(--b); }

  article.mcard > :last-child { border-bottom: 0; }

  /* the attack icons are filled squares that use some of the same icons */
  .mresist { display: grid; place-items: center; width: 1.5rem; height: 1.5rem; padding: 0.2rem; border: 1px solid var(--b); color: var(--b); }
  .mresist :global(.ic) { width: 100%; height: 100%; }
  .mini .mresist { width: 0.95rem; height: 0.95rem; padding: 0.08rem; }

  /* badges on monster cards */
  .mc-badges { display: flex; flex-wrap: wrap; gap: 0.3rem; padding: 0.45rem 0.55rem 0.45rem 0.7rem; border-bottom: 1px solid var(--rule); }

  /* the small card in the grid */
  a.mcard.mini { width: auto; text-decoration: none; container-type: inline-size; }
  a.mcard.mini:hover { border-color: var(--hi); }
  a.mcard.mini:hover .mc-name { text-decoration: underline; }
  .mini .mc-head { gap: 0.2rem; padding: 0.25rem 0.3rem 0.25rem 0.5rem; }
  .mini .mc-name { font-size: 0.82rem; }
  .mini .mc-lvl { width: 1.45rem; height: 1.45rem; font-size: 0.74rem; border-width: 1px; }
  .mini .mc-art { height: 4.9rem; }
  .mini .mc-level-row { gap: 0.3rem; }
  .mini .mc-effects { gap: 0.15rem; }
  .mini .mc-effect { width: 1.1rem; height: 1.1rem; padding: 0.12rem; }
  .mini .mc-damage-hp { grid-template-columns: auto 1fr 1fr; }
  .mini .mc-damage-hp > * { column-gap: 0.3rem; padding: 0.2rem 0.3rem; }
  .mini .mc-damage-hp :global(.ic) { width: 0.85rem; height: 0.85rem; }
  .mini .mc-damage-hp b { font-size: 0.82rem; }
  .mini .mc-damage-hp small { font-size: 0.62rem; }
  @container (max-width: 12rem) {
    .mini .mc-damage-hp > * { grid-template-columns: auto; justify-content: center; padding: 0.2rem; text-align: center; }
    .mini .mc-sym { min-width: 1.5rem; }
    .mini .mc-damage-hp :global(.ic) { display: none; }
  }
  .mini .mc-sym { display: grid; grid-template-columns: auto; place-items: center; justify-content: center; width: auto; min-width: 1.9rem; height: auto; border: 0; background: none; font-size: 1rem; }
  .mini .mc-stats { padding: 0.25rem 0.3rem; border-bottom: 0; font-size: 0.66rem; line-height: 1.45; }
  .mini .mc-bar { gap: 0.3rem; }
  .mini .mc-bar :global(.ic) { width: 0.8rem; height: 0.8rem; }
  .mini .mc-badges { gap: 0.2rem; padding: 0.3rem; border-bottom: 0; border-top: 1px solid var(--rule); }
  .mini .mbadge { padding: 0 0.25rem; font-size: 0.62rem; }
</style>
