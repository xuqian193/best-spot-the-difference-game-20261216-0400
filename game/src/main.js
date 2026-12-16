// Dead Letter Office: two sorting walls, one of them lying.
// Entry point: canvas loop, pointer + keyboard input, loupe, saves.
import { newRun, clickPanel, useHint, tick, nextSack, retrySack, startSackState, snapshotSack } from './state.js';
import { MODES, SACKS } from './sacks.js';
import { PANEL_W, PANEL_H } from './sorting.js';
import {
  drawFrame, drawMenu, drawAtlas, drawClear, drawOver, drawPaused,
  buttonsFor, PANEL_LEFT, PANEL_RIGHT, VIEW_W, VIEW_H,
} from './hud.js';
import { stagedRun } from './shots.js';
import { sounds, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let run = stagedRun(shot) || newRun('story', 0);
const ui = { crosshair: null, loupe: null, mouse: null };
let lastTickSecond = -1;
let prevPhase = 'menu';

function saveProgress() {
  try {
    localStorage.setItem('dead-letter-office', JSON.stringify({
      stars: run.stars, score: run.score, sackIndex: run.sackIndex,
    }));
  } catch { /* private mode: play on without a save */ }
}
function loadProgress() {
  try {
    const raw = localStorage.getItem('dead-letter-office');
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data.stars && typeof data.stars === 'object' && !Array.isArray(data.stars)) {
      run.stars = {};
      for (const [k, v] of Object.entries(data.stars)) {
        if (Number.isInteger(v) && v >= 0 && v <= 3) run.stars[k] = v;
      }
    }
    if (typeof data.score === 'number') run.score = data.score;
  } catch { /* corrupted save: start fresh */ }
}
if (!shot) loadProgress();

let remixRound = 1;
function startMode(modeId) {
  const stars = run.stars;
  if (modeId === 'remix') remixRound++;
  run = newRun(modeId, 0, remixRound);
  run.stars = stars;
  run.phase = 'play';
  sounds.bell();
}

function panelAt(x, y) {
  for (const [side, origin] of [['left', PANEL_LEFT], ['right', PANEL_RIGHT]]) {
    const lx = x - origin.x, ly = y - origin.y;
    if (lx >= 0 && lx < PANEL_W && ly >= 0 && ly < PANEL_H) return { side, x: lx, y: ly };
  }
  return null;
}

function actOnButton(id) {
  if (id.startsWith('mode:')) startMode(id.slice(5));
  else if (id.startsWith('sack:')) {
    const target = Number(id.slice(5));
    const highestCleared = Math.max(-1, ...Object.keys(run.stars).map(Number));
    if (target > highestCleared + 1 && target !== run.sackIndex) return; // locked
    if (target === run.sackIndex && run.snapshot) {
      run.score = run.snapshot.score;
      run.totalFound = run.snapshot.totalFound;
      run.totalWrong = run.snapshot.totalWrong;
    }
    run.sackIndex = target;
    Object.assign(run, startSackState(run.mode, run.sackIndex, run.remixRound));
    snapshotSack(run);
    run.phase = 'play';
    sounds.bell();
  } else if (id === 'next') {
    if (run.campaignDone) { run.phaseBeforeAtlas = 'menu'; run.phase = 'atlas'; }
    else nextSack(run);
    saveProgress();
  }
  else if (id === 'retry') retrySack(run);
  else if (id === 'hint' && useHint(run)) sounds.hint();
}

function handleClick(x, y) {
  for (const b of buttonsFor(run)) {
    if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) { actOnButton(b.id); return; }
  }
  if (run.phase !== 'play') return;
  const hit = panelAt(x, y);
  if (!hit) return;
  const result = clickPanel(run, hit.x, hit.y);
  if (result === 'found') {
    sounds.find(run.streak);
    if (run.phase === 'clear') { sounds.clear(); saveProgress(); }
  } else if (result === 'wrong') {
    sounds.wrong();
    if (run.phase === 'over') sounds.over();
  }
}

