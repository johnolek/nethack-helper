<script module lang="ts">
  export const title = "Identify: Spellbooks";
</script>

<script lang="ts">
  import PriceCalculator from "../../components/PriceCalculator.svelte";
  import SpellbookOdds from "../../components/SpellbookOdds.svelte";
</script>

<p class="lead">Spellbook covers are shuffled every game. A book's base price is always 100 times its spell level.</p>

<h2>Narrow it down by price</h2>
<PriceCalculator itemClass="spellbook" />
<p class="src">include/objects.h #define SPELL(</p>

<h2>Before you use it</h2>
<ul>
<li>A <strong>blessed</strong> book never backfires.</li>
<li>A <strong>cursed</strong> book always backfires.</li>
<li>An altar shows which is which.</li>
<li>An <strong>uncursed</strong> book backfires when a d20 roll is higher than Intelligence + 4 + half your experience level − 2 × the book's level.
<ul>
<li>Wearing lenses adds 2.</li>
</ul></li>
<li>A book with the "dull" cover can put you to sleep when you start reading it.
<ul>
<li>Not while you are confused or resist sleep.</li>
<li>Higher Wisdom makes it less likely.</li>
</ul></li>
</ul>
<SpellbookOdds />
<h3>What a backfire does</h3>
<ul>
<li>A backfire rolls a number below the book's level and takes that entry from this list:
<ul>
<li>Teleports you.</li>
<li>Aggravates monsters.</li>
<li>Blinds you for 250 to 349 turns.</li>
<li>Takes your gold.</li>
<li>Confuses you for 16 to 22 turns.</li>
<li>Poisons you through the pages.</li>
<li>Explodes in your face.</li>
</ul></li>
<li>A level 1 book can only teleport you.</li>
<li>You are then helpless for as long as the reading would have taken.</li>
<li>The book crumbles to dust 1 time in 3.</li>
<li>After an explosion it always crumbles.</li>
</ul>
<p class="src">src/spell.c study_book() · src/spell.c cursed_book()</p>
