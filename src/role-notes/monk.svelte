<script module lang="ts">
  export const summary = "Starts fast, with martial arts, sleep resistance and see invisible.";
  export { earlyDangers };
</script>

{#snippet earlyDangers()}
<h2>Early dangers</h2>
<ul>
<li>In the Gnomish Mines outside Minetown, gnomes are hostile to a Monk of any alignment.</li>
<li>About 4 dwarves in 5 are peaceful to a lawful Monk. Every dwarf is hostile to a neutral or chaotic one.</li>
</ul>
<p class="src">src/makemon.c peace_minded() · src/role.c const struct Race races</p>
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
<li>Bare-handed base damage: 1d4 for a martial artist, 1d2 for anyone else.</li>
<li>Martial arts skill adds damage: Basic 3, Skilled 4, Expert 6, Master 7, Grand Master 9.</li>
<li>With no weapon and no shield, a bare-handed attack can be followed by a second punch in the same action.
<ul>
<li>Chance: 20% at Skilled, 40% at Expert, 60% at Master, 80% at Grand Master.</li>
</ul></li>
<li>An unarmed hit for more than 1 damage can knock the monster back a square (<span class="msg">… staggers from your powerful strike!</span>).
<ul>
<li>Chance: 1% at Basic, rising 1% per skill level to 5% at Grand Master.</li>
<li>Large and thick-skinned monsters are never knocked back.</li>
</ul></li>
</ul>
<p class="src">src/uhitm.c find_roll_to_hit() · src/uhitm.c hmon_hitmon_barehands() · src/weapon.c weapon_dam_bonus() · src/uhitm.c hmon_hitmon_stagger() · src/uhitm.c double_punch()</p>

<h2>Kicks and thrown weapons</h2>
<ul>
<li>A martial artist's kick (<kbd>Ctrl</kbd>+<kbd>D</kbd>) adds from 0 to half their Dexterity in damage.</li>
<li>One kick in 3 knocks a monster that is not large back a square (<span class="msg">… reels from the blow.</span>).</li>
<li>A kick gets the martial arts bonus whatever you are wielding.</li>
<li>Every kick wakes nearby monsters.</li>
<li>A Monk's volley maximum with shuriken is 1 higher.</li>
</ul>
<p class="src">src/dokick.c kickdmg() · src/dokick.c dokick() · src/dothrow.c multishot_class_bonus()</p>

<h2>Diet</h2>
<ul>
<li>Eating meat makes a Monk <span class="msg">feel guilty</span> and costs 1 alignment point each time.</li>
<li>Weak from hunger: a Monk exercises Wisdom.</li>
<li>Satiated: a Monk abuses Wisdom.</li>
</ul>
<p class="src">src/eat.c violated_vegetarian() · src/attrib.c exerper()</p>

<h2>Monsters with passive attacks</h2>
<ul>
<li>These monsters respond to melee attacks and kicks.</li>
<li>Paralysis, cold, fire and stunning happen 2 times in 3.</li>
<li>They need the monster alive and not cancelled.</li>
</ul>
<div class="table-wrap">
<table>
<thead><tr><th>Monster</th><th>What happens</th></tr></thead>
<tbody>
<tr><td><a href="#/monster/floating-eye"><span class="g c-blue">e</span> floating eye</a></td><td>A melee attack, hit or miss, paralyzes you if you can see it and it is not blind. Reflection or free action prevents it. Eating the corpse gives telepathy. The corpse is meat.</td></tr>
<tr><td><a href="#/monster/blue-jelly"><span class="g c-blue">j</span> blue jelly</a>, brown mold</td><td>Cold damage unless you resist cold. The damage heals the monster. A monster healed past its limit divides.</td></tr>
<tr><td><a href="#/monster/spotted-jelly"><span class="g c-green">j</span> spotted jelly</a>, ochre jelly, green mold, <a href="#/monster/acid-blob"><span class="g c-green">b</span> acid blob</a></td><td>Half the time you hit, acid splashes you unless you resist acid</td></tr>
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
<li>A lizard corpse or an acidic corpse cures <a href="#/guide/survival/stoning">stoning</a>.</li>
<li>A lizard corpse is meat.</li>
<li>Acidic and not meat: acid blobs, spotted and ochre jellies, green molds.</li>
</ul>
<p class="src">src/eat.c cprefx() · include/mondata.h define vegan</p>

<h2>Casting in armor</h2>
<ul>
<li>Robe with no metal body armor: takes 20 off a Monk's spellcasting penalty.</li>
<li>Robe over metal body armor: halves the armor's 20-point penalty to 10.</li>
<li>Added to the penalty: metal helmet 4, metal gloves 6, metal boots 2.</li>
<li>A non-metal helmet such as an elven leather helm adds nothing.</li>
<li>A Monk starts at Basic skill in healing spells.</li>
<li>Learning and casting: <a href="#/items/spellbook">Spellbooks</a>.</li>
</ul>
<p class="src">src/spell.c percent_success() · src/weapon.c skill_init()</p>

<h2>Cloaks, helmets and the quest artifact</h2>
<ul>
<li>Robe: 2 AC, magic cancellation 2.</li>
<li>Elven cloak: 1 AC, magic cancellation 1, stealth.</li>
<li>Orcish and dwarvish cloaks: 0 AC, magic cancellation 1.</li>
<li>Any helmet blocks a mind flayer's tentacle attack 7 times in 8.</li>
<li>The Eyes of the Overworld are lenses.</li>
<li>Worn, they give X-ray vision and magic resistance.</li>
</ul>
<p class="src">include/objects.h CLOAK("robe" · include/objects.h CLOAK("elven cloak" · src/uhitm.c mhitm_ad_drin() · include/artilist.h "The Eyes of the Overworld"</p>
