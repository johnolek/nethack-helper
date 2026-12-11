export interface ItemNote {
  note: string[];
  /** Sources beyond the item's own wiki page and objects.h line */
  src?: string;
}

/** What the game prints when you try an unidentified item */
export interface Tell {
  msg: string;
  what?: string;
  /** Printed instead when the item has nothing to act on */
  none?: string;
  noneWhen?: string;
}

export interface EngraveTell {
  msg: string;
  what: string;
  /** The game names the wand for you */
  auto?: boolean;
  /** Wands that print the same thing share a group */
  group?: "nothing" | "stop" | "needs" | "vanish";
}

// Keyed by class, then by the item's name in data/generated/objects.json
export const ITEM_NOTES: Record<string, Record<string, ItemNote>> = {
  scroll: {
    'identify': {
      note: [
        'Identifies one item.',
        'Uncursed: 1 in 5 it rolls again for 1 to 4 items, or 1 in 5 the whole pack.',
        'Blessed: always rolls again, at least 2 items while your Luck is positive.',
        'Confused: only identifies itself.',
        'Cursed: always one item.',
        'Cursed, with the scroll type not yet known: only identifies itself.',
        'The most common scroll.',
        'The only scroll at base 20.',
      ],
      src: 'src/read.c seffect_identify()',
    },
    'light': {
      note: [
        'Lights the area around you.',
        'Cursed: darkens it.',
        'Confused: 3 or 4 tame yellow lights around you (5 or 6 if blessed), black lights if cursed.',
        'The only scroll at base 50.',
      ],
      src: 'src/read.c seffect_light() · src/read.c litroom()',
    },
    'enchant weapon': {
      note: [
        '+1 to the wielded weapon.',
        'Blessed: +1 to +3, less once the weapon is +3 or more.',
        'Cursed: -1.',
        'Weapon above +5: evaporates 2 in 3.',
        'Confused: makes the weapon erodeproof and repairs its erosion instead.',
      ],
      src: 'src/read.c seffect_enchant_weapon() · src/wield.c chwepon()',
    },
    'blank paper': {
      note: [
        'Always shows as "unlabeled".',
        'Reading it does nothing.',
        'A magic marker writes a new scroll on it.',
      ],
      src: 'src/read.c seffect_blank_paper() · src/write.c dowrite()',
    },
    'enchant armor': {
      note: [
        'Adds rnd(N) to one worn piece. N = (4 − current enchantment) ÷ 2.',
        'N gets +1 each for: non-magical armor, elven armor (or a cornuthaum worn by a Wizard), blessed scroll.',
        'Uncursed scroll on a +0 non-magical piece: +1 to +3.',
        'Piece: the cloak, else body armor, else shirt.',
        'Helmet, gloves, boots and shield then each take its place 1 in 4.',
        'A piece above +3 (+5 for elven) evaporates with chance (E−1)/E, where E is its enchantment.',
        'A piece enchanted past the evaporation limit vibrates: always for elven armor, 1 in 7 otherwise.',
        'Confused: makes the piece erodeproof and repairs its erosion instead.',
        'Cursed: subtracts the roll instead and curses the piece.',
        'Non-cursed: uncurses the piece (blessed: blesses it).',
      ],
      src: 'src/read.c seffect_enchant_armor() · src/do_wear.c some_armor()',
    },
    'remove curse': {
      note: [
        'Uncurses items you wear or wield, loadstones and a leash in use.',
        'Blessed: every item you carry.',
        'Cursed: no effect.',
        'Confused: each uncursed item it covers becomes blessed or cursed 1 in 2.',
        'Not confused: also removes a ball and chain.',
      ],
      src: 'src/read.c seffect_remove_curse() · src/mkobj.c blessorcurse()',
    },
    'confuse monster': {
      note: [
        'Your hands glow red.',
        'Your next 4 or 5 melee hits (5 to 12 if blessed) on a monster not yet confused each try to confuse it.',
        'The monster gets a resistance roll.',
        'Cursed, or read while polymorphed into something other than @: confuses you instead.',
      ],
      src: 'src/read.c seffect_confuse_monster() · src/uhitm.c nohandglow()',
    },
    'destroy armor': {
      note: [
        'Makes 1 to 4 hits on random worn pieces.',
        'Each hit erodes a piece that is not erodeproof by one step.',
        'A hit on a fully eroded piece destroys it.',
        'Blessed, with two or more pieces worn: you choose one piece and it is destroyed.',
        'Cursed: destroys one worn piece.',
        'Cursed scroll on a cursed piece: lowers its enchantment by 1 and stuns you instead.',
        'Confused: removes a piece\'s erodeproofing (cursed: makes it erodeproof).',
      ],
      src: 'src/read.c seffect_destroy_armor() · src/do_wear.c destroy_arm() · src/trap.c erode_obj()',
    },
    'fire': {
      note: [
        'Fire explosion centered on you: 2 or 3 damage (cursed 1 or 2).',
        'Blessed: 15 to 25 damage, and you choose the center.',
        'Can burn scrolls and boil potions you carry.',
        'Confused: burns your hands for 1 HP.',
      ],
      src: 'src/read.c seffect_fire() · src/explode.c explode()',
    },
    'food detection': {
      note: [
        'Shows food on the level.',
        'Cursed, or read while confused: shows potions instead.',
        'Blessed: the game also warns you before you next eat something harmful.',
      ],
      src: 'src/read.c seffect_food_detection() · src/detect.c food_detect()',
    },
    'gold detection': {
      note: [
        'Shows gold on the level.',
        'Cursed, or read while confused: shows traps instead.',
        'Cursed: the traps are drawn as gold.',
        'Blessed: also shows items made of gold.',
      ],
      src: 'src/read.c seffect_gold_detection() · src/detect.c gold_detect() · src/detect.c trap_detect()',
    },
    'magic mapping': {
      note: [
        'Maps the level, including secret corridors.',
        'Blessed: also turns secret doors into doors.',
        'Cursed: the map comes out garbled.',
        'On a level that cannot be mapped, reading it confuses you.',
      ],
      src: 'src/read.c seffect_magic_mapping()',
    },
    'scare monster': {
      note: [
        'On the floor: most monsters will not move onto its square or attack you in melee there.',
        'Ignored by humans (@), unique monsters, lawful minions, Angels, the Riders, and shopkeepers and priests inside their own shop or temple.',
        'Picked up blessed: becomes uncursed.',
        'Picked up uncursed: survives the first pickup, turns to dust on the next.',
        'Picked up cursed: turns to dust.',
        'Read: monsters you can see flee unless they resist.',
        'Read cursed, or while confused: monsters you can see wake and stop fleeing.',
      ],
      src: 'src/monmove.c onscary() · src/pickup.c pickup_object() · src/read.c seffect_scare_monster()',
    },
    'teleportation': {
      note: [
        'Teleports you to a random spot on the level.',
        'Blessed, or with teleport control: you choose the spot.',
        'Cursed, or read while confused: sends you to another level.',
      ],
      src: 'src/read.c seffect_teleportation() · src/teleport.c scrolltele()',
    },
    'amnesia': {
      note: [
        'You may forget some or all of your spells (not if blessed).',
        '1 to 5 of your advanced skills drop a level (1 to 3 if blessed).',
        'Your map and discoveries are not touched.',
      ],
      src: 'src/read.c forget() · src/spell.c losespells() · src/weapon.c drain_weapon_skill()',
    },
    'create monster': {
      note: [
        'Makes one monster next to you.',
        '1 in 73: another 1 to 4 (never if blessed).',
        'Cursed, or read while confused: 13 monsters.',
        'Confused: they are acid blobs.',
      ],
      src: 'src/read.c seffect_create_monster()',
    },
    'earth': {
      note: [
        'Drops boulders on the eight squares around you.',
        'Also one on your head unless blessed.',
        'Cursed: only the one on your head.',
        'Needs a ceiling.',
        'Reading it in Sokoban costs 1 Luck.',
      ],
      src: 'src/read.c seffect_earth() · src/trap.c sokoban_guilt()',
    },
    'taming': {
      note: [
        'Tames each monster next to you that fails a resistance roll.',
        'Confused: reaches 5 squares in every direction.',
        'Cursed: angers them instead.',
      ],
      src: 'src/read.c seffect_taming() · src/read.c maybe_tame()',
    },
    'charging': {
      note: [
        'Asks for a wand, tool or ring and recharges it (cursed: drains it).',
        'Confused: refills your spell power instead.',
        'The refill adds 4d4 (blessed 6d4).',
        'If that passes your maximum, the maximum rises to match.',
        'Cursed and confused: drains your spell power to 0.',
        'Blessed: raises a wand to 4 to 8 charges, or 11 to 15 for a wand that takes no direction.',
        'Uncursed: raises it to a random number from 1 up to that.',
      ],
      src: 'src/read.c seffect_charging() · src/read.c recharge()',
    },
    'genocide': {
      note: [
        'Wipes out one species you name.',
        'Blessed: a whole monster class (one letter).',
        'Cursed: 4 to 6 of the named monster appear around you.',
        'Uncursed and read while confused: wipes out your own kind and kills you.',
      ],
      src: 'src/read.c seffect_genocide() · src/read.c do_genocide()',
    },
    'punishment': {
      note: [
        'Chains a heavy iron ball to your leg.',
        'Already chained: the ball gets heavier.',
        'Blessed, or read while confused: you only feel guilty.',
        'Cursed, already chained: the ball gains twice the weight.',
      ],
      src: 'src/read.c seffect_punishment() · src/read.c punish()',
    },
    'stinking cloud': {
      note: [
        'Asks where to put a poison cloud.',
        'Identifies itself when read.',
        'The cloud covers up to 15 squares (blessed 25, cursed 5).',
        'Each turn inside costs 6 to 13 HP (blessed 6 to 17, cursed 6 to 9) unless you resist poison.',
      ],
      src: 'src/read.c seffect_stinking_cloud() · src/read.c do_stinking_cloud() · src/region.c inside_gas_cloud()',
    }
  },

  potion: {
    'water': {
      note: [
        'Always "clear".',
        'Dipping into holy (blessed) water: uncurses a cursed item, blesses an uncursed one.',
        'Dipping into unholy (cursed) water: unblesses a blessed item, curses an uncursed one.',
        'Drunk blessed: cures sickness and lycanthropy.',
        'Drunk blessed while chaotic, undead or a demon: cures lycanthropy and does 2d6 damage.',
        'Drunk cursed: a lycanthrope turns into the animal.',
        'Drunk cursed while lawful: also 2d6 damage.',
        'Drunk cursed while chaotic, undead or a demon: heals 2d6 HP.',
      ],
      src: 'src/potion.c H2Opotion_dip() · src/potion.c peffect_water()',
    },
    'healing': {
      note: [
        'Heals 8+4d4 HP (blessed 8+6d4, cursed 8+2d4).',
        'Healing past your maximum raises the maximum by 1 unless cursed.',
        'Non-cursed: also cures blindness.',
        'Blessed: also cures sickness.',
      ],
      src: 'src/potion.c peffect_healing() · src/potion.c healup()',
    },
    'booze': {
      note: [
        'Confuses you for 2d8 turns when Satiated, plus 1d8 for each hunger state below that (not if blessed).',
        'Heals 1 HP.',
        'Gives a little nutrition.',
        'Cursed: you also pass out for 1 to 15 turns.',
      ],
      src: 'src/potion.c peffect_booze()',
    },
    'fruit juice': {
      note: [
        'Gives 20 nutrition (blessed 30, cursed 10).',
        'Its "This tastes like" message is the same as for see invisible.',
      ],
      src: 'src/potion.c peffect_see_invisible()',
    },
    'see invisible': {
      note: [
        'See invisible for 750 to 849 turns.',
        'Blessed: permanent 1 in 10, more often if you are invisible or already see invisible.',
        'Non-cursed: also cures blindness.',
      ],
      src: 'src/potion.c peffect_see_invisible()',
    },
    'sickness': {
      note: [
        'Lowers a random stat by 3 to 6.',
        'Costs 1d10 HP (cursed 1d10+5).',
        'Poison resistance: 1 stat point and 1 or 2 HP.',
        'Blessed: only 1 HP.',
        'Healers are unaffected.',
        'Dipping darts, arrows and other poisonable weapons into it poisons them.',
      ],
      src: 'src/potion.c peffect_sickness() · src/potion.c potion_dip()',
    },
    'confusion': {
      note: ['Confused for 16 to 22 turns (blessed 8 to 14, cursed 24 to 30).'],
      src: 'src/potion.c peffect_confusion()',
    },
    'extra healing': {
      note: [
        'Heals 16+4d8 HP (blessed 16+6d8, cursed 16+2d8).',
        'Healing past your maximum raises the maximum by 2 (blessed 5, cursed 0).',
        'Cures blindness and hallucination.',
        'Non-cursed: also cures sickness.',
        'Blessed: also heals wounded legs.',
      ],
      src: 'src/potion.c peffect_extra_healing() · src/potion.c healup()',
    },
    'hallucination': {
      note: [
        'You see random monsters and items for 600 to 799 turns (blessed 300 to 499, cursed 900 to 1099).',
        'Uncursed: 1 in 6 you also get the enlightenment screen (blessed 4 in 9).',
      ],
      src: 'src/potion.c peffect_hallucination()',
    },
    'restore ability': {
      note: [
        'Restores one drained stat (blessed: all of them).',
        'Restores one lost experience level (blessed: all of them).',
        'Cursed: no effect.',
      ],
      src: 'src/potion.c peffect_restore_ability()',
    },
    'sleeping': {
      note: [
        'You fall asleep for 25 to 34 turns (blessed 13 to 22, cursed 37 to 46).',
        'Sleep resistance or free action: you only yawn.',
      ],
      src: 'src/potion.c peffect_sleeping()',
    },
    'blindness': {
      note: ['Blind for 250 to 449 turns (blessed 125 to 324, cursed 375 to 574).'],
      src: 'src/potion.c peffect_blindness()',
    },
    'gain energy': {
      note: [
        'Raises maximum spell power by 2d6 (blessed 3d6).',
        'Raises current spell power by three times that.',
        'Cursed: lowers the maximum by 1d6 and current spell power by three times that.',
      ],
      src: 'src/potion.c peffect_gain_energy()',
    },
    'invisibility': {
      note: [
        'Invisible for 6d100+100 turns (blessed 3d100+100, cursed 9d100+100).',
        'Blessed: permanent 1 in 30.',
        'Cursed: also aggravates monsters and removes permanent invisibility.',
        'A shopkeeper blocks the door to an invisible customer.',
      ],
      src: 'src/potion.c peffect_invisibility() · src/shk.c u_entered_shop()',
    },
    'monster detection': {
      note: [
        'Shows the monsters on the level.',
        'Blessed: you keep sensing them for 100 to 199 turns.',
        'Cursed: sleeping and paralyzed monsters wake.',
      ],
      src: 'src/potion.c peffect_monster_detection() · src/detect.c monster_detect()',
    },
    'object detection': {
      note: [
        'Shows the objects on the level.',
        'Blessed: shows each object as if you had seen it up close.',
        'Cursed: also shows mimics posing as objects.',
      ],
      src: 'src/potion.c peffect_object_detection() · src/detect.c object_detect()',
    },
    'enlightenment': {
      note: [
        'Shows your intrinsics, Luck and alignment standing.',
        'Blessed: also raises Int and Wis by 1.',
        'Cursed: no effect.',
      ],
      src: 'src/potion.c peffect_enlightenment()',
    },
    'full healing': {
      note: [
        'Heals 400 HP.',
        'Healing past your maximum raises the maximum by 4 (blessed 8, cursed 0).',
        'Blessed: also restores one lost experience level.',
        'Cures blindness and hallucination.',
        'Non-cursed: also cures sickness and wounded legs.',
      ],
      src: 'src/potion.c peffect_full_healing() · src/potion.c healup()',
    },
    'levitation': {
      note: [
        'You float: you cannot reach the floor or go down stairs.',
        'Uncursed: 10 to 149 turns.',
        'Blessed: 250 to 299 turns, and > ends it early.',
        'Cursed, on up stairs: you go up them.',
        'Cursed, elsewhere: you hit your head on the ceiling.',
        'Cursed: you come down next turn.',
      ],
      src: 'src/potion.c peffect_levitation() · src/do.c dodown() · src/engrave.c can_reach_floor()',
    },
    'polymorph': {
      note: [
        'Turns you into a random monster.',
        'Armor that does not fit the new form can break or fall off.',
        'Blessed, drunk in your own form: you choose the monster, and the form lasts 10 to 24 turns at most.',
      ],
      src: 'src/potion.c peffect_polymorph() · src/polyself.c break_armor()',
    },
    'speed': {
      note: [
        'Very fast for 100 to 109 turns (blessed 160 to 169, cursed 40 to 49).',
        'Non-cursed: also gives intrinsic speed for good ("Your quickness feels very natural.").',
        'Non-cursed, with wounded legs: only heals them.',
      ],
      src: 'src/potion.c peffect_speed() · src/potion.c speed_up()',
    },
    'acid': {
      note: [
        '1d8 damage (blessed 1d4, cursed 2d8) unless you resist acid.',
        'Cures stoning.',
        'A potion of acid that gets wet explodes.',
      ],
      src: 'src/potion.c peffect_acid() · src/trap.c water_damage()',
    },
    'oil': {
      note: [
        'Drunk unlit: nothing.',
        'Drunk lit: burns your face for 4d4 (2d4 with fire resistance).',
        'Applying it lights it.',
        'Dipping an oil lamp into it refills the lamp.',
      ],
      src: 'src/potion.c peffect_oil() · src/apply.c light_cocktail() · src/potion.c potion_dip()',
    },
    'gain ability': {
      note: [
        'Raises one random stat by 1.',
        'Blessed: raises all six.',
        'Cursed: no effect.',
      ],
      src: 'src/potion.c peffect_gain_ability()',
    },
    'gain level': {
      note: [
        'You gain an experience level.',
        'Blessed: also puts you partway into the new level.',
        'Cursed: you rise through the ceiling to the level above instead.',
      ],
      src: 'src/potion.c peffect_gain_level()',
    },
    'paralysis': {
      note: [
        'You cannot move for 25 to 34 turns (blessed 13 to 22, cursed 37 to 46).',
        'Free action protects you.',
      ],
      src: 'src/potion.c peffect_paralysis()',
    }
  },

  ring: {
    'adornment': {
      note: ['Changes Charisma by its enchantment.'],
      src: 'src/do_wear.c Ring_on()',
    },
    'hunger': {
      note: [
        'Burns about 1 extra nutrition every 2 turns.',
        'Generated cursed 9 in 10.',
      ],
      src: 'src/eat.c gethungry() · src/mkobj.c mksobj_init()',
    },
    'protection': {
      note: ['Changes AC by its enchantment.'],
      src: 'src/do_wear.c find_ac()',
    },
    'protection from shape changers': {
      note: [
        'Shapeshifters return to their own form and stay in it.',
        'Were-creatures return to human form.',
        'Hidden mimics are revealed.',
      ],
      src: 'src/mon.c normal_shape()',
    },
    'stealth': {
      note: [
        'Sleeping monsters near you do not wake from your movement.',
        'An ettin still wakes 1 in 10.',
      ],
      src: 'src/monmove.c disturb()',
    },
    'sustain ability': {
      note: ['Your stats cannot go up or down.'],
      src: 'src/attrib.c adjattrib()',
    },
    'warning': {
      note: ['Shows unseen hostile monsters near you as numbers.'],
      src: 'src/display.c display_warning()',
    },
    'aggravate monster': {
      note: [
        'Sleeping monsters in line of sight within 10 squares wake up, unless you have stealth.',
        'Pets left behind lose tameness faster.',
        'Generated cursed 9 in 10.',
      ],
      src: 'src/monmove.c disturb() · src/dog.c Aggravate_monster || Conflict · src/mkobj.c mksobj_init()',
    },
    'cold resistance': {
      note: [
        'Cold resistance while worn.',
        'While worn, cold destroys carried potions only 1 in 100.',
      ],
      src: 'src/zap.c u_adtyp_resistance_obj()',
    },
    'gain constitution': {
      note: ['Changes Constitution by its enchantment.'],
      src: 'src/do_wear.c Ring_on()',
    },
    'gain strength': {
      note: ['Changes Strength by its enchantment.'],
      src: 'src/do_wear.c Ring_on()',
    },
    'increase accuracy': {
      note: ['Changes your to-hit by its enchantment.'],
      src: 'src/do_wear.c Ring_on()',
    },
    'increase damage': {
      note: ['Changes your damage by its enchantment.'],
      src: 'src/do_wear.c Ring_on()',
    },
    'invisibility': {
      note: [
        'Invisible while worn.',
        'A shopkeeper blocks the door to an invisible customer.',
      ],
      src: 'src/shk.c u_entered_shop()',
    },
    'poison resistance': {
      note: ['Poison resistance while worn.'],
    },
    'see invisible': {
      note: ['See invisible while worn.'],
    },
    'shock resistance': {
      note: [
        'Shock resistance while worn.',
        'While worn, lightning destroys carried rings and wands only 1 in 100.',
      ],
      src: 'src/zap.c u_adtyp_resistance_obj()',
    },
    'fire resistance': {
      note: [
        'Fire resistance while worn.',
        'While worn, fire destroys carried scrolls, potions and spellbooks only 1 in 100.',
      ],
      src: 'src/zap.c u_adtyp_resistance_obj()',
    },
    'free action': {
      note: [
        'Blocks paralysis from monster attacks, gazes, traps and potions.',
        'Blocks the potion of sleeping.',
        'Blocks monster stun and paralysis spells.',
      ],
      src: 'src/uhitm.c passive() · src/potion.c peffect_paralysis() · src/mcastu.c mcast_paralyze()',
    },
    'levitation': {
      note: [
        'Float while worn: you cannot reach the floor or go down stairs.',
        'Cursed: cannot be taken off.',
      ],
      src: 'src/do.c dodown() · src/engrave.c can_reach_floor()',
    },
    'regeneration': {
      note: [
        'Heals 1 extra HP every turn.',
        'Burns about 1 extra nutrition every 2 turns.',
      ],
      src: 'src/allmain.c regen_hp() · src/eat.c gethungry()',
    },
    'searching': {
      note: ['Searches the squares around you every turn.'],
      src: 'src/allmain.c Searching && · src/detect.c dosearch0()',
    },
    'slow digestion': {
      note: [
        'Stops the normal 1 nutrition per turn.',
        'Worn rings and amulets still burn a little.',
      ],
      src: 'src/eat.c gethungry()',
    },
    'teleportation': {
      note: [
        'Teleports you at random, 1 turn in 85 on average.',
        'With teleport control you choose where each one lands.',
        'Generated cursed 9 in 10.',
      ],
      src: 'src/allmain.c Teleportation && !rn2(85) · src/mkobj.c mksobj_init()',
    },
    'conflict': {
      note: [
        'Monsters that can see you and fail a resistance roll attack whatever is next to them.',
        'Your pets can attack you.',
        'Burns about 1 extra nutrition every 2 turns.',
      ],
      src: 'src/mon.c Conflict && !mtmp->iswiz && m_canseeu(mtmp) · src/dogmove.c dog_move() · src/eat.c gethungry()',
    },
    'polymorph': {
      note: [
        'Polymorphs you at random, 1 turn in 100 on average.',
        'Generated cursed 9 in 10.',
      ],
      src: 'src/allmain.c Polymorph && !rn2(100) · src/mkobj.c mksobj_init()',
    },
    'polymorph control': {
      note: ['You choose what you polymorph into.'],
    },
    'teleport control': {
      note: ['You choose where teleports land.'],
      src: 'src/teleport.c scrolltele()',
    }
  },

  wand: {
    'light': {
      note: [
        'Lights the area around you.',
        'Broken: explodes for up to 4 damage per charge, lights the area and can blind you.',
      ],
      src: 'src/zap.c zapnodir() · src/read.c litroom() · src/apply.c do_break_wand()',
    },
    'nothing': {
      note: [
        'Does nothing.',
        'Broken: nothing else happens.',
      ],
      src: 'src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'secret door detection': {
      note: [
        'Reveals secret doors, secret corridors and traps near you.',
        'Broken: nothing else happens.',
      ],
      src: 'src/zap.c zapnodir() · src/detect.c findit() · src/apply.c do_break_wand()',
    },
    'enlightenment': {
      note: [
        'Shows your intrinsics, Luck and alignment standing.',
        'Broken: nothing else happens.',
      ],
      src: 'src/zap.c zapnodir() · src/apply.c do_break_wand()',
    },
    'create monster': {
      note: [
        'Makes one monster.',
        '1 in 23: makes 2 to 8.',
        'Broken: explodes for up to 4 damage per charge and makes 9 monsters around you.',
      ],
      src: 'src/zap.c zapnodir() · src/apply.c do_break_wand()',
    },
    'stasis': {
      note: [
        'New in 5.0.',
        'For 10 to 30 turns nobody on the level, you or monsters, can teleport.',
        'Magic whistles do not work for those turns.',
        'Zapping it gives no message.',
        'Broken: nothing else happens.',
      ],
      src: 'src/zap.c zapnodir() · src/teleport.c noteleport_level() · src/apply.c do_break_wand()',
    },
    'striking': {
      note: [
        'Force bolt: 2d12 damage.',
        'Magic-resistant monsters take none.',
        'Breaks boulders and statues.',
        'Breaking a boulder in Sokoban costs 1 Luck.',
        'Zapped up: 2 times in 3 a rock falls on your head.',
        'Broken: a wall of force hits you for 1d6 per charge plus 1d6, and hits everything next to you.',
      ],
      src: 'src/zap.c bhitm() · src/zap.c bhito() · src/zap.c fracture_rock() · src/trap.c sokoban_guilt() · src/zap.c zap_updown() · src/apply.c do_break_wand()',
    },
    'make invisible': {
      note: [
        'Makes a monster invisible for good.',
        'Zapped at yourself: invisible for 31 to 45 turns.',
        'A shopkeeper blocks the door to an invisible customer.',
        'Broken: explodes for up to 4 damage per charge, then makes you and every monster next to you invisible.',
      ],
      src: 'src/zap.c bhitm() · src/zap.c zapyourself() · src/shk.c u_entered_shop() · src/apply.c do_break_wand()',
    },
    'slow monster': {
      note: [
        'Slows a monster that fails a resistance roll.',
        'Zapped at yourself: takes away your speed.',
        'Broken: explodes for up to 4 damage per charge, then slows you and every monster next to you.',
      ],
      src: 'src/zap.c bhitm() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'speed monster': {
      note: [
        'Speeds up a monster that fails a resistance roll.',
        'Zapped at yourself: very fast for 50 to 74 turns.',
        'Does not give intrinsic speed.',
        'Broken: explodes for up to 4 damage per charge, then speeds up you and every monster next to you.',
      ],
      src: 'src/zap.c bhitm() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'undead turning': {
      note: [
        '1d8 damage to undead.',
        'Undead flee unless they resist.',
        'Revives corpses it hits.',
        'Broken: explodes for up to 4 damage per charge, then hits every monster and corpse next to you.',
      ],
      src: 'src/zap.c bhitm() · src/zap.c bhito() · src/apply.c do_break_wand()',
    },
    'opening': {
      note: [
        'Unlocks doors and boxes.',
        'Zapped at yourself: frees you from a monster holding you, a ball and chain and holding traps.',
        'Broken: frees you from a monster holding you. Nothing else happens.',
      ],
      src: 'src/lock.c doorlock() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'locking': {
      note: [
        'Locks doors and boxes.',
        'Zapped down: turns a hole into a trapdoor.',
        'Broken: nothing else happens.',
      ],
      src: 'src/lock.c doorlock() · src/zap.c zap_updown() · src/apply.c do_break_wand()',
    },
    'probing': {
      note: [
        'Shows a monster\'s inventory and status.',
        'Shows what is inside a box without opening it.',
        'Broken: nothing else happens.',
      ],
      src: 'src/zap.c bhitm() · src/zap.c bhito() · src/apply.c do_break_wand()',
    },
    'digging': {
      note: [
        'Zapped down (>): digs a hole you fall through to the next level, where the floor can be dug.',
        'Zapped sideways: digs through walls and rock.',
        'Broken: explodes for up to 4 damage per charge and digs a pit or a hole under you and on every square next to you.',
      ],
      src: 'src/dig.c zap_dig() · src/dungeon.c Can_dig_down() · src/apply.c do_break_wand()',
    },
    'magic missile': {
      note: [
        'Ray, 2d6 damage.',
        'Zapped at yourself: 4d6 damage.',
        'Broken: explodes for 4 damage per charge.',
      ],
      src: 'src/zap.c weffects() · src/zap.c zhitm() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'fire': {
      note: [
        'Ray, 6d6 fire damage.',
        'Engraving with it burns the text into the floor.',
        'Burned text does not smudge, except on ice.',
        'Zapped at yourself: 12d6 damage, and it burns your armor and pack.',
        'Broken: a fiery explosion for 8 damage per charge.',
      ],
      src: 'src/zap.c zhitm() · src/engrave.c wipe_engr_at() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'cold': {
      note: [
        'Ray, 6d6 cold damage.',
        'Freezes water it crosses.',
        'Zapped at yourself: 12d6 damage.',
        'Broken: a frosty explosion for 8 damage per charge.',
      ],
      src: 'src/zap.c zhitm() · src/zap.c zap_over_floor() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'sleep': {
      note: [
        'Ray. Monsters sleep for 6d25 turns unless they resist.',
        'If it hits you, you sleep for 1 to 50 turns unless you resist sleep.',
        'Broken: explodes for up to 4 damage per charge, then puts you and every monster next to you to sleep.',
      ],
      src: 'src/zap.c zhitm() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'lightning': {
      note: [
        'Ray, 6d6 shock damage.',
        'A lightning ray that reaches your square blinds you, hit or miss.',
        'Zapped at yourself: 12d6 damage, and the flash blinds you.',
        'Broken: explodes for 16 damage per charge.',
      ],
      src: 'src/zap.c zhitm() · src/zap.c dobuzz() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'polymorph': {
      note: [
        'Turns a monster into a random monster.',
        'Turns objects into random objects of the same class.',
        'Magic-resistant monsters are unaffected.',
        'Polymorphing a boulder in Sokoban costs 1 Luck.',
        'Zapped at yourself: polymorphs you.',
        'Broken: explodes for up to 4 damage per charge, then polymorphs you, every monster next to you and the items under them.',
      ],
      src: 'src/zap.c bhitm() · src/zap.c poly_obj() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'cancellation': {
      note: [
        'Cancels a monster, which removes its special attacks.',
        'A charged wand of cancellation put into a bag of holding makes the bag explode.',
        'Zapped at yourself: cancels everything you carry.',
        'Broken: explodes for up to 4 damage per charge, then cancels you, every monster next to you and the items under them.',
      ],
      src: 'src/zap.c cancel_monst() · src/pickup.c mbag_explodes() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'teleportation': {
      note: [
        'Zapped at a monster: teleports it elsewhere on the level.',
        'Zapped at yourself: teleports you.',
        'Broken: explodes for up to 4 damage per charge, then teleports you, every monster next to you and the items under them.',
      ],
      src: 'src/zap.c bhitm() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'death': {
      note: [
        'Death ray.',
        'Kills what it hits outright.',
        'Zapped at yourself: you die.',
        'Broken: explodes for 16 damage per charge.',
      ],
      src: 'src/zap.c zhitm() · src/zap.c dobuzz() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'wishing': {
      note: [
        'Grants a wish per charge.',
        'With negative Luck a wish can fail.',
        'The Castle has one in a chest in one of its four towers.',
        'Broken: nothing else happens.',
      ],
      src: 'src/zap.c zapnodir() · dat/castle.lua THE WAND OF WISHING · src/apply.c do_break_wand()',
    }
  },

  amulet: {
    'amulet of ESP': {
      note: [
        'Telepathy while worn.',
        'You sense minds within 8 squares.',
        'While blind you sense minds across the whole level.',
      ],
      src: 'src/worn.c recalc_telepat_range() · include/display.h _tp_sensemon',
    },
    'amulet of life saving': {
      note: [
        'When you die, it brings you back with full HP.',
        'It then crumbles to dust.',
      ],
      src: 'src/end.c savelife() · src/end.c done()',
    },
    'amulet of strangulation': {
      note: [
        'Strangles you to death 6 turns after you put it on.',
        'Taking it off stops it.',
        'Prayer can fix strangulation.',
      ],
      src: 'src/do_wear.c Amulet_on() · src/pray.c TROUBLE_STRANGLED',
    },
    'amulet of restful sleep': {
      note: [
        'Every 1 to 100 turns you fall asleep for 1 to 20 turns.',
        'Sleep resistance prevents it.',
      ],
      src: 'src/timeout.c case SLEEPY:',
    },
    'amulet versus poison': {
      note: ['Poison resistance while worn.'],
    },
    'amulet of change': {
      note: ['Changes your sex, then crumbles.'],
      src: 'src/do_wear.c Amulet_on()',
    },
    'amulet of unchanging': {
      note: ['You cannot be polymorphed.'],
    },
    'amulet of reflection': {
      note: [
        'Reflects rays and gaze attacks.',
        'One of the two Sokoban prizes. The other is a bag of holding.',
      ],
      src: 'dat/soko1-1.lua amulet of reflection',
    },
    'amulet of magical breathing': {
      note: [
        'You need no air.',
        'You cannot drown.',
        'Overeating makes you vomit instead of choke.',
      ],
      src: 'src/eat.c choke()',
    },
    'amulet of guarding': {
      note: [
        'New in 5.0.',
        '+2 AC.',
        'Raises your magic cancellation by 2 (up to 3).',
        'Identifies itself when worn.',
      ],
      src: 'src/do_wear.c find_ac() · src/mhitu.c magic_negation() · src/do_wear.c Amulet_on()',
    },
    'amulet of flying': {
      note: [
        'New in 5.0.',
        'You fly while worn.',
        'Identifies itself when worn if you were not already flying.',
      ],
      src: 'src/do_wear.c Amulet_on()',
    },
    'cheap plastic imitation of the Amulet of Yendor': {
      note: ['A fake with no effect.'],
    },
    'Amulet of Yendor': {
      note: ['The high priest of Moloch carries it in Moloch\'s Sanctum.'],
      src: 'src/priest.c priestini()',
    }
  },

  armor: {
    'helmet': {
      note: ['Plain +1 AC helmet.'],
    },
    'helm of caution': {
      note: [
        'New in 5.0.',
        'Gives warning while worn.',
      ],
    },
    'helm of opposite alignment': {
      note: [
        'Flips your alignment (neutrals become lawful or chaotic).',
        'Curses itself onto your head.',
      ],
      src: 'src/do_wear.c Helmet_on()',
    },
    'helm of telepathy': {
      note: [
        'Telepathy while worn.',
        'You sense minds within 8 squares.',
        'While blind you sense minds across the whole level.',
      ],
      src: 'src/worn.c recalc_telepat_range()',
    },
    'helm of brilliance': {
      note: [
        'Changes Int and Wis by its enchantment.',
        'Always a "crystal helmet" in 5.0.',
        'Glass: does not raise spell failure like a metal helmet.',
      ],
      src: 'src/do_wear.c Helmet_on() · src/spell.c percent_success()',
    },
    'cornuthaum': {
      note: [
        'Worn by a Wizard: +1 Charisma and clairvoyance.',
        'Worn by anyone else: -1 Charisma, and it blocks clairvoyance.',
        'Identifies itself when worn.',
        'Shares the "conical hat" look with the dunce cap.',
      ],
      src: 'src/do_wear.c Helmet_on()',
    },
    'dunce cap': {
      note: [
        'Sets Int and Wis to 6.',
        'Curses itself onto your head.',
        'While worn, shopkeepers charge a third more and buy at a third of base price.',
        'Base price 1. A cornuthaum is base 80.',
      ],
      src: 'src/do_wear.c Helmet_on() · src/attrib.c acurr() · src/shk.c get_cost() · src/shk.c set_cost()',
    },
    'leather gloves': {
      note: [
        'Plain +1 AC gloves.',
        'Any gloves let you wield a cockatrice corpse safely.',
      ],
      src: 'src/wield.c cant_wield_corpse()',
    },
    'gauntlets of fumbling': {
      note: [
        'You trip and drop things while wearing them.',
        'Generated cursed 9 in 10.',
      ],
      src: 'src/mkobj.c mksobj_init()',
    },
    'gauntlets of power': {
      note: [
        'Strength 25 while worn.',
        'Iron: they raise spell failure.',
      ],
      src: 'src/attrib.c acurr() · src/spell.c percent_success()',
    },
    'gauntlets of dexterity': {
      note: ['Changes Dexterity by their enchantment.'],
      src: 'src/do_wear.c adj_abon()',
    },
    'cloak of protection': {
      note: [
        'The only armor with magic cancellation 3.',
        'Also gives protection.',
        'Identifies itself when worn.',
      ],
      src: 'src/mhitu.c magic_negation() · src/do_wear.c Cloak_on()',
    },
    'cloak of invisibility': {
      note: [
        'Invisible while worn.',
        'A shopkeeper blocks the door to an invisible customer.',
      ],
      src: 'src/shk.c u_entered_shop()',
    },
    'cloak of magic resistance': {
      note: [
        'Magic resistance while worn.',
        'Teleport traps and polymorph traps do not affect you.',
      ],
      src: 'src/teleport.c tele_trap() · src/trap.c trapeffect_poly_trap()',
    },
    'cloak of displacement': {
      note: [
        'Monsters see you on a square next to where you are.',
        'They often attack the wrong spot.',
      ],
    },
    'speed boots': {
      note: [
        'Very fast while worn.',
        'Identify themselves when worn unless you are already very fast.',
      ],
      src: 'src/do_wear.c Boots_on()',
    },
    'water walking boots': {
      note: [
        'Walk on water.',
        'Lava burns them up unless they are fireproof.',
      ],
      src: 'src/trap.c lava_effects()',
    },
    'jumping boots': {
      note: ['Let you #jump.'],
    },
    'elven boots': {
      note: ['Stealth while worn.'],
      src: 'src/do_wear.c Boots_on()',
    },
    'kicking boots': {
      note: ['Stronger kicks.'],
    },
    'fumble boots': {
      note: [
        'You trip while wearing them.',
        'Generated cursed 9 in 10.',
      ],
      src: 'src/mkobj.c mksobj_init()',
    },
    'levitation boots': {
      note: [
        'Float while worn.',
        'Generated cursed 9 in 10.',
        'Cursed: cannot be taken off.',
      ],
      src: 'src/mkobj.c mksobj_init()',
    },
    'small shield': {
      note: ['One of three items that look like a "wooden shield" in 5.0.'],
    },
    'shield of drain resistance': {
      note: [
        'New in 5.0.',
        'Level-drain resistance.',
        'Looks like a "wooden shield".',
      ],
    },
    'shield of shock resistance': {
      note: [
        'New in 5.0.',
        'Shock resistance.',
        'Looks like a "wooden shield".',
      ],
    },
    'shield of reflection': {
      note: ['Reflects rays and gaze attacks.'],
    },
    'oilskin cloak': {
      note: [
        'Grabbing and wrapping attacks slip off it.',
        'Cursed: fails 1 in 3.',
      ],
      src: 'src/mhitu.c u_slip_free()',
    },
    'alchemy smock': {
      note: ['Poison and acid resistance while worn.'],
      src: 'src/do_wear.c Cloak_on()',
    },
    'elven cloak': {
      note: ['Stealth while worn.'],
    },
    'elven mithril-coat': {
      note: [
        'AC 5 at weight 150.',
        'Mithril counts as metal for spellcasting.',
      ],
      src: 'include/objclass.h define is_metallic · src/spell.c percent_success()',
    },
    'dwarvish mithril-coat': {
      note: [
        'AC 6 at weight 150.',
        'An armed dwarf has one 1 in 3.',
      ],
      src: 'src/makemon.c m_initweap()',
    },
    'gold dragon scale mail': {
      note: [
        'New in 5.0.',
        'Gives off light while worn.',
        'Blocks hallucination while worn.',
      ],
      src: 'src/do_wear.c Armor_on() · src/artifact.c artifact_light()',
    },
    'gold dragon scales': {
      note: [
        'New in 5.0.',
        'Give off light while worn.',
        'Block hallucination while worn.',
      ],
      src: 'src/do_wear.c Armor_on() · src/artifact.c artifact_light()',
    }
  },

  tool: {
    'sack': {
      note: [
        'Plain bag.',
        'Base 2. The other bags are base 100.',
      ],
    },
    'oilskin sack': {
      note: ['Water does not reach its contents.'],
      src: 'src/trap.c water_damage()',
    },
    'bag of holding': {
      note: [
        'Contents weigh half as much (a quarter if blessed, double if cursed).',
        'Explodes if you put in a bag of holding, a charged bag of tricks or a charged wand of cancellation.',
      ],
      src: 'src/mkobj.c weight() · src/pickup.c mbag_explodes()',
    },
    'bag of tricks': {
      note: [
        'Not a container.',
        '#loot it and it bites you for 1d10.',
        'Applying it releases a monster and uses a charge.',
      ],
      src: 'src/pickup.c do_loot_cont() · src/makemon.c bagotricks()',
    },
    'oil lamp': {
      note: [
        'Base 10.',
        'Starts with 1000 to 1499 turns of oil.',
        'Dipping it into a potion of oil refills it.',
      ],
      src: 'src/mkobj.c mksobj_init() · src/potion.c potion_dip()',
    },
    'magic lamp': {
      note: [
        'Base 50.',
        'Never runs out.',
        'Rubbing it releases a djinni 1 in 3.',
        'The djinni grants a wish 4 in 5 if the lamp is blessed, 1 in 5 if uncursed.',
      ],
      src: 'src/apply.c dorub() · src/potion.c djinni_from_bottle()',
    },
    'brass lantern': {
      note: [
        'Starts with 1000 to 1499 turns of light.',
        'Potions of oil cannot refill it.',
      ],
      src: 'src/mkobj.c mksobj_init() · src/potion.c potion_dip()',
    },
    'tin whistle': {
      note: [
        'Makes a high whistling sound.',
        'Wakes nearby monsters.',
      ],
      src: 'src/apply.c use_whistle()',
    },
    'magic whistle': {
      note: [
        'Makes a strange whistling sound.',
        'Brings your pets to your side.',
      ],
      src: 'src/apply.c use_magic_whistle()',
    },
    'wooden flute': {
      note: [
        'Base 12.',
        'Can charm nearby snakes when rn2(Dex) + your level is over 25.',
      ],
      src: 'src/music.c do_improvisation()',
    },
    'magic flute': {
      note: [
        'Base 36.',
        'Puts nearby monsters to sleep.',
        'Uses a charge.',
      ],
      src: 'src/music.c do_improvisation()',
    },
    'tooled horn': {
      note: [
        'Base 15.',
        'Wakes and scares nearby monsters.',
      ],
      src: 'src/music.c do_improvisation()',
    },
    'frost horn': {
      note: [
        'Base 50.',
        'Asks for a direction and fires a cold ray of 6d6 to 11d6.',
        'Uses a charge.',
      ],
      src: 'src/music.c do_improvisation()',
    },
    'fire horn': {
      note: [
        'Base 50.',
        'Asks for a direction and fires a fire ray of 6d6 to 11d6.',
        'Uses a charge.',
      ],
      src: 'src/music.c do_improvisation()',
    },
    'horn of plenty': {
      note: [
        'Base 50.',
        'Applying it produces food, or 1 in 13 a potion.',
        'Uses a charge.',
      ],
      src: 'src/mkobj.c hornoplenty()',
    },
    'wooden harp': {
      note: [
        'Same base price as the magic harp (50).',
        'Can calm nearby nymphs when rn2(Dex) + your level is over 25.',
      ],
      src: 'src/music.c do_improvisation()',
    },
    'magic harp': {
      note: [
        'Tames nearby monsters.',
        'Uses a charge.',
      ],
      src: 'src/music.c do_improvisation()',
    },
    'leather drum': {
      note: [
        'Wakes and scares nearby monsters.',
        'Deafens you for 30 to 49 turns.',
        'Same base price as the drum of earthquake (25).',
      ],
      src: 'src/music.c do_improvisation()',
    },
    'drum of earthquake': {
      note: [
        'Opens pits around you.',
        'Wakes every monster on the level.',
        'Uses a charge.',
      ],
      src: 'src/music.c do_improvisation()',
    },
    'tallow candle': {
      note: [
        'Base 10.',
        'Burns for 200 turns.',
      ],
      src: 'include/obj.h candle_max_burn_time',
    },
    'wax candle': {
      note: [
        'Base 20.',
        'Burns for 400 turns.',
        'The invocation needs seven candles of either kind on the Candelabrum.',
      ],
      src: 'include/obj.h candle_max_burn_time · src/apply.c use_candelabrum() · src/spell.c deadbook()',
    },
    'magic marker': {
      note: [
        'Writes a scroll or spellbook onto blank paper.',
        'Charges used scale with the base price of what you write.',
      ],
      src: 'src/write.c dowrite()',
    },
    'stethoscope': {
      note: [
        'The first use each turn takes no time.',
        'Shows a monster\'s HP and AC.',
        'Finds secret doors in walls.',
      ],
      src: 'src/apply.c use_stethoscope()',
    },
    'unicorn horn': {
      note: [
        'Applying it cures some of: sickness, blindness, hallucination, vomiting, confusion, stun and deafness.',
        'Blessed: fixes more at once.',
        'Cursed: gives you one of them instead.',
      ],
      src: 'src/apply.c use_unicorn_horn()',
    },
    'pick-axe': {
      note: [
        'Digs through walls and floors.',
        'A shopkeeper blocks the door while you carry one.',
      ],
      src: 'src/dig.c use_pick_axe() · src/shk.c u_entered_shop()',
    },
    'skeleton key': {
      note: ['Opens locked doors and boxes.'],
    },
    'tinning kit': {
      note: [
        'Turns a corpse into a tin.',
        'Uses a charge.',
      ],
      src: 'src/apply.c use_tinning_kit()',
    },
    'crystal ball': {
      note: ['Goes wrong when cursed, or when rnd(20) (rnd(16) if blessed) beats your Int.'],
      src: 'src/detect.c use_crystal_ball()',
    },
    'expensive camera': {
      note: ['Its flash blinds monsters.'],
      src: 'src/apply.c use_camera()',
    },
    'leash': {
      note: ['A leashed pet stays within 2 squares of you.'],
      src: 'src/dogmove.c dog_move()',
    }
  },

  spellbook: {
    'force bolt': {
      note: [
        '2d12 damage to one monster.',
        'Magic-resistant monsters take none.',
      ],
      src: 'src/zap.c bhitm()',
    },
    'sleep': {
      note: [
        'Sleep ray.',
        'Level 3.',
      ],
    },
    'protection': {
      note: [
        'Temporary AC bonus.',
        'Each extra cast adds less.',
        'Better natural AC gets less.',
      ],
      src: 'src/spell.c cast_protection()',
    },
    'healing': {
      note: ['Heals you for 6d4, or a monster you aim it at.'],
      src: 'src/zap.c zapyourself() · src/zap.c bhitm()',
    },
    'identify': {
      note: [
        'Works like the scroll.',
        'At Skilled or better: like a blessed scroll.',
      ],
      src: 'src/spell.c spelleffects()',
    },
    'remove curse': {
      note: [
        'Works like the scroll.',
        'At Skilled or better: like a blessed scroll.',
      ],
      src: 'src/spell.c spelleffects()',
    },
    'magic mapping': {
      note: ['Maps the current level, like the scroll.'],
      src: 'src/spell.c spelleffects()',
    },
    'charm monster': {
      note: [
        'Works like a scroll of taming on the monsters next to you.',
        'Level 5.',
      ],
      src: 'src/spell.c spelleffects()',
    },
    'chain lightning': {
      note: [
        'New in 5.0.',
        'Lightning spreads out from you and jumps between nearby monsters.',
        '2d6 shock damage each.',
      ],
      src: 'src/spell.c cast_chain_lightning()',
    },
    'blank paper': {
      note: [
        'Always "plain".',
        'A magic marker writes a spellbook on it.',
      ],
      src: 'src/write.c dowrite()',
    },
    'novel': {
      note: [
        'A "paperback".',
        'Not a spellbook.',
      ],
    },
    'Book of the Dead': {
      note: [
        'One of the three items for the invocation.',
        'Starts on the Wizard of Yendor\'s square in his tower.',
      ],
      src: 'src/spell.c deadbook() · dat/wizard1.lua Book of the Dead',
    }
  },
  food: {
    'tripe ration': {
      note: [
        'Eating it gives 1 experience point and makes you vomit half the time.',
        'A Caveman never vomits from it.',
        'An orc gets neither effect.',
        'Neither does a carnivorous form that is not humanoid.',
        'A tripe ration that is cursed or tastes rotten has neither effect.',
      ],
      src: 'src/eat.c fprefx() · src/eat.c doeat()',
    },
    'egg': {
      note: [
        'A cockatrice egg turns you to stone in 5 turns unless cured.',
        'Stoning resistance prevents it.',
        'An egg more than 400 turns old makes you vomit.',
        'A pyrolisk egg explodes for 3d6 fire damage.',
        'An egg that is cursed or tastes rotten skips the vomiting and the explosion.',
      ],
      src: 'src/eat.c fprefx() · src/eat.c fpostfx() · src/eat.c doeat() · include/obj.h stale_egg',
    },
    'eucalyptus leaf': {
      note: [
        'Eaten uncursed or blessed: cures sickness and vomiting.',
        'Applied: whistles like a tin whistle.',
        'Applied blessed: works as a magic whistle.',
        'Each blessed use removes the blessing 1 time in 49.',
      ],
      src: 'src/eat.c fpostfx() · src/apply.c doapply()',
    },
    'apple': {
      note: [
        'A cursed apple puts you to sleep for 20 to 30 turns.',
        'Sleep resistance prevents it.',
      ],
      src: 'src/eat.c fpostfx()',
    },
    'carrot': {
      note: [
        'Eating it cures blindness.',
        'It does not cure blindness from cream on your face.',
        'It cures nothing while a dust vortex has you engulfed.',
      ],
      src: 'src/eat.c fpostfx()',
    },
    'sprig of wolfsbane': {
      note: [
        'Eating it cures lycanthropy.',
        'The game prints "You feel purified."',
        'In animal form you also turn back to human.',
        'A hostile monster next to you keeps you in animal form.',
        'Polymorph control lets you stay in animal form.',
      ],
      src: 'src/eat.c fpostfx() · src/were.c you_unwere()',
    },
    'clove of garlic': {
      note: [
        'Eating it makes monsters within 2 squares flee.',
        'Golems, jellies, puddings, blobs, vortices, elementals, fungi, lights, floating eyes and spheres cannot smell it.',
        'Eaten in an undead form: you vomit instead.',
        'A clove that is cursed or tastes rotten does neither.',
        'Undead and shapeshifted vampires will not step onto a square that holds one.',
        'Ghosts and shades ignore it.',
      ],
      src: 'src/eat.c fprefx() · src/eat.c garlic_breath() · src/eat.c doeat() · src/mondata.c olfaction() · src/mon.c mon_allowflags() · src/mon.c mfndpos()',
    },
    'lump of royal jelly': {
      note: [
        'Eating it raises Strength by 1 and heals 1 to 20 HP.',
        '1 time in 17, healing past full HP raises maximum HP by 1.',
        'Uncursed or blessed: also heals wounded legs.',
        'Cursed: lowers Strength by 1 and takes 1 to 20 HP instead.',
        'The HP loss can kill you.',
        'Eaten as a killer bee: you become a queen bee instead.',
      ],
      src: 'src/eat.c fpostfx() · src/attrib.c gainstr()',
    },
    'fortune cookie': {
      note: [
        'Eating it shows a rumor.',
        'Blessed: a true rumor. Cursed: a false one. Uncursed: either.',
        'Reading it also shows a rumor and destroys the cookie.',
        'Blind, you cannot read the rumor.',
        'Cursed or old, it never tastes rotten.',
      ],
      src: 'src/eat.c fpostfx() · src/rumors.c outrumor() · src/read.c doread() · src/eat.c doeat()',
    },
    'lembas wafer': {
      note: [
        'An elf gets 1000 nutrition from it.',
        'An orc gets 600.',
        'Does not go rotten with age.',
      ],
      src: 'src/eat.c adj_victual_nutrition() · src/eat.c nonrotting_food',
    },
    'cram ration': {
      note: [
        'A dwarf gets 700 nutrition from it.',
        'Does not go rotten with age.',
      ],
      src: 'src/eat.c adj_victual_nutrition() · src/eat.c nonrotting_food',
    }
  }
};

