<script lang="ts">
  import { zapType } from "../lib/item-columns";
  import { CLASS_TITLES, isItemClass, isListedItem, itemHref, itemTile, OBJECTS, type Item, type ObjectClass } from "../lib/objects";
  import { cellText, type Column } from "../lib/table";
  import { slug } from "../lib/text";
  import DataTable from "./DataTable.svelte";
  import ItemName from "./ItemName.svelte";

  const CLASSES: Exclude<ObjectClass, "venom">[] = ["weapon", "armor", "ring", "amulet", "tool", "food", "potion", "scroll", "spellbook", "wand", "gem", "coin", "rock", "ball", "chain"];

  const items = OBJECTS.filter((object): object is Item => isListedItem(object) && object.cls !== "venom");
  const columns: Column<Item>[] = [
    { key: "name", label: "Item", cellClass: "name" },
    { key: "cls", label: "Class" },
    { key: "desc", label: "Unidentified look", cellClass: "app", value: unidentifiedLook },
    { key: "wt", label: "Weight", numeric: true },
    { key: "cost", label: "Base", numeric: true },
    { key: "stats", label: "Stats (small / large damage for weapons)", sortable: false, value: stats },
    { key: "mat", label: "Made of" },
  ];

  let query = $state("");
  let pickedClass = $state("");

  const wanted = $derived(query.trim().toLowerCase());
  const shown = $derived(items.filter((item) => (!pickedClass || item.cls === pickedClass) && (!wanted || searchedText(item).includes(wanted))));

  function unidentifiedLook(item: Item): string {
    if (item.shuf) return "random";
    return item.kn === 0 ? (item.desc ?? "") : "";
  }

  function stats(item: Item): string {
    if (item.cls === "weapon" || item.weptool) {
      const toHit = item.hit ? `, to-hit ${item.hit > 0 ? "+" : ""}${item.hit}` : "";
      return `d${item.sdam} / d${item.ldam}${toHit}${item.big ? ", two-handed" : ""}${item.skill ? ` — ${item.skill}` : ""}`;
    }
    if (item.cls === "armor") return `${item.slot}, AC ${item.ac}${item.mc ? `, MC ${item.mc}` : ""}`;
    if (item.cls === "food") return `${item.nutr} nutrition${item.delay! > 1 ? `, ${item.delay} turns to eat` : ""}`;
    if (item.cls === "spellbook" && item.level) return `level ${item.level} ${item.school}`;
    if (item.cls === "gem" && item.mohs) return `hardness ${item.mohs}`;
    if (item.cls === "wand") return zapType(item);
    return "";
  }

  function searchedText(item: Item): string {
    return `${item.name} ${item.desc ?? ""} ${item.skill ?? ""} ${item.mat ?? ""} ${item.slot ?? ""}`.toLowerCase();
  }
</script>

{#snippet cell(item: Item, column: Column<Item>)}
  {#if column.key === "name"}
    <ItemName tile={itemTile(item)} size={32} name={item.name} href={isItemClass(item.cls) ? itemHref(item) : undefined} />
  {:else}
    {cellText(column, item)}
  {/if}
{/snippet}

<div class="wide">
  <div class="filterbar">
    <select aria-label="Class" bind:value={pickedClass}>
      <option value="">Every class</option>
      {#each CLASSES as cls}
        <option value={cls}>{CLASS_TITLES[cls]}</option>
      {/each}
    </select>
    <input type="search" placeholder="Filter by name, look or skill" aria-label="Filter" bind:value={query} />
  </div>
  <DataTable {columns} rows={shown} sort={{ key: "name", direction: 1 }} rowId={(item) => slug(item.name)} {cell} />
</div>
