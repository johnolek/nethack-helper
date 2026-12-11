<script module lang="ts">
  export const summary = "Starts with force bolt, a cloak of magic resistance and random magic items.";
  export { earlyDangers };
</script>

{#snippet earlyDangers()}
<h2>Early dangers</h2>
<ul>
<li>Force bolt costs 5 energy. A human or orcish Wizard starts with 6 to 8 energy and an elven or gnomish one with 7 to 9.</li>
<li>At experience level 1 a Wizard regains energy every 18 turns. Each time it is 1 or 2 points, or 1 to 3 when Intelligence plus Wisdom is 30 or more.</li>
<li>A human Wizard starts with AC 9 and 12 HP. A Wizard of any other race starts with AC 9 and 11 HP.</li>
<li>In the Gnomish Mines outside Minetown, gnomes and dwarves are peaceful to a gnomish Wizard and hostile to a human, elven or orcish one.</li>
</ul>
<p class="src">include/spell.h SPELL_LEV_PW · src/exper.c newpw() · src/allmain.c regen_pw() · src/role.c const struct Role roles · src/do_wear.c find_ac() · src/makemon.c peace_minded() · src/role.c const struct Race races</p>
{/snippet}

<script lang="ts">
  import GnomishCharacters from "./shared/GnomishCharacters.svelte";
</script>

<GnomishCharacters />

<h2>Spellbooks</h2>
<ul>
<li>A Wizard knows level 1 spellbooks of every school from the start.</li>
<li>Skill in a school identifies its books: Basic up to level 3, Skilled up to level 5, Expert up to level 7.</li>
<li>When reading an uncursed spellbook could backfire, a Wizard is asked first (<span class="msg">This spellbook is difficult to comprehend. Continue?</span>).</li>
<li>Other roles get no warning.</li>
</ul>
<p class="src">src/spell.c skill_based_spellbook_id() · src/spell.c study_book()</p>

<h2>Energy and gear</h2>
<ul>
<li>A Wizard regains energy once every (38 − experience level) ÷ 2 turns, rounded down. That is every 18 turns at experience level 1, every 9 at level 20 and every 4 at level 30.</li>
<li>Other roles take (38 − experience level) × 2 ÷ 3 turns.</li>
<li>Without energy regeneration, no role regains energy while Stressed or worse.</li>
<li>A cornuthaum gives a Wizard clairvoyance and +1 Charisma.</li>
<li>On anyone else a cornuthaum blocks clairvoyance and costs 1 Charisma.</li>
<li>Wielding a quarterstaff takes 3 off the spellcasting penalty for any role.</li>
</ul>
<p class="src">src/allmain.c regen_pw() · src/do_wear.c Helmet_on() · src/worn.c CORNUTHAUM · src/spell.c percent_success()</p>