// msg is the text printed on an ordinary floor
export const WAND_ENGRAVE: { src: string; byName: Record<string, EngraveTell> } = {
  src: 'src/engrave.c doengrave_sfx_item_WAN() · src/zap.c zapnodir() · src/read.c litroom() · include/objects.h WAND("death"',
  byName: {
  'light': { msg: 'A lit field surrounds you!', auto: true, what: 'The area around you lights up.' },
  'secret door detection': { msg: '', auto: true, what: 'The wand is identified as soon as you engrave with it.' },
  'enlightenment': { msg: 'You feel self-knowledgeable...', auto: true, what: 'You get the enlightenment screen.' },
  'create monster': { msg: '', auto: true, what: 'A monster appears next to you. Identified if you see it arrive.' },
  'wishing': { msg: 'For what do you wish?', auto: true, what: 'You get a wish. With negative Luck the wish can fail.' },
  'stasis': { msg: '', group: 'nothing', what: 'No message.' },
  'nothing': { msg: '', group: 'nothing', what: 'No message.' },
  'opening': { msg: '', group: 'nothing', what: 'No message.' },
  'locking': { msg: '', group: 'nothing', what: 'No message.' },
  'probing': { msg: '', group: 'nothing', what: 'No message.' },
  'undead turning': { msg: '', group: 'nothing', what: 'No message.' },
  'striking': { msg: 'The wand unsuccessfully fights your attempt to write!', what: 'Unique message.' },
  'slow monster': { msg: 'The bugs on the floor slow down!', what: 'Unique message.' },
  'speed monster': { msg: 'The bugs on the floor speed up!', what: 'Unique message.' },
  'sleep': { msg: 'The bugs on the floor stop moving!', group: 'stop', what: 'Sleep or death. Death is base 500, sleep 175.' },
  'death': { msg: 'The bugs on the floor stop moving!', group: 'stop', what: 'Sleep or death. Death is base 500, sleep 175.' },
  'cold': { msg: 'A few ice cubes drop from the wand.', what: 'Unique message. A burned engraving already on the square also vanishes.' },
  'magic missile': { msg: 'The floor is riddled by bullet holes!', what: 'Unique message.' },
  'polymorph': { msg: '', group: 'needs', what: 'The engraving already on the square changes into different text.' },
  'cancellation': { msg: 'The engraving on the floor vanishes!', group: 'vanish', what: 'Needs an engraving on the square. Headstones are not affected.' },
  'make invisible': { msg: 'The engraving on the floor vanishes!', group: 'vanish', what: 'Needs an engraving on the square. Headstones are not affected.' },
  'teleportation': { msg: 'The engraving on the floor vanishes!', group: 'vanish', what: 'Needs an engraving on the square. Headstones are not affected.' },
  'digging': { msg: 'Gravel flies up from the floor.', auto: true, what: 'Engraves into the floor.' },
  'fire': { msg: 'Flames fly from the wand.', auto: true, what: 'Burns into the floor.' },
  'lightning': { msg: 'Lightning arcs from the wand.', auto: true, what: 'Burns into the floor. The flash blinds you.' }
  }
};

