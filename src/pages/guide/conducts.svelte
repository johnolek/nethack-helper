<script module lang="ts">
  export const title = "Conducts";
  export const summary = "The optional challenges the game tracks, and exactly what breaks each one";
</script>

<script lang="ts">
  import GuidePage from "../../components/GuidePage.svelte";
</script>

<GuidePage {title} glyph="#" color="yellow">
  {#snippet lead()}The challenges players set themselves, and exactly what breaks each one.{/snippet}

<h2>What a conduct is</h2>
<ul>
<li>A conduct is a restriction you choose to play under. The game lets you break a conduct and records that you did.</li>
<li><code>#conduct</code> lists the ones you have kept so far. The same list is shown when the game ends.</li>
<li>Breaking one conduct does not break another.</li>
</ul>
<p class="src">Conduct · src/insight.c show_conduct()</p>

<h2>Conducts every game tracks</h2>
<div class="table-wrap">
<table>
<thead><tr><th>Conduct</th><th>The game says</th><th>What breaks it</th></tr></thead>
<tbody>
<tr><td>Foodless</td><td><span class="msg">You have gone without food.</span></td><td>Eating anything, including chewing through something in a polymorphed form. Drinking does not count.</td></tr>
<tr><td>Vegan</td><td><span class="msg">You have followed a strict vegan diet.</span></td><td>Eating anything from an animal, such as meat, eggs, milk products or leather.</td></tr>
<tr><td>Vegetarian</td><td><span class="msg">You have been vegetarian.</span></td><td>Eating meat.</td></tr>
<tr><td>Atheist</td><td><span class="msg">You have been an atheist.</span></td><td>Praying, sacrificing, <code>#turn</code>, chatting with a priest, or dropping an item on an altar to see whether it is <span class="cursed">cursed</span>.</td></tr>
<tr><td>Weaponless</td><td><span class="msg">You have never hit with a wielded weapon.</span></td><td>Hitting with a wielded weapon or weapon-tool, or with an applied polearm. Throwing and firing do not count.</td></tr>
<tr><td>Pacifist</td><td><span class="msg">You have been a pacifist.</span></td><td>Killing a monster yourself. Kills by a pet do not count.</td></tr>
<tr><td>Illiterate</td><td><span class="msg">You have been illiterate.</span></td><td>Reading a scroll, spellbook, shirt, fortune cookie, candy wrapper, coin or dunce cap. Engraving anything but a single <code>x</code>. Writing with a magic marker. Naming an item into an artifact. Blank scrolls and blank spellbooks do not count.</td></tr>
<tr><td>Petless</td><td><span class="msg">You have never had a pet.</span></td><td>Having any pet, including the one you start with and a guardian angel. The <code>pettype:none</code> option starts you without one.</td></tr>
<tr><td>Genocideless</td><td><span class="msg">You have never genocided any monsters.</span></td><td>Wiping out a kind of monster.</td></tr>
<tr><td>Polypileless</td><td><span class="msg">You have never polymorphed an object.</span></td><td>Polymorphing an item with a wand, spell or potion.</td></tr>
<tr><td>Polyselfless</td><td><span class="msg">You have never changed form.</span></td><td>Changing form yourself, by any cause.</td></tr>
<tr><td>Wishless</td><td><span class="msg">You have used no wishes.</span></td><td>Even if you wish for nothing it will still break this conduct. The only wish that doesn't is wishing for an artifact you aren't allowed.</td></tr>
<tr><td>Artifact-wishless</td><td><span class="msg">You have not wished for any artifacts.</span></td><td>Wishing for an artifact.</td></tr>
<tr><td>Sokoban</td><td>Shown once you have entered Sokoban.</td><td>Anything in Sokoban that costs Luck, such as breaking a boulder or squeezing past one.</td></tr>
</tbody>
</table>
</div>
<p class="src">src/insight.c show_conduct() · src/eat.c u.uconduct.food · src/hack.c you've chewed through something · src/pray.c u.uconduct.gnostic · src/do.c doaltarobj() · src/priest.c priest_talk() · src/uhitm.c u.uconduct.weaphit · src/mon.c xkilled() · src/read.c u.uconduct.literate · src/engrave.c traditional signature of an illiterate person · src/write.c dowrite() · src/do_name.c successfully wrote arti-name · src/dog.c u.uconduct.pets · src/zap.c u.uconduct.polypiles · src/polyself.c u.uconduct.polyselfs · src/zap.c u.uconduct.wishes · src/trap.c sokoban_guilt()</p>

<h2>Conducts you choose before the game starts</h2>
<p>These are options set in the configuration file. They cannot be turned on during a game.</p>
<div class="table-wrap">
<table>
<thead><tr><th>Option</th><th>What it does</th><th>What ends it</th></tr></thead>
<tbody>
<tr><td><code>blind</code></td><td>Your character is blind for the whole game.</td><td>Putting on the Eyes of the Overworld.</td></tr>
<tr><td><code>deaf</code></td><td>Your character is deaf for the whole game.</td><td></td></tr>
<tr><td><code>nudist</code></td><td>You start with no armor.</td><td>Wearing any armor.</td></tr>
<tr><td><code>pauper</code></td><td>You start with no possessions. It also sets <code>nudist</code>.</td><td></td></tr>
</tbody>
</table>
</div>
<p class="src">include/optlist.h NHOPTB(blind · include/optlist.h NHOPTB(deaf · include/optlist.h NHOPTB(nudist · src/worn.c u.uroleplay.nudist = FALSE · src/do_wear.c For the first time in your life, you can see!</p>

<h2>Staying fed without eating</h2>
<ul>
<li>A successful prayer while Weak or worse sets nutrition back to 900. Prayer breaks atheist conduct.</li>
<li>Drinking a potion adds nutrition and does not count as food. Fruit juice gives 20, or 30 when <span class="blessed">blessed</span> and 10 when <span class="cursed">cursed</span>. Booze gives the same amounts. Uncursed water gives 1 to 10. Diluted fruit juice gives half.</li>
<li>Slow digestion stops the 1 nutrition you otherwise use each turn. Rings, amulets and some intrinsics still use their own.</li>
</ul>
<p class="src">src/pray.c fix_worst_trouble() · src/eat.c init_uhunger() · src/potion.c otmp->otyp == POT_FRUIT_JUICE · src/potion.c peffect_booze() · src/potion.c peffect_water() · src/eat.c gethungry()</p>
</GuidePage>
