/** Something a role may start with beyond its kit */
export interface KitExtra {
  item: string;
  /** "always", or the share of games, such as "1 in 6" */
  chance: string;
}

// u_init_role() in src/u_init.c hands these out. The chances are worked out from the order of its rn2() calls.
// Keyed by the role's name
export const STARTING_KIT_EXTRAS: Record<string, KitExtra[]> = {
  Archeologist: [
    { item: 'tin opener', chance: '1 in 10' },
    { item: 'oil lamp', chance: '9 in 40' },
    { item: 'magic marker', chance: '27 in 200' },
  ],
  Barbarian: [{ item: 'oil lamp', chance: '1 in 6' }],
  Healer: [
    { item: '1001 to 2000 gold', chance: 'always' },
    { item: 'oil lamp', chance: '1 in 25' },
  ],
  Knight: [{ item: 'intrinsic jumping, like a knight in chess', chance: 'always' }],
  Monk: [
    { item: 'a spellbook of healing, protection or confuse monster', chance: 'always' },
    { item: 'magic marker', chance: '1 in 4' },
    { item: 'oil lamp', chance: '3 in 40' },
  ],
  Priest: [
    { item: 'magic marker', chance: '1 in 5' },
    { item: 'oil lamp', chance: '2 in 25' },
  ],
  Rogue: [{ item: 'blindfold', chance: '1 in 5' }],
  Samurai: [{ item: 'blindfold', chance: '1 in 5' }],
  Tourist: [
    { item: 'up to 1000 gold', chance: 'always' },
    { item: 'tin opener', chance: '1 in 25' },
    { item: 'leash', chance: 'about 1 in 26' },
    { item: 'towel', chance: 'about 1 in 27' },
    { item: 'magic marker', chance: 'about 1 in 23' },
  ],
  Valkyrie: [{ item: 'oil lamp', chance: '1 in 6' }],
  Wizard: [{ item: 'blindfold', chance: '1 in 5' }],
};