// Text in parentheses stands for what the game fills in
export const RING_SINK: { src: string; byName: Record<string, string> } = {
  src: 'src/do.c dosinkring() · src/do.c polymorph_sink() · src/options.c "slime mold"',
  byName: {
  'adornment': 'The faucets flash brightly for a moment.',
  'hunger': 'Suddenly, (an item lying on the sink) vanishes from the sink!',
  'protection': 'The sink glows silver for a moment. (Black if the ring is negative.)',
  'protection from shape changers': 'The sink looks nothing like a fountain.',
  'stealth': 'The sink seems to blend into the floor for a moment.',
  'sustain ability': 'The water flow seems fixed.',
  'warning': 'The sink glows white for a moment.',
  'aggravate monster': 'Several flies buzz angrily around the sink.',
  'cold resistance': 'The cold water faucet flashes brightly for a moment.',
  'gain constitution': 'The water flow seems greater now. (Lesser if negative.)',
  'gain strength': 'The water flow seems stronger now. (Weaker if negative.)',
  'increase accuracy': 'The water flow hits the drain. (Misses if negative.)',
  'increase damage': 'The water\'s force seems greater now. (Smaller if negative.)',
  'invisibility': 'You don\'t see anything happen to the sink.',
  'poison resistance': 'You smell rotten slime molds. (Your fruit name, if you set one.)',
  'see invisible': 'You see some air in the sink.',
  'shock resistance': 'Static electricity surrounds the sink.',
  'fire resistance': 'The hot water faucet flashes brightly for a moment.',
  'free action': 'You see the ring slide right down the drain!',
  'levitation': 'The sink quivers upward for a moment.',
  'regeneration': 'The sink looks as good as new.',
  'searching': 'You thought your ring got lost in the sink, but there it is!',
  'slow digestion': 'The ring is regurgitated!',
  'teleportation': 'The sink momentarily vanishes.',
  'conflict': 'You hear loud noises coming from the drain.',
  'polymorph': 'The sink transforms into a fountain! (Or an opulent throne, an altar or a grave.)',
  'polymorph control': 'The sink momentarily looks like a regularly erupting geyser.',
  'teleport control': 'The sink looks like it is being beamed aboard somewhere.'
  }
};

