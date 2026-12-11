<script module lang="ts">
  export const summary = "Starts fast, with martial arts, sleep resistance and see invisible.";
  export { earlyDangers };
</script>

{#snippet earlyDangers()}
<h2>Early dangers</h2>
<ul>
<li>Any body armor costs a Monk 20 points of to-hit. See <a href="#/role/monk/bare-handed-fighting">Bare-handed fighting</a>.</li>
<li>In the Gnomish Mines outside Minetown, gnomes are hostile to a Monk of any alignment.</li>
<li>About 80% of dwarves are peaceful to a lawful Monk. Every dwarf is hostile to a neutral or chaotic one.</li>
</ul>
<p class="src">src/uhitm.c find_roll_to_hit() · src/makemon.c peace_minded() · src/role.c const struct Race races</p>
{/snippet}

<h2>Bare-handed fighting</h2>
<ul>
<li>A Monk with no weapon, no shield and no body armor gets +2 to-hit plus a third of their experience level.</li>
<li>Any body armor costs a Monk 20 points of to-hit.
<ul>
<li>A miss it causes shows <span class="msg">Your armor is rather cumbersome...</span></li>
<li>Shirts and cloaks are not body armor.</li>
<li>Dragon scale mail is body armor.</li>
</ul></li>
<li>Bare-handed base damage is 1d4 for a martial artist and 1d2 for anyone else.</li>
<li>Martial arts skill adds damage: Basic 3, Skilled 4, Expert 6, Master 7, Grand Master 9.</li>
<li>With no weapon and no shield, a bare-handed attack can be followed by a second punch in the same action.
<ul>
<li>The chance is 20% at Skilled, 40% at Expert, 60% at Master and 80% at Grand Master.</li>
</ul></li>
<li>An unarmed hit for more than 1 damage can knock the monster back a square (<span class="msg">… staggers from your powerful strike!</span>).
<ul>
<li>The chance is 1% at Basic and rises 1% per skill level to 5% at Grand Master.</li>
<li>Large and thick-skinned monsters are never knocked back.</li>
</ul></li>
</ul>
<p class="src">src/uhitm.c find_roll_to_hit() · src/uhitm.c hmon_hitmon_barehands() · src/weapon.c weapon_dam_bonus() · src/uhitm.c hmon_hitmon_stagger() · src/uhitm.c double_punch()</p>

<h2>Kicks and thrown weapons</h2>
<ul>
<li>A martial artist's kick (<kbd>Ctrl</kbd>+<kbd>D</kbd>) adds from 0 to half their Dexterity in damage.</li>
<li>33% of kicks knock a monster that is not large back a square (<span class="msg">… reels from the blow.</span>).</li>
<li>A kick gets the martial arts bonus whatever you are wielding.</li>
<li>Every kick wakes nearby monsters.</li>
<li>A Monk's volley maximum with shuriken is 1 higher.</li>
</ul>
<p class="src">src/dokick.c kickdmg() · src/dokick.c dokick() · src/dothrow.c multishot_class_bonus()</p>

<h2>Diet</h2>
<ul>
<li>Eating meat makes a Monk <span class="msg">feel guilty</span> and costs 1 alignment point each time.</li>
<li>A Monk who is Weak from hunger exercises Wisdom.</li>
<li>A Monk who is Satiated abuses Wisdom.</li>
</ul>
<p class="src">src/eat.c violated_vegetarian() · src/attrib.c exerper()</p>

<h2>Monsters that harm you when you hit them</h2>
<ul>
<li>These monsters respond to melee attacks and kicks.</li>
<li>Paralysis, cold, fire and stunning happen 67% of the time.</li>
<li>Those four need the monster alive and not cancelled.</li>
</ul>
<div class="table-wrap">
<table>
<thead><tr><th>Monster</th><th>What happens</th></tr></thead>
<tbody>
<tr><td><a href="#/monster/floating-eye"><span class="g c-blue">e</span> floating eye</a></td><td>A melee attack, hit or miss, paralyzes you if you can see it and it is not blind. Reflection or free action prevents it. Eating the corpse gives telepathy. The corpse is meat.</td></tr>
<tr><td><a href="#/monster/blue-jelly"><span class="g c-blue">j</span> blue jelly</a>, brown mold</td><td>Cold damage unless you resist cold. The damage heals the monster. A monster healed past its limit divides.</td></tr>
<tr><td><a href="#/monster/spotted-jelly"><span class="g c-green">j</span> spotted jelly</a>, ochre jelly, green mold, <a href="#/monster/acid-blob"><span class="g c-green">b</span> acid blob</a></td><td>50% of your hits splash you with acid unless you resist acid</td></tr>
<tr><td>yellow mold</td><td>Stuns you</td></tr>
<tr><td>red mold</td><td>Fire damage unless you resist fire</td></tr>
<tr><td><a href="#/monster/cockatrice"><span class="g c-yellow">c</span> cockatrice</a></td><td>Hitting it with no weapon and no gloves, or kicking it with no boots, turns you to stone</td></tr>
<tr><td><a href="#/monster/gas-spore"><span class="g c-gray">e</span> gas spore</a></td><td>Explodes for 4d6 when it dies</td></tr>
</tbody>
</table>
</div>
<p class="src">src/uhitm.c passive() · include/monsters.h MON(NAM("floating eye") · include/monsters.h MON(NAM("gas spore") · include/mondata.h define telepathic</p>

<h2>Curing stoning</h2>
<ul>
<li>A lizard corpse or an acidic corpse cures <a href="#/guide/survival/emergency-stoning">stoning</a>.</li>
<li>A lizard corpse is meat.</li>
<li>Acid blobs, spotted jellies, ochre jellies and green molds are acidic and are not meat.</li>
</ul>
<p class="src">src/eat.c cprefx() · include/mondata.h define vegan</p>

<h2>Casting in armor</h2>
<ul>
<li>A robe with no metal body armor takes 20 off a Monk's spellcasting penalty.</li>
<li>A robe over metal body armor halves the armor's 20-point penalty to 10.</li>
<li>A metal helmet adds 4 to the penalty, metal gloves add 6 and metal boots add 2.</li>
<li>A helmet that is not metal, such as an elven leather helm, adds nothing.</li>
<li>A Monk starts at Basic skill in healing spells.</li>
<li><a href="#/items/spellbook">Spellbooks</a> covers learning and casting.</li>
</ul>
<p class="src">src/spell.c percent_success() · src/weapon.c skill_init()</p>

<h2>Cloaks, helmets and the quest artifact</h2>
<ul>
<li>A robe gives 2 AC and magic cancellation 2.</li>
<li>An elven cloak gives 1 AC, magic cancellation 1 and stealth.</li>
<li>Orcish and dwarvish cloaks give 0 AC and magic cancellation 1.</li>
<li>Any helmet blocks a mind flayer's tentacle attack 88% of the time.</li>
<li>The Eyes of the Overworld are lenses.</li>
<li>Worn, they give X-ray vision and magic resistance.</li>
</ul>
<p class="src">include/objects.h CLOAK("robe" · include/objects.h CLOAK("elven cloak" · src/uhitm.c mhitm_ad_drin() · include/artilist.h "The Eyes of the Overworld"</p>
