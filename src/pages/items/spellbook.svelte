<script module lang="ts">
  export const title = "Spellbooks";
</script>

<script lang="ts">
  import ItemTable from "../../components/ItemTable.svelte";
</script>

<h2>Learning and casting</h2>
<ul>
<li>Reading takes more turns the higher the book's level.</li>
<li>After an interruption, reading the same book again continues where you stopped.</li>
<li>A "plain" spellbook is always blank paper.</li>
<li>A "paperback" book is a novel. Reading it teaches no spell.</li>
</ul>
<h3>Learning</h3>
<ul>
<li>A <span class="blessed">blessed</span> book is always learned.</li>
<li>A <span class="cursed">cursed</span> book always backfires.</li>
<li>An <span class="uncursed">uncursed</span> book backfires when a roll from 1 to 20 is higher than Intelligence + 4 + half your experience level − 2 × the book's level.</li>
<li>Wearing lenses adds 2 to that total.</li>
<li>A backfire has one of the effects under <a href="#/identify/spellbook/what-a-backfire-does">What a backfire does</a>. The book then crumbles to dust 33% of the time.</li>
<li>Learning a spell, or reading its book again, sets its memory to 20,000 turns.</li>
<li>With more than 2,000 turns left, the game asks before you reread.</li>
</ul>
<h3>Casting</h3>
<ul>
<li><kbd>Z</kbd> casts.</li>
<li>A spell costs 5 energy (Pw on the status line) per spell level.</li>
<li>The cast menu shows each spell's failure rate and memory left.</li>
<li>Each successful cast adds the spell's level to the practice of its school.</li>
<li>Schools advance with <code>#enhance</code> like weapon skills.</li>
</ul>
<h3>What changes the failure rate</h3>
<ul>
<li>Metal body armor, a shield, and a metal helmet, gloves or boots raise it.</li>
<li>A robe halves the body armor penalty.</li>
<li>Without metal body armor, a robe lowers the failure rate.</li>
<li>Wielding a quarterstaff lowers it a little.</li>
</ul>
<p class="src">src/spell.c study_book() · src/spell.c percent_success() · src/spell.c spelleffects() · include/objects.h SPELL("blank paper"</p>

<h2>Every spellbook</h2>
<ItemTable itemClass="spellbook" sort="level" />
<p class="src">Spell · include/objects.h #define SPELL(</p>
