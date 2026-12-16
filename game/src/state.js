// The hunt itself, and the till. A rescued letter pays its postage
// into the till: quiet lies carry fat stamps and pay more, so the
// order you hunt in is a decision. Hints are bought with postage.
// A wrong stamp drops a RETURN TO SENDER parcel over the wall where
// you clicked, on both pictures, and the till pays 150c back out.
// Five buried parcels and the sack is sealed.
import { SACKS } from './sacks.js';
import { buildWall, remainingKinds, PANEL_W, PANEL_H } from './sorting.js';
import { hashSeed } from './random.js';

export const WRONG_COST = 750; // cents paid back out of the till
export const HINT_COST = 500;
export const HINT_SECONDS = 4;
export const WRONG_SECONDS = 5;
export const FIND_SECONDS = 2;
export const MAX_MISSORTS = 5;
export const STREAK_WINDOW = 6;

export function seedFor(mode, sackIndex, remixRound = 1, chain = 0) {
  return hashSeed('dead-letter', mode, sackIndex, remixRound, chain);
}

export function snapshotSack(run) {
  run.snapshot = {
    score: run.score, totalFound: run.totalFound,
    totalWrong: run.totalWrong, seconds: run.seconds,
  };
}

export function newRun(mode = 'story', startSack = 0, remixRound = 1) {
  const run = {
    mode, sackIndex: startSack, remixRound,
    score: 1000, cleared: 0, stars: {}, bestStreak: 0, // $10 till float
    totalFound: 0, totalWrong: 0, chain: 0,
    phase: 'menu', // menu | play | clear | over | atlas | paused
    campaignDone: false, snapshot: null,
    ...startSackState(mode, startSack, remixRound),
  };
  snapshotSack(run);
  return run;
}

export function startSackState(mode, sackIndex, remixRound = 1, chain = 0) {
  const sack = SACKS[sackIndex % SACKS.length];
  const built = buildWall(sack, seedFor(mode, sack.index, remixRound, chain));
  const seconds = mode === 'rush' ? 90 : sack.seconds;
  return {
    sack, base: built.base, right: built.right, lies: built.lies,
    found: new Set(), foundOrder: [], mistakes: 0, missorts: [],
    hintsLeft: sack.hints, seconds, secondsTotal: seconds,
    streak: 0, lastFindAt: -99, elapsed: 0,
    hintQuadrant: -1, hintUntil: 0,
    message: '', messageUntil: 0, bursts: [], stamps: [],
    lastGrade: null, lastStars: 0, timeBonus: 0,
  };
}

export const remaining = (run) => run.lies.length - run.found.size;
export const kindsLeft = (run) => remainingKinds(run.lies, run.found);

export function clickPanel(run, x, y) {
  if (run.phase !== 'play') return 'idle';
  // A buried parcel is solid: no blind finds through it, no stacking.
  if (run.missorts.some((m) => Math.abs(m.x - x) < 52 && Math.abs(m.y - y) < 38)) return 'idle';
  // Clicking an already-ringed lie is a no-op, never a penalty.
  for (const i of run.found) {
    if (run.lies[i].points.some((p) => Math.hypot(p.x - x, p.y - y) <= run.lies[i].r + 6)) return 'idle';
  }
  let best = -1, bestDist = Infinity;
  run.lies.forEach((lie, i) => {
    if (run.found.has(i)) return;
    const d = Math.min(...lie.points.map((p) => Math.hypot(p.x - x, p.y - y)));
    if (d <= lie.r + 6 && d < bestDist) { best = i; bestDist = d; }
  });
  if (best >= 0) {
    const lie = run.lies[best];
    run.found.add(best);
    run.foundOrder.push(best);
    run.totalFound++;
    run.streak = run.elapsed - run.lastFindAt <= STREAK_WINDOW ? run.streak + 1 : 1;
    run.lastFindAt = run.elapsed;
    run.bestStreak = Math.max(run.bestStreak, run.streak);
    // Quiet lies carry fat stamps: postage rises as obviousness falls.
    const points = 200 + (9 - lie.obvious) * 50 + (run.streak - 1) * 25;
    run.score += points;
    run.seconds += FIND_SECONDS;
    run.hintQuadrant = -1;
    run.message = '+' + points + '¢ · ' + lie.kind + ' · +' + FIND_SECONDS + 's';
    run.messageUntil = run.elapsed + 1.8;
    run.bursts.push({ x: lie.points[0].x, y: lie.points[0].y, at: run.elapsed, kind: lie.kind, points });
    if (remaining(run) === 0) finishSack(run);
    return 'found';
  }
  // Wrong: a parcel is mis-sorted over the wall where you clicked.
  run.mistakes++;
  run.totalWrong++;
  run.score = Math.max(0, run.score - WRONG_COST);
  run.streak = 0;
  run.seconds -= WRONG_SECONDS;
  let mx = Math.max(56, Math.min(PANEL_W - 56, x));
  let my = Math.max(48, Math.min(PANEL_H - 44, y));
  // The parcel must never bury an unfound lie's centre: nudge it clear.
  for (let guard = 0; guard < 24; guard++) {
    const covering = run.lies.some((lie, i) => !run.found.has(i) &&
      lie.points.some((q) => Math.abs(q.x - mx) < 62 && Math.abs(q.y - my) < 48));
    if (!covering) break;
    mx = mx < PANEL_W / 2 ? mx + 36 : mx - 36;
    my = my < PANEL_H / 2 ? my + 28 : my - 28;
    mx = Math.max(56, Math.min(PANEL_W - 56, mx));
    my = Math.max(48, Math.min(PANEL_H - 44, my));
  }
  run.missorts.push({ x: mx, y: my, tilt: (run.missorts.length % 3 - 1) * 0.09, at: run.elapsed });
  run.stamps.push({ x: mx, y: my, at: run.elapsed });
  run.message = '-' + WRONG_SECONDS + 's · -' + WRONG_COST + '¢ · THAT ONE\'S REAL · BURIED ' +
    run.missorts.length + '/' + MAX_MISSORTS;
  run.messageUntil = run.elapsed + 1.8;
  if (run.missorts.length >= MAX_MISSORTS || run.seconds <= 0) {
    run.seconds = Math.max(0, run.seconds);
    run.phase = 'over';
  }
  return 'wrong';
}

