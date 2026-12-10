<script lang="ts">
  import PageTitle from "../components/PageTitle.svelte";
  import SearchPrompt from "../components/SearchPrompt.svelte";

  const IN_A_HURRY = [
    { href: "#/guide/survival/prayer", glyph: "!", color: "red", title: "About to die", detail: "Prayer, Elbereth, leaving the level" },
    { href: "#/identify/price", glyph: "$", color: "yellow", title: "A shopkeeper named a price", detail: "Turn it into a short list" },
    { href: "#/identify/wand/the-engrave-test", glyph: "/", color: "cyan", title: "An unknown wand", detail: "The engrave test" },
    { href: "#/monsters", glyph: "d", color: "red", title: "Something new is coming", detail: "Its card: level, damage, HP" },
    { href: "#/guide/survival/eating", glyph: "%", color: "orange", title: "Can I eat this?", detail: "Corpse safety" },
    { href: "#/runs", glyph: "<", color: "yellow", title: "Note a stash or an altar", detail: "Notes for the run you are playing" },
  ];

  let query = $state("");
</script>

<PageTitle title="" />
<h1 class="visually-hidden">NetHack helper</h1>
<SearchPrompt id="q" bind:query />
<div class="home" hidden={query.trim().length >= 2}>
  <h2>In a hurry</h2>
  <ul class="jump">
    {#each IN_A_HURRY as link}
      <li>
        <a href={link.href}
          ><span class="g c-{link.color}" aria-hidden="true">{link.glyph}</span><span><span class="t">{link.title}</span><span class="d">{link.detail}</span></span></a
        >
      </li>
    {/each}
  </ul>
</div>

<style>
  .jump { display: grid; grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr)); gap: 0 2rem; max-width: 60rem; padding: 0; list-style: none; }
  .jump li { margin: 0; }
  .jump a { display: flex; gap: 0.8ch; padding: 0.35rem 0; text-decoration: none; color: var(--ink); border-bottom: 1px solid var(--rule); }
  .jump .g { width: 1ch; }
  .jump .t { display: block; color: var(--hi); font: 0.92rem var(--mono); }
  .jump a:hover .t { text-decoration: underline; }
  .jump .d { display: block; color: var(--mute); font-size: 0.9rem; }
  .home h2 { font-size: 0.86rem; color: var(--mute); margin: 2rem 0 0.3rem; }
</style>
