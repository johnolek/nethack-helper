<script lang="ts">
  import { scrollIntoNearest } from "../lib/attachments";
  import { MENU } from "../lib/menu";

  interface Props {
    /** The path of the menu item the page on screen belongs under */
    currentPath?: string | null;
  }

  let { currentPath = null }: Props = $props();
</script>

{#each MENU as section}
  <div class="menu-section">
    <h2 class="no-id">{section.title}</h2>
    <ul>
      {#each section.items as item}
        {@const current = !!item.path && item.path === currentPath}
        <li>
          <a href={item.href ?? `#/${item.path}`} target={item.href ? "_blank" : undefined} rel={item.href ? "noopener" : undefined} aria-keyshortcuts={item.key} aria-current={current ? "page" : undefined} {@attach current && scrollIntoNearest}
            ><span class="key" aria-hidden="true">{item.key}</span><span class="sel" aria-hidden="true">{current ? "+" : "-"}</span><span
              class="g c-{item.color}"
              aria-hidden="true">{item.glyph}</span
            ><span class="lbl">{item.title}</span>{#if item.href}<span class="out" aria-hidden="true">↗</span><span class="visually-hidden">, opens in a new tab</span>{/if}</a
          >
        </li>
      {/each}
    </ul>
  </div>
{/each}

<style>
  /* padding, because a column break drops a top margin */
  .menu-section { max-width: none; padding-top: 0.9rem; font: var(--menu-font-size, 0.86rem) / 1.5 var(--mono); break-inside: avoid; }
  h2 {
    font: inherit; font-weight: 700; margin: 0 0 0.15rem; padding: 0 1rem;
    background: var(--sel-bg); color: var(--sel-ink);
  }
  ul { list-style: none; margin: 0; padding: 0; }
  li { margin: 0; }
  li a {
    display: flex; gap: 0.55ch; padding: var(--menu-row-padding, 0.05rem) 1rem; color: var(--ink); text-decoration: none; white-space: nowrap;
  }
  li a:hover { color: var(--hi); }
  li a:hover .lbl { text-decoration: underline; }
  .key { color: var(--hi); }
  .sel { color: var(--mute); }
  .g { width: 1ch; text-align: center; }
  .out { color: var(--mute); }
  a[aria-current="page"] { border-left: 2px solid var(--cursor); padding-left: calc(1rem - 2px); background: var(--rule); }
  a[aria-current="page"] .lbl { color: var(--hi); font-weight: 700; }
  a[aria-current="page"] .sel { color: var(--cursor); }
</style>