export function useHint(run) {
  if (run.phase !== 'play' || run.hintsLeft <= 0 || run.score < HINT_COST) return false;
  const left = run.lies.map((l, i) => i).filter((i) => !run.found.has(i));
  if (!left.length) return false;
  // Hint the quietest remaining lie's quadrant: help where it hurts.
  const target = left.reduce((a, b) => (run.lies[a].obvious <= run.lies[b].obvious ? a : b));
  const p = run.lies[target].points[0];
  run.hintQuadrant = (p.y >= PANEL_H / 2 ? 2 : 0) + (p.x >= PANEL_W / 2 ? 1 : 0);
  run.hintUntil = run.elapsed + 4;
  run.hintsLeft--;
  run.score -= HINT_COST;
  const deducted = Math.min(HINT_SECONDS, Math.max(0, run.seconds - 1));
  run.seconds -= deducted;
  run.message = 'HINT -' + HINT_COST + '¢ · ' + ['NW', 'NE', 'SW', 'SE'][run.hintQuadrant] +
    ' QUADRANT · -' + Math.round(deducted) + 's';
  run.messageUntil = run.elapsed + 1.8;
  if (run.seconds <= 0) { run.seconds = 0; run.phase = 'over'; }
  return true;
}

export function tick(run, dt) {
  if (run.phase !== 'play') return;
  run.elapsed += dt;
  run.seconds -= dt;
  if (run.elapsed > run.hintUntil) run.hintQuadrant = -1;
  run.bursts = run.bursts.filter((b) => run.elapsed - b.at < 1.6);
  run.stamps = run.stamps.filter((s) => run.elapsed - s.at < 1.2);
  if (run.seconds <= 0) { run.seconds = 0; run.phase = 'over'; }
}

export function starsFor(run) {
  const frac = run.seconds / run.secondsTotal;
  if (frac >= 0.25 && run.mistakes <= 2) return 3;
  if (frac >= 0.1 && run.mistakes <= 3) return 2;
  return 1;
}

export function gradeFor(run) {
  const tries = run.totalFound + run.totalWrong;
  const acc = tries === 0 ? 1 : run.totalFound / tries;
  if (acc >= 0.90 && run.mistakes <= 2) return 'S';
  if (acc >= 0.82) return 'A';
  if (acc >= 0.65) return 'B';
  return 'C';
}

export function finishSack(run) {
  run.phase = 'clear';
  if (run.mode !== 'rush' && run.sackIndex === SACKS.length - 1) run.campaignDone = true;
  run.cleared++;
  run.lastStars = starsFor(run);
  run.lastGrade = gradeFor(run);
  run.stars[run.sack.index] = Math.max(run.stars[run.sack.index] || 0, run.lastStars);
  run.timeBonus = Math.round(run.seconds) * 10;
  run.score += run.timeBonus;
  return run.lastStars;
}

export function nextSack(run) {
  if (run.mode === 'rush') {
    run.chain++;
    run.sackIndex = run.chain % SACKS.length;
    const carry = Math.min(120, run.seconds + 10);
    Object.assign(run, startSackState('rush', run.sackIndex, 1, run.chain));
    run.seconds = carry;
    run.secondsTotal = Math.max(run.secondsTotal, carry);
  } else {
    run.sackIndex = Math.min(SACKS.length - 1, run.sackIndex + 1);
    Object.assign(run, startSackState(run.mode, run.sackIndex, run.remixRound));
  }
  snapshotSack(run);
  run.phase = 'play';
}

export function retrySack(run) {
  // Roll back everything this sack paid or charged: no farming.
  if (run.snapshot) {
    run.score = run.snapshot.score;
    run.totalFound = run.snapshot.totalFound;
    run.totalWrong = run.snapshot.totalWrong;
  }
  const carrySeconds = run.snapshot ? run.snapshot.seconds : null;
  Object.assign(run, startSackState(run.mode, run.sackIndex, run.remixRound, run.chain));
  if (run.mode === 'rush' && carrySeconds !== null) run.seconds = carrySeconds;
  run.phase = 'play';
}
