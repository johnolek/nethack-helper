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
<li><span class="msg">It constricts your throat!</span></li>
<li>Kills you 6 turns later.</li>
<li><kbd>R</kbd> removes it if it is not cursed.</li>
<li>Counts as major trouble when you pray. A successful prayer removes the amulet.</li>
</ul>
<h3>Cursed amulets</h3>
<ul>
<li>Curses show on an altar.</li>
<li>Strangulation, change and restful sleep: generated cursed 9 times in 10.</li>
<li>Other amulets: cursed 1 time in 20.</li>
</ul>
<h3>Amulet of change</h3>
<ul>
<li>Change switches your sex and then disintegrates.</li>
</ul>
<h3>Amulet of restful sleep</h3>
<ul>
<li>Puts you to sleep for 1 to 20 turns at a time, up to 100 turns apart.</li>
<li>Sleep resistance prevents it.</li>
</ul>
<p class="src">src/mkobj.c mksobj_init() · src/do_wear.c Amulet_on() · src/pray.c fix_worst_trouble()</p>

<h2>Other tests</h2>
<ul>
<li>Identified when you put it on: strangulation, change, guarding, and flying if you were not already flying.</li>
<li>Never identified through their effects: ESP, versus poison, restful sleep.</li>
<li>ESP shows you monsters' minds while you are blind.</li>
</ul>
<h3>Identified when it acts</h3>
<ul>
<li>Life saving: when it saves you.</li>
<li>Reflection: when something bounces off it.</li>
<li>Magical breathing: when you put it on or take it off in poison gas.</li>
<li>Unchanging: when a polymorph wears off while you wear it.</li>
</ul>
<h3>Amulet of Yendor</h3>
<ul>
<li>The real one is carried by the high priest in the Sanctum.</li>
<li>Some player monsters carry the cheap plastic imitation.</li>
<li>A real Amulet left in a bones file becomes an imitation.</li>
<li>The imitation has base price 0. Shopkeepers will not buy it.</li>
</ul>
<p class="src">src/do_wear.c Amulet_on() · src/do_wear.c Amulet_off() · src/muse.c ureflects() · src/polyself.c rehumanize() · src/priest.c priestini()</p>
