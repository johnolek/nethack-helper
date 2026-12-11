<script module lang="ts">
  export const summary = "Starts fast, with a katana, a bow and splint mail.";
  export { earlyDangers };
</script>

{#snippet earlyDangers()}
<h2>Early dangers</h2>
<ul>
<li>The katana starts wielded, the short sword is the alternate weapon and the yumi is in neither hand.</li>
<li>With the fireassist option on, <kbd>f</kbd> wields the yumi before it fires and the katana becomes the alternate weapon.</li>
<li>A melee hit with the yumi wielded has base damage 1d2.</li>
<li>In the Gnomish Mines outside Minetown, gnomes are hostile to a Samurai and about 80% of dwarves are peaceful.</li>
</ul>
<p class="src">src/u_init.c Samurai[] · src/u_init.c ini_inv_use_obj() · src/dothrow.c dofire() · src/uhitm.c hmon_hitmon_weapon_ranged() · src/makemon.c peace_minded() · src/role.c const struct Race races</p>
{/snippet}

<h2>Honor</h2>
<ul>
<li>Attacking a peaceful monster gives <span class="msg">You dishonorably attack the innocent!</span> and costs 1 alignment point.</li>
<li>Hitting with a poisoned weapon gives <span class="msg">You dishonorably use a poisoned weapon!</span> and costs 1 alignment point.</li>
<li>Digging up a grave gives <span class="msg">You disturb the honorable dead!</span> and costs 1 alignment point.</li>
</ul>
<p class="src">src/uhitm.c check_caitiff() · src/uhitm.c hmon_hitmon_poison() · src/dig.c dig_up_grave()</p>

<h2>Bow and bare hands</h2>
<ul>
<li>A Samurai gets +1 to-hit with any bow and +2 with a yumi.</li>
<li>Ya fired from a yumi do 1 more damage.</li>
<li>A Samurai's volley maximum with ya fired from a yumi is 1 higher.</li>
<li>Bare-handed hits use martial arts.</li>
<li>Bare-handed base damage is 1d4.</li>
</ul>
<p class="src">src/dothrow.c thitmonst() · src/uhitm.c hmon_hitmon_weapon_melee() · src/dothrow.c multishot_class_bonus() · include/skills.h define martial_bonus</p>

<h2>Japanese names</h2>
<ul>
<li>A Samurai sees 13 items under Japanese names.</li>
<li>The ones that are not magical start identified.</li>
</ul>
<h3>The 13 names</h3>
<div class="table-wrap">
<table>
<thead><tr><th>Item</th><th>Japanese name</th></tr></thead>
<tbody>
<tr><td>short sword</td><td>wakizashi</td></tr>
<tr><td>broadsword</td><td>ninja-to</td></tr>
<tr><td>flail</td><td>nunchaku</td></tr>
<tr><td>glaive</td><td>naginata</td></tr>
<tr><td>knife</td><td>shito</td></tr>
<tr><td>plate mail</td><td>tanko</td></tr>
<tr><td>helmet</td><td>kabuto</td></tr>
<tr><td>leather gloves</td><td>yugake</td></tr>
<tr><td>lock pick</td><td>osaku</td></tr>
<tr><td>wooden harp</td><td>koto</td></tr>
<tr><td>magic harp</td><td>magic koto</td></tr>
<tr><td>food ration</td><td>gunyoki</td></tr>
<tr><td>potion of booze</td><td>sake</td></tr>
</tbody>
</table>
</div>
<p class="src">src/objnam.c Japanese_items[] · src/u_init.c switch to Japanese names</p>
