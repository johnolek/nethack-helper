<script lang="ts">
  // One monster: its card, then what protects you from it, then the longer workings
  import { MONSTER_NOTES } from "../data/monster-notes";
  import FactList from "../components/FactList.svelte";
  import MonsterCard from "../components/MonsterCard.svelte";
  import MonsterHits from "../components/MonsterHits.svelte";
  import PageTitle from "../components/PageTitle.svelte";
  import Sources from "../components/Sources.svelte";
  import Tile from "../components/Tile.svelte";
  import { dependsOnAc } from "../lib/monster-hits";
  import { corpseEatingTurns, corpseText, leavesCorpse } from "../lib/monster-corpse";
  import { foodTamingFacts, isTameable, magicTamingFacts, petDietFacts } from "../lib/monster-taming";
  import { alignmentText, elberethText, frequencyWord, groupsAndPlaces, traitWords } from "../lib/monster-traits";
  import { colorClass, displayName, encyclopediaText, generatedAs, monsterBySlug, monsterHref, MONSTERS, resistanceName, symbolText, type Monster } from "../lib/monsters";
  import { monsterLinks } from "../lib/sources";
  import { capitalize } from "../lib/text";

  let { slug }: { slug: string } = $props();

  const monster = $derived(monsterBySlug(slug));

  function appearsText(shown: Monster): string {
    const frequency = [frequencyWord(shown), ...groupsAndPlaces(shown)].join(", ");
    return `${frequency}${generatedAs(shown, "geno") ? ". Can be genocided." : ". Cannot be genocided."}`;
  }
</script>

