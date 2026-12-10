<script lang="ts">
  // A monster's card: the game's own data, what its attacks do, and its encyclopedia text.
  // The small card is a link to the monster's page and leaves out the text.
  import { attackEffects, damageText } from "../lib/monster-attacks";
  import { damageLabel, damageTip, effectTip, frequencyTip, hpLabel, hpTip, levelTip, smallCardLabel, symbolTip } from "../lib/monster-card";
  import { hpText, startingHp } from "../lib/monster-hp";
  import { barColor, cardBadges, frequencyWord, groupsAndPlaces, ignoresElbereth, isRandomlyGenerated, rarityColor, smallCardBadges, statBars, type Badge } from "../lib/monster-traits";
  import { colorClass, displayName, encyclopediaText, monsterHref, symbolText, type Monster } from "../lib/monsters";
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

  const name = $derived(displayName(monster));
  const effects = $derived(attackEffects(monster));
  const badges = $derived(small ? smallCardBadges(monster) : cardBadges(monster));
  const scaredByElbereth = $derived(!ignoresElbereth(monster));
  const text = $derived(encyclopediaText(monster));
  const groupsAndPlacesText = $derived(groupsAndPlaces(monster).map((words) => `, ${words}`).join(""));
  // A part with a tooltip is a button on the full card, so the keyboard reaches the tooltip.
  // The small card is one link, and a link cannot hold buttons.
  const tipTag = $derived(small ? "span" : "button");
  const tipType = $derived(small ? undefined : "button");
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
    ><Icon name="sword" /><b>{damageText(monster)}</b><small>{damageLabel(monster)}</small></svelte:element
  >
  <svelte:element this={tipTag} type={tipType} data-tip={hpTip(monster)}
    ><Icon name="heart" /><b>{hpText(startingHp(monster))}</b><small>{hpLabel(monster)}</small></svelte:element
  >
{/snippet}

