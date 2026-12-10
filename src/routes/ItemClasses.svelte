<script lang="ts">
  // The Identify and Items pages: a row of class buttons over one class's page from src/pages
  import PageTitle from "../components/PageTitle.svelte";
  import { pageAt } from "../lib/pages";
  import { loadSaved, saveValue } from "../lib/saved";

  interface Tab {
    key: string;
    glyph: string;
    color: string;
    title: string;
  }

  interface Props {
    /** The first part of the address: identify or items */
    base: string;
    title: string;
    glyph: string;
    color: string;
    tabs: Tab[];
    /** The tab in the address, when it names one */
    tab?: string;
  }

  let { base, title, glyph, color, tabs, tab: tabInAddress }: Props = $props();

  const savedTabKey = $derived(`nethack-helper.${base}.tab`);
  // An address without a tab shows the one looked at last
  const tab = $derived(tabs.find((candidate) => candidate.key === tabInAddress) ?? tabs.find((candidate) => candidate.key === loadSaved(savedTabKey, "")) ?? tabs[0]);
  const page = $derived(pageAt(`${base}/${tab.key}`));

  $effect(() => saveValue(savedTabKey, tab.key));
</script>

<PageTitle title={tab === tabs[0] ? title : `${title}: ${tab.title}`} />
<h1><span class="g c-{color}" aria-hidden="true">{glyph}</span>{title}</h1>
<nav class="tabs" aria-label="{title} sections">
  {#each tabs as candidate}
    <a href="#/{base}/{candidate.key}" aria-current={candidate === tab ? "page" : undefined}
      ><span class="g c-{candidate.color}" aria-hidden="true">{candidate.glyph}</span>{candidate.title}</a
    >
  {/each}
</nav>
<div class="prose">{#if page}<page.component />{/if}</div>
