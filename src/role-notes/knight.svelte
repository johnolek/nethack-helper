<script module lang="ts">
  export const summary = "Starts with a pony, a lance and a long sword.";
</script>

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
<li>Chance per hit: Unskilled 20%, Basic 40%, Skilled 60%, Expert 80%.</li>
<li>A joust adds 2d10 damage.</li>
<li>It pushes the monster back a square.</li>
</ul></li>
<li>At Luck 0, about 1 hit in 250 with a lance while riding shatters it.</li>
<li>A shopkeeper will not let you in while you are riding.</li>
</ul>
<p class="src">src/steed.c mount_steed() · src/uhitm.c joust() · src/uhitm.c hmon_hitmon_jousting() · src/shk.c u_entered_shop()</p>

<h2>Excalibur</h2>
<ul>
<li>Dipping a long sword into a fountain at experience level 5 or higher can raise Excalibur.</li>
<li>Chance: 1 in 6 for a Knight, 1 in 30 for other roles.</li>
<li>Only a lawful character receives it.</li>
<li>Anyone else: the sword is cursed and the fountain disappears.</li>
</ul>
<p class="src">src/fountain.c dipfountain() · Excalibur</p>

<h2>Clerical magic</h2>
<ul>
<li>Knights and Priests can <code>#turn</code> undead.</li>
<li>Metal body armor, helmets, gloves and boots add nothing to a Knight's failure rate for clerical spells.</li>
</ul>
<p class="src">src/pray.c doturn() · src/spell.c percent_success()</p>
