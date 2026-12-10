<script lang="ts">
  import MenuSections from "../components/MenuSections.svelte";
  import PageTitle from "../components/PageTitle.svelte";
</script>

<PageTitle title="" />
<h1 class="visually-hidden">NetHack helper</h1>
<nav class="home-menu" aria-label="Pages">
  <MenuSections />
</nav>

<style>
  /* the side margins cancel the 1rem the menu's rows are inset by */
  .home-menu { max-width: 62rem; margin: -0.9rem -1rem 0; columns: 15rem; column-gap: 1rem; --menu-font-size: 0.95rem; --menu-row-padding: 0.15rem; }

  @media (max-width: 820px) {
    .home-menu { --menu-row-padding: 0.4rem; }
  }
</style>
