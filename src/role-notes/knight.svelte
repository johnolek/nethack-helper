<script module lang="ts">
  export const summary = "Starts with a pony, a lance and a long sword.";
  export { earlyDangers };
</script>

{#snippet earlyDangers()}
<h2>Early dangers</h2>
<ul>
<li>Mounting the pony at experience level 1 fails 45% of the time (<span class="msg">You slip while trying to get on …</span>). A failed mount costs 10 to 14 of your 16 HP.</li>
<li>Mounting fails when your experience level plus the steed's tameness is lower than a roll from 1 to 20. The pony starts at tameness 10 and gains 1, up to 20, each time it eats.</li>
<li>Confusion, fumbling, slippery fingers, or a <span class="cursed">cursed</span> or greased saddle makes every mount fail.</li>
<li>Attacking a fleeing or helpless monster costs a lawful Knight 1 alignment point. See <a href="#/role/knight/conduct">Conduct</a>.</li>
<li>In the Gnomish Mines outside Minetown, gnomes are hostile to a Knight and about 80% of dwarves are peaceful.</li>
</ul>
<p class="src">src/steed.c mount_steed() · src/dog.c initedog() · src/dogmove.c dog_eat() · src/uhitm.c check_caitiff() · src/makemon.c peace_minded() · src/role.c const struct Race races</p>
{/snippet}

<h2>Conduct</h2>
<ul>
<li>A lawful Knight who attacks a fleeing or helpless monster gets <span class="msg">You caitiff!</span> and loses 1 alignment point.
<ul>
<li>Undead are exempt.</li>
</ul></li>
<li>Choking on food gives a Knight <span class="msg">You feel like a glutton!</span> and costs 1 alignment point.
<ul>
<li>Only a meal begun while Satiated can make you choke.</li>
</ul></li>
<li>Digging a hole in a shop floor gives <span class="msg">You feel like a common thief.</span> and costs 1 alignment point.</li>
</ul>
<p class="src">src/uhitm.c check_caitiff() · src/eat.c choke() · src/shk.c shopdig()</p>

<h2>Riding and jousting</h2>
<ul>
<li>Mounting a steed with <code>#ride</code> lowers its tameness by 1 each time.</li>
<li>A Knight's steed loses no tameness.</li>
<li>A melee hit with a wielded lance while riding can be a joust.
<ul>
<li>The chance per hit is 20% at Unskilled, 40% at Basic, 60% at Skilled and 80% at Expert.</li>
<li>A joust adds 2d10 damage.</li>
<li>It pushes the monster back a square.</li>
</ul></li>
<li>At Luck 0, about 0.4% of hits with a lance while riding shatter it.</li>
<li>A shopkeeper will not let you in while you are riding.</li>
</ul>
<p class="src">src/steed.c mount_steed() · src/uhitm.c joust() · src/uhitm.c hmon_hitmon_jousting() · src/shk.c u_entered_shop()</p>

<h2>Excalibur</h2>
<ul>
<li>Dipping a long sword into a fountain at experience level 5 or higher can raise Excalibur.</li>
<li>The chance is 17% for a Knight and 3.3% for other roles.</li>
<li>Only a lawful character receives it.</li>
<li>For anyone else, the sword is <span class="cursed">cursed</span> and the fountain disappears.</li>
</ul>
<p class="src">src/fountain.c dipfountain() · Excalibur</p>

<h2>Clerical magic</h2>
<ul>
<li>Knights and Priests can <code>#turn</code> undead.</li>
<li>Metal body armor, helmets, gloves and boots add nothing to a Knight's failure rate for clerical spells.</li>
</ul>
<p class="src">src/pray.c doturn() · src/spell.c percent_success()</p>