{#snippet bars()}
  {#each statBars(monster) as bar}
    <svelte:element this={tipTag} type={tipType} class="mc-bar" data-tip={bar.tip}
      ><Icon name={bar.icon} /><span class="mc-bar-label">{bar.label}</span><span class="mc-bar-value">{bar.value}</span
      ><span class="mc-bar-track"
        ><span class="mc-bar-fill b-{barColor(bar)}" style:width="{bar.fill * 100}%"></span
        >{#if bar.mark !== undefined}<span class="mc-bar-mark" style:left="{bar.mark * 100}%"></span>{/if}</span
      ></svelte:element
    >
  {/each}
{/snippet}

{#snippet badgeRow(shown: Badge[])}
  {#if shown.length}
    <span class="mc-badges">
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
      <span class="mc-lvl" data-tip={levelTip(monster)}>{monster.level}</span>
    </span>
    <span class="mc-art"><Tile tile={monster.tile} size={64} />{@render effectIcons()}</span>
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
      {@render effectIcons()}
      <button type="button" class="mc-lvl" data-tip={levelTip(monster)} aria-label="Level {monster.level}">{monster.level}</button>
    </header>
    <div class="mc-art"><Tile tile={monster.tile} size={192} label={capitalize(monster.name)} /></div>
    <div class="mc-type">
      <span>{capitalize(monster.kind)}</span>
      <button type="button" class="mc-sym {colorClass(monster.color)}" data-tip={symbolTip(monster)} aria-label="Map symbol {monster.symbol}">{symbolText(monster.symbol)}</button>
    </div>
    <div class="mc-damage-hp">{@render damageAndHp()}</div>
    <div class="mc-stats">
      {@render bars()}
      <button type="button" class="mc-elbereth" data-tip={scaredByElbereth ? "Elbereth scares it while you stand on the engraving." : "Elbereth does not scare it."}
        ><Icon name="writing-sign" />Elbereth<b class={scaredByElbereth ? "c-green" : "c-red"}>{scaredByElbereth ? "scares it" : "ignores it"}</b></button
      >
      <button type="button" class="mc-gen b-{rarityColor(monster)}" data-tip={frequencyTip(monster)}
        >{#if isRandomlyGenerated(monster)}<span class="mc-pips" aria-hidden="true"
            >{#each FREQUENCY_STEPS as step}<span class={{ on: step <= monster.frequency }}></span>{/each}</span
          >{/if}<b>{frequencyWord(monster)}</b>{groupsAndPlacesText}</button
      >
    </div>
    {@render badgeRow(badges)}
    <div class="mc-text">
      {#each text as paragraph}
        <p class={{ cite: paragraph.startsWith("— ") }}>{paragraph}</p>
      {:else}
        <p class="none">The game has no encyclopedia entry for this one.</p>
      {/each}
    </div>
  </article>
{/if}

<style>
  /* A part with a tooltip is a button that looks like the text around it.
     The color classes set its color, so this rule leaves color alone. */
  button { font: inherit; background: none; border: 0; border-radius: 0; padding: 0; text-align: inherit; }
  .mcard {
    display: flex; flex-direction: column; width: 23rem; max-width: 100%;
    border: 1px solid var(--rule-hi); background: var(--bg); color: var(--ink); font-family: var(--mono);
  }
  .mc-head { display: flex; align-items: center; justify-content: space-between; gap: 0.6rem; padding: 0.45rem 0.55rem 0.45rem 0.7rem; border-bottom: 1px solid var(--rule); }
  .mc-name { min-width: 0; font: 700 1.05rem/1.25 var(--mono); color: var(--hi); margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .mc-lvl {
    flex: none; display: grid; place-items: center; width: 1.95rem; height: 1.95rem;
    border: 1.5px solid var(--hi); border-radius: 50%; font: 700 0.92rem var(--mono); color: var(--hi);
  }
  .mc-art { display: grid; place-items: center; height: 13.5rem; background: #000; border-bottom: 1px solid var(--rule); }
  .mc-type { display: flex; align-items: center; justify-content: space-between; gap: 0.6rem; padding: 0.3rem 0.55rem 0.3rem 0.7rem; border-bottom: 1px solid var(--rule); font-size: 0.86rem; }
  .mc-type > span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .mc-sym { flex: none; display: grid; place-items: center; width: 1.6rem; height: 1.6rem; background: #000; border: 1px solid var(--rule-hi); font-weight: 700; font-size: 1.05rem; }
  :global(:root[data-theme="light"]) .mc-sym { background: #fff; }
  .mc-effects { display: flex; gap: 0.25rem; margin-left: auto; }
  .mc-effect { display: grid; place-items: center; width: 1.5rem; height: 1.5rem; padding: 0.2rem; background: var(--b); color: var(--bg); }
  .mc-effect :global(.ic) { width: 100%; height: 100%; }
  .mc-effect.passive { background: none; border: 1px solid var(--b); color: var(--b); }

  .mc-damage-hp { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid var(--rule); }
  .mc-damage-hp > * { display: grid; grid-template-columns: auto auto; column-gap: 0.55rem; align-items: center; justify-content: start; padding: 0.4rem 0.7rem; }
  .mc-damage-hp > * + * { border-left: 1px solid var(--rule); }
  .mc-damage-hp :global(.ic) { grid-row: 1 / 3; width: 1.35rem; height: 1.35rem; color: var(--mute); }
  .mc-damage-hp b { font-size: 1.3rem; line-height: 1.15; color: var(--hi); white-space: nowrap; }
  .mc-damage-hp small { font-size: 0.7rem; color: var(--mute); }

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
  .mc-text { padding: 0.55rem 0.8rem 0.7rem; font: 0.94rem/1.5 var(--serif); white-space: pre-line; flex: 1; }
  .mc-text p { margin: 0.45rem 0; }
  .mc-text .cite { text-align: right; font-style: italic; color: var(--mute); }
  .mc-text .none { color: var(--mute); }

  /* badges on monster cards */
  .mc-badges { display: flex; flex-wrap: wrap; gap: 0.3rem; padding: 0.45rem 0.55rem 0.45rem 0.7rem; border-bottom: 1px solid var(--rule); }
  .mbadge { --b: var(--ink); padding: 0 0.35rem; border: 1px solid var(--b); background: var(--b); color: var(--bg); font: 700 0.74rem/1.45 var(--mono); }
  .mbadge.passive { background: none; color: var(--b); }
  .b-red { --b: var(--c-red); } .b-magenta { --b: var(--c-magenta); } .b-green { --b: var(--c-green); } .b-yellow { --b: var(--c-yellow); }
  .b-cyan { --b: var(--c-cyan); } .b-white { --b: var(--c-white); } .b-blue { --b: var(--c-blue); } .b-gray { --b: var(--c-gray); }
  .b-bright-green { --b: var(--c-bright-green); } .b-bright-cyan { --b: var(--c-bright-cyan); }

  /* the small card in the grid */
  a.mcard.mini { width: auto; text-decoration: none; container-type: inline-size; }
  a.mcard.mini:hover { border-color: var(--hi); }
  a.mcard.mini:hover .mc-name { text-decoration: underline; }
  .mini .mc-head { padding: 0.25rem 0.3rem 0.25rem 0.5rem; }
  .mini .mc-name { font-size: 0.82rem; }
  .mini .mc-lvl { width: 1.45rem; height: 1.45rem; font-size: 0.74rem; border-width: 1px; }
  .mini .mc-art {
    position: relative; height: 4.9rem;
    /* the art is black in both themes
       effect icons on it use the dark theme's colors */
    --bg: #000; --c-red: #ef5f5f; --c-green: #5fd75f; --c-blue: #6f8fff; --c-magenta: #d77fd7; --c-cyan: #5fd7d7;
    --c-yellow: #f5e15a; --c-white: #fff; --c-bright-green: #87ff87;
  }
  .mini .mc-effects { position: absolute; top: 0.25rem; right: 0.25rem; gap: 0.15rem; }
  .mini .mc-effect { width: 1.1rem; height: 1.1rem; padding: 0.12rem; }
  .mini .mc-damage-hp { grid-template-columns: auto 1fr 1fr; }
  .mini .mc-damage-hp > * { column-gap: 0.3rem; padding: 0.2rem 0.3rem; }
  .mini .mc-damage-hp :global(.ic) { width: 0.85rem; height: 0.85rem; }
  .mini .mc-damage-hp b { font-size: 0.82rem; }
  .mini .mc-damage-hp small { font-size: 0.62rem; }
  @container (max-width: 12rem) {
    .mini .mc-damage-hp > * { grid-template-columns: auto; padding: 0.2rem; }
    .mini .mc-sym { min-width: 1.5rem; }
    .mini .mc-damage-hp :global(.ic) { display: none; }
  }
  .mini .mc-sym { display: grid; place-items: center; width: auto; min-width: 1.9rem; height: auto; border: 0; background: none; font-size: 1rem; }
  .mini .mc-stats { padding: 0.25rem 0.3rem; border-bottom: 0; font-size: 0.66rem; line-height: 1.45; }
  .mini .mc-bar { gap: 0.3rem; }
  .mini .mc-bar :global(.ic) { width: 0.8rem; height: 0.8rem; }
  .mini .mc-badges { gap: 0.2rem; padding: 0.3rem; border-bottom: 0; border-top: 1px solid var(--rule); }
  .mini .mbadge { padding: 0 0.25rem; font-size: 0.62rem; }
</style>
