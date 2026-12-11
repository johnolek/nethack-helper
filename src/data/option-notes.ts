// Hand-written notes for the Options page: the order options are listed in, and the values each one takes.
// An option with no tip here shows the Guidebook's text, read from the source by scripts/build-data.ts.
import type { GameOption } from "./game-data";
import generatedOptions from "./generated/options.json";

export interface OptionValue {
  /** What goes in the config line */
  value: string;
  /** What the button says, when the value alone says too little */
  label?: string;
  tip: string;
}

/** One value out of a list */
export interface ChoiceControl {
  kind: "choice";
  values: OptionValue[];
  /** The value the game uses when nothing sets the option */
  default?: string;
  /** The value the game takes the option's name alone to mean */
  bare?: string;
  /** The value the game takes ! before the name to mean */
  negated?: string;
}

/** Any number of values out of a list */
export interface SetControl {
  kind: "set";
  values: OptionValue[];
  /** What goes between two values in the config line */
  join: string;
  /** The values in effect when nothing sets the option */
  defaults: string[];
  /** The value that stands for none of them. Without one, none of them leaves the option out. */
  none?: string;
  /** The values the game takes the option's name alone to mean */
  bare?: string[];
  /** The values the game takes ! before the name to mean */
  negated?: string[];
}

/** A value that is typed */
export interface TextControl {
  kind: "text";
  placeholder: string;
  bare?: string;
  negated?: string;
}

/** An option written as its bare name, with no value */
export interface SwitchControl {
  kind: "switch";
}

/** One typed config line and the choice made in front of it */
export interface TypedLine {
  choice: string;
  text: string;
}

/** Any number of config lines, each typed, with an optional choice in front */
export interface LinesControl {
  kind: "lines";
  choices?: OptionValue[];
  placeholder: string;
  /** The config line for what was typed and the choice made. Without choices the choice is "". */
  line: (typed: string, choice: string) => string;
  /** The config statement that carries one line, as src/cfgfiles.c config_line_stmt[] names it */
  statement: string;
  /** What was typed and chosen, from the text after the statement's "=". null when the row cannot hold it. */
  read: (value: string) => TypedLine | null;
}

export interface OptionNote {
  tip?: string;
  control?: ChoiceControl | SetControl | TextControl | SwitchControl | LinesControl;
  /** The game asks when nothing sets the option, so the page shows no starting value for it */
  asked?: true;
  /** A config statement that sets the same thing as the option */
  statement?: string;
}

export type OptionTier = "most" | "often" | "sometimes" | "rarely" | "conditions" | "interface" | "elsewhere";

/** Config statements that get a row. The game's options list has no entry for them. */
export const STATEMENT_ROWS = ["SYMBOLS", "ROGUESYMBOLS", "WIZKIT", "SOUNDDIR", "SOUND"];

const gameOptions = generatedOptions as GameOption[];
const conditionOptions = gameOptions.filter((option) => option.statusWord !== undefined);

