// The sorting wall: 24 pigeonholes over a counter, built from a seed.
// The right-hand picture is the same wall with lies applied; every lie
// knows its kind, its click points and how obvious it is, so staged
// screenshots can find the loud ones first and leave the quiet ones.
import { makeRng } from './random.js';

export const PANEL_W = 608;
export const PANEL_H = 520;
export const HOLE_X0 = 18, HOLE_Y0 = 86, HOLE_W = 92, HOLE_H = 100;
export const holeCentre = (col, row) => ({
  x: HOLE_X0 + col * (HOLE_W + 4) + HOLE_W / 2,
  y: HOLE_Y0 + row * (HOLE_H + 6) + HOLE_H / 2,
});

// Counter props, fixed slots so both pictures line up exactly.
export const PROP_SLOTS = {
  postman: { x: 38, y: 394 },
  scale: { x: 146, y: 458 },
  stack: { x: 232, y: 466 },
  stamppad: { x: 314, y: 472 },
  bell: { x: 384, y: 462 },
  calendar: { x: 452, y: 452 },
  cat: { x: 536, y: 460 },
};

const ITEM_TYPES = ['parcel', 'parcel', 'parcel', 'letters', 'letters', 'tube', 'postcard', 'bundle'];
const GLYPHS = ['sun', 'boat', 'house', 'tree', 'star', 'fish'];

function buildBaseWall(sack, rng) {
  const holes = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 6; col++) {
      const slot = row * 6 + col;
      const c = holeCentre(col, row);
      const left = holes[slot - 1];
      const lookalike = col > 0 && left.type !== 'empty' && rng.chance(sack.lookalike * 0.55);
      holes.push({
        slot, col, row, cx: c.x, cy: c.y,
        type: rng.chance(0.07) ? 'empty' : rng.pick(ITEM_TYPES),
        colour: lookalike ? left.colour : rng.pick(sack.palette),
        stampColour: rng.pick(sack.palette),
        stamps: rng.int(1, 3),
        digit: rng.int(0, 9),
        holeNo: slot + 1,
        flip: false,
        glyph: rng.pick(GLYPHS),
      });
    }
  }
  return {
    sign: sack.sign,
    posterWord: rng.pick(['AIR MAIL', 'BY SEA', 'EXPRESS', 'PAR AVION', 'FIRST CLASS']),
    posterArrow: rng.int(0, 1),
    clock: { hour: rng.int(1, 12), minute: rng.pick([0, 15, 30, 45]) },
    scaleWeights: rng.int(2, 4),
    stackCount: rng.int(3, 6),
    calendarDate: rng.int(2, 28),
    catTail: rng.int(0, 1),
    inkColour: rng.pick(sack.palette),
    postmanCap: rng.pick(sack.palette),
    postmanScarf: rng.pick(sack.palette),
    holes,
  };
}

