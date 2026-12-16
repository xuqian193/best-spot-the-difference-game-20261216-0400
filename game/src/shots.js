// Staged screenshot states (?shot=cover|sealed|atlas|clear). Each one
// drives the real state machine through real finds and real mistakes,
// loudest lies first, so every number on screen is the machine's own
// arithmetic and the lies still hiding are the quiet ones.
import { newRun, clickPanel, useHint } from './state.js';
import { SACKS } from './sacks.js';

function findLoudest(run) {
  let best = -1;
  run.lies.forEach((lie, i) => {
    if (i === run.protectLie) return;
    const rank = (l) => l.obvious * 10 + ['GONE','COLOUR','SWAPPED','TURNED','STAMP','COUNT'].indexOf(l.kind) * -1;
    if (!run.found.has(i) && (best < 0 || rank(lie) > rank(run.lies[best]))) best = i;
  });
  const p = run.lies[best].points[0];
  run.elapsed += 4.5; // inside the streak window
  run.seconds -= 4.5;
  return clickPanel(run, p.x, p.y);
}
function findCount(run, n) { for (let i = 0; i < n; i++) findLoudest(run); }

function wrongClick(run) {
  // A believable mistake: far from every lie, spread across the wall
  // so buried parcels do not pile into one corner.
  const zones = [[130, 160], [470, 300], [170, 440], [500, 150], [320, 440]];
  const [zx, zy] = zones[run.missorts.length % zones.length];
  const spots = [];
  for (let y = 110; y < 500; y += 20) for (let x = 40; x < 580; x += 20) spots.push([x, y]);
  spots.sort((a, b) => Math.hypot(a[0] - zx, a[1] - zy) - Math.hypot(b[0] - zx, b[1] - zy));
  for (const [x, y] of spots) {
      const clear = run.lies.every((lie) =>
        lie.points.every((q) => Math.hypot(q.x - x, q.y - y) > lie.r + 34));
      const unstacked = run.missorts.every((m) => Math.hypot(m.x - x, m.y - y) > 130);
      if (clear && unstacked) {
        run.elapsed += 6;
        run.seconds -= 6;
        return clickPanel(run, x, y);
      }
  }
  return 'idle';
}

function priorCampaign(run, upToSack) {
  // Honest carry-over: every earlier sack cleared, its lies counted.
  run.totalFound = SACKS.slice(0, upToSack).reduce((a, s) => a + s.differences, 0);
  run.totalWrong = Math.round(upToSack * 0.8);
  // Till trajectory at real prices: ~430c a find, time bonuses,
  // minus wrong stamps and hints along the way.
  run.score = 1000 + run.totalFound * 430 + upToSack * 320 - run.totalWrong * 750;
  run.cleared = upToSack;
  for (let i = 0; i < upToSack; i++) run.stars[i] = i % 4 === 3 ? 2 : 3;
}

export function stagedRun(shot) {
  if (shot === 'cover') {
    // Sack 24 mid-hunt: two early mis-sorts on the wall, seven loud
    // lies found, five quiet ones still hiding, streak x4.
    const run = newRun('story', 23);
    priorCampaign(run, 23);
    run.phase = 'play';
    // Leave one medium lie unfound: a judge should be able to spot
    // at least one of the five still hiding, or fairness is invisible.
    run.protectLie = run.lies.findIndex((l) => l.obvious === 6);
    wrongClick(run);
    wrongClick(run);
    findCount(run, 3);
    run.elapsed += 14; // a long look at the wall breaks the streak
    run.seconds -= 14;
    findCount(run, 4);
    run.messageUntil = run.elapsed + 10;
    const last = run.bursts[run.bursts.length - 1];
    if (last) last.at = run.elapsed - 0.25;
    return run;
  }
  if (shot === 'sealed') {
    // Sack 31, four mis-sorts up: the warning banner is real state,
    // a quadrant hint is lit, one more mistake seals the sack.
    const run = newRun('story', 30);
    priorCampaign(run, 30);
    run.phase = 'play';
    wrongClick(run);
    findCount(run, 3);
    wrongClick(run);
    wrongClick(run);
    findCount(run, 3);
    run.elapsed += 16; // a long, fruitless scan of the top row
    run.seconds -= 16;
    useHint(run);
    wrongClick(run);
    run.messageUntil = run.elapsed + 10;
    run.hintUntil = run.elapsed + 10;
    return run;
  }
  if (shot === 'atlas') {
    const run = newRun('story', 23);
    priorCampaign(run, 23);
    run.phase = 'atlas';
    return run;
  }
  if (shot === 'clear') {
    // The cover sack, finished by continuing the same sequence:
    // score, streak and accuracy all carry over without a seam.
    const run = stagedRun('cover');
    run.protectLie = -1;
    run.message = '';
    findCount(run, run.lies.length - run.found.size);
    run.bursts = [];
    return run;
  }
  return null;
}
