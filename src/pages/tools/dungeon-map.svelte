<script module lang="ts">
  export const title = "Dungeon map";
</script>

<script lang="ts">
  import DungeonOverview from "../../components/DungeonOverview.svelte";
  import GuidePage from "../../components/GuidePage.svelte";
</script>

<GuidePage {title} glyph="&gt;" color="white">
<DungeonOverview />
</GuidePage>
