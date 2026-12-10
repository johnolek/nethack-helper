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
      'Bite: 1 point of shock damage.',
      'A shock bite destroys rings or wands only when the biter\'s level beats a roll of 0 to 19.',
      'A grid bug is level 0 and never wins that roll.',
    ],
    corpse: ['Leaves no corpse.'],
    src: 'include/hack.h define NODIAG · src/uhitm.c mhitm_ad_elec()',
  },
  NEWT: {
    does: ['Bite 1d2.'],
    corpse: [
      'Two times in 3, eating one restores 1 to 3 spell power ("You feel a mild buzz.").',
      'It always does when your power is at two thirds of its maximum or less.',
      'When the gain would pass your maximum, the maximum rises by 1 one time in 3.',
    ],
    src: 'src/eat.c eye_of_newt_buzz()',
  },
  LICHEN: {
    does: [
      'Its touch does no damage and holds you.',
      'While held, each try to move away frees you 3 times in 40.',
    ],
    corpse: [
      'Vegetarian, 200 nutrition.',
      'Never rots.',
    ],
    src: 'src/hack.c escape_from_sticky_mon() · src/eat.c define nonrotting_corpse',
  },
  JACKAL: {
    does: [
      'Bite 1d2.',
      'Created at random: half the time with a small pack.',
    ],
    corpse: ['Ordinary meat.'],
    src: 'src/makemon.c makemon()',
  },
  WEREJACKAL: {
    does: [
      'The jackal form of a werejackal.',
      'A bite that hits gives you lycanthropy 1 time in 4 ("You feel feverish.").',
      'Each time it attacks, 1 time in 10 it summons 1 to 5 jackals, coyotes or foxes.',
      'Lycanthropy cures: prayer, eating a sprig of wolfsbane, drinking holy water.',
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
      'Weapon attack 2d4 plus its weapon.',
      'Each time it attacks, it turns into a jackal 1 time in 5 by day and 1 time in 3 at night.',
      'Each time it attacks, it summons 1 to 5 jackals, coyotes or foxes 1 time in 10.',
      'It is an @. Elbereth does not scare it.',
    ],
    corpse: [
      'Eating it gives you lycanthropy.',
      'Cannibalism for a human character: Luck drops by 2 to 5 and monsters are aggravated for good.',
    ],
    src: 'src/mhitu.c summonmu() · src/eat.c cpostfx() · src/eat.c maybe_cannibal() · src/monmove.c onscary()',
  },
  RABID_RAT: {
    does: [
      'Bite 2d4.',
      'One hit in 8 also poisons you.',
      'Poison usually takes extra HP and sometimes Constitution.',
      'Poison resistance stops it.',
    ],
    corpse: [
      'Poisonous.',
      'Four times in 5, eating it costs 1 to 4 Strength and 1 to 15 HP unless you resist poison.',
    ],
    src: 'src/uhitm.c mhitm_ad_drst() · src/attrib.c poisoned() · src/eat.c eatcorpse()',
  },
  ROTHE: {
    does: [
      'Claw 1d3, bite 1d3, bite 1d8: up to 14 a turn.',
      'Elbereth scares it.',
    ],
    corpse: ['Ordinary meat, 100 nutrition.'],
    src: 'src/monmove.c onscary()',
  },
  OWLBEAR: {
    does: [
      'Two claws of 1d6.',
      'When both claws hit in the same turn it grabs you in a 2d8 hug.',
      'It hugs you every turn after that while it holds you: up to 28 a turn.',
      'While held, each try to move away frees you 3 times in 40.',
      'Your arms are pinned. You cannot engrave.',
      'It lets go when it flees.',
      'Teleporting frees you.',
    ],
    corpse: ['Ordinary meat, 700 nutrition.'],
    src: 'src/mhitu.c mattacku() · src/hack.c escape_from_sticky_mon() · src/engrave.c can_reach_floor() · src/teleport.c teleds()',
  },
  ACID_BLOB: {
    does: [
      'No attack of its own.',
      'When you hit it in melee, acid splashes you half the time for 1d8, even if the hit kills it.',
      'Acid resistance stops the damage.',
      'The weapon you hit it with can corrode.',
    ],
    corpse: [
      'Acidic: eating it does 1 to 15 damage unless you resist acid.',
      'Cures stoning.',
      'Never rots.',
      'Can give acid or stoning resistance for 3d6 turns.',
    ],
    src: 'src/uhitm.c passive() · src/eat.c eatcorpse() · src/eat.c cprefx() · src/eat.c givit()',
  },
  GRAY_OOZE: {
    does: [
      'Speed 1.',
      'Its 2d8 bite rusts your armor.',
    ],
    corpse: [
      'Leaves a glob in place of a corpse.',
      'The glob is acidic: 1 to 15 damage unless you resist acid.',
      'The glob cures stoning.',
      'The glob is vegetarian.',
      'Eating it gives fire, cold or poison resistance about 7% of the time each.',
      'Fire resistance: "You feel a momentary chill."',
      'Cold resistance: "You feel full of hot air."',
    ],
    src: 'src/mon.c make_corpse() · src/eat.c eatcorpse() · src/eat.c givit()',
  },
  SHRIEKER: {
    does: [
      'No attack.',
      'Each move it gets while you are next to it, it shrieks and every monster on the level wakes.',
      'One shriek in 10 also brings a new monster.',
      'One new monster in 13 is a purple worm, or a baby purple worm where an adult is too difficult for the level.',
    ],
    corpse: [
      'Vegetarian.',
      '20% chance of poison resistance.',
    ],
    src: 'src/mon.c m_respond_shrieker() · src/wizard.c aggravate() · src/eat.c should_givit()',
  },
  YELLOW_MOLD: {
    does: [
      'Never moves.',
      'Each time you attack it in melee and it survives, it stuns you 2 times in 3 for 2d4 turns.',
    ],
    corpse: [
      'Poisonous.',
      'Four times in 5, eating it costs 1 to 4 Strength and 1 to 15 HP unless you resist poison.',
      'Makes you hallucinate for 200 turns.',
      '7% chance of poison resistance.',
    ],
    src: 'src/uhitm.c passive() · src/eat.c eatcorpse() · src/eat.c cpostfx()',
  },
  BROWN_MOLD: {
    does: [
      'Never moves.',
      'Each time you attack it in melee and it survives, 2 times in 3 it does 2d6 cold damage.',
      'Cold resistance stops the damage.',
      'The cold it deals heals it and can raise its maximum HP until it splits in two.',
    ],
    corpse: ['Cold or poison resistance about 3% of the time each.'],
    src: 'src/uhitm.c passive() · src/eat.c corpse_intrinsic() · src/eat.c should_givit()',
  },
  GREEN_MOLD: {
    does: [
      'Never moves.',
      'When you hit it in melee, acid splashes you half the time for 2d4, even if the hit kills it.',
      'Acid resistance stops the damage.',
      'The weapon you hit it with can corrode.',
    ],
    corpse: [
      'Acidic: eating it does 1 to 15 damage unless you resist acid.',
      'Cures stoning.',
      'Can give acid or stoning resistance for 3d6 turns.',
    ],
    src: 'src/uhitm.c passive() · src/eat.c eatcorpse() · src/eat.c cprefx() · src/eat.c givit()',
  },
  RED_MOLD: {
    does: [
      'Never moves.',
      'Each time you attack it in melee and it survives, 2 times in 3 it does 2d4 fire damage.',
      'Fire resistance stops it.',
    ],
    corpse: ['Fire or poison resistance about 3% of the time each.'],
    src: 'src/uhitm.c passive() · src/eat.c corpse_intrinsic() · src/eat.c should_givit()',
  },
  SPOTTED_JELLY: {
    does: [
      'Never moves.',
      'When you hit it in melee, acid splashes you half the time for (its level + 1)d6, 6d6 at level 5, even if the hit kills it.',
      'Acid resistance stops the damage.',
      'The weapon you hit it with can corrode.',
    ],
    corpse: [
      'Acidic: eating it does 1 to 15 damage unless you resist acid.',
      'Cures stoning.',
      'Can give acid or stoning resistance for 3d6 turns.',
    ],
    src: 'src/uhitm.c passive() · src/eat.c eatcorpse() · src/eat.c cprefx() · src/eat.c givit()',
  },
  BLUE_JELLY: {
    does: [
      'Never moves.',
      'Each time you attack it in melee and it survives, 2 times in 3 it does (its level + 1)d6 cold damage, 5d6 at level 4.',
      'Cold resistance stops the damage.',
      'The cold it deals heals it and can raise its maximum HP until it splits in two.',
    ],
    corpse: ['Cold or poison resistance about 13% of the time each.'],
    src: 'src/uhitm.c passive() · src/eat.c corpse_intrinsic() · src/eat.c should_givit()',
  },
  FLOATING_EYE: {
    does: [
      'Speed 1.',
      'No active attack.',
      'Each time you attack it in melee and it survives, 2 times in 3 its gaze paralyzes you for (its level + 1)d70 turns, 3d70 at level 2.',
      'Wisdom 12 or less: 1 time in 4 the paralysis lasts 127 turns.',
      'The gaze only works when you can see it and it can see.',
      'Reflection or free action stops it.',
    ],
    corpse: [
      'Always gives telepathy.',
      'While you are blind, telepathy shows every monster on the level that has a mind.',
    ],
    src: 'src/uhitm.c passive() · src/eat.c should_givit() · Telepathy',
  },
  GAS_SPORE: {
    does: [
      'Speed 3.',
      'When it dies it explodes for 4d6 against everything next to it, you included.',
      'On the map it is a gray e.',
      'A floating eye is a blue e.',
    ],
    corpse: ['Leaves no corpse.'],
    src: 'src/mon.c corpse_chance() · src/explode.c mon_explodes()',
  },
  HOMUNCULUS: {
    does: [
      'Bite 1d3.',
      'One hit in 5 puts you to sleep for 1 to 10 turns.',
      'Sleep resistance stops it.',
    ],
    corpse: [
      'Poisonous.',
      'Four times in 5, eating it costs 1 to 4 Strength and 1 to 15 HP unless you resist poison.',
      'Sleep or poison resistance about 7% of the time each.',
    ],
    src: 'src/uhitm.c mhitm_ad_slee() · src/eat.c eatcorpse() · src/eat.c corpse_intrinsic()',
  },
  TENGU: {
    does: [
      'Bite 1d7.',
      'One move in 5 it teleports.',
      'It lands next to you half the time, unless it is below 7 HP or peaceful.',
      'Otherwise it lands somewhere else on the level.',
    ],
    corpse: [
      'Teleportitis 20% of the time.',
      'Teleport control 17%.',
      'Poison resistance 13%.',
    ],
    src: 'src/monmove.c m_move() · src/eat.c corpse_intrinsic() · src/eat.c should_givit()',
  },
  GNOME: {
    does: [
      'Weapon attack 1d6 plus its weapon.',
      'In the Gnomish Mines, 1 gnome in 20 is created with a candle.',
    ],
    corpse: ['Ordinary meat.'],
    src: 'src/makemon.c m_initinv()',
  },
  GNOME_LEADER: {
    does: [
      'Weapon attack 1d8 plus its weapon.',
      'A gnome that gains enough levels grows into a gnome leader.',
    ],
    corpse: ['Ordinary meat.'],
    src: 'src/mondata.c grownups',
  },
  GNOME_RULER: {
    does: [
      'Weapon attack 2d6 plus its weapon.',
      'A gnome leader that gains enough levels grows into a gnome ruler.',
    ],
    corpse: ['Ordinary meat.'],
    src: 'src/mondata.c grownups',
  },
  DWARF: {
    does: [
      'Weapon attack 1d8 plus its weapon.',
      'One dwarf in 4 carries a pick-axe.',
      '1 in 8 carries a dwarvish mattock (d12).',
      'A dwarf with either one digs through rock.',
      'One in 4 wears a dwarvish iron helm.',
    ],
    corpse: ['Ordinary meat.'],
    src: 'src/makemon.c m_initweap() · include/objects.h WEAPON("dwarvish mattock"',
  },
  HILL_ORC: {
    does: [
      'Weapon attack 1d6 plus its weapon.',
      'Created at random: comes in a group, large 2 times in 3.',
      'Elbereth scares it.',
    ],
    corpse: ['Ordinary meat.'],
    src: 'src/makemon.c makemon() · src/monmove.c onscary()',
  },
  MORDOR_ORC: {
    does: [
      'Weapon attack 1d6 plus its weapon.',
      'Speed 5.',
      'Created at random: comes in a group, large 2 times in 3.',
      'Each one has a 1 in 3 chance each of a scimitar, an orcish shield, a knife and orcish chain mail.',
    ],
    corpse: ['Ordinary meat.'],
    src: 'src/makemon.c makemon() · src/makemon.c m_initweap()',
  },
  URUK_HAI: {
    does: [
      'Weapon attack 1d8 plus its weapon.',
      'Created at random: comes in a group, large 2 times in 3.',
      'Each one has a 1 in 3 chance each of an orcish cloak, an orcish short sword, iron shoes, an orcish bow with arrows and an Uruk-hai shield.',
      'With the orcish short sword (d5) one hit does up to 13.',
    ],
    corpse: ['Ordinary meat.'],
    src: 'src/makemon.c makemon() · src/makemon.c m_initweap() · include/objects.h WEAPON("orcish short sword"',
  },
  SHOPKEEPER: {
    does: [
      'Level 12, speed 16.',
      'Two weapon attacks of 4d4 plus its weapon.',
      'Always carries a skeleton key and a wand of striking.',
      'Three in 4 also carry a potion of healing.',
      'Half carry a potion of extra healing.',
      '1 in 4 carry a wand of magic missile.',
      'Elbereth never scares it.',
      'A locked shop has "Closed for inventory" written in the dust outside its door.',
    ],
    corpse: [],
    src: 'src/makemon.c m_initinv() · src/monmove.c onscary() · src/shknam.c stock_room()',
  },
  KOBOLD_ZOMBIE: {
    does: [
      'Claw 1d4, speed 6.',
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
      'Claw 1d5, speed 6.',
      'What it kills bare-handed can rise as a zombie.',
    ],
    corpse: ['Leaves a gnome corpse already 101 turns old, old enough to be tainted.'],
    src: 'src/mhitm.c mdamagem() · src/mon.c make_corpse() · src/eat.c eatcorpse()',
  },
  ORC_ZOMBIE: {
    does: [
      'Claw 1d6, speed 6.',
      'What it kills bare-handed can rise as a zombie.',
    ],
    corpse: ['Leaves an orc corpse already 101 turns old, old enough to be tainted.'],
    src: 'src/mhitm.c mdamagem() · src/mon.c make_corpse() · src/eat.c eatcorpse()',
  },
  KOBOLD_MUMMY: {
    does: [
      'Claw 1d4, speed 8.',
      'Six in 7 carry a mummy wrapping.',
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
      'Speed 22, bite 1d4.',
      'One move in 3 it flies in a random direction.',
    ],
    corpse: ['Stuns you for 30 more turns.'],
    src: 'src/monmove.c m_move() · src/eat.c cpostfx()',
  },
  CAVE_SPIDER: {
    does: [
      'Bite 1d2.',
      'Hides under objects.',
    ],
    corpse: ['7% chance of poison resistance.'],
    src: 'src/eat.c should_givit()',
  },
  GIANT_SPIDER: {
    does: [
      'Speed 15.',
      'Bite 2d4.',
      'One hit in 8 also poisons you.',
      'Poison usually takes extra HP and sometimes Strength.',
      'Poison resistance stops the poison.',
    ],
    corpse: [
      'Poisonous.',
      'Four times in 5, eating it costs 1 to 4 Strength and 1 to 15 HP unless you resist poison.',
      '33% chance of poison resistance.',
    ],
    src: 'src/uhitm.c mhitm_ad_drst() · src/eat.c eatcorpse() · src/eat.c should_givit()',
  },
  WATER_DEMON: {
    does: [
      'Quaffing from or dipping into a fountain can release one.',
      'When it appears it grants a wish (20 minus the level difficulty) percent of the time.',
      'That is 19% on dungeon level 1 and never from level 20 down.',
      'Otherwise it stays as a hostile demon with a weapon, claw and bite of 1d3 each.',
    ],
    corpse: ['Leaves no corpse.'],
    src: 'src/fountain.c dowaterdemon() · src/fountain.c drinkfountain() · src/fountain.c dipfountain()',
  },
  WHITE_UNICORN: {
    does: [
      'Lawful.',
      'Speed 24, butt 1d12, kick 1d6.',
      'Avoids lining up with you in a straight line, except on levels where teleporting is blocked.',
      'With nowhere to move, it teleports away half the time.',
      'Killing a unicorn of your own alignment costs 5 Luck.',
      'A thrown gem makes it peaceful.',
      'A real gem raises your Luck when the unicorn shares your alignment: by 5 if the gem is identified, 2 if you named its type, 1 otherwise.',
      'From a unicorn of another alignment the Luck change is random.',
    ],
    corpse: [
      'Drops a unicorn horn when it dies.',
      'The corpse gives poison resistance 27% of the time.',
    ],
    src: 'src/mon.c mon_allowflags() · src/mon.c xkilled() · src/dothrow.c gem_accept() · src/mon.c make_corpse()',
  },
  GRAY_UNICORN: {
    does: [
      'Neutral.',
      'Speed 24, butt 1d12, kick 1d6.',
      'Its movement, the Luck cost of killing it and the gem rules are as for the white unicorn, with neutral as its alignment.',
    ],
    corpse: [
      'Drops a unicorn horn when it dies.',
      'The corpse gives poison resistance 27% of the time.',
    ],
    src: 'src/mon.c xkilled() · src/dothrow.c gem_accept() · src/mon.c make_corpse()',
  },
  BLACK_UNICORN: {
    does: [
      'Chaotic.',
      'Speed 24, butt 1d12, kick 1d6.',
      'Its movement, the Luck cost of killing it and the gem rules are as for the white unicorn, with chaotic as its alignment.',
    ],
    corpse: [
      'Drops a unicorn horn when it dies.',
      'The corpse gives poison resistance 27% of the time.',
    ],
    src: 'src/mon.c xkilled() · src/dothrow.c gem_accept() · src/mon.c make_corpse()',
  },
  WOOD_NYMPH: {
    does: [
      'Steals one item, then teleports away.',
      'Garden rooms, a 5.0 themed room, hold sleeping wood nymphs.',
      'Applying a mirror toward one makes her take the mirror and teleport away.',
    ],
    corpse: ['30% chance of teleportitis.'],
    src: 'src/uhitm.c mhitm_ad_sedu() · dat/themerms.lua name = "Garden" · src/apply.c use_mirror() · src/eat.c should_givit()',
  },
  SOLDIER_ANT: {
    does: [
      'Speed 18.',
      'Bite 2d4 and sting 3d4: up to 20 a turn.',
      'One sting in 8 also poisons you.',
      'Poison usually takes extra HP and sometimes Strength.',
      'Poison resistance stops the poison.',
    ],
    corpse: [
      'Poisonous.',
      'Four times in 5, eating it costs 1 to 4 Strength and 1 to 15 HP unless you resist poison.',
      '20% chance of poison resistance.',
    ],
    src: 'src/uhitm.c mhitm_ad_drst() · src/eat.c eatcorpse() · src/eat.c should_givit()',
  },
  KILLER_BEE: {
    does: [
      'Speed 18, AC -1, sting 1d3.',
      'One sting in 8 also poisons you.',
      'Poison resistance stops the poison.',
      'Created at random: comes in a group, large 2 times in 3.',
    ],
    corpse: [
      'Poisonous.',
      'Four times in 5, eating it costs 1 to 4 Strength and 1 to 15 HP unless you resist poison.',
      '30% chance of poison resistance.',
    ],
    src: 'src/uhitm.c mhitm_ad_drst() · src/makemon.c makemon() · src/eat.c eatcorpse() · src/eat.c should_givit()',
  },
  COCKATRICE: {
    does: [
      'Hitting it with no weapon and no gloves, or kicking it without boots, turns you to stone at once.',
      'When its touch hits, it hisses 1 time in 3.',
      'A hiss starts slow stoning 1 time in 10, and every time at new moon.',
      'Slow stoning starts with "You are slowing down."',
      'Praying, or eating a lizard corpse or an acidic corpse, stops it.',
    ],
    corpse: [
      'Eating it turns you to stone unless you resist stoning.',
      'Touching the corpse without gloves does too.',
    ],
    src: 'src/uhitm.c passive() · src/uhitm.c mhitm_ad_ston() · src/eat.c cprefx() · Stoning',
  },
  CHICKATRICE: {
    does: [
      'A young cockatrice.',
      'Its touch, hiss and bare-handed danger work as a cockatrice\'s do.',
    ],
    corpse: [
      'Eating it turns you to stone unless you resist stoning.',
      'Touching the corpse without gloves does too.',
    ],
    src: 'src/uhitm.c passive() · src/uhitm.c mhitm_ad_ston() · src/eat.c cprefx() · Stoning',
  },
  LEPRECHAUN: {
    does: [
      'Speed 15.',
      'Its claw steals the gold you carry loose, or gold on the floor under you.',
      'Gold inside a container is not taken.',
      'After stealing from your pack it teleports away.',
    ],
    corpse: ['50% chance of teleportitis.'],
    src: 'src/steal.c stealgold() · src/steal.c findgold() · src/eat.c should_givit()',
  },
  SMALL_MIMIC: {
    does: [
      'Waits disguised as an object, or as a door in a doorway.',
      'Claw 3d4, speed 3.',
      'Mimics turn up in shops.',
      'Storerooms, a 5.0 themed room, hold mimics disguised as chests.',
      'A small mimic does not hold you. Large and giant mimics do.',
    ],
    corpse: ['Eating it makes you mimic a pile of gold, unable to move for 20 turns.'],
    src: 'src/makemon.c set_mimic_sym() · src/shknam.c mkshobj_at() · dat/themerms.lua name = "Storeroom" · src/eat.c cpostfx()',
  },
  LIZARD: {
    does: ['Speed 6, bite 1d6.'],
    corpse: [
      'Never rots.',
      'Eating it cures stoning.',
      'Eating it cuts stun and confusion down to 2 turns.',
      'Usually gives stoning resistance for 3d6 turns.',
    ],
    src: 'src/eat.c cprefx() · src/eat.c cpostfx() · src/eat.c givit() · src/eat.c define nonrotting_corpse',
  },
  GIANT_BEETLE: {
    does: [
      'Speed 6.',
      'Bite 3d6.',
    ],
    corpse: [
      'Poisonous.',
      'Four times in 5, eating it costs 1 to 4 Strength and 1 to 15 HP unless you resist poison.',
      '33% chance of poison resistance.',
    ],
    src: 'src/eat.c eatcorpse() · src/eat.c should_givit()',
  },
  DWARF_LEADER: {
    does: [
      'Two weapon attacks of 2d4, each plus its weapon.',
      'Carries the same gear a dwarf does.',
    ],
    corpse: ['Ordinary meat.'],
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
      'Weapon attack 4d10, kick 1d4 and clerical spells.',
      'It is an @. Elbereth never scares it.',
      'When you #chat with gold in your pack it suggests two donations.',
      'The base is your highest experience level so far times a random 150 to 250, rolled anew each chat. Losing levels does not lower it.',
      'Both suggestions are the base, and twice the base, times a multiplier: your carried gold divided by three times the base, rounded down, at least 1.',
      'Giving at least the smaller suggestion and less than the larger gives temporary clairvoyance.',
      'Giving at least the larger suggestion and less than one and a half times it buys protection, which lowers your AC.',
      'Each twice-the-base in that gift is one step: the first step ever gives 2 to 4 points, a later step gives 1 while you have under 9, and above that 1 only one time in your current points, up to 20.',
      'Giving more than that buys nothing.',
      'Giving nothing, or less than the smaller suggestion while keeping more than twice the gift, adds 40 per level to that priest\'s base from then on.',
    ],
    corpse: [],
    src: 'src/priest.c priest_talk() · src/monmove.c onscary()',
  },
  TROLL: {
    does: [
      'Speed 12, AC 4.',
      'Weapon 4d2, claw 4d2, bite 2d6 every turn; a wielded weapon adds its own damage.',
      'Half are created with a polearm: ranseur (2d4), spetum (1d6+1), partisan or glaive (1d6).',
      'Regenerates 1 HP every turn.',
      'Elbereth scares it.',
    ],
    corpse: [
      'Meat.',
      'Rolls 1 in 37 for each turn of its age from 2 to 50, and revives on the first success: about 3 corpses in 4 get up.',
      'The revived troll has no inventory, and picks weapons up off the floor again.',
      'It revives from your pack, from an unlocked box or sack, and digs itself out if buried.',
      'It does not revive from a locked container, or 39 times in 40 from a bag of holding.',
      'A corpse that is eaten up, tinned or sacrificed is gone.',
      'A troll that was cancelled when it died, or was killed with Trollsbane, leaves a corpse that only rots.',
      'In an ice box the timer stops.',
    ],
    src: 'include/monsters.h MON(NAM("troll") · src/makemon.c m_initweap() · src/mkobj.c start_corpse_timeout() · src/zap.c revive() · src/do.c revive_corpse() · src/mkobj.c mkcorpstat() · src/monmove.c onscary()',
  },
  ICE_TROLL: {
    does: [
      'Speed 10, AC 2.',
      'Weapon 2d6, cold claw 2d6, bite 2d6.',
      'Polearms, regeneration and reviving are as for the troll.',
    ],
    corpse: [
      'Meat.',
      'Revives the way a troll corpse does.',
      'Taken out of an ice box, an ice troll corpse gets a new revive timer; other trolls\' corpses do not.',
    ],
    src: 'include/monsters.h MON(NAM("ice troll") · src/mkobj.c start_corpse_timeout() · src/pickup.c removed_from_icebox()',
  },
  ROCK_TROLL: {
    does: [
      'Speed 12, AC 0.',
      'Weapon 3d6, claw 2d8, bite 2d6.',
      'Polearms, regeneration and reviving are as for the troll.',
    ],
    corpse: [
      'Meat.',
      'Revives the way a troll corpse does.',
    ],
    src: 'include/monsters.h MON(NAM("rock troll") · src/mkobj.c start_corpse_timeout()',
  },
  OLOG_HAI: {
    does: [
      'Speed 12, AC -4.',
      'Weapon 3d6, claw 2d8, bite 2d6.',
      'Polearms, regeneration and reviving are as for the troll.',
    ],
    corpse: [
      'Meat.',
      'Revives the way a troll corpse does.',
    ],
    src: 'include/monsters.h MON(NAM("Olog-hai") · src/mkobj.c start_corpse_timeout()',
  },
};
