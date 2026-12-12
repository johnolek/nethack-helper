<script lang="ts">
  // Each dungeon as its own box of levels, with a corridor from a parent's entrance levels to each branch
  import { dungeonNamed, dungeonPicture, laneCount, type DungeonPicture, type PictureBand, type PictureBranch } from "../lib/dungeon-overview";
  import Sources from "./Sources.svelte";

  const pictures = [dungeonPicture(dungeonNamed("The Dungeons of Doom")), dungeonPicture(dungeonNamed("Gehennom"))];
  const DROP_ROWS = 2;
  const SIDE_COLUMN = "max-content";

  function hasSide(picture: DungeonPicture, side: PictureBranch["side"]): boolean {
    return picture.branches.some((branch) => branch.side === side);
  }

  function outerLane(picture: DungeonPicture, side: PictureBranch["side"]): number {
    const onSide = picture.branches.filter((branch) => branch.side === side);
    const corridorLanes = onSide.map((branch) => branch.corridorLane);
    return Math.max(0, ...corridorLanes);
  }

  // the entrance glyph, then one column for each corridor lane
  function gutterColumn(picture: DungeonPicture, side: PictureBranch["side"]): string {
    const columns = outerLane(picture, side) + 2;
    return `calc(${columns}ch + 4px)`;
  }

  function sceneColumns(picture: DungeonPicture): string {
    const columns = ["minmax(0, 1fr)"];
    if (hasSide(picture, "left")) columns.unshift(SIDE_COLUMN, gutterColumn(picture, "left"));
    if (hasSide(picture, "right")) columns.push(gutterColumn(picture, "right"), SIDE_COLUMN);
    return columns.join(" ");
  }

  function trunkColumn(picture: DungeonPicture): number {
    return hasSide(picture, "left") ? 3 : 1;
  }

  function gutterIndex(picture: DungeonPicture, branch: PictureBranch): number {
    const trunk = trunkColumn(picture);
    return branch.side === "left" ? trunk - 1 : trunk + 1;
  }

  function sideColumn(picture: DungeonPicture, branch: PictureBranch): number {
    const trunk = trunkColumn(picture);
    return branch.side === "left" ? trunk - 2 : trunk + 2;
  }

  function islandColumns(picture: DungeonPicture): string {
    const laneTotal = Math.max(laneCount(picture.places), 1);
    return `max-content repeat(${laneTotal}, minmax(0, 1fr))`;
  }

  function entranceTip(branch: PictureBranch): string {
    return `Entrance is between levels ${branch.entrance.first}–${branch.entrance.last}`;
  }

  // two # to a row, less one so that neighboring runs do not touch
  function corridorRun(levelCount: number): string {
    return "#".repeat(levelCount * 2 - 1);
  }
</script>

