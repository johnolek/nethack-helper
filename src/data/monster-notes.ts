export interface MonsterNote {
  does: string[];
  corpse: string[];
  src?: string;
}

// Keyed by the monster's id in data/generated/monsters.json
export const MONSTER_NOTES: Record<string, MonsterNote> = {
  GRID_BUG: {
    does: [
      'Cannot move diagonally.',
      'A shock bite destroys rings or wands only when the biter\'s level beats a roll of 0 to 19.',
      'A grid bug is level 0 and never wins that roll.',
    ],
    corpse: [],
    src: 'include/hack.h define NODIAG · src/uhitm.c mhitm_ad_elec()',
  },
  NEWT: {
    does: [],
    corpse: [
      'Eating one restores 1 to 3 energy 67% of the time ("You feel a mild buzz.").',
      'It always does when your energy is at two thirds of its maximum or less.',
      'When the gain would pass your maximum, 33% of the time the maximum rises by 1.',
    ],
    src: 'src/eat.c eye_of_newt_buzz()',
  },
  LICHEN: {
    does: [
      'While held, each try to move away frees you 7.5% of the time.',
    ],
    corpse: [
      'Vegetarian.',
    ],
    src: 'src/hack.c escape_from_sticky_mon() · src/eat.c define nonrotting_corpse',
  },
  WEREJACKAL: {
    does: [
      'The jackal form of a werejackal.',
      'A bite that hits gives you lycanthropy 25% of the time ("You feel feverish.").',
      'Each time it attacks, it summons 1 to 5 jackals, coyotes or foxes 10% of the time.',
      'Prayer, eating a sprig of wolfsbane and drinking holy water each cure lycanthropy.',
    ],
    corpse: [
      'Turns back into a human when it dies and leaves a human werejackal corpse.',
      'Eating that gives you lycanthropy.',
    ],
    src: 'src/uhitm.c mhitm_ad_were() · src/mhitu.c summonmu() · src/mon.c mondead() · Lycanthropy',
  },
  HUMAN_WEREJACKAL: {
    does: [
      'The human form of a werejackal.',
      'Each time it attacks, it turns into a jackal 20% of the time by day and 33% at night.',
      'Each time it attacks, it summons 1 to 5 jackals, coyotes or foxes 10% of the time.',
    ],
    corpse: [
      'For a human character it is cannibalism. Luck drops by 2 to 5 and monsters are aggravated for good.',
    ],
    src: 'src/mhitu.c summonmu() · src/eat.c maybe_cannibal()',
  },
  RABID_RAT: {
    does: [
      '13% of hits also poison you.',
    ],
    corpse: [
      'Eating it costs 1 to 4 Strength and 1d15 HP 80% of the time, unless you resist poison.',
    ],
    src: 'src/uhitm.c mhitm_ad_drst() · src/attrib.c poisoned() · src/eat.c eatcorpse()',
  },
  OWLBEAR: {
    does: [
      'When both claws hit in the same turn it grabs you in a 2d8 hug.',
      'It hugs you every turn after that while it holds you, for up to 28 damage a turn.',
      'While held, each try to move away frees you 7.5% of the time.',
      'Your arms are pinned. You cannot engrave.',
      'It lets go when it flees.',
      'Teleporting frees you.',
    ],
    corpse: [],
    src: 'src/mhitu.c mattacku() · src/hack.c escape_from_sticky_mon() · src/engrave.c can_reach_floor() · src/teleport.c teleds()',
  },
  ACID_BLOB: {
    does: [
      'When you hit it in melee, acid splashes you 50% of the time for 1d8, even if the hit kills it.',
      'The weapon you hit it with can corrode.',
    ],
    corpse: [
      'It is acidic. Eating it does 1d15 damage unless you resist acid.',
      'Can give acid or stoning resistance for 3d6 turns.',
    ],
    src: 'src/uhitm.c passive() · src/eat.c eatcorpse() · src/eat.c cprefx() · src/eat.c givit()',
  },
  GRAY_OOZE: {
    does: [],
    corpse: [
      'Leaves a glob in place of a corpse.',
      'The glob is acidic and does 1d15 damage unless you resist acid.',
      'The glob cures stoning.',
      'The glob is vegetarian.',
      'Eating it gives fire, cold or poison resistance about 6.7% of the time each.',
      'Fire resistance comes with "You feel a momentary chill."',
      'Cold resistance comes with "You feel full of hot air."',
    ],
    src: 'src/mon.c make_corpse() · src/eat.c eatcorpse() · src/eat.c givit()',
  },
  SHRIEKER: {
    does: [
      'Each move it gets while you are next to it, it shrieks and every monster on the level wakes.',
      '10% of shrieks also create a new monster.',
      '7.7% of those monsters are purple worms, or baby purple worms where an adult is too difficult for the level.',
    ],
    corpse: [
      'Vegetarian.',
    ],
    src: 'src/mon.c m_respond_shrieker() · src/wizard.c aggravate() · src/eat.c should_givit()',
  },
  YELLOW_MOLD: {
    does: [
      'Each time you attack it in melee and it survives, it stuns you 67% of the time for 2d4 turns.',
    ],
    corpse: [
      'Eating it costs 1 to 4 Strength and 1d15 HP 80% of the time, unless you resist poison.',
      'Makes you hallucinate for 200 turns.',
    ],
    src: 'src/uhitm.c passive() · src/eat.c eatcorpse() · src/eat.c cpostfx()',
  },
  BROWN_MOLD: {
    does: [
      'Each time you attack it in melee and it survives, it does 2d6 cold damage 67% of the time.',
      'The cold it deals heals it and can raise its maximum HP until it splits in two.',
    ],
    corpse: [],
    src: 'src/uhitm.c passive() · src/eat.c corpse_intrinsic() · src/eat.c should_givit()',
  },
  GREEN_MOLD: {
    does: [
      'When you hit it in melee, acid splashes you 50% of the time for 2d4, even if the hit kills it.',
      'The weapon you hit it with can corrode.',
    ],
    corpse: [
      'It is acidic. Eating it does 1d15 damage unless you resist acid.',
      'Can give acid or stoning resistance for 3d6 turns.',
    ],
    src: 'src/uhitm.c passive() · src/eat.c eatcorpse() · src/eat.c cprefx() · src/eat.c givit()',
  },
  RED_MOLD: {
    does: [
      'Each time you attack it in melee and it survives, it does 2d4 fire damage 67% of the time.',
    ],
    corpse: [],
    src: 'src/uhitm.c passive() · src/eat.c corpse_intrinsic() · src/eat.c should_givit()',
  },
  SPOTTED_JELLY: {
    does: [
      'When you hit it in melee, acid splashes you 50% of the time, even if the hit kills it.',
      'The splash does (its level + 1)d6, which is 6d6 at level 5.',
      'The weapon you hit it with can corrode.',
    ],
    corpse: [
      'It is acidic. Eating it does 1d15 damage unless you resist acid.',
      'Can give acid or stoning resistance for 3d6 turns.',
    ],
    src: 'src/uhitm.c passive() · src/eat.c eatcorpse() · src/eat.c cprefx() · src/eat.c givit()',
  },
  BLUE_JELLY: {
    does: [
      'Each time you attack it in melee and it survives, it does cold damage 67% of the time.',
      'The damage is (its level + 1)d6, which is 5d6 at level 4.',
      'The cold it deals heals it and can raise its maximum HP until it splits in two.',
    ],
    corpse: [],
    src: 'src/uhitm.c passive() · src/eat.c corpse_intrinsic() · src/eat.c should_givit()',
  },
  FLOATING_EYE: {
    does: [
      'Each time you attack it in melee and it survives, its gaze paralyzes you 67% of the time.',
      'The paralysis lasts (its level + 1)d70 turns, which is 3d70 at level 2.',
      'With Wisdom 12 or less, the paralysis lasts 127 turns 25% of the time.',
      'The gaze only works when you can see it and it can see.',
      'Reflection or free action stops it.',
    ],
    corpse: [
      'While you are blind, telepathy shows every monster on the level that has a mind.',
    ],
    src: 'src/uhitm.c passive() · src/eat.c should_givit() · Telepathy',
  },
  GAS_SPORE: {
    does: [
      'When it dies it explodes for 4d6 against everything next to it, you included.',
      'On the map it is a gray e.',
      'A floating eye is a blue e.',
    ],
    corpse: [],
    src: 'src/mon.c corpse_chance() · src/explode.c mon_explodes()',
  },
  HOMUNCULUS: {
    does: [
      '20% of hits put you to sleep for 1 to 10 turns.',
    ],
    corpse: [
      'Eating it costs 1 to 4 Strength and 1d15 HP 80% of the time, unless you resist poison.',
    ],
    src: 'src/uhitm.c mhitm_ad_slee() · src/eat.c eatcorpse() · src/eat.c corpse_intrinsic()',
  },
  TENGU: {
    does: [
      'It teleports on 20% of its moves.',
      'It lands next to you 50% of the time, unless it is below 7 HP or peaceful.',
      'Otherwise it lands somewhere else on the level.',
    ],
    corpse: [],
    src: 'src/monmove.c m_move() · src/eat.c corpse_intrinsic() · src/eat.c should_givit()',
  },
  GNOME: {
    does: [
      'In the Gnomish Mines, 5% of gnomes are created with a candle.',
    ],
    corpse: [],
    src: 'src/makemon.c m_initinv()',
  },
  GNOME_LEADER: {
    does: [
      'A gnome that gains enough levels grows into a gnome leader.',
    ],
    corpse: [],
    src: 'src/mondata.c grownups',
  },
  GNOME_RULER: {
    does: [
      'A gnome leader that gains enough levels grows into a gnome ruler.',
    ],
    corpse: [],
    src: 'src/mondata.c grownups',
  },
  DWARF: {
    does: [
      '25% of dwarves carry a pick-axe.',
      '13% carry a dwarvish mattock (1d12).',
      'A dwarf with either one digs through rock.',
      '25% wear a dwarvish iron helm.',
    ],
    corpse: [],
    src: 'src/makemon.c m_initweap() · include/objects.h WEAPON("dwarvish mattock"',
  },
  MORDOR_ORC: {
    does: [
      'Each one has a 33% chance of each of these: a scimitar, an orcish shield, a knife and orcish chain mail.',
    ],
    corpse: [],
    src: 'src/makemon.c m_initweap()',
  },
  URUK_HAI: {
    does: [
      'Each one has a 33% chance of each of these: an orcish cloak, an orcish short sword, iron shoes, an orcish bow with arrows and an Uruk-hai shield.',
      'With the orcish short sword (1d5) one hit does up to 13.',
    ],
    corpse: [],
    src: 'src/makemon.c m_initweap() · include/objects.h WEAPON("orcish short sword"',
  },
  SHOPKEEPER: {
    does: [
      'Always carries a skeleton key and a wand of striking.',
      '75% also carry a potion of healing.',
      '50% carry a potion of extra healing.',
      '25% carry a wand of magic missile.',
      'A locked shop has "Closed for inventory" written in the dust outside its door.',
    ],
    corpse: [],
    src: 'src/makemon.c m_initinv() · src/shknam.c stock_room()',
  },
  KOBOLD_ZOMBIE: {
    does: [
      'A kobold, gnome, dwarf, orc, elf, human or giant that a zombie kills bare-handed rises as a zombie 5 to 19 turns later.',
    ],
    corpse: [
      'Leaves a kobold corpse already 101 turns old, old enough to be tainted.',
      'Kobold corpses are poisonous.',
    ],
    src: 'src/mhitm.c mdamagem() · src/mkobj.c start_corpse_timeout() · src/mon.c make_corpse() · src/eat.c eatcorpse()',
  },
  GNOME_ZOMBIE: {
    does: [
      'What it kills bare-handed can rise as a zombie.',
    ],
    corpse: ['Leaves a gnome corpse already 101 turns old, old enough to be tainted.'],
    src: 'src/mhitm.c mdamagem() · src/mon.c make_corpse() · src/eat.c eatcorpse()',
  },
  ORC_ZOMBIE: {
    does: [
      'What it kills bare-handed can rise as a zombie.',
    ],
    corpse: ['Leaves an orc corpse already 101 turns old, old enough to be tainted.'],
    src: 'src/mhitm.c mdamagem() · src/mon.c make_corpse() · src/eat.c eatcorpse()',
  },
  KOBOLD_MUMMY: {
    does: [
      '86% carry a mummy wrapping.',
      'Worn as a cloak, a mummy wrapping makes an invisible wearer visible.',
    ],
    corpse: [
      'Leaves a kobold corpse already 101 turns old, old enough to be tainted.',
      'Kobold corpses are poisonous.',
    ],
    src: 'src/makemon.c m_initinv() · src/do_wear.c Cloak_on() · src/mon.c make_corpse()',
  },
  BAT: {
    does: [
      'It flies in a random direction on 33% of its moves.',
    ],
    corpse: ['Stuns you for 30 more turns.'],
    src: 'src/monmove.c m_move() · src/eat.c cpostfx()',
  },
  GIANT_SPIDER: {
    does: [
      '13% of hits also poison you.',
    ],
    corpse: [
      'Eating it costs 1 to 4 Strength and 1d15 HP 80% of the time, unless you resist poison.',
    ],
    src: 'src/uhitm.c mhitm_ad_drst() · src/eat.c eatcorpse() · src/eat.c should_givit()',
  },
  WATER_DEMON: {
    does: [
      'Quaffing from or dipping into a fountain can release one.',
      'When one is released it grants a wish (20 minus the level difficulty) percent of the time.',
      'That is 19% on dungeon level 1 and never from level 20 down.',
      'Otherwise it stays as a hostile demon with a weapon, claw and bite of 1d3 each.',
    ],
    corpse: [],
    src: 'src/fountain.c dowaterdemon() · src/fountain.c drinkfountain() · src/fountain.c dipfountain()',
  },
  WHITE_UNICORN: {
    does: [
      'Avoids lining up with you in a straight line, except on levels where teleporting is blocked.',
      'With nowhere to move, it teleports away 50% of the time.',
      'Killing a unicorn of your own alignment costs 5 Luck.',
      'A thrown gem makes it peaceful.',
      'A real gem raises your Luck when the unicorn shares your alignment. The gain is 5 if the gem is identified, 2 if you named its type and 1 otherwise.',
      'From a unicorn of another alignment the Luck change is random.',
    ],
    corpse: [
      'Drops a unicorn horn when it dies.',
    ],
    src: 'src/mon.c mon_allowflags() · src/mon.c xkilled() · src/dothrow.c gem_accept() · src/mon.c make_corpse()',
  },
  GRAY_UNICORN: {
    does: [
      'Avoids lining up with you in a straight line, except on levels where teleporting is blocked.',
      'With nowhere to move, it teleports away 50% of the time.',
      'Killing a unicorn of your own alignment costs 5 Luck.',
      'A thrown gem makes it peaceful.',
      'A real gem raises your Luck when the unicorn shares your alignment. The gain is 5 if the gem is identified, 2 if you named its type and 1 otherwise.',
      'From a unicorn of another alignment the Luck change is random.',
    ],
    corpse: [
      'Drops a unicorn horn when it dies.',
    ],
    src: 'src/mon.c xkilled() · src/dothrow.c gem_accept() · src/mon.c make_corpse()',
  },
  BLACK_UNICORN: {
    does: [
      'Avoids lining up with you in a straight line, except on levels where teleporting is blocked.',
      'With nowhere to move, it teleports away 50% of the time.',
      'Killing a unicorn of your own alignment costs 5 Luck.',
      'A thrown gem makes it peaceful.',
      'A real gem raises your Luck when the unicorn shares your alignment. The gain is 5 if the gem is identified, 2 if you named its type and 1 otherwise.',
      'From a unicorn of another alignment the Luck change is random.',
    ],
    corpse: [
      'Drops a unicorn horn when it dies.',
    ],
    src: 'src/mon.c xkilled() · src/dothrow.c gem_accept() · src/mon.c make_corpse()',
  },
  WOOD_NYMPH: {
    does: [
      'Steals one item, then teleports away.',
      'Garden rooms, a 5.0 themed room, hold sleeping wood nymphs.',
      'Applying a mirror toward one makes her take the mirror and teleport away.',
    ],
    corpse: [],
    src: 'src/uhitm.c mhitm_ad_sedu() · dat/themerms.lua name = "Garden" · src/apply.c use_mirror() · src/eat.c should_givit()',
  },
  SOLDIER_ANT: {
    does: [
      '13% of stings also poison you.',
    ],
    corpse: [
      'Eating it costs 1 to 4 Strength and 1d15 HP 80% of the time, unless you resist poison.',
    ],
    src: 'src/uhitm.c mhitm_ad_drst() · src/eat.c eatcorpse() · src/eat.c should_givit()',
  },
  KILLER_BEE: {
    does: [
      '13% of stings also poison you.',
    ],
    corpse: [
      'Eating it costs 1 to 4 Strength and 1d15 HP 80% of the time, unless you resist poison.',
    ],
    src: 'src/uhitm.c mhitm_ad_drst() · src/eat.c eatcorpse()',
  },
  COCKATRICE: {
    does: [
      'Hitting it with no weapon and no gloves, or kicking it without boots, turns you to stone at once.',
      'When its touch hits, it hisses 33% of the time.',
      'A hiss starts the stoning countdown 10% of the time, and every time at new moon.',
      'The stoning countdown starts with "You are slowing down."',
      'Praying, or eating a lizard corpse or an acidic corpse, stops it.',
    ],
    corpse: [
      'Eating it turns you to stone unless you resist stoning.',
    ],
    src: 'src/uhitm.c passive() · src/uhitm.c mhitm_ad_ston() · src/eat.c cprefx() · Stoning',
  },
  CHICKATRICE: {
    does: [
      'A young cockatrice.',
      'Hitting it with no weapon and no gloves, or kicking it without boots, turns you to stone at once.',
      'When its touch hits, it hisses 33% of the time.',
      'A hiss starts the stoning countdown 10% of the time, and every time at new moon.',
      'The stoning countdown starts with "You are slowing down."',
      'Praying, or eating a lizard corpse or an acidic corpse, stops it.',
    ],
    corpse: [
      'Eating it turns you to stone unless you resist stoning.',
    ],
    src: 'src/uhitm.c passive() · src/uhitm.c mhitm_ad_ston() · src/eat.c cprefx() · Stoning',
  },
  LEPRECHAUN: {
    does: [
      'Its claw steals the gold you carry loose, or gold on the floor under you.',
      'Gold inside a container is not taken.',
      'After stealing from your pack it teleports away.',
    ],
    corpse: [],
    src: 'src/steal.c stealgold() · src/steal.c findgold() · src/eat.c should_givit()',
  },
  SMALL_MIMIC: {
    does: [
      'Waits disguised as an object, or as a door in a doorway.',
      'Mimics are created in shops.',
      'Storerooms, a 5.0 themed room, hold mimics disguised as chests.',
      'A small mimic does not hold you. Large and giant mimics do.',
    ],
    corpse: ['Eating it makes you mimic a pile of gold, unable to move for 20 turns.'],
    src: 'src/makemon.c set_mimic_sym() · src/shknam.c mkshobj_at() · dat/themerms.lua name = "Storeroom" · src/eat.c cpostfx()',
  },
  LIZARD: {
    does: [],
    corpse: [
      'Eating it cuts stun and confusion down to 2 turns.',
      'Usually gives stoning resistance for 3d6 turns.',
    ],
    src: 'src/eat.c cprefx() · src/eat.c cpostfx() · src/eat.c givit() · src/eat.c define nonrotting_corpse',
  },
  GIANT_BEETLE: {
    does: [],
    corpse: [
      'Eating it costs 1 to 4 Strength and 1d15 HP 80% of the time, unless you resist poison.',
    ],
    src: 'src/eat.c eatcorpse() · src/eat.c should_givit()',
  },
  DWARF_LEADER: {
    does: [
      'Carries the same gear a dwarf does.',
    ],
    corpse: [],
    src: 'src/makemon.c m_initweap()',
  },
  WATCHMAN: {
    does: [
      'A Minetown guard, peaceful when created.',
      'Picking a lock where a watchman sees you draws a warning.',
      'Doing it again at the same door turns the whole watch hostile.',
      'The first time a fountain in town would dry up from your use, it stays and a watchman warns you.',
      'After that, drying it up turns the watch hostile.',
    ],
    corpse: [],
    src: 'src/monmove.c watch_on_duty() · src/fountain.c dryup()',
  },
  ALIGNED_CLERIC: {
    does: [
      'A temple priest.',
      'When you #chat with gold in your pack it asks for a donation and suggests two amounts.',
      'The smaller amount is your highest experience level so far times a number from 150 to 250. The number is rolled anew each chat, and losing levels does not lower the amount.',
      'The larger amount is twice the smaller.',
      'When your gold divided by three times the smaller amount is 2 or more, both amounts are multiplied by it, rounded down.',
      'A gift below the smaller amount buys nothing.',
      'A gift of at least the smaller amount and below the larger gives temporary clairvoyance.',
      'A gift of at least the larger amount and below one and a half times it buys protection, which lowers your AC.',
      'A gift above that buys nothing.',
      'The gift buys one step of protection for each time the larger amount, before it was multiplied, fits into it.',
      'The first step ever gives 2 to 4 points of protection.',
      'A later step gives 1 point while you have fewer than 9.',
      'From 9 to 19 points a step gives 1 point with a chance of 100% divided by your points, which is 11% at 9 and 5.3% at 19.',
      'A priest never raises it past 20.',
      'Giving nothing, or giving less than the smaller amount while keeping more than twice the gift, raises the number that priest rolls by 40 from then on.',
    ],
    corpse: [],
    src: 'src/priest.c priest_talk()',
  },
  TROLL: {
    does: [
      '50% are created with a ranseur (2d4), a spetum (1d6+1), a partisan (1d6) or a glaive (1d6).',
    ],
    corpse: [
      'About 93% of troll corpses revive, 2 to 100 turns after death.',
      'The game rolls a 2.7% chance for each of those turns, and the corpse revives on the first success.',
      'The revived troll has no inventory. It picks weapons up off the floor again.',
      'It revives from your pack, from an unlocked box or sack, and digs itself out if buried.',
      'It does not revive from a locked container. In a bag of holding it fails to revive 98% of the time.',
      'A corpse that is eaten up, tinned or sacrificed is gone.',
      'A troll that was cancelled when it died, or was killed with Trollsbane, leaves a corpse that only rots.',
      'In an ice box the timer stops.',
    ],
    src: 'include/monsters.h MON(NAM("troll") · src/makemon.c m_initweap() · src/mkobj.c start_corpse_timeout() · src/zap.c revive() · src/do.c revive_corpse() · src/mkobj.c mkcorpstat()',
  },
  ICE_TROLL: {
    does: [
      '50% are created with a polearm.',
    ],
    corpse: [
      'About 93% of its corpses revive, 2 to 100 turns after death, by the same rules as a troll corpse.',
      'Taken out of an ice box, an ice troll corpse gets a new revive timer. The corpses of other trolls do not.',
    ],
    src: 'include/monsters.h MON(NAM("ice troll") · src/mkobj.c start_corpse_timeout() · src/pickup.c removed_from_icebox()',
  },
  ROCK_TROLL: {
    does: [
      '50% are created with a polearm.',
    ],
    corpse: [
      'About 93% of its corpses revive, 2 to 100 turns after death, by the same rules as a troll corpse.',
    ],
    src: 'include/monsters.h MON(NAM("rock troll") · src/mkobj.c start_corpse_timeout()',
  },
  OLOG_HAI: {
    does: [
      '50% are created with a polearm.',
    ],
    corpse: [
      'About 93% of its corpses revive, 2 to 100 turns after death, by the same rules as a troll corpse.',
    ],
    src: 'include/monsters.h MON(NAM("Olog-hai") · src/mkobj.c start_corpse_timeout()',
  },
};
