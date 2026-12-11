<script module lang="ts">
  export const title = "Identify: Wands";
</script>

<script lang="ts">
  import EngraveTable from "../../components/EngraveTable.svelte";
  import PriceCalculator from "../../components/PriceCalculator.svelte";
</script>

<p class="lead">Wand materials are shuffled every game. Engraving with an unknown wand uses one charge.</p>

<h2>Engrave with it</h2>
<ol>
<li>Write in the dust: <kbd>E</kbd>, then <kbd>-</kbd> for your fingers, and write <code>x</code>.
<ul>
<li>Four wands only show themselves by changing an existing engraving.</li>
</ul></li>
<li><kbd>E</kbd> again and choose the wand.
<ul>
<li>After the message, cancel or finish the engraving.</li>
</ul></li>
</ol>
<h3>What the messages mean</h3>
<EngraveTable />
<ul>
<li>No message: nothing (base 100), and opening, locking, probing, stasis and undead turning (all base 150).</li>
<li>Light, secret door detection, create monster, enlightenment and wishing do what they do when zapped.</li>
<li>Sleep and death: <span class="msg">The bugs on the floor stop moving!</span>
<ul>
<li>Death is base 500. Sleep is base 175.</li>
<li>Death is generated a tenth as often.</li>
</ul></li>
<li>Cancellation, make invisible and teleportation make an existing engraving vanish.
<ul>
<li>Make invisible is base 150. Cancellation and teleportation are both base 200.</li>
</ul></li>
<li>A wand of cancellation with charges left, put into a bag of holding, blows the bag up. See <a href="#/identify/tool">Tools</a>.</li>
<li>A wand already inside a bag of holding is not a charged wand of cancellation.</li>
<li>Polymorph turns an existing engraving into a different one.</li>
<li>Digging, fire and lightning name themselves.</li>
<li>Lightning blinds you for 1 to 50 turns unless you resist blinding.</li>
<li>Wand with 0 charges: <span class="msg">The wand is too worn out to engrave.</span></li>
<li>One time in 121 you <span class="msg">wrest one last charge</span> instead.</li>
<li>A wand at −1 charges <span class="msg">glows violently, then turns to dust.</span></li>
<li>A cursed wand explodes 1 time in 100.</li>
</ul>
<p class="src">src/engrave.c doengrave() · src/engrave.c doengrave_sfx_item_WAN() · src/engrave.c doengrave_sfx_item() · src/zap.c zapnodir() · src/zap.c zappable() · include/objects.h WAND("sleep" · include/objects.h WAND("cancellation" · src/pickup.c mbag_explodes()</p>

<h3>Squares where the test fails</h3>
<ul>
<li>No charge is used.</li>
<li>Fountain, water or lava: you cannot engrave.</li>
<li>Your own god's altar: costs Wisdom and alignment.</li>
<li>Another god's altar: costs Luck.</li>
<li>Undisturbed grave: raises a ghoul.</li>
</ul>
<p class="src">src/engrave.c doengrave() · src/engrave.c u_can_engrave()</p>

<h2>Narrow it down by price</h2>
<PriceCalculator itemClass="wand" />
<p class="src">include/objects.h WAND("light"</p>
