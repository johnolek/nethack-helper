# Pocket NetHack

This is my own almost entirely vibe coded reference and helper for NetHack. If you find it useful that's great, but
it's mainly meant for me.

A reference site for NetHack 5.0, built with Vite, Svelte 5 and TypeScript. The online
copy is at https://nethack.inimical.dev/. A push to `main` builds and publishes it.

It is one page, and every view has its own address after `#/`, so links, bookmarks and
the back button work.

    #/                          start page: the menu
    #/monsters                  a card for every monster
    #/monster/floating-eye      one monster: its card, attacks, corpse, taming
    #/items/potion              the reference for one item class (#/items for all)
    #/identify/wand             telling unknown items apart, one class at a time
    #/identify/discoveries      paste the discoveries list to see what each unknown item can be
    #/guide/survival/eating     a guide page, scrolled to a section
    #/options                   every option, and the config file lines for the ones you set
    #/tools/potion-mixer        a calculator or map with a page of its own
    #/role/valkyrie             a role: starting kit, intrinsics, skills, quest, notes

## The nethack.app userscript

A userscript for https://nethack.app brings this site into the game:

- An "Analyze items" button on the discoveries list, and a `?` button on each
  unidentified item, list the types an item can still be, most likely first.
- Monster names in the message feed are underlined. Clicking one opens that monster's
  page in a frame over the game.
- A muted line under a message that names a corpse says what eating it does. Under a
  message an item prints when used, it names the items that print it.
- Each inventory row shows its weight. A line under the sidebar shows the total against
  the Burdened limit and the inventory letters still free.
- The Exp cell fills toward the next level.
- Cmd+K (Ctrl+K) opens the site's search, Cmd+/ (Ctrl+/) opens the newest linked name in
  the feed, and Ctrl+Cmd+A (Ctrl+Alt+A) switches ASCII mode.
- A Pocket NetHack tab in the game's settings turns each feature on or off and changes
  the shortcuts.

To install it, open `pocket-nethack.user.js` at the root of the online copy in a browser
that has Violentmonkey. Violentmonkey updates it from the same address. Each build gives
the script a higher `@version`, taken from the build's time.

[docs/userscript.md](docs/userscript.md) describes each feature in full.
[docs/api.md](docs/api.md) describes the modules it imports from the site.

## Asking Claude from the game

A second userscript, `pocket-nethack-ask.user.js`, sends a question about the game in
progress to Claude Code running on this computer. `npm run ask` starts its server.
[docs/ask.md](docs/ask.md) covers the setup and what each question carries.

## Development

```sh
npm install
npm run dev      # the site, rebuilt as you edit
npm test         # specs for the game maths (vitest)
npm run check    # svelte-check and tsc
npm run build    # the published site, in dist/
```

[docs/development.md](docs/development.md) has the source layout, how to edit pages,
notes and data, and how to move to a new NetHack release.

## License

The NetHack data, encyclopedia text and tiles are under the NetHack General Public
License, in `LICENSE`. Sources links point at NetHackWiki and at the NetHack source on
GitHub. NetHackWiki's text is under CC BY-SA 3.0.
