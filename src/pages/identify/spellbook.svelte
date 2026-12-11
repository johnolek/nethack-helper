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
<li>A <strong><span class="blessed">blessed</span></strong> book never backfires.</li>
<li>A <strong><span class="cursed">cursed</span></strong> book always backfires.</li>
<li>Dropping a spellbook on an altar gives a black flash if it is <span class="cursed">cursed</span> and an amber flash if it is <span class="blessed">blessed</span>.</li>
<li>An <strong><span class="uncursed">uncursed</span></strong> book backfires when a roll from 1 to 20 is higher than Intelligence + 4 + half your experience level − 2 × the book's level.</li>
<li>Wearing lenses adds 2 to that total.</li>
<li>A book with the "dull" cover can put you to sleep when you start reading it.</li>
<li>It cannot while you are confused or resist sleep.</li>
<li>Higher Wisdom makes the sleep less likely.</li>
</ul>
<SpellbookOdds />
<h3>What a backfire does</h3>
<ul>
<li>A backfire picks one effect at random from this list. A book of level 3 picks from the first 3.
<ol>
<li>It teleports you.</li>
<li>It aggravates monsters.</li>
<li>It blinds you for 250 to 349 turns.</li>
<li>It takes your gold.</li>
<li>It confuses you for 16 to 22 turns.</li>
<li>It poisons you through the pages.</li>
<li>It explodes in your face.</li>
</ol></li>
<li>A level 1 book can only teleport you.</li>
<li>You are then helpless for as long as the reading would have taken.</li>
<li>The book crumbles to dust 33% of the time.</li>
<li>After an explosion it always crumbles.</li>
</ul>
<p class="src">src/spell.c study_book() · src/spell.c cursed_book()</p>
