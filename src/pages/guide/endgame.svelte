<script module lang="ts">
  export const title = "The endgame";
  export const summary = "The Quest, the Castle, Gehennom, the invocation, carrying the Amulet up, the Planes";
</script>

<script lang="ts">
  import GuidePage from "../../components/GuidePage.svelte";
  import ItemByName from "../../components/ItemByName.svelte";
  import LevelMap from "../../components/LevelMap.svelte";
  import TabPanel from "../../components/TabPanel.svelte";
  import Tabs from "../../components/Tabs.svelte";
</script>

<GuidePage {title} glyph="&quot;" color="magenta">
  {#snippet lead()}What stands between the Quest and offering the Amulet, in the order you meet it.{/snippet}

<h2>What you need</h2>
<div class="table-wrap">
<table>
<thead><tr><th>Item</th><th>Where it is</th></tr></thead>
<tbody>
<tr><td><ItemByName name="Bell of Opening" /></td><td>Carried by your quest nemesis</td></tr>
<tr><td><ItemByName name="Candelabrum of Invocation" /></td><td>Carried by Vlad the Impaler, at the top of Vlad&rsquo;s Tower</td></tr>
<tr><td><ItemByName name="wax candle" /> &times; 7</td><td>Wax or tallow, to fit in the Candelabrum</td></tr>
<tr><td><ItemByName name="Book of the Dead" /></td><td>On the floor under the Wizard of Yendor, at the top of his tower</td></tr>
<tr><td><ItemByName name="Amulet of Yendor" /></td><td>Carried by the high priest of Moloch in the Sanctum, the last level of Gehennom</td></tr>
</tbody>
</table>
</div>
<p class="src">src/makemon.c mitem = BELL_OF_OPENING · src/makemon.c mitem = CANDELABRUM_OF_INVOCATION · dat/wizard1.lua Book of the Dead · src/priest.c AMULET_OF_YENDOR</p>

<h2>The Quest</h2>
<ul>
<li>A magic portal on a level 6 or 7 below the Oracle leads to your role&rsquo;s quest. Arriving on that level brings a message from your quest leader.</li>
<li>The quest has 5 or 6 levels. The first is the home level with your leader, the third is the locate level, and the last is the goal level with your nemesis.</li>
<li>The leader lets you further in when you <code>#chat</code> and pass three checks.
<ul>
<li>Your experience level is 14 or more.</li>
<li>Your alignment record is 20 or more.</li>
<li>Your alignment is the one you started with.</li>
</ul></li>
<li>Failing either of the first two checks sends you back out. You may return.</li>
<li>If you have converted to another alignment, you are banished and the quest stays closed.</li>
<li>The nemesis carries the Bell of Opening and guards your role&rsquo;s quest artifact.</li>
<li>Bringing the artifact back to the leader completes the quest. You keep the artifact.</li>
<li>Killing your quest leader costs 20 Luck and most of your alignment record.</li>
<li>Each <a href="#/guide/basics/picking-a-role">role&rsquo;s page</a> names its leader, nemesis and artifact.</li>
</ul>
<p class="src">Quest · dat/dungeon.lua name = "The Quest" · src/quest.c chat_with_leader() · src/quest.c is_pure() · src/quest.c finish_quest() · include/quest.h MIN_QUEST_LEVEL · src/mon.c xkilled() · src/do.c quest_portal</p>

<h2>The Castle</h2>
<ul>
<li>One of the four corner towers holds a locked chest with a wand of wishing and a potion of gain level.</li>
<li>The Castle is the last level of the main dungeon. It has no stairs down, and you cannot teleport within it.</li>
<li>A moat surrounds the Castle. Levitation or water walking takes you across it.</li>
<li>Inside are four storerooms (armor, weapons, food, gems) and soldiers.</li>
<li>Five trap doors at the east end drop you into the Valley of the Dead.</li>
</ul>
<h3>The drawbridge</h3>
<ul>
<li>The drawbridge is on the west side and starts closed.</li>
<li>A wand of opening or the knock spell opens it.</li>
<li>Playing the passtune on an instrument while standing next to it opens it. The same tune closes it again.</li>
<li>A wand of striking or force bolt destroys it.</li>
<li>Playing a wrong five-note tune next to it gives a hint. Each gear you hear turning is a right note in the right place. Each tumbler you hear clicking is a right note in the wrong place.</li>
<li>A successful prayer can also teach you the tune.</li>
</ul>
<LevelMap level="castle" label="Map of the Castle with the drawbridge, the towers, the storerooms, the secret doors and the trap doors marked" />
<p class="src">dat/castle.lua This is the stronghold level · dat/castle.lua THE WAND OF WISHING · dat/castle.lua des.trap("trap door",40,08) · src/music.c do_play_instrument() · src/zap.c destroy_drawbridge(xx, yy) · src/pray.c uheard_tune</p>

<h2>Gehennom</h2>
<ul>
<li>Gehennom has 20 to 24 levels, most of them mazes.</li>
<li>Your god cannot answer prayers there, and Elbereth has no effect.</li>
<li><strong>The Valley of the Dead</strong> is the first level. It has a temple of Moloch, and you cannot teleport within it. Its stairs up lead back to the Castle.</li>
<li><strong>The demon lairs</strong> are Juiblex&rsquo;s swamp, Orcus&rsquo;s town, Baalzebub&rsquo;s lair and Asmodeus&rsquo;s lair. In the last three the stairs down are inside the lair.</li>
<li><strong>Vlad&rsquo;s Tower</strong> branches up from a level 9 to 13 levels into Gehennom. It is three levels joined by ladders, with Vlad on the top one. You cannot teleport within it.</li>
<li><strong>The Wizard&rsquo;s Tower</strong> sits in the middle of three maze levels in a row.
<ul>
<li>You cannot walk, dig or teleport into it.</li>
<li>The way in is a magic portal on a level 2 to 5 levels above Moloch&rsquo;s Sanctum, inside a small moated building. A second level in that range has the same building with no portal.</li>
<li>The portal comes out on the tower&rsquo;s bottom floor. Two ladders lead up to the <a href="#/monster/wizard-of-yendor">Wizard</a>, who starts asleep.</li>
</ul></li>
<li><strong>The vibrating square</strong> is on the level above the Sanctum. That level has no stairs down. Stepping on the square gives <span class="msg">You feel a strange vibration under your feet.</span></li>
</ul>
<p class="src">dat/dungeon.lua name = "Gehennom" · dat/valley.lua The altar of Moloch · dat/juiblex.lua Juiblex · dat/orcus.lua Orcus · dat/baalz.lua Baalzebub · dat/asmodeus.lua Asmodeus · dat/tower1.lua Vlad the Impaler · dat/wizard1.lua Wizard of Yendor · dat/wizard3.lua type="portal" · dat/fakewiz1.lua type="portal" · src/hack.c invocation_message()</p>

<h3>Demon lords who ask for gold</h3>
<ul>
<li>A demon lord or prince that is created peaceful comes to you and names a price for safe passage.</li>
<li>The price is 1% to 80% of the gold you carry, or 21% to 100% in its own lair. It is halved when its alignment is on the same side as yours.</li>
<li>Paying the price makes it vanish. An offer that falls short by less than a roll from 1 to 5 &times; your Charisma also works.</li>
<li>It turns hostile when you carry no gold, offer too little, or are wielding Excalibur or Demonbane.</li>
</ul>
<p class="src">src/minion.c demon_talk()</p>

<h3>Maps of Gehennom</h3>
<p>Each of these is a fixed piece. The Valley and the Sanctum fill their level. The others sit inside a random maze.</p>
<Tabs label="Gehennom maps">
<TabPanel name="Valley of the Dead">
<h4>Valley of the Dead</h4>
<LevelMap level="valley" label="Map of the Valley of the Dead with the stairs, the temple, the graveyards and the squares that change marked" />
<p class="src">dat/valley.lua des.map</p>
</TabPanel>
<TabPanel name="Orcus Town">
<h4>Orcus Town</h4>
<LevelMap level="orcus" label="Map of Orcus Town with the down stairs, the altar, the shop rooms and the graveyard marked" />
<p class="src">dat/orcus.lua des.map</p>
</TabPanel>
<TabPanel name="Baalzebub's lair">
<h4>Baalzebub's lair</h4>
<LevelMap level="baalz" label="Map of Baalzebub's lair with the down stairs and the secret doors marked" />
<p class="src">dat/baalz.lua des.map</p>
</TabPanel>
<TabPanel name="Sanctum">
<h4>Sanctum</h4>
<LevelMap level="sanctum" label="Map of Moloch's Sanctum with the up stairs, the high altar, the ring of fire traps and the secret doors marked" />
<p class="src">dat/sanctum.lua des.map</p>
</TabPanel>
</Tabs>
<h3>Vlad&rsquo;s Tower</h3>
<Tabs label="Vlad's Tower levels">
<TabPanel name="Bottom">
<h4>Bottom</h4>
<LevelMap level="tower3" label="Map of the bottom level of Vlad's Tower with the way down, the ladder up and the secret doors marked" />
<p class="src">dat/tower3.lua des.map</p>
</TabPanel>
<TabPanel name="Middle">
<h4>Middle</h4>
<LevelMap level="tower2" label="Map of the middle level of Vlad's Tower with both ladders and the secret doors marked" />
<p class="src">dat/tower2.lua des.map</p>
</TabPanel>
<TabPanel name="Top">
<h4>Top</h4>
<LevelMap level="tower1" label="Map of the top level of Vlad's Tower with the throne, the ladder down and the secret doors marked" />
<p class="src">dat/tower1.lua des.map</p>
</TabPanel>
</Tabs>
<h3>The Wizard&rsquo;s Tower</h3>
<Tabs label="Wizard's Tower levels">
<TabPanel name="Bottom">
<h4>Bottom</h4>
<LevelMap level="wizard3" label="Map of the bottom level of the Wizard's Tower with the portal, the ladder up and the secret doors marked" />
<p class="src">dat/wizard3.lua des.map</p>
</TabPanel>
<TabPanel name="Middle">
<h4>Middle</h4>
<LevelMap level="wizard2" label="Map of the middle level of the Wizard's Tower with both ladders and the secret doors marked" />
<p class="src">dat/wizard2.lua des.map</p>
</TabPanel>
<TabPanel name="Top">
<h4>Top</h4>
<LevelMap level="wizard1" label="Map of the top level of the Wizard's Tower with the Wizard, the ladder down and the secret doors marked" />
<p class="src">dat/wizard1.lua des.map</p>
</TabPanel>
</Tabs>

<h2>The invocation</h2>
<ul>
<li>You stand on the vibrating square.</li>
<li>You light the Candelabrum with all seven candles in it.</li>
<li>You ring the Bell of Opening. It needs at least one charge.</li>
<li>You read the Book of the Dead within 5 turns of ringing the Bell.</li>
<li>The game says <span class="msg">The floor shakes violently under you!</span> and the square becomes stairs down to the Sanctum.</li>
<li>If the Bell, the Candelabrum or the Book is <span class="cursed">cursed</span>, the game says <span class="msg">The invocation fails!</span></li>
<li>Lighting the Candelabrum anywhere else costs its candles half their remaining life.</li>
</ul>
<p class="src">src/spell.c deadbook() · src/apply.c use_bell() · src/apply.c use_candelabrum() · src/mklev.c mkinvokearea()</p>

<h2>Carrying the Amulet</h2>
<ul>
<li>Picking it up for the first time grants a wish: <span class="msg">The Amulet is bestowing a wish upon you!</span></li>
<li>Level teleporting does nothing: <span class="msg">You feel very disoriented for a moment.</span></li>
<li>Teleporting within a level fails 33% of the time.</li>
<li>Casting a spell first drains extra energy, from 1 to twice the spell&rsquo;s cost.</li>
<li>You use 1 more nutrition about every 20 turns.</li>
<li>Luck moves back toward zero every 300 turns in place of every 600.</li>
<li>Chaotic monsters are created hostile, even when you are chaotic.</li>
<li>While you are wearing or wielding the Amulet, it sometimes feels warm, very warm or hot as you get closer to a magic portal on the level.</li>
</ul>
<p class="src">src/allmain.c The Amulet is bestowing a wish upon you! · src/teleport.c level_tele() · src/teleport.c scrolltele() · src/spell.c the amulet draining your energy away · src/eat.c gethungry() · src/timeout.c nh_timeout() · src/makemon.c peace_minded() · src/wizard.c amulet()</p>

<h3>The mysterious force</h3>
<ul>
<li>Going up stairs in Gehennom with the Amulet can fail: <span class="msg">A mysterious force momentarily surrounds you...</span></li>
<li>The chance starts at 25%. Each time it happens the chance may drop.</li>
<li>It leaves you on the same level or sends you down. It can send a lawful character down 3 levels, a neutral one 2 and a chaotic one 1.</li>
<li>It does not happen on the bottom three levels.</li>
</ul>
<p class="src">src/do.c A mysterious force momentarily surrounds you</p>

<h3>Once the Wizard has died or the invocation is done</h3>
<ul>
<li>Every 50 to 249 turns one of these happens.
<ul>
<li>You get <span class="msg">You feel vaguely nervous.</span> and nothing else. This one comes up 33% of the time.</li>
<li>Your items are <span class="cursed">cursed</span>.</li>
<li>Monsters are woken and drawn to you.</li>
<li>Nasty monsters are summoned.</li>
<li>The Wizard comes back.</li>
</ul></li>
<li>A monster is created at random on 4% of turns. Before, that was 2% of turns below the Castle and 1.4% above it.</li>
<li>Prayer timeout is set much higher after each prayer.</li>
</ul>
<p class="src">src/wizard.c intervene() · src/wizard.c wizdeadorgone() · src/allmain.c maybe_generate_rnd_mon() · src/pray.c kick_on_butt</p>

<h2>The Planes</h2>
<ul>
<li>Going up the stairs on level 1 with the Amulet takes you to the Plane of Earth. Without the Amulet, going up those stairs ends the game.</li>
<li>The <a href="#/monster/wizard-of-yendor">Wizard</a> appears when you arrive on the Plane of Earth.</li>
<li>Each Plane is left through a magic portal. There is no way back, no teleporting within a Plane and no level teleporting.</li>
</ul>
<div class="table-wrap">
<table>
<thead><tr><th>Plane</th><th>What it is</th><th>Where the portal is</th></tr></thead>
<tbody>
<tr><td>Earth</td><td>Solid rock with caves</td><td>Anywhere away from where you arrive</td></tr>
<tr><td>Air</td><td>Open sky and storm clouds</td><td>In the east</td></tr>
<tr><td>Fire</td><td>Open ground, lava lakes, fire traps</td><td>Anywhere away from where you arrive</td></tr>
<tr><td>Water</td><td>Water with drifting air bubbles</td><td>In a bubble in the east third</td></tr>
</tbody>
</table>
</div>
<p class="src">src/do.c must have the Amulet · src/do.c force confrontation with Wizard · dat/earth.lua type="portal" · dat/air.lua type="portal" · dat/fire.lua type="portal" · dat/water.lua type="portal" · src/teleport.c level_tele()</p>

<h3>The Astral Plane</h3>
<ul>
<li>The Astral Plane has three temples, each with a high altar and a high priest. Which temple has which alignment is shuffled each game.</li>
<li><a href="#/monster/death">Death</a>, Pestilence and Famine are on the level, along with 3 to 6 hostile adventurers.</li>
<li>On arrival, an alignment record above 8 brings a tame guardian angel. With conflict active, hostile angels come in its place.</li>
<li>Offering the Amulet with <code>#offer</code> on your own alignment&rsquo;s altar wins the game.</li>
<li>Offering it on another alignment&rsquo;s altar ends the game without an ascension.</li>
</ul>
<LevelMap level="astral" label="Map of the Astral Plane with the three high altars, the arrival squares and the Riders' places marked" />
<p class="src">dat/astral.lua A Sanctum for each alignment · dat/astral.lua Pestilence · src/do.c final_level() · src/minion.c gain_guardian_angel() · src/pray.c offer_real_amulet()</p>
</GuidePage>
