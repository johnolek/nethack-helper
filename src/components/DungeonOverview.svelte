<script lang="ts">
  // The whole dungeon as one column of levels, with a band over the levels each place can be on
  import { dungeonNamed, dungeonPicture, laneCount, type DungeonPicture, type PictureBand } from "../lib/dungeon-overview";
  import Sources from "./Sources.svelte";

  const pictures = [dungeonPicture(dungeonNamed("The Dungeons of Doom")), dungeonPicture(dungeonNamed("Gehennom"))];

  function columns(laneTotal: number): string {
    const widths = Array.from({ length: laneTotal + 1 }, () => "max-content");
    return widths.join(" ");
  }
</script>

{#snippet bandText(band: PictureBand)}
  {#if band.glyph}<span class={["g", band.glyph === "^" ? "c-magenta" : "c-white"]}>{band.glyph}</span>{" "}{/if}{band.label}{#if band.chance < 100}{" "}{band.chance}%{/if}
{/snippet}

{#snippet bandBox(band: PictureBand, column: number)}
  {@const place = `grid-row:${band.first + 1}/${band.last + 2};grid-column:${column}`}
  {#if band.path}
    <a class="dp-band" style={place} href="#/{band.path}">{@render bandText(band)}</a>
  {:else}
    <span class="dp-band" style={place}>{@render bandText(band)}</span>
  {/if}
{/snippet}

{#snippet column(picture: DungeonPicture)}
  {@const placeLanes = laneCount(picture.places)}
  {@const entranceLanes = laneCount(picture.entrances)}
  {@const boxLanes = laneCount(picture.boxes)}
  {@const ownColumns = 1 + placeLanes + entranceLanes}
  <div class="dp-grid" style="grid-template-columns:{columns(placeLanes + entranceLanes + boxLanes)}">
    <div class="dp-name" style="grid-column:1/span {ownColumns}">
      {#if picture.path}<a href="#/{picture.path}">{picture.name}</a>{:else}{picture.name}{/if}
    </div>
    {#each picture.rows as row, index}
      <div class="dp-rule" style="grid-row:{index + 2};grid-column:1/span {ownColumns}"></div>
      <div class={["dp-number", { "dp-sometimes": row.sometimes }]} style="grid-row:{index + 2}">{row.number}</div>
    {/each}
    {#each picture.places as band}
      {@render bandBox(band, 2 + band.lane)}
    {/each}
    {#each picture.entrances as band}
      {@render bandBox(band, 2 + placeLanes + band.lane)}
    {/each}
    {#each picture.boxes as box}
      <div class="dp-box" style="grid-row:{box.first + 1}/{box.last + 2};grid-column:{1 + ownColumns + box.lane}">
        {@render column(box.picture)}
      </div>
    {/each}
  </div>
{/snippet}

<div class="dungeon-picture">
  <p>
    Each row is one level. A band covers every level the place can be on.
    <span class="g c-white">&gt;</span> and <span class="g c-white">&lt;</span> are stairs to a branch and <span class="g c-magenta">^</span> is a magic portal.
  </p>
  <div class="dp-scroll">
    {#each pictures as picture}
      <div class="dp-top">{@render column(picture)}</div>
    {/each}
  </div>
  <Sources refs="dat/dungeon.lua · src/dungeon.c level_range() · src/dungeon.c init_dungeon_set_depth() · src/mklev.c mk_knox_portal()" />
</div>

<style>
  .dungeon-picture { margin: 0.8rem 0 1.3rem; }
  .dp-scroll { overflow-x: auto; overflow-y: hidden; font: 0.8rem/1 var(--mono); --row: 1.5rem; }
  .dp-grid { display: grid; grid-auto-rows: var(--row); column-gap: 0.5ch; width: max-content; align-items: stretch; }
  .dp-name { grid-row: 1; background: var(--sel-bg); color: var(--sel-ink); font-weight: 700; padding: 0 0.6ch; line-height: var(--row); white-space: nowrap; }
  .dp-name a { color: inherit; }
  .dp-rule { border-top: 1px solid var(--rule); }
  .dp-number { grid-column: 1; justify-self: start; min-width: 3ch; padding-right: 0.6ch; text-align: right; line-height: var(--row); color: var(--hi); }
  .dp-sometimes { color: var(--mute); }
  /* the level numbers stay in view while the branches are scrolled to */
  .dp-top > .dp-grid > .dp-number { position: sticky; left: 0; z-index: 1; background: var(--bg); border-top: 1px solid var(--rule); }
  .dp-band { border: 1px solid var(--rule-hi); background: var(--bg); padding: 0 0.6ch; line-height: calc(var(--row) - 2px); white-space: nowrap; color: var(--ink); }
  a.dp-band { color: var(--link); }
  .dp-box { border-left: 1px solid var(--rule-hi); }
</style>