/** Each tier's options in the order they are listed. The order is a judgment of how often config files set them. */
export const OPTION_TIERS: Record<OptionTier, string[]> = {
  most: [
    "autopickup", "pickup_types", "autopickup exceptions", "number_pad", "color", "time", "showexp", "hilite_pet", "menucolors",
    "menu colors", "statushilites", "hilite_status", "msg_window", "paranoid_confirmation", "name", "role", "race", "gender", "alignment", "pettype",
    "dogname", "catname", "fruit", "windowtype", "symset",
  ],
  often: [
    "hitpointbar", "statuslines", "lit_corridor", "dark_room", "hilite_pile", "showrace", "perm_invent", "perminv_mode",
    "menustyle", "force_invmenu", "sortloot", "sortpack", "implicit_uncursed", "price_quotes", "autoopen", "autounlock",
    "autodig", "autoquiver", "fireassist", "pushweapon", "pickup_thrown", "pickup_stolen", "dropped_nopick",
    "pickup_burden", "safe_pet", "safe_wait", "confirm", "rest_on_space", "runmode", "travel", "mouse_support",
    "msghistory", "disclose", "legacy", "tutorial", "tips", "splash_screen", "horsename", "cmdassist", "verbose", "message types",
  ],
  sometimes: [
    "showscore", "showvers", "versinfo", "showdamage", "weaponstatus", "armorstatus", "terrainstatus", "mention_walls",
    "mention_decor", "mention_map", "mon_movement", "spot_monsters", "autodescribe", "whatis_coord", "whatis_filter",
    "whatis_menu", "whatis_moveskip", "quick_farsight", "pile_limit", "packorder", "fixinv", "lootabc", "goldX", "help",
    "extmenu", "query_menu", "herecmd_menu", "menu_headings", "menu_objsyms", "menu_overlay", "menuinvertmode",
    "sortdiscoveries", "sortvanquished", "scores", "tombstone", "toptenwin", "bones", "checkpoint", "idlecheckpoint",
    "mail", "news", "sparkle", "timed_delay", "standout", "use_inverse", "use_darkgray", "bgcolors", "customcolors",
    "customsymbols", "SYMBOLS", "roguesymset", "ROGUESYMBOLS", "petattr", "glyph", "playmode", "bind keys", "autocompletions", "blind", "deaf", "nudist", "pauper",
    "reroll", "acoustics", "sounds", "voices", "silent", "selectsaved", "accessiblemsg", "suppress_alert",
  ],
  rarely: [
    "menu_select_all", "menu_deselect_all", "menu_invert_all", "menu_select_page", "menu_deselect_page",
    "menu_invert_page", "menu_first_page", "menu_last_page", "menu_next_page", "menu_previous_page", "menu_search",
    "menu_shift_left", "menu_shift_right", "DECgraphics", "IBMgraphics", "cursesgraphics", "dungeon", "effects",
    "monsters", "objects", "traps", "warnings", "boulder", "palette", "use_truecolor", "female", "altmeta", "eight_bit_tty", "null",
    "ignintr", "rawio", "status_updates", "soundlib", "vt_tiledata", "vt_sounddata", "crash_email", "crash_name",
    "crash_urlmax", "WIZKIT",
  ],
  conditions: conditionOptions.map((option) => option.name),
  interface: [
    "align_message", "align_status", "windowborders", "guicolor", "term_cols", "term_rows", "ascii_map", "tiled_map",
    "map_mode", "tile_file", "tile_width", "tile_height", "font_map", "font_menu", "font_message", "font_status",
    "font_text", "font_size_map", "font_size_menu", "font_size_message", "font_size_status", "font_size_text",
    "fullscreen", "player_selection", "popup_dialog", "preload_tiles", "scroll_amount", "scroll_margin",
    "softkeyboard", "wraptext", "vary_msgcount", "windowcolors", "windowsterminal", "altkeyhandling", "subkeyvalue",
    "BIOS", "video", "videocolors", "videoshades", "video_width", "video_height", "SOUNDDIR", "SOUND",
  ],
  elsewhere: [
    "status highlight rules", "status condition fields", "cond_", "font", "IBM_", "windowchain", "wizweight", "sanity_check", "monpolycontrol",
    "montelecontrol", "debug_hunger", "debug_mongen", "debug_overwrite_stairs", "menu_tab_sep", "travel_debug",
    "wizmgender",
  ],
};

const SIDES: OptionValue[] = [
  { value: "top", tip: "Above the map" },
  { value: "bottom", tip: "Below the map" },
  { value: "left", tip: "Left of the map" },
  { value: "right", tip: "Right of the map" },
];

function typedAsWritten(value: string): TypedLine | null {
  return value ? { choice: "", text: value } : null;
}

/** A pattern with no < or > in front is one autopickup leaves */
function autopickupException(value: string): TypedLine | null {
  const quoted = /^"([<>]?)([^"]+)"$/.exec(value);
  if (!quoted) return null;
  return { choice: quoted[1] || ">", text: quoted[2] };
}

const MESSAGE_TYPES: OptionValue[] = [
  { value: "hide", tip: "Never shown" },
  { value: "stop", tip: "Shown, then waits at --More--" },
  { value: "norep", tip: "Shown once, and not again until another message comes between" },
  { value: "show", tip: "Shown as usual" },
];

/** src/options.c msgtype_names[] in its own order: each spelling the game takes, and the type it means */
const MESSAGE_TYPE_SPELLINGS: [string, string][] = [
  ["show", "show"],
  ["hide", "hide"],
  ["noshow", "hide"],
  ["stop", "stop"],
  ["more", "stop"],
  ["norep", "norep"],
];

/** The game takes the first spelling that starts with what was typed */
function messageType(value: string): TypedLine | null {
  const typed = /^(\S+) "([^"]+)"$/.exec(value);
  if (!typed) return null;
  const spelling = MESSAGE_TYPE_SPELLINGS.find(([spelled]) => spelled.startsWith(typed[1].toLowerCase()));
  return spelling ? { choice: spelling[1], text: typed[2] } : null;
}

