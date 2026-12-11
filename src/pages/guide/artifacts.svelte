<script module lang="ts">
  export const title = "Artifacts";
  export const summary = "Every artifact: what it does, who can touch it, gifts, wishes, invoking";
</script>

<script lang="ts">
  import GuidePage from "../../components/GuidePage.svelte";
  import ItemByName from "../../components/ItemByName.svelte";
</script>

<GuidePage {title} glyph=")" color="yellow">
<h2>What an artifact is</h2>
<ul>
<li>An artifact is a named item with powers of its own. Each exists at most once per game.</li>
<li>A weapon artifact adds a to-hit bonus and a damage bonus against the monsters it works on.</li>
<li>Its other powers work while it is wielded or worn. A few work while it is only carried.</li>
<li>Some can be invoked with <code>#invoke</code>.</li>
</ul>
<p class="src">Artifact · include/artilist.h static NEARDATA struct artifact artilist · src/artifact.c spec_abon() · src/artifact.c spec_dbon()</p>

<h2>Weapons</h2>
<p>&ldquo;Double&rdquo; means the hit does its damage twice. The gift value is the smallest sacrifice value that can bring the artifact as a gift.</p>
<div class="table-wrap">
<table>
<thead><tr><th>Artifact</th><th>Item</th><th>Alignment</th><th class="num">Gift value</th><th class="num">To hit</th><th>Damage</th><th>Against</th><th>Also</th></tr></thead>
<tbody>
<tr><td>Excalibur</td><td><ItemByName name="long sword" /></td><td>Lawful</td><td class="num"></td><td class="num">+1d5</td><td>+1d10</td><td>All</td><td>Drain resistance. Searches around you each turn. Never a gift.</td></tr>
<tr><td>Stormbringer</td><td><ItemByName name="runesword" /></td><td>Chaotic</td><td class="num">9</td><td class="num">+1d5</td><td>+1d2</td><td>Monsters without drain resistance</td><td>Drains a level. Drain resistance.</td></tr>
<tr><td>Mjollnir</td><td><ItemByName name="war hammer" /></td><td>Neutral</td><td class="num">8</td><td class="num">+1d5</td><td>+1d24</td><td>Monsters without shock resistance</td><td>Can be thrown at Strength 25. Thrown by a Valkyrie it usually returns.</td></tr>
<tr><td>Cleaver</td><td><ItemByName name="battle-axe" /></td><td>Neutral</td><td class="num">8</td><td class="num">+1d3</td><td>+1d6</td><td>All</td><td>Each swing also attacks the squares either side of the target.</td></tr>
<tr><td>Grimtooth</td><td><ItemByName name="orcish dagger" /></td><td>Chaotic</td><td class="num">5</td><td class="num">+1d2</td><td>+1d6</td><td>All</td><td>Warns of elves. Poison resistance. Invoke: flings blinding or acid venom.</td></tr>
<tr><td>Orcrist</td><td><ItemByName name="elven broadsword" /></td><td>Chaotic</td><td class="num">4</td><td class="num">+1d5</td><td>Double</td><td>Orcs</td><td>Warns of orcs.</td></tr>
<tr><td>Sting</td><td><ItemByName name="elven dagger" /></td><td>Chaotic</td><td class="num">1</td><td class="num">+1d5</td><td>Double</td><td>Orcs</td><td>Warns of orcs. Cuts you free of webs.</td></tr>
<tr><td>Magicbane</td><td><ItemByName name="athame" /></td><td>Neutral</td><td class="num">7</td><td class="num">+1d3</td><td>+1d4</td><td>Monsters that fail a magic resistance roll</td><td>Magic resistance.</td></tr>
<tr><td>Frost Brand</td><td><ItemByName name="long sword" /></td><td>None</td><td class="num">9</td><td class="num">+1d5</td><td>Double</td><td>Monsters without cold resistance</td><td>Cold resistance. Invoke: cone of cold.</td></tr>
<tr><td>Fire Brand</td><td><ItemByName name="long sword" /></td><td>None</td><td class="num">5</td><td class="num">+1d5</td><td>Double</td><td>Monsters without fire resistance</td><td>Fire resistance. Invoke: fireball.</td></tr>
<tr><td>Dragonbane</td><td><ItemByName name="broadsword" /></td><td>None</td><td class="num">5</td><td class="num">+1d5</td><td>Double</td><td>Dragons</td><td>Reflection.</td></tr>
<tr><td>Demonbane</td><td><ItemByName name="silver mace" /></td><td>Lawful</td><td class="num">3</td><td class="num">+1d5</td><td>Double</td><td>Demons</td><td>Invoke: sends nearby demons away.</td></tr>
<tr><td>Werebane</td><td><ItemByName name="silver saber" /></td><td>None</td><td class="num">4</td><td class="num">+1d5</td><td>Double</td><td>Were-creatures</td><td>Protects against lycanthropy.</td></tr>
<tr><td>Grayswandir</td><td><ItemByName name="silver saber" /></td><td>Lawful</td><td class="num">10</td><td class="num">+1d5</td><td>Double</td><td>All</td><td>Hallucination resistance.</td></tr>
<tr><td>Giantslayer</td><td><ItemByName name="long sword" /></td><td>Neutral</td><td class="num">4</td><td class="num">+1d5</td><td>Double</td><td>Giants</td><td></td></tr>
<tr><td>Ogresmasher</td><td><ItemByName name="war hammer" /></td><td>None</td><td class="num">1</td><td class="num">+1d5</td><td>Double</td><td>Ogres</td><td></td></tr>
<tr><td>Trollsbane</td><td><ItemByName name="morning star" /></td><td>None</td><td class="num">1</td><td class="num">+1d5</td><td>Double</td><td>Trolls</td><td>Regeneration.</td></tr>
<tr><td>Vorpal Blade</td><td><ItemByName name="long sword" /></td><td>Neutral</td><td class="num">5</td><td class="num">+1d5</td><td>+1</td><td>All</td><td>Beheads.</td></tr>
<tr><td>Snickersnee</td><td><ItemByName name="katana" /></td><td>Lawful</td><td class="num">8</td><td class="num"></td><td>+1d8</td><td>All</td><td></td></tr>
<tr><td>Sunsword</td><td><ItemByName name="long sword" /></td><td>Lawful</td><td class="num">6</td><td class="num">+1d5</td><td>Double</td><td>Undead</td><td>Blindness resistance. Gives light. Invoke: a blinding flash.</td></tr>
</tbody>
</table>
</div>
<ul>
<li>Silver also does its own extra damage to monsters that hate silver.</li>
<li>Excalibur comes from dipping a long sword in a fountain. See <a href="#/guide/dungeon/fountains">Fountains</a>.</li>
</ul>
<p class="src">include/artilist.h A("Excalibur" · include/artilist.h A("Sunsword" · src/artifact.c spec_applies() · src/uhitm.c Cleaver attacks three spots · src/hack.c Sting cuts through the web! · src/dothrow.c ART_MJOLLNIR · src/artifact.c invoke_storm_spell() · src/artifact.c invoke_fling_poison() · src/artifact.c invoke_banish() · src/artifact.c invoke_blinding_ray()</p>

<h2>Quest artifacts</h2>
<p>Each role&rsquo;s quest nemesis guards that role&rsquo;s quest artifact. A wish for your own role&rsquo;s quest artifact fails. A quest artifact never comes as a gift.</p>
<div class="table-wrap">
<table>
<thead><tr><th>Artifact</th><th>Role</th><th>Item</th><th>Alignment</th><th>Carried</th><th>Wielded or worn</th><th>Invoke</th></tr></thead>
<tbody>
<tr><td>The Orb of Detection</td><td>Archeologist</td><td><ItemByName name="crystal ball" /></td><td>Lawful</td><td>Telepathy, half spell damage, magic resistance</td><td></td><td>Invisibility on or off</td></tr>
<tr><td>The Heart of Ahriman</td><td>Barbarian</td><td><ItemByName name="luckstone" /></td><td>Neutral</td><td>Stealth</td><td></td><td>Levitation on or off</td></tr>
<tr><td>The Sceptre of Might</td><td>Caveman</td><td><ItemByName name="mace" /></td><td>Lawful</td><td></td><td>Magic resistance. +1d5 to hit and double damage against cross-aligned monsters.</td><td>Conflict on or off</td></tr>
<tr><td>The Staff of Aesculapius</td><td>Healer</td><td><ItemByName name="quarterstaff" /></td><td>Neutral</td><td></td><td>Drains a level, with double damage, from monsters without drain resistance. Drain resistance. Regeneration.</td><td>Heals you. Cures sickness, sliming and blindness.</td></tr>
<tr><td>The Magic Mirror of Merlin</td><td>Knight</td><td><ItemByName name="mirror" /></td><td>Lawful</td><td>Telepathy, magic resistance</td><td></td><td></td></tr>
<tr><td>The Eyes of the Overworld</td><td>Monk</td><td><ItemByName name="lenses" /></td><td>Neutral</td><td></td><td>Magic resistance. You see through walls.</td><td>Enlightenment</td></tr>
<tr><td>The Mitre of Holiness</td><td>Priest</td><td><ItemByName name="helm of brilliance" /></td><td>Lawful</td><td>Fire resistance</td><td>Protection</td><td>Restores half your missing energy</td></tr>
<tr><td>The Longbow of Diana</td><td>Ranger</td><td><ItemByName name="bow" /></td><td>Chaotic</td><td>Telepathy</td><td>Reflection</td><td>Makes arrows</td></tr>
<tr><td>The Master Key of Thievery</td><td>Rogue</td><td><ItemByName name="skeleton key" /></td><td>Chaotic</td><td>Warning, teleport control, half physical damage</td><td></td><td>Untraps</td></tr>
<tr><td>The Tsurugi of Muramasa</td><td>Samurai</td><td><ItemByName name="tsurugi" /></td><td>Lawful</td><td>Works as a luckstone</td><td>+1d8 damage. Bisects. Protection.</td><td></td></tr>
<tr><td>The Platinum Yendorian Express Card</td><td>Tourist</td><td><ItemByName name="credit card" /></td><td>Neutral</td><td>Telepathy, half spell damage, magic resistance</td><td></td><td>Recharges an item</td></tr>
<tr><td>The Orb of Fate</td><td>Valkyrie</td><td><ItemByName name="crystal ball" /></td><td>Neutral</td><td>Warning, half spell damage, half physical damage. Works as a luckstone.</td><td></td><td>Level teleport</td></tr>
<tr><td>The Eye of the Aethiopica</td><td>Wizard</td><td><ItemByName name="amulet of ESP" /></td><td>Neutral</td><td>Energy regeneration, half spell damage</td><td>Magic resistance</td><td>Takes you to another branch of the dungeon you have visited. Does nothing while you carry the Amulet of Yendor.</td></tr>
</tbody>
</table>
</div>
<p class="src">include/artilist.h The artifacts for the quest dungeon · include/artifact.h SPFX_HSPDAM · src/artifact.c arti_invoke() · src/artifact.c invoke_healing() · src/artifact.c invoke_energy_boost() · src/artifact.c invoke_create_portal() · src/artifact.c invoke_create_ammo() · src/artifact.c invoke_charge_obj()</p>

<h2>Touching one</h2>
<ul>
<li>An artifact with an alignment resists you when your alignment differs from its own or your alignment record is negative.</li>
<li>An artifact whose damage bonus applies to what you are also resists you.</li>
<li>An artifact that resists you blasts you for 4d4 25% of the time: <span class="msg">You are blasted by the [artifact]&rsquo;s power!</span> You can still pick it up.</li>
<li>Excalibur, Stormbringer and every quest artifact blast you every time, for 4d10. They do it when they resist you, and when they belong to a role other than yours. Excalibur belongs to the Knight.</li>
<li>Magic resistance halves the number of dice.</li>
<li>You cannot pick up one of them that both resists you and belongs to another role.</li>
</ul>
<p class="src">src/artifact.c touch_artifact()</p>

<h2>Gifts</h2>
<ul>
<li>A sacrifice at an altar of your alignment can bring an artifact. <a href="#/guide/dungeon/sacrificing-at-a-co-aligned-altar">Sacrificing</a> has the chance.</li>
<li>The sacrifice&rsquo;s value is the monster&rsquo;s difficulty plus 1. Artifacts with a higher gift value are left out.</li>
<li>The gift is your role&rsquo;s own weapon, whatever its gift value, when its alignment is yours and it does not exist in the game yet. Those weapons are Cleaver (Barbarian), Demonbane (Priest), Magicbane (Wizard), Mjollnir (Valkyrie) and Snickersnee (Samurai).</li>
<li>Otherwise the gift is picked from the artifacts of your alignment and the unaligned ones. Weapons you can train are more likely.</li>
<li>A gift is never a quest artifact, Excalibur or an artifact tied to a race that yours is hostile to.</li>
<li>The gift is rustproof, not cursed and not below +0. If your role could not train its weapon skill, the gift lets you train it.</li>
</ul>
<p class="src">src/pray.c bestow_artifact() · src/pray.c sacrifice_value() · src/artifact.c mk_artifact()</p>

<h2>Wishing and naming</h2>
<ul>
<li>A wish for your own role&rsquo;s quest artifact fails: <span class="msg">For a moment, you feel something in your hands, but it disappears!</span></li>
<li>A wish for any other artifact, another role&rsquo;s quest artifact included, can fail with the same message.</li>
<li>The chance depends on how many artifacts exist in the game, counting the new one. The wish never fails with 1 or 2. It fails 33% of the time with 3, 50% with 4 and 60% with 5.</li>
<li>A failed wish still uses the wish.</li>
<li>A wish for an artifact that is already in the game gives an ordinary item of its kind.</li>
<li>Naming an elven dagger Sting, or an elven broadsword Orcrist, turns it into the artifact. No other artifact can be made by naming.</li>
</ul>
<p class="src">src/objnam.c more wishing abuse · src/do_name.c oname() · src/artifact.c restrict_name() · include/artilist.h A("Sting"</p>

<h2>Invoking</h2>
<ul>
<li><code>#invoke</code> uses the artifact&rsquo;s power. The artifact then cannot be invoked again for a random time, usually under 100 turns.</li>
<li>Invoking it again too early gives <span class="msg">You feel that [the artifact] is ignoring you.</span> and adds 3d10 turns to the wait.</li>
<li>Grimtooth and Sunsword can be invoked early for 25 energy.</li>
<li>Invisibility, levitation and conflict are switched on by one invocation and off by the next.</li>
</ul>
<p class="src">src/artifact.c arti_invoke_cost() · src/artifact.c arti_invoke_cost_pw() · src/artifact.c arti_invoke()</p>
</GuidePage>