{#if !monster}
  <PageTitle title="Monster" />
  <h1>No such monster</h1>
  <p>There is no monster called "{slug}". <a href="#/monsters">See them all</a>.</p>
{:else}
  {@const note = MONSTER_NOTES[monster.id]}
  {@const index = MONSTERS.indexOf(monster)}
  {@const previous = MONSTERS[index - 1]}
  {@const next = MONSTERS[index + 1]}
  {@const kin = MONSTERS.filter((other) => other.symbol === monster.symbol)}
  {@const foodFacts = foodTamingFacts(monster)}
  {@const resistances = monster.resists.map(resistanceName).join(", ")}
  {@const traits = capitalize(traitWords(monster))}
  {@const corpse = corpseText(monster)}
  {@const corpseNotes = note ? note.corpse.filter((fact) => fact !== corpse) : []}
  {@const encyclopedia = encyclopediaText(monster)}
  <PageTitle title={capitalize(monster.name)} />
  <p class="crumbs"><a href="#/monsters">Monsters</a> / <span class="g {colorClass(monster.color)}">{symbolText(monster.symbol)}</span>{" "}{capitalize(monster.kind)}</p>
  <h1>{displayName(monster)}</h1>
  <div class="mdetail-room wide">
    <div class="mdetail">
      <div class="mdetail-card">
        <MonsterCard {monster} />
        {#if monster.male && monster.female}
          <p class="alt"><Tile tile={monster.tile + 1} size={48} /><span>{capitalize(monster.female)}</span></p>
        {/if}
      </div>
      <div class="mdetail-body">
        <h2>Elbereth and resistances</h2>
        <dl class="facts">
          <dt>Elbereth</dt>
          <dd>{elberethText(monster)}</dd>
          <dt>Resists</dt>
          <dd>{resistances ? capitalize(resistances) : "Nothing"}</dd>
        </dl>
        <Sources refs="Elbereth · src/monmove.c onscary()" />

        {#if monster.attacks.some(dependsOnAc)}
          <h2>Damage at your AC</h2>
          <MonsterHits {monster} />
        {/if}

        {#if note?.does.length}
          <h2>Notes</h2>
          <FactList facts={note.does} />
        {/if}

        <h2>Eating it</h2>
        <p>{corpse}</p>
        {#if corpseNotes.length}<FactList facts={corpseNotes} />{/if}
        {#if leavesCorpse(monster)}
          <dl class="facts">
            <dt>Nutrition</dt>
            <dd>{monster.nutrition}</dd>
            <dt>Turns to eat</dt>
            <dd>{corpseEatingTurns(monster)}</dd>
          </dl>
        {/if}
        <Sources refs="Corpse · src/eat.c cprefx() · src/eat.c cpostfx() · src/eat.c should_givit() · src/eat.c eatcorpse()" />

        <h2>Taming</h2>
        <dl class="facts">
          <dt>With food</dt>
          <dd>{#if foodFacts}<FactList facts={foodFacts} />{:else}No.{/if}</dd>
          <dt>With magic</dt>
          <dd><FactList facts={magicTamingFacts(monster)} /></dd>
          {#if isTameable(monster)}
            <dt>As a pet</dt>
            <dd><FactList facts={petDietFacts(monster)} /></dd>
          {/if}
        </dl>
        <Sources refs="Domestic animal · src/dog.c tamedog() · src/dog.c dogfood()" />

        <h2>Other</h2>
        <dl class="facts">
          <dt>Alignment</dt>
          <dd>{alignmentText(monster.alignment)}</dd>
          {#if traits}
            <dt>Traits</dt>
            <dd>{traits}</dd>
          {/if}
          <dt>Created</dt>
          <dd>{appearsText(monster)}</dd>
          <dt>Difficulty</dt>
          <dd>{monster.difficulty} of 30</dd>
          <dt>Body</dt>
          <dd>{capitalize(monster.size)}, weight {monster.weight}</dd>
          {#if monster.female && monster.female !== monster.name}
            <dt>Female</dt>
            <dd>{capitalize(monster.female)}</dd>
          {/if}
        </dl>
        <Sources refs="Monster difficulty · src/makemon.c m_initgrp()" />
        <Sources links={monsterLinks(monster.id, note?.src)} />

        {#if encyclopedia.length}
          <h2>Encyclopedia entry</h2>
          <div class="entry">
            {#each encyclopedia as paragraph}
              <p class={{ cite: paragraph.startsWith("— ") }}>{paragraph}</p>
            {/each}
          </div>
        {/if}
      </div>
    </div>
  </div>

  {#if kin.length > 1}
    <h2 class="kin-h">More <span class="g {colorClass(monster.color)}">{symbolText(monster.symbol)}</span></h2>
    <ul class="kin">
      {#each kin as other}
        <li>
          <a href={monsterHref(other)} aria-current={other === monster ? "page" : undefined}
            ><Tile tile={other.tile} size={32} /><span>{capitalize(other.name)}</span><small>{other.level}</small></a
          >
        </li>
      {/each}
    </ul>
  {/if}
  <p class="pager">
    {#if previous}<a href={monsterHref(previous)} rel="prev">&lt; {capitalize(previous.name)}</a>{:else}<span></span>{/if}
    {#if next}<a href={monsterHref(next)} rel="next">{capitalize(next.name)} &gt;</a>{:else}<span></span>{/if}
  </p>
{/if}

<style>
  .crumbs { font: 0.84rem var(--mono); color: var(--mute); margin: 0 0 0.3rem; }
  .mdetail-room { container-type: inline-size; }
  .mdetail { display: grid; grid-template-columns: 23rem minmax(0, 1fr); gap: 2.4rem; align-items: start; }
  .mdetail-card { position: sticky; top: calc(1rem + var(--search-bar-height)); }
  .mdetail-card .alt { display: flex; align-items: center; gap: 0.7rem; color: var(--mute); font: 0.84rem var(--mono); margin: 0.6rem 0 0; }
  .mdetail-card .alt :global(.tile) { background-color: #000; }
  .mdetail-body { max-width: 42rem; }
  .mdetail-body > h2:first-child { margin-top: 0; }
  .entry { white-space: pre-line; }
  .entry .cite { text-align: right; font-style: italic; color: var(--mute); }
  .kin { max-width: none; list-style: none; padding: 0; margin: 0.6rem 0 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr)); gap: 0 1.2rem; }
  .kin li { margin: 0; }
  .kin a { display: flex; align-items: center; gap: 0.6rem; padding: 0.2rem 0; text-decoration: none; color: var(--ink); font: 0.86rem var(--mono); border-bottom: 1px solid var(--rule); }
  .kin a :global(.tile) { background-color: #000; }
  .kin a span:not(.tile) { flex: 1; }
  .kin a:hover span { text-decoration: underline; }
  .kin a[aria-current="page"] span { color: var(--hi); font-weight: 700; }
  .pager { max-width: none; display: flex; justify-content: space-between; gap: 1rem; margin-top: 2.4rem; font: 0.86rem var(--mono); }

  /* the card's 23rem, the gap and about 22rem of text */
  @container (max-width: 48rem) {
    .mdetail { grid-template-columns: minmax(0, 1fr); }
    .mdetail-card { position: static; }
  }
</style>