function lieCandidates(sack, wall, rng) {
  const out = [];
  const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const other = (colour) => {
    // Farthest colours in the palette: a colour lie must be seeable.
    const [r, g, b] = rgb(colour);
    const ranked = sack.palette.filter((c) => c !== colour)
      .map((c) => { const [r2, g2, b2] = rgb(c); return [Math.hypot(r - r2, g - g2, b - b2), c]; })
      .sort((a, b2) => b2[0] - a[0]);
    return rng.pick(ranked.slice(0, 2))[1];
  };
  for (const hole of wall.holes) {
    const p = { x: hole.cx, y: hole.cy };
    const key = 'hole' + hole.slot;
    if (hole.type !== 'empty') {
      out.push({ kind: 'GONE', key, points: [p], obvious: hole.type === 'parcel' ? 8 : 7,
        label: 'the ' + hole.type + ' in hole ' + hole.holeNo + ' is gone',
        apply: (w) => { w.holes[hole.slot].type = 'empty'; } });
      const toColour = other(hole.colour);
      out.push({ kind: 'COLOUR', key, points: [p], obvious: 8,
        label: 'hole ' + hole.holeNo + ' changed colour',
        apply: (w) => { w.holes[hole.slot].colour = toColour; } });
      const toStamp = other(hole.stampColour);
      out.push({ kind: 'STAMP', key, points: [p], obvious: 6,
        label: 'a stamp in hole ' + hole.holeNo + ' changed colour',
        apply: (w) => { w.holes[hole.slot].stampColour = toStamp; } });
      if (hole.type === 'parcel' || hole.type === 'letters') {
        const delta = hole.stamps >= 3 ? -1 : hole.stamps <= 1 ? 1 : rng.pick([-1, 1]);
        out.push({ kind: 'COUNT', key, points: [p], obvious: 5,
          label: 'hole ' + hole.holeNo + ' gained or lost a stamp',
          apply: (w) => { w.holes[hole.slot].stamps += delta; } });
      }
      if (hole.type === 'letters' || hole.type === 'postcard' || hole.type === 'bundle') {
        out.push({ kind: 'TURNED', key, points: [p], obvious: 6,
          label: 'hole ' + hole.holeNo + ' was flipped over',
          apply: (w) => { w.holes[hole.slot].flip = !w.holes[hole.slot].flip; } });
      }
      const toDigit = (hole.digit + rng.int(1, 9)) % 10;
      out.push({ kind: 'LABEL', key, points: [p], obvious: 5,
        label: 'the label in hole ' + hole.holeNo + ' was rewritten',
        apply: (w) => { w.holes[hole.slot].digit = toDigit; } });
    }
    const taken = new Set(wall.holes.map((h) => h.holeNo));
    const freeNos = Array.from({ length: 18 }, (_, n) => n + 1).filter((n) => !taken.has(n));
    const toHoleNo = freeNos.length ? rng.pick(freeNos)
      : (hole.holeNo % 18) + 1;
    out.push({ kind: 'PLATE', key: key + 'plate', points: [{ x: hole.cx - 30, y: hole.cy + 38 }], obvious: 4,
      label: 'hole ' + hole.holeNo + ' was renumbered',
      apply: (w) => { w.holes[hole.slot].holeNo = toHoleNo; } });
  }
  // Counter and wall props.
  const s = PROP_SLOTS;
  out.push({ kind: 'WEIGHT', key: 'scale', points: [s.scale], obvious: 6,
    label: 'a scale weight appeared or vanished',
    apply: (w) => { w.scaleWeights += w.scaleWeights >= 4 ? -1 : 1; } });
  out.push({ kind: 'STACK', key: 'stack', points: [s.stack], obvious: 5,
    label: 'the envelope stack grew or shrank',
    apply: (w) => { w.stackCount += w.stackCount >= 6 ? -1 : 1; } });
  out.push({ kind: 'DATE', key: 'calendar', points: [s.calendar], obvious: 6,
    label: 'the calendar date moved',
    apply: (w) => { w.calendarDate = w.calendarDate >= 28 ? w.calendarDate - 7 : w.calendarDate + 7; } });
  out.push({ kind: 'TAIL', key: 'cat', points: [s.cat], obvious: 7,
    label: 'the office cat flicked its tail',
    apply: (w) => { w.catTail = 1 - w.catTail; } });
  out.push({ kind: 'ARROW', key: 'poster', points: [{ x: 393, y: 42 }], obvious: 6,
    label: 'the poster arrow turned around',
    apply: (w) => { w.posterArrow = 1 - w.posterArrow; } });
  out.push({ kind: 'CLOCK', key: 'clock', points: [{ x: 545, y: 42 }], obvious: 6,
    label: 'the office clock was reset',
    apply: (w) => { w.clock.hour = (w.clock.hour % 12) + 1; } });
  const toInk = other(wall.inkColour);
  out.push({ kind: 'INK', key: 'ink', points: [s.stamppad], obvious: 6,
    label: 'the stamp pad changed ink',
    apply: (w) => { w.inkColour = toInk; } });
  const toCap = other(wall.postmanCap);
  out.push({ kind: 'COLOUR', key: 'postman', points: [s.postman], obvious: 7,
    label: "the postman's cap changed colour",
    apply: (w) => { w.postmanCap = toCap; } });
  const toScarf = other(wall.postmanScarf);
  out.push({ kind: 'COLOUR', key: 'scarf', points: [{ x: s.postman.x, y: s.postman.y + 34 }], obvious: 6,
    label: "the postman's scarf changed colour",
    apply: (w) => { w.postmanScarf = toScarf; } });
  out.push({ kind: 'GONE', key: 'bell', points: [s.bell], obvious: 7,
    label: 'the counter bell is gone',
    apply: (w) => { w.bellGone = true; } });
  // Swaps: two filled holes with visibly different contents trade places.
  const filled = wall.holes.filter((h) => h.type !== 'empty');
  for (let n = 0; n < 14; n++) {
    const a = rng.pick(filled), b = rng.pick(filled);
    if (a.slot === b.slot || a.colour === b.colour) continue;
    if (Math.abs(a.col - b.col) + Math.abs(a.row - b.row) < 2) continue;
    out.push({ kind: 'SWAPPED', key: 'swap' + a.slot + '-' + b.slot,
      keys: ['hole' + a.slot, 'hole' + b.slot],
      points: [{ x: a.cx, y: a.cy }, { x: b.cx, y: b.cy }], obvious: 7,
      label: 'holes ' + a.holeNo + ' and ' + b.holeNo + ' traded parcels',
      apply: (w) => {
        const ha = w.holes[a.slot], hb = w.holes[b.slot];
        for (const f of ['type', 'colour', 'stampColour', 'stamps', 'digit', 'flip', 'glyph']) {
          [ha[f], hb[f]] = [hb[f], ha[f]];
        }
      } });
  }
  return out;
}

