<script lang="ts">
  // A card for every monster, filtered and sorted
  import MonsterCard from "../components/MonsterCard.svelte";
  import MultiSelect, { type Option } from "../components/MultiSelect.svelte";
  import PageTitle from "../components/PageTitle.svelte";
  import { attackEffectLabels, damagePerTurn, hasAttackEffect } from "../lib/monster-attacks";
  import { averageHp, startingHp } from "../lib/monster-hp";
  import { givesForGood, lastingGiftNames } from "../lib/monster-corpse";
  import { isFoodTameable } from "../lib/monster-taming";
  import { isRandomlyGenerated } from "../lib/monster-traits";
  import { defaultView, isDefaultView, type MonsterView } from "../lib/monster-view";
  import { colorClass, generatedAs, MONSTERS, resistanceName, symbolText, type Monster } from "../lib/monsters";
  import { loadSaved, saveValue } from "../lib/saved";
  import { capitalize } from "../lib/text";

  const VIEW_KEY = "nethack-helper.monsters.view2";

  // Every sort but the game's own falls back to the game's order
  const SORTS: Record<string, { label: string; compare?: (a: Monster, b: Monster) => number }> = {
    game: { label: "Game order, by symbol" },
    level: { label: "Level", compare: (a, b) => a.level - b.level || a.difficulty - b.difficulty },
    diff: { label: "Difficulty", compare: (a, b) => a.difficulty - b.difficulty || a.level - b.level },
    hit: { label: "Damage per turn", compare: (a, b) => damagePerTurn(b).max - damagePerTurn(a).max },
    hp: { label: "HP", compare: (a, b) => averageHp(startingHp(b)) - averageHp(startingHp(a)) },
    speed: { label: "Speed", compare: (a, b) => b.speed - a.speed },
    name: { label: "Name", compare: (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0) },
  };
  const SHOWN: Record<string, string> = { all: "Every monster", random: "Created at random", food: "Tameable with food", geno: "Can be genocided" };

  const GIFT_NAMES = lastingGiftNames();
  const ATTACK_EFFECT_LABELS = attackEffectLabels();
  const RESISTANCES = [...new Set(MONSTERS.flatMap((monster) => monster.resists))];

  /** The first monster of each map symbol, which gives the symbol its color and its kind's name */
  const symbolLeaders = MONSTERS.filter((monster, index) => MONSTERS.findIndex((other) => other.symbol === monster.symbol) === index);
  const symbolOptions: Option[] = symbolLeaders.map((leader) => ({
    value: leader.symbol,
    label: `${leader.symbol === " " ? "space" : leader.symbol} ${leader.kind}`,
    matches: (typed) => (typed.length === 1 && leader.symbol === typed) || leader.kind.toLowerCase().includes(typed.toLowerCase()),
  }));

  function isSymbol(symbol: unknown): boolean {
    return symbolLeaders.some((leader) => leader.symbol === symbol);
  }

  const saved = loadSaved<Partial<MonsterView>>(VIEW_KEY, {}) ?? {};
  const defaults = defaultView();
  const view: MonsterView = $state({
    q: typeof saved.q === "string" ? saved.q : defaults.q,
    syms: Array.isArray(saved.syms) ? saved.syms.filter(isSymbol) : defaults.syms,
    show: saved.show && SHOWN[saved.show] ? saved.show : defaults.show,
    gift: saved.gift && GIFT_NAMES.includes(saved.gift) ? saved.gift : defaults.gift,
    attack: saved.attack && ATTACK_EFFECT_LABELS.includes(saved.attack) ? saved.attack : defaults.attack,
    resists: saved.resists && RESISTANCES.includes(saved.resists) ? saved.resists : defaults.resists,
    sort: saved.sort && SORTS[saved.sort] ? saved.sort : defaults.sort,
  });

  $effect(() => saveValue(VIEW_KEY, $state.snapshot(view)));

  const wanted = $derived(view.q.trim().toLowerCase());
  const matching = $derived(MONSTERS.filter(isShown));
  const sorted = $derived.by(() => {
    const compare = SORTS[view.sort].compare;
    return compare ? [...matching].sort(compare) : matching;
  });
  /** The matching monsters under their map symbols, each symbol where its first match comes in the game's order */
  const bySymbol = $derived.by(() => {
    const groups = new Map<string, Monster[]>();
    for (const monster of matching) groups.set(monster.symbol, [...(groups.get(monster.symbol) ?? []), monster]);
    return [...groups.values()];
  });

  function isShown(monster: Monster): boolean {
    if (view.syms.length && !view.syms.includes(monster.symbol)) return false;
    if (wanted && !`${monster.name} ${monster.male ?? ""} ${monster.female ?? ""}`.toLowerCase().includes(wanted)) return false;
    if (view.gift && !givesForGood(monster, view.gift)) return false;
    if (view.attack && !hasAttackEffect(monster, view.attack)) return false;
    if (view.resists && !monster.resists.includes(view.resists)) return false;
    if (view.show === "food") return isFoodTameable(monster);
    if (view.show === "random") return isRandomlyGenerated(monster);
    if (view.show === "geno") return generatedAs(monster, "geno");
    return true;
  }

  function reset(): void {
    Object.assign(view, defaultView());
  }

  function symbolId(sym: string): string {
    if (/[a-z]/.test(sym)) return `sym-l${sym}`;
    if (/[A-Z]/.test(sym)) return `sym-u${sym.toLowerCase()}`;
    return `sym-c${sym.charCodeAt(0)}`;
  }

  function rank(option: Option, typed: string): number {
    if (option.value === typed) return 2;
    return option.value.toLowerCase() === typed.toLowerCase() ? 1 : 0;
  }
