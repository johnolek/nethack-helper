<script module lang="ts">
  export const title = "Intrinsics";
</script>

<script lang="ts">
  import GuidePage from "../../components/GuidePage.svelte";
  import PropertySources from "../../components/PropertySources.svelte";
</script>

<GuidePage {title} glyph="%" color="green">
<PropertySources />

<h2>Reading the table</h2>
<ul>
<li>A role or race with no level beside it has the property from the start.</li>
<li>A corpse gives most of these when the monster&rsquo;s level is higher than a roll from 0 to 14. A level 5 monster&rsquo;s corpse gives one 33% of the time.</li>
<li>A corpse that can give telepathy always gives it.</li>
<li>Teleportitis uses a roll from 0 to 9, and teleport control a roll from 0 to 11.</li>
<li>A killer bee or scorpion corpse gives poison resistance for certain 25% of the time. The rest of the time it uses the roll from 0 to 14.</li>
<li>A corpse that can give several things tries one of them, picked at random. The chances in the table count that.</li>
<li>Some corpses give acid resistance or stoning resistance for a limited time. Each monster&rsquo;s page says what its corpse can give.</li>
<li>A quantum mechanic corpse gives speed, or takes it away if you already have it.</li>
<li>A stalker corpse eaten while you are invisible gives see invisible and makes the invisibility permanent.</li>
<li>Magic resistance and reflection come only from items.</li>
<li>A gremlin that hits you at night can take one intrinsic away.</li>
</ul>
<p class="src">src/eat.c should_givit() · src/eat.c temp_givit() · src/eat.c intrinsic_possible() · src/eat.c corpse_intrinsic() · src/eat.c cpostfx() · src/attrib.c arc_abil[] · include/objects.h DRGN_ARMR(name,mgc,power · src/pray.c gcrownu() · src/sit.c attrcurse()</p>
</GuidePage>
