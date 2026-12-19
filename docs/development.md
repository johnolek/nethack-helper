# Working on the site

```sh
npm install
npm run dev      # the site, rebuilt as you edit
npm test         # specs for the game maths (vitest)
npm run check    # svelte-check and tsc
npm run build    # the published site, in dist/
```

`POCKET_NETHACK_URL=<address> npm run build` builds a script that points at a built copy
of the site served from that address.

Specs run in node. A userscript spec that needs a page puts `// @vitest-environment happy-dom`
on its first line. `src/userscript/fake-game.ts` stands in for nethack.app's Info menu and the
window it opens.

## Layout

    index.html              the page Vite builds from
    src/
      main.ts App.svelte    start-up; the shell: menu, router, search, keyboard
      app.css               the whole look
      routes/               one component per kind of address (Monsters, Monster, Role…)
      components/           everything a page is made of: tables, the monster card,
                            the price calculator, the level map
      lib/                  logic with no markup: price maths, monster facts, search,
                            the router, saved state. Specs sit beside it as *.test.ts
      api/                  modules published without a hash for other sites to import
      userscript/           the nethack.app userscript, one file per feature, published as one
                            script, pocket-nethack.user.js
        ask/                the Ask userscript, published as pocket-nethack-ask.user.js
      pages/                hand-written pages, one Svelte file each. A file's path is its
                            address: pages/guide/dungeon.svelte is #/guide/dungeon
      role-notes/           hand-written notes for each role, shown on the role's page
      data/                 the game's data and the hand-written notes beside it
        game-data.ts        the shapes the generator and the site share
        item-notes.ts       hand-written item notes and the lines items print
        monster-notes.ts    hand-written monster notes (what it does, its corpse)
        level-notes.ts      the marks and legends of the special level maps
        dungeon-places.ts   the labels and links of the dungeon picture
        option-notes.ts     the order of the Options page, and the values each option takes
        unlinked-names.ts   names that are also everyday words, which never become links
        starting-kit-extras.ts
                            the chance of each thing a role may start with beyond its kit
        wish-presets.ts     the wishes the wish builder offers ready-made
        generated/          GENERATED JSON: objects, monsters, roles, what each race gains, artifacts,
                            options, config file statements, encyclopedia text, level maps, what the
                            quest levels place, dungeons, the release the data came from, the line
                            behind each Sources link, and the wiki's article titles (wiki-titles.json)
      assets/tiles64.png    painted tiles from nethack-cocoa (see assets/README)
    docs/                   the userscript, its api/ modules, the Ask server and this page
    ask/                    the server the Ask userscript talks to (npm run ask), and its prompt
    scripts/                the data tools, run with node
      build-data.ts         regenerates everything in data/generated/ except source-links.json
                            and wiki-titles.json
      build-sources.ts      checks every Sources line and writes data/generated/source-links.json,
                            and writes data/generated/wiki-titles.json, the titles search lists
      source-changes.ts     lists the pages whose cited code differs between two releases
      cited-code.ts         cuts out the code a Sources reference points at
      source-files.ts       what the scripts share
    nethack-git/            NetHack source, checked out at NETHACK_RELEASE, used as the reference
    nethackwiki_current.xml wiki dump (mostly describes 3.6; check 5.0 details in the source)

## Updating

- **Guide text**: edit the markup in `src/pages/`. Headings get ids from their text, a
  link to `#some-heading` points at a heading on the same page, and search picks up
  headings by itself. A table goes inside `<div class="table-wrap">`, or inside
  `<FilterTable>`, which supplies that wrapper. A literal `{` is written `&#123;`.
- **Links on names**: the build links the first mention of an item, monster or role in
  each section of a page or role note, and hovering one shows a line about it. A potion,
  scroll, ring, wand or spellbook links by its full name ("potion of healing", "spell of
  identify"). A role links when written with a capital. To keep a word plain, add it to
  `src/data/unlinked-names.ts`. To link a word somewhere else, write the `<a>` yourself.
- **A monster note**: add an entry to `src/data/monster-notes.ts`. It shows on the
  monster's page.
- **A role note**: edit the role's file in `src/role-notes/`.
- **An item note**: edit `src/data/item-notes.ts`. Keys are the item names used in
  `objects.json`.
- **A line an item prints**: add it to `ITEM_MESSAGES` in the same file, with how the
  item was used and the state it was in. The item's table row lists it and search
  finds it. Text in parentheses stands for what the game fills in.
- **A level's notes**: edit `src/data/level-notes.ts`. Keys are the level files' names in
  `nethack-git/dat`.
- **An option**: edit `src/data/option-notes.ts`. `OPTION_TIERS` is the order of the
  Options page. `OPTION_NOTES` holds an option's tooltip and the values its buttons offer,
  each with its own tooltip. An option with no tooltip there shows the Guidebook's text.
  A spec fails when the game has an option the page does not list.
- **A role's kit extras**: edit `src/data/starting-kit-extras.ts`. Keys are the role names
  used in `roles.json`.
- **Sources**: every section of a page ends with `<p class="src">…</p>`, every note has
  a `src: '…'` field, and a component lists its own with `<Sources refs="…" />`. Each
  lists references joined by ` · `. A reference is a NetHack wiki page title (optionally
  `#Section`), or a source path such as `src/uhitm.c`, optionally followed by a function
  (`src/uhitm.c passive()`) or a piece of the file's text
  (`include/objects.h SCROLL("enchant weapon"`). After editing any of them, run
  `node scripts/build-sources.ts`. It fails and lists every reference that is not in the
  source or the wiki dump.
- **Moving to a new NetHack release**: the site describes the release named by
  `NETHACK_RELEASE` in `scripts/source-files.ts`. Both data scripts stop when
  `nethack-git/` is checked out at any other commit.
  1. `git -C nethack-git fetch --tags`
  2. `node scripts/source-changes.ts <current release tag> <new release tag>` lists each
     page whose cited code changed. Under each page is the `git diff` command that
     shows the change.
     It misses a change inside a function that the cited code calls. Read the release's
     `doc/fixes*.txt` for those.
  3. Set `NETHACK_RELEASE` to the new tag, then
     `git -C nethack-git checkout <new release tag>`.
  4. `node scripts/build-data.ts`, then `node scripts/build-sources.ts`. Prices,
     probabilities, weights, monster stats, tiles, role tables, encyclopedia text and
     source links update everywhere. `git diff src/data/generated` shows what changed.
  5. Rewrite what steps 2 and 4 turned up.

## Conventions

- Facts that differ between versions are stated for 5.0.0 and were checked against the
  source in `nethack-git/` (shop pricing in `src/shk.c`, engrave messages in
  `src/engrave.c`, sink messages in `src/do.c`, corpse effects in `src/eat.c`, monster
  HP in `src/makemon.c`, temple donations in `src/priest.c`, themed rooms in
  `dat/themerms.lua`).
