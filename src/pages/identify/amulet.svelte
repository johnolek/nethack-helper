<script module lang="ts">
  export const title = "Identify: Amulets";
</script>

<p class="lead">Amulet shapes are shuffled every game. Every amulet has base price 150.</p>
<ul>
<li>Strangulation and restful sleep together make up 23% of randomly generated amulets.</li>
</ul>

<h2>Before you use it</h2>
<h3>Amulet of strangulation</h3>
<ul>
<li>Putting it on gives <span class="msg">It constricts your throat!</span></li>
<li>It kills you 6 turns later.</li>
<li><kbd>R</kbd> removes it if it is not cursed.</li>
<li>Strangulation counts as major trouble when you pray. A successful prayer removes the amulet.</li>
</ul>
<h3>Cursed amulets</h3>
<ul>
<li>Dropping an amulet on an altar gives a black flash if it is <span class="cursed">cursed</span> and an amber flash if it is <span class="blessed">blessed</span>.</li>
<li>Strangulation, change and restful sleep are generated <span class="cursed">cursed</span> 90% of the time.</li>
<li>Other amulets are generated <span class="cursed">cursed</span> 5% of the time.</li>
</ul>
<h3>Amulet of change</h3>
<ul>
<li>An amulet of change switches your sex when you put it on. The amulet then disintegrates.</li>
</ul>
<h3>Amulet of restful sleep</h3>
<ul>
<li>An amulet of restful sleep puts you to sleep for 1 to 20 turns at a time. The sleeps come up to 100 turns apart.</li>
<li>Sleep resistance prevents it.</li>
</ul>
<p class="src">src/mkobj.c mksobj_init() · src/do_wear.c Amulet_on() · src/pray.c fix_worst_trouble()</p>

<h2>Other tests</h2>
<ul>
<li>Strangulation, change and guarding are identified when you put them on. So is flying if you were not already flying.</li>
<li>ESP, versus poison and restful sleep are never identified through their effects.</li>
<li>ESP shows you monsters' minds while you are blind.</li>
</ul>
<h3>Identified when it acts</h3>
<ul>
<li>Life saving is identified when it saves you.</li>
<li>Reflection is identified when something bounces off it.</li>
<li>Magical breathing is identified when you put it on or take it off in poison gas.</li>
<li>Unchanging is identified when a polymorph wears off while you wear it.</li>
</ul>
<h3>Amulet of Yendor</h3>
<ul>
<li>The real one is carried by the high priest in the Sanctum.</li>
<li>Some player monsters carry the cheap plastic imitation.</li>
<li>A real Amulet left in a bones file becomes an imitation.</li>
<li>The imitation has base price 0. Shopkeepers will not buy it.</li>
</ul>
<p class="src">src/do_wear.c Amulet_on() · src/do_wear.c Amulet_off() · src/muse.c ureflects() · src/polyself.c rehumanize() · src/priest.c priestini()</p>
