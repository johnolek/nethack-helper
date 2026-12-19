# The modules the userscript imports

The site publishes these modules under `api/` without a hash. The userscript imports them
from there.

The script reads the hero's Charisma, role and experience level from the status panel and
the worn items from the inventory sidebar, then imports `api/discoveries.js` from this
site. That module exports four functions:

- `chargedAsSucker({ role, level, worn })` returns whether shopkeepers charge a third
  more. `worn` holds the inventory line of each worn item.
- `discoveryOdds(listText, { charisma, sucker })` takes the list as text, one line per
  row. It returns one entry for each unidentified line that has a price:
  `{ index, text, types, sell, leftOut }`. `index` is the line's place in the list counted
  from 0. Each of `types` is `{ name, share, lean, path }`: `share` runs from 0 to 1,
  or is `null` when the game never makes any of the line's types at random,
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
script closes the frame on that message when it comes from this site.

The framed site also posts `{ type: "pocket-nethack-address", hash }` once it takes
messages and again each time it changes page. `hash` is the page's address from `#/` on.

The framed site takes these messages from the page around it:

- `{ type: "pocket-nethack-hero", armorClass, hitPoints, experienceLevel, depth, gehennom }`
  is the hero of the game. Each number is `null` when the status panel doesn't show it, and
  `gehennom` is true or false. The site never saves it.
- `{ type: "pocket-nethack-shortcut", shortcut }` is the key press that opens search while
  the frame has the keys: `{ code, meta, ctrl, alt, shift }`.
- `pocket-nethack-open-search` opens the search box.
- `pocket-nethack-close-search` closes it.
