<script module lang="ts">
  export const title = "Tools";
  export const summary = "The site's calculators and the dungeon map";
</script>

<script lang="ts">
  import GuidePage from "../components/GuidePage.svelte";
  import { toolHref, TOOLS } from "../lib/tools";
</script>

<GuidePage {title} glyph="(" color="brown">
  <ul class="tools">
    {#each TOOLS as tool}
      <li>
        <a href={toolHref(tool)}
          ><span class="g c-{tool.color}" aria-hidden="true">{tool.glyph}</span><span class="lbl">{tool.title}</span><span class="what">{tool.summary}</span></a
        >
      </li>
    {/each}
  </ul>
</GuidePage>

<style>
  .tools { list-style: none; margin: 0; padding: 0; font: 0.95rem/1.5 var(--mono); }
  .tools li { margin: 0; border-bottom: 1px solid var(--rule); }
  .tools a { display: grid; grid-template-columns: 1ch 1fr; gap: 0 1.1ch; padding: 0.5rem 0; color: var(--ink); text-decoration: none; }
  .tools .g { text-align: center; }
  .tools .lbl { color: var(--hi); font-weight: 700; }
  .tools a:hover .lbl { text-decoration: underline; }
  .tools .what { grid-column: 2; color: var(--mute); font-size: 0.86rem; }
</style>
