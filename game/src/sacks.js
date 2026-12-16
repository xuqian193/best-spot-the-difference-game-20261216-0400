// The 36 sacks of the dead letter office. Every sack is its own named
// delivery with its own palette and counter sign; totals shown in the
// HUD and atlas are computed from this table, never typed in.
const SACK_DEFS = [
  ['Mrs. Alvarez writes home', 'PARCELS IN', ['#c96f4a', '#e9c46a', '#2a9d8f', '#e76f51', '#f4f1de', '#457b9d']],
  ['The lighthouse keeper', 'LAST POST 6PM', ['#1d3557', '#e63946', '#f1faee', '#a8dadc', '#ffb703', '#457b9d']],
  ['A wedding in June', 'FRAGILE — CAKE', ['#f7cad9', '#ffffff', '#e9c46a', '#b5838d', '#a8dadc', '#e5989b']],
  ['The football club kit', 'BOOTS & BALLS', ['#d90429', '#ffffff', '#023e8a', '#ffb703', '#2a9d8f', '#222222']],
  ['Grandma sends jam', 'THIS SIDE UP', ['#bc4749', '#386641', '#f2cc8f', '#6a994e', '#a7c957', '#7f5539']],
  ['The night train crew', 'SLEEPER CAR 9', ['#3d405b', '#e07a5f', '#f2cc8f', '#81b29a', '#f4f1de', '#9b5de5']],
  ['A magician, retired', 'NO RABBITS', ['#9b2226', '#ee9b00', '#005f73', '#ae2012', '#e9d8a6', '#6a4c93']],
  ['The beekeeper complains', 'HONEY — HEAVY', ['#f2b705', '#8a5a12', '#fff3d6', '#e07a2f', '#5c7a3a', '#3d2b12']],
  ['Sailors on shore leave', 'SEA MAIL', ['#16324f', '#ffffff', '#e63b2e', '#7fb3d5', '#f2b705', '#2e86ab']],
  ['The ballet company', 'DELICATES', ['#f7cad9', '#f4acb7', '#ffffff', '#9d8189', '#ffe5d9', '#d8e2dc']],
  ['Fire brigade drill day', 'URGENT — HOSES', ['#e63b2e', '#f2b705', '#222222', '#f6f0e6', '#8d0801', '#fb8b24']],
  ['The clockmaker', 'TICK — FRAGILE', ['#6f4e37', '#c8a97e', '#16324f', '#e9d8a6', '#9b2226', '#2a9d8f']],
  ['A violin, unclaimed', 'HANDLE WITH CARE', ['#7f4f24', '#bc6c25', '#dda15e', '#fefae0', '#606c38', '#283618']],
  ['The chess club final', 'CHECKMATE POST', ['#222222', '#f4f1de', '#bc4749', '#457b9d', '#e9c46a', '#386641']],
  ['Winter coats for cousins', 'WOOL — MOTHBALLS', ['#5e503f', '#c6ac8f', '#eae0d5', '#22333b', '#9b2226', '#2a9d8f']],
  ['The seed catalogue', 'SPRING ORDERS', ['#386641', '#a7c957', '#f2cc8f', '#bc4749', '#f4f1de', '#6a994e']],
  ['Astronaut training suits', 'ZERO-G POST', ['#ffffff', '#e4572e', '#2e86ab', '#c0c8d0', '#f2b705', '#16324f']],
  ['The circus, off season', 'BIG TOP MAIL', ['#d90429', '#ffb703', '#023e8a', '#ffffff', '#9b5de5', '#2a9d8f']],
  ['A houseboat, moored', 'RIVER POST', ['#2a9d8f', '#e9c46a', '#f4a261', '#264653', '#e76f51', '#f4f1de']],
  ['The mapmaker\'s proofs', 'DO NOT FOLD', ['#e9d8a6', '#9b2226', '#005f73', '#ee9b00', '#606c38', '#3d405b']],
  ['Grandpa\'s radio parts', 'VALVES — GLASS', ['#3d405b', '#e07a5f', '#f2cc8f', '#81b29a', '#bc4749', '#f4f1de']],
  ['The puppet theatre', 'STRINGS ATTACHED', ['#9b5de5', '#f15bb5', '#fee440', '#00bbf9', '#00f5d4', '#3d405b']],
  ['A bakery, flour everywhere', 'FRESH DAILY', ['#f4f1de', '#e07a5f', '#bc4749', '#e9c46a', '#606c38', '#7f4f24']],
  ['The harbourmaster', 'TIDE TABLES', ['#16324f', '#2e86ab', '#a8dadc', '#e63b2e', '#f2b705', '#f4f1de']],
  ['Twins, swapping addresses', 'SAME NAME TWICE', ['#457b9d', '#e63946', '#f1faee', '#ffb703', '#2a9d8f', '#9b5de5']],
  ['The observatory', 'STAR CHARTS', ['#14213d', '#fca311', '#e5e5e5', '#457b9d', '#9b5de5', '#ffffff']],
  ['A wedding, second try', 'RINGS — INSURED', ['#ffffff', '#e9c46a', '#b5838d', '#a8dadc', '#f7cad9', '#606c38']],
  ['The mountain rescue team', 'ROPE & FLARES', ['#e4572e', '#16324f', '#f2b705', '#ffffff', '#2a9d8f', '#8d0801']],
  ['Old letters, no address', 'DEAD LETTER No.9', ['#c8a97e', '#6f4e37', '#f4f1de', '#9b2226', '#3d405b', '#606c38']],
  ['The toy shop at Christmas', 'DO NOT SHAKE', ['#d90429', '#2a9d8f', '#ffb703', '#ffffff', '#9b5de5', '#023e8a']],
  ['A professor of moths', 'SPECIMENS', ['#606c38', '#dda15e', '#283618', '#fefae0', '#bc6c25', '#9b2226']],
  ['The ferry captain', 'ISLAND POST', ['#023e8a', '#48cae4', '#ffffff', '#ffb703', '#e63946', '#16324f']],
  ['Grandma, again — pickles', 'LEAKS POSSIBLE', ['#386641', '#f2cc8f', '#bc4749', '#a7c957', '#f4f1de', '#7f5539']],
  ['The last telegram office', 'STOP. URGENT. STOP', ['#222222', '#e9c46a', '#f4f1de', '#9b2226', '#457b9d', '#606c38']],
  ['Everyone on the street', 'THE WHOLE STREET', ['#2e86ab', '#e4572e', '#7fb069', '#f2b705', '#9b5de5', '#f15bb5']],
  ['The office itself, closing', 'RETURN TO SENDER', ['#16324f', '#e63b2e', '#f2b705', '#f4f1de', '#2a9d8f', '#9b5de5']],
];

