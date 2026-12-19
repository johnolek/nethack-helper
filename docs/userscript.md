# The nethack.app userscript

This page describes what each part of `pocket-nethack.user.js` does in the game. Installing it is in the [README](../README.md#the-nethackapp-userscript). The modules it imports from the site are in [api.md](api.md).

A userscript for https://nethack.app adds an "Analyze items" button to the game's
discoveries list (the `\` command) when the list has an unidentified line with a shop
price. Pressing it writes under each such line the types it can still be, most likely
first, each linked to its page here.

A Filter box sits above the same list. Typing in it hides the item lines without the typed
text, ignoring case, and each heading left with no line under it. The lines "Analyze items"
wrote count as part of their item's line. Escape still closes the list.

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
script read last. Keys pressed while the script reads the list never reach the game.

The script also reads the list by itself, so that a `?` button pressed in a menu has a
list to use. It does so each time a row of the sidebar changes while the sidebar, an open
menu of items or an open container window lists an unidentified item. With no such item
it reads nothing. It waits until the game waits for a command and the player has pressed
no key and clicked nothing for 400 ms. A read that fails is tried again two seconds later.
After three failures in a row the script stops reading the list until the page loads
again.

Each row of the inventory sidebar shows what its item or stack weighs. So does each row
of a game menu that lists items and each line of the window that lists a container's
contents. An item that can
be several types shows its lightest and heaviest, as in `10-500` for a gray stone. The
script leaves out the types the discoveries list rules out. For that it reads the list by
itself as the `?` buttons do, each time a row of the sidebar changes while the sidebar
holds an unidentified item whose types differ in weight. A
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
