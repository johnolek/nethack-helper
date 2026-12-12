export interface ItemNote {
  /** What the item does whatever its curse status */
  effect?: string[];
  cursed?: string[];
  uncursed?: string[];
  blessed?: string[];
  /** Read while confused */
  confused?: string[];
  /** What breaking a wand does */
  broken?: string[];
  /** Its price, look, where it is found and how it shows what it is */
  identifying?: string[];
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
  /** Whether using it identifies it: true, false, or the condition that decides */
  identifiesItself?: boolean | string;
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
      cursed: [
        'Identifies one item.',
        'A type you do not know yet identifies only itself.',
      ],
      uncursed: [
        'Identifies one item.',
        '20% of the time it rolls again. The second roll identifies 1 to 4 items, or the whole pack 20% of the time.',
      ],
      blessed: [
        'Always rolls again. The second roll identifies 1 to 4 items, or the whole pack 20% of the time.',
        'Identifies at least 2 items while your Luck is positive.',
      ],
      confused: ['Identifies only itself.'],
      identifying: ['Most common.', 'Only scroll that costs 20.'],
      src: 'src/read.c seffect_identify()',
    },
    'light': {
      cursed: ['Darkens the area around you.'],
      uncursed: ['Lights the area around you.'],
      blessed: ['Lights the area around you.'],
      confused: ['Creates 3 or 4 tame yellow lights around you. A blessed scroll creates 5 or 6. A cursed scroll creates black lights in their place.'],
      identifying: ['Only scroll that costs 50.'],
      src: 'src/read.c seffect_light() · src/read.c litroom()',
    },
    'enchant weapon': {
      cursed: [
        'Takes 1 away from the enchantment of the weapon you are wielding.',
        'A weapon below -5 evaporates 67% of the time.',
      ],
      uncursed: [
        'Adds 1 to the enchantment of the weapon you are wielding.',
        'At +9 or more it usually adds nothing.',
        'A weapon above +5 evaporates 67% of the time.',
      ],
      blessed: [
        'Adds 1 to 3 to the enchantment of the weapon you are wielding.',
        'It adds less once the weapon is +3 or more.',
        'At +9 or more it usually adds nothing.',
        'A weapon above +5 evaporates 67% of the time.',
      ],
      confused: [
        'Makes the weapon erodeproof and repairs its erosion.',
        'A cursed scroll removes its erodeproofing instead.',
      ],
      src: 'src/read.c seffect_enchant_weapon() · src/wield.c chwepon()',
    },
    'blank paper': {
      effect: [
        'Reading it does nothing.',
        'A magic marker writes a new scroll on it.',
      ],
      identifying: ['Always the unlabeled scroll.'],
      src: 'src/read.c seffect_blank_paper() · src/write.c dowrite()',
    },
    'enchant armor': {
      cursed: [
        'Lowers one worn piece by a roll from 1 up to a limit. The limit is 3 for a piece at +2 or +3, 2 for a piece at +0 or +1, 1 for a piece at -1 or -2 and 0 for a piece at -3 or -4.',
        'The limit is 1 higher for non-magical armor and 1 higher for elven armor or a cornuthaum worn by a Wizard.',
        'The piece is your cloak. Without a cloak it is your body armor, and without either it is your shirt.',
        'A helmet, gloves, boots and a shield then each take its place 25% of the time.',
        'A piece below -3 evaporates 75% of the time at -4 and 80% at -5. Elven armor is safe through -5 and evaporates 83% of the time at -6.',
        'A piece that ends above +3 (+5 for elven) vibrates 14% of the time. Elven armor always does.',
        'Curses the piece.',
      ],
      uncursed: [
        'Adds a roll from 1 up to a limit to one worn piece. The limit is 2 for a piece at +0, 1 for a piece at +1 or +2 and 0 for a piece at +3 or +4.',
        'The limit is 1 higher for non-magical armor and 1 higher for elven armor or a cornuthaum worn by a Wizard.',
        'On a +0 non-magical piece it adds 1 to 3.',
        'Where the limit is 0, a piece at +N still gains 1 one time in N.',
        'The piece is your cloak. Without a cloak it is your body armor, and without either it is your shirt.',
        'A helmet, gloves, boots and a shield then each take its place 25% of the time.',
        'A piece above +3 evaporates 75% of the time at +4 and 80% at +5. Elven armor is safe through +5 and evaporates 83% of the time at +6.',
        'A piece that ends above +3 (+5 for elven) vibrates 14% of the time. Elven armor always does.',
        'Uncurses the piece.',
      ],
      blessed: [
        'Adds a roll from 1 up to a limit to one worn piece. The limit is 3 for a piece at +0, 2 for a piece at +1 or +2 and 1 for a piece at +3 or +4.',
        'Where the limit is 0, a piece at +N still gains 1 one time in N.',
        'The limit is 1 higher for non-magical armor and 1 higher for elven armor or a cornuthaum worn by a Wizard.',
        'The piece is your cloak. Without a cloak it is your body armor, and without either it is your shirt.',
        'A helmet, gloves, boots and a shield then each take its place 25% of the time.',
        'A piece above +3 evaporates 75% of the time at +4 and 80% at +5. Elven armor is safe through +5 and evaporates 83% of the time at +6.',
        'A piece that ends above +3 (+5 for elven) vibrates 14% of the time. Elven armor always does.',
        'Blesses the piece.',
      ],
      confused: [
        'Makes the piece erodeproof and repairs its erosion.',
        'A cursed scroll removes its erodeproofing instead.',
      ],
      src: 'src/read.c seffect_enchant_armor() · src/do_wear.c some_armor()',
    },
    'remove curse': {
      cursed: [
        'Has no effect on your items.',
        'Removes a ball and chain.',
      ],
      uncursed: [
        'Uncurses items you wear or wield, loadstones and a leash in use.',
        'Removes a ball and chain.',
      ],
      blessed: [
        'Uncurses every item you carry.',
        'Removes a ball and chain.',
      ],
      confused: [
        'Blesses or curses each uncursed item it covers 50% of the time.',
        'A cursed scroll has no effect.',
        'A ball and chain stays on.',
      ],
      src: 'src/read.c seffect_remove_curse() · src/mkobj.c blessorcurse()',
    },
    'confuse monster': {
      cursed: ['Confuses you.'],
      uncursed: [
        'Your hands glow red.',
        'Your next 4 or 5 melee hits on a monster not yet confused each try to confuse it.',
        'The monster gets a resistance roll.',
        'Read while polymorphed into something other than @, it confuses you instead.',
      ],
      blessed: [
        'Your hands glow red.',
        'Your next 5 to 12 melee hits on a monster not yet confused each try to confuse it.',
        'The monster gets a resistance roll.',
        'Read while polymorphed into something other than @, it confuses you instead.',
      ],
      confused: [
        'Confuses you for 1 to 100 more turns.',
        'A blessed scroll cures your confusion.',
      ],
      src: 'src/read.c seffect_confuse_monster() · src/uhitm.c nohandglow()',
    },
    'destroy armor': {
      cursed: [
        'Destroys one worn piece.',
        'If that piece is cursed, it lowers its enchantment by 1 and stuns you instead.',
      ],
      uncursed: [
        'Makes 1 to 4 hits on random worn pieces.',
        'Each hit erodes a piece that is not erodeproof by one step.',
        'A hit on a fully eroded piece destroys it.',
      ],
      blessed: [
        'With two or more pieces worn, you choose the piece it destroys.',
        'With one piece worn, it destroys that piece if it is cursed. Otherwise it makes 1 to 4 hits on it.',
        'Each hit erodes a piece that is not erodeproof by one step.',
        'A hit on a fully eroded piece destroys it.',
      ],
      confused: [
        'Removes a piece\'s erodeproofing.',
        'A cursed scroll makes the piece erodeproof.',
      ],
      src: 'src/read.c seffect_destroy_armor() · src/do_wear.c destroy_arm() · src/trap.c erode_obj()',
    },
    'fire': {
      cursed: [
        'Makes a fire explosion centered on you for 1 or 2 damage.',
        'Can burn scrolls and boil potions you carry.',
      ],
      uncursed: [
        'Makes a fire explosion centered on you for 2 or 3 damage.',
        'Can burn scrolls and boil potions you carry.',
      ],
      blessed: [
        'Makes a fire explosion for 15 to 25 damage at a spot you choose.',
        'Can burn scrolls and boil potions you carry.',
      ],
      confused: ['Burns your hands for 1 HP.'],
      src: 'src/read.c seffect_fire() · src/explode.c explode()',
    },
    'food detection': {
      cursed: ['Shows potions on the level.'],
      uncursed: ['Shows food on the level.'],
      blessed: [
        'Shows food on the level.',
        'Makes the game warn you before you next eat something harmful.',
      ],
      confused: [
        'Shows potions instead of food.',
        'A blessed scroll still makes the game warn you before you next eat something harmful.',
      ],
      src: 'src/read.c seffect_food_detection() · src/detect.c food_detect()',
    },
    'gold detection': {
      cursed: [
        'Shows traps on the level.',
        'Draws the traps as gold.',
      ],
      uncursed: ['Shows gold on the level.'],
      blessed: [
        'Shows gold on the level.',
        'Also shows items made of gold.',
      ],
      confused: [
        'Shows traps instead of gold.',
        'A cursed scroll draws the traps as gold.',
      ],
      src: 'src/read.c seffect_gold_detection() · src/detect.c gold_detect() · src/detect.c trap_detect()',
    },
    'magic mapping': {
      cursed: [
        'Gives a garbled map of the level.',
        'On a level that cannot be mapped, reading it confuses you.',
      ],
      uncursed: [
        'Maps the level, including secret corridors.',
        'On a level that cannot be mapped, reading it confuses you.',
      ],
      blessed: [
        'Maps the level, including secret corridors.',
        'Turns secret doors into doors.',
        'On a level that cannot be mapped, reading it confuses you.',
      ],
      confused: ['Gives a garbled map of the level.'],
      src: 'src/read.c seffect_magic_mapping()',
    },
    'scare monster': {
      cursed: [
        'While it lies on the floor, most monsters will not move onto its square or attack you in melee there.',
        'It does not scare humans (@), unique monsters, lawful minions, Angels, the Riders, or shopkeepers and priests inside their own shop or temple.',
        'Picking it up turns it to dust.',
        'Reading it wakes the monsters you can see and stops them fleeing.',
      ],
      uncursed: [
        'While it lies on the floor, most monsters will not move onto its square or attack you in melee there.',
        'It does not scare humans (@), unique monsters, lawful minions, Angels, the Riders, or shopkeepers and priests inside their own shop or temple.',
        'It survives the first time you pick it up and turns to dust the next time.',
        'Reading it makes the monsters you can see flee unless they resist.',
      ],
      blessed: [
        'While it lies on the floor, most monsters will not move onto its square or attack you in melee there.',
        'It does not scare humans (@), unique monsters, lawful minions, Angels, the Riders, or shopkeepers and priests inside their own shop or temple.',
        'Picking it up makes it uncursed.',
        'Reading it makes the monsters you can see flee unless they resist.',
      ],
      confused: ['Wakes the monsters you can see and stops them fleeing.'],
      src: 'src/monmove.c onscary() · src/pickup.c pickup_object() · src/read.c seffect_scare_monster()',
    },
    'teleportation': {
      cursed: ['Sends you to another level.'],
      uncursed: [
        'Teleports you to a random spot on the level.',
        'With teleport control, you choose the spot.',
      ],
      blessed: ['Teleports you to a spot you choose on the level.'],
      confused: ['Sends you to another level.'],
      src: 'src/read.c seffect_teleportation() · src/teleport.c scrolltele()',
    },
    'amnesia': {
      cursed: [
        'You may forget some or all of your spells.',
        '1 to 5 of your advanced skills drop a level.',
        'Your map and discoveries are not touched.',
      ],
      uncursed: [
        'You may forget some or all of your spells.',
        '1 to 5 of your advanced skills drop a level.',
        'Your map and discoveries are not touched.',
      ],
      blessed: [
        'Your spells are not touched.',
        '1 to 3 of your advanced skills drop a level.',
        'Your map and discoveries are not touched.',
      ],
      confused: ['An uncursed or cursed scroll takes the worse of two rolls for the spells you forget.'],
      src: 'src/read.c forget() · src/spell.c losespells() · src/weapon.c drain_weapon_skill()',
    },
    'create monster': {
      cursed: [
        'Creates 13 monsters.',
        '1.4% of the time it creates another 1 to 4.',
      ],
      uncursed: [
        'Creates one monster next to you.',
        '1.4% of the time it creates another 1 to 4.',
      ],
      blessed: ['Creates exactly one monster next to you.'],
      confused: [
        'Creates 13 acid blobs.',
        '1.4% of the time an uncursed or cursed scroll creates another 1 to 4.',
      ],
      src: 'src/read.c seffect_create_monster()',
    },
    'earth': {
      cursed: [
        'Drops one boulder on your head.',
        'It needs a ceiling.',
        'Reading it in Sokoban costs 1 Luck.',
      ],
      uncursed: [
        'Drops boulders on the eight squares around you.',
        'It also drops one on your head.',
        'It needs a ceiling.',
        'Reading it in Sokoban costs 1 Luck.',
      ],
      blessed: [
        'Drops boulders on the eight squares around you.',
        'It needs a ceiling.',
        'Reading it in Sokoban costs 1 Luck.',
      ],
      confused: ['Drops 2 to 6 rocks in place of each boulder.'],
      src: 'src/read.c seffect_earth() · src/read.c drop_boulder_on_player() · src/trap.c sokoban_guilt()',
    },
    'taming': {
      cursed: ['Angers each monster next to you.'],
      uncursed: ['Tames each monster next to you that fails a resistance roll.'],
      blessed: ['Tames each monster next to you that fails a resistance roll.'],
      confused: [
        'Reaches 5 squares in every direction.',
        'Tames each monster it reaches that fails a resistance roll. A cursed scroll angers them instead.',
      ],
      src: 'src/read.c seffect_taming() · src/read.c maybe_tame()',
    },
    'charging': {
      cursed: ['Asks for a wand, tool or ring and drains it.'],
      uncursed: [
        'Asks for a wand, tool or ring and recharges it.',
        'Raises a wand to a random number of charges from 1 up to a cap of 4 to 8, or 11 to 15 for a wand that takes no direction.',
      ],
      blessed: [
        'Asks for a wand, tool or ring and recharges it.',
        'Raises a wand to 4 to 8 charges, or 11 to 15 for a wand that takes no direction.',
      ],
      confused: [
        'Refills your energy.',
        'The refill adds 4d4. A blessed scroll adds 6d4.',
        'If that passes your maximum, the maximum rises to match.',
        'A cursed scroll drains your energy to 0 instead.',
      ],
      src: 'src/read.c seffect_charging() · src/read.c recharge()',
    },
    'genocide': {
      cursed: ['Creates 4 to 6 of the monster you name around you.'],
      uncursed: ['Wipes out one species you name.'],
      blessed: ['Wipes out a whole monster class (one letter).'],
      confused: [
        'An uncursed scroll wipes out your own kind and kills you.',
        'A cursed scroll creates 4 to 6 of your own kind around you.',
        'A blessed scroll still wipes out a whole monster class.',
      ],
      src: 'src/read.c seffect_genocide() · src/read.c do_genocide()',
    },
    'punishment': {
      cursed: [
        'Chains a heavy iron ball to your leg.',
        'If you are already chained, the ball gets heavier. It gains twice the weight an uncursed scroll adds.',
      ],
      uncursed: [
        'Chains a heavy iron ball to your leg.',
        'If you are already chained, the ball gets heavier.',
      ],
      blessed: ['You only feel guilty.'],
      confused: ['You only feel guilty.'],
      src: 'src/read.c seffect_punishment() · src/read.c punish()',
    },
    'stinking cloud': {
      cursed: [
        'Asks where to put a poison cloud.',
        'The cloud covers up to 5 squares.',
        'Each turn inside costs 6 to 9 HP unless you resist poison.',
      ],
      uncursed: [
        'Asks where to put a poison cloud.',
        'The cloud covers up to 15 squares.',
        'Each turn inside costs 6 to 13 HP unless you resist poison.',
      ],
      blessed: [
        'Asks where to put a poison cloud.',
        'The cloud covers up to 25 squares.',
        'Each turn inside costs 6 to 17 HP unless you resist poison.',
      ],
      identifying: ['Identifies itself when read.'],
      src: 'src/read.c seffect_stinking_cloud() · src/read.c do_stinking_cloud() · src/region.c inside_gas_cloud()',
    }
  },

  potion: {
    'water': {
      cursed: [
        'Dipping an item into it unblesses a blessed item and curses an uncursed one.',
        'Drinking it turns a lycanthrope into the animal.',
        'Drinking it while lawful does 2d6 damage.',
        'Drinking it while chaotic, undead or a demon heals 2d6 HP.',
      ],
      uncursed: [
        'Dipping an item into it gets the item wet.',
        'Drinking it gives 1 to 10 nutrition.',
      ],
      blessed: [
        'Dipping an item into it uncurses a cursed item and blesses an uncursed one.',
        'Drinking it cures sickness and lycanthropy.',
        'Drinking it while chaotic, undead or a demon cures only lycanthropy and does 2d6 damage.',
      ],
      identifying: [
        'Always the clear potion.',
        'Blessed water is called holy water.',
        'Cursed water is called unholy water.',
      ],
      src: 'src/potion.c H2Opotion_dip() · src/potion.c peffect_water()',
    },
    'healing': {
      cursed: ['Heals 8+2d4 HP.'],
      uncursed: [
        'Heals 8+4d4 HP.',
        'Healing past your maximum raises the maximum by 1.',
        'Cures blindness.',
      ],
      blessed: [
        'Heals 8+6d4 HP.',
        'Healing past your maximum raises the maximum by 1.',
        'Cures blindness and sickness.',
      ],
      src: 'src/potion.c peffect_healing() · src/potion.c healup()',
    },
    'booze': {
      cursed: [
        'Confuses you for 2d8 turns when Satiated, plus 1d8 for each hunger state below that.',
        'Heals 1 HP if it is not diluted.',
        'Gives a little nutrition.',
        'Makes you pass out for 1 to 15 turns.',
      ],
      uncursed: [
        'Confuses you for 2d8 turns when Satiated, plus 1d8 for each hunger state below that.',
        'Heals 1 HP if it is not diluted.',
        'Gives a little nutrition.',
      ],
      blessed: [
        'Does not confuse you.',
        'Heals 1 HP if it is not diluted.',
        'Gives a little nutrition.',
      ],
      src: 'src/potion.c peffect_booze()',
    },
    'fruit juice': {
      cursed: ['Gives 10 nutrition.'],
      uncursed: ['Gives 20 nutrition.'],
      blessed: ['Gives 30 nutrition.'],
      identifying: ['Shares its "This tastes like" message with see invisible.'],
      src: 'src/potion.c peffect_see_invisible()',
    },
    'see invisible': {
      cursed: ['Gives see invisible for 750 to 849 turns.'],
      uncursed: [
        'Gives see invisible for 750 to 849 turns.',
        'Cures blindness.',
      ],
      blessed: [
        'Gives see invisible for 750 to 849 turns.',
        '10% of the time it makes it permanent.',
        'The chance is higher if you are invisible or already see invisible.',
        'Cures blindness.',
      ],
      src: 'src/potion.c peffect_see_invisible()',
    },
    'sickness': {
      cursed: [
        'Lowers a random stat by 3 to 6.',
        'Costs 1d10+5 HP.',
        'With poison resistance it costs 1 stat point and 1 or 2 HP.',
        'Healers are unaffected.',
        'Dipping darts, arrows and other poisonable weapons into it poisons them.',
      ],
      uncursed: [
        'Lowers a random stat by 3 to 6.',
        'Costs 1d10 HP.',
        'With poison resistance it costs 1 stat point and 1 or 2 HP.',
        'Healers are unaffected.',
        'Dipping darts, arrows and other poisonable weapons into it poisons them.',
      ],
      blessed: [
        'Costs 1 HP.',
        'Healers are unaffected.',
        'Dipping darts, arrows and other poisonable weapons into it poisons them.',
      ],
      src: 'src/potion.c peffect_sickness() · src/potion.c potion_dip()',
    },
    'confusion': {
      cursed: ['Confuses you for 24 to 30 turns.'],
      uncursed: ['Confuses you for 16 to 22 turns.'],
      blessed: ['Confuses you for 8 to 14 turns.'],
      src: 'src/potion.c peffect_confusion()',
    },
    'extra healing': {
      cursed: [
        'Heals 16+2d8 HP.',
        'Cures blindness and hallucination.',
      ],
      uncursed: [
        'Heals 16+4d8 HP.',
        'Healing past your maximum raises the maximum by 2.',
        'Cures blindness, hallucination and sickness.',
      ],
      blessed: [
        'Heals 16+6d8 HP.',
        'Healing past your maximum raises the maximum by 5.',
        'Cures blindness, hallucination and sickness.',
        'Heals wounded legs.',
      ],
      src: 'src/potion.c peffect_extra_healing() · src/potion.c healup()',
    },
    'hallucination': {
      cursed: ['You see random monsters and items for 900 to 1099 turns.'],
      uncursed: [
        'You see random monsters and items for 600 to 799 turns.',
        'Shows the enlightenment screen 17% of the time.',
      ],
      blessed: [
        'You see random monsters and items for 300 to 499 turns.',
        'Shows the enlightenment screen 44% of the time.',
      ],
      src: 'src/potion.c peffect_hallucination()',
    },
    'restore ability': {
      cursed: ['Has no effect.'],
      uncursed: [
        'Restores one drained stat.',
        'Restores one lost experience level.',
      ],
      blessed: [
        'Restores all drained stats.',
        'Restores all lost experience levels.',
      ],
      src: 'src/potion.c peffect_restore_ability()',
    },
    'sleeping': {
      cursed: [
        'You fall asleep for 37 to 46 turns.',
        'With sleep resistance or free action you only yawn.',
      ],
      uncursed: [
        'You fall asleep for 25 to 34 turns.',
        'With sleep resistance or free action you only yawn.',
      ],
      blessed: [
        'You fall asleep for 13 to 22 turns.',
        'With sleep resistance or free action you only yawn.',
      ],
      src: 'src/potion.c peffect_sleeping()',
    },
    'blindness': {
      cursed: ['Blinds you for 375 to 574 turns.'],
      uncursed: ['Blinds you for 250 to 449 turns.'],
      blessed: ['Blinds you for 125 to 324 turns.'],
      src: 'src/potion.c peffect_blindness()',
    },
    'gain energy': {
      cursed: [
        'Lowers maximum energy by 1d6.',
        'Lowers current energy by three times that.',
      ],
      uncursed: [
        'Raises maximum energy by 2d6.',
        'Raises current energy by three times that.',
      ],
      blessed: [
        'Raises maximum energy by 3d6.',
        'Raises current energy by three times that.',
      ],
      src: 'src/potion.c peffect_gain_energy()',
    },
    'invisibility': {
      cursed: [
        'Makes you invisible for 9d100+100 turns.',
        'Aggravates monsters and removes permanent invisibility.',
        'A shopkeeper blocks the door to an invisible customer.',
      ],
      uncursed: [
        'Makes you invisible for 6d100+100 turns.',
        'A shopkeeper blocks the door to an invisible customer.',
      ],
      blessed: [
        'Makes you invisible for 3d100+100 turns.',
        '3.3% of the time it makes it permanent. The chance is 6.7% if a potion or intrinsic already makes you invisible.',
        'A shopkeeper blocks the door to an invisible customer.',
      ],
      src: 'src/potion.c peffect_invisibility() · src/shk.c u_entered_shop()',
    },
    'monster detection': {
      cursed: [
        'Shows the monsters on the level.',
        'Wakes sleeping and paralyzed monsters.',
      ],
      uncursed: ['Shows the monsters on the level.'],
      blessed: [
        'Shows the monsters on the level.',
        'You keep sensing them for 100 to 199 turns.',
      ],
      src: 'src/potion.c peffect_monster_detection() · src/detect.c monster_detect()',
    },
    'object detection': {
      cursed: [
        'Shows the objects on the level.',
        'Shows mimics posing as objects.',
      ],
      uncursed: ['Shows the objects on the level.'],
      blessed: [
        'Shows the objects on the level.',
        'Shows each object as if you had seen it up close.',
      ],
      src: 'src/potion.c peffect_object_detection() · src/detect.c object_detect()',
    },
    'enlightenment': {
      cursed: ['Has no effect.'],
      uncursed: ['Shows your intrinsics, Luck and alignment standing.'],
      blessed: [
        'Shows your intrinsics, Luck and alignment standing.',
        'Raises Intelligence and Wisdom by 1.',
      ],
      src: 'src/potion.c peffect_enlightenment()',
    },
    'full healing': {
      cursed: [
        'Heals 400 HP.',
        'Cures blindness and hallucination.',
      ],
      uncursed: [
        'Heals 400 HP.',
        'Healing past your maximum raises the maximum by 4.',
        'Cures blindness, hallucination and sickness.',
        'Heals wounded legs.',
      ],
      blessed: [
        'Heals 400 HP.',
        'Healing past your maximum raises the maximum by 8.',
        'Restores one lost experience level.',
        'Cures blindness, hallucination and sickness.',
        'Heals wounded legs.',
      ],
      src: 'src/potion.c peffect_full_healing() · src/potion.c healup()',
    },
    'levitation': {
      cursed: [
        'You float. You cannot reach the floor or go down stairs.',
        'Drunk on up stairs, it takes you up them.',
        'Drunk anywhere else, it makes you hit your head on the ceiling.',
        'You come down on the next turn.',
      ],
      uncursed: [
        'You float. You cannot reach the floor or go down stairs.',
        'Lasts 11 to 150 turns.',
      ],
      blessed: [
        'You float. You cannot reach the floor or go down stairs.',
        'Lasts 251 to 300 turns.',
        'Pressing > ends it early.',
      ],
      src: 'src/potion.c peffect_levitation() · src/do.c dodown() · src/engrave.c can_reach_floor()',
    },
    'polymorph': {
      cursed: [
        'Turns you into a random monster.',
        'Armor that does not fit the new form can break or fall off.',
      ],
      uncursed: [
        'Turns you into a random monster.',
        'Armor that does not fit the new form can break or fall off.',
      ],
      blessed: [
        'Drunk in your own form, it lets you choose the monster.',
        'That form lasts 10 to 24 turns at most.',
        'You get no choice while you wear dragon scales or dragon scale mail, or are a lycanthrope.',
        'Drunk while polymorphed, it turns you into a random monster.',
        'Armor that does not fit the new form can break or fall off.',
      ],
      src: 'src/potion.c peffect_polymorph() · src/polyself.c polyself() · src/polyself.c break_armor()',
    },
    'speed': {
      cursed: ['Makes you very fast for 40 to 49 turns.'],
      uncursed: [
        'Makes you very fast for 100 to 109 turns.',
        'Gives intrinsic speed for good ("Your quickness feels very natural.").',
        'Drunk with wounded legs, it only heals them.',
      ],
      blessed: [
        'Makes you very fast for 160 to 169 turns.',
        'Gives intrinsic speed for good ("Your quickness feels very natural.").',
        'Drunk with wounded legs, it only heals them.',
      ],
      src: 'src/potion.c peffect_speed() · src/potion.c speed_up()',
    },
    'acid': {
      cursed: [
        'Does 2d8 damage unless you resist acid.',
        'Cures stoning.',
        'A potion of acid that gets wet explodes.',
      ],
      uncursed: [
        'Does 1d8 damage unless you resist acid.',
        'Cures stoning.',
        'A potion of acid that gets wet explodes.',
      ],
      blessed: [
        'Does 1d4 damage unless you resist acid.',
        'Cures stoning.',
        'A potion of acid that gets wet explodes.',
      ],
      src: 'src/potion.c peffect_acid() · src/trap.c water_damage()',
    },
    'oil': {
      cursed: [
        'Drinking it unlit does nothing.',
        'Drinking it lit burns your face for 4d4.',
        'Fire resistance without cold resistance cuts that to 2d4.',
        'Applying it lights it.',
        'Dipping an item into it spills the oil and makes your fingers slippery.',
      ],
      uncursed: [
        'Drinking it unlit does nothing.',
        'Drinking it lit burns your face for 4d4.',
        'Fire resistance without cold resistance cuts that to 2d4.',
        'Applying it lights it.',
        'Dipping an oil lamp into it refills the lamp.',
      ],
      blessed: [
        'Drinking it unlit does nothing.',
        'Drinking it lit burns your face for 4d4.',
        'Fire resistance without cold resistance cuts that to 2d4.',
        'Applying it lights it.',
        'Dipping an oil lamp into it refills the lamp.',
      ],
      src: 'src/potion.c peffect_oil() · src/apply.c light_cocktail() · src/potion.c potion_dip()',
    },
    'gain ability': {
      cursed: ['Has no effect.'],
      uncursed: ['Raises one random stat by 1.'],
      blessed: ['Raises all six stats by 1.'],
      src: 'src/potion.c peffect_gain_ability()',
    },
    'gain level': {
      cursed: ['You rise through the ceiling to the level above.'],
      uncursed: ['You gain an experience level.'],
      blessed: [
        'You gain an experience level.',
        'You start partway into the new level.',
      ],
      src: 'src/potion.c peffect_gain_level()',
    },
    'paralysis': {
      cursed: [
        'You cannot move for 37 to 46 turns.',
        'Free action protects you.',
      ],
      uncursed: [
        'You cannot move for 25 to 34 turns.',
        'Free action protects you.',
      ],
      blessed: [
        'You cannot move for 13 to 22 turns.',
        'Free action protects you.',
      ],
      src: 'src/potion.c peffect_paralysis()',
    }
  },

  ring: {
    'adornment': {
      effect: ['Changes Charisma by its enchantment.'],
      src: 'src/do_wear.c Ring_on()',
    },
    'hunger': {
      effect: ['Burns about 1 extra nutrition every 2 turns.'],
      identifying: ['Generated cursed 90% of the time.'],
      src: 'src/eat.c gethungry() · src/mkobj.c mksobj_init()',
    },
    'protection': {
      effect: ['Changes AC by its enchantment.'],
      src: 'src/do_wear.c find_ac()',
    },
    'protection from shape changers': {
      effect: [
        'Shapeshifters return to their own form and stay in it.',
        'Were-creatures return to human form.',
        'Hidden mimics are revealed.',
      ],
      src: 'src/mon.c normal_shape()',
    },
    'stealth': {
      effect: [
        'Sleeping monsters near you do not wake from your movement.',
        'An ettin still wakes 10% of the time.',
      ],
      src: 'src/monmove.c disturb()',
    },
    'sustain ability': {
      effect: ['Your stats cannot go up or down.'],
      src: 'src/attrib.c adjattrib()',
    },
    'warning': {
      effect: ['Shows unseen hostile monsters near you as numbers.'],
      src: 'src/display.c display_warning()',
    },
    'aggravate monster': {
      effect: [
        'Sleeping monsters in line of sight within 10 squares wake up, unless you have stealth.',
        'Pets left behind lose tameness faster.',
      ],
      identifying: ['Generated cursed 90% of the time.'],
      src: 'src/monmove.c disturb() · src/dog.c Aggravate_monster || Conflict · src/mkobj.c mksobj_init()',
    },
    'cold resistance': {
      effect: [
        'Cold resistance while worn.',
        'While worn, cold destroys carried potions only 1% of the time.',
      ],
      src: 'src/zap.c u_adtyp_resistance_obj()',
    },
    'gain constitution': {
      effect: ['Changes Constitution by its enchantment.'],
      src: 'src/do_wear.c Ring_on()',
    },
    'gain strength': {
      effect: ['Changes Strength by its enchantment.'],
      src: 'src/do_wear.c Ring_on()',
    },
    'increase accuracy': {
      effect: ['Changes your to-hit by its enchantment.'],
      src: 'src/do_wear.c Ring_on()',
    },
    'increase damage': {
      effect: ['Changes your damage by its enchantment.'],
      src: 'src/do_wear.c Ring_on()',
    },
    'invisibility': {
      effect: [
        'Invisible while worn.',
        'A shopkeeper blocks the door to an invisible customer.',
      ],
      src: 'src/shk.c u_entered_shop()',
    },
    'poison resistance': {
      effect: ['Poison resistance while worn.'],
    },
    'see invisible': {
      effect: ['See invisible while worn.'],
    },
    'shock resistance': {
      effect: [
        'Shock resistance while worn.',
        'While worn, lightning destroys carried rings and wands only 1% of the time.',
      ],
      src: 'src/zap.c u_adtyp_resistance_obj()',
    },
    'fire resistance': {
      effect: [
        'Fire resistance while worn.',
        'While worn, fire destroys carried scrolls, potions and spellbooks only 1% of the time.',
      ],
      src: 'src/zap.c u_adtyp_resistance_obj()',
    },
    'free action': {
      effect: [
        'Blocks paralysis from monster attacks, gazes, traps and potions.',
        'Blocks the potion of sleeping.',
        'Blocks monster stun and paralysis spells.',
      ],
      src: 'src/uhitm.c passive() · src/potion.c peffect_paralysis() · src/mcastu.c mcast_paralyze()',
    },
    'levitation': {
      effect: [
        'You float while it is worn. You cannot reach the floor or go down stairs.',
        'A cursed ring cannot be taken off.',
      ],
      src: 'src/do.c dodown() · src/engrave.c can_reach_floor()',
    },
    'regeneration': {
      effect: [
        'Heals 1 extra HP every turn.',
        'Burns about 1 extra nutrition every 2 turns.',
      ],
      src: 'src/allmain.c regen_hp() · src/eat.c gethungry()',
    },
    'searching': {
      effect: ['Searches the squares around you every turn.'],
      src: 'src/allmain.c Searching && · src/detect.c dosearch0()',
    },
    'slow digestion': {
      effect: [
        'Stops the normal 1 nutrition per turn.',
        'Worn rings and amulets still burn a little.',
      ],
      src: 'src/eat.c gethungry()',
    },
    'teleportation': {
      effect: [
        'Teleports you at random on about 1.2% of turns.',
        'With teleport control you choose where each one lands.',
      ],
      identifying: ['Generated cursed 90% of the time.'],
      src: 'src/allmain.c Teleportation && !rn2(85) · src/mkobj.c mksobj_init()',
    },
    'conflict': {
      effect: [
        'Monsters that can see you and fail a resistance roll attack whatever is next to them.',
        'Your pets can attack you.',
        'Burns about 1 extra nutrition every 2 turns.',
      ],
      src: 'src/mon.c Conflict && !mtmp->iswiz && m_canseeu(mtmp) · src/dogmove.c dog_move() · src/eat.c gethungry()',
    },
    'polymorph': {
      effect: ['Polymorphs you at random on 1% of turns.'],
      identifying: ['Generated cursed 90% of the time.'],
      src: 'src/allmain.c Polymorph && !rn2(100) · src/mkobj.c mksobj_init()',
    },
    'polymorph control': {
      effect: ['You choose what you polymorph into.'],
    },
    'teleport control': {
      effect: ['You choose where teleports land.'],
      src: 'src/teleport.c scrolltele()',
    }
  },

  wand: {
    'light': {
      effect: ['Lights the area around you.'],
      broken: ['Explodes for up to 4 damage per charge, lights the area and can blind you.'],
      src: 'src/zap.c zapnodir() · src/read.c litroom() · src/apply.c do_break_wand()',
    },
    'nothing': {
      effect: ['Does nothing.'],
      broken: ['Does nothing.'],
      src: 'src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'secret door detection': {
      effect: ['Reveals secret doors, secret corridors and traps near you.'],
      broken: ['Does nothing.'],
      src: 'src/zap.c zapnodir() · src/detect.c findit() · src/apply.c do_break_wand()',
    },
    'enlightenment': {
      effect: ['Shows your intrinsics, Luck and alignment standing.'],
      broken: ['Does nothing.'],
      src: 'src/zap.c zapnodir() · src/apply.c do_break_wand()',
    },
    'create monster': {
      effect: [
        'Creates one monster.',
        '4.3% of the time it creates 2 to 8.',
      ],
      broken: ['Explodes for up to 4 damage per charge and creates 9 monsters around you.'],
      src: 'src/zap.c zapnodir() · src/apply.c do_break_wand()',
    },
    'stasis': {
      effect: [
        'For 10 to 30 turns nobody on the level, you or monsters, can teleport.',
        'Magic whistles do not work for those turns.',
      ],
      broken: ['Does nothing.'],
      identifying: [
        'New in 5.0.',
        'Zapping it gives no message.',
      ],
      src: 'src/zap.c zapnodir() · src/teleport.c noteleport_level() · src/apply.c do_break_wand()',
    },
    'striking': {
      effect: [
        'Hits with a force bolt for 2d12 damage.',
        'Magic-resistant monsters take none.',
        'Breaks boulders and statues.',
        'Breaking a boulder in Sokoban costs 1 Luck.',
        'Zapped up, it drops a rock on your head 67% of the time.',
      ],
      broken: ['Releases a wall of force that hits you for 1d6 per charge plus 1d6, and hits everything next to you.'],
      src: 'src/zap.c bhitm() · src/zap.c bhito() · src/zap.c fracture_rock() · src/trap.c sokoban_guilt() · src/zap.c zap_updown() · src/apply.c do_break_wand()',
    },
    'make invisible': {
      effect: [
        'Makes a monster invisible for good.',
        'Zapped at yourself, it makes you invisible for 31 to 45 turns.',
        'A shopkeeper blocks the door to an invisible customer.',
      ],
      broken: ['Explodes for up to 4 damage per charge, then makes you and every monster next to you invisible.'],
      src: 'src/zap.c bhitm() · src/zap.c zapyourself() · src/shk.c u_entered_shop() · src/apply.c do_break_wand()',
    },
    'slow monster': {
      effect: [
        'Slows a monster that fails a resistance roll.',
        'Zapped at yourself, it takes away your speed.',
      ],
      broken: ['Explodes for up to 4 damage per charge, then slows you and every monster next to you.'],
      src: 'src/zap.c bhitm() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'speed monster': {
      effect: [
        'Speeds up a monster that fails a resistance roll.',
        'Zapped at yourself, it makes you very fast for 50 to 74 turns.',
        'Does not give intrinsic speed.',
      ],
      broken: ['Explodes for up to 4 damage per charge, then speeds up you and every monster next to you.'],
      src: 'src/zap.c bhitm() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'undead turning': {
      effect: [
        'Does 1d8 damage to undead.',
        'Undead flee unless they resist.',
        'Revives corpses it hits.',
      ],
      broken: ['Explodes for up to 4 damage per charge, then hits every monster and corpse next to you.'],
      src: 'src/zap.c bhitm() · src/zap.c bhito() · src/apply.c do_break_wand()',
    },
    'opening': {
      effect: [
        'Unlocks doors and boxes.',
        'Zapped at yourself, it frees you from a monster holding you, a ball and chain and holding traps.',
      ],
      broken: ['Frees you from a monster holding you and does nothing else.'],
      src: 'src/lock.c doorlock() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'locking': {
      effect: [
        'Locks doors and boxes.',
        'Zapped down, it turns a hole into a trap door.',
      ],
      broken: ['Does nothing.'],
      src: 'src/lock.c doorlock() · src/zap.c zap_updown() · src/apply.c do_break_wand()',
    },
    'probing': {
      effect: [
        'Shows a monster\'s inventory and status.',
        'Shows what is inside a box without opening it.',
      ],
      broken: ['Does nothing.'],
      src: 'src/zap.c bhitm() · src/zap.c bhito() · src/apply.c do_break_wand()',
    },
    'digging': {
      effect: [
        'Zapped down (>), it digs a hole you fall through to the next level, where the floor can be dug.',
        'Zapped sideways, it digs through walls and rock.',
      ],
      broken: ['Explodes for up to 4 damage per charge and digs a pit or a hole under you and on every square next to you.'],
      src: 'src/dig.c zap_dig() · src/dungeon.c Can_dig_down() · src/apply.c do_break_wand()',
    },
    'magic missile': {
      effect: [
        'Fires a ray for 2d6 damage.',
        'Zapped at yourself, it does 4d6 damage.',
      ],
      broken: ['Explodes for 4 damage per charge.'],
      src: 'src/zap.c weffects() · src/zap.c zhitm() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'fire': {
      effect: [
        'Fires a ray for 6d6 fire damage.',
        'Engraving with it burns the text into the floor.',
        'Burned text does not smudge, except on ice.',
        'Zapped at yourself, it does 12d6 damage and burns your armor and pack.',
      ],
      broken: ['Makes a fiery explosion for 8 damage per charge.'],
      src: 'src/zap.c zhitm() · src/engrave.c wipe_engr_at() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'cold': {
      effect: [
        'Fires a ray for 6d6 cold damage.',
        'Freezes water it crosses.',
        'Zapped at yourself, it does 12d6 damage.',
      ],
      broken: ['Makes a frosty explosion for 8 damage per charge.'],
      src: 'src/zap.c zhitm() · src/zap.c zap_over_floor() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'sleep': {
      effect: [
        'Fires a ray. Monsters it hits sleep for 6d25 turns unless they resist.',
        'If it hits you, you sleep for 1 to 50 turns unless you resist sleep.',
      ],
      broken: ['Explodes for up to 4 damage per charge, then puts you and every monster next to you to sleep.'],
      src: 'src/zap.c zhitm() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'lightning': {
      effect: [
        'Fires a ray for 6d6 shock damage.',
        'A lightning ray that reaches your square blinds you, hit or miss.',
        'Zapped at yourself, it does 12d6 damage and the flash blinds you.',
      ],
      broken: ['Explodes for 16 damage per charge.'],
      src: 'src/zap.c zhitm() · src/zap.c dobuzz() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'polymorph': {
      effect: [
        'Turns a monster into a random monster.',
        'Turns objects into random objects of the same class.',
        'Magic-resistant monsters are unaffected.',
        'Polymorphing a boulder in Sokoban costs 1 Luck.',
        'Zapped at yourself, it polymorphs you.',
      ],
      broken: ['Explodes for up to 4 damage per charge, then polymorphs you, every monster next to you and the items under them.'],
      src: 'src/zap.c bhitm() · src/zap.c poly_obj() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'cancellation': {
      effect: [
        'Cancels a monster, which removes its special attacks.',
        'A charged wand of cancellation put into a bag of holding makes the bag explode.',
        'Zapped at yourself, it cancels everything you carry.',
      ],
      broken: ['Explodes for up to 4 damage per charge, then cancels you, every monster next to you and the items under them.'],
      src: 'src/zap.c cancel_monst() · src/pickup.c mbag_explodes() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'teleportation': {
      effect: [
        'Zapped at a monster, it teleports the monster elsewhere on the level.',
        'Zapped at yourself, it teleports you.',
      ],
      broken: ['Explodes for up to 4 damage per charge, then teleports you, every monster next to you and the items under them.'],
      src: 'src/zap.c bhitm() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'death': {
      effect: [
        'Fires a death ray.',
        'Kills what it hits outright.',
        'Zapped at yourself, it kills you.',
      ],
      broken: ['Explodes for 16 damage per charge.'],
      src: 'src/zap.c zhitm() · src/zap.c dobuzz() · src/zap.c zapyourself() · src/apply.c do_break_wand()',
    },
    'wishing': {
      effect: [
        'Grants a wish per charge.',
        'With negative Luck a wish can fail.',
      ],
      broken: ['Does nothing.'],
      identifying: ['The Castle has one in a chest in one of its four towers.'],
      src: 'src/zap.c zapnodir() · dat/castle.lua THE WAND OF WISHING · src/apply.c do_break_wand()',
    }
  },

  amulet: {
    'amulet of ESP': {
      effect: [
        'Telepathy while worn.',
        'You sense minds within 8 squares.',
        'While blind you sense minds across the whole level.',
      ],
      src: 'src/worn.c recalc_telepat_range() · include/display.h _tp_sensemon',
    },
    'amulet of life saving': {
      effect: [
        'When you die, it brings you back with full HP.',
        'It then crumbles to dust.',
      ],
      src: 'src/end.c savelife() · src/end.c done()',
    },
    'amulet of strangulation': {
      effect: [
        'Strangles you to death 6 turns after you put it on.',
        'Taking it off stops it.',
        'Prayer can fix strangulation.',
      ],
      src: 'src/do_wear.c Amulet_on() · src/pray.c TROUBLE_STRANGLED',
    },
    'amulet of restful sleep': {
      effect: [
        'Every 1 to 100 turns you fall asleep for 1 to 20 turns.',
        'Sleep resistance prevents it.',
      ],
      src: 'src/timeout.c case SLEEPY:',
    },
    'amulet versus poison': {
      effect: ['Poison resistance while worn.'],
    },
    'amulet of change': {
      effect: ['Changes your sex when you put it on. The amulet then disintegrates.'],
      src: 'src/do_wear.c Amulet_on()',
    },
    'amulet of unchanging': {
      effect: ['You cannot be polymorphed.'],
    },
    'amulet of reflection': {
      effect: ['Reflects rays and gaze attacks.'],
      identifying: ['One of the two Sokoban prizes. The other is a bag of holding.'],
      src: 'dat/soko1-1.lua amulet of reflection',
    },
    'amulet of magical breathing': {
      effect: [
        'You need no air.',
        'You cannot drown.',
        'Overeating makes you vomit instead of choke.',
      ],
      src: 'src/eat.c choke()',
    },
    'amulet of guarding': {
      effect: [
        'Lowers your AC by 2.',
        'Raises your magic cancellation by 2 (up to 3).',
      ],
      identifying: [
        'New in 5.0.',
        'Identifies itself when worn.',
      ],
      src: 'src/do_wear.c find_ac() · src/mhitu.c magic_negation() · src/do_wear.c Amulet_on()',
    },
    'amulet of flying': {
      effect: ['You fly while worn.'],
      identifying: [
        'New in 5.0.',
        'Identifies itself when worn if you were not already flying.',
      ],
      src: 'src/do_wear.c Amulet_on()',
    },
    'cheap plastic imitation of the Amulet of Yendor': {
      effect: ['A fake with no effect.'],
    },
    'Amulet of Yendor': {
      identifying: ['The high priest of Moloch carries it in Moloch\'s Sanctum.'],
      src: 'src/priest.c priestini()',
    }
  },

  armor: {
    'helmet': {
      effect: ['A plain helmet that gives 1 point of AC.'],
    },
    'helm of caution': {
      effect: ['Gives warning while worn.'],
      identifying: ['New in 5.0.'],
    },
    'helm of opposite alignment': {
      effect: [
        'Changes your alignment to the opposite one. A neutral character becomes lawful or chaotic.',
        'Curses itself onto your head.',
      ],
      src: 'src/do_wear.c Helmet_on()',
    },
    'helm of telepathy': {
      effect: [
        'Telepathy while worn.',
        'You sense minds within 8 squares.',
        'While blind you sense minds across the whole level.',
      ],
      src: 'src/worn.c recalc_telepat_range()',
    },
    'helm of brilliance': {
      effect: [
        'Changes Int and Wis by its enchantment.',
        'It is glass and does not raise spell failure the way a metal helmet does.',
      ],
      identifying: ['Always a "crystal helmet" in 5.0.'],
      src: 'src/do_wear.c Helmet_on() · src/spell.c percent_success()',
    },
    'cornuthaum': {
      effect: [
        'Worn by a Wizard, it gives +1 Charisma and clairvoyance.',
        'Worn by anyone else, it gives -1 Charisma and blocks clairvoyance.',
      ],
      identifying: [
        'Identifies itself when worn.',
        'Shares the "conical hat" look with the dunce cap.',
      ],
      src: 'src/do_wear.c Helmet_on()',
    },
    'dunce cap': {
      effect: [
        'Sets Int and Wis to 6.',
        'Curses itself onto your head.',
        'While worn, shopkeepers charge a third more and buy at a third of base price.',
      ],
      identifying: ['Costs 1. A cornuthaum costs 80.'],
      src: 'src/do_wear.c Helmet_on() · src/attrib.c acurr() · src/shk.c get_cost() · src/shk.c set_cost()',
    },
    'leather gloves': {
      effect: [
        'Plain gloves that give 1 point of AC.',
        'Any gloves let you wield a cockatrice corpse safely.',
      ],
      src: 'src/wield.c cant_wield_corpse()',
    },
    'gauntlets of fumbling': {
      effect: ['You trip and drop things while wearing them.'],
      identifying: ['Generated cursed 90% of the time.'],
      src: 'src/mkobj.c mksobj_init()',
    },
    'gauntlets of power': {
      effect: [
        'Strength 25 while worn.',
        'They are iron and raise spell failure.',
      ],
      src: 'src/attrib.c acurr() · src/spell.c percent_success()',
    },
    'gauntlets of dexterity': {
      effect: ['Changes Dexterity by their enchantment.'],
      src: 'src/do_wear.c adj_abon()',
    },
    'cloak of protection': {
      effect: [
        'The only armor with magic cancellation 3.',
        'Also gives protection.',
      ],
      identifying: ['Identifies itself when worn.'],
      src: 'src/mhitu.c magic_negation() · src/do_wear.c Cloak_on()',
    },
    'cloak of invisibility': {
      effect: [
        'Invisible while worn.',
        'A shopkeeper blocks the door to an invisible customer.',
      ],
      src: 'src/shk.c u_entered_shop()',
    },
    'cloak of magic resistance': {
      effect: [
        'Magic resistance while worn.',
        'Teleport traps and polymorph traps do not affect you.',
      ],
      src: 'src/teleport.c tele_trap() · src/trap.c trapeffect_poly_trap()',
    },
    'cloak of displacement': {
      effect: [
        'Monsters see you on a square next to where you are.',
        'They often attack the wrong spot.',
      ],
    },
    'speed boots': {
      effect: ['Very fast while worn.'],
      identifying: ['Identify themselves when worn unless you are already very fast.'],
      src: 'src/do_wear.c Boots_on()',
    },
    'water walking boots': {
      effect: [
        'Let you walk on water.',
        'Lava burns them up unless they are fireproof.',
      ],
      src: 'src/trap.c lava_effects()',
    },
    'jumping boots': {
      effect: ['Let you #jump.'],
    },
    'elven boots': {
      effect: ['Stealth while worn.'],
      src: 'src/do_wear.c Boots_on()',
    },
    'kicking boots': {
      effect: ['Make your kicks stronger.'],
    },
    'fumble boots': {
      effect: ['You trip while wearing them.'],
      identifying: ['Generated cursed 90% of the time.'],
      src: 'src/mkobj.c mksobj_init()',
    },
    'levitation boots': {
      effect: [
        'You float while they are worn.',
        'Cursed boots cannot be taken off.',
      ],
      identifying: ['Generated cursed 90% of the time.'],
      src: 'src/mkobj.c mksobj_init()',
    },
    'small shield': {
      identifying: ['One of three items that look like a "wooden shield" in 5.0.'],
    },
    'shield of drain resistance': {
      effect: ['Gives level-drain resistance.'],
      identifying: [
        'New in 5.0.',
        'Looks like a "wooden shield".',
      ],
    },
    'shield of shock resistance': {
      effect: ['Gives shock resistance.'],
      identifying: [
        'New in 5.0.',
        'Looks like a "wooden shield".',
      ],
    },
    'shield of reflection': {
      effect: ['Reflects rays and gaze attacks.'],
    },
    'oilskin cloak': {
      effect: [
        'Grabbing and wrapping attacks slip off it.',
        'A cursed cloak fails 33% of the time.',
      ],
      src: 'src/mhitu.c u_slip_free()',
    },
    'alchemy smock': {
      effect: ['Poison and acid resistance while worn.'],
      src: 'src/do_wear.c Cloak_on()',
    },
    'elven cloak': {
      effect: ['Stealth while worn.'],
    },
    'elven mithril-coat': {
      effect: [
        'AC 5 at weight 150.',
        'Mithril counts as metal for spellcasting.',
      ],
      src: 'include/objclass.h define is_metallic · src/spell.c percent_success()',
    },
    'dwarvish mithril-coat': {
      effect: ['AC 6 at weight 150.'],
      identifying: ['An armed dwarf has one 33% of the time.'],
      src: 'src/makemon.c m_initweap()',
    },
    'gold dragon scale mail': {
      effect: [
        'Gives off light while worn.',
        'Blocks hallucination while worn.',
      ],
      identifying: ['New in 5.0.'],
      src: 'src/do_wear.c Armor_on() · src/artifact.c artifact_light()',
    },
    'gold dragon scales': {
      effect: [
        'Give off light while worn.',
        'Block hallucination while worn.',
      ],
      identifying: ['New in 5.0.'],
      src: 'src/do_wear.c Armor_on() · src/artifact.c artifact_light()',
    }
  },

  tool: {
    'sack': {
      effect: ['A plain bag.'],
      identifying: ['Only bag that costs 2. The other bags cost 100.'],
    },
    'oilskin sack': {
      effect: ['Water does not reach its contents.'],
      src: 'src/trap.c water_damage()',
    },
    'bag of holding': {
      effect: [
        'Its contents weigh half as much. In a blessed bag they weigh a quarter, and in a cursed bag double.',
        'Explodes if you put in a bag of holding, a charged bag of tricks or a charged wand of cancellation.',
      ],
      src: 'src/mkobj.c weight() · src/pickup.c mbag_explodes()',
    },
    'bag of tricks': {
      effect: [
        'It is not a container.',
        '#loot it and it bites you for 1d10.',
        'Applying it releases a monster and uses a charge.',
      ],
      src: 'src/pickup.c do_loot_cont() · src/makemon.c bagotricks()',
    },
    'oil lamp': {
      effect: [
        'Starts with 1000 to 1499 turns of oil.',
        'Dipping it into a potion of oil refills it.',
      ],
      src: 'src/mkobj.c mksobj_init() · src/potion.c potion_dip()',
    },
    'magic lamp': {
      effect: [
        'Never runs out.',
        'Rubbing it releases a djinni 33% of the time.',
        'The djinni grants a wish 80% of the time from a blessed lamp and 20% from an uncursed one.',
      ],
      src: 'src/apply.c dorub() · src/potion.c djinni_from_bottle()',
    },
    'brass lantern': {
      effect: [
        'Starts with 1000 to 1499 turns of light.',
        'Potions of oil cannot refill it.',
      ],
      src: 'src/mkobj.c mksobj_init() · src/potion.c potion_dip()',
    },
    'tin whistle': {
      effect: [
        'Makes a high whistling sound.',
        'Wakes nearby monsters.',
      ],
      src: 'src/apply.c use_whistle()',
    },
    'magic whistle': {
      effect: [
        'Makes a strange whistling sound.',
        'Brings your pets to your side.',
      ],
      src: 'src/apply.c use_magic_whistle()',
    },
    'wooden flute': {
      effect: ['Can charm nearby snakes when a roll from 0 to your Dexterity minus 1, plus your experience level, is over 25.'],
      src: 'src/music.c do_improvisation()',
    },
    'magic flute': {
      effect: [
        'Puts nearby monsters to sleep.',
        'Uses a charge.',
      ],
      src: 'src/music.c do_improvisation()',
    },
    'tooled horn': {
      effect: ['Wakes and scares nearby monsters.'],
      src: 'src/music.c do_improvisation()',
    },
    'frost horn': {
      effect: [
        'Asks for a direction and fires a cold ray of 6d6 to 11d6.',
        'Uses a charge.',
      ],
      src: 'src/music.c do_improvisation()',
    },
    'fire horn': {
      effect: [
        'Asks for a direction and fires a fire ray of 6d6 to 11d6.',
        'Uses a charge.',
      ],
      src: 'src/music.c do_improvisation()',
    },
    'horn of plenty': {
      effect: [
        'Applying it produces food, or a potion 7.7% of the time.',
        'Uses a charge.',
      ],
      src: 'src/mkobj.c hornoplenty()',
    },
    'wooden harp': {
      effect: ['Can calm nearby nymphs when a roll from 0 to your Dexterity minus 1, plus your experience level, is over 25.'],
      identifying: ['Costs 50. So does the magic harp.'],
      src: 'src/music.c do_improvisation()',
    },
    'magic harp': {
      effect: [
        'Tames nearby monsters.',
        'Uses a charge.',
      ],
      src: 'src/music.c do_improvisation()',
    },
    'leather drum': {
      effect: [
        'Wakes and scares nearby monsters.',
        'Deafens you for 30 to 49 turns.',
      ],
      identifying: ['Costs 25. So does the drum of earthquake.'],
      src: 'src/music.c do_improvisation()',
    },
    'drum of earthquake': {
      effect: [
        'Opens pits around you.',
        'Wakes every monster on the level.',
        'Uses a charge.',
      ],
      src: 'src/music.c do_improvisation()',
    },
    'tallow candle': {
      effect: ['Burns for 200 turns.'],
      src: 'src/mkobj.c 400 or 200',
    },
    'wax candle': {
      effect: [
        'Burns for 400 turns.',
        'The invocation needs seven candles of either kind on the Candelabrum.',
      ],
      src: 'src/mkobj.c 400 or 200 · src/apply.c use_candelabrum() · src/spell.c deadbook()',
    },
    'magic marker': {
      effect: [
        'Writes a scroll or spellbook onto blank paper.',
        'Charges used scale with the base price of what you write.',
      ],
      src: 'src/write.c dowrite()',
    },
    'stethoscope': {
      effect: [
        'The first use each turn takes no time.',
        'Shows a monster\'s HP and AC.',
        'Finds secret doors in walls.',
      ],
      src: 'src/apply.c use_stethoscope()',
    },
    'unicorn horn': {
      effect: [
        'Applying it cures some of your sickness, blindness, hallucination, vomiting, confusion, stun and deafness.',
        'A blessed horn fixes more at once.',
        'A cursed horn gives you one of them instead.',
      ],
      src: 'src/apply.c use_unicorn_horn()',
    },
    'pick-axe': {
      effect: [
        'Digs through walls and floors.',
        'A shopkeeper blocks the door while you carry one.',
      ],
      src: 'src/dig.c use_pick_axe() · src/shk.c u_entered_shop()',
    },
    'skeleton key': {
      effect: ['Opens locked doors and boxes.'],
    },
    'tinning kit': {
      effect: [
        'Turns a corpse into a tin.',
        'Uses a charge.',
      ],
      src: 'src/apply.c use_tinning_kit()',
    },
    'crystal ball': {
      effect: ['Goes wrong when cursed, or when a roll from 1 to 20 is above your Intelligence. A blessed ball rolls from 1 to 16.'],
      src: 'src/detect.c use_crystal_ball()',
    },
    'expensive camera': {
      effect: ['Its flash blinds monsters.'],
      src: 'src/apply.c use_camera()',
    },
    'leash': {
      effect: ['A leashed pet stays within 2 squares of you.'],
      src: 'src/dogmove.c dog_move()',
    }
  },

  spellbook: {
    'force bolt': {
      effect: [
        'Does 2d12 damage to one monster.',
        'Magic-resistant monsters take none.',
      ],
      src: 'src/zap.c bhitm()',
    },
    'sleep': {
      effect: [
        'Fires a sleep ray.',
        'It is a level 3 spell.',
      ],
    },
    'protection': {
      effect: [
        'Gives a temporary AC bonus.',
        'Each extra cast adds less.',
        'A better natural AC gets less.',
      ],
      src: 'src/spell.c cast_protection()',
    },
    'healing': {
      effect: ['Heals you for 6d4, or a monster you aim it at.'],
      src: 'src/zap.c zapyourself() · src/zap.c bhitm()',
    },
    'identify': {
      effect: [
        'Works like the scroll.',
        'At Skilled or better it works like a blessed scroll.',
      ],
      src: 'src/spell.c spelleffects()',
    },
    'remove curse': {
      effect: [
        'Works like the scroll.',
        'At Skilled or better it works like a blessed scroll.',
      ],
      src: 'src/spell.c spelleffects()',
    },
    'magic mapping': {
      effect: ['Maps the current level, like the scroll.'],
      src: 'src/spell.c spelleffects()',
    },
    'charm monster': {
      effect: [
        'Works like a scroll of taming on the monsters next to you.',
        'It is a level 5 spell.',
      ],
      src: 'src/spell.c spelleffects()',
    },
    'chain lightning': {
      effect: [
        'Lightning spreads out from you and jumps between nearby monsters.',
        'Each monster takes 2d6 shock damage.',
      ],
      identifying: ['New in 5.0.'],
      src: 'src/spell.c cast_chain_lightning()',
    },
    'blank paper': {
      effect: ['A magic marker writes a spellbook on it.'],
      identifying: ['Always the plain spellbook.'],
      src: 'src/write.c dowrite()',
    },
    'novel': {
      effect: ['It is not a spellbook.'],
      identifying: ['Always the paperback book.'],
    },
    'Book of the Dead': {
      effect: ['One of the three items for the invocation.'],
      identifying: ['Starts on the Wizard of Yendor\'s square in his tower.'],
      src: 'src/spell.c deadbook() · dat/wizard1.lua Book of the Dead',
    }
  },

  food: {
    'tripe ration': {
      effect: [
        'Eating it gives 1 experience point and makes you vomit 50% of the time.',
        'A Caveman never vomits from it.',
        'An orc gets neither effect.',
        'Neither does a carnivorous form that is not humanoid.',
        'A tripe ration that is cursed or tastes rotten has neither effect.',
      ],
      src: 'src/eat.c fprefx() · src/eat.c doeat()',
    },
    'egg': {
      effect: [
        'A cockatrice egg turns you to stone in 5 turns unless cured.',
        'Stoning resistance prevents it.',
        'An egg more than 400 turns old makes you vomit.',
        'A pyrolisk egg explodes for 3d6 fire damage.',
        'An egg that is cursed or tastes rotten skips the vomiting and the explosion.',
      ],
      src: 'src/eat.c fprefx() · src/eat.c fpostfx() · src/eat.c doeat() · include/obj.h stale_egg',
    },
    'eucalyptus leaf': {
      effect: [
        'Eaten while not cursed, it cures sickness and vomiting.',
        'Applied, it whistles like a tin whistle.',
        'Applied while blessed, it works as a magic whistle.',
        'Each blessed use removes the blessing 2% of the time.',
      ],
      src: 'src/eat.c fpostfx() · src/apply.c doapply()',
    },
    'apple': {
      effect: [
        'A cursed apple puts you to sleep for 20 to 30 turns.',
        'Sleep resistance prevents it.',
      ],
      src: 'src/eat.c fpostfx()',
    },
    'carrot': {
      effect: [
        'Eating it cures blindness.',
        'It does not cure blindness from cream on your face.',
        'It cures nothing while a dust vortex has you engulfed.',
      ],
      src: 'src/eat.c fpostfx()',
    },
    'sprig of wolfsbane': {
      effect: [
        'Eating it cures lycanthropy.',
        'In animal form you also turn back to human.',
        'A hostile monster next to you keeps you in animal form.',
        'Polymorph control lets you stay in animal form.',
      ],
      identifying: ['The game prints "You feel purified."'],
      src: 'src/eat.c fpostfx() · src/were.c you_unwere()',
    },
    'clove of garlic': {
      effect: [
        'Eating it makes monsters within 2 squares flee.',
        'Golems, jellies, puddings, blobs, vortices, elementals, fungi, lights, floating eyes and spheres cannot smell it.',
        'Eaten in an undead form, it makes you vomit instead.',
        'A clove that is cursed or tastes rotten does neither.',
        'Undead and shapeshifted vampires will not step onto a square that holds one.',
        'Ghosts and shades ignore it.',
      ],
      src: 'src/eat.c fprefx() · src/eat.c garlic_breath() · src/eat.c doeat() · src/mondata.c olfaction() · src/mon.c mon_allowflags() · src/mon.c mfndpos()',
    },
    'lump of royal jelly': {
      effect: [
        'Eating it raises Strength by 1 and heals 1d20 HP.',
        'Healing past full HP raises maximum HP by 1, 5.9% of the time.',
        'A lump that is not cursed also heals wounded legs.',
        'A cursed lump lowers Strength by 1 and takes 1d20 HP instead.',
        'The HP loss can kill you.',
        'Eaten as a killer bee, it turns you into a queen bee instead.',
      ],
      src: 'src/eat.c fpostfx() · src/attrib.c gainstr()',
    },
    'fortune cookie': {
      effect: [
        'Eating it shows a rumor.',
        'A blessed cookie shows a true rumor, a cursed cookie a false one and an uncursed cookie either.',
        'Reading it also shows a rumor and destroys the cookie.',
        'Blind, you cannot read the rumor.',
        'Cursed or old, it never tastes rotten.',
      ],
      src: 'src/eat.c fpostfx() · src/rumors.c outrumor() · src/read.c doread() · src/eat.c doeat()',
    },
    'lembas wafer': {
      effect: [
        'An elf gets 1000 nutrition from it.',
        'An orc gets 600.',
        'Does not go rotten with age.',
      ],
      src: 'src/eat.c adj_victual_nutrition() · src/eat.c nonrotting_food',
    },
    'cram ration': {
      effect: [
        'A dwarf gets 700 nutrition from it.',
        'Does not go rotten with age.',
      ],
      src: 'src/eat.c adj_victual_nutrition() · src/eat.c nonrotting_food',
    }
  }
};

