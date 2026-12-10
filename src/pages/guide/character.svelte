<script module lang="ts">
  export const title = "Your character";
  export const summary = "Attributes, what exercises them, and what each one changes";
</script>

<script lang="ts">
  import GuidePage from "../../components/GuidePage.svelte";
</script>

<GuidePage {title} glyph="@" color="yellow">
<h2>Attributes</h2>
<p>Strength, Dexterity, Constitution, Intelligence, Wisdom and Charisma run from 3 up to a limit set by your <a href="#/guide/races/attribute-limits">race</a>. Strength above 18 is written 18/01 to 18/100.</p>

<h3>Strength</h3>
<div class="table-wrap">
<table>
<thead><tr><th>Strength</th><th class="num">To hit</th><th class="num">Damage</th></tr></thead>
<tbody>
<tr><td>3 to 5</td><td class="num">&minus;2</td><td class="num">&minus;1</td></tr>
<tr><td>6 or 7</td><td class="num">&minus;1</td><td class="num">0</td></tr>
<tr><td>8 to 15</td><td class="num">0</td><td class="num">0</td></tr>
<tr><td>16</td><td class="num">0</td><td class="num">+1</td></tr>
<tr><td>17</td><td class="num">+1</td><td class="num">+1</td></tr>
<tr><td>18</td><td class="num">+1</td><td class="num">+2</td></tr>
<tr><td>18/01 to 18/49</td><td class="num">+1</td><td class="num">+3</td></tr>
<tr><td>18/50 to 18/75</td><td class="num">+2</td><td class="num">+3</td></tr>
<tr><td>18/76 to 18/90</td><td class="num">+2</td><td class="num">+4</td></tr>
<tr><td>18/91 to 18/99</td><td class="num">+2</td><td class="num">+5</td></tr>
<tr><td>18/100 and up</td><td class="num">+3</td><td class="num">+6</td></tr>
</tbody>
</table>
</div>
<ul>
<li>Below experience level 3 you get +1 to hit on top of the table.</li>
<li>Strength and Constitution together set how much you can carry. See <a href="#/guide/items/weight-and-carrying-capacity">Weight and carrying capacity</a>.</li>
</ul>
<p class="src">src/weapon.c abon() · src/weapon.c dbon() · src/hack.c weight_cap()</p>

<h3>Dexterity</h3>
<div class="table-wrap">
<table>
<thead><tr><th>Dexterity</th><th class="num">To hit</th></tr></thead>
<tbody>
<tr><td>3</td><td class="num">&minus;3</td></tr>
<tr><td>4 or 5</td><td class="num">&minus;2</td></tr>
<tr><td>6 or 7</td><td class="num">&minus;1</td></tr>
<tr><td>8 to 14</td><td class="num">0</td></tr>
<tr><td>15 and up</td><td class="num">+1 for each point above 14</td></tr>
</tbody>
</table>
</div>
<p class="src">src/weapon.c abon()</p>

<h3>Constitution</h3>
<p>Added to the hit points you gain at each new experience level.</p>
<div class="table-wrap">
<table>
<thead><tr><th>Constitution</th><th class="num">Hit points per level</th></tr></thead>
<tbody>
<tr><td>3</td><td class="num">&minus;2</td></tr>
<tr><td>4 to 6</td><td class="num">&minus;1</td></tr>
<tr><td>7 to 14</td><td class="num">0</td></tr>
<tr><td>15 or 16</td><td class="num">+1</td></tr>
<tr><td>17</td><td class="num">+2</td></tr>
<tr><td>18</td><td class="num">+3</td></tr>
<tr><td>19 and up</td><td class="num">+4</td></tr>
</tbody>
</table>
</div>
<p class="src">src/attrib.c newhp()</p>

<h3>Intelligence, Wisdom, Charisma</h3>
<ul>
<li>Each role casts spells with Intelligence or Wisdom. The role&rsquo;s page says which.</li>
<li>Half your Wisdom widens the roll for the energy you gain at each new level.</li>
<li>Charisma changes shop prices. See <a href="#/identify/price">Price identification</a>.</li>
</ul>
<p class="src">src/exper.c newpw() · src/spell.c percent_success() · src/shk.c get_cost(</p>

<h2>Exercise</h2>
<ul>
<li>Strength, Dexterity, Constitution and Wisdom drift with what you do. Intelligence and Charisma do not.</li>
<li>Each helpful act may add a point of exercise. The chance falls as the attribute rises and is zero at 18.</li>
<li>Each harmful act removes a point half the time.</li>
<li>Every 800 to 999 turns the game looks at each total. A positive one may raise the attribute by 1 and a negative one may lower it by 1. Then each total is halved.</li>
<li>Exercise cannot raise an attribute above 18.</li>
<li>While polymorphed, only Wisdom is exercised.</li>
</ul>
<div class="table-wrap">
<table>
<thead><tr><th>While you are</th><th>Effect</th><th>Checked</th></tr></thead>
<tbody>
<tr><td>Not hungry</td><td>Constitution up</td><td>Every 10 turns</td></tr>
<tr><td>Satiated</td><td>Dexterity down</td><td>Every 10 turns</td></tr>
<tr><td>Weak</td><td>Strength down</td><td>Every 10 turns</td></tr>
<tr><td>Fainting</td><td>Constitution down</td><td>Every 10 turns</td></tr>
<tr><td>Stressed</td><td>Strength up</td><td>Every 10 turns</td></tr>
<tr><td>Strained</td><td>Strength up, Dexterity down</td><td>Every 10 turns</td></tr>
<tr><td>Overtaxed</td><td>Dexterity down, Constitution down</td><td>Every 10 turns</td></tr>
<tr><td>Regenerating by an intrinsic</td><td>Strength up</td><td>Every 5 turns</td></tr>
<tr><td>Sick or vomiting</td><td>Constitution down</td><td>Every 5 turns</td></tr>
<tr><td>Confused or hallucinating</td><td>Wisdom down</td><td>Every 5 turns</td></tr>
<tr><td>Fumbling, stunned or on wounded legs</td><td>Dexterity down</td><td>Every 5 turns</td></tr>
</tbody>
</table>
</div>
<ul>
<li>Many single acts count too: fighting, kicking, searching, praying, casting.</li>
<li>The change comes with a line such as <span class="msg">You must have been exercising diligently.</span></li>
</ul>
<p class="src">Attribute#Exercise · src/attrib.c exercise() · src/attrib.c exerper() · src/attrib.c exerchk() · src/attrib.c exertext</p>

<h2>Other ways an attribute changes</h2>
<ul>
<li>Potion of gain ability: uncursed raises one random attribute by 1, blessed raises all six by 1, cursed does nothing.</li>
<li>These can go past 18, up to the race&rsquo;s limit.</li>
<li>Poison lowers an attribute. Which one depends on where the poison came from.</li>
<li>A potion or spell of restore ability brings a lowered attribute back to its former high.</li>
</ul>
<p class="src">src/potion.c peffect_gain_ability() · src/attrib.c adjattrib() · src/attrib.c poisoned() · src/potion.c peffect_restore_ability()</p>
</GuidePage>
