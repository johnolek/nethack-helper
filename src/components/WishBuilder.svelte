<script lang="ts">
  // readobjnam() in src/objnam.c: the words of a wish and what the game does with each
  import { artifactById, artifactByName, ARTIFACTS, baseItem, type Artifact } from "../lib/artifacts";
  import { fullName, isListedItem, OBJECTS, type Item } from "../lib/objects";
  import { WISH_PRESET_GROUPS, type WishPreset } from "../data/wish-presets";
  import { capitalize, percent } from "../lib/text";
  import BucText from "./BucText.svelte";
  import { erosionMatters, isPoisonable, proofWord, takesEnchantment, takesQuantity, wishChance, wishNotes, wishText, type Buc, type Wish } from "../lib/wish";
  import MultiSelect, { type Option } from "./MultiSelect.svelte";
  import Sources from "./Sources.svelte";

  // readobjnam() refuses venom. Gold takes a count and no other word.
  const ITEMS: Item[] = OBJECTS.filter(isListedItem).filter((item) => item.class !== "venom" && item.class !== "coin");
  const ITEM_OPTIONS: Option[] = ITEMS.map((item) => ({ value: item.id, label: fullName(item) }));
  const ARTIFACT_OPTIONS: Option[] = ARTIFACTS.map((artifact) => ({ value: artifact.id, label: artifact.name }));
  const OPTIONS: Option[] = [...ITEM_OPTIONS, ...ARTIFACT_OPTIONS];

  let pickedIds: string[] = $state([]);
  let quantity: number | null = $state(1);
  let buc: Buc | "" = $state("");
  let enchantment: number | null = $state(null);
  let proofed = $state(false);
  let greased = $state(false);
  let poisoned = $state(false);
  let artifactsExisting: number | null = $state(0);

  /** "group index:preset index" of the common wish being picked, or "" */
  let presetKey = $state("");
  let preset = $state<WishPreset | null>(null);

  function presetAt(key: string): WishPreset | null {
    if (!key) return null;
    const [groupIndex, presetIndex] = key.split(":").map(Number);
    return WISH_PRESET_GROUPS[groupIndex].presets[presetIndex];
  }

  function presetArtifact(listed: WishPreset): Artifact | null {
    return listed.artifactName ? artifactByName(listed.artifactName) : null;
  }

  function presetText(listed: WishPreset): string {
    const presetItem = ITEMS.find((candidate) => candidate.id === listed.itemId)!;
    return wishText({ ...listed, item: presetItem, artifact: presetArtifact(listed), artifactsExisting: 0, poisoned: false });
  }

  function usePreset(): void {
    preset = presetAt(presetKey);
    // a select sends no change event for the choice it already shows
    presetKey = "";
    if (!preset) return;
    const listedArtifact = presetArtifact(preset);
    pickedIds = [listedArtifact ? listedArtifact.id : preset.itemId];
    quantity = preset.quantity;
    buc = preset.buc;
    enchantment = preset.enchantment;
    proofed = preset.proofed;
    greased = preset.greased;
    poisoned = false;
  }

  const artifact = $derived(artifactById(pickedIds[0] ?? ""));
  const item = $derived(artifact ? baseItem(artifact) : (ITEMS.find((listed) => listed.id === pickedIds[0]) ?? null));

  // readobjnam() in src/objnam.c sets the count of a wished-for artifact to 1
  function asksQuantity(item: Item, artifact: Artifact | null): boolean {
    return takesQuantity(item) && !artifact;
  }

  function wishFor(item: Item, artifact: Artifact | null): Wish {
    const wholeQuantity = Math.max(1, Math.floor(quantity || 1));
    const wholeEnchantment = Math.max(0, Math.floor(enchantment ?? 0));
    const wholeArtifactsExisting = Math.max(0, Math.floor(artifactsExisting ?? 0));
    return {
      item,
      artifact,
      artifactsExisting: wholeArtifactsExisting,
      quantity: asksQuantity(item, artifact) ? wholeQuantity : 1,
      buc: buc || null,
      enchantment: takesEnchantment(item) && enchantment !== null ? wholeEnchantment : null,
      proofed: erosionMatters(item) && proofed,
      greased,
      poisoned: isPoisonable(item) && poisoned,
    };
  }

  const wish = $derived(item ? wishFor(item, artifact) : null);
  const presetShown = $derived(!!preset && !!wish && preset.itemId === wish.item.id && preset.artifactName === wish.artifact?.name);
  const proofLabel = $derived(item ? capitalize(proofWord(item) ?? "erodeproof") : "");
</script>

<div class="wide">
  <div class="panel calc">
    <h3 class="no-id">What to type for a wish</h3>
    <div class="row">
      <select aria-label="Common wishes" bind:value={presetKey} onchange={usePreset}>
        <option value="">Common wishes</option>
        {#each WISH_PRESET_GROUPS as group, groupIndex}
          <optgroup label={group.title}>
            {#each group.presets as listed, presetIndex}
              <option value="{groupIndex}:{presetIndex}">{presetText(listed)}</option>
            {/each}
          </optgroup>
        {/each}
      </select>
    </div>
    <div class="row">
      <MultiSelect
        label="Item to wish for"
        placeholder="Item, e.g. cloak of magic resistance"
        options={OPTIONS}
        bind:selected={pickedIds}
        single
      />
    </div>
    {#if item}
      <div class="row">
        {#if artifact}
          <label
            >Artifacts already in this game<input type="number" min="0" style="width:4.5rem" aria-label="Artifacts already in this game" bind:value={artifactsExisting} /></label
          >
        {/if}
        {#if asksQuantity(item, artifact)}
          <label>How many<input type="number" min="1" style="width:4.5rem" aria-label="How many" bind:value={quantity} /></label>
        {/if}
        <select aria-label="Blessed, uncursed or cursed" bind:value={buc}>
          <option value="">Blessed or cursed: leave out</option>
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
        <p>Comes out as typed {percent(wishChance(wish))} of the time with Luck 0 or more.</p>
        {#if preset && presetShown}<p class="mute">{preset.gives}</p>{/if}
        <ul class="wish-notes">
          {#each wishNotes(wish) as note}
            <li><code>{note.part}</code> <span class="outcome">{note.outcome}</span> <BucText text={note.text} /></li>
          {/each}
        </ul>
      {:else}
        <p class="mute">Pick an item to see what to type.</p>
      {/if}
    </div>
    <Sources refs="src/objnam.c readobjnam() · src/objnam.c readobjnam_preparse() · src/objnam.c add_erosion_words() · src/mkobj.c mksobj_init() · src/read.c recharge() · src/artifact.c nartifact_exist() · src/artifact.c artifact_name() · src/do_name.c oname() · src/artifact.c touch_artifact()" />
  </div>
</div>

<style>
  .wish-text { font-size: 1rem; user-select: all; }
  .wish-notes { margin: 0.5rem 0 0; }
  .outcome { font: 0.8rem/1.5 var(--mono); padding: 0 0.4rem; border: 1px solid var(--rule-hi); color: var(--mute); white-space: nowrap; }
</style>
