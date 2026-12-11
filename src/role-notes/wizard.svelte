<script module lang="ts">
  export const summary = "Starts with force bolt, a cloak of magic resistance and random magic items.";
</script>

<script lang="ts">
  import GnomishCharacters from "./shared/GnomishCharacters.svelte";
</script>

<GnomishCharacters />

<h2>Spellbooks</h2>
<ul>
<li>A Wizard knows level 1 spellbooks of every school from the start.</li>
<li>Skill in a school identifies its books: Basic up to level 3, Skilled up to level 5, Expert up to level 7.</li>
<li>When reading an uncursed spellbook could fail, a Wizard is asked first (<span class="msg">This spellbook is difficult to comprehend. Continue?</span>).</li>
<li>Other roles get no warning.</li>
</ul>
<p class="src">src/spell.c skill_based_spellbook_id() · src/spell.c study_book()</p>

<h2>Power and gear</h2>
<ul>
<li>A Wizard below Stressed regains energy about every (38 − level) ÷ 2 turns.</li>
<li>Other roles take (38 − level) × 2 ÷ 3 turns.</li>
<li>Cornuthaum on a Wizard: clairvoyance and +1 Charisma.</li>
<li>Cornuthaum on anyone else: blocks clairvoyance and costs 1 Charisma.</li>
<li>Wielding a quarterstaff takes 3 off the spellcasting penalty for any role.</li>
</ul>
<p class="src">src/allmain.c regen_pw() · src/do_wear.c Helmet_on() · src/worn.c CORNUTHAUM · src/spell.c percent_success()</p>
