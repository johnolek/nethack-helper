<script lang="ts" module>
  // Kept while you move between pages. Cleared when the site reloads.
  let pasted = $state("");
</script>

<script lang="ts">
  import { leanOf, lineWithQuote, quoteText, readDiscoveries, type Candidates, type Lean, type LeftOut } from "../lib/discoveries";
  import { itemHref, itemNoteText, totalProbability } from "../lib/objects";
  import { priceSettings } from "../lib/price-settings.svelte";
  import { charismaBandText } from "../lib/shop-prices";
  import { listWithAnd, percentOf } from "../lib/text";
  import Sources from "./Sources.svelte";
  import SuckerField from "./SuckerField.svelte";

  const LEANS: { lean: Lean; title: string }[] = [
    { lean: "good", title: "Good" },
    { lean: "neutral", title: "Neutral" },
    { lean: "bad", title: "Bad" },
  ];
  const LEFT_OUT_TEXT: Record<LeftOut, string> = {
    lowSell: "The lowest sell price was left out. It fits none of these.",
    noSell: "The sell price was left out. It fits none of these.",
    nothing: "These prices were left out. They fit none of these.",
  };

  const reading = $derived(pasted.trim() ? readDiscoveries(pasted, priceSettings.sucker) : null);
</script>

{#snippet leanGroup(candidates: Candidates, lean: Lean, title: string)}
  {@const types = candidates.types.filter((item) => leanOf(item) === lean)}
  {@const total = totalProbability(candidates.types)}
  {#if types.length}
    <div class="lean {lean}">
      <span class="lean-head">{title}{total && types.length < candidates.types.length ? ` ${percentOf(totalProbability(types), total)}` : ""}</span>
      <span class="chips">
        {#each types as item}
          <a class="chip" href={itemHref(item)} data-tip={itemNoteText(item) || undefined}
            >{item.name}{#if total && candidates.types.length > 1}<small>{percentOf(item.probability, total)}</small>{/if}</a
          >
        {/each}
      </span>
    </div>
  {/if}
{/snippet}

<div class="wide">
  <div class="panel calc">
    <h3 class="no-id">What have you discovered?</h3>
    <textarea class="paste" rows="10" spellcheck="false" aria-label="Discoveries list" placeholder="Paste the list from \ here" bind:value={pasted}></textarea>
    <div class="row"><SuckerField /></div>
    <div class="out">
      {#if reading && !reading.candidates.length && !reading.known.length}
        <p>No line here looks like a discovery.</p>
      {:else if reading}
        {@const evidence = listWithAnd(reading.evidence.map(lineWithQuote))}
        {@const bands = listWithAnd(reading.fitting.map((terms) => charismaBandText(terms.cha)))}
        {#if !reading.evidence.length}
          <p>Unable to infer your Charisma because no identified item has a buy price.</p>
        {:else if reading.misfits.length}
          <p>These prices don't fit a single Charisma value: {evidence}. Some prices may have come from when you had a different Charisma value.</p>
        {:else if reading.fitting.length === 1}
          <p>{bands} fits {evidence}.</p>
        {:else}
          <p>{evidence} {reading.evidence.length > 1 ? "fit" : "fits"} {bands}</p>
        {/if}
        {#if reading.candidates.length}
          <div class="table-wrap">
            <table class="rows">
              <thead>
                <tr><th>Looks like</th><th>Prices seen</th><th>Can be</th></tr>
              </thead>
              <tbody>
                {#each reading.candidates as candidates}
                  <tr>
                    <td class="game">{candidates.line.text}</td>
                    <td class="game">{quoteText(candidates.line)}</td>
                    <td>
                      {#each LEANS as { lean, title }}{@render leanGroup(candidates, lean, title)}{/each}
                      {#if candidates.leftOut}<div class="mute">{LEFT_OUT_TEXT[candidates.leftOut]}</div>{/if}
                    </td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        {:else}
          <p>No unidentified line here has a price.</p>
        {/if}
        {#if reading.unread.length}
          <p class="mute">Lines not read: {reading.unread.map((line) => line.text).join(", ")}.</p>
        {/if}
      {/if}
    </div>
    <Sources refs="src/o_init.c dodiscovered() · src/objnam.c obj_typename() · src/shk.c record_price_quote() · src/shk.c get_cost() · src/shk.c set_cost()" />
  </div>
</div>

<style>
  .calc td.game { font: 0.84rem var(--mono); }
  .lean { display: flex; gap: 0.6rem; align-items: baseline; margin: 0.25rem 0; }
  .lean-head { flex: none; width: 6.5rem; font: 700 0.8rem/1.5 var(--mono); color: var(--mute); }
  .lean .chip { text-decoration: none; }
  .lean .chip small { color: inherit; opacity: 0.75; }
  .lean.good .lean-head, .lean.good .chip { color: var(--c-green); border-color: var(--c-green); }
  .lean.bad .lean-head, .lean.bad .chip { color: var(--c-red); border-color: var(--c-red); }
</style>
