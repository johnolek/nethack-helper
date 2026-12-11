<script module lang="ts">
  export const title = "Identify: Armor";
</script>

<script lang="ts">
  import Lookalikes from "../../components/Lookalikes.svelte";
  import PriceCalculator from "../../components/PriceCalculator.svelte";
  import ShuffledArmor from "../../components/ShuffledArmor.svelte";
</script>

<p class="lead">Most armor shows its real name. Four groups have their looks shuffled each game: four helmets, four pairs of gloves, four cloaks and seven pairs of boots.</p>

<h2>The shuffled groups</h2>
<ShuffledArmor />
<p class="src">src/o_init.c obj_shuffle_range()</p>

<h2>Narrow it down by price</h2>
<PriceCalculator itemClass="armor" />
<h3>Base prices within each group</h3>
<ul>
<li>Helmets: 10 for the plain helmet, 50 for the other three.</li>
<li>Gloves: 8 for leather gloves, 50 for the other three.</li>
<li>Cloaks: 50 for protection and displacement, 60 for invisibility and magic resistance.</li>
<li>Boots: 8 for elven and kicking boots, 30 for fumble and levitation boots, 50 for the other three.</li>
<li>Armor costs 10 more per point of positive enchantment.</li>
</ul>
<p class="src">include/objects.h BOOTS("speed boots"</p>

<h2>Same look, different item</h2>
<p>Looks that are not shuffled and are shared by more than one item.</p>
<Lookalikes itemClass="armor" />
<ul>
<li>Elven, orcish and dwarvish gear has a fixed unidentified name.</li>
<li>A "hard hat" is always a dwarvish iron helm.</li>
<li>A "faded pall" is always an elven cloak.</li>
<li>Those are listed in the full table.</li>
</ul>
<p class="src">include/objects.h HELM("dwarvish iron helm" · include/objects.h CLOAK("elven cloak"</p>

<h2>Before you use it</h2>
<ul>
<li>An altar shows curses.</li>
<li>Cursed armor cannot be taken off.</li>
<li>Harmful shuffled pieces: helm of opposite alignment, gauntlets of fumbling, fumble boots and levitation boots.
<ul>
<li>The cloak group has none.</li>
<li>These four are generated cursed with a negative enchantment 9 times in 10.</li>
<li>Other armor is generated cursed about 1 time in 8.</li>
</ul></li>
</ul>
<p class="src">src/mkobj.c mksobj_init() · src/do_wear.c select_off()</p>
