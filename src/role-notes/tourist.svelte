<script module lang="ts">
  export const summary = "Starts with gold, magic mapping scrolls, an expensive camera and a Hawaiian shirt.";
</script>

<h2>Shops</h2>
<ul>
<li>Tourist below experience level 15:
<ul>
<li>Shopkeepers charge a third more.</li>
<li>Shopkeepers buying offer a third of an item's base price instead of half.</li>
</ul></li>
<li>Same prices for anyone whose shirt shows with no body armor or cloak over it.</li>
<li>Same prices for anyone wearing a dunce cap.</li>
<li>See <a href="#/identify/price">Identify by price</a>.</li>
</ul>
<p class="src">src/shk.c get_cost() · src/shk.c set_cost()</p>

<h2>Experience</h2>
<ul>
<li>Arriving on a level for the first time gives a Tourist experience points equal to the level's difficulty.</li>
<li>Photographing a kind of monster for the first time with the expensive camera gives the experience points for killing one.
<ul>
<li>The starting pet does not count.</li>
</ul></li>
<li>Applying the camera at a monster can blind it.</li>
</ul>
<p class="src">src/do.c goto_level() · src/mon.c see_monster_closeup() · src/apply.c use_camera()</p>
