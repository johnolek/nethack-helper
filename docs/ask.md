# Asking Claude from the game

A second userscript, `pocket-nethack-ask.user.js`, sends a question about the game in
progress to Claude Code running on this computer. It needs Violentmonkey or another
manager that grants `GM_xmlhttpRequest`. It runs beside the Pocket NetHack script.

1. `npm run ask` starts the server on 127.0.0.1:3590. Its first start writes a token to
   `ask/.token`, which git ignores. Every start prints it.
2. Ctrl+Cmd+K on a Mac, or Ctrl+Alt+K elsewhere, opens the box. So does the button left
   of the gear under the map. Paste the token into its Token field once.
3. Type a question and press Enter. Shift+Enter starts a new line, and so does Cmd+Enter
   or Ctrl+Enter.

The box shows its shortcut on a button beside the Token field. Clicking the button and
pressing another combination changes the shortcut. The script keeps it in nethack.app's
`localStorage` under `pocket-nethack-ask-shortcut`.

Each question carries the status panel, the inventory, the last 40 messages, the
discoveries list, the dungeon overview (`^O`) and the attributes screen (`^X`). The
script also looks into each carried container whose line says "containing N items",
which takes no game time. It opens only sacks, oilskin sacks and bags known to be blessed
or uncursed. Every other container stays shut. A box or chest can be trapped. Opening a
cursed bag of holding destroys some of what it holds, and a bag not known to be blessed or
uncursed may be one. The player's own last look at a container left shut goes instead.

The server runs `claude --print` with only the Read, Grep and Glob tools, with the
prompt in `ask/answerer.md`, and without the user's CLAUDE.md files, memory or MCP
servers.

The box lists the current game's chats down its left side, keyed on the game's UUID in
nethack.app's address. The offline game has none and uses the hero's name and role. Each
chat is a JSON file in `ask/chats/`, which git ignores, and keeps its own Claude session
until it passes 100k tokens. Chats answer at the same time, and their reads of the game
take turns. A chat that is answering pulses in the list, and one with an answer the player
hasn't seen gets a red dot. The dot hops three times when the answer comes in. The button
under the map does the same for all chats. Archiving a chat moves it to the Archived
section at the bottom of the list and keeps its file.