// Drunk uncursed, with no resistance to it
export const POTION_DRINK: { src: string; byName: Record<string, Tell> } = {
  src: 'src/potion.c peffects() · src/potion.c make_hallucinated() · src/potion.c make_blinded() · src/potion.c self_invis_message() · src/potion.c speed_up() · src/trap.c float_up() · src/attrib.c adjattrib() · src/exper.c pluslvl() · src/detect.c monster_detect() · src/detect.c object_detect()',
  byName: {
  'water': { msg: 'This tastes like water.' },
  'healing': { msg: 'You feel better.' },
  'booze': { msg: 'Ooph! This tastes like liquid fire!' },
  'fruit juice': { msg: 'This tastes like (your fruit).', what: 'See invisible prints the same.' },
  'see invisible': { msg: 'This tastes like (your fruit).', what: 'Fruit juice prints the same.' },
  'sickness': { msg: 'Yecch! This stuff tastes like poison.' },
  'confusion': { msg: 'Huh, What? Where am I?' },
  'extra healing': { msg: 'You feel much better.' },
  'hallucination': { msg: 'Oh wow! Everything looks so cosmic!' },
  'restore ability': { msg: 'Wow! This makes you feel good!' },
  'sleeping': { msg: 'You suddenly fall asleep!' },
  'blindness': { msg: 'A cloud of darkness falls upon you.' },
  'gain energy': { msg: 'Magical energies course through your body.' },
  'invisibility': { msg: 'Gee! All of a sudden, you can\'t see yourself.' },
  'monster detection': { msg: 'You sense the presence of monsters.', what: 'The map shows the monsters on the level.', none: 'You feel threatened.', noneWhen: 'with no monsters on the level' },
  'object detection': { msg: 'You detect the presence of objects.', what: 'The map shows the objects on the level.', none: 'You feel a lack of something.', noneWhen: 'with no objects on the level' },
  'enlightenment': { msg: 'You feel self-knowledgeable...' },
  'full healing': { msg: 'You feel completely healed.' },
  'levitation': { msg: 'You start to float in the air!' },
  'polymorph': { msg: 'You feel a little strange.' },
  'speed': { msg: 'You are suddenly moving much faster.' },
  'acid': { msg: 'This burns like acid!' },
  'oil': { msg: 'That was smooth!' },
  'gain ability': { msg: 'You feel strong!' },
  'gain level': { msg: 'You feel more experienced.' },
  'paralysis': { msg: 'Your feet are frozen to the floor!' }
  }
};

