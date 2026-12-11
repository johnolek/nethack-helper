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
<li>The plain helmet is base 10 and the other three helmets are base 50.</li>
<li>Leather gloves are base 8 and the other three pairs of gloves are base 50.</li>
<li>The cloaks of protection and displacement are base 50. The cloaks of invisibility and magic resistance are base 60.</li>
<li>Elven boots and kicking boots are base 8. Fumble boots and levitation boots are base 30. The other three pairs of boots are base 50.</li>
<li>Armor costs 10 more per point of positive enchantment.</li>
</ul>
<p class="src">include/objects.h BOOTS("speed boots"</p>

<h2>Same look, different item</h2>
<p>None of these looks is shuffled. Each belongs to more than one item.</p>
<Lookalikes itemClass="armor" />
<ul>
<li>Elven, orcish and dwarvish gear has a fixed unidentified name.</li>
<li>A "hard hat" is always a dwarvish iron helm.</li>
<li>A "faded pall" is always an elven cloak.</li>
<li><a href="#/items/armor/every-piece-of-armor">Every piece of armor</a> lists those names.</li>
</ul>
<p class="src">include/objects.h HELM("dwarvish iron helm" · include/objects.h CLOAK("elven cloak"</p>

<h2>Before you use it</h2>
<ul>
<li>Dropping a piece of armor on an altar gives a black flash if it is <span class="cursed">cursed</span> and an amber flash if it is <span class="blessed">blessed</span>.</li>
<li><span class="cursed">Cursed</span> armor cannot be taken off.</li>
<li>Four shuffled pieces are harmful: the helm of opposite alignment, gauntlets of fumbling, fumble boots and levitation boots.</li>
<li>The cloak group has no harmful piece.</li>
<li>Those four are generated <span class="cursed">cursed</span> with a negative enchantment 90% of the time.</li>
<li>Other armor is generated <span class="cursed">cursed</span> about 13% of the time.</li>
</ul>
<p class="src">src/mkobj.c mksobj_init() · src/do_wear.c select_off()</p>