export const OPTION_NOTES: Record<string, OptionNote> = {
  autopickup: { tip: "Stepping onto an item picks it up. pickup_types limits which kinds. Before 5.0 this started on." },
  pickup_types: {
    tip: "The kinds of item autopickup takes. With none chosen it takes every kind.",
    control: {
      kind: "set",
      join: "",
      defaults: [],
      values: [
        { value: "$", label: "$ gold", tip: "Gold pieces" },
        { value: "?", label: "? scrolls", tip: "Scrolls" },
        { value: "!", label: "! potions", tip: "Potions" },
        { value: "/", label: "/ wands", tip: "Wands" },
        { value: "=", label: "= rings", tip: "Rings" },
        { value: '"', label: '" amulets', tip: "Amulets" },
        { value: "+", label: "+ spellbooks", tip: "Spellbooks" },
        { value: ")", label: ") weapons", tip: "Weapons, with arrows, darts and daggers among them" },
        { value: "[", label: "[ armor", tip: "Armor" },
        { value: "(", label: "( tools", tip: "Tools, with bags, boxes and chests among them" },
        { value: "%", label: "% food", tip: "Food, with corpses among them" },
        { value: "*", label: "* gems", tip: "Gems, worthless glass, gray stones and rocks" },
        { value: "`", label: "` boulders", tip: "Boulders and statues" },
        { value: "0", label: "0 iron balls", tip: "Iron balls" },
        { value: "_", label: "_ chains", tip: "Iron chains" },
        { value: ".", label: ". venom", tip: "Venom, which never lies on the floor. Chosen alone, autopickup takes only what an AUTOPICKUP_EXCEPTION line names." },
      ],
    },
  },
  number_pad: {
    tip: "Which keys move you.",
    control: {
      kind: "choice", bare: "1",
      default: "0",
      values: [
        { value: "0", tip: "Letters: h j k l y u b n" },
        { value: "1", tip: "Digits. 5 works as the G prefix." },
        { value: "2", tip: "Digits. 5 works as the g prefix, Alt-5 as G, Alt-0 as I." },
        { value: "3", tip: "Digits laid out like a phone: 1 2 3 on the top row, 7 8 9 on the bottom." },
        { value: "4", tip: "The phone layout of 3 with the 5 key of 2" },
        { value: "-1", tip: "Letters, with z moving northwest and y zapping wands. It is for keyboards with y and z swapped." },
      ],
    },
  },
  color: { tip: "Monsters, items and dungeon features are drawn in color." },
  time: { tip: "The status line shows the turn count." },
  showexp: { tip: "The status line shows your experience points beside your level." },
  hilite_pet: { tip: "Pets are drawn differently from other monsters. A terminal highlights them, and tiles add a heart." },
  boulder: { tip: "The character boulders are drawn with. It starts as `. The game calls this option deprecated, and a SYMBOLS=S_boulder:0 line does the same.", control: { kind: "text", placeholder: "0" } },
  menucolors: { tip: "Menu lines are colored by the MENUCOLOR lines in the config file." },
  statushilites: {
    tip: "How many turns a status field stays highlighted after it changes. 0 turns every status highlight off. The rules are hilite_status lines.",
    control: { kind: "text", bare: "3", negated: "0", placeholder: "10" },
  },
  msg_window: {
    tip: "How Ctrl-P shows earlier messages. The tty interface takes all four and starts at s. Curses takes f and r and starts at r.",
    control: {
      kind: "choice", bare: "f", negated: "s",
      values: [
        { value: "s", label: "single", tip: "One message per press" },
        { value: "c", label: "combination", tip: "Two presses show one message each, and the third shows the full window" },
        { value: "f", label: "full", tip: "A window of messages, oldest first" },
        { value: "r", label: "reversed", tip: "A window of messages, newest first" },
      ],
    },
  },
  paranoid_confirmation: {
    tip: "The moments the game asks before acting, or wants the whole word yes.",
    control: {
      kind: "set", negated: [],
      join: " ",
      defaults: ["pray", "swim", "trap"],
      none: "none",
      values: [
        { value: "Confirm", tip: "A prompt that takes the whole word yes also takes the whole word no to refuse. With this set, pray and Autoall take yes or no too." },
        { value: "quit", tip: "Quitting, or switching to explore mode, takes yes" },
        { value: "die", tip: "Dying in explore or debug mode takes yes" },
        { value: "bones", tip: "Saving a bones file in debug mode takes yes" },
        { value: "attack", tip: "Attacking a peaceful monster takes yes" },
        { value: "wand-break", tip: "Breaking a wand with apply takes yes" },
        { value: "eat", tip: "Continuing to eat when you are full and could choke takes yes" },
        { value: "Were-change", tip: "Changing form from lycanthropy takes yes, when you have polymorph control" },
        { value: "pray", tip: "Praying asks first" },
        { value: "trap", tip: "Moving onto a trap you know of, or into a gas cloud you can see, asks first. The m prefix skips the question." },
        { value: "swim", tip: "Walking into water or lava is refused. The m prefix steps in." },
        { value: "Autoall", tip: "Choosing A (select all) in an item class menu asks first" },
        { value: "Remove", tip: "R and T show the menu even when only one item can come off" },
      ],
    },
  },
  name: { tip: "Your character's name. Ending it with a dash and a role letter also picks the role, as in Merlin-W.", control: { kind: "text", placeholder: "Merlin" }, statement: "NAME" },
  role: {
    tip: "Your role. The first three letters are enough. Without it the game asks.",
    control: { kind: "text", placeholder: "Valkyrie" },
    statement: "ROLE",
  },
  race: {
    tip: "Your race. Without it the game asks, unless your role allows only one.",
    control: {
      kind: "choice",
      values: [
        { value: "human", tip: "Every role can be human" },
        { value: "dwarf", tip: "Archeologist, Caveman or Valkyrie" },
        { value: "elf", tip: "Priest, Ranger or Wizard" },
        { value: "gnome", tip: "Archeologist, Caveman, Healer, Ranger or Wizard" },
        { value: "orc", tip: "Barbarian, Ranger, Rogue or Wizard" },
      ],
    },
  },
  gender: {
    tip: "Your gender. Without it the game asks, unless your role allows only one.",
    control: {
      kind: "choice",
      values: [
        { value: "male", tip: "Valkyries cannot be male" },
        { value: "female", tip: "Every role can be female" },
      ],
    },
  },
  alignment: {
    tip: "Your alignment. Without it the game asks, unless your role and race allow only one.",
    control: {
      kind: "choice",
      values: [
        { value: "lawful", tip: "Dwarves are lawful" },
        { value: "neutral", tip: "Gnomes are neutral" },
        { value: "chaotic", tip: "Elves and orcs are chaotic" },
      ],
    },
  },
  pettype: {
    tip: "Your first pet. A choice your role does not allow is ignored.",
    control: {
      kind: "choice", negated: "none",
      values: [
        { value: "cat", tip: "A kitten" },
        { value: "dog", tip: "A little dog" },
        { value: "horse", tip: "A pony, for Knights only." },
        { value: "none", tip: "You start with no pet" },
      ],
    },
  },
  dogname: { tip: "The name of your first dog.", control: { kind: "text", placeholder: "Fang" }, statement: "dogname" },
  catname: { tip: "The name of your first cat.", control: { kind: "text", placeholder: "Morris" }, statement: "catname" },
  horsename: { tip: "The name of your first pony.", control: { kind: "text", placeholder: "Trigger" } },
  fruit: {
    tip: "The name of the fruit the game calls a slime mold. Apple, orange, pear, banana and melon are taken.",
    control: { kind: "text", placeholder: "mango" },
  },
  windowtype: {
    tip: "The interface to use when the game was built with more than one. The interfaces are tty, curses, X11, Qt and mswin. This page puts its line first because the interface decides which other options exist.",
    control: { kind: "text", placeholder: "curses" },
  },
  symset: {
    tip: "A named set of map symbols from the game's symbols file.",
    control: {
      kind: "choice",
      default: "default",
      values: [
        { value: "default", tip: "Plain letters and punctuation" },
        { value: "DECgraphics", tip: "Line-drawing characters for walls, for terminals with the DEC character set" },
        { value: "IBMgraphics", tip: "Line-drawing characters for walls, from the IBM PC character set" },
        { value: "curses", tip: "The look of IBMgraphics made from DEC line-drawing characters" },
        { value: "Enhanced1", tip: "Unicode symbols and 24-bit color" },
        { value: "Enhanced2", tip: "More Unicode symbols and 24-bit color" },
        { value: "plain", tip: "The default symbols with + for wall corners" },
      ],
    },
  },

  hitpointbar: { tip: "Your name on the status line fills with a bar that shrinks as you lose HP." },
  statuslines: {
    tip: "How many lines the status display below the map takes.",
    control: {
      kind: "choice",
      default: "2",
      values: [
        { value: "2", tip: "Two lines" },
        { value: "3", tip: "Three lines, with status conditions mostly on their own line. It needs a screen of 25 lines." },
      ],
    },
  },
  lit_corridor: { tip: "Corridor squares you see by a light source or night vision are drawn as lit." },
  dark_room: { tip: "The parts of a lit room you cannot see right now stay on the map, drawn dark." },
  hilite_pile: { tip: "A pile of items is drawn differently from a single item." },
  showrace: { tip: "You are drawn with your race's symbol and color in place of your role's." },
  perm_invent: { tip: "Your inventory stays on screen in its own window, in interfaces that have one." },
  perminv_mode: {
    tip: "What the perm_invent window lists. Any value but none also turns perm_invent on.",
    control: {
      kind: "choice",
      default: "none",
      values: [
        { value: "none", tip: "No window, as with perm_invent off" },
        { value: "all", tip: "Everything but gold" },
        { value: "full", tip: "Everything, gold too" },
        { value: "in-use", tip: "Only what is worn, wielded or lit" },
      ],
    },
  },
  menustyle: {
    tip: "How you pick items for commands that take several, such as D.",
    control: {
      kind: "choice", negated: "traditional",
      default: "full",
      values: [
        { value: "traditional", tip: "Type the class symbols, then answer for each item in turn" },
        { value: "combination", tip: "Type the class symbols, then pick from a menu of the matching items" },
        { value: "full", tip: "A menu of classes, then a menu of the matching items" },
        { value: "partial", tip: "One menu of every item" },
      ],
    },
  },
  force_invmenu: { tip: "A command that asks for an item shows a menu in place of the line of letters." },
  sortloot: {
    tip: "Which item lists are sorted by kind and name.",
    control: {
      kind: "choice",
      default: "none",
      values: [
        { value: "full", tip: "Every list, your inventory too" },
        { value: "loot", tip: "Lists without inventory letters: what is on the floor or in a container" },
        { value: "none", tip: "No list" },
      ],
    },
  },
  sortpack: { tip: "Your inventory is grouped by item class." },
  implicit_uncursed: { tip: 'An item\'s name leaves out "uncursed" when the rest of the name already shows it.' },
  price_quotes: { tip: "An unidentified item's name carries the range of buy and sell prices you have been quoted for it." },
  autoopen: { tip: "Walking into a closed door opens it." },
  autounlock: {
    tip: "What walking into a locked door, or looting a locked box, tries.",
    control: {
      kind: "set", bare: ["apply-key"], negated: [],
      join: "+",
      defaults: ["apply-key"],
      none: "none",
      values: [
        { value: "untrap", tip: "Asks whether to check for a trap first, and whether to disarm one it finds" },
        { value: "apply-key", tip: "Asks whether to use a key, lock pick or credit card you carry" },
        { value: "kick", tip: "Kicks the door. It works on doors only." },
        { value: "force", tip: "Forces the lid with the weapon you are wielding. It works on boxes only." },
      ],
    },
  },
  autodig: { tip: "Walking into a wall or rock digs it while you wield a digging tool." },
  autoquiver: { tip: "Firing with an empty quiver fills it with a weapon the game picks." },
  fireassist: { tip: "Firing with ammunition readied and its launcher not in hand wields the launcher first." },
  pushweapon: { tip: "Wielding a weapon moves the one you were wielding to your alternate weapon slot." },
  pickup_thrown: { tip: "With autopickup on, you pick up what you threw whatever its kind." },
  pickup_stolen: { tip: "With autopickup on, you pick up what a monster stole from you whatever its kind." },
  dropped_nopick: { tip: "Autopickup leaves alone what you dropped." },
  pickup_burden: {
    tip: "Picking up an item that would take you past this load asks first.",
    control: {
      kind: "choice",
      default: "S",
      values: [
        { value: "U", label: "Unencumbered", tip: "Asks before any pickup that would leave you Burdened or worse" },
        { value: "B", label: "Burdened", tip: "Asks before one that would leave you Stressed or worse" },
        { value: "S", label: "Stressed", tip: "Asks before one that would leave you Strained or worse" },
        { value: "N", label: "Strained", tip: "Asks before one that would leave you Overtaxed or worse" },
        { value: "T", label: "Overtaxed", tip: "Asks before one that would leave you Overloaded" },
        { value: "L", label: "Overloaded", tip: "Never asks" },
      ],
    },
  },
  safe_pet: { tip: "Moving into your pet swaps places with it and never attacks it." },
  safe_wait: { tip: "Waiting or searching is refused while a hostile monster stands next to you. The m prefix does it anyway." },
  confirm: { tip: "Attacking a peaceful monster asks first." },
  rest_on_space: { tip: "The space bar waits a turn, as . does." },
  runmode: {
    tip: "How often the map is redrawn while you run or travel.",
    control: {
      kind: "choice", negated: "teleport",
      default: "run",
      values: [
        { value: "teleport", tip: "Once, when you arrive" },
        { value: "run", tip: "Every seven steps or so" },
        { value: "walk", tip: "Every step" },
        { value: "crawl", tip: "Every step, with a short pause after each" },
      ],
    },
  },
  travel: { tip: "Clicking a map square travels there. The _ command works either way." },
  mouse_support: {
    tip: "Whether the mouse works.",
    control: {
      kind: "choice", bare: "1",
      values: [
        { value: "0", tip: "Off" },
        { value: "1", tip: "On, and the game changes the terminal's settings to get mouse clicks" },
        { value: "2", tip: "On, with the terminal's settings left alone" },
      ],
    },
  },
  msghistory: { tip: "How many messages Ctrl-P can bring back. It starts at 20.", control: { kind: "text", negated: "0", placeholder: "200" } },
  disclose: {
    tip:
      "What the game shows when it ends. A list of pairs with spaces between: a prefix, then a letter.\n" +
      "The letters are i for inventory, a for attributes, v for monsters vanquished, g for species genocided, c for conduct and o for the dungeon overview.\n" +
      "The prefix y asks and takes Enter as yes. The prefix n asks and takes Enter as no. + shows it. - skips it.\n" +
      "It starts as ni na nv ng nc no.",
    control: { kind: "text", placeholder: "yi +a +v +g +c +o" },
  },
  legacy: { tip: "A new game opens with the story of the Amulet." },
  tutorial: { tip: "Whether a new game starts with the tutorial level. Without it the game asks.", asked: true },
  tips: { tip: "The game shows a hint the first time some situations come up." },
  splash_screen: { tip: "The interface shows its opening screen when it starts." },
  cmdassist: { tip: "A mistyped direction or command shows a reminder of the keys." },
  verbose: { tip: "The game prints its fuller set of messages." },

  versinfo: {
    tip: "What showvers puts on the status line. Add the numbers of the parts wanted: 1 version number, 2 the game's name, 4 the development branch.",
    control: { kind: "text", placeholder: "3" },
  },
  whatis_coord: {
    tip: "The coordinates shown after a description when you pick a map square.",
    control: {
      kind: "choice", negated: "n",
      default: "n",
      values: [
        { value: "c", label: "compass", tip: 'Short compass directions from you: "east", "3s", "2n,4w"' },
        { value: "f", label: "full compass", tip: 'Compass directions spelled out: "3south", "2north,4west"' },
        { value: "m", label: "map", tip: "Map column and row: <x,y>" },
        { value: "s", label: "screen", tip: "Screen row and column: [row,column]" },
        { value: "n", label: "none", tip: "No coordinates" },
      ],
    },
  },
  whatis_filter: {
    tip: "Which squares the next-target and previous-target keys stop at when you pick a map square.",
    control: {
      kind: "choice", negated: "n",
      default: "n",
      values: [
        { value: "n", label: "none", tip: "Every target" },
        { value: "v", label: "view", tip: "Targets you can see" },
        { value: "a", label: "area", tip: "Targets in the room or corridor you are in" },
      ],
    },
  },
  menu_objsyms: {
    tip: "Whether item menus show class symbols, or a small tile with a tile map.",
    control: {
      kind: "choice", bare: "1", negated: "0",
      default: "4",
      values: [
        { value: "0", label: "none", tip: "No symbols" },
        { value: "1", label: "headers", tip: "On the heading of each class" },
        { value: "2", label: "entries", tip: "On each item's line" },
        { value: "3", label: "both", tip: "On headings and item lines" },
        { value: "4", label: "conditional", tip: "On item lines, in a menu that has no headings" },
        { value: "5", label: "one-or-other", tip: "On headings, or on item lines in a menu that has no headings" },
      ],
    },
  },
  menuinvertmode: {
    tip: "What a menu's select-all and invert keys do to an entry that acts on everything, such as A in an item class menu.",
    control: {
      kind: "choice",
      default: "1",
      values: [
        { value: "0", tip: "They treat it like any other entry" },
        { value: "1", tip: "They never turn it on, and turn it off when it is on" },
        { value: "2", tip: "They leave it as it is. The game marks this value experimental." },
      ],
    },
  },
  sortdiscoveries: {
    tip: "The order of the discoveries list.",
    control: {
      kind: "choice",
      default: "o",
      values: [
        { value: "o", label: "order found", tip: "By class, in the order you discovered them" },
        { value: "s", label: "sortloot", tip: "By class and sub-class, types you only named before identified ones" },
        { value: "c", label: "class", tip: "By class, alphabetical within each" },
        { value: "a", label: "alphabetical", tip: "Alphabetical across every class" },
      ],
    },
  },
  sortvanquished: {
    tip: "The order of the vanquished and genocided lists.",
    control: {
      kind: "choice",
      default: "t",
      values: [
        { value: "t", label: "traditional", tip: "By monster level" },
        { value: "d", label: "difficulty", tip: "By difficulty rating" },
        { value: "a", label: "alphabetical", tip: "Alphabetical, unique monsters first" },
        { value: "c", label: "class", tip: "By monster class, low level to high within each" },
        { value: "n", label: "count down", tip: "By number killed, most first" },
        { value: "z", label: "count up", tip: "By number killed, fewest first" },
      ],
    },
  },
  scores: {
    tip: "Which parts of the score list the game shows when it ends: how many top scores, how many around yours, and whether to show all of your own.",
    control: { kind: "text", placeholder: "10 top/2 around/own" },
  },
  packorder: {
    tip: "The order item classes are listed in, as their symbols. Classes left out follow in their usual order.",
    control: { kind: "text", placeholder: '")[%?+!=/(*`0_' },
  },
  pile_limit: {
    tip: 'Stepping onto this many items or more says "there are several objects here" in place of listing them. 0 always lists them. It starts at 5.',
    control: { kind: "text", placeholder: "5" },
  },
  petattr: {
    tip: "How a pet is highlighted on the map, in tty and curses only.",
    control: {
      kind: "choice",
      values: [
        { value: "none", tip: "No highlighting. Turns hilite_pet off." },
        { value: "bold", tip: "Bold" },
        { value: "dim", tip: "Dim" },
        { value: "underline", tip: "Underlined" },
        { value: "italic", tip: "Italic" },
        { value: "blink", tip: "Blinking" },
        { value: "inverse", tip: "Foreground and background swapped" },
      ],
    },
  },
  playmode: {
    tip: "The mode the game starts in.",
    control: {
      kind: "choice",
      default: "normal",
      values: [
        { value: "normal", tip: "A scored game" },
        { value: "explore", tip: "Explore mode, where you may refuse to die and the game is not scored" },
        { value: "debug", tip: "Debug (wizard) mode. Where it is not allowed you get explore mode." },
      ],
    },
  },
  hilite_status: {
    tip: "Status highlighting rules, one to a line: a field, a threshold and a color or attribute. statushilites turns them on.",
    control: { kind: "lines", placeholder: "hitpoints/<50%/red&bold", line: (typed) => `OPTIONS=hilite_status:${typed}`,
      statement: "HILITE_STATUS",
      read: typedAsWritten,
    },
  },
  voices: { tip: "Lets the sound library speak lines that monsters say, where the game was built with one that can." },
  news: { tip: "The game shows its news file when it starts, if there is one. The Guidebook says this starts on. The 5.0 source starts it off." },
  DECgraphics: { tip: "An old way to write symset:DECgraphics.", control: { kind: "switch" } },
  IBMgraphics: { tip: "An old way to write symset:IBMgraphics.", control: { kind: "switch" } },
  cursesgraphics: { tip: "An old way to write symset:curses.", control: { kind: "switch" } },
  roguesymset: {
    tip: "A named set of map symbols for the Rogue level, from the game's symbols file.",
    control: {
      kind: "choice",
      values: [
        { value: "RogueIBM", tip: "Rogue level symbols from the IBM PC character set" },
        { value: "RogueEpyx", tip: "The colors of Epyx Rogue, from the IBM PC character set" },
        { value: "RogueWindows", tip: "Another Rogue level set from the IBM PC character set" },
      ],
    },
  },
  female: { tip: "An old way to write gender:female. Written as male it means gender:male." },
  use_truecolor: { tip: "Lets the interface use 24-bit color, in a terminal that supports it." },

  align_message: { control: { kind: "choice", values: SIDES } },
  align_status: { control: { kind: "choice", values: SIDES } },
  windowborders: {
    tip: "Boxes around the map, status, message and inventory windows, in curses only.",
    control: {
      kind: "choice", negated: "0",
      default: "2",
      values: [
        { value: "0", label: "off", tip: "Never" },
        { value: "1", label: "on", tip: "Always" },
        { value: "2", label: "auto", tip: "When the screen has at least 26 rows and 82 columns" },
        { value: "3", label: "on, not inventory", tip: "Always, with none around the perm_invent window" },
        { value: "4", label: "auto, not inventory", tip: "When the screen is big enough, with none around the perm_invent window" },
      ],
    },
  },
  map_mode: {
    tip: "How the Windows interface draws the map: tiles, or text in a font of the size named.",
    control: {
      kind: "choice",
      values: [
        { value: "tiles", tip: "Tiles at their own size" },
        { value: "tiles_fit_to_screen", tip: "Tiles scaled so the whole map fits the window" },
        { value: "fit_to_screen", tip: "Text sized so the whole map fits the window" },
        { value: "ascii4x6", tip: "Text, each character 4 pixels wide and 6 tall" },
        { value: "ascii6x8", tip: "Text, 6 wide and 8 tall" },
        { value: "ascii8x8", tip: "Text, 8 wide and 8 tall" },
        { value: "ascii16x8", tip: "Text, 16 wide and 8 tall" },
        { value: "ascii7x12", tip: "Text, 7 wide and 12 tall" },
        { value: "ascii8x12", tip: "Text, 8 wide and 12 tall" },
        { value: "ascii16x12", tip: "Text, 16 wide and 12 tall" },
        { value: "ascii12x16", tip: "Text, 12 wide and 16 tall" },
        { value: "ascii10x18", tip: "Text, 10 wide and 18 tall" },
      ],
    },
  },
  player_selection: {
    control: {
      kind: "choice",
      values: [
        { value: "dialog", tip: "Pick your character in a dialog box" },
        { value: "prompts", tip: "Pick your character by answering questions" },
      ],
    },
  },
  windowsterminal: { tip: "Whether the Windows console interface treats its window as Windows Terminal." },

  "autopickup exceptions": {
    tip: "Rules for autopickup that go by an item's name, whatever pickup_types says. Each is a pattern matched against the name of one such item. A later rule beats an earlier one.",
    control: {
      kind: "lines",
      placeholder: "*arrow",
      line: (typed, choice) => `AUTOPICKUP_EXCEPTION="${choice}${typed}"`,
      statement: "AUTOPICKUP_EXCEPTION",
      read: autopickupException,
      choices: [
        { value: "<", label: "always", tip: "Autopickup takes an item that matches" },
        { value: ">", label: "never", tip: "Autopickup leaves an item that matches" },
      ],
    },
  },
  "menu colors": {
    tip: "Colors for menu lines that match a pattern, used when menucolors is on. Each is a quoted pattern, =, then a color, with & and an attribute if wanted.",
    control: { kind: "lines", placeholder: '"* cursed *"=red&underline', line: (typed) => `MENUCOLOR=${typed}`,
      statement: "MENUCOLOR",
      read: typedAsWritten,
    },
  },
  "message types": {
    tip: "How the game shows a message that matches a pattern.",
    control: {
      kind: "lines",
      placeholder: "You displaced *.",
      line: (typed, choice) => `MSGTYPE=${choice} "${typed}"`,
      statement: "MSGTYPE",
      read: messageType,
      choices: MESSAGE_TYPES,
    },
  },
  "bind keys": {
    tip: "A key and the command it runs, with a colon between.",
    control: { kind: "lines", placeholder: "v:loot", line: (typed) => `BIND=${typed}`,
      statement: "BINDINGS",
      read: typedAsWritten,
    },
  },
  autocompletions: {
    tip: "Which extended commands complete as you type after #. Name a command to turn completion on for it, or put ! before the name to turn it off.",
    control: { kind: "lines", placeholder: "zap,!annotate", line: (typed) => `AUTOCOMPLETE=${typed}`,
      statement: "AUTOCOMPLETE",
      read: typedAsWritten,
    },
  },
  SYMBOLS: { control: { kind: "lines", placeholder: "S_golem:7", line: (typed) => `SYMBOLS=${typed}`, statement: "SYMBOLS", read: typedAsWritten } },
  ROGUESYMBOLS: { control: { kind: "lines", placeholder: "S_golem:7", line: (typed) => `ROGUESYMBOLS=${typed}`, statement: "ROGUESYMBOLS", read: typedAsWritten } },
  WIZKIT: { control: { kind: "text", placeholder: "wizkit.txt" } },
  SOUNDDIR: { control: { kind: "text", placeholder: "C:\\nethack\\sounds" } },
  SOUND: {
    control: { kind: "lines", placeholder: 'MESG "This door is locked" "lock.wav" 100', line: (typed) => `SOUND=${typed}`, statement: "SOUND", read: typedAsWritten },
  },
  "status highlight rules": { tip: "The hilite_status lines, as the game's options menu lists them." },
  "status condition fields": { tip: "Each status condition has an option of its own that starts with cond_, such as cond_blind." },
  cond_: { tip: "The start of every status condition's option. OPTIONS=!cond_blind keeps Blind off the status line." },
  font: { tip: "The start of the font_ and font_size_ options." },
  IBM_: { tip: "The start of option names from old PC versions, kept so their config files still load." },
  travel_debug: { tip: "In debug mode only, it shows the path travel means to take at each step." },
  wizmgender: { tip: "In debug mode only, female monsters are marked in their names and on the curses map." },
};
