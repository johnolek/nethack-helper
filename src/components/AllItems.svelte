<script lang="ts">
  import { zapType } from "../lib/item-columns";
  import { CLASS_TITLES, isItemClass, isListedItem, itemHref, itemTile, OBJECTS, type Item, type ObjectClass } from "../lib/objects";
  import { cellText, type Column } from "../lib/table";
  import { slug } from "../lib/text";
  import DataTable from "./DataTable.svelte";
  import ItemName from "./ItemName.svelte";

  const CLASSES: Exclude<ObjectClass, "venom">[] = ["weapon", "armor", "ring", "amulet", "tool", "food", "potion", "scroll", "spellbook", "wand", "gem", "coin", "rock", "ball", "chain"];

  const items = OBJECTS.filter((object): object is Item => isListedItem(object) && object.class !== "venom");
  const columns: Column<Item>[] = [
    { key: "name", label: "Item", cellClass: "name" },
    { key: "class", label: "Class" },
    { key: "look", label: "Unidentified look", cellClass: "app", value: unidentifiedLook },
    { key: "weight", label: "Weight", numeric: true },
    { key: "cost", label: "Base", numeric: true },
    { key: "stats", label: "Stats (small / large damage for weapons)", sortable: false, value: stats },
    { key: "material", label: "Made of" },
  ];

  let query = $state("");
  let pickedClass = $state("");

  const wanted = $derived(query.trim().toLowerCase());
  const shown = $derived(items.filter((item) => (!pickedClass || item.class === pickedClass) && (!wanted || searchedText(item).includes(wanted))));

  function unidentifiedLook(item: Item): string {
    if (item.shuffleGroup) return "random";
    return !item.nameKnown ? (item.look ?? "") : "";
  }

  function stats(item: Item): string {
    if (item.class === "weapon" || item.weaponTool) {
      const toHit = item.toHit ? `, to-hit ${item.toHit > 0 ? "+" : ""}${item.toHit}` : "";
      return `d${item.smallDamage} / d${item.largeDamage}${toHit}${item.twoHanded ? ", two-handed" : ""}${item.skill ? ` — ${item.skill}` : ""}`;
    }
    if (item.class === "armor") return `${item.slot}, AC ${item.ac}${item.magicCancellation ? `, MC ${item.magicCancellation}` : ""}`;
    if (item.class === "food") return `${item.nutrition} nutrition${item.delay! > 1 ? `, ${item.delay} turns to eat` : ""}`;
    if (item.class === "spellbook" && item.level) return `level ${item.level} ${item.school}`;
    if (item.class === "gem" && item.hardness) return `hardness ${item.hardness}`;
    if (item.class === "wand") return zapType(item);
    return "";
  }

  function searchedText(item: Item): string {
    return `${item.name} ${item.look ?? ""} ${item.skill ?? ""} ${item.material ?? ""} ${item.slot ?? ""}`.toLowerCase();
  }
</script>

{#snippet cell(item: Item, column: Column<Item>)}
  {#if column.key === "name"}
    <ItemName tile={itemTile(item)} size={32} name={item.name} href={isItemClass(item.class) ? itemHref(item) : undefined} />
  {:else}
    {cellText(column, item)}
  {/if}
{/snippet}

<div class="wide">
  <div class="filterbar">
    <select aria-label="Class" bind:value={pickedClass}>
      <option value="">Every class</option>
      {#each CLASSES as objectClass}
        <option value={objectClass}>{CLASS_TITLES[objectClass]}</option>
      {/each}
    </select>
    <input type="search" placeholder="Filter by name, look or skill" aria-label="Filter" bind:value={query} />
  </div>
  <DataTable {columns} rows={shown} sort={{ key: "name", direction: 1 }} rowId={(item) => slug(item.name)} {cell} />
</div>