// Read uncursed and not confused
export const SCROLL_READ: { src: string; byName: Record<string, Tell> } = {
  src: 'src/read.c seffects() · src/read.c litroom() · src/wield.c chwepon() · src/read.c punish() · src/detect.c gold_detect() · src/detect.c food_detect() · src/do_wear.c destroy_arm() · src/read.c do_genocide()',
  byName: {
  'identify': { msg: 'This is an identify scroll.' },
  'light': { msg: 'A lit field surrounds you!' },
  'enchant weapon': { msg: 'Your (weapon) glows blue for a moment.', none: 'Your hands twitch.', noneWhen: 'with no weapon wielded' },
  'blank paper': { msg: 'This scroll seems to be blank.' },
  'enchant armor': { msg: 'Your (armor) glows silver for a moment.', none: 'Your skin glows then fades.', noneWhen: 'with no armor worn' },
  'remove curse': { msg: 'You feel like someone is helping you.' },
  'confuse monster': { msg: 'Your hands begin to glow red.' },
  'destroy armor': { msg: '', what: 'A worn piece rusts, corrodes, burns or rots.', none: 'Your skin itches.', noneWhen: 'with no armor worn' },
  'scare monster': { msg: 'You hear maniacal laughter in the distance.', what: 'With a monster in view it is "close by".' },
  'create monster': { msg: '', what: 'No message. A monster appears next to you.' },
  'taming': { msg: 'The neighborhood is friendlier.', none: 'Nothing interesting happens.', noneWhen: 'with no monster next to you' },
  'genocide': { msg: 'You have found a scroll of genocide!' },
  'charging': { msg: 'This is a charging scroll.' },
  'amnesia': { msg: 'Thinking of Maud you forget everything else.' },
  'fire': { msg: 'The scroll erupts in a tower of flame!' },
  'earth': { msg: 'The ceiling rumbles above you!' },
  'punishment': { msg: 'You are being punished for your misbehavior!' },
  'stinking cloud': { msg: 'You have found a scroll of stinking cloud!' },
  'teleportation': { msg: '', what: 'No message. You are somewhere else on the level.' },
  'gold detection': { msg: 'You feel very greedy, and sense gold!', none: 'You feel materially poor.', noneWhen: 'with no gold on the level' },
  'food detection': { msg: 'Your nose tingles and you smell food.', what: 'The map shows the food on the level.', none: 'Your nose twitches.', noneWhen: 'with no food on the level' },
  'magic mapping': { msg: 'A map coalesces in your mind!' }
  }
};