function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * VIEW_W / rect.width,
    y: (event.clientY - rect.top) * VIEW_H / rect.height,
  };
}

canvas.addEventListener('pointerdown', (event) => {
  const p = toCanvas(event);
  ui.mouse = p;
  if (event.button === 2) { updateLoupe(p); return; }
  handleClick(p.x, p.y);
});
canvas.addEventListener('pointermove', (event) => {
  const p = toCanvas(event);
  ui.mouse = p;
  if (ui.loupe) updateLoupe(p);
});
canvas.addEventListener('pointerup', () => { ui.loupe = null; });
canvas.addEventListener('contextmenu', (event) => event.preventDefault());

function updateLoupe(p) {
  const hit = panelAt(p.x, p.y);
  ui.loupe = hit ? { ...hit, screenX: p.x, screenY: p.y } : null;
}

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (run.phase === 'menu') {
    const mode = MODES[Number(key) - 1];
    if (mode) startMode(mode.id);
    if (key === 'a') { run.phaseBeforeAtlas = 'menu'; run.phase = 'atlas'; }
    return;
  }
  if (key === 'escape') {
    run.phase = run.phase === 'atlas' ? (run.phaseBeforeAtlas || 'menu') : 'menu';
    return;
  }
  if (key === 'm') { setMuted(!isMuted()); return; }
  if (key === 'p' && (run.phase === 'play' || run.phase === 'paused')) {
    run.phase = run.phase === 'play' ? 'paused' : 'play';
    return;
  }
  if (key === 'a' && run.phase === 'play') { run.phaseBeforeAtlas = 'play'; run.phase = 'atlas'; return; }
  if (run.phase === 'clear' && (key === 'enter' || key === ' ')) { actOnButton('next'); return; }
  if (run.phase === 'over' && (key === 'enter' || key === ' ')) { actOnButton('retry'); return; }
  if (run.phase !== 'play') return;
  if (key === 'h') { if (useHint(run)) sounds.hint(); return; }
  if (key === 'l' && ui.mouse) { updateLoupe(ui.mouse); return; }
  const step = event.shiftKey ? 6 : 22;
  if (!ui.crosshair) ui.crosshair = { x: PANEL_W / 2, y: PANEL_H / 2 };
  if (key === 'arrowleft') ui.crosshair.x = Math.max(10, ui.crosshair.x - step);
  else if (key === 'arrowright') ui.crosshair.x = Math.min(PANEL_W - 10, ui.crosshair.x + step);
  else if (key === 'arrowup') ui.crosshair.y = Math.max(10, ui.crosshair.y - step);
  else if (key === 'arrowdown') ui.crosshair.y = Math.min(PANEL_H - 10, ui.crosshair.y + step);
  else if (key === 'enter' || key === ' ') {
    const result = clickPanel(run, ui.crosshair.x, ui.crosshair.y);
    if (result === 'found') sounds.find(run.streak);
    else if (result === 'wrong') sounds.wrong();
    if (run.phase === 'clear') { sounds.clear(); saveProgress(); }
    if (run.phase === 'over') sounds.over();
  } else return;
  event.preventDefault();
});
window.addEventListener('keyup', (event) => {
  if (event.key.toLowerCase() === 'l') ui.loupe = null;
});

function draw() {
  if (run.phase === 'menu') drawMenu(ctx, run);
  else if (run.phase === 'atlas') drawAtlas(ctx, run);
  else if (run.phase === 'clear') drawClear(ctx, run);
  else if (run.phase === 'over') drawOver(ctx, run);
  else if (run.phase === 'paused') drawPaused(ctx, run);
  else drawFrame(ctx, run, ui);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shot) {
    tick(run, dt);
    const whole = Math.ceil(run.seconds);
    if (run.phase === 'play' && whole <= 10 && whole !== lastTickSecond) {
      lastTickSecond = whole;
      sounds.tick();
    }
    if (run.phase === 'over' && prevPhase === 'play' && run.seconds <= 0) sounds.over();
    prevPhase = run.phase;
  }
  draw();
  if (shot) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
void SACKS;
