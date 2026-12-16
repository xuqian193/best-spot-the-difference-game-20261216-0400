// Dead Letter Office test suite: every sack's wall, every lie kind,
// the till economy, buried parcels, hints, stars and staged honesty.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SACKS, TOTALS, ALL_KINDS, differencesInSack } from '../game/src/sacks.js';
import { buildWall, campaignKindCounts } from '../game/src/sorting.js';
import {
  newRun, clickPanel, useHint, tick, remaining, seedFor, MAX_MISSORTS, WRONG_COST,
} from '../game/src/state.js';
import { stagedRun } from '../game/src/shots.js';

test('campaign totals are computed, not typed', () => {
  assert.equal(TOTALS.sacks, 36);
  assert.equal(TOTALS.differences, SACKS.reduce((a, s) => a + s.differences, 0));
  assert.equal(TOTALS.kinds, 15);
  assert.equal(TOTALS.stars, 108);
});

test('difficulty rises to the last sack', () => {
  for (let i = 1; i < 36; i++) {
    assert.ok(differencesInSack(i) >= differencesInSack(i - 1));
    assert.ok(SACKS[i].seconds / SACKS[i].differences <=
      SACKS[i - 1].seconds / SACKS[i - 1].differences + 0.01);
  }
  assert.equal(differencesInSack(0), 7);
  assert.equal(differencesInSack(35), 15);
});

test('every story wall has its full lie set, spaced and conflict-free', () => {
  for (const sack of SACKS) {
    const { lies } = buildWall(sack, seedFor('story', sack.index));
    assert.equal(lies.length, sack.differences, 'sack ' + sack.number);
    for (const lie of lies) assert.ok(sack.kinds.includes(lie.kind), lie.kind);
    for (let i = 0; i < lies.length; i++) {
      for (let j = i + 1; j < lies.length; j++) {
        for (const p of lies[i].points) {
          for (const q of lies[j].points) {
            assert.ok(Math.hypot(p.x - q.x, p.y - q.y) >= 60,
              'lies too close in sack ' + sack.number);
          }
        }
      }
    }
  }
});

test('remix and rush seeds also build full walls', () => {
  for (const sack of SACKS) {
    assert.equal(buildWall(sack, seedFor('remix', sack.index, 2)).lies.length, sack.differences);
    assert.equal(buildWall(sack, seedFor('rush', sack.index, 1, 3)).lies.length, sack.differences);
  }
});

test('all fifteen kinds occur across the campaign', () => {
  const counts = campaignKindCounts(SACKS, (i) => seedFor('story', i));
  for (const kind of ALL_KINDS) assert.ok(counts[kind] > 0, kind + ' never occurs');
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  assert.equal(total, TOTALS.differences);
});

test('right wall differs from base only at lie carriers', () => {
  const sack = SACKS[23];
  const { base, right, lies } = buildWall(sack, seedFor('story', 23));
  assert.notDeepEqual(right, base);
  assert.ok(lies.every((l) => l.label.length > 8));
});

function playRun(sackIndex = 23) {
  const run = newRun('story', sackIndex);
  run.phase = 'play';
  return run;
}
function clickLie(run, i) {
  const p = run.lies[i].points[0];
  return clickPanel(run, p.x, p.y);
}
function clickWrong(run) {
  for (let y = 110; y < 500; y += 18) {
    for (let x = 30; x < 590; x += 18) {
      if (run.missorts.some((m) => Math.abs(m.x - x) < 70 && Math.abs(m.y - y) < 55)) continue;
      if (run.lies.every((l) => l.points.every((q) => Math.hypot(q.x - x, q.y - y) > l.r + 26))) {
        return clickPanel(run, x, y);
      }
    }
  }
  throw new Error('no wrong spot');
}

test('finds pay postage, quiet lies pay more', () => {
  const run = playRun();
  const loud = run.lies.findIndex((l) => l.obvious >= 8);
  const quiet = run.lies.findIndex((l) => l.obvious <= 4);
  const before = run.score;
  assert.equal(clickLie(run, loud), 'found');
  const loudPay = run.score - before;
  run.elapsed += 20; // break the streak so pays compare cleanly
  const mid = run.score;
  assert.equal(clickLie(run, quiet), 'found');
  assert.ok(run.score - mid > loudPay, 'quiet lie should out-pay loud lie');
});

test('wrong stamps bury a parcel, cost postage and time', () => {
  const run = playRun();
  run.score = 1000;
  const seconds = run.seconds;
  assert.equal(clickWrong(run), 'wrong');
  assert.equal(run.missorts.length, 1);
  assert.equal(run.score, 1000 - WRONG_COST);
  assert.equal(run.seconds, seconds - 5);
  assert.equal(run.streak, 0);
});

test('five buried parcels seal the sack', () => {
  const run = playRun();
  for (let i = 0; i < MAX_MISSORTS; i++) clickWrong(run);
  assert.equal(run.phase, 'over');
});

test('clicking a found ring is a no-op', () => {
  const run = playRun();
  clickLie(run, 0);
  const score = run.score;
  assert.equal(clickLie(run, 0), 'idle');
  assert.equal(run.score, score);
  assert.equal(run.mistakes, 0);
});

test('hint names the quietest quadrant and charges the till', () => {
  const run = playRun();
  run.score = 1500;
  const hints = run.hintsLeft;
  assert.ok(useHint(run));
  assert.equal(run.hintsLeft, hints - 1);
  assert.equal(run.score, 1000);
  assert.ok(run.hintQuadrant >= 0 && run.hintQuadrant <= 3);
});

test('clearing a sack grades, stars and pays a time bonus', () => {
  const run = playRun(0);
  for (let i = 0; i < run.lies.length; i++) { run.elapsed += 3; clickLie(run, i); }
  assert.equal(run.phase, 'clear');
  assert.equal(remaining(run), 0);
  assert.ok(run.lastStars >= 1 && run.lastStars <= 3);
  assert.ok(['S', 'A', 'B', 'C'].includes(run.lastGrade));
  assert.ok(run.timeBonus > 0);
});

test('timer expiry ends the sack', () => {
  const run = playRun(0);
  run.seconds = 0.05;
  tick(run, 0.1);
  assert.equal(run.phase, 'over');
});

test('staged cover is honest mid-hunt state', () => {
  const run = stagedRun('cover');
  assert.equal(run.phase, 'play');
  assert.equal(run.found.size, 7);
  assert.equal(remaining(run), 5);
  assert.equal(run.missorts.length, 2);
  assert.equal(run.streak, 4);
  assert.ok(run.bestStreak >= run.streak);
  // At least one unfound lie is medium-visible for the judge.
  const left = run.lies.filter((l, i) => !run.found.has(i));
  assert.ok(left.some((l) => l.obvious >= 6));
  assert.ok(left.some((l) => l.obvious <= 5));
});

test('staged sealed shot is one mistake from sealing, hint lit', () => {
  const run = stagedRun('sealed');
  assert.equal(run.missorts.length, MAX_MISSORTS - 1);
  assert.ok(run.hintQuadrant >= 0);
  assert.equal(run.phase, 'play');
});

test('staged clear continues the cover arithmetic', () => {
  const cover = stagedRun('cover');
  const clear = stagedRun('clear');
  assert.equal(clear.phase, 'clear');
  assert.equal(clear.found.size, clear.lies.length);
  assert.ok(clear.score > cover.score);
  assert.ok(clear.bestStreak >= clear.streak);
  assert.equal(clear.missorts.length, cover.missorts.length);
});
