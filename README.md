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

A userscript for https://nethack.app adds an "Analyze items" button to the game's
discoveries list (the `\` command) when the list has an unidentified line with a shop
price. Pressing it writes under each such line the types it can still be, most likely
first, each linked to its page here.

It also underlines each monster's name in the message feed. Clicking a name opens that
monster's page from this site in a frame over the game. Escape, the Close button or a
click outside the frame closes it, and the game gets no keys while it is open.

Each time the script shows a page it posts the hero's AC and HP from the status panel to
the frame. A monster's page starts its "Your AC" and "Your HP" fields from them, so its
table of attacks and the turns the HP lasts are worked out for the hero in the game.

The same post carries the hero's experience level, the depth from the status panel's level
line and whether the hero is in Gehennom. "Monsters on a level" starts its fields from
them. The depth is left out where the level line shows none: in the Quest, Fort Ludios and
the Planes. It is also left out in Sokoban and Vlad's Tower. The game treats those levels as
deeper than the line says. The experience level is left out while the hero is in another
form.

The status panel's Exp cell fills with purple from the current level's threshold to the
next. Hovering it shows the points still needed: "79076 more for level 15". At level 30
the fill is gray and has no hover text. The cell has no fill while the hero is in another
form.

The `;` command and "Look here" in the map's right-click menu write what they find into
the feed, where a monster's name is underlined as in any other message. In "d        a dog
or other canine (fox)" only "fox" is underlined.

A message that names a corpse gets a muted line under it saying what eating that corpse
does, in the words of the monster's page here: under "You see here a lichen corpse." it
says "Never rots."

A message printed when you drink, read, engrave with, zap, put on, drop or throw an item
gets a muted line under it naming the items that print it that way: after a drink, under
"You feel self-knowledgeable..." it says "potion of enlightenment · Drink", and after an
engraving it says "wand of enlightenment · Engrave". Items that print it the same way
share a line. Clicking a name opens that item's page in the frame. The script takes the
use from the game's question ("What do you want to drink?") or from the entry picked in
an item's menu. The use lasts until the next key or press that arrives with no dialog
open. A message printed at any other time gets no line. The whole message has to be one
the site lists for an item, with the game's own words where the site's text has a part
in parentheses.

Cmd+K on a Mac, or Ctrl+K elsewhere, opens this site's search in the same frame with the
cursor in the search field. Picking a result shows its page there, and the shortcut opens
the search again from any page. The frame's "Open in a new tab" link follows the page it
shows.

Cmd+/ on a Mac, or Ctrl+/ elsewhere, opens the page of the newest name the script links
in the message feed. It counts the underlined monster names and the item names in the
notes under messages, and takes the one furthest down the feed. After "The giant ant
bites!" and "You miss it." it opens the giant ant. With no linked name in the feed the key
does nothing.

Ctrl+Cmd+A on a Mac, or Ctrl+Alt+A elsewhere, presses the `@` button under the map that
switches ASCII mode. While that button is greyed out the key does nothing.

The Pocket NetHack settings tab shows each shortcut on a button. Clicking the button and
pressing another combination changes that shortcut. The combination has Ctrl, Alt or Cmd
in it, or is a function key. The script keeps the shortcuts in nethack.app's
`localStorage` under `pocket-nethack-search-shortcut`,
`pocket-nethack-newest-name-shortcut` and `pocket-nethack-ascii-shortcut`.

Each unidentified item in the inventory sidebar gets a `?` button. So does each one in a
game menu that lists items, such as the `i` inventory or the menu of what to put in a
sack, and in the window that lists a container's contents. Clicking it opens a
window over the game that lists the types the item can be, most likely first, each with
its chance, its base price and a line about it, linked to its page here. Below them,
crossed off, come the types that fit the item's prices but are another look, each with the
name of that look. For each click
the script runs the game's Discoveries command from the Info menu with the menu and the
list hidden, reads the list and closes it. That takes no game time. The game won't run the
command while a menu or a question waits for an answer. The button then uses the list the
script read last.

Each row of the inventory sidebar shows what its item or stack weighs. So does each row
of a game menu that lists items and each line of the window that lists a container's
contents. An item that can
be several types shows its lightest and heaviest, as in `10-500` for a gray stone. The
script leaves out the types the discoveries list rules out. It runs the game's Discoveries
command with the menu and the list hidden, as the `?` button does, each time a row of the
sidebar changes. When the game refuses, it tries again two seconds later. A
container counts without what it holds and shows `15+`. Once the player looks inside
one, the script remembers the list the game shows and counts it, so the row reads `75`.
The list counts while the row still says it holds that many items, and until the page
loads again. Two containers with the same name get no list. A bag of holding counts its contents at a quarter, a half or
double by its blessing, and at all three when the line doesn't give it. A row the script can't name, such
as a fruit the player named, shows nothing. Under the rows a line shows the total beside
the weight the hero carries before being Burdened, as in `366 / 675`. The total includes
the gold from the status panel and turns red once it is over. It ends in `+` when a row
has no upper limit or no weight. The line shows the total alone while the hero is riding
or in another form, and while the status panel shows wounded legs. The game leaves wounded
legs off the panel unless its `woundedlegs` condition is turned on. Hurt legs then lower
the real capacity by 100 each without changing the line.

The same line starts with the number of inventory letters still free, as in `12 slots`.
The hero has 52, a to z and A to Z, and gold takes none. The count turns red at 0. The game
then still picks up an item that stacks with one the hero carries.

A button with the site's `?` mark sits beside the gear under the map. It opens
nethack.app's settings panel on a Pocket NetHack tab, which the panel also shows when the
gear opens it. The tab has a switch for each feature, and a change shows at once. The
script keeps the features that are off in nethack.app's `localStorage` under
`pocket-nethack-features-off`. The tab lives in the game's own panel. A change to that
panel's markup in nethack-web can break it.

To install it, open `pocket-nethack.user.js` at the root of the online copy in a browser
that has Violentmonkey. Violentmonkey updates it from the same address. Each build gives
the script a higher `@version`, taken from the build's time.

The script reads the hero's Charisma, role and experience level from the status panel and
the worn items from the inventory sidebar, then imports `api/discoveries.js` from this
site. That module exports four functions:

- `chargedAsSucker({ role, level, worn })` returns whether shopkeepers charge a third
  more. `worn` holds the inventory line of each worn item.
- `discoveryOdds(listText, { charisma, sucker })` takes the list as text, one line per
  row. It returns one entry for each unidentified line that has a price:
  `{ index, text, types, sell, leftOut }`. `index` is the line's place in the list counted
  from 0. Each of `types` is `{ name, share, lean, path }`: `share` runs from 0 to 1,
  `lean` is `good`, `neutral` or `bad`, and `path` is the type's address here from `#/`
  on. `sell` is the line's quoted sell prices as `{ min, max }`, or `null`. `leftOut`
  names the prices that fit no type and were set aside: `lowSell` kept only `sell.max`,
  `noSell` kept the buy price, `nothing` kept no price. A `charisma` of `null` works the
  Charisma out from the identified lines.
- `isUnidentified(inventoryLine)` returns whether a line of the inventory is an
  unidentified item whose look more than one type can have.
- `itemOdds(inventoryLine, listText, { charisma, sucker })` returns what that item can
  be as `{ types, ruledOut, buy, sell, leftOut }`, priced or not. `listText` is the
  discoveries list, which holds the identified types and the prices. Each of `types` also
  has `cost`, the base price, and `note`, the first line of the type's note here.
  `ruledOut` holds the types that fit the item's prices and belong to another line, which
  is identified or has only that type left. Each is a type without `share`, plus `owner`,
  the inventory's name for that line's look ("pink potion"). `buy` and `sell`
  are the quoted prices as `{ min, max }`, or `null`. It returns `null` when
  `isUnidentified` is false, and when the hero's own name for the item's type is on no
  line of the list or on more than one.

For the message feed the script imports `api/names.js`, which exports two functions:

- `monsterNamesIn(text)` takes one line of the game's messages and returns each monster
  named in it as `{ start, end, path }`: where the name sits in the text, and the
  monster's address here from `#/` on. It knows the names the game gives each sex
  ("gnome lord", "priestess") and leaves alone a name inside an item's name ("skeleton
  key") and the hero's role and race. In a line from the `;` command it leaves alone what
  the map symbol can be ("a dog or other canine"). In any line it leaves alone the
  word after "called" or "named", which the player chose.
- `corpsesIn(text)` returns each corpse named in the line as `{ start, end, path, note }`.
  `start` and `end` run from the monster's name to "corpse" or "corpses", `path` is the
  monster's address, and `note` is the sentence its page has about eating the corpse. It
  finds "2 lichen corpses", "a partly eaten newt corpse" and "Medusa's partly eaten
  corpse". A monster that leaves no corpse gives nothing.

It also imports `api/messages.js`, which exports one function:

- `itemsPrinting(line)` takes one line of the game's messages and returns the items that
  print it as `{ name, path, label, use, what }`: the item's full name, its address here
  from `#/` on, how the line comes about ("Drink, cursed"), the use alone ("Drink") and
  what the item's page says of the line, or `null`. An item that prints the line in two
  ways is listed twice. The whole line has to fit a message in `src/data/item-notes.ts`.
  A part of the message in parentheses fits any text ("Your (weapon) glows blue for a
  moment."), or one of the choices when it lists them ("You feel (smart, wise, agile,
  tough or charismatic)!"). A message with one word of its own ("(The monster)
  vanishes!") fits nothing. When several messages fit, the ones with no open part win,
  then the ones with the most words of their own.

For the weights it reads Strength, Constitution, the gold and the conditions from the
status panel and imports `api/weights.js`, which exports six functions:

- `lineWeight(inventoryLine, { contents, typeNames })` returns what the item or stack on
  one line of the inventory weighs as `{ min, max }`. The two differ when the item can be
  several types. `contents` holds the lines listed inside a container. `typeNames` holds
  the names of the types the item can still be, as `itemOdds` gives them. Either can be
  left out. `max` is `null`
  for a container without `contents`, a statue, an iron ball made heavier and a very
  large glob. Gold
  weighs 1 for each 100 pieces, to the nearest. It returns `null` for a name the game
  gives no item.
- `carriedWeight(inventoryLines)` adds the lines up as `{ min, max }`. `max` is `null`
  when any line's is, or when a line has no weight.
- `totalWeight(weights)` adds weights up the same way, for weights worked out with
  `contents` or `typeNames`.
- `readContentsList(lines)` takes the lines of a text window and returns
  `{ container, contents }` when it is a look into a container, or `null`.
- `contentsFor(inventoryLine, inventoryLines, listed)` returns the contents among those
  lists that belong to the line: the one with its name and its count of items.
- `carryingCapacity({ strength, constitution, levitating })` returns the most the hero
  carries unburdened. `strength` is the status panel's text, such as `18/50`. It leaves
  out wounded legs, a steed and a form other than the hero's own.

Inside a frame the site shows a page without its menu, search bar and notices, and posts
the message `pocket-nethack-close` to the page around it when Escape is pressed. The
script closes the frame on that message when it comes from this site. The framed site
takes the message `{ type: "pocket-nethack-hero", armorClass, hitPoints }` from the page
around it and never saves it.

`POCKET_NETHACK_URL=<address> npm run build` builds a script that points at a built copy
of the site served from that address.

## Asking Claude from the game

A second userscript, `pocket-nethack-ask.user.js`, sends a question about the game in
progress to Claude Code running on this computer. It needs Violentmonkey or another
manager that grants `GM_xmlhttpRequest`. It runs beside the Pocket NetHack script.

1. `npm run ask` starts the server on 127.0.0.1:3590. Its first start writes a token to
   `ask/.token`, which git ignores. Every start prints it.
2. Ctrl+Cmd+K, or the button left of the gear under the map, opens the box. Paste the
   token into its Token field once.
3. Type a question and press Enter. Shift+Enter starts a new line.

Each question carries the status panel, the inventory, the last 40 messages, the
discoveries list, the dungeon overview (`^O`) and the attributes screen (`^X`). The
script also looks into each carried container whose line says "containing N items",
which takes no game time. A bag that may be a cursed bag of holding stays shut, because
opening one destroys some of what it holds. The player's own last look at it goes
instead.

The server runs `claude --print` with only the Read, Grep and Glob tools, with the
prompt in `ask/answerer.md`, and without the user's CLAUDE.md files, memory or MCP
servers.

The box lists the current game's chats down its left side, keyed on the game's UUID in
nethack.app's address. The offline game has none and uses the hero's name and role. Each
chat is a JSON file in `ask/chats/`, which git ignores, and keeps its own Claude session
until it passes 100k tokens. Chats answer at the same time, and their reads of the game
take turns. A chat that is answering pulses in the list, and one with an answer the player
hasn't seen gets a red dot. The button under the map does the same for all chats.
Archiving a chat moves it to the Archived section at the bottom of the list and keeps its
file.

## Development

```sh
npm install
npm run dev      # the site, rebuilt as you edit
npm test         # specs for the game maths (vitest)
npm run check    # svelte-check and tsc
npm run build    # the published site, in dist/
```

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
                            address: pages/guide/basics.svelte is #/guide/basics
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
        generated/          GENERATED JSON: objects, monsters, roles, artifacts, options, encyclopedia
                            text, level maps, dungeons, and the line behind each Sources link
      assets/tiles64.png    painted tiles from nethack-cocoa (see assets/README)
    ask/                    the server the Ask userscript talks to (npm run ask), and its prompt
    scripts/                the data tools, run with node
      build-data.ts         regenerates the item, monster, role, artifact, encyclopedia, level map and dungeon data
      build-sources.ts      checks every Sources line and writes data/generated/source-links.json
      source-changes.ts     lists the pages whose cited code differs between two releases
      cited-code.ts         cuts out the code a Sources reference points at
      source-files.ts       what the scripts share
    nethack-git/            NetHack source, checked out at NETHACK_RELEASE, used as the reference
    nethackwiki_current.xml wiki dump (mostly describes 3.6; check 5.0 details in the source)

## Updating

- **Guide text**: edit the markup in `src/pages/`. Headings get ids from their text, a
  link to `#some-heading` points at a heading on the same page, and search picks up
  headings by itself. A table goes inside `<div class="table-wrap">`. A literal `{` is
  written `&#123;`.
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

## License

The NetHack data, encyclopedia text and tiles are under the NetHack General Public
License, in `LICENSE`. Sources links point at NetHackWiki and at the NetHack source on
GitHub. NetHackWiki's text is under CC BY-SA 3.0.