</script>

{#snippet symbolOption(option: Option)}
  {@const leader = symbolLeaders.find((monster) => monster.symbol === option.value)!}
  <span class="g {colorClass(leader.color)}">{symbolText(leader.symbol)}</span>
  {capitalize(leader.kind)}
{/snippet}

<PageTitle title="Monsters" />
<h1><span class="g c-red" aria-hidden="true">d</span>Monsters</h1>
<div class="filterbar mfilters">
  <input type="search" placeholder="Name" aria-label="Search monsters by name" bind:value={view.q} />
  <MultiSelect label="Symbols" placeholder="Symbol or kind, e.g. d or dog" options={symbolOptions} bind:selected={view.syms} {rank} optionContent={symbolOption} />
  <label>Show
    <select bind:value={view.show}>
      {#each Object.entries(SHOWN) as [key, label]}
        <option value={key}>{label}</option>
      {/each}
    </select>
  </label>
  <label>Corpse gives
    <select bind:value={view.gift}>
      <option value="">Any</option>
      {#each GIFT_NAMES as giftName}
        <option value={giftName}>{giftName}</option>
      {/each}
    </select>
  </label>
  <label>Attack
    <select bind:value={view.attack}>
      <option value="">Any</option>
      {#each ATTACK_EFFECT_LABELS as label}
        <option value={label}>{label}</option>
      {/each}
    </select>
  </label>
  <label>Resists
    <select bind:value={view.resists}>
      <option value="">Any</option>
      {#each RESISTANCES as resistance}
        <option value={resistance}>{resistanceName(resistance)}</option>
      {/each}
    </select>
  </label>
  <label>Sort
    <select bind:value={view.sort}>
      {#each Object.entries(SORTS) as [key, sort]}
        <option value={key}>{sort.label}</option>
      {/each}
    </select>
  </label>
  <button type="button" class="btn" disabled={isDefaultView(view)} onclick={reset}>Reset</button>
</div>
<p class="count" role="status">{matching.length === MONSTERS.length ? `All ${MONSTERS.length} monsters` : `${matching.length} of ${MONSTERS.length} monsters`}</p>
<div class="mcards">
  {#if !matching.length}
    <p class="empty">Nothing matches.</p>
  {:else if view.sort === "game"}
    {#each bySymbol as monsters (monsters[0].symbol)}
      <h2 class="mgroup no-id" id={symbolId(monsters[0].symbol)}><span class="g {colorClass(monsters[0].color)}">{symbolText(monsters[0].symbol)}</span>{capitalize(monsters[0].kind)}</h2>
      <div class="mgrid">
        {#each monsters as monster (monster.id)}
          <MonsterCard {monster} small />
        {/each}
      </div>
    {/each}
  {:else}
    <div class="mgrid">
      {#each sorted as monster (monster.id)}
        <MonsterCard {monster} small />
      {/each}
    </div>
  {/if}
</div>

<style>
  .mcards { max-width: none; margin-top: 0.6rem; }
  .mgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr)); gap: 0.6rem; margin: 0.6rem 0 1.4rem; }
  h2.mgroup { display: flex; align-items: baseline; gap: 0.8ch; margin: 1.8rem 0 0.2rem; font-size: 0.95rem; }
  h2.mgroup .g { font-size: 1.15rem; }
  .mfilters :global(.ms) { flex: 1 1 20rem; }
  .count { font: 0.84rem var(--mono); color: var(--mute); margin: 0.4rem 0 0; }

  @media (max-width: 600px) {
    .mfilters { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem 0.6rem; align-items: end; }
    .mfilters > input, .mfilters > :global(.ms) { grid-column: 1 / -1; min-width: 0; }
    .mfilters label { display: grid; gap: 0.1rem; min-width: 0; }
    .mfilters select { width: 100%; }
  }

  @media (max-width: 820px) {
    .mgrid { grid-template-columns: repeat(auto-fill, minmax(7.6rem, 1fr)); gap: 0.45rem; }
  }
</style>
