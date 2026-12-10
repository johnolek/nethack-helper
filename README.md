# NetHack helper

This is my own almost entirely vibe coded reference and helper for NetHack. If you find it useful that's great, but
it's mainly meant for me.

A local reference site for NetHack 5.0. Open `site/index.html`
in a browser, or the online copy at https://nethack.inimical.dev/. A push
to `main` updates the online copy. There is no server and no build step for normal use:
it is one page, and every view has its own address after `#/`, so links, bookmarks and
the back button work.

    #/                          start page and search
    #/monsters                  a card for every monster
    #/monster/floating-eye      one monster: its card, HP by level, attacks, corpse, taming
    #/items/potion              the reference for one item class (#/items for all)
    #/identify/wand             telling unknown items apart, one class at a time
    #/identify/discoveries      paste the discoveries list to see what each unknown item can be
    #/guide/survival/eating     a guide page, scrolled to a section
    #/role/valkyrie             a role: starting kit, intrinsics, skills, quest, notes
    #/runs                      your own notes for each character (saved in the browser)

## Layout

    site/
      index.html            the only page: loads the scripts below
      css/site.css          the whole look
      img/tiles64.png       painted tiles from nethack-cocoa (see img/README)
      js/core.js            helpers, saved state, price maths, tables, tooltips,
                            the multi-select, search, the menu and the router
      js/items.js           price calculator and item tables; the Identify and Items pages
      js/discoveries.js     reads a pasted discoveries list; the Discoveries tab of Identify
      js/monsters.js        monster cards, the card grid and one monster's page
      js/roles.js           role pages
      js/levelmap.js        a special level's map as tiles or text, with flip buttons
      js/runs.js            the Runs page
      js/home.js js/app.js  the start page; the menu and the plain content pages
      pages/guide-*.js      guide pages, one per file, as HTML in template strings
      pages/commands.js     the commands page
      pages/identify.js     Identify, one section per item class
      pages/items.js        Items, one section per item class
      pages/roles.js        hand-written notes for each role
      data/objects.js       GENERATED: every object, with its tile
      data/monsters.js      GENERATED: every monster, with its tile
      data/level-maps.js    GENERATED: the map of each Mines' End layout
      data/roles-data.js    GENERATED: roles' kits, intrinsics, skills, quests, ranks
      data/encyclopedia.js  GENERATED: the game's own description of each monster
      data/notes.js         hand-written item notes, engrave and sink messages
      data/monster-notes.js hand-written monster notes (what it does, its corpse)
      data/sources.js       GENERATED: the line number behind each Sources link
    tools/build_data.py     regenerates the item, monster, role, encyclopedia and level map data
    tools/build_sources.py  checks every Sources line and writes data/sources.js
    nethack-git/            NetHack source (NetHack-5.0 branch), used as the reference
    nethackwiki_current.xml wiki dump (mostly describes 3.6; check 5.0 details in the source)

## Updating

- **Guide text**: edit the HTML inside `pages/*.js`. Headings get ids from their text, a
  link to `#some-heading` points at a heading on the same page, and search picks up
  headings by itself.
- **A monster note**: add an entry to `site/data/monster-notes.js`. It shows on the
  monster's page.
- **A role note**: edit the role in `site/pages/roles.js`.
- **An item note**: edit `site/data/notes.js`. Keys are the item names used in `objects.js`.
- **Sources**: every section of a page ends with `<p class="src">…</p>`, and every note
  has a `src: '…'` field. Both list references joined by ` · `. A reference is a NetHack
  wiki page title (optionally `#Section`), or a source path such as `src/uhitm.c`,
  optionally followed by a function (`src/uhitm.c passive()`) or a piece of the file's
  text (`include/objects.h SCROLL("enchant weapon"`). After editing any of them, run
  `python3 tools/build_sources.py`. It fails and lists every reference that is not in the
  source or the wiki dump.
- **After pulling a newer NetHack source**: `python3 tools/build_data.py`, then
  `python3 tools/build_sources.py`. Prices, probabilities, weights, monster stats, tiles,
  role tables, encyclopedia text and source links then update everywhere.
- **Run notes** are not in these files. They live in the browser's local storage;
  "Back up or move your runs" on the Runs page exports them.

## Conventions

- No ES modules and no `fetch`: every file is a plain script that fills `window.NH`, so
  the site works from `file://`.
- Facts that differ between versions are stated for 5.0 and were checked against the
  source in `nethack-git/` (shop pricing in `src/shk.c`, engrave messages in
  `src/engrave.c`, sink messages in `src/do.c`, corpse effects in `src/eat.c`, monster
  HP in `src/makemon.c`, temple donations in `src/priest.c`, themed rooms in
  `dat/themerms.lua`).

## License

The NetHack data, encyclopedia text and tiles are under the NetHack General Public
License, in `LICENSE`. Sources links point at NetHackWiki and at the NetHack source on
GitHub. NetHackWiki's text is under CC BY-SA 3.0.
