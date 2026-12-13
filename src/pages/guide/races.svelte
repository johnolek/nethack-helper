<script module lang="ts">
  export const title = "Races";
  export const summary = "What each race changes: roles, HP, attribute limits, kit, who is peaceful";
</script>

<script lang="ts">
  import GuidePage from "../../components/GuidePage.svelte";
  import Tile from "../../components/Tile.svelte";
  import { femaleTile, monsterByName } from "../../lib/monsters";
  import { capitalize } from "../../lib/text";
</script>

{#snippet race(name: string)}
  {@const monster = monsterByName(name)}
  <span class="race">{#if monster}<Tile tile={monster.tile} size={32} /><Tile tile={femaleTile(monster)} size={32} />{/if}{capitalize(name)}</span>
{/snippet}

<GuidePage {title} glyph="h" color="red">
  {#snippet lead()}What choosing a human, elf, dwarf, gnome or orc changes for the rest of the game.{/snippet}

<h2>The five races</h2>
<div class="table-wrap">
<table>
<thead><tr><th>Race</th><th>Alignment</th><th>Roles</th><th>Starts with</th></tr></thead>
<tbody>
<tr><td>{@render race("human")}</td><td>Any the role allows</td><td>All thirteen</td><td>Nothing extra</td></tr>
<tr><td>{@render race("elf")}</td><td>Chaotic</td><td>Priest, Ranger, Wizard</td><td>Infravision. Sleep resistance at experience level 4.</td></tr>
<tr><td>{@render race("dwarf")}</td><td>Lawful</td><td>Archeologist, Caveman, Valkyrie</td><td>Infravision</td></tr>
<tr><td>{@render race("gnome")}</td><td>Neutral</td><td>Archeologist, Caveman, Healer, Ranger, Wizard</td><td>Infravision</td></tr>
<tr><td>{@render race("orc")}</td><td>Chaotic</td><td>Barbarian, Ranger, Rogue, Wizard</td><td>Infravision, poison resistance</td></tr>
</tbody>
</table>
</div>
<ul>
<li>Choosing an elf, dwarf, gnome or orc sets your alignment. Your god is your role&rsquo;s god of that alignment.</li>
<li>Infravision shows warm-blooded monsters in the dark when they are in your line of sight.</li>
</ul>
<p class="src">src/role.c const struct Race races · src/role.c validrace() · src/attrib.c elf_abil · src/attrib.c orc_abil · src/polyself.c PROPSET(INFRAVISION</p>

<h2>Hit points and energy</h2>
<p>Your role and your race each add to HP and energy. Each row is what the race adds.</p>
<div class="table-wrap">
<table>
<thead><tr><th>Race</th><th class="num">HP at start</th><th class="num">HP per level, early</th><th class="num">HP per level, late</th><th class="num">Energy at start</th><th class="num">Energy per level</th></tr></thead>
<tbody>
<tr><td>Human</td><td class="num">2</td><td class="num">1&ndash;2</td><td class="num">1</td><td class="num">1</td><td class="num">+2</td></tr>
<tr><td>Elf</td><td class="num">1</td><td class="num">1</td><td class="num">1</td><td class="num">2</td><td class="num">+3</td></tr>
<tr><td>Dwarf</td><td class="num">4</td><td class="num">1&ndash;3</td><td class="num">2</td><td class="num">0</td><td class="num">+0</td></tr>
<tr><td>Gnome</td><td class="num">1</td><td class="num">1</td><td class="num">0</td><td class="num">2</td><td class="num">+2</td></tr>
<tr><td>Orc</td><td class="num">1</td><td class="num">1</td><td class="num">0</td><td class="num">1</td><td class="num">+1</td></tr>
</tbody>
</table>
</div>
<ul>
<li>The role sets the experience level where early ends and late begins. That is 10 to 14 for most roles and 20 for the Healer.</li>
<li>The energy gained at a new experience level is a roll plus fixed amounts. Half your Wisdom and your role set the size of the roll. The Energy per level column is the fixed amount the race adds.</li>
</ul>
<p class="src">src/role.c const struct Race races · src/attrib.c newhp() · src/exper.c newpw()</p>

<h2>Attribute limits</h2>
<p>The highest your own score in each attribute can go. The lowest is 3 for every race.</p>
<div class="table-wrap">
<table>
<thead><tr><th>Race</th><th class="num">Str</th><th class="num">Int</th><th class="num">Wis</th><th class="num">Dex</th><th class="num">Con</th><th class="num">Cha</th></tr></thead>
<tbody>
<tr><td>Human</td><td class="num">18/100</td><td class="num">18</td><td class="num">18</td><td class="num">18</td><td class="num">18</td><td class="num">18</td></tr>
<tr><td>Elf</td><td class="num">18</td><td class="num">20</td><td class="num">20</td><td class="num">18</td><td class="num">16</td><td class="num">18</td></tr>
<tr><td>Dwarf</td><td class="num">18/100</td><td class="num">16</td><td class="num">16</td><td class="num">20</td><td class="num">20</td><td class="num">16</td></tr>
<tr><td>Gnome</td><td class="num">18/50</td><td class="num">19</td><td class="num">18</td><td class="num">18</td><td class="num">18</td><td class="num">18</td></tr>
<tr><td>Orc</td><td class="num">18/50</td><td class="num">16</td><td class="num">16</td><td class="num">18</td><td class="num">18</td><td class="num">16</td></tr>
</tbody>
</table>
</div>
<p class="src">src/role.c const struct Race races · src/attrib.c adjattrib()</p>

<h2>Starting kit</h2>
<p>A race swaps some of the role&rsquo;s starting items for its own kind and starts out knowing its own gear by sight.</p>
<div class="table-wrap">
<table>
<thead><tr><th>Race</th><th>Swapped</th><th>Added</th><th>Recognizes</th></tr></thead>
<tbody>
<tr><td>Elf</td><td>Dagger, spear, short sword, bow, arrows and helmet become the elven kind. A cloak of displacement becomes an elven cloak. A cram ration becomes a lembas wafer.</td><td>A Priest or Wizard gets one of wooden flute, tooled horn, wooden harp, bell, bugle, leather drum</td><td>All elven weapons and armor</td></tr>
<tr><td>Dwarf</td><td>Spear, short sword and helmet become the dwarvish kind. A lembas wafer becomes a cram ration.</td><td></td><td>All dwarvish weapons and armor</td></tr>
<tr><td>Gnome</td><td>A bow becomes a crossbow. Arrows become crossbow bolts.</td><td></td><td></td></tr>
<tr><td>Orc</td><td>Dagger, spear, short sword, bow, arrows, helmet, small shield, ring mail and chain mail become the orcish kind. A cram ration or lembas wafer becomes a tripe ration.</td><td>Every role but Wizard gets two random food items</td><td>All orcish weapons and armor</td></tr>
</tbody>
</table>
</div>
<ul>
<li>An orc&rsquo;s random starting ring is never poison resistance.</li>
</ul>
<p class="src">src/u_init.c inv_subs · src/u_init.c u_init_race() · src/u_init.c ini_inv_obj_substitution() · src/u_init.c orcs start with poison resistance</p>

<h2>Who is peaceful</h2>
<div class="table-wrap">
<table>
<thead><tr><th>Race</th><th>Created peaceful</th><th>Created hostile</th></tr></thead>
<tbody>
<tr><td>Human</td><td></td><td>Gnomes, orcs</td></tr>
<tr><td>Elf</td><td>Elves</td><td>Orcs</td></tr>
<tr><td>Dwarf</td><td>Dwarves, gnomes</td><td>Orcs</td></tr>
<tr><td>Gnome</td><td>Dwarves, gnomes</td><td>Humans</td></tr>
<tr><td>Orc</td><td></td><td>Humans, elves, dwarves</td></tr>
</tbody>
</table>
</div>
<ul>
<li>Each kind covers all of its monsters, such as a dwarf lord or a Woodland-elf. Your alignment plays no part.</li>
<li>These rules skip a monster that is always peaceful or always hostile. They also skip your quest leader, guardians and nemesis.</li>
<li>Every other monster is hostile when its alignment is on the other side from yours. One on your side is usually peaceful.</li>
<li>When you are a dwarf or a gnome, a Gnomish Mines level replaces 67% of the monsters of your own race that it would place with a random monster.</li>
<li><a href="#/guide/monsters/peaceful-monsters">Peaceful monsters</a> says what attacking one costs.</li>
</ul>
<p class="src">src/role.c const struct Race races · src/makemon.c peace_minded() · include/mondata.h race_peaceful · src/sp_lev.c create_monster()</p>

<h2>Other differences</h2>
<h3>Elf</h3>
<ul>
<li>An elf gets +1 to hit orcs, in melee and with missiles.</li>
<li>An elf gets +1 to hit with any bow, and +1 more with an elven bow.</li>
<li>An elven arrow an elf fires from an elven bow does 1 more damage.</li>
<li>An elf's volley maximum with elven arrows fired from an elven bow is 1 higher.</li>
<li>A lembas wafer gives an elf 1000 nutrition in place of 800.</li>
<li>Cutting down a tree costs an elf 1 alignment.</li>
</ul>
<h3>Dwarf</h3>
<ul>
<li>A dwarf digs twice as fast.</li>
<li>A dwarf standing on a floor or corridor square with something buried under it gives <span class="msg">You sense something below your feet.</span> It does not work while riding, flying, levitating or polymorphed.</li>
<li>A cram ration gives a dwarf 700 nutrition in place of 600.</li>
</ul>
<h3>Gnome</h3>
<ul>
<li>A gnome's volley maximum with crossbow bolts is 1 higher.</li>
<li>A gnome's crossbow volley is cut down below Strength 16. Other races need Strength 18.</li>
<li>An uncursed touchstone identifies gems for a gnome, as it does for an Archeologist. Other characters need a <span class="blessed">blessed</span> one.</li>
</ul>
<h3>Orc</h3>
<ul>
<li>An orc eating an orc corpse is not cannibalism.</li>
<li>A tripe ration does not make an orc vomit.</li>
<li>A lembas wafer gives an orc 600 nutrition in place of 800.</li>
<li>An orc's volley maximum with orcish arrows fired from an orcish bow is 1 higher.</li>
</ul>
<p class="src">src/uhitm.c find_roll_to_hit() · src/dothrow.c thitmonst() · src/dothrow.c multishot_class_bonus() · src/dothrow.c throw_obj() · src/uhitm.c hmon_hitmon_weapon_ranged() · src/eat.c adj_victual_nutrition() · src/eat.c CANNIBAL_ALLOWED · src/eat.c fprefx() · src/dig.c dig() · src/dungeon.c earth_sense() · src/apply.c use_stone()</p>

<h2>Your own race</h2>
<ul>
<li>Eating a corpse of your own race is cannibalism unless you are an orc or a Caveman. See <a href="#/guide/survival/eating">Eating</a>.</li>
<li><a href="#/guide/dungeon/altars">Altars</a> covers offering a corpse of your own race.</li>
<li>A scroll of genocide that names your own race kills you.</li>
</ul>
<p class="src">src/eat.c maybe_cannibal() · src/pray.c sacrifice_your_race() · src/read.c do_genocide()</p>
</GuidePage>

<style>
  .race { display: inline-flex; align-items: center; gap: 0.5rem; }
  .race :global(.tile) { background-color: #000; }
</style>
