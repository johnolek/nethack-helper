/* NetHack helper — monsters: the card grid (#/monsters) and one monster's
   page (#/monster/<slug>).  A card shows the game's own data, badges worked
   out from its attacks, and its encyclopedia text.  Notes and the longer
   workings are on the monster's page. */
(function () {
  'use strict';
  var NH = window.NH, h = NH.h;

  // ------------------------------------------------------------- colours --
  var COLOR = { lord: 'magenta', overlord: 'bright-magenta', domestic: 'white', zap: 'bright-blue', gold: 'yellow',
    'dragon silver': 'bright-cyan', paper: 'white', leather: 'brown', wood: 'brown', metal: 'cyan',
    clay: 'brown', cloth: 'brown', glass: 'bright-cyan', iron: 'cyan', flesh: 'red', mineral: 'gray', silver: 'gray' };
  function colorName(c) { return (COLOR[c] || c).replace(/ /g, '-'); }
  function colorClass(c) { return 'c-' + colorName(c); }
  function colorWords(c) { return colorName(c).replace('-', ' ').replace('black', 'dark blue'); }

  // ------------------------------------------------------------- attacks --
  var AT = { bite: 'Bite', claw: 'Claw', kick: 'Kick', butt: 'Butt', tuch: 'Touch', stng: 'Sting', hugs: 'Hug', spit: 'Spit',
    engl: 'Engulf', brea: 'Breath', expl: 'Explodes at you', boom: 'Explodes when killed', gaze: 'Gaze', tent: 'Tentacles',
    weap: 'Weapon', magc: 'Spell', none: 'Passive' };
  var AD = { phys: '', magm: 'magic missile', fire: 'fire', cold: 'cold', slee: 'sleep', disn: 'disintegration', elec: 'shock',
    drst: 'poison (Str)', acid: 'acid', blnd: 'blinds', stun: 'stuns', slow: 'slows', plys: 'paralyzes', drli: 'drains a level',
    dren: 'drains spell power', legs: 'wounds legs', ston: 'stoning', stck: 'sticks to you', sgld: 'steals gold',
    sitm: 'steals an item', sedu: 'charms and steals', tlpt: 'teleports you', rust: 'rusts armor', conf: 'confuses',
    dgst: 'digests you', heal: 'heals you', wrap: 'wraps and drowns', were: 'lycanthropy', drdx: 'poison (Dex)',
    drco: 'poison (Con)', drin: 'eats brain (Int)', dise: 'disease', dcay: 'rots armor', ssex: 'seduces', halu: 'hallucination',
    deth: 'death touch', pest: 'pestilence', famn: 'famine', slim: 'turns you to slime', ench: 'disenchants',
    corr: 'corrodes armor', poly: 'polymorphs you', clrc: 'clerical spells', spel: 'wizard spells', rbre: 'random breath',
    samu: 'steals the Amulet', curs: 'steals an intrinsic' };
  function dice(a) {
    if (a[0] === 'none' && a[1] === 'plys') return '';
    return a[2] ? a[2] + 'd' + a[3] : (a[3] ? '(level+1)d' + a[3] : '');
  }
  /* One attack as card text: a keyword and the rest of the sentence. */
  function attackParts(a) {
    var d = dice(a), eff = AD[a[1]] || (a[1] === 'phys' ? '' : a[1]), rest = d;
    if (eff) rest += (rest ? ', ' : '') + eff;
    if (a[0] === 'weap') rest += (rest ? ' ' : '') + 'plus its weapon';
    if (a[0] === 'none') rest += (rest ? ' ' : '') + 'when you hit it';
    return { kw: AT[a[0]] || a[0], rest: rest };
  }
  function attackText(a) { var p = attackParts(a); return p.kw + (p.rest ? ' ' + p.rest : ''); }
  function attacks(m) { return m.atk.length ? m.atk.map(attackText).join('; ') : 'none'; }
  function active(a) { return a[0] !== 'none' && a[0] !== 'boom' && a[0] !== 'magc'; }
  // mattacku() in src/mhitu.c uses breath and spit only when it is not next to you
  function ranged(a) { return a[0] === 'brea' || a[0] === 'spit'; }
  // For these the dice set how long the effect lasts (make_blinded, drain_en), not HP lost
  var NO_HP_LOSS = { blnd: 1, dren: 1, halu: 1, curs: 1, conf: 1 };
  function hurtsAdjacent(a) {
    if (!active(a) || ranged(a) || !a[2]) return false;
    // gazemu() only takes HP with fire
    if (a[0] === 'gaze') return a[1] === 'fire';
    return !NO_HP_LOSS[a[1]];
  }
  /* HP lost in one turn next to it if every attack hits: { min, max, avg } */
  function damage(m) {
    var d = { min: 0, max: 0, avg: 0 };
    m.atk.filter(hurtsAdjacent).forEach(function (a) {
      d.min += a[2];
      d.max += a[2] * a[3];
      d.avg += a[2] * (a[3] + 1) / 2;
    });
    return d;
  }
  function maxHit(m) { return damage(m).max; }
  function damageText(m) {
    var d = damage(m), plus = armed(m) ? '+' : '';
    if (!d.max) return '0' + plus;
    return (d.min === d.max ? String(d.max) : d.min + '–' + d.max) + plus;
  }
  function armed(m) { return m.atk.some(function (a) { return a[0] === 'weap'; }); }

  // ---------------------------------------------------------- hit points --
  /* newmonhp(), adj_lev() and golemhp() in src/makemon.c (NetHack 5.0). */
  var GOLEM_HP = { STRAW_GOLEM: 20, PAPER_GOLEM: 20, ROPE_GOLEM: 30, LEATHER_GOLEM: 40, GOLD_GOLEM: 60, WOOD_GOLEM: 50,
    FLESH_GOLEM: 40, CLAY_GOLEM: 70, STONE_GOLEM: 100, GLASS_GOLEM: 80, IRON_GOLEM: 120 };
  var RIDERS = { DEATH: 1, PESTILENCE: 1, FAMINE: 1 };
  var ELEMENTALS = { AIR_ELEMENTAL: 1, FIRE_ELEMENTAL: 1, EARTH_ELEMENTAL: 1, WATER_ELEMENTAL: 1 };
  function adultDragon(m) { return m.sym === 'D' && !/^BABY_/.test(m.id); }
  /* The levels it can be created at.  Deeper than its level it gains 1 per 5 levels of
     difference; it gains 1 per 4 levels you are above it; it loses 1 when the dungeon level
     is shallower than its level.  Never more than 1.5 times its level. */
  function levelRange(m) {
    if (m.id === 'WIZARD_OF_YENDOR') return [m.level, 49];
    if (m.level > 49) return [50, 50];
    var hi = Math.min(49, Math.floor(3 * m.level / 2)), lo = m.level <= 1 ? m.level : m.level - 1;
    return [Math.min(lo, hi), hi];
  }
  /* HP of a newly created one at level L: { min, max, avg } or { fixed }. */
  function hpAt(m, L) {
    if (GOLEM_HP[m.id]) return { fixed: GOLEM_HP[m.id] };
    if (RIDERS[m.id]) return { min: 11, max: 80, avg: 45 };
    if (m.level > 49) return { fixed: 2 * (m.level - 6) };
    if (adultDragon(m)) return { min: 5 * L, max: 8 * L, avg: 6.5 * L };
    if (L <= 0) return { min: 2, max: 4, avg: 2.75 };
    return { min: L + 1, max: 8 * L, avg: 4.5 * L };
  }
  function hpText(hp) { return hp.fixed != null ? String(hp.fixed) : hp.min + '–' + hp.max; }
  function hpNotes(m) {
    var r = levelRange(m), out = [];
    if (GOLEM_HP[m.id]) out.push('Golems have the same HP at every level.');
    else if (RIDERS[m.id]) out.push('The Riders roll 10d8 HP at every level.');
    else if (adultDragon(m)) out.push('Adult dragons roll 4 × level + level d4.', 'On the Planes: always 8 × level.');
    else if (m.level === 0) out.push('Level 0 monsters roll 1d4. A 1 counts as 2.');
    else out.push('Rolls level d8.', 'If every die shows 1, it gets 1 more HP.');
    if (ELEMENTALS[m.id]) out.push('On its own elemental plane: three times as much.');
    if (m.id === 'WIZARD_OF_YENDOR') out.push('Each time he is killed he comes back one level higher, up to 49.');
    else if (r[1] > r[0] && !GOLEM_HP[m.id] && !RIDERS[m.id])
      out.push('Created at level ' + r[0] + ' to ' + r[1] + '.', 'Higher deep in the dungeon and when your experience level is well above its own.');
    return out;
  }

  // ------------------------------------------------------ corpse, taming --
  var RES = { fire: 'fire', cold: 'cold', sleep: 'sleep', disint: 'disintegration', elec: 'shock', poison: 'poison', acid: 'acid', stone: 'stoning' };
  function flag(m, f, l) { return (m[l || 'm1'] || []).indexOf(f) >= 0; }
  function leavesCorpse(m) { return m.gen.indexOf('nocorpse') < 0; }
  function deadlyCorpse(m) {
    return m.id === 'COCKATRICE' || m.id === 'CHICKATRICE' || m.id === 'MEDUSA' || m.id === 'GREEN_SLIME' || !!RIDERS[m.id];
  }
  var TELEPATHIC = { FLOATING_EYE: 1, MIND_FLAYER: 1, MASTER_MIND_FLAYER: 1 };
  /* What eating it can give: the candidates corpse_intrinsic() in src/eat.c picks one from. */
  function corpseIntrinsics(m) {
    var out = m.conveys.map(function (r) {
      return { key: r, name: (RES[r] || r) + ' resistance', short: (RES[r] || r) + ' res', temporary: r === 'acid' || r === 'stone' };
    });
    if (flag(m, 'tport')) out.push({ key: 'tport', name: 'teleportitis', short: 'teleportitis' });
    if (flag(m, 'tport_cntrl')) out.push({ key: 'tport_cntrl', name: 'teleport control', short: 'teleport control' });
    if (TELEPATHIC[m.id]) out.push({ key: 'telepathy', name: 'telepathy', short: 'telepathy' });
    if (flag(m, 'giant', 'm2')) out.push({ key: 'str', name: 'Strength', short: 'Strength' });
    return out;
  }
  // should_givit() in src/eat.c: it gives the picked one when its level > rn2(chance)
  var GIVE_CHANCE = { tport: 10, tport_cntrl: 12, telepathy: 1 };
  function givePct(m, x) {
    var count = corpseIntrinsics(m).length;
    if (x.key === 'str') return count === 1 ? 50 : Math.round(100 / count);
    var p = Math.min(1, m.level / (GIVE_CHANCE[x.key] || 15));
    // a killer bee or scorpion gives poison resistance outright one time in four
    if (x.key === 'poison' && (m.id === 'KILLER_BEE' || m.id === 'SCORPION')) p = 0.25 + 0.75 * p;
    return Math.round(100 * p / count);
  }
  function corpse(m) {
    var out = [], id = m.id;
    if (!leavesCorpse(m)) return 'Leaves no corpse.';
    if (id === 'COCKATRICE' || id === 'CHICKATRICE' || id === 'MEDUSA') return 'Eating it, or touching it bare-handed, turns you to stone.';
    if (id === 'GREEN_SLIME') return 'Eating it turns you into green slime.';
    if (RIDERS[id]) return 'Eating it kills you.';
    if (flag(m, 'were', 'm2')) out.push('gives you lycanthropy');
    if (/^(LITTLE_DOG|DOG|LARGE_DOG|KITTEN|HOUSECAT|LARGE_CAT)$/.test(id)) out.push('permanent aggravate monster unless you are an orc or Caveman');
    if (flag(m, 'human', 'm2') || flag(m, 'elf', 'm2') || flag(m, 'dwarf', 'm2') || flag(m, 'gnome', 'm2') || flag(m, 'orc', 'm2'))
      out.push('cannibalism if it is your own race');
    if (flag(m, 'pois')) out.push('poisonous unless you resist poison');
    if (flag(m, 'acid')) out.push('acidic: small damage, never dangerous when old, cures stoning');
    var give = corpseIntrinsics(m).map(function (x) { return x.name + (x.temporary ? ' (for a few turns)' : ''); });
    if (give.length) out.push('can give ' + give.join(', '));
    var special = { LIZARD: 'never rots; cures stoning, shortens stun and confusion', LICHEN: 'never rots', WRAITH: 'gain an experience level',
      NURSE: 'heals you fully', STALKER: 'makes you invisible, then stunned', NEWT: 'sometimes restores spell power',
      BAT: 'stuns you', GIANT_BAT: 'stuns you', QUANTUM_MECHANIC: 'toggles intrinsic speed', CHAMELEON: 'polymorphs you',
      DOPPELGANGER: 'polymorphs you', DISENCHANTER: 'removes one of your intrinsics', DISPLACER_BEAST: 'displacement for a while',
      MIND_FLAYER: 'may raise Intelligence', MASTER_MIND_FLAYER: 'may raise Intelligence',
      SMALL_MIMIC: 'you mimic an object for a while', LARGE_MIMIC: 'you mimic an object for a while', GIANT_MIMIC: 'you mimic an object for a while' };
    if (special[id]) out.push(special[id]);
    if (m.atk.some(function (a) { return a[1] === 'stun' || a[1] === 'halu'; }) || id === 'VIOLET_FUNGUS') out.push('causes hallucination');
    if (!out.length) out.push('nothing special; safe when fresh');
    var s = out.join('; ');
    return s.charAt(0).toUpperCase() + s.slice(1) + '.';
  }
  /* onscary() in src/monmove.c.  Shopkeepers and guards are @, and the Riders are unique. */
  function ignoresElbereth(m) {
    if (m.sym === '@' || m.id === 'MINOTAUR' || m.id === 'ANGEL' || m.gen.indexOf('uniq') >= 0) return true;
    return flag(m, 'minion', 'm2') && m.align > 0;
  }
  function elbereth(m) { return ignoresElbereth(m) ? 'Ignores it.' : 'Respects it.'; }
  /* Taming, checked against the 5.0 source: befriend_with_obj in include/mondata.h,
     dogfood() and tamedog() in src/dog.c, the thrown-food branch in src/dothrow.c,
     maybe_tame() in src/read.c and resist() in src/zap.c. */
  /* The facts about taming it with thrown food, or null when food cannot tame it. */
  function foodTaming(m) {
    if (m.id === 'MONKEY' || m.id === 'APE')
      return ['Throw (t) a banana at it.', 'Other food does nothing, not even peace.'];
    if (!flag(m, 'domestic', 'm2')) return null;
    if (m.sym === 'u')
      return ['Throw (t) an apple or carrot, its favorites.',
        'Also works: any other fruit or vegetable, garlic, wolfsbane, a fresh lichen corpse.',
        'Food rations, lembas, cram and other prepared food: peaceful only.',
        'Meat: nothing.'];
    var facts = ['Throw (t) a tripe ration, meatball or meat stick, its favorites.',
      'Also works: a fresh meat corpse (under 50 turns old, not poisonous or acidic).',
      'Also works: prepared food such as a food ration.',
      'Fruit, vegetables and tins: peaceful only.'];
    if (/^(LITTLE_DOG|DOG|LARGE_DOG)$/.test(m.id)) facts.push('On a full-moon night a dog usually refuses and only turns peaceful.');
    return facts;
  }
  /* Chance it resists a scroll of taming: rn2(100 + 9 - level) < magic resistance. */
  function resistPct(m) {
    var lv = Math.min(50, Math.max(1, m.level));
    return Math.min(100, Math.round(100 * m.mr / (109 - lv)));
  }
  function immuneToTaming(m) { return m.id === 'MEDUSA' || m.id === 'WIZARD_OF_YENDOR' || flag(m, 'wantsarti', 'm3'); }
  function covetous(m) { return ['wantsamul', 'wantsbook', 'wantscand', 'covetous'].some(function (f) { return flag(m, f, 'm3'); }); }
  function magicTameable(m) {
    if (immuneToTaming(m) || resistPct(m) >= 100) return false;
    return !flag(m, 'human', 'm2') && !flag(m, 'demon', 'm2') && !covetous(m);
  }
  function foodTameable(m) { return !!foodTaming(m); }
  function magicTaming(m) {
    if (immuneToTaming(m)) return ['No. Taming magic has no effect.'];
    var r = resistPct(m);
    if (r >= 100) return ['No. It always resists taming magic.'];
    var facts = ['Yes: scroll of taming, charm monster spell or magic harp.'];
    if (flag(m, 'minion', 'm2')) facts = ['Yes if it turned up on its own.', 'One sent by a god: peaceful only.'];
    if (flag(m, 'human', 'm2')) facts = ['No. Humans: peaceful only.'];
    else if (flag(m, 'demon', 'm2')) facts = ['No. Demons: peaceful only, unless you are polymorphed into a demon.'];
    else if (covetous(m)) facts = ['No. It is after the Amulet or an invocation item: peaceful only.'];
    if (r > 0) facts.push('Resists a scroll of taming about ' + r + '% of the time.');
    return facts;
  }
  function tameable(m) { return foodTameable(m) || magicTameable(m); }
  function petDiet(m) {
    var c = flag(m, 'carnivore') || flag(m, 'omnivore'), v = flag(m, 'herbivore') || flag(m, 'omnivore');
    if (flag(m, 'metallivore')) return ['Never gets hungry.', 'Eats metal items lying around, rustable iron first.'];
    if (!c && !v) return ['Never eats and never gets hungry.', 'Feeding it cannot make it tamer.'];
    var fav = [];
    if (c) fav.push('tripe rations', 'meatballs', 'meat sticks');
    if (v) fav.push('apples', 'carrots');
    if (v && m.sym === 'Y') fav.push('bananas');
    var facts = ['Favorite treats: ' + fav.join(', ') + '.'];
    if (c && v) facts.push('Also eats fresh corpses and most other food.');
    else if (c) facts.push('Also eats fresh meat corpses.', 'When hungry: prepared food like food rations.', 'Fruit and vegetables: only when starving.');
    else facts.push('Also eats other fruit, vegetables and lichen corpses.', 'Never eats meat.', 'Prepared food like food rations: only when starving.');
    return facts;
  }
  function alignText(a) {
    if (a === 'unaligned') return 'Unaligned';
    return a > 0 ? 'Lawful (' + a + ')' : a < 0 ? 'Chaotic (' + a + ')' : 'Neutral';
  }
  function traits(m) {
    var out = [], t = function (f, l, s) { if (flag(m, f, l)) out.push(s); };
    t('fly', 'm1', 'flies'); t('swim', 'm1', 'swims'); t('amphibious', 'm1', 'amphibious'); t('walls', 'm1', 'walks through walls');
    t('tunnel', 'm1', 'digs'); t('see_invis', 'm1', 'sees invisible'); t('regen', 'm1', 'regenerates'); t('hide', 'm1', 'hides under items');
    t('conceal', 'm1', 'hides'); t('undead', 'm2', 'undead'); t('demon', 'm2', 'demon'); t('peaceful', 'm2', 'always peaceful');
    t('hostile', 'm2', 'always hostile'); t('domestic', 'm2', 'can be a pet'); t('wander', 'm2', 'wanders'); t('stalk', 'm2', 'follows you up and down stairs');
    t('collect', 'm2', 'picks up items'); t('greedy', 'm2', 'picks up gold'); t('jewels', 'm2', 'picks up gems'); t('magic', 'm2', 'picks up magic items');
    t('infravisible', 'm3', 'visible by infravision'); t('displaces', 'm3', 'swaps places with other monsters');
    return out;
  }
  // --------------------------------------------------------------- badges --
  /* What its attacks do, most severe first.  A badge earned only by a passive
     attack (one that happens when you hit it) is drawn outlined. */
  var BADGES = [
    { label: 'stoning', icon: 'mountain', color: 'red', ads: ['ston'], tip: 'Turns you to stone.' },
    { label: 'slime', icon: 'biohazard', color: 'red', ads: ['slim'], tip: 'Turns you into green slime.' },
    { label: 'death', icon: 'skull', color: 'red', ads: ['deth'], tip: 'Its touch can kill you outright.' },
    { label: 'disease', icon: 'virus', color: 'red', ads: ['dise', 'pest'], tip: 'Makes you ill. The illness kills you unless you cure it.' },
    { label: 'digests', icon: 'bone', color: 'red', ads: ['dgst'], tip: 'Swallows you. You die if it finishes digesting you.' },
    { label: 'drowns', icon: 'ripple', color: 'red', ads: ['wrap'], notKinds: ['engl'], tip: 'Wraps around you. If it is in water, it can drown you.' },
    { label: 'disintegrates', icon: 'atom-2', color: 'red', ads: ['disn'], tip: 'Disintegrates your shield, or your body armor if you have no shield. With neither, it kills you. Disintegration resistance stops it.',
      short: 'Destroys your shield or body armor. With neither, it kills you.' },
    { label: 'drains levels', icon: 'arrow-big-down-lines', color: 'magenta', ads: ['drli'], tip: 'Takes away experience levels.' },
    { label: 'eats brain', icon: 'brain', color: 'magenta', ads: ['drin'], tip: 'Lowers Intelligence. It can also make you forget spells and lose weapon skill. At minimum Intelligence, it kills you.',
      short: 'Lowers Intelligence. At minimum Intelligence, it kills you.' },
    { label: 'disenchants', icon: 'diamond-off', color: 'magenta', ads: ['ench'], tip: 'Lowers the enchantment of your armor or a ring.' },
    { label: 'steals intrinsic', icon: 'dna', color: 'magenta', ads: ['curs'], tip: 'At night, can take away an intrinsic such as a resistance.' },
    { label: 'lycanthropy', icon: 'moon', color: 'magenta', ads: ['were'], tip: 'Gives you lycanthropy.' },
    { label: 'polymorphs', icon: 'masks-theater', color: 'magenta', ads: ['poly'], tip: 'Polymorphs you.' },
    { label: 'poison', icon: 'flask', color: 'green', ads: ['drst', 'drdx', 'drco'], tip: 'Poison lowers a stat or takes extra HP. Rarely, it kills outright. Poison resistance stops it.',
      short: 'Lowers a stat or takes extra HP. Poison resistance stops it.' },
    { label: 'paralysis', icon: 'clock-pause', color: 'yellow', ads: ['plys'], tip: 'Paralyzes you.' },
    { label: 'sleep', icon: 'zzz', color: 'yellow', ads: ['slee'], tip: 'Puts you to sleep. Sleep resistance stops it.' },
    { label: 'engulfs', icon: 'pacman', color: 'yellow', kinds: ['engl'], tip: 'Swallows you. You stay inside until you kill it or it lets you out.' },
    { label: 'grabs', icon: 'hand-grab', color: 'yellow', ads: ['stck'], kinds: ['hugs'], tip: 'Holds you. You cannot move away until it lets go.' },
    { label: 'stuns', icon: 'stars', color: 'yellow', ads: ['stun'], tip: 'Stuns you. While stunned, you move in random directions.' },
    { label: 'confuses', icon: 'spiral', color: 'yellow', ads: ['conf'], tip: 'Confuses you.' },
    { label: 'blinds', icon: 'eye-off', color: 'yellow', ads: ['blnd'], tip: 'Blinds you.' },
    { label: 'slows', icon: 'snail', color: 'yellow', ads: ['slow'], tip: 'Can take away intrinsic speed.' },
    { label: 'hallucination', icon: 'mood-crazy-happy', color: 'yellow', ads: ['halu'], tip: 'Makes you hallucinate.' },
    { label: 'wounds legs', icon: 'shoe-off', color: 'yellow', ads: ['legs'], tip: 'Wounds your legs. Wounded legs stop you kicking and lower how much you can carry.' },
    { label: 'teleports you', icon: 'transfer', color: 'yellow', ads: ['tlpt'], tip: 'Teleports you somewhere else on the level.' },
    { label: 'drains power', icon: 'bolt-off', color: 'yellow', ads: ['dren'], tip: 'Drains your spell power.' },
    { label: 'hunger', icon: 'tools-kitchen-2', color: 'yellow', ads: ['famn'], tip: 'Makes you much hungrier.' },
    { label: 'steals', icon: 'backpack-off', color: 'cyan', ads: ['sgld', 'sitm', 'sedu', 'samu'], tip: 'Steals from you.' },
    { label: 'seduces', icon: 'shirt-off', color: 'cyan', ads: ['ssex'], tip: 'Seduces you. It may talk you out of your armor.' },
    { label: 'rusts', icon: 'droplet-half', color: 'cyan', ads: ['rust'], tip: 'Rusts your metal armor or weapon.' },
    { label: 'corrodes', icon: 'droplets', color: 'cyan', ads: ['corr'], tip: 'Corrodes your armor or weapon.' },
    { label: 'rots', icon: 'leaf-off', color: 'cyan', ads: ['dcay'], tip: 'Rots your leather or wooden armor.' },
    { label: 'fire', icon: 'flame', color: 'white', ads: ['fire'], tip: 'Fire damage. Can burn scrolls, potions and spellbooks. Fire resistance stops the damage.' },
    { label: 'cold', icon: 'snowflake', color: 'white', ads: ['cold'], tip: 'Cold damage. Can freeze and shatter potions. Cold resistance stops the damage.' },
    { label: 'shock', icon: 'bolt', color: 'white', ads: ['elec'], tip: 'Shock damage. Can blow up rings and wands. Shock resistance stops the damage.' },
    { label: 'acid', icon: 'droplet', color: 'white', ads: ['acid'], tip: 'Acid damage on about 1 hit in 3. Acid resistance stops it.' },
    { label: 'magic missile', icon: 'meteor', color: 'white', ads: ['magm'], tip: 'Magic missile damage. Magic resistance stops it.' },
    { label: 'breath', icon: 'wind', color: 'white', ads: ['rbre'], tip: 'Breathes a random kind of dragon breath.' },
    { label: 'explodes', icon: 'bomb', color: 'white', kinds: ['boom'], tip: 'Explodes when it dies. The blast hurts everything next to it.' },
    { label: 'spells', icon: 'wand', color: 'blue', ads: ['clrc', 'spel'], tip: 'Casts spells.' },
    { label: 'heals you', icon: 'lifebuoy', color: 'bright-green', ads: ['heal'], tip: 'Heals you while you wield no weapon and wear no armor.' }
  ];
  /* An attack earns a badge by its effect (ads) or its kind (kinds). */
  function badgeAttacks(m, b) {
    return m.atk.filter(function (a) {
      if ((b.notKinds || []).indexOf(a[0]) >= 0) return false;
      return (b.ads || []).indexOf(a[1]) >= 0 || (b.kinds || []).indexOf(a[0]) >= 0;
    });
  }
  /* The badges it earns: [{ badge, passive, atks }]. */
  function badges(m) {
    var out = [];
    BADGES.forEach(function (b) {
      var atks = badgeAttacks(m, b);
      if (!atks.length) return;
      out.push({ badge: b, passive: atks.every(function (a) { return a[0] === 'none'; }), atks: atks });
    });
    return out;
  }
  function badgeTip(x) {
    return cap(x.badge.label) + (x.passive ? ', when you hit it. ' : '. ') + (x.badge.short || x.badge.tip);
  }
  function badgeEl(cls, tip, label, attrs) {
    return h('span', Object.assign({ class: 'mbadge ' + cls, 'data-tip': tip }, attrs), label);
  }
  function foodBadge(m, attrs) {
    if (!foodTameable(m)) return null;
    return badgeEl('b-bright-green', 'Throwing the right food at it tames it.', 'tame: food', attrs);
  }
  function untameableBadge(m, attrs) {
    if (tameable(m)) return null;
    return badgeEl('b-gray', 'Neither food nor taming magic makes it a pet.', 'untameable', attrs);
  }
  function elberethBadge(m, attrs) {
    if (!ignoresElbereth(m)) return null;
    return badgeEl('b-red passive', 'Elbereth does not scare it.', 'no Elbereth', attrs);
  }
  function traitBadges(m, attrs) {
    var out = [];
    if (m.atk.some(function (a) { return ranged(a) || a[0] === 'gaze'; })) out.push(badgeEl('b-gray', 'Attacks from a distance.', 'ranged', attrs));
    if (m.gen.indexOf('lgroup') >= 0) out.push(badgeEl('b-gray', 'Turns up in a group. Two times in three the group is large.', 'large groups', attrs));
    else if (m.gen.indexOf('sgroup') >= 0) out.push(badgeEl('b-gray', 'Half the time it turns up with a small group.', 'groups', attrs));
    if (flag(m, 'stalk', 'm2')) out.push(badgeEl('b-gray', 'Follows you up or down stairs when it is next to you.', 'follows on stairs', attrs));
    if (flag(m, 'tport')) out.push(badgeEl('b-gray', 'Teleports around the level.', 'teleports', attrs));
    if (flag(m, 'wallwalk')) out.push(badgeEl('b-gray', 'Moves through walls and solid rock.', 'through walls', attrs));
    if (flag(m, 'hide') || flag(m, 'conceal')) out.push(badgeEl('b-gray', 'Hides until you come close.', 'hides', attrs));
    if (flag(m, 'peaceful', 'm2')) out.push(badgeEl('b-gray', 'Always peaceful when it is created.', 'peaceful', attrs));
    return out;
  }
  function corpseBadges(m, attrs) {
    if (!leavesCorpse(m)) return [];
    if (deadlyCorpse(m)) return [badgeEl('b-red', corpse(m), 'deadly corpse', attrs)];
    var out = [];
    if (flag(m, 'were', 'm2')) out.push(badgeEl('b-magenta', 'Eating it gives you lycanthropy.', 'lycanthropy corpse', attrs));
    if (flag(m, 'pois')) out.push(badgeEl('b-green', 'Eating it usually costs Strength and HP. Poison resistance stops it.', 'poisonous corpse', attrs));
    if (flag(m, 'acid')) out.push(badgeEl('b-white', 'Eating it does a little acid damage. It cures stoning.', 'acidic corpse', attrs));
    var gains = corpseIntrinsics(m).filter(function (x) { return !x.temporary && givePct(m, x) > 0; });
    if (gains.length) {
      var tip = 'Chance that eating one corpse gives you: ' + gains.map(function (x) { return x.name + ' ' + givePct(m, x) + '%'; }).join(', ') + '.';
      out.push(badgeEl('b-bright-cyan', tip, 'gives ' + gains.map(function (x) { return x.short; }).join(', '), attrs));
    }
    return out;
  }
  function badgeRow(els) {
    var shown = els.filter(Boolean);
    if (!shown.length) return null;
    return h('span', { class: 'mc-badges' }, shown);
  }
  // Elbereth has its own line on the full card. Most monsters can be tamed with magic.
  function cardBadges(m) {
    var attrs = { tabindex: 0 };
    return badgeRow(traitBadges(m, attrs).concat(foodBadge(m, attrs), untameableBadge(m, attrs), corpseBadges(m, attrs)));
  }
  function effectIcons(m, attrs) {
    var found = badges(m);
    if (!found.length) return null;
    return h('span', { class: 'mc-effects' }, found.map(function (x) {
      var cls = 'mc-effect b-' + x.badge.color + (x.passive ? ' passive' : '');
      return h('span', Object.assign({ class: cls, 'data-tip': badgeTip(x) }, attrs), [NH.icon(x.badge.icon), h('span', { class: 'visually-hidden' }, x.badge.label)]);
    }));
  }
  // Most monsters can be tamed with magic and respect Elbereth
  function miniBadges(m) {
    return badgeRow([elberethBadge(m, {})].concat(traitBadges(m, {}), foodBadge(m, {}), untameableBadge(m, {}), corpseBadges(m, {})));
  }

  var FREQ = ['never at random', 'very rare', 'rare', 'uncommon', 'common', 'very common', 'very common', 'very common'];
  function randomlyGenerated(m) { return m.freq > 0 && m.gen.indexOf('nogen') < 0 && m.gen.indexOf('uniq') < 0; }
  function frequencyWord(m) {
    if (m.gen.indexOf('uniq') >= 0) return 'Unique';
    if (!randomlyGenerated(m)) return 'Never at random';
    return cap(FREQ[m.freq]);
  }
  function groupsAndPlaces(m) {
    var g = [];
    if (m.gen.indexOf('lgroup') >= 0) g.push('in large groups');
    else if (m.gen.indexOf('sgroup') >= 0) g.push('in small groups');
    if (m.gen.indexOf('hell') >= 0) g.push('only in Gehennom');
    else if (m.gen.indexOf('nohell') >= 0) g.push('not in Gehennom');
    return g;
  }
  function appears(m) { return [frequencyWord(m)].concat(groupsAndPlaces(m)).join(', '); }
  function genTip(m) {
    if (!randomlyGenerated(m)) return 'Never created as a random monster.';
    return 'Frequency ' + m.freq + ' of 5. On the same level, a 4 appears twice as often as a 2.';
  }
  function nameOf(m) { return m.male ? m.male + ' / ' + m.female : m.name; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // ------------------------------------------------------------ the cards --
  var N = function (m) { return (NH.monsterNotes || {})[m.id]; };
  function symText(m) { return m.sym === ' ' ? ' ' : m.sym; }
  function rangedTip(m) {
    var parts = m.atk.filter(function (a) { return ranged(a) && a[2]; }).map(attackText);
    return parts.length ? ' Only from a distance: ' + parts.join('; ') + '.' : '';
  }
  function hitTip(m) {
    var d = damage(m);
    if (!d.max) return (armed(m) ? 'Its damage comes from whatever weapon it holds.' : 'No attacks that take HP when it is next to you.') + rangedTip(m);
    return 'HP it takes in one turn next to you if every attack hits. Average ' + Math.round(d.avg) + '.' + (armed(m) ? ' Plus the weapon it holds.' : '');
  }
  function damageCell(m, attrs) {
    var d = damage(m), label = d.max ? 'dmg ≈' + Math.round(d.avg) : 'dmg';
    return h('span', Object.assign({ 'data-tip': hitTip(m) }, attrs), [NH.icon('sword'), h('b', null, damageText(m)), h('small', null, label)]);
  }
  function hpCell(m, attrs) {
    var x = hpAt(m, m.level), label = x.fixed != null ? 'hp' : 'hp ≈' + Math.round(x.avg);
    return h('span', Object.assign({ 'data-tip': hpTip(m) }, attrs), [NH.icon('heart'), h('b', null, hpText(x)), h('small', null, label)]);
  }
  function hpTip(m) {
    var x = hpAt(m, m.level);
    if (x.fixed != null) return 'Always ' + x.fixed + ' hit points.';
    return 'Hit points when created at level ' + m.level + ': ' + x.min + ' to ' + x.max + ', about ' + Math.round(x.avg) + '.';
  }
  function levelTip(m) {
    var r = levelRange(m);
    if (r[0] === r[1]) return 'Level ' + m.level + '.';
    return 'Level ' + m.level + '. Created at level ' + r[0] + ' to ' + r[1] + ': higher deeper down and when your level is well above its own.';
  }
  function encyclopedia(m) {
    var t = (NH.monsterText || {})[m.id];
    if (!t || !t.length) return [h('p', { class: 'none' }, 'The game has no encyclopedia entry for this one.')];
    return t.map(function (p) {
      return p.indexOf('— ') === 0 ? h('p', { class: 'cite' }, p) : h('p', null, p);
    });
  }

  // ------------------------------------------------------------ stat bars --
  // A monster at speed 12, your own speed without intrinsic speed, fills half the bar
  var SPEED_FULL = 24;
  function speedFill(m) { return Math.min(1, m.speed / SPEED_FULL); }
  // Monster AC runs from 10 down to -10
  function acFill(m) { return Math.max(0, Math.min(1, (10 - m.ac) / 20)); }
  function mrFill(m) { return Math.min(1, m.mr / 100); }
  // 14 of the 385 monsters are above difficulty 30
  var DIFF_FULL = 30;
  function diffFill(m) { return Math.min(1, m.diff / DIFF_FULL); }
  function statBars(m) {
    return [
      { icon: 'run', label: 'Speed', value: String(m.speed), fill: speedFill(m), mark: 12 / SPEED_FULL,
        tip: 'Speed ' + m.speed + '. The mark is 12, your speed without intrinsic speed.' },
      { icon: 'shield', label: 'AC', value: String(m.ac), fill: acFill(m), tip: 'Armor class ' + m.ac + '. Lower is harder to hit. The bar fills as AC drops.' },
      { icon: 'sparkles', label: 'MR', value: m.mr + '%', fill: mrFill(m), tip: 'Magic resistance ' + m.mr + '%: how often it resists wands and spells.' },
      { icon: 'stairs-down', label: 'Diff', value: String(m.diff), fill: diffFill(m),
        tip: 'Difficulty ' + m.diff + '. It can appear at random once (dungeon level + your level) ÷ 2 reaches ' + m.diff + '. The bar is full at ' + DIFF_FULL + '.' }
    ];
  }
  // A bar too long to leave room after it keeps the value inside its end
  function valueStart(bar, filled, width) {
    var after = Math.max(bar.label.length, filled) + 1;
    if (after + bar.value.length <= width) return after;
    return filled - bar.value.length;
  }
  /* A stat as one line of text in inverse video up to its value, the way the
     game's hitpointbar option draws HP on the status line. */
  function barText(bar, width) {
    var filled = Math.round(bar.fill * width);
    var start = valueStart(bar, filled, width);
    var text = (bar.label + ' '.repeat(start - bar.label.length) + bar.value).padEnd(width);
    var markAt = bar.mark == null ? null : Math.round(bar.mark * width);
    var cuts = [0, filled, width].concat(markAt == null ? [] : [markAt, markAt + 1]);
    cuts.sort(function (a, b) { return a - b; });
    var runs = [];
    for (var i = 0; i + 1 < cuts.length; i++) {
      var from = cuts[i], to = cuts[i + 1];
      if (to === from) continue;
      var cls = (from === markAt ? 'mark ' : '') + (from < filled ? 'inv' : '');
      runs.push(h('span', { class: cls.trim() || null }, text.slice(from, to)));
    }
    return h('span', { class: 'mc-bar-text' }, runs);
  }
  function statLines(m, width, attrs) {
    return statBars(m).map(function (bar) {
      return h('span', Object.assign({ class: 'mc-bar', 'data-tip': bar.tip }, attrs), [NH.icon(bar.icon), barText(bar, width)]);
    });
  }
  function elberethLine(m) {
    var ignores = ignoresElbereth(m);
    return h('span', { class: 'mc-elbereth', tabindex: 0, 'data-tip': ignores ? 'Elbereth does not scare it.' : 'Elbereth scares it while you stand on the engraving.' },
      [NH.icon('writing-sign'), 'Elbereth', h('b', { class: ignores ? 'c-red' : 'c-green' }, ignores ? 'ignores it' : 'scares it')]);
  }
  var RARITY_COLORS = [null, 'magenta', 'blue', 'cyan', 'green', 'gray'];
  function rarityColor(m) { return randomlyGenerated(m) ? RARITY_COLORS[Math.min(5, m.freq)] : 'gray'; }
  /* Five pips, one lit for each step of the game's 1 to 5 frequency. */
  function rarityPips(m) {
    if (!randomlyGenerated(m)) return null;
    var pips = [];
    for (var step = 1; step <= 5; step++) pips.push(h('span', { class: step <= m.freq ? 'on' : null }));
    return h('span', { class: 'mc-pips', 'aria-hidden': 'true' }, pips);
  }
  function rarityLine(m) {
    var rest = groupsAndPlaces(m).map(function (words) { return ', ' + words; }).join('');
    return h('span', { class: 'mc-gen b-' + rarityColor(m), tabindex: 0, 'data-tip': genTip(m) }, [rarityPips(m), h('b', null, frequencyWord(m)), rest]);
  }
  var CARD_BAR_WIDTH = 32;
  function cardStats(m) {
    return h('div', { class: 'mc-stats' }, statLines(m, CARD_BAR_WIDTH, { tabindex: 0 }).concat(elberethLine(m), rarityLine(m)));
  }

  /* The full card on a monster's page. */
  function card(m) {
    var name = cap(nameOf(m));
    return h('article', { class: 'mcard', 'aria-label': 'Card: ' + name }, [
      h('header', { class: 'mc-head' }, [h('h2', { class: 'mc-name', 'data-tip': name.length > 20 ? name : null }, name),
        effectIcons(m, { tabindex: 0 }),
        h('span', { class: 'mc-lvl', tabindex: 0, 'data-tip': levelTip(m), 'aria-label': 'Level ' + m.level }, String(m.level))]),
      h('div', { class: 'mc-art' }, NH.tile(m.tile, 192, cap(m.name))),
      h('div', { class: 'mc-type' }, [h('span', null, cap(m.cls)),
        h('span', { class: 'mc-sym ' + colorClass(m.color), tabindex: 0, 'data-tip': 'On the map: ' + (m.sym === ' ' ? 'a blank space' : m.sym) + ' in ' + colorWords(m.color) + '.',
          'aria-label': 'Map symbol ' + m.sym }, symText(m))]),
      h('div', { class: 'mc-damage-hp' }, [damageCell(m, { tabindex: 0 }), hpCell(m, { tabindex: 0 })]),
      cardStats(m),
      cardBadges(m),
      h('div', { class: 'mc-text' }, encyclopedia(m))
    ]);
  }

  /* The small card in the grid: a link to the monster's page. */
  function miniLabel(m, badgeEls) {
    var words = [cap(nameOf(m)), 'level ' + m.level, 'damage ' + damageText(m).replace('+', ' plus weapon'), 'hit points ' + hpText(hpAt(m, m.level))];
    var effects = badges(m).map(function (x) { return x.badge.label; });
    var labels = badgeEls ? Array.prototype.map.call(badgeEls.children, function (b) { return b.textContent; }) : [];
    return words.concat(effects, labels).join(', ');
  }
  var MINI_BAR_WIDTH = 18;
  function mini(m) {
    var name = cap(nameOf(m)), badgeEls = miniBadges(m);
    return h('a', { class: 'mcard mini', href: '#/monster/' + NH.monSlug(m), 'aria-label': miniLabel(m, badgeEls) }, [
      h('span', { class: 'mc-head' }, [h('span', { class: 'mc-name', 'data-tip': name.length > 13 ? name : null }, name),
        h('span', { class: 'mc-lvl', 'data-tip': levelTip(m) }, String(m.level))]),
      h('span', { class: 'mc-art' }, [NH.tile(m.tile, 64), effectIcons(m, {})]),
      h('span', { class: 'mc-damage-hp' }, [
        h('span', { class: 'mc-sym ' + colorClass(m.color), 'data-tip': cap(m.cls) + '. On the map: ' + (m.sym === ' ' ? 'a blank space' : m.sym) + ' in ' + colorWords(m.color) + '.' }, symText(m)),
        damageCell(m, {}),
        hpCell(m, {})]),
      h('span', { class: 'mc-stats' }, statLines(m, MINI_BAR_WIDTH, {})),
      badgeEls
    ]);
  }

  // -------------------------------------------------------------- the grid --
  var SORTS = {
    game: { label: 'Game order, by symbol' },
    level: { label: 'Level', f: function (a, b) { return a.level - b.level || a.diff - b.diff; } },
    diff: { label: 'Difficulty', f: function (a, b) { return a.diff - b.diff || a.level - b.level; } },
    hit: { label: 'Damage per turn', f: function (a, b) { return maxHit(b) - maxHit(a); } },
    hp: { label: 'Hit points', f: function (a, b) { return avgHp(b) - avgHp(a); } },
    speed: { label: 'Speed', f: function (a, b) { return b.speed - a.speed; } },
    name: { label: 'Name', f: function (a, b) { return a.name < b.name ? -1 : a.name > b.name ? 1 : 0; } }
  };
  var SHOW = { all: 'Every monster', random: 'Can appear at random', food: 'Tameable with food', geno: 'Can be genocided' };
  function avgHp(m) { var x = hpAt(m, m.level); return x.fixed != null ? x.fixed : x.avg; }
  var VIEW_KEY = 'nethack-helper.monsters.view2';

  function gridPage(view) {
    NH.setTitle('Monsters');
    var all = NH.monsters, order = {};
    all.forEach(function (m, i) { order[m.id] = i; });
    var st = NH.store.get(VIEW_KEY, null) || {};
    st = { q: st.q || '', syms: st.syms || [], show: SHOW[st.show] ? st.show : 'all', sort: SORTS[st.sort] ? st.sort : 'game' };
    function save() { NH.store.set(VIEW_KEY, st); }

    var letters = [], clsOf = {}, colorOf = {};
    all.forEach(function (m) { if (letters.indexOf(m.sym) < 0) { letters.push(m.sym); clsOf[m.sym] = m.cls; colorOf[m.sym] = m.color; } });
    var q = h('input', { type: 'search', value: st.q, placeholder: 'Name', 'aria-label': 'Search monsters by name' });
    var syms = NH.multiSelect({
      label: 'Symbols', placeholder: 'Symbol or kind, e.g. d or dog', selected: st.syms,
      options: letters.map(function (l) {
        var g = '<span class="g ' + colorClass(colorOf[l]) + '">' + NH.esc(l === ' ' ? ' ' : l) + '</span>';
        return { value: l, label: (l === ' ' ? 'space' : l) + ' ' + clsOf[l], html: g + ' ' + NH.esc(cap(clsOf[l])), chip: g + ' ' + NH.esc(cap(clsOf[l])),
          match: function (s) { return (s.length === 1 && l === s) || clsOf[l].toLowerCase().indexOf(s.toLowerCase()) >= 0; } };
      }),
      rank: function (o, s) { return o.value === s ? 2 : o.value.toLowerCase() === s.toLowerCase() ? 1 : 0; },
      onchange: function (v) { st.syms = v; save(); apply(); }
    });
    var show = h('select', { 'aria-label': 'Which monsters' }, Object.keys(SHOW).map(function (k) { return h('option', { value: k, selected: st.show === k }, SHOW[k]); }));
    var sort = h('select', { 'aria-label': 'Sort by' }, Object.keys(SORTS).map(function (k) { return h('option', { value: k, selected: st.sort === k }, 'Sort: ' + SORTS[k].label); }));
    var count = h('p', { class: 'count', role: 'status' });
    var out = h('div', { class: 'mcards' });

    function apply() {
      var s = st.q.trim().toLowerCase();
      var rows = all.filter(function (m) {
        if (st.syms.length && st.syms.indexOf(m.sym) < 0) return false;
        if (s && (m.name + ' ' + (m.male || '') + ' ' + (m.female || '')).toLowerCase().indexOf(s) < 0) return false;
        if (st.show === 'food') return foodTameable(m);
        if (st.show === 'random') return randomlyGenerated(m);
        if (st.show === 'geno') return m.gen.indexOf('geno') >= 0;
        return true;
      });
      out.textContent = '';
      count.textContent = rows.length === all.length ? 'All ' + all.length + ' monsters' : rows.length + ' of ' + all.length + ' monsters';
      if (!rows.length) { out.appendChild(h('p', { class: 'empty' }, 'No monster matches.')); return; }
      if (st.sort === 'game') {
        var groups = [], by = {};
        rows.forEach(function (m) { if (!by[m.sym]) { by[m.sym] = []; groups.push(m.sym); } by[m.sym].push(m); });
        groups.forEach(function (g) {
          var ms = by[g];
          out.appendChild(h('h2', { class: 'mgroup no-id', id: 'sym-' + symSlug(g) }, [
            h('span', { class: 'g ' + colorClass(ms[0].color) }, g === ' ' ? ' ' : g), cap(ms[0].cls)]));
          out.appendChild(h('div', { class: 'mgrid' }, ms.map(mini)));
        });
      } else {
        rows = rows.slice().sort(function (a, b) { return SORTS[st.sort].f(a, b) || order[a.id] - order[b.id]; });
        out.appendChild(h('div', { class: 'mgrid' }, rows.map(mini)));
      }
    }
    q.addEventListener('input', function () { st.q = q.value; save(); apply(); });
    show.addEventListener('change', function () { st.show = show.value; save(); apply(); });
    sort.addEventListener('change', function () { st.sort = sort.value; save(); apply(); });

    view.appendChild(h('h1', null, [h('span', { class: 'g c-red', 'aria-hidden': 'true' }, 'd'), 'Monsters']));
    view.appendChild(h('div', { class: 'filterbar mfilters' }, [q, syms, show, sort]));
    view.appendChild(count);
    view.appendChild(out);
    apply();
  }
  function symSlug(s) {
    if (/[a-z]/.test(s)) return 'l' + s;
    if (/[A-Z]/.test(s)) return 'u' + s.toLowerCase();
    return 'c' + s.charCodeAt(0);
  }

  // ------------------------------------------------------ one monster page --
  function section(title, kids) { return [h('h2', null, title)].concat(kids); }
  function dl(rows) {
    var d = h('dl', { class: 'facts' });
    rows.forEach(function (r) { if (r[1]) { d.appendChild(h('dt', null, r[0])); d.appendChild(h('dd', null, r[1])); } });
    return d;
  }
  function hpTable(m) {
    var r = levelRange(m), rows = [];
    if (GOLEM_HP[m.id] || RIDERS[m.id] || m.level > 49) {
      var x = hpAt(m, m.level);
      return h('p', null, [h('b', null, hpText(x)), x.avg ? ' hit points, about ' + Math.round(x.avg) + ' on average.' : ' hit points.']);
    }
    for (var L = r[0]; L <= r[1]; L++) rows.push(L);
    if (rows.length > 12) rows = rows.slice(0, 6).concat([null], rows.slice(-2));
    var tb = h('tbody', null, rows.map(function (L) {
      if (L == null) return h('tr', null, h('td', { colspan: 3, class: 'mute' }, '…'));
      var x = hpAt(m, L);
      return h('tr', { class: L === m.level ? 'base' : null }, [h('td', { class: 'num' }, String(L) + (L === m.level ? ' (its level)' : '')),
        h('td', { class: 'num' }, x.min + '–' + x.max), h('td', { class: 'num' }, String(Math.round(x.avg)))]);
    }));
    return h('table', { class: 'hp' }, [
      h('thead', null, h('tr', null, [h('th', { class: 'num' }, 'Created at level'), h('th', { class: 'num' }, 'Hit points'), h('th', { class: 'num' }, 'Average')])), tb]);
  }
  function attackTable(m) {
    if (!m.atk.length) return h('p', null, 'It has no attacks.');
    var tb = h('tbody', null, m.atk.map(function (a) {
      var d = dice(a), max = a[2] && active(a) ? a[2] * a[3] : null, eff = AD[a[1]];
      return h('tr', null, [h('td', null, AT[a[0]] || a[0]), h('td', { class: 'num' }, d || '–'),
        h('td', { class: 'num' }, max ? String(max) : '–'),
        h('td', null, (eff || 'physical') + (a[0] === 'weap' ? ', plus the damage of its weapon' : '') +
          (a[0] === 'none' ? '; happens to you when you hit it' : '') + (a[0] === 'boom' ? '; happens when it dies' : ''))]);
    }));
    return h('table', null, [h('thead', null, h('tr', null, [
      h('th', null, 'Attack'), h('th', { class: 'num' }, 'Dice'), h('th', { class: 'num' }, 'Most'), h('th', null, 'Effect')])), tb]);
  }

  function effectList(m) {
    var found = badges(m);
    if (!found.length) return null;
    return dl(found.map(function (x) { return [cap(x.badge.label), x.badge.tip]; }));
  }
  function damageSummary(m) {
    var d = damage(m);
    return d.min + ' to ' + d.max + ' HP a turn next to you if every attack hits. Average ' + Math.round(d.avg) + '.' +
      (armed(m) ? ' Its weapon adds more.' : '');
  }
  function monsterPage(view, p) {
    var m = NH.monBySlug(p.slug);
    if (!m) {
      NH.setTitle('Monster');
      view.appendChild(h('h1', null, 'No such monster'));
      view.appendChild(h('p', null, ['There is no monster called "' + p.slug + '". ', h('a', { href: '#/monsters' }, 'See them all'), '.']));
      return;
    }
    NH.setTitle(cap(m.name));
    view.className = 'mpage';
    var n = N(m), all = NH.monsters, i = all.indexOf(m), kin = all.filter(function (x) { return x.sym === m.sym; });
    var prev = all[i - 1], next = all[i + 1];

    view.appendChild(h('p', { class: 'crumbs' }, [h('a', { href: '#/monsters' }, 'Monsters'), ' / ',
      h('span', { class: 'g ' + colorClass(m.color) }, symText(m)), ' ' + cap(m.cls)]));
    view.appendChild(h('h1', null, cap(nameOf(m))));
    var body = h('div', { class: 'mdetail-body' });
    var parts = [];
    if (n) parts = parts.concat(section('Notes', [dl([['What it does', n.does.length && NH.factList(n.does)], ['Eating it', n.corpse.length && NH.factList(n.corpse)]])]));
    parts = parts.concat(
      section('Hit points', [hpTable(m), NH.factList(hpNotes(m))].concat(NH.sources('Hit points · src/makemon.c newmonhp()'))),
      section('Attacks', [attackTable(m), maxHit(m) ? h('p', { class: 'mute' }, damageSummary(m)) : null, effectList(m), NH.sources('src/mhitu.c mattacku()')]),
      section('Eating it', [h('p', null, corpse(m)), NH.sources('Corpse · src/eat.c cprefx() · src/eat.c cpostfx() · src/eat.c should_givit()')]),
      section('Taming', [dl([['With food', foodTameable(m) ? NH.factList(foodTaming(m)) : 'No.'], ['With magic', NH.factList(magicTaming(m))], ['As a pet', tameable(m) ? NH.factList(petDiet(m)) : '']]), NH.sources('Domestic animal · src/dog.c tamedog() · src/dog.c dogfood()')]),
      section('Everything else', [dl([
        ['Elbereth', elbereth(m)],
        ['Alignment', alignText(m.align)],
        ['Resists', m.res.map(function (r) { return RES[r] || r; }).join(', ')],
        ['Traits', cap(traits(m).join(', '))],
        ['Appears', appears(m) + (m.gen.indexOf('geno') >= 0 ? '. Can be genocided.' : '. Cannot be genocided.')],
        ['Body', cap(m.size) + ', weight ' + m.wt + ', ' + m.nutr + ' nutrition'],
        ['Female', m.female && m.female !== m.name ? cap(m.female) : '']
      ]), NH.sources('Elbereth · src/monmove.c onscary() · src/makemon.c m_initgrp()')]));
    parts.forEach(function (x) { if (x) body.appendChild(x); });
    body.appendChild(NH.monsterSources(m, n));

    var side = h('div', { class: 'mdetail-card' }, [card(m)]);
    if (m.male && m.female) side.appendChild(h('p', { class: 'alt' }, [NH.tile(m.tile + 1, 48), h('span', null, cap(m.female))]));
    view.appendChild(h('div', { class: 'mdetail' }, [side, body]));

    if (kin.length > 1) {
      view.appendChild(h('h2', { class: 'kin-h' }, ['More ', h('span', { class: 'g ' + colorClass(m.color) }, symText(m))]));
      view.appendChild(h('ul', { class: 'kin' }, kin.map(function (x) {
        return h('li', null, h('a', { href: '#/monster/' + NH.monSlug(x), 'aria-current': x === m ? 'page' : null },
          [NH.tile(x.tile, 32), h('span', null, cap(x.name)), h('small', null, String(x.level))]));
      })));
    }
    view.appendChild(h('p', { class: 'pager' }, [
      prev ? h('a', { href: '#/monster/' + NH.monSlug(prev), rel: 'prev' }, '< ' + cap(prev.name)) : h('span'),
      next ? h('a', { href: '#/monster/' + NH.monSlug(next), rel: 'next' }, cap(next.name) + ' >') : h('span')]));
  }

  NH.route('monsters', gridPage);
  NH.route('monster/:slug', monsterPage);
})();