/** Said of a wand whose engrave message no other wand prints */
export const OWN_MESSAGE = 'Only this wand prints it.';

// msg is the text printed on an ordinary floor
export const WAND_ENGRAVE: { src: string; byName: Record<string, EngraveTell> } = {
  src: 'src/engrave.c doengrave_sfx_item_WAN() · src/zap.c weffects() · src/zap.c zapnodir() · src/zap.c bhitm() · src/zap.c bhito() · src/zap.c learnwand() · src/worn.c mon_adjust_speed() · src/read.c litroom() · include/objects.h WAND("death"',
  byName: {
  'light': { msg: 'A lit field surrounds you!', auto: true, what: 'The area around you lights up.' },
  'secret door detection': { msg: '', auto: true, what: 'The wand is identified as soon as you engrave with it.' },
  'enlightenment': { msg: 'You feel self-knowledgeable...', auto: true, what: 'You get the enlightenment screen.' },
  'create monster': { msg: '', auto: true, what: 'A monster is created next to you. The wand is identified if you see it arrive.' },
  'wishing': { msg: 'For what do you wish?', auto: true, what: 'You get a wish. With negative Luck the wish can fail.' },
  'stasis': { msg: '', group: 'nothing', what: 'No message.' },
  'nothing': { msg: '', group: 'nothing', what: 'No message.' },
  'opening': { msg: '', group: 'nothing', what: 'No message.' },
  'locking': { msg: '', group: 'nothing', what: 'No message.' },
  'probing': { msg: '', group: 'nothing', what: 'No message.' },
  'undead turning': { msg: '', group: 'nothing', what: 'No message.' },
  'striking': { msg: 'The wand unsuccessfully fights your attempt to write!', what: OWN_MESSAGE },
  'slow monster': { msg: 'The bugs on the floor slow down!', what: OWN_MESSAGE },
  'speed monster': { msg: 'The bugs on the floor speed up!', what: OWN_MESSAGE },
  'sleep': { msg: 'The bugs on the floor stop moving!', group: 'stop', what: 'The wand is sleep or death. Death has base price 500 and sleep 175.' },
  'death': { msg: 'The bugs on the floor stop moving!', group: 'stop', what: 'The wand is sleep or death. Death has base price 500 and sleep 175.' },
  'cold': { msg: 'A few ice cubes drop from the wand.', what: `${OWN_MESSAGE} A burned engraving already on the square also vanishes.` },
  'magic missile': { msg: 'The floor is riddled by bullet holes!', what: OWN_MESSAGE },
  'polymorph': { msg: '', group: 'needs', what: 'The engraving already on the square changes into different text.' },
  'cancellation': { msg: 'The engraving on the floor vanishes!', group: 'vanish', what: 'Printed only when the square has an engraving. Headstones are not affected.' },
  'make invisible': { msg: 'The engraving on the floor vanishes!', group: 'vanish', what: 'Printed only when the square has an engraving. Headstones are not affected.' },
  'teleportation': { msg: 'The engraving on the floor vanishes!', group: 'vanish', what: 'Printed only when the square has an engraving. Headstones are not affected.' },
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
  src: 'src/potion.c dopotion() · src/potion.c peffects() · src/potion.c make_hallucinated() · src/potion.c make_blinded() · src/potion.c self_invis_message() · src/potion.c speed_up() · src/trap.c float_up() · src/attrib.c adjattrib() · src/exper.c pluslvl() · src/detect.c monster_detect() · src/detect.c object_detect()',
  byName: {
  'water': { msg: 'This tastes like water.', identifiesItself: 'unless it\'s blessed or cursed' },
  'healing': { msg: 'You feel better.', identifiesItself: true },
  'booze': { msg: 'Ooph! This tastes like liquid fire!', identifiesItself: false },
  'fruit juice': { msg: 'This tastes like (your fruit).', what: 'See invisible prints the same.', identifiesItself: false },
  'see invisible': { msg: 'This tastes like (your fruit).', what: 'Fruit juice prints the same.', identifiesItself: false },
  'sickness': { msg: 'Yecch! This stuff tastes like poison.', identifiesItself: true },
  'confusion': { msg: 'Huh, What? Where am I?', identifiesItself: 'unless you\'re confused' },
  'extra healing': { msg: 'You feel much better.', identifiesItself: true },
  'hallucination': { msg: 'Oh wow! Everything looks so cosmic!', identifiesItself: 'unless you\'re hallucinating' },
  'restore ability': { msg: 'Wow! This makes you feel good!', identifiesItself: false },
  'sleeping': { msg: 'You suddenly fall asleep!', identifiesItself: true },
  'blindness': { msg: 'A cloud of darkness falls upon you.', identifiesItself: 'unless you\'re blind' },
  'gain energy': { msg: 'Magical energies course through your body.', identifiesItself: true },
  'invisibility': { msg: 'Gee! All of a sudden, you can\'t see yourself.', identifiesItself: 'unless you\'re invisible or blind' },
  'monster detection': { msg: 'You sense the presence of monsters.', what: 'The map shows the monsters on the level.', none: 'You feel threatened.', noneWhen: 'with no monsters on the level', identifiesItself: true },
  'object detection': { msg: 'You detect the presence of objects.', what: 'The map shows the objects on the level.', none: 'You feel a lack of something.', noneWhen: 'with no objects on the level', identifiesItself: true },
  'enlightenment': { msg: 'You feel self-knowledgeable...', identifiesItself: true },
  'full healing': { msg: 'You feel completely healed.', identifiesItself: true },
  'levitation': { msg: 'You start to float in the air!', identifiesItself: 'unless you\'re levitating' },
  'polymorph': { msg: 'You feel a little strange.', identifiesItself: true },
  'speed': { msg: 'You are suddenly moving much faster.', identifiesItself: 'unless your legs are wounded' },
  'acid': { msg: 'This burns like acid!', identifiesItself: false },
  'oil': { msg: 'That was smooth!', identifiesItself: true },
  'gain ability': { msg: 'You feel strong!', identifiesItself: 'unless you have sustain ability' },
  'gain level': { msg: 'You feel more experienced.', identifiesItself: true },
  'paralysis': { msg: 'Your feet are frozen to the floor!', identifiesItself: true }
  }
};

// Read uncursed and not confused
export const SCROLL_READ: { src: string; byName: Record<string, Tell> } = {
  src: 'src/read.c doread() · src/read.c seffects() · src/read.c litroom() · src/wield.c chwepon() · src/read.c punish() · src/detect.c gold_detect() · src/detect.c food_detect() · src/do_wear.c destroy_arm() · src/read.c do_genocide()',
  byName: {
  'identify': { msg: 'This is an identify scroll.', identifiesItself: true },
  'light': { msg: 'A lit field surrounds you!', identifiesItself: 'unless you\'re blind' },
  'enchant weapon': { msg: 'Your (weapon) glows blue for a moment.', none: 'Your hands twitch.', noneWhen: 'with no weapon wielded', identifiesItself: 'if you already know the weapon\'s enchantment' },
  'blank paper': { msg: 'This scroll seems to be blank.', identifiesItself: true },
  'enchant armor': { msg: 'Your (armor) glows silver for a moment.', none: 'Your skin glows then fades.', noneWhen: 'with no armor worn', identifiesItself: 'if you already know the armor\'s enchantment' },
  'remove curse': { msg: 'You feel like someone is helping you.', identifiesItself: 'if you see a known curse lifted' },
  'confuse monster': { msg: 'Your hands begin to glow red.', identifiesItself: false },
  'destroy armor': { msg: '', what: 'A worn piece rusts, corrodes, burns or rots.', none: 'Your skin itches.', noneWhen: 'with no armor worn', identifiesItself: true },
  'scare monster': { msg: 'You hear maniacal laughter in the distance.', what: 'With a monster in view it is "close by".', identifiesItself: false },
  'create monster': { msg: '', what: 'No message. A monster is created next to you.', identifiesItself: 'if you see the monster appear' },
  'taming': { msg: 'The neighborhood is friendlier.', none: 'Nothing interesting happens.', noneWhen: 'with no monster next to you', identifiesItself: 'if it tames a monster you can see' },
  'genocide': { msg: 'You have found a scroll of genocide!', identifiesItself: true },
  'charging': { msg: 'This is a charging scroll.', identifiesItself: true },
  'amnesia': { msg: 'Thinking of Maud you forget everything else.', identifiesItself: true },
  'fire': { msg: 'The scroll erupts in a tower of flame!', identifiesItself: true },
  'earth': { msg: 'The ceiling rumbles above you!', identifiesItself: true },
  'punishment': { msg: 'You are being punished for your misbehavior!', identifiesItself: true },
  'stinking cloud': { msg: 'You have found a scroll of stinking cloud!', identifiesItself: true },
  'teleportation': { msg: '', what: 'No message. You are somewhere else on the level.', identifiesItself: true },
  'gold detection': { msg: 'You feel very greedy, and sense gold!', none: 'You feel materially poor.', noneWhen: 'with no gold on the level', identifiesItself: true },
  'food detection': { msg: 'Your nose tingles and you smell food.', what: 'The map shows the food on the level.', none: 'Your nose twitches.', noneWhen: 'with no food on the level', identifiesItself: true },
  'magic mapping': { msg: 'A map coalesces in your mind!', identifiesItself: true }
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
  /** Whether this use identifies the item, as a sentence */
  identifiesItself?: string;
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
        { use: 'Drink', when: 'blessed, while chaotic, undead or a demon', msg: 'This burns like acid!', what: 'Does 2d6 damage and cures lycanthropy.' },
        { use: 'Drink', when: 'cursed', msg: 'You feel full of dread.', what: 'A lycanthrope turns into the animal.' },
        { use: 'Drink', when: 'cursed, while lawful', msg: 'This burns like acid!', what: 'Does 2d6 damage.' },
        { use: 'Drink', when: 'cursed, while chaotic, undead or a demon', msg: 'You feel quite proud of yourself.', what: 'Heals 2d6 HP.' },
      ],
      'booze': [
        { use: 'Drink', when: 'cursed', msg: 'You pass out.', what: 'You are out for 1 to 15 turns.' },
        { use: 'Drink', when: 'cursed, on waking', msg: 'You awake with a headache.' },
        { use: 'Drink', when: 'diluted', msg: 'Ooph! This tastes like watered down liquid fire!' },
        { use: 'Vapors', msg: 'You feel somewhat dizzy.', what: 'You are confused for 1 to 5 turns. Confusion prints the same.' },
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
        { use: 'Drink', when: 'blessed', msg: '(But in fact it was mildly stale (your fruit).)', what: 'Printed after the first message. It costs 1 HP.' },
        { use: 'Drink', when: 'with poison resistance', msg: '(But in fact it was biologically contaminated (your fruit).)', what: 'Printed after the first message. It costs 1 stat point and 1 or 2 HP.' },
        { use: 'Drink', when: 'as a Healer', msg: 'Fortunately, you have been immunized.', what: 'It does no harm.' },
      ],
      'confusion': [
        { use: 'Drink', when: 'while already confused', msg: PECULIAR_FEELING, what: 'You stay confused longer.' },
        { use: 'Vapors', msg: 'You feel somewhat dizzy.', what: 'You are confused for 1 to 5 turns. Booze prints the same.' },
      ],
      'hallucination': [
        { use: 'Drink', when: 'not cursed', msg: 'You perceive yourself...', what: 'The enlightenment screen follows. That happens 17% of the time with an uncursed potion and 44% with a blessed one.' },
        { use: 'Drink', when: 'while already hallucinating', msg: 'You have a normal feeling for a moment, then it passes.', what: 'You hallucinate longer.' },
        { use: 'Vapors', msg: 'You have a momentary vision.' },
      ],
      'restore ability': [
        { use: 'Drink', when: 'blessed', msg: 'Wow! This makes you feel great!' },
        { use: 'Drink', when: 'blessed, with a trouble it cannot fix', msg: 'Wow! This makes you feel better!' },
        { use: 'Drink', when: 'cursed', msg: 'Ulch! This makes you feel mediocre!', what: 'It has no effect.' },
        { use: 'Vapors', when: 'cursed', msg: 'Ulch! That potion smells terrible!', what: 'Gain ability prints the same.' },
      ],
      'sleeping': [
        { use: 'Drink or vapors', when: 'with sleep resistance or free action', msg: 'You yawn.' },
        { use: 'Vapors', msg: 'You feel rather tired.', what: 'You are helpless for 1 to 5 turns. Identifies the potion.' },
      ],
      'blindness': [
        { use: 'Drink', when: 'while already blind', msg: PECULIAR_FEELING, what: 'You stay blind longer.' },
        { use: 'Vapors', msg: 'It suddenly gets dark.', what: 'You are blind for 1 to 5 turns. Identifies the potion.' },
      ],
      'gain energy': [
        { use: 'Drink', when: 'cursed', msg: 'You feel lackluster.', what: 'Lowers your energy.' },
      ],
      'invisibility': [
        { use: 'Drink', when: 'with see invisible', msg: 'Gee! All of a sudden, you can see right through yourself.' },
        { use: 'Drink', when: 'cursed', msg: 'For some reason, you feel your presence is known.', what: 'Printed after the first message. Aggravates monsters.' },
        { use: 'Drink', when: 'while already invisible, or blind', msg: PECULIAR_FEELING },
        { use: 'Vapors', msg: 'For an instant you couldn\'t see yourself!', what: 'Identifies the potion.' },
      ],
      'monster detection': [
        { use: 'Drink', when: 'blessed, with no monsters on the level', msg: 'You feel lonely.' },
        { use: 'Drink', when: 'cursed', msg: 'Monsters sense the presence of you.', what: 'Printed after the first message. Sleeping and paralyzed monsters wake.' },
        { use: 'Drink', when: AS_A_BEGINNER, msg: STRANGE_FEELING, what: BEGINNER_LINE },
      ],
      'object detection': [
        { use: 'Drink', when: 'with objects only on your own square', msg: 'You sense objects nearby.' },
        { use: 'Drink', when: AS_A_BEGINNER, msg: STRANGE_FEELING, what: BEGINNER_LINE },
      ],
      'enlightenment': [
        { use: 'Drink', when: 'cursed', msg: 'You have an uneasy feeling...', what: 'It has no effect.' },
      ],
      'levitation': [
        { use: 'Drink', when: 'cursed', msg: 'You hit your head on the ceiling.', what: 'Printed after the first message. It does 1d10 damage, 1d6 in a soft helmet and 1d3 in a hard one.' },
        { use: 'Drink', when: 'while already levitating', msg: PECULIAR_FEELING, what: 'You levitate longer.' },
      ],
      'speed': [
        { use: 'Drink', when: 'not cursed', msg: 'Your quickness feels very natural.', what: 'Printed after the first message. You are now fast for good.' },
        { use: 'Drink', when: 'while already fast', msg: 'You are suddenly moving faster.' },
        { use: 'Drink', when: 'while already very fast', msg: 'Your legs get new energy.' },
        { use: 'Drink', when: 'not cursed, with wounded legs', msg: 'Your legs feel better.', what: 'It only heals them.' },
        { use: 'Vapors', msg: 'Your knees seem more flexible now.', what: 'You are fast for 1 to 5 turns.' },
      ],
      'acid': [
        { use: 'Drink', when: 'blessed', msg: 'This burns a little!' },
        { use: 'Drink', when: 'cursed', msg: 'This burns a lot!' },
        { use: 'Drink', when: 'with acid resistance', msg: 'This tastes sour.', what: 'It does no damage.' },
      ],
      'oil': [
        { use: 'Drink', when: 'cursed', msg: 'This tastes like castor oil.', what: 'It has no effect.' },
        { use: 'Drink', when: 'lit', msg: 'You burn your face.' },
      ],
      'gain ability': [
        { use: 'Drink', msg: 'You feel (smart, wise, agile, tough or charismatic)!' },
        { use: 'Drink', when: 'cursed', msg: 'Ulch! That potion tasted foul!', what: 'It has no effect.' },
        { use: 'Drink', when: 'with that stat at its highest', msg: 'You\'re already as (strong, smart, wise, agile, tough or charismatic) as you can get.' },
        { use: 'Drink', when: 'with sustain ability', msg: PECULIAR_FEELING, what: 'It has no effect.' },
        { use: 'Vapors', when: 'cursed', msg: 'Ulch! That potion smells terrible!', what: 'Restore ability prints the same.' },
      ],
      'gain level': [
        { use: 'Drink', when: 'cursed', msg: 'You rise up, through the ceiling!' },
        { use: 'Drink', when: 'cursed, where you cannot rise', msg: 'You have an uneasy feeling.', what: 'It has no effect.' },
      ],
      'paralysis': [
        { use: 'Drink or vapors', when: 'with free action', msg: 'You stiffen momentarily.' },
        { use: 'Drink', when: 'while levitating', msg: 'You are motionlessly suspended.' },
        { use: 'Drink', when: 'while riding', msg: 'You are frozen in place!' },
        { use: 'Vapors', msg: 'Something seems to be holding you.', what: 'You are helpless for 1 to 5 turns. Identifies the potion.' },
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
        { use: 'Read', when: 'confused', msg: 'Lights appear all around you!', what: 'They are tame yellow lights, or black lights from a cursed scroll.' },
      ],
      'enchant weapon': [
        { use: 'Read', when: 'blessed', msg: 'Your (weapon) glows blue for a while.', what: 'It adds 2 or 3.' },
        { use: 'Read', when: 'cursed', msg: 'Your (weapon) glows black for a moment.', what: 'It takes 1 away.' },
        { use: 'Read', when: 'cursed, with no weapon wielded', msg: 'Your hands itch.' },
        { use: 'Read', when: 'with a weapon above +5', msg: 'Your (weapon) violently glows blue for a while and then evaporates.', what: 'This happens 67% of the time. The weapon is gone.' },
        { use: 'Read', when: 'cursed, with a weapon below -5', msg: 'Your (weapon) violently glows black for a while and then evaporates.', what: 'This happens 67% of the time. The weapon is gone.' },
        { use: 'Read', when: 'with a weapon at +9 or more', msg: 'Your (weapon) violently glows blue for a while.', what: 'Nothing changes.' },
        { use: 'Read', when: 'when the weapon ends above +5', msg: 'Your (weapon) suddenly vibrates unexpectedly.', what: 'This happens 14% of the time, and always for elven weapons and artifacts.' },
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
        { use: 'Read', when: 'with a piece too high to gain', msg: 'Your (armor) violently glows silver for a moment.', what: 'Nothing changes.' },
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
        { use: 'Read', when: 'cursed', msg: 'The scroll disintegrates.', what: 'Printed after the first message. It has no effect.' },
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
        { use: 'Read', when: 'cursed, on a cursed piece', msg: 'Your (armor) vibrates.', what: 'The piece loses 1 enchantment and you are stunned.' },
        { use: 'Read', when: 'confused', msg: 'Your (armor) glows purple for a moment.', what: 'It loses its erodeproofing. With a cursed scroll it gains it.' },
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
        { use: 'Read', when: 'cursed', msg: 'Sent in some (monsters).', what: '4 to 6 of them are created around you.' },
        { use: 'Read', when: 'cursed, when only one arrives', msg: 'Sent in (a monster).' },
      ],
      'charging': [
        { use: 'Read', when: 'confused', msg: 'You feel charged up!', what: 'Refills your energy.' },
        { use: 'Read', when: 'cursed and confused', msg: 'You feel discharged.', what: 'Your energy drops to 0.' },
      ],
      'amnesia': [
        { use: 'Read', msg: 'Who was that Maud person anyway?', what: 'Printed 50% of the time in place of the first message.' },
      ],
      'fire': [
        { use: 'Read', when: 'blessed', msg: 'This is a scroll of fire!', what: 'It then asks where to center the explosion.' },
        { use: 'Read', when: 'confused', msg: 'The scroll catches fire and you burn your hands.', what: 'It does 1 damage.' },
        { use: 'Read', when: 'confused, with fire resistance', msg: 'Oh, look, what a pretty fire in your hands.' },
      ],
      'earth': [
        { use: 'Read', when: 'blessed', msg: 'The ceiling rumbles around you!' },
        { use: 'Read', when: 'blessed, with no room for a boulder', msg: 'But nothing else happens.' },
        { use: 'Read', when: 'not blessed', msg: 'You are hit by a boulder!' },
        { use: 'Read', when: 'not blessed, in a hard helmet', msg: 'Fortunately, you are wearing a hard helmet.', what: 'The boulder does 2 damage at most.' },
      ],
      'punishment': [
        { use: 'Read', when: 'blessed or confused', msg: 'You feel guilty.', what: 'You get no ball and chain.' },
        { use: 'Read', when: 'while already chained', msg: 'Your iron ball gets heavier.' },
      ],
      'stinking cloud': [
        { use: 'Read', msg: 'Where do you want to center the cloud?' },
        { use: 'Read', when: 'with the scroll already known', msg: 'Where do you want to center the stinking cloud?' },
        { use: 'Read', when: 'with the spot out of reach', msg: 'The scroll crumbles with a whiff of rotten eggs.', what: 'No cloud forms.' },
      ],
      'teleportation': [
        { use: 'Read', when: 'blessed, or with teleport control', msg: 'Where do you want to be teleported?' },
        { use: 'Read', when: 'cursed or confused, with teleport control', msg: 'To what level do you want to teleport?' },
        { use: 'Read', when: 'on a level that blocks teleporting', msg: 'A mysterious force prevents you from teleporting!' },
        { use: 'Read', when: 'carrying the Amulet, or in the Wizard\'s Tower', msg: 'You feel disoriented for a moment.', what: 'This happens 33% of the time. You stay where you are.' },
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
        { use: 'Read', when: 'cursed', msg: 'Unfortunately, you can\'t grasp the details.', what: 'Printed after the first message. The map is garbled.' },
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
        { use: 'Zap yourself', msg: 'You bash yourself!', what: 'It does 2d12 damage.' },
        { use: 'Zap a monster', when: 'for 5 damage or more', msg: 'The wand hits (the monster)!' },
        { use: 'Zap a monster', when: 'for 4 damage or less', msg: 'The wand hits (the monster).' },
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
        { use: 'Zap yourself', msg: 'Idiot! You\'ve shot yourself!', what: 'It does 4d6 damage.' },
        { use: 'Zap yourself', when: 'with magic resistance', msg: 'The missiles bounce!' },
        { use: 'Zap', when: 'at a wall', msg: 'The magic missile bounces!' },
      ],
      'fire': [
        { use: 'Zap yourself', msg: 'You\'ve set yourself afire!', what: 'It does 12d6 damage.' },
        { use: 'Zap yourself', when: 'with fire resistance', msg: 'You feel rather warm.' },
        { use: 'Zap', when: 'at a wall', msg: 'The bolt of fire bounces!' },
      ],
      'cold': [
        { use: 'Zap yourself', msg: 'You imitate a popsicle!', what: 'It does 12d6 damage.' },
        { use: 'Zap yourself', when: 'with cold resistance', msg: 'You feel a little chill.' },
        { use: 'Zap', when: 'at a wall', msg: 'The bolt of cold bounces!' },
      ],
      'sleep': [
        { use: 'Zap yourself', msg: 'The sleep ray hits you!', what: 'You sleep for 1 to 50 turns.' },
        { use: 'Zap yourself', when: 'with sleep resistance', msg: 'You don\'t feel sleepy!' },
        { use: 'Zap', when: 'at a wall', msg: 'The sleep ray bounces!' },
      ],
      'death': [
        { use: 'Zap yourself', msg: 'You irradiate yourself with pure energy!', what: 'You die.' },
        { use: 'Zap yourself', when: 'in a nonliving or demon form', msg: 'The wand shoots an apparently harmless beam at you.' },
        { use: 'Zap', when: 'at a wall', msg: 'The death ray bounces!' },
      ],
      'lightning': [
        { use: 'Zap yourself', msg: 'You shock yourself!', what: 'It does 12d6 damage. The flash blinds you.' },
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
        { use: 'Put on', msg: 'The amulet disintegrates!', what: 'Printed after either message.' },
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
        { use: 'Put on', when: 'not cursed', msg: 'The (helmet) glows black for a moment.', what: 'It curses itself. The dunce cap prints the same.' },
      ],
      'dunce cap': [
        { use: 'Put on', msg: 'You feel like sitting in a corner.' },
        { use: 'Put on', when: 'with Int below 6', msg: 'You feel giddy.' },
        { use: 'Put on', when: 'not cursed', msg: 'The (cap) glows black for a moment.', what: 'It curses itself. The helm of opposite alignment prints the same.' },
      ],
    },
  },
};
