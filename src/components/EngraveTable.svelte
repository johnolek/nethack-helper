<script lang="ts">
  import { WAND_ENGRAVE, type EngraveTell } from "../data/item-notes";
  import { itemsOf, type Item } from "../lib/objects";
  import BucText from "./BucText.svelte";
  import ItemChips from "./ItemChips.svelte";
  import Sources from "./Sources.svelte";

  /** The wands that print the same thing when engraved with */
  interface EngraveGroup {
    key: string;
    tell: EngraveTell | undefined;
    wands: Item[];
  }

  // Wands with a message of their own come between "needs" and "stop"
  const GROUP_ORDER = ["auto", "vanish", "needs", "stop", "nothing"];
  const OWN_MESSAGE_RANK = 2.5;

  function rank(group: EngraveGroup): number {
    const index = GROUP_ORDER.indexOf(group.key);
    return index < 0 ? OWN_MESSAGE_RANK : index;
  }

  function engraveGroups(): EngraveGroup[] {
    const groups = new Map<string, EngraveGroup>();
    for (const wand of itemsOf("wand")) {
      const tell = WAND_ENGRAVE.byName[wand.name];
      const key = tell?.auto ? "auto" : (tell?.group ?? wand.name);
      const group = groups.get(key) ?? { key, tell, wands: [] };
      group.wands.push(wand);
      groups.set(key, group);
    }
    return [...groups.values()].sort((a, b) => rank(a) - rank(b));
  }

  function conclusion(group: EngraveGroup): string {
    if (group.key === "auto") return "The game identifies the wand.";
    if (group.key === "vanish") return "It is one of these three. The message is printed only when the square had an engraving.";
    if (group.key === "nothing") return `It is one of these ${group.wands.length}. Their prices tell some of them apart.`;
    return group.tell?.what ?? "";
  }
</script>

<div class="wide">
  <div class="table-wrap">
    <table>
      <thead>
        <tr><th>What you see</th><th>Wand</th><th>What it means</th></tr>
      </thead>
      <tbody>
        {#each engraveGroups() as group}
          <tr>
            <td>
              {#if group.key === "auto"}
                <span>The game names the wand: <span class="msg">This is a wand of digging!</span> Or its effect is plain to see.</span>
              {:else if group.key === "nothing"}
                <span>No message. The game asks what to write.</span>
              {:else if group.key === "needs"}
                <span>The engraving already on the square changes into different words</span>
              {:else}
                <span class="msg">{group.tell?.msg}</span>
              {/if}
            </td>
            <td><ItemChips items={group.wands} chances={group.key !== "auto"} /></td>
            <td><BucText text={conclusion(group)} /></td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  <Sources refs={WAND_ENGRAVE.src} />
</div>
