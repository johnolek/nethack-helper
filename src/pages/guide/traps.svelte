<script module lang="ts">
  export const title = "Traps";
  export const summary = "Every trap: what it does to you and what stops it";
</script>

<script lang="ts">
  import GuidePage from "../../components/GuidePage.svelte";
  import Tile from "../../components/Tile.svelte";

  // tile2bmp order: the traps follow the 789 monster and 483 object tiles and 53 pieces of terrain, in the order of include/trap.h
  const ARROW_TRAP_TILE = 1325;
  const TRAPS = [
    "Arrow trap", "Dart trap", "Falling rock trap", "Squeaky board", "Bear trap", "Land mine", "Rolling boulder trap", "Sleeping gas trap",
    "Rust trap", "Fire trap", "Pit", "Spiked pit", "Hole", "Trap door", "Teleportation trap", "Level teleporter", "Magic portal", "Web",
    "Statue trap", "Magic trap", "Anti-magic field", "Polymorph trap",
  ];
</script>

{#snippet trap(name: string)}
  <span class="trap"><Tile tile={ARROW_TRAP_TILE + TRAPS.indexOf(name)} size={32} />{name}</span>
{/snippet}

<GuidePage {title} glyph="^" color="magenta">
<h2>Rules for all traps</h2>
<ul>
<li>A trap is hidden until something sets it off or you find it by searching.</li>
<li>Stepping on a trap you already know about, you escape it 1 time in 5. Fumbling removes that chance. It never applies to an anti-magic field, a magic portal or the vibrating square.</li>
<li>Levitating or flying carries you over every trap in the first table.</li>
<li><code>#untrap</code> tries to disarm one. See <a href="#/commands">Commands</a>.</li>
<li>The shallowest level each trap appears on is under <a href="#/guide/dungeon/how-fast-it-gets-harder">How fast it gets harder</a>.</li>
</ul>
<p class="src">src/trap.c dotrap() · src/trap.c floor_trigger() · src/trap.c check_in_air()</p>

<h2>Traps on the floor</h2>
<div class="table-wrap">
<table>
<thead><tr><th>Trap</th><th>What it does to you</th><th>Notes</th></tr></thead>
<tbody>
<tr><td>{@render trap("Arrow trap")}</td><td>An arrow shoots at you for d6 if it hits.</td><td>The arrow stays on the floor. A known one may run out: <span class="msg">You hear a loud click!</span></td></tr>
<tr><td>{@render trap("Dart trap")}</td><td>A dart shoots at you for d3 if it hits. 1 dart in 6 is poisoned.</td><td>A known one may run out: <span class="msg">You hear a soft click.</span></td></tr>
<tr><td>{@render trap("Falling rock trap")}</td><td>A rock falls on your head for 2d6.</td><td>A hard helmet cuts it to 2.</td></tr>
<tr><td>{@render trap("Squeaky board")}</td><td>The squeak wakes monsters nearby.</td><td></td></tr>
<tr><td>{@render trap("Bear trap")}</td><td>2d4 damage, a wounded leg for 10 to 19 turns, and you are held for 4 to 7 turns of struggling.</td><td></td></tr>
<tr><td>{@render trap("Land mine")}</td><td>d16 damage and both legs wounded for 41 to 75 turns. It leaves a pit, and you fall in.</td><td></td></tr>
<tr><td>{@render trap("Rolling boulder trap")}</td><td>A boulder elsewhere on the level rolls toward you.</td><td>If the boulder is gone: <span class="msg">Fortunately for you, no boulder was released.</span></td></tr>
<tr><td>{@render trap("Sleeping gas trap")}</td><td>You sleep for 1 to 25 turns.</td><td>Sleep resistance, or not needing to breathe, prevents it.</td></tr>
<tr><td>{@render trap("Rust trap")}</td><td>Water hits one of: your helmet; your shield or off hand and gloves; your weapon; your cloak, or the body armor or shirt under it. Iron rusts.</td><td></td></tr>
<tr><td>{@render trap("Fire trap")}</td><td>2d4 fire damage, and your maximum hit points drop by up to that amount. It burns armor or destroys scrolls, potions and spellbooks.</td><td>Fire resistance cuts the damage to 0 or 1 and keeps your maximum.</td></tr>
<tr><td>{@render trap("Pit")}</td><td>d6 damage. Climbing out takes 2 to 7 turns.</td><td></td></tr>
<tr><td>{@render trap("Spiked pit")}</td><td>d10 damage. 1 time in 6 the spikes are poisoned and can cost Strength. Climbing out takes 2 to 7 turns.</td><td></td></tr>
<tr><td>{@render trap("Hole")}<br />{@render trap("Trap door")}</td><td>You fall to a lower level.</td><td>You do not fall while levitating, flying or held by a monster. In Sokoban you fall regardless.</td></tr>
</tbody>
</table>
</div>
<p class="src">src/trap.c trapeffect_arrow_trap() · src/trap.c trapeffect_dart_trap() · src/trap.c trapeffect_rocktrap() · src/trap.c trapeffect_sqky_board() · src/trap.c trapeffect_bear_trap() · src/trap.c trapeffect_landmine() · src/trap.c trapeffect_rolling_boulder_trap() · src/trap.c trapeffect_slp_gas_trap() · src/trap.c trapeffect_rust_trap() · src/trap.c dofiretrap() · src/trap.c trapeffect_pit() · src/trap.c fall_through()</p>

<h2>Magic traps and webs</h2>
<p>Levitating or flying does not carry you over these.</p>
<div class="table-wrap">
<table>
<thead><tr><th>Trap</th><th>What it does to you</th><th>Notes</th></tr></thead>
<tbody>
<tr><td>{@render trap("Teleportation trap")}</td><td>Moves you to a random place on the level.</td><td>Magic resistance blocks it: <span class="msg">You feel a wrenching sensation.</span> Nothing happens on a level that forbids teleporting.</td></tr>
<tr><td>{@render trap("Level teleporter")}</td><td>Sends you to another level, then disappears.</td><td>Magic resistance blocks it. See <a href="#/guide/dungeon/level-teleporters">Level teleporters</a>.</td></tr>
<tr><td>{@render trap("Magic portal")}</td><td>Takes you to another branch of the dungeon.</td><td></td></tr>
<tr><td>{@render trap("Web")}</td><td>Holds you. Strength 18 or less takes 1 turn or more to break free: up to 11 turns at Strength 3.</td><td>Wielding Sting cuts you free at once.</td></tr>
<tr><td>{@render trap("Statue trap")}</td><td>The statue on the square comes to life.</td><td></td></tr>
<tr><td>{@render trap("Magic trap")}</td><td>1 time in 30: an explosion for d10, your maximum energy rises by 2, and the trap is gone. Otherwise a random effect. About half the time that is a blinding flash, a deafening roar and 1 to 4 monsters around you.</td><td></td></tr>
<tr><td>{@render trap("Anti-magic field")}</td><td>Drains 2d6 energy. Up to half of that comes off your maximum.</td><td>With magic resistance it deals d4 damage or more in place of the drain.</td></tr>
<tr><td>{@render trap("Polymorph trap")}</td><td>Polymorphs you and is used up.</td><td>Magic resistance blocks it. See <a href="#/guide/dungeon/how-fast-it-gets-harder">Polymorph traps</a>.</td></tr>
</tbody>
</table>
</div>
<p class="src">src/teleport.c tele_trap() · src/teleport.c level_tele_trap() · src/trap.c trapeffect_magic_portal() · src/trap.c trapeffect_web() · src/hack.c Sting cuts through the web! · src/trap.c trapeffect_statue_trap() · src/trap.c trapeffect_magic_trap() · src/trap.c domagictrap() · src/trap.c trapeffect_anti_magic() · src/trap.c trapeffect_poly_trap()</p>
</GuidePage>

<style>
  .trap { display: inline-flex; align-items: center; gap: 0.5rem; }
  .trap :global(.tile) { background-color: #000; }
</style>