{#snippet bandBox(band: PictureBand)}
  {@const column = band.alone ? "2 / -1" : `${2 + band.lane}`}
  {@const place = `grid-row:${band.first + 1}/${band.last + 2};grid-column:${column}`}
  {@const text = band.chance < 100 ? `${band.label} ${band.chance}%` : band.label}
  {#if band.path}
    <a class={["dp-band", { "dp-one": band.first === band.last }]} style={place} href="#/{band.path}">{text}</a>
  {:else}
    <span class={["dp-band", { "dp-one": band.first === band.last }]} style={place}>{text}</span>
  {/if}
{/snippet}

{#snippet island(picture: DungeonPicture, column: number, firstRow: number, tip: string | null)}
  <div class="dp-island" style="grid-column:{column};grid-row:{firstRow}/{firstRow + picture.rows.length + 1};grid-template-columns:{islandColumns(picture)}">
    <div class="dp-name" data-tip={tip}>
      {#if picture.path}<a href="#/{picture.path}">{picture.name}</a>{:else}{picture.name}{/if}
    </div>
    {#each picture.rows as row, index}
      {#if index > 0}<div class="dp-rule" style="grid-row:{index + 2}"></div>{/if}
      <div class={["dp-number", { "dp-sometimes": row.sometimes }]} style="grid-row:{index + 2}">{row.number}</div>
    {/each}
    {#each picture.places as band}
      {@render bandBox(band)}
    {/each}
  </div>
{/snippet}

{#snippet corridor(picture: DungeonPicture, branch: PictureBranch)}
  {@const gutter = gutterIndex(picture, branch)}
  {@const levelCount = branch.entrance.last - branch.entrance.first + 1}
  {@const joiningRun = "#".repeat(outerLane(picture, branch.side) - branch.corridorLane)}
  <div class="dp-run dp-{branch.side}" style="grid-column:{gutter};grid-row:{branch.entrance.first + 1}/{branch.entrance.last + 2};--lane:{branch.corridorLane}" aria-hidden="true">{corridorRun(levelCount)}</div>
  <span class={["dp-glyph", `dp-${branch.side}`, "g", branch.glyph === "^" ? "c-magenta" : "c-white"]} style="grid-column:{gutter};grid-row:{branch.corridorLevel + 1}">{#if branch.side === "right"}<span class="c-gray">{joiningRun}</span>{/if}{branch.glyph}{#if branch.side === "left"}<span class="c-gray">{joiningRun}</span>{/if}</span>
  {#if branch.fromBelow}
    <div class="dp-under dp-{branch.side}" style="grid-column:{sideColumn(picture, branch)};grid-row:{branch.corridorLevel + 1}"></div>
  {/if}
{/snippet}

<div class="dungeon-picture">
  <p>
    Each row is one level. A box covers every level a place can be on. <span class="g c-gray">#</span> leads to another dungeon, from any level it runs beside.
    <span class="g c-white">&gt;</span> and <span class="g c-white">&lt;</span> are stairs and <span class="g c-magenta">^</span> is a magic portal.
  </p>
  <div class="dp">
    {#each pictures as picture, index}
      {@const leadsOn = index < pictures.length - 1}
      {@const levelRows = picture.rows.length}
      <div class="dp-scene" style="grid-template-columns:{sceneColumns(picture)};grid-template-rows:auto repeat({levelRows + (leadsOn ? DROP_ROWS : 0)}, var(--row))">
        {@render island(picture, trunkColumn(picture), 1, null)}
        {#each picture.branches as branch}
          {@render island(branch.picture, sideColumn(picture, branch), branch.top, entranceTip(branch))}
          {@render corridor(picture, branch)}
        {/each}
        {#if leadsOn}
          <div class="dp-run dp-drop" style="grid-column:{trunkColumn(picture)};grid-row:{levelRows + 2}/{levelRows + 2 + DROP_ROWS}" aria-hidden="true">{corridorRun(DROP_ROWS)}</div>
        {/if}
      </div>
    {/each}
  </div>
  <Sources refs="dat/dungeon.lua · src/dungeon.c level_range() · src/dungeon.c init_dungeon_set_depth() · src/mklev.c mk_knox_portal()" />
</div>

<style>
  .dungeon-picture { margin: 0.8rem 0 1.3rem; }
  /* the type shrinks below a 375px screen so that Medusa and the Castle still fit side by side */
  .dp { font: clamp(0.68rem, 3.2vw, 0.75rem)/1 var(--mono); --row: 1.5rem; max-width: 30rem; }
  .dp-scene { display: grid; }
  .dp-island { display: grid; grid-template-rows: subgrid; column-gap: 2px; padding-right: 2px; border: 1px solid var(--rule-hi); background: var(--bg); }
  .dp-name { grid-row: 1; grid-column: 1 / -1; margin-right: -2px; display: flex; align-items: center; min-height: var(--row); padding: 0.2rem 4px; line-height: 1.25; background: var(--sel-bg); color: var(--sel-ink); font-weight: 700; }
  .dp-name a { color: inherit; }
  .dp-rule { grid-column: 1 / -1; margin-right: -2px; border-top: 1px solid var(--rule); }
  .dp-number { grid-column: 1; align-self: center; min-width: 2ch; padding-left: 3px; text-align: right; color: var(--hi); }
  .dp-sometimes { color: var(--mute); }
  .dp-band { border: 1px solid var(--rule-hi); background: var(--bg); padding: 4px 1px; line-height: 1.2; color: var(--ink); overflow: hidden; }
  .dp-one { display: flex; align-items: center; padding: 0 1px; white-space: nowrap; }
  a.dp-band { color: var(--link); }

  .dp-run { align-self: center; width: 1ch; margin: 0 2px; line-height: calc(var(--row) / 2); word-break: break-all; color: var(--c-gray); }
  .dp-run.dp-left { justify-self: end; margin-right: calc(2px + var(--lane) * 1ch); }
  .dp-run.dp-right { justify-self: start; margin-left: calc(2px + var(--lane) * 1ch); }
  .dp-drop { justify-self: center; }
  .dp-glyph { align-self: center; }
  .dp-glyph.dp-left { justify-self: start; }
  .dp-glyph.dp-right { justify-self: end; }
  /* runs from the middle of the branch above it to the entrance */
  .dp-under { position: relative; align-self: center; width: round(up, 50%, 1ch); height: 1em; overflow: hidden; color: var(--c-gray); }
  /* out of flow, so its length adds nothing to the column's width */
  .dp-under::before { content: "########################################"; position: absolute; top: 0; white-space: nowrap; }
  .dp-under.dp-left { justify-self: end; }
  .dp-under.dp-left::before { right: 0; }
  .dp-under.dp-right { justify-self: start; }
  .dp-under.dp-right::before { left: 0; }
</style>
