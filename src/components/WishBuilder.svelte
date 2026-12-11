<script lang="ts">
  // readobjnam() in src/objnam.c: the words of a wish and what the game does with each
  import { fullName, isListedItem, OBJECTS, type Item } from "../lib/objects";
  import { capitalize } from "../lib/text";
  import { erosionMatters, isPoisonable, proofWord, takesEnchantment, takesQuantity, wishNotes, wishText, type Buc, type Wish } from "../lib/wish";
  import MultiSelect, { type Option } from "./MultiSelect.svelte";
  import Sources from "./Sources.svelte";

  // readobjnam() refuses venom. Gold takes a count and no other word.
  const ITEMS: Item[] = OBJECTS.filter(isListedItem).filter((item) => item.class !== "venom" && item.class !== "coin");
  const OPTIONS: Option[] = ITEMS.map((item) => ({ value: item.id, label: fullName(item) }));

  let pickedIds: string[] = $state([]);
  let quantity: number | null = $state(1);
  let buc: Buc | "" = $state("");
  let enchantment: number | null = $state(null);
  let proofed = $state(false);
  let greased = $state(false);
  let poisoned = $state(false);

  const item = $derived(ITEMS.find((listed) => listed.id === pickedIds[0]) ?? null);

  function wishFor(item: Item): Wish {
    const wholeQuantity = Math.max(1, Math.floor(quantity || 1));
    const wholeEnchantment = Math.max(0, Math.floor(enchantment ?? 0));
    return {
      item,
      quantity: takesQuantity(item) ? wholeQuantity : 1,
      buc: buc || null,
      enchantment: takesEnchantment(item) && enchantment !== null ? wholeEnchantment : null,
      proofed: erosionMatters(item) && proofed,
      greased,
      poisoned: isPoisonable(item) && poisoned,
    };
  }

  const wish = $derived(item ? wishFor(item) : null);
  const proofLabel = $derived(item ? capitalize(proofWord(item) ?? "erodeproof") : "");
</script>

<div class="wide">
  <div class="panel calc">
    <h3 class="no-id">What to type for a wish</h3>
    <div class="row">
      <MultiSelect
        label="Item to wish for"
        placeholder="Item, e.g. gray dragon scale mail"
        options={OPTIONS}
        bind:selected={pickedIds}
        single
      />
    </div>
    {#if item}
      <div class="row">
        {#if takesQuantity(item)}
          <label>How many<input type="number" min="1" style="width:4.5rem" aria-label="How many" bind:value={quantity} /></label>
        {/if}
        <select aria-label="Blessed, uncursed or cursed" bind:value={buc}>
          <option value="">Blessed or cursed: not asked</option>
          <option value="blessed">Blessed</option>
          <option value="uncursed">Uncursed</option>
          <option value="cursed">Cursed</option>
        </select>
        {#if takesEnchantment(item)}
          <label
            >Enchantment +<input type="number" min="0" style="width:4.5rem" placeholder="none" aria-label="Enchantment" bind:value={enchantment} /></label
          >
        {/if}
        {#if erosionMatters(item)}
          <label><input type="checkbox" bind:checked={proofed} />{proofLabel}</label>
        {/if}
        <label><input type="checkbox" bind:checked={greased} />Greased</label>
        {#if isPoisonable(item)}
          <label><input type="checkbox" bind:checked={poisoned} />Poisoned</label>
        {/if}
      </div>
    {/if}
    <div class="out">
      {#if wish}
        <p><code class="wish-text">{wishText(wish)}</code></p>
        <ul class="wish-notes">
          {#each wishNotes(wish) as note}
            <li><code>{note.part}</code> <span class="outcome">{note.outcome}</span> {note.text}</li>
          {/each}
        </ul>
      {:else}
        <p class="mute">Pick an item to see what to type.</p>
      {/if}
    </div>
    <Sources refs="src/objnam.c readobjnam() · src/objnam.c readobjnam_preparse() · src/objnam.c add_erosion_words() · src/mkobj.c mksobj_init() · src/read.c recharge()" />
  </div>
</div>

<style>
  .wish-text { font-size: 1rem; user-select: all; }
  .wish-notes { margin: 0.5rem 0 0; }
  .outcome { font: 0.8rem/1.5 var(--mono); padding: 0 0.4rem; border: 1px solid var(--rule-hi); color: var(--mute); white-space: nowrap; }
</style>
