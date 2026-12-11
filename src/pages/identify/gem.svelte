<script module lang="ts">
  export const title = "Identify: Gems and stones";
</script>

<script lang="ts">
  import GemColors from "../../components/GemColors.svelte";
</script>

<p class="lead">An unidentified gem shows only its color. Each color is shared by real gems and worthless glass.</p>
<ul>
<li>Every gem weighs 1.</li>
</ul>

<h2>Gem or glass, by color</h2>
<ul>
<li>"Chance it is glass" is the share of randomly generated stones of that color that are worthless glass. It does not take depth into account.</li>
<li>Near the top of the dungeon, the 9 most valuable gem types are not generated at random.</li>
<li>One of them returns every 3 levels deeper.</li>
</ul>
<GemColors />
<p class="src">src/o_init.c setgemprobs() · include/objects.h GEM("worthless piece of white glass"</p>

<h2>Gray stones</h2>
<p>Four different stones all show as "gray stone".</p>
<div class="table-wrap">
<table>
<thead><tr><th>Stone</th><th class="num">Base</th><th class="num">Weight</th><th>What it is</th></tr></thead>
<tbody>
<tr><td class="name">luckstone</td><td class="num">60</td><td class="num">10</td><td>A luckstone changes how Luck drifts back toward its base value. A <span class="blessed">blessed</span> one keeps good Luck. An <span class="uncursed">uncursed</span> one keeps good and bad Luck. A <span class="cursed">cursed</span> one keeps bad Luck. Mines' End has one.</td></tr>
<tr><td class="name">touchstone</td><td class="num">45</td><td class="num">10</td><td>Rubbing a gem on a touchstone tells a real gem from glass. See <a href="#/identify/gem/touchstone">Touchstone</a>.</td></tr>
<tr><td class="name">flint</td><td class="num">1</td><td class="num">10</td><td>Flint is sling ammunition that deals 1d6. Other stones deal 1d3.</td></tr>
<tr><td class="name">loadstone</td><td class="num">1</td><td class="num">500</td><td>A loadstone is always generated <span class="cursed">cursed</span>. A <span class="cursed">cursed</span> loadstone cannot be dropped.</td></tr>
</tbody>
</table>
</div>
<ul>
<li>Rocks are listed as "rock".</li>
<li>Each weighs 10 and is worth nothing.</li>
</ul>
<h3>Kicking a gray stone</h3>
<ul>
<li>A kicked gray stone that slides away is not a loadstone.</li>
<li>A kick moves an object when half your Strength minus the object's weight divided by 40 comes to 2 or more.</li>
<li>Martial arts, ice and grease add to that number.</li>
<li>Kicking an object in water reduces it.</li>
<li>A loadstone's weight of 500 subtracts 12. A kick almost never moves one.</li>
<li>An object that does not move gives <span class="msg">Thump!</span></li>
<li>Trying to drop a <span class="cursed">cursed</span> loadstone gives <span class="msg">For some reason, you cannot drop the stone!</span></li>
</ul>
<p class="src">include/objects.h ROCK("luckstone" · src/timeout.c nh_timeout() · dat/minend-1.lua id="luckstone" · src/dokick.c really_kick_object() · src/do.c canletgo() · src/mkobj.c mksobj_init()</p>

<h2>Other tests</h2>
<h3>Touchstone</h3>
<ul>
<li><code>#rub</code> the touchstone and choose the gem.</li>
<li>Glass gives <span class="msg">You make scratch marks on the stone.</span></li>
<li>A real gem leaves streaks in its own color, as in <span class="msg">You see red streaks on the stone.</span></li>
<li>A <span class="blessed">blessed</span> touchstone names the gem.</li>
<li>A <span class="cursed">cursed</span> touchstone shatters the gem 20% of the time.</li>
<li>Any other gray stone only gives scratch marks.</li>
</ul>
<h3>Engrave with it</h3>
<ul>
<li>Press <kbd>E</kbd> and choose the gem.</li>
<li>A hard gem engraves the floor. <a href="#/identify/gem/gem-or-glass-by-color">Gem or glass, by color</a> marks those gems "hard".</li>
<li>Glass is never hard.</li>
<li>Glass and soft gems only write in the dust.</li>
</ul>
<h3>Shop prices</h3>
<ul>
<li>A shopkeeper prices unidentified glass as a valuable gem of that color.</li>
<li>Shopkeepers offer 3 to 8 zorkmids for any unidentified gem.</li>
</ul>
<p class="src">src/apply.c use_stone() · src/engrave.c doengrave_sfx_item() · src/shk.c get_cost() · src/shk.c set_cost()</p>
