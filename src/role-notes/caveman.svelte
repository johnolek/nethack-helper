<script module lang="ts">
  export const summary = "Starts with a club, a sling and flint stones.";
</script>

<script lang="ts">
  import GnomishCharacters from "./shared/GnomishCharacters.svelte";
</script>

<GnomishCharacters />

<h2>Missiles</h2>
<ul>
<li>Firing or throwing from a stack sends a volley.</li>
<li>Volley size: rolled from 1 up to a maximum.</li>
<li>Skill raises the maximum.</li>
<li>A Caveman's volley maximum with sling ammunition and with spears is 1 higher.</li>
</ul>
<p class="src">src/dothrow.c throw_obj() · src/dothrow.c multishot_class_bonus()</p>

<h2>Food</h2>
<div class="table-wrap">
<table>
<thead><tr><th>Eating</th><th>Caveman, or orc of any role</th><th>Everyone else</th></tr></thead>
<tbody>
<tr><td>Own race</td><td>No penalty</td><td>Aggravate monster, lose 2 to 5 Luck (<span class="msg">You cannibal! You will regret this!</span>)</td></tr>
<tr><td>Dog or cat</td><td>No penalty</td><td>Aggravate monster</td></tr>
<tr><td>Tripe ration</td><td>No vomiting</td><td>Vomit half the time</td></tr>
</tbody>
</table>
</div>
<p class="src">src/eat.c maybe_cannibal() · src/eat.c cprefx() · src/eat.c fprefx()</p>
