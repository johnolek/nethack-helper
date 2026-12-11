<script module lang="ts">
  export const summary = "Starts with gold, magic mapping scrolls, an expensive camera and a Hawaiian shirt.";
  export { earlyDangers };
</script>

{#snippet earlyDangers()}
<h2>Early dangers</h2>
<ul>
<li>A Tourist starts with 10 hit points and Armor Class 10. No other role starts with fewer hit points or a worse Armor Class.</li>
<li>The kit holds no melee weapon. The darts start in the quiver.</li>
<li>A bare-handed hit has base damage 1d2.</li>
<li>In the Gnomish Mines outside Minetown, gnomes and dwarves are hostile to a Tourist.</li>
</ul>
<p class="src">src/u_init.c Tourist[] · src/u_init.c ini_inv_use_obj() · src/role.c const struct Role roles · src/do_wear.c find_ac() · src/uhitm.c hmon_hitmon_barehands() · src/makemon.c peace_minded() · src/role.c const struct Race races</p>
{/snippet}

<h2>Shops</h2>
<h3>Tourist below experience level 15</h3>
<ul>
<li>Shopkeepers charge a third more.</li>
<li>A shopkeeper who buys from you offers a third of an item's base price instead of half.</li>
<li>Anyone wearing a dunce cap, or a shirt with no body armor or cloak over it, gets the same prices.</li>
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
