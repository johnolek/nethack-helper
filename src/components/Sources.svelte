<script lang="ts">
  import { sourceLinks, type SourceLink } from "../lib/sources";

  interface Props {
    /** References joined by " · " */
    refs?: string;
    /** Links already worked out, in place of refs */
    links?: SourceLink[];
  }

  let { refs, links }: Props = $props();

  const shown = $derived(links ?? sourceLinks(refs ?? ""));
</script>

<p class="src">
  <span class="src-links"
    >{#each shown as link, index}{#if index}{" · "}{/if}<a href={link.href} target="_blank" rel="noopener"
        >{#if link.code}<code>{link.label}</code>{:else}{link.label}{/if}</a
      >{/each}</span
  >
</p>
