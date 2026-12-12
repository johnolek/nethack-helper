<script module lang="ts">
  export const title = "Your character";
  export const summary = "Attributes, exercise, intrinsics, magic resistance, alignment record, crowning, polymorph";
</script>

<script lang="ts">
  import GuidePage from "../../components/GuidePage.svelte";
  import PropertySources from "../../components/PropertySources.svelte";
</script>

<GuidePage {title} glyph="@" color="yellow">
  {#snippet lead()}What your attributes, intrinsics and alignment record do, what changes them, and what polymorph does to you.{/snippet}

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
<p>Your Constitution adds to the HP you gain at each new experience level.</p>
<div class="table-wrap">
<table>
<thead><tr><th>Constitution</th><th class="num">HP per level</th></tr></thead>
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
<li>Each new experience level gives you a random amount of energy. Half your Wisdom is added to the highest amount that roll can give.</li>
<li>Charisma changes shop prices. See <a href="#/identify/price">Price identification</a>.</li>
</ul>
<p class="src">src/exper.c newpw() · src/spell.c percent_success() · src/shk.c get_cost(</p>

<h2>Exercise</h2>
<ul>
<li>Strength, Dexterity, Constitution and Wisdom rise and fall with what you do. Intelligence and Charisma do not.</li>
<li>Each helpful act may add a point of exercise. The chance falls as the attribute rises and is zero at 18.</li>
<li>Each harmful act removes a point 50% of the time.</li>
<li>Every 800 to 999 turns the game looks at each total. A positive one may raise the attribute by 1 and a negative one may lower it by 1. Then each total is halved.</li>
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
<li>Single acts such as fighting, kicking, searching, praying and casting count too.</li>
<li>The change comes with a line such as <span class="msg">You must have been exercising diligently.</span></li>
</ul>
<p class="src">Attribute#Exercise · src/attrib.c exercise() · src/attrib.c exerper() · src/attrib.c exerchk() · src/attrib.c exertext</p>

<h2>Other ways an attribute changes</h2>
<ul>
<li>An uncursed potion of gain ability raises one random attribute by 1. A <span class="blessed">blessed</span> one raises all six by 1. A <span class="cursed">cursed</span> one does nothing.</li>
<li>A potion of gain ability can raise an attribute past 18, up to your race&rsquo;s limit.</li>
<li>Poison lowers an attribute. Which one depends on where the poison came from.</li>
<li>A potion or spell of restore ability brings a lowered attribute back to its former high.</li>
</ul>
<p class="src">src/potion.c peffect_gain_ability() · src/attrib.c adjattrib() · src/attrib.c poisoned() · src/potion.c peffect_restore_ability()</p>

<h2>Intrinsics and resistances</h2>
<ul>
<li>An intrinsic is a property you have yourself. It stays until something takes it away.</li>
<li>The same property from a worn or wielded item lasts only while the item is on.</li>
<li><code>#attributes</code> (<kbd>Ctrl</kbd>+<kbd>X</kbd>) lists the ones you know you have.</li>
<li>Your role and race give some at set experience levels. Each <a href="#/guide/basics/picking-a-role">role&rsquo;s page</a> has its list.</li>
</ul>
<PropertySources />
<ul>
<li>A role or race with no level beside it has the property from the start.</li>
<li>A corpse gives most of these when the monster&rsquo;s level is higher than a roll from 0 to 14. A level 5 monster&rsquo;s corpse gives one 33% of the time.</li>
<li>A corpse that can give telepathy always gives it.</li>
<li>Teleportitis uses a roll from 0 to 9, and teleport control a roll from 0 to 11.</li>
<li>A killer bee or scorpion corpse gives poison resistance for certain 25% of the time. The rest of the time it uses the roll from 0 to 14.</li>
<li>A corpse that can give several things tries one of them, picked at random. The chances in the table count that.</li>
<li>Some corpses give acid resistance or stoning resistance for a limited time. Each monster&rsquo;s page says what its corpse can give.</li>
<li>A quantum mechanic corpse gives speed, or takes it away if you already have it.</li>
<li>A stalker corpse eaten while you are invisible gives see invisible and makes the invisibility permanent.</li>
<li><a href="#/guide/character/magic-resistance-and-reflection">Magic resistance and reflection</a> come only from items.</li>
<li>A gremlin that hits you at night can take one intrinsic away.</li>
</ul>
<p class="src">src/eat.c should_givit() · src/eat.c temp_givit() · src/eat.c intrinsic_possible() · src/eat.c corpse_intrinsic() · src/eat.c cpostfx() · src/attrib.c arc_abil[] · include/objects.h DRGN_ARMR(name,mgc,power · src/pray.c gcrownu() · src/sit.c attrcurse()</p>

<h3>Magic resistance and reflection</h3>
<h4>Magic resistance</h4>
<ul>
<li>Magic resistance stops wands of death, polymorph traps, level teleporters, and monster spells such as destroy armor and touch of death.</li>
<li>It comes from a cloak of magic resistance, gray dragon scales or scale mail, and some quest artifacts.</li>
</ul>
<h4>Reflection</h4>
<ul>
<li>Reflection bounces rays, including death rays, and Medusa's gaze.</li>
<li>It comes from an amulet of reflection (one of the two Sokoban prizes), a shield of reflection, and silver dragon scales or scale mail.</li>
</ul>
<p class="src">Magic resistance · Reflection · src/mcastu.c mcast_destroy_armor() · src/zap.c zhitu()</p>

<h2>Alignment record</h2>
<ul>
<li>Your alignment (lawful, neutral or chaotic) is fixed when the game starts. It decides your god.</li>
<li>The alignment record is a hidden number for how well you have kept to it. It starts at 10 or at 0, depending on your role.</li>
<li>It can rise no higher than 10 + turns played &divide; 200. Nothing stops it falling.</li>
<li>Enlightenment, from a wand or potion, describes it in these words.</li>
</ul>
<div class="table-wrap">
<table>
<thead><tr><th>Record</th><th>You are</th></tr></thead>
<tbody>
<tr><td>20 or more</td><td>piously aligned</td></tr>
<tr><td>14 to 19</td><td>devoutly aligned</td></tr>
<tr><td>9 to 13</td><td>fervently aligned</td></tr>
<tr><td>4 to 8</td><td>stridently aligned</td></tr>
<tr><td>3</td><td>aligned</td></tr>
<tr><td>1 or 2</td><td>haltingly aligned</td></tr>
<tr><td>0</td><td>nominally aligned</td></tr>
<tr><td>&minus;1 to &minus;3</td><td>strayed</td></tr>
<tr><td>&minus;4 to &minus;8</td><td>sinned</td></tr>
<tr><td>&minus;9 or less</td><td>transgressed</td></tr>
</tbody>
</table>
</div>
<p class="src">Alignment record · include/align.h ALIGNLIM · src/attrib.c adjalign() · src/insight.c piousness()</p>

<h3>What changes it</h3>
<div class="table-wrap">
<table>
<thead><tr><th>Act</th><th class="num">Change</th></tr></thead>
<tbody>
<tr><td>Killing a hostile monster whose alignment is on the other side from yours</td><td class="num">+ the size of its alignment</td></tr>
<tr><td>Killing a hostile monster on your side</td><td class="num">+ the size of its alignment, at least 3</td></tr>
<tr><td>Killing an always-hostile monster on the other side</td><td class="num">+ the size of its alignment, at least 5</td></tr>
<tr><td>Killing an always-hostile monster on your side</td><td class="num">0</td></tr>
<tr><td>Attacking a peaceful monster</td><td class="num">&minus;1</td></tr>
<tr><td>Killing a peaceful monster</td><td class="num">&minus;5. If it is on your side, a further loss of 3 &times; the size of its alignment. The further loss is never less than 9.</td></tr>
<tr><td>Killing a monster that is always peaceful, while it is peaceful</td><td class="num">&minus;5, and a further loss of 3 &times; the size of its alignment. The further loss is never less than 15.</td></tr>
<tr><td>Killing your pet</td><td class="num">&minus;15</td></tr>
<tr><td>Attacking a monster while standing on Elbereth</td><td class="num">&minus;5</td></tr>
<tr><td>Praying with a record below 2 and no major trouble</td><td class="num">+1</td></tr>
<tr><td>Praying on another god&rsquo;s altar</td><td class="num">&minus;1</td></tr>
<tr><td>Killing your quest nemesis</td><td class="num">+ a quarter of the current limit</td></tr>
<tr><td>Killing a quest guardian</td><td class="num">&minus; an eighth of the current limit</td></tr>
<tr><td>Killing a priest of your own god</td><td class="num">&minus;2, and you lose bought protection</td></tr>
</tbody>
</table>
</div>
<ul>
<li>A monster&rsquo;s card shows its alignment as the number after L, N or C.</li>
<li>Several roles have rules of their own. They are on the role&rsquo;s page.</li>
</ul>
<p class="src">src/makemon.c set_malign() · src/mon.c xkilled() · src/mon.c setmangry() · src/pray.c pleased()</p>

<h3>What it decides</h3>
<ul>
<li>With a record below 0, prayer fails and artifacts of your own alignment resist you.</li>
<li>With a record below 4, a successful prayer does less. See <a href="#/guide/survival/what-your-god-fixes">What your god fixes</a>.</li>
<li>With a record above 8, a guardian angel joins you on the Astral Plane.</li>
<li>With a record of 20 or more, your quest leader lets you in and a prayer can crown you.</li>
<li>The higher the record, the more often monsters of your alignment are created peaceful.</li>
</ul>
<p class="src">src/pray.c can_pray() · src/artifact.c touch_artifact() · src/minion.c gain_guardian_angel() · include/quest.h MIN_QUEST_ALIGN · src/makemon.c peace_minded()</p>

<h3>Crowning</h3>
<ul>
<li>A prayer made when you are in no trouble, or one that fixed every trouble, can bring a further favor.</li>
<li>With Luck 10 or more and a record of 20 or more, that favor can be a crowning. It happens once.</li>
<li>You gain see invisible and resistance to fire, cold, shock, sleep and poison.</li>
<li>A lawful god says <span class="msg">I crown thee... The Hand of Elbereth!</span> A long sword you are wielding becomes Excalibur.</li>
<li>A neutral god says <span class="msg">Thou shalt be my Envoy of Balance!</span> Vorpal Blade appears if it does not exist yet.</li>
<li>A chaotic god says <span class="msg">Thou art chosen to steal souls for My Glory!</span> Stormbringer appears if it does not exist yet.</li>
<li>From then on each successful prayer adds a further random amount centered on 1,000 to your prayer timeout.</li>
</ul>
<p class="src">src/pray.c gcrownu() · src/pray.c pleased() · src/pray.c kick_on_butt</p>

<h2>Polymorph</h2>
<ul>
<li>You polymorph from a polymorph trap, a wand or spell of polymorph turned on yourself, a potion of polymorph, or some corpses.</li>
<li>Unchanging stops every one of them.</li>
</ul>
<p class="src">Polymorph · src/polyself.c polyself()</p>

<h3>Which form</h3>
<ul>
<li>With polymorph control you type the monster&rsquo;s name. You lose the choice while you are stunned or asleep.</li>
<li>Without polymorph control the form is random, and a system shock roll comes first. When a roll from 0 to 19 is higher than your Constitution, the game prints <span class="msg">You shudder for a moment.</span> You lose 1 to 30 HP and do not change.</li>
<li>Wearing dragon scales or dragon scale mail skips the system shock roll. An uncontrolled change turns you into that dragon, with the message <span class="msg">You merge with your scaly armor.</span></li>
<li>A form that is human, your own race or your own role gives no monster form. See <a href="#/guide/character/you-feel-like-a-new-man">You feel like a new man!</a></li>
<li>Whatever form is picked, 20% of polymorphs give no monster form.</li>
</ul>
<p class="src">src/polyself.c polyself() · src/polyself.c armor_to_dragon()</p>

<h3>In a monster form</h3>
<ul>
<li>The form has its own HP, 1d8 for each of its levels. A level 0 form gets 1d4.</li>
<li>An adult dragon gets 1d4+4 HP per level, or 8 per level on the Planes.</li>
<li>Golems get fixed HP, from 20 for straw or paper to 120 for iron.</li>
<li>Elementals on their home Plane get a 3x HP bonus.</li>
<li>The form lasts 500 to 999 turns, less if your experience level is below its level.</li>
<li>When its HP runs out you return to your own form. With unchanging you die.</li>
<li>A large form breaks body armor, cloak and shirt, with the message <span class="msg">You break out of your armor!</span></li>
<li>A very small or bodiless form drops them, with the message <span class="msg">Your armor falls around you!</span></li>
<li>A form with no hands, or a very small one, drops gloves, weapon and shield.</li>
<li>A horned form pushes a helmet off, or pierces a soft hat.</li>
</ul>
<p class="src">src/polyself.c polymon() · src/makemon.c golemhp() · src/polyself.c break_armor() · src/polyself.c rehumanize()</p>

<h3>You feel like a new man!</h3>
<ul>
<li>The message names your own race and sex, such as a new woman, a new elf or a new dwarf.</li>
<li>Your experience level changes by &minus;2 to +2. A new level below 1 kills you.</li>
<li>A loss lowers your peak level by the same amount. Restore ability and full healing cannot bring those levels back.</li>
<li>Intrinsics tied to the lost levels go with them, each with its own message.</li>
<li>The maximums of Strength, Dexterity, Constitution and Charisma each change by &minus;2 to +2, and the current values change in proportion. Intelligence and Wisdom stay.</li>
<li>Maximum HP and energy are rebuilt for the new level. Current HP and energy keep their proportion of the maximum.</li>
<li>Nutrition is set to 500 to 999.</li>
<li>Your sex changes 10% of the time. A character with lycanthropy who polymorphs while in another monster form gets this result with no chance of a sex change.</li>
</ul>
<p class="src">src/polyself.c newman() · src/attrib.c redist_attr()</p>
</GuidePage>