/** A line an item prints in a state or a use that its class's table above leaves out */
export interface ItemMessage {
  /** How the item is used, such as Drink, Read or Put on */
  use: string;
  /** What else is true, such as "cursed" or "confused" */
  when?: string;
  msg: string;
  what?: string;
}

const PECULIAR_FEELING = 'You have a peculiar feeling for a moment, then it passes.';
const STRANGE_FEELING = 'You have a strange feeling for a moment, then it passes.';
const AS_A_BEGINNER = 'early in the game, with nothing to act on';
const BEGINNER_LINE = 'Printed in place of the usual line while the game counts you as a beginner.';

// Keyed by class, then by the item's name. Text in parentheses stands for what the game fills in.
export const ITEM_MESSAGES: Record<string, { src: string; byName: Record<string, ItemMessage[]> }> = {
  potion: {
    src: 'src/potion.c dopotion() · src/potion.c potionbreathe() · src/potion.c peffect_water() · src/potion.c strange_feeling()',
    byName: {
      'water': [
        { use: 'Drink', when: 'blessed', msg: 'You feel full of awe.', what: 'Cures sickness and lycanthropy.' },
        { use: 'Drink', when: 'blessed, while chaotic, undead or a demon', msg: 'This burns like acid!', what: '2d6 damage. Cures lycanthropy.' },
        { use: 'Drink', when: 'cursed', msg: 'You feel full of dread.', what: 'A lycanthrope turns into the animal.' },
        { use: 'Drink', when: 'cursed, while lawful', msg: 'This burns like acid!', what: '2d6 damage.' },
        { use: 'Drink', when: 'cursed, while chaotic, undead or a demon', msg: 'You feel quite proud of yourself.', what: 'Heals 2d6 HP.' },
      ],
      'booze': [
        { use: 'Drink', when: 'cursed', msg: 'You pass out.', what: 'For 1 to 15 turns.' },
        { use: 'Drink', when: 'cursed, on waking', msg: 'You awake with a headache.' },
        { use: 'Drink', when: 'diluted', msg: 'Ooph! This tastes like watered down liquid fire!' },
        { use: 'Vapors', msg: 'You feel somewhat dizzy.', what: 'Confused for 1 to 5 turns. Confusion prints the same.' },
      ],
      'fruit juice': [
        { use: 'Drink', when: 'cursed', msg: 'Yecch! This tastes rotten.', what: 'See invisible prints the same.' },
        { use: 'Drink', when: 'diluted', msg: 'This tastes like reconstituted (your fruit).' },
      ],
      'see invisible': [
        { use: 'Drink', when: 'cursed', msg: 'Yecch! This tastes rotten.', what: 'Fruit juice prints the same.' },
        { use: 'Drink', when: 'diluted', msg: 'This tastes like reconstituted (your fruit).' },
        { use: 'Drink', when: 'while invisible', msg: 'You can see through yourself, but you are visible!', what: 'Identifies the potion.' },
      ],
      'sickness': [
        { use: 'Drink', when: 'blessed', msg: '(But in fact it was mildly stale (your fruit).)', what: 'Follows the first line. 1 HP.' },
        { use: 'Drink', when: 'with poison resistance', msg: '(But in fact it was biologically contaminated (your fruit).)', what: 'Follows the first line. 1 stat point and 1 or 2 HP.' },
        { use: 'Drink', when: 'as a Healer', msg: 'Fortunately, you have been immunized.', what: 'No harm.' },
      ],
      'confusion': [
        { use: 'Drink', when: 'while already confused', msg: PECULIAR_FEELING, what: 'You stay confused longer.' },
        { use: 'Vapors', msg: 'You feel somewhat dizzy.', what: 'Confused for 1 to 5 turns. Booze prints the same.' },
      ],
      'hallucination': [
        { use: 'Drink', when: 'non-cursed', msg: 'You perceive yourself...', what: 'The enlightenment screen follows. 1 in 6 uncursed, 4 in 9 blessed.' },
        { use: 'Drink', when: 'while already hallucinating', msg: 'You have a normal feeling for a moment, then it passes.', what: 'You hallucinate longer.' },
        { use: 'Vapors', msg: 'You have a momentary vision.' },
      ],
      'restore ability': [
        { use: 'Drink', when: 'blessed', msg: 'Wow! This makes you feel great!' },
        { use: 'Drink', when: 'blessed, with a trouble it cannot fix', msg: 'Wow! This makes you feel better!' },
        { use: 'Drink', when: 'cursed', msg: 'Ulch! This makes you feel mediocre!', what: 'No effect.' },
        { use: 'Vapors', when: 'cursed', msg: 'Ulch! That potion smells terrible!', what: 'Gain ability prints the same.' },
      ],
      'sleeping': [
        { use: 'Drink or vapors', when: 'with sleep resistance or free action', msg: 'You yawn.' },
        { use: 'Vapors', msg: 'You feel rather tired.', what: 'Helpless for 1 to 5 turns. Identifies the potion.' },
      ],
      'blindness': [
        { use: 'Drink', when: 'while already blind', msg: PECULIAR_FEELING, what: 'You stay blind longer.' },
        { use: 'Vapors', msg: 'It suddenly gets dark.', what: 'Blind for 1 to 5 turns. Identifies the potion.' },
      ],
      'gain energy': [
        { use: 'Drink', when: 'cursed', msg: 'You feel lackluster.', what: 'Lowers your spell power.' },
      ],
      'invisibility': [
        { use: 'Drink', when: 'with see invisible', msg: 'Gee! All of a sudden, you can see right through yourself.' },
        { use: 'Drink', when: 'cursed', msg: 'For some reason, you feel your presence is known.', what: 'Follows the first line. Aggravates monsters.' },
        { use: 'Drink', when: 'while already invisible, or blind', msg: PECULIAR_FEELING },
        { use: 'Vapors', msg: 'For an instant you couldn\'t see yourself!', what: 'Identifies the potion.' },
      ],
      'monster detection': [
        { use: 'Drink', when: 'blessed, with no monsters on the level', msg: 'You feel lonely.' },
        { use: 'Drink', when: 'cursed', msg: 'Monsters sense the presence of you.', what: 'Follows the first line. Sleeping and paralyzed monsters wake.' },
        { use: 'Drink', when: AS_A_BEGINNER, msg: STRANGE_FEELING, what: BEGINNER_LINE },
      ],
      'object detection': [
        { use: 'Drink', when: 'with objects only on your own square', msg: 'You sense objects nearby.' },
        { use: 'Drink', when: AS_A_BEGINNER, msg: STRANGE_FEELING, what: BEGINNER_LINE },
      ],
      'enlightenment': [
        { use: 'Drink', when: 'cursed', msg: 'You have an uneasy feeling...', what: 'No effect.' },
      ],
      'levitation': [
        { use: 'Drink', when: 'cursed', msg: 'You hit your head on the ceiling.', what: 'Follows the first line. 1 to 10 damage (1 to 6 in a soft helmet, 1 to 3 in a hard one).' },
        { use: 'Drink', when: 'while already levitating', msg: PECULIAR_FEELING, what: 'You levitate longer.' },
      ],
      'speed': [
        { use: 'Drink', when: 'non-cursed', msg: 'Your quickness feels very natural.', what: 'Follows the first line. You are now fast for good.' },
        { use: 'Drink', when: 'while already fast', msg: 'You are suddenly moving faster.' },
        { use: 'Drink', when: 'while already very fast', msg: 'Your legs get new energy.' },
        { use: 'Drink', when: 'non-cursed, with wounded legs', msg: 'Your legs feel better.', what: 'It only heals them.' },
        { use: 'Vapors', msg: 'Your knees seem more flexible now.', what: 'Fast for 1 to 5 turns.' },
      ],
      'acid': [
        { use: 'Drink', when: 'blessed', msg: 'This burns a little!' },
        { use: 'Drink', when: 'cursed', msg: 'This burns a lot!' },
        { use: 'Drink', when: 'with acid resistance', msg: 'This tastes sour.', what: 'No damage.' },
      ],
      'oil': [
        { use: 'Drink', when: 'cursed', msg: 'This tastes like castor oil.', what: 'No effect.' },
        { use: 'Drink', when: 'lit', msg: 'You burn your face.' },
      ],
      'gain ability': [
        { use: 'Drink', msg: 'You feel (smart, wise, agile, tough or charismatic)!' },
        { use: 'Drink', when: 'cursed', msg: 'Ulch! That potion tasted foul!', what: 'No effect.' },
        { use: 'Drink', when: 'with that stat at its highest', msg: 'You\'re already as (strong, smart, wise, agile, tough or charismatic) as you can get.' },
        { use: 'Drink', when: 'with sustain ability', msg: PECULIAR_FEELING, what: 'No effect.' },
        { use: 'Vapors', when: 'cursed', msg: 'Ulch! That potion smells terrible!', what: 'Restore ability prints the same.' },
      ],
      'gain level': [
        { use: 'Drink', when: 'cursed', msg: 'You rise up, through the ceiling!' },
        { use: 'Drink', when: 'cursed, where you cannot rise', msg: 'You have an uneasy feeling.', what: 'No effect.' },
      ],
      'paralysis': [
        { use: 'Drink or vapors', when: 'with free action', msg: 'You stiffen momentarily.' },
        { use: 'Drink', when: 'while levitating', msg: 'You are motionlessly suspended.' },
        { use: 'Drink', when: 'while riding', msg: 'You are frozen in place!' },
        { use: 'Vapors', msg: 'Something seems to be holding you.', what: 'Helpless for 1 to 5 turns. Identifies the potion.' },
      ],
    },
  },

  scroll: {
    src: 'src/read.c seffects() · src/potion.c strange_feeling() · src/wield.c chwepon() · src/do_wear.c disintegrate_arm() · src/detect.c trap_detect() · src/detect.c food_detect() · src/teleport.c scrolltele() · src/teleport.c level_tele() · src/read.c drop_boulder_on_player() · src/read.c do_stinking_cloud()',
    byName: {
      'identify': [
        { use: 'Read', when: 'confused, or cursed with the scroll not yet known', msg: 'You identify this as an identify scroll.', what: 'It identifies nothing else.' },
      ],
      'light': [
        { use: 'Read', when: 'cursed', msg: 'You are surrounded by darkness!' },
        { use: 'Read', when: 'confused', msg: 'Lights appear all around you!', what: 'Tame yellow lights. Black lights if cursed.' },
      ],
      'enchant weapon': [
        { use: 'Read', when: 'blessed', msg: 'Your (weapon) glows blue for a while.', what: '+2 or +3.' },
        { use: 'Read', when: 'cursed', msg: 'Your (weapon) glows black for a moment.', what: '-1.' },
        { use: 'Read', when: 'cursed, with no weapon wielded', msg: 'Your hands itch.' },
        { use: 'Read', when: 'with a weapon above +5', msg: 'Your (weapon) violently glows blue for a while and then evaporates.', what: '2 in 3. The weapon is gone.' },
        { use: 'Read', when: 'cursed, with a weapon below -5', msg: 'Your (weapon) violently glows black for a while and then evaporates.', what: '2 in 3. The weapon is gone.' },
        { use: 'Read', when: 'with a weapon at +9 or more', msg: 'Your (weapon) violently glows blue for a while.', what: 'No change.' },
        { use: 'Read', when: 'when the weapon ends above +5', msg: 'Your (weapon) suddenly vibrates unexpectedly.', what: '1 in 7. Always for elven weapons and artifacts.' },
        { use: 'Read', when: 'confused', msg: 'Your (weapon) is covered by a shimmering golden shield!', what: 'It is now erodeproof.' },
        { use: 'Read', when: 'confused, with a damaged weapon', msg: 'Your (weapon) looks as good as new!' },
        { use: 'Read', when: 'cursed and confused', msg: 'Your (weapon) is covered by a mottled purple glow!', what: 'It is no longer erodeproof.' },
        { use: 'Read', when: 'wielding a worm tooth', msg: 'Your worm tooth is much sharper now.', what: 'It becomes a crysknife.' },
        { use: 'Read', when: AS_A_BEGINNER, msg: STRANGE_FEELING, what: BEGINNER_LINE },
      ],
      'enchant armor': [
        { use: 'Read', when: 'gaining 2 or more', msg: 'Your (armor) glows silver for a while.' },
        { use: 'Read', when: 'cursed', msg: 'Your (armor) glows black for a moment.', what: 'It loses enchantment and becomes cursed.' },
        { use: 'Read', when: 'cursed, losing 2 or more', msg: 'Your (armor) glows black for a while.' },
        { use: 'Read', when: 'with a piece too high to gain', msg: 'Your (armor) violently glows silver for a moment.', what: 'No change.' },
        { use: 'Read', when: 'with a piece above +3 (+5 elven)', msg: 'Your (armor) violently glows silver for a while, then evaporates.', what: 'The piece is gone.' },
        { use: 'Read', when: 'cursed, with a piece below -3 (-5 elven)', msg: 'Your (armor) violently glows black for a while, then evaporates.', what: 'The piece is gone.' },
        { use: 'Read', when: 'when the piece ends above +3 (+5 elven)', msg: 'Your (armor) suddenly vibrates unexpectedly.' },
        { use: 'Read', when: 'wearing dragon scales', msg: 'Your (dragon scales) merges and hardens!', what: 'They become dragon scale mail.' },
        { use: 'Read', when: 'confused', msg: 'Your (armor) is covered by a shimmering golden shield!', what: 'It is now erodeproof.' },
        { use: 'Read', when: 'confused, when the piece is a shield', msg: 'Your (shield) is covered by a shimmering golden layer!', what: 'It is now erodeproof.' },
        { use: 'Read', when: 'cursed and confused', msg: 'Your (armor) is covered by a mottled black glow!', what: 'It is no longer erodeproof.' },
        { use: 'Read', when: AS_A_BEGINNER, msg: STRANGE_FEELING, what: BEGINNER_LINE },
      ],
      'remove curse': [
        { use: 'Read', when: 'confused', msg: 'You feel like you need some help.' },
        { use: 'Read', when: 'cursed', msg: 'The scroll disintegrates.', what: 'Follows the first line. No effect.' },
      ],
      'confuse monster': [
        { use: 'Read', when: 'blessed', msg: 'Your hands glow a brilliant red.' },
        { use: 'Read', when: 'with hands already glowing', msg: 'The red glow of your hands intensifies.' },
        { use: 'Read', when: 'cursed', msg: 'You feel confused.' },
        { use: 'Read', when: 'confused', msg: 'Your hands begin to glow purple.', what: 'You stay confused longer.' },
        { use: 'Read', when: 'blessed and confused', msg: 'A red glow surrounds your head.', what: 'Cures your confusion.' },
      ],
      'destroy armor': [
        { use: 'Read', when: 'blessed or cursed', msg: 'Your (cloak) crumbles and turns to dust!' },
        { use: 'Read', when: 'blessed or cursed', msg: 'Your (armor) turns to dust and falls to the (floor)!' },
        { use: 'Read', when: 'blessed or cursed', msg: 'Your shirt crumbles into tiny threads and falls apart!' },
        { use: 'Read', when: 'blessed or cursed', msg: 'Your (helmet) turns to dust and is blown away!' },
        { use: 'Read', when: 'blessed or cursed', msg: 'Your (gloves) vanish!' },
        { use: 'Read', when: 'blessed or cursed', msg: 'Your (boots) disintegrate!' },
        { use: 'Read', when: 'blessed or cursed', msg: 'Your (shield) crumbles away!' },
        { use: 'Read', when: 'blessed, with two or more pieces worn', msg: 'This is a scroll of destroy armor!', what: 'It then asks which piece.' },
        { use: 'Read', when: 'cursed, on a cursed piece', msg: 'Your (armor) vibrates.', what: '-1 to the piece, and you are stunned.' },
        { use: 'Read', when: 'confused', msg: 'Your (armor) glows purple for a moment.', what: 'It loses its erodeproofing. Cursed: it gains it.' },
        { use: 'Read', when: 'confused, with no armor worn', msg: 'Your bones itch.' },
        { use: 'Read', when: AS_A_BEGINNER, msg: STRANGE_FEELING, what: BEGINNER_LINE },
      ],
      'scare monster': [
        { use: 'Read', when: 'with a monster in view', msg: 'You hear maniacal laughter close by.' },
        { use: 'Read', when: 'cursed or confused', msg: 'You hear sad wailing in the distance.' },
        { use: 'Read', when: 'cursed or confused, with a monster in view', msg: 'You hear sad wailing close by.', what: 'Monsters in view wake and stop fleeing.' },
      ],
      'taming': [
        { use: 'Read', when: 'cursed', msg: 'The neighborhood is unfriendlier.' },
        { use: 'Read', when: 'when only unseen monsters change', msg: 'The neighborhood seems friendlier.' },
        { use: 'Read', when: 'when every monster resists', msg: 'Nothing interesting seems to happen.' },
      ],
      'genocide': [
        { use: 'Read', msg: 'Wiped out all (monsters).' },
        { use: 'Read', when: 'blessed', msg: 'What class of monsters do you want to genocide?' },
        { use: 'Read', when: 'cursed', msg: 'Sent in some (monsters).', what: '4 to 6 of them appear around you.' },
      ],
      'charging': [
        { use: 'Read', when: 'confused', msg: 'You feel charged up!', what: 'Refills your spell power.' },
        { use: 'Read', when: 'cursed and confused', msg: 'You feel discharged.', what: 'Your spell power drops to 0.' },
      ],
      'amnesia': [
        { use: 'Read', msg: 'Who was that Maud person anyway?', what: '1 in 2, in place of the first line.' },
      ],
      'fire': [
        { use: 'Read', when: 'blessed', msg: 'This is a scroll of fire!', what: 'It then asks where to center the explosion.' },
        { use: 'Read', when: 'confused', msg: 'The scroll catches fire and you burn your hands.', what: '1 damage.' },
        { use: 'Read', when: 'confused, with fire resistance', msg: 'Oh, look, what a pretty fire in your hands.' },
      ],
      'earth': [
        { use: 'Read', when: 'blessed', msg: 'The ceiling rumbles around you!' },
        { use: 'Read', when: 'blessed, with no room for a boulder', msg: 'But nothing else happens.' },
        { use: 'Read', when: 'non-blessed', msg: 'You are hit by (a boulder)!' },
        { use: 'Read', when: 'non-blessed, in a hard helmet', msg: 'Fortunately, you are wearing a hard helmet.', what: 'The boulder does 2 damage at most.' },
      ],
      'punishment': [
        { use: 'Read', when: 'blessed or confused', msg: 'You feel guilty.', what: 'No ball and chain.' },
        { use: 'Read', when: 'while already chained', msg: 'Your iron ball gets heavier.' },
      ],
      'stinking cloud': [
        { use: 'Read', msg: 'Where do you want to center the cloud?' },
        { use: 'Read', when: 'with the spot out of reach', msg: 'The scroll crumbles with a whiff of rotten eggs.', what: 'No cloud.' },
      ],
      'teleportation': [
        { use: 'Read', when: 'blessed, or with teleport control', msg: 'Where do you want to be teleported?' },
        { use: 'Read', when: 'cursed or confused, with teleport control', msg: 'To what level do you want to teleport?' },
        { use: 'Read', when: 'on a level that blocks teleporting', msg: 'A mysterious force prevents you from teleporting!' },
        { use: 'Read', when: 'carrying the Amulet, or in the Wizard\'s Tower', msg: 'You feel disoriented for a moment.', what: '1 in 3. You stay where you are.' },
      ],
      'gold detection': [
        { use: 'Read', when: 'with gold only in your pack', msg: 'You feel worried about your future financial situation.' },
        { use: 'Read', when: 'with gold only on your own square', msg: 'You notice some gold between your feet.' },
        { use: 'Read', when: 'cursed', msg: 'You feel very greedy.', what: 'The map shows traps, drawn as gold.' },
        { use: 'Read', when: 'confused', msg: 'You feel entrapped.', what: 'The map shows traps.' },
        { use: 'Read', when: 'cursed or confused, with a trap only on your own square', msg: 'Your toes itch.' },
        { use: 'Read', when: 'cursed or confused, with no traps on the level', msg: 'Your toes stop itching.' },
        { use: 'Read', when: AS_A_BEGINNER, msg: STRANGE_FEELING, what: BEGINNER_LINE },
      ],
      'food detection': [
        { use: 'Read', when: 'blessed', msg: 'Your nose starts to tingle and you smell food.' },
        { use: 'Read', when: 'blessed, with no food on the level', msg: 'Your nose twitches then starts to tingle.' },
        { use: 'Read', when: 'with food only on your own square', msg: 'You smell food nearby.' },
        { use: 'Read', when: 'cursed or confused', msg: 'Your nose tingles and you smell something.', what: 'The map shows potions.' },
        { use: 'Read', when: AS_A_BEGINNER, msg: STRANGE_FEELING, what: BEGINNER_LINE },
      ],
      'magic mapping': [
        { use: 'Read', when: 'cursed', msg: 'Unfortunately, you can\'t grasp the details.', what: 'Follows the first line. The map is garbled.' },
        { use: 'Read', when: 'on a level that cannot be mapped', msg: 'Your mind is filled with crazy lines!', what: 'You are confused.' },
      ],
    },
  },

  wand: {
    src: 'src/zap.c zapyourself() · src/zap.c bhitm() · src/zap.c dobuzz() · src/worn.c mon_adjust_speed() · src/detect.c findit() · src/dig.c zap_dig()',
    byName: {
      'secret door detection': [
        { use: 'Zap', msg: 'You reveal (a secret door)!' },
        { use: 'Zap', when: 'with nothing hidden nearby', msg: 'You don\'t find anything.' },
      ],
      'wishing': [
        { use: 'Zap', when: 'with bad Luck', msg: 'Unfortunately, nothing happens.' },
      ],
      'striking': [
        { use: 'Zap yourself', msg: 'You bash yourself!', what: '2d12 damage.' },
        { use: 'Zap a monster', msg: 'The wand hits (the monster)!' },
        { use: 'Zap a monster', msg: 'The wand misses (the monster).' },
        { use: 'Zap', when: 'at a target with magic resistance', msg: 'Boing!' },
      ],
      'slow monster': [
        { use: 'Zap yourself', when: 'while fast', msg: 'You slow down.' },
        { use: 'Zap a monster', msg: '(The monster) seems to be moving slower.' },
      ],
      'speed monster': [
        { use: 'Zap yourself', msg: 'You are suddenly moving much faster.' },
        { use: 'Zap a monster', msg: '(The monster) is suddenly moving faster.' },
      ],
      'undead turning': [
        { use: 'Zap yourself', msg: 'You shudder in dread.' },
      ],
      'make invisible': [
        { use: 'Zap yourself', msg: 'Gee! All of a sudden, you can\'t see yourself.' },
        { use: 'Zap a monster', msg: '(The monster) vanishes!', what: 'Teleportation prints the same when the monster lands out of sight.' },
        { use: 'Zap a monster', when: 'with see invisible', msg: '(The monster) turns transparent!' },
      ],
      'digging': [
        { use: 'Zap upward', msg: 'You loosen a rock from the ceiling.' },
      ],
      'magic missile': [
        { use: 'Zap yourself', msg: 'Idiot! You\'ve shot yourself!', what: '4d6 damage.' },
        { use: 'Zap yourself', when: 'with magic resistance', msg: 'The missiles bounce!' },
        { use: 'Zap', when: 'at a wall', msg: 'The magic missile bounces!' },
      ],
      'fire': [
        { use: 'Zap yourself', msg: 'You\'ve set yourself afire!', what: '12d6 damage.' },
        { use: 'Zap yourself', when: 'with fire resistance', msg: 'You feel rather warm.' },
        { use: 'Zap', when: 'at a wall', msg: 'The bolt of fire bounces!' },
      ],
      'cold': [
        { use: 'Zap yourself', msg: 'You imitate a popsicle!', what: '12d6 damage.' },
        { use: 'Zap yourself', when: 'with cold resistance', msg: 'You feel a little chill.' },
        { use: 'Zap', when: 'at a wall', msg: 'The bolt of cold bounces!' },
      ],
      'sleep': [
        { use: 'Zap yourself', msg: 'The sleep ray hits you!', what: 'Asleep for 1 to 50 turns.' },
        { use: 'Zap yourself', when: 'with sleep resistance', msg: 'You don\'t feel sleepy!' },
        { use: 'Zap', when: 'at a wall', msg: 'The sleep ray bounces!' },
      ],
      'death': [
        { use: 'Zap yourself', msg: 'You irradiate yourself with pure energy!', what: 'You die.' },
        { use: 'Zap yourself', when: 'in a nonliving or demon form', msg: 'The wand shoots an apparently harmless beam at you.' },
        { use: 'Zap', when: 'at a wall', msg: 'The death ray bounces!' },
      ],
      'lightning': [
        { use: 'Zap yourself', msg: 'You shock yourself!', what: '12d6 damage. The flash blinds you.' },
        { use: 'Zap yourself', when: 'with shock resistance', msg: 'You zap yourself, but seem unharmed.' },
        { use: 'Zap', when: 'at a wall', msg: 'The bolt of lightning bounces!' },
      ],
    },
  },

  ring: {
    src: 'src/do_wear.c Ring_on() · src/do_wear.c toggle_stealth() · src/potion.c self_invis_message() · src/trap.c float_up() · src/do.c dosinkring()',
    byName: {
      'protection': [{ use: 'Drop in a sink', when: 'with a negative ring', msg: 'The sink glows black for a moment.' }],
      'gain strength': [{ use: 'Drop in a sink', when: 'with a negative ring', msg: 'The water flow seems weaker now.' }],
      'gain constitution': [{ use: 'Drop in a sink', when: 'with a negative ring', msg: 'The water flow seems lesser now.' }],
      'increase accuracy': [{ use: 'Drop in a sink', when: 'with a negative ring', msg: 'The water flow misses the drain.' }],
      'increase damage': [{ use: 'Drop in a sink', when: 'with a negative ring', msg: 'The water\'s force seems smaller now.' }],
      'poison resistance': [{ use: 'Drop in a sink', when: 'with a fruit name set', msg: 'You smell rotten (your fruit).' }],
      'polymorph': [{ use: 'Drop in a sink', msg: 'The sink transforms into (an opulent throne, an altar or a grave)!' }],
      'stealth': [{ use: 'Put on', msg: 'You move very quietly.' }],
      'levitation': [{ use: 'Put on', msg: 'You start to float in the air!' }],
      'invisibility': [{ use: 'Put on', msg: 'Gee! All of a sudden, you can\'t see yourself.' }],
      'see invisible': [{ use: 'Put on', when: 'while invisible', msg: 'Suddenly you are transparent, but there!' }],
    },
  },

  amulet: {
    src: 'src/do_wear.c Amulet_on()',
    byName: {
      'amulet of strangulation': [{ use: 'Put on', msg: 'It constricts your throat!' }],
      'amulet of change': [
        { use: 'Put on', msg: 'You are suddenly very feminine!' },
        { use: 'Put on', msg: 'You are suddenly very masculine!' },
        { use: 'Put on', msg: 'The amulet disintegrates!', what: 'Follows either line.' },
      ],
      'amulet of flying': [{ use: 'Put on', msg: 'You are now in flight.' }],
      'amulet of magical breathing': [{ use: 'Put on', when: 'in a poison cloud', msg: 'You are no longer bothered by the poison gas.' }],
    },
  },

  armor: {
    src: 'src/do_wear.c Boots_on() · src/do_wear.c Cloak_on() · src/do_wear.c Helmet_on() · src/do_wear.c toggle_stealth() · src/do_wear.c toggle_displacement() · src/attrib.c uchangealign() · src/trap.c float_up()',
    byName: {
      'speed boots': [
        { use: 'Put on', msg: 'You feel yourself speed up.' },
        { use: 'Put on', when: 'while already fast', msg: 'You feel yourself speed up a bit more.' },
      ],
      'elven boots': [{ use: 'Put on', msg: 'You walk very quietly.' }],
      'levitation boots': [{ use: 'Put on', msg: 'You start to float in the air!' }],
      'elven cloak': [{ use: 'Put on', msg: 'You move very quietly.' }],
      'cloak of displacement': [{ use: 'Put on', msg: 'You feel that monsters have difficulty pinpointing your location.' }],
      'cloak of invisibility': [
        { use: 'Put on', msg: 'Suddenly you cannot see yourself.' },
        { use: 'Put on', when: 'with see invisible', msg: 'Suddenly you can see through yourself.' },
      ],
      'oilskin cloak': [{ use: 'Put on', msg: 'The (cloak) fits very tightly.' }],
      'mummy wrapping': [{ use: 'Put on', when: 'while invisible', msg: 'You can see yourself!' }],
      'helm of opposite alignment': [
        { use: 'Put on', msg: 'Your mind oscillates briefly.', what: 'Your alignment changes.' },
        { use: 'Put on', when: 'non-cursed', msg: 'The (helmet) glows black for a moment.', what: 'It curses itself. The dunce cap prints the same.' },
      ],
      'dunce cap': [
        { use: 'Put on', msg: 'You feel like sitting in a corner.' },
        { use: 'Put on', when: 'with Int below 6', msg: 'You feel giddy.' },
        { use: 'Put on', when: 'non-cursed', msg: 'The (cap) glows black for a moment.', what: 'It curses itself. The helm of opposite alignment prints the same.' },
      ],
    },
  },
};