// Difficulty keeps rising to the last sack: more lies, less time per
// lie, fewer hints, new kinds of lie unlocked along the way.
export function differencesInSack(i) { return 7 + Math.round((i * 8) / 35); }
export function kindsUnlocked(i) {
  if (i < 3) return ['GONE', 'COLOUR', 'STAMP', 'COUNT', 'STACK'];
  if (i < 7) return ['GONE', 'COLOUR', 'STAMP', 'COUNT', 'STACK', 'TURNED', 'LABEL'];
  if (i < 12) return ['GONE', 'COLOUR', 'STAMP', 'COUNT', 'STACK', 'TURNED', 'LABEL', 'PLATE',
    'DATE', 'CLOCK'];
  if (i < 18) return ['GONE', 'COLOUR', 'STAMP', 'COUNT', 'STACK', 'TURNED', 'LABEL', 'PLATE',
    'DATE', 'CLOCK', 'ARROW', 'INK', 'WEIGHT', 'TAIL'];
  return [...ALL_KINDS];
}
export const ALL_KINDS = ['GONE', 'COLOUR', 'STAMP', 'COUNT', 'STACK', 'TURNED', 'LABEL',
  'PLATE', 'DATE', 'CLOCK', 'ARROW', 'INK', 'WEIGHT', 'TAIL', 'SWAPPED'];
export const KIND_BLURB = {
  GONE: 'a parcel vanished',
  COLOUR: 'a parcel changed colour',
  STAMP: 'a stamp changed colour',
  COUNT: 'one stamp more or less',
  STACK: 'in-tray grew or shrank',
  TURNED: 'an envelope flipped over',
  LABEL: 'label number rewritten',
  PLATE: 'a hole renumbered',
  DATE: 'the calendar moved',
  CLOCK: 'the clock was reset',
  ARROW: 'the poster arrow turned',
  INK: 'stamp pad changed ink',
  WEIGHT: 'a weight came or went',
  TAIL: 'the cat flicked its tail',
  SWAPPED: 'two parcels traded holes',
};

export const SACKS = SACK_DEFS.map(([name, sign, palette], i) => {
  const differences = differencesInSack(i);
  return {
    index: i,
    number: i + 1,
    name,
    sign,
    palette,
    differences,
    kinds: kindsUnlocked(i),
    // seconds per lie shrinks from ~10.5s to ~7.4s across the campaign
    seconds: Math.round(differences * (10.5 - i * 0.09)),
    hints: i < 12 ? 3 : i < 24 ? 2 : 1,
    // later walls use lookalike neighbours: palette narrows to kin
    lookalike: Math.min(0.85, i / 42),
  };
});

export const TOTALS = {
  sacks: SACKS.length,
  differences: SACKS.reduce((a, s) => a + s.differences, 0),
  kinds: ALL_KINDS.length,
  modes: 3,
  stars: SACKS.length * 3,
  holes: 18,
};

export const MODES = [
  { id: 'story', name: 'STORY', blurb: '36 sacks, one office' },
  { id: 'remix', name: 'REMIX', blurb: 'same wall, new lies' },
  { id: 'rush', name: 'RUSH', blurb: '90 seconds, chain sacks' },
];