export function buildWall(sack, seed) {
  const rng = makeRng(seed);
  const base = buildBaseWall(sack, rng);
  const candidates = rng.shuffle(lieCandidates(sack, base, rng));
  const chosen = [];
  const usedKeys = new Set();
  const fits = (cand) => {
    const keys = cand.keys || [cand.key];
    if (keys.some((k) => usedKeys.has(k))) return false;
    return cand.points.every((p) => chosen.every((c) =>
      c.points.every((q) => Math.hypot(p.x - q.x, p.y - q.y) >= 92)));
  };
  const take = (cand) => {
    chosen.push(cand);
    for (const k of cand.keys || [cand.key]) usedKeys.add(k);
  };
  // One of every unlocked kind first, then fill with a seeded mix so
  // the recipe is never the same twice; keep loud and quiet lies both.
  const guarantee = rng.shuffle(sack.kinds).slice(0, Math.ceil(sack.differences * 0.75));
  for (const kind of guarantee) {
    const cand = candidates.find((c) => c.kind === kind && fits(c));
    if (cand) take(cand);
  }
  for (const cand of candidates) {
    if (chosen.length >= sack.differences) break;
    // No kind more than twice in one sack: variety is the difficulty.
    const kindCount = chosen.filter((c) => c.kind === cand.kind).length;
    if (kindCount < 2 && sack.kinds.includes(cand.kind) && fits(cand)) take(cand);
  }
  // Deterministic backfill if spacing starved the wall (rare, tested).
  for (const cand of candidates) {
    if (chosen.length >= sack.differences) break;
    const keys = cand.keys || [cand.key];
    if (!chosen.includes(cand) && sack.kinds.includes(cand.kind) &&
        !keys.some((k) => usedKeys.has(k))) take(cand);
  }
  const right = structuredClone(base);
  const lies = chosen.map((cand) => {
    cand.apply(right);
    return { kind: cand.kind, points: cand.points, r: 44, obvious: cand.obvious, label: cand.label };
  });
  return { base, right, lies };
}

export function remainingKinds(lies, found) {
  const counts = {};
  lies.forEach((lie, i) => { if (!found.has(i)) counts[lie.kind] = (counts[lie.kind] || 0) + 1; });
  return counts;
}

// Atlas evidence: real kind totals across the whole story campaign.
export function campaignKindCounts(sacks, seedFor) {
  const counts = {};
  for (const sack of sacks) {
    for (const lie of buildWall(sack, seedFor(sack.index)).lies) {
      counts[lie.kind] = (counts[lie.kind] || 0) + 1;
    }
  }
  return counts;
}
