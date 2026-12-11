<script module lang="ts">
  export const summary = "Starts fast, with a katana, a bow and splint mail.";
</script>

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
<li>Bare-handed base damage: 1d4.</li>
</ul>
<p class="src">src/dothrow.c thitmonst() · src/uhitm.c hmon_hitmon_weapon_melee() · src/dothrow.c multishot_class_bonus() · include/skills.h define martial_bonus</p>

<h2>Japanese names</h2>
<ul>
<li>A Samurai sees 13 items under Japanese names.</li>
<li>The ones that are not magical start identified.</li>
</ul>
<h3>The 13 names</h3>
<ul>
<li>Short sword: wakizashi.</li>
<li>Broadsword: ninja-to.</li>
<li>Flail: nunchaku.</li>
<li>Glaive: naginata.</li>
<li>Knife: shito.</li>
<li>Plate mail: tanko.</li>
<li>Helmet: kabuto.</li>
<li>Leather gloves: yugake.</li>
<li>Lock pick: osaku.</li>
<li>Wooden harp: koto.</li>
<li>Magic harp: magic koto.</li>
<li>Food ration: gunyoki.</li>
<li>Potion of booze: sake.</li>
</ul>
<p class="src">src/objnam.c Japanese_items[] · src/u_init.c switch to Japanese names</p>
