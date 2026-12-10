<script lang="ts" module>
  import sheetUrl from "../assets/tiles64.png";

  const SHEET_COLUMNS = 40;
  const SHEET_TILE_PX = 64;
  const TILE_PX = 32;
  const MARK_COLORS: Record<MarkKind, string> = { door: "#ef5f5f", spot: "#f5e15a", vary: "#5fd7d7" };
  const MAZE_TINT = "rgba(38, 28, 96, 0.5)";

  let sheet: Promise<HTMLImageElement> | null = null;

  // The tile sheet is fetched once, the first time a map is drawn. The image's load event says it arrived.
  function loadSheet(): Promise<HTMLImageElement> {
    sheet ??= new Promise((resolve) => {
      const image = new Image();
      image.addEventListener("load", () => resolve(image));
      image.src = sheetUrl;
    });
    return sheet;
  }
</script>

<script lang="ts">
  // A special level's map, drawn as tiles or as text, with buttons to flip it
  import { cellTile, flipped, LEVELS, levelCells, textRuns, type Cell, type LegendEntry, type MarkKind } from "../lib/levelmap";
  import Tile from "./Tile.svelte";

  interface Props {
    /** The level file's name, such as minend-1 */
    level: string;
    /** What the map shows, for screen readers */
    label: string;
  }

  let { level, label }: Props = $props();

  let drawnAs: "tiles" | "text" = $state("tiles");
  let flippedLeftRight = $state(false);
  let flippedTopBottom = $state(false);
  let canvas: HTMLCanvasElement;

  const details = $derived(LEVELS[level]);
  const rows = $derived(flipped(levelCells(level), flippedLeftRight, flippedTopBottom));

  function drawTile(context: CanvasRenderingContext2D, image: HTMLImageElement, tile: number, x: number, y: number): void {
    const sheetX = (tile % SHEET_COLUMNS) * SHEET_TILE_PX;
    const sheetY = Math.floor(tile / SHEET_COLUMNS) * SHEET_TILE_PX;
    context.drawImage(image, sheetX, sheetY, SHEET_TILE_PX, SHEET_TILE_PX, x * TILE_PX, y * TILE_PX, TILE_PX, TILE_PX);
  }

  function drawMark(context: CanvasRenderingContext2D, cell: Cell, x: number, y: number): void {
    context.fillStyle = MARK_COLORS[cell.mark!];
    context.fillRect(x * TILE_PX, y * TILE_PX, TILE_PX, TILE_PX);
    context.fillStyle = "#000";
    context.fillText(cell.label, (x + 0.5) * TILE_PX, (y + 0.5) * TILE_PX + 2);
  }

  function draw(image: HTMLImageElement, cells: Cell[][], fill: string): void {
    canvas.width = cells[0].length * TILE_PX;
    canvas.height = cells.length * TILE_PX;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#000";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.font = `700 ${TILE_PX - 4}px Menlo, Consolas, monospace`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    cells.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell.mark) {
          drawMark(context, cell, x, y);
          return;
        }
        const tile = cellTile(cells, x, y, fill);
        if (tile !== null) drawTile(context, image, tile, x, y);
        if (!cell.fixed) {
          context.fillStyle = MAZE_TINT;
          context.fillRect(x * TILE_PX, y * TILE_PX, TILE_PX, TILE_PX);
        }
      });
    });
  }

  $effect(() => {
    if (drawnAs !== "tiles") return;
    const cells = rows;
    const fill = details.fill ?? " ";
    let current = true;
    loadSheet().then((image) => {
      if (current) draw(image, cells, fill);
    });
    return () => {
      current = false;
    };
  });
</script>

{#snippet legendKey(entry: LegendEntry)}
  {#if entry.mark}
    <span class="lm-key lm-{entry.mark}">{entry.label}</span>
  {:else if entry.rock}
    <span class={["lm-key", "lm-rock-key", { "lm-rock-black": drawnAs === "tiles" }]} aria-label={drawnAs === "tiles" ? "Black" : "Blank"}></span>
  {:else if entry.maze}
    <span class="lm-key lm-maze-key" aria-label="Shaded">{drawnAs === "tiles" ? "" : "-.-"}</span>
  {:else if entry.tile && drawnAs === "tiles"}
    <span class="lm-key"><Tile tile={entry.tile} size={20} /></span>
  {:else if entry.glyph}
    <span class="lm-key g">{entry.glyph}</span>
  {:else}
    <span class="lm-key"></span>
  {/if}
{/snippet}

<div class="levelmap">
  <div class="lm-bar">
    <span class="seg">
      <button type="button" aria-pressed={drawnAs === "tiles"} onclick={() => (drawnAs = "tiles")}>Tiles</button>
      <button type="button" aria-pressed={drawnAs === "text"} onclick={() => (drawnAs = "text")}>ASCII</button>
    </span>
    <button class="btn" type="button" aria-pressed={flippedLeftRight} onclick={() => (flippedLeftRight = !flippedLeftRight)}>Flip left-right</button>
    <button class="btn" type="button" aria-pressed={flippedTopBottom} onclick={() => (flippedTopBottom = !flippedTopBottom)}>Flip top-bottom</button>
  </div>
  <div class="lm-scroll">
    <!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
    <canvas role="img" aria-label={label} hidden={drawnAs !== "tiles"} bind:this={canvas}></canvas>
    <pre class="lm-text" hidden={drawnAs !== "text"}>{#if drawnAs === "text"}{#each rows as row}{#each textRuns(row) as run}{#if run.class}<span class={run.class}>{run.text}</span>{:else}{run.text}{/if}{/each}{"\n"}{/each}{/if}</pre>
  </div>
  <ul class="lm-legend">
    {#each details.legend as entry}
      <li>{@render legendKey(entry)}<span>{entry.text}</span></li>
    {/each}
  </ul>
</div>

<style>
  .levelmap { max-width: none; margin: 1rem 0 1.3rem; }
  .levelmap [hidden] { display: none; }
  .lm-bar { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.6rem; }
  .lm-bar .btn[aria-pressed="true"] { background: var(--sel-bg); color: var(--sel-ink); border-color: var(--sel-bg); }
  .lm-scroll { overflow-x: auto; }
  /* 75 squares across: below this width a square is too small to read its letter */
  .lm-scroll canvas { display: block; width: 100%; min-width: 60rem; }
  .lm-text { margin: 0; font: 700 0.8rem/1.2 var(--mono); color: var(--ink); width: max-content; }
  .lm-door, .lm-spot, .lm-vary { color: #000; }
  .lm-door { background: #ef5f5f; } .lm-spot { background: #f5e15a; } .lm-vary { background: #5fd7d7; }
  .lm-maze { color: var(--mute); font-weight: 400; }
  .lm-legend { list-style: none; padding: 0; margin: 0.7rem 0 0; max-width: 42rem; font-size: 0.95rem; }
  .lm-legend li { display: flex; gap: 0.7rem; align-items: baseline; margin: 0.25rem 0; }
  .lm-key { flex: none; min-width: 3.4rem; text-align: center; font: 700 0.8rem/1.5 var(--mono); }
  .lm-key :global(.tile) { background-color: #000; }
  .lm-rock-key { height: 1.2rem; align-self: center; border: 1px solid var(--rule-hi); }
  .lm-rock-black { background: #000; }
  .lm-maze-key:empty { background: #2b2360; height: 1.2rem; align-self: center; }
</style>
