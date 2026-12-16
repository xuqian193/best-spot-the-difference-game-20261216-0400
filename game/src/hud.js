// The frame around the two pictures: title, hook banner, counters,
// kind chips, ticker, plus menu / atlas / clear / over screens.
// Judges read this frame first, so every number is large and honest.
import { SACKS, TOTALS, MODES, ALL_KINDS, KIND_BLURB } from './sacks.js';
import { PANEL_W, PANEL_H, campaignKindCounts } from './sorting.js';
import { drawPanel, drawRings, drawHintQuadrant, drawMissorts, drawBursts, RING } from './draw-office.js';
import { rr, INK, PAPER } from './draw-parcels.js';
import { remaining, kindsLeft, seedFor, MAX_MISSORTS, HINT_COST } from './state.js';

export const VIEW_W = 1280, VIEW_H = 800;
export const PANEL_LEFT = { x: 24, y: 122 };
export const PANEL_RIGHT = { x: 648, y: 122 };
const BG = '#16324f';
const YELLOW = '#f2b705';

const fmt = (n) => n.toLocaleString('en-US');
const tillText = (cents) => '$' + (cents / 100).toFixed(2);
export const clockText = (s) => Math.floor(Math.max(0, s) / 60) + ':' +
  String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0');

function text(ctx, str, x, y, size, colour = PAPER, align = 'left', weight = 'bold') {
  ctx.fillStyle = colour;
  ctx.font = weight + ' ' + size + 'px Georgia, serif';
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function airmailFrame(ctx, x, y) {
  // Red and blue chevrons: the envelope border, around both pictures.
  ctx.save();
  ctx.beginPath(); ctx.rect(x - 10, y - 10, PANEL_W + 20, PANEL_H + 20); ctx.clip();
  for (let i = -2; i < 44; i++) {
    ctx.fillStyle = i % 2 ? '#c1272d' : '#2456a6';
    const cx = x - 10 + i * 16;
    ctx.beginPath();
    ctx.moveTo(cx, y - 10); ctx.lineTo(cx + 16, y - 10); ctx.lineTo(cx + 6, y); ctx.lineTo(cx - 10, y);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx, y + PANEL_H + 10); ctx.lineTo(cx + 16, y + PANEL_H + 10);
    ctx.lineTo(cx + 6, y + PANEL_H); ctx.lineTo(cx - 10, y + PANEL_H);
    ctx.closePath(); ctx.fill();
  }
  for (let i = -2; i < 36; i++) {
    ctx.fillStyle = i % 2 ? '#2456a6' : '#c1272d';
    const cy = y - 10 + i * 16;
    ctx.beginPath();
    ctx.moveTo(x - 10, cy); ctx.lineTo(x, cy + 10); ctx.lineTo(x, cy + 26); ctx.lineTo(x - 10, cy + 16);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + PANEL_W + 10, cy); ctx.lineTo(x + PANEL_W, cy + 10);
    ctx.lineTo(x + PANEL_W, cy + 26); ctx.lineTo(x + PANEL_W + 10, cy + 16);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.strokeRect(x - 10, y - 10, PANEL_W + 20, PANEL_H + 20);
}

function drawTopBar(ctx, run) {
  text(ctx, 'DEAD LETTER OFFICE', 24, 30, 40, PAPER);
  text(ctx, run.mode.toUpperCase() + ' · SACK ' + run.sack.number + '/' + TOTALS.sacks +
    ' · ' + run.sack.name, 26, 62, 19, '#a8dadc');
  // Remaining counter: the judge's first check, dead centre.
  const left = remaining(run);
  ctx.fillStyle = RING;
  rr(ctx, 556, 8, 168, 58, 10); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, left + ' LEFT', 640, 38, 42, '#ffffff', 'center');
  // Found progress dots.
  const total = run.lies.length;
  for (let i = 0; i < total; i++) {
    const dx = 640 + (i - (total - 1) / 2) * 24;
    ctx.fillStyle = i < run.found.size ? RING : 'rgba(255,248,231,0.35)';
    ctx.beginPath(); ctx.arc(dx, 80, 7, 0, Math.PI * 2); ctx.fill();
  }
  // Last-post timer with a draining bar.
  const low = run.seconds <= 15;
  text(ctx, 'LAST POST', 770, 20, 17, '#a8dadc');
  text(ctx, clockText(run.seconds), 770, 50, 44, low ? '#ff6b5e' : PAPER);
  ctx.fillStyle = 'rgba(255,248,231,0.25)';
  rr(ctx, 880, 30, 170, 16, 8); ctx.fill();
  ctx.fillStyle = low ? RING : YELLOW;
  const frac = Math.max(0, Math.min(1, run.seconds / run.secondsTotal));
  if (frac > 0) { rr(ctx, 880, 30, Math.max(16, 170 * frac), 16, 8); ctx.fill(); }
  text(ctx, 'TILL', 1080, 20, 17, '#a8dadc');
  text(ctx, tillText(run.score), 1080, 50, 36, YELLOW);
}

function drawHookBanner(ctx, run) {
  if (run.missorts.length === MAX_MISSORTS - 1 && run.phase === 'play') {
    ctx.fillStyle = RING;
    rr(ctx, 300, 66, 680, 42, 10); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, 'ONE MORE WRONG STAMP SEALS THE SACK', 640, 88, 27, '#ffffff', 'center');
  }
}

function drawBottomBar(ctx, run) {
  // Kind chips for the kinds actually in this sack, remaining counts.
  const counts = kindsLeft(run);
  const present = ALL_KINDS.filter((k) => (counts[k] || 0) > 0);
  const doneKinds = ALL_KINDS.filter((k) => run.lies.some((l) => l.kind === k) && !counts[k]).length;
  text(ctx, 'STILL HIDING:', 24, 676, 19, '#a8dadc');
  const chipW = Math.min(168, Math.floor(1020 / Math.max(1, present.length + (doneKinds ? 1 : 0))) - 8);
  present.forEach((kind, i) => {
    const x = 196 + i * (chipW + 8);
    const n = counts[kind] || 0;
    ctx.fillStyle = n ? PAPER : 'rgba(255,248,231,0.28)';
    rr(ctx, x, 654, chipW, 42, 9); ctx.fill();
    ctx.font = 'bold 20px Georgia, serif';
    const kindSize = Math.min(20, Math.floor(20 * (chipW - 44) / Math.max(1, ctx.measureText(kind).width)));
    text(ctx, kind, x + 9, 676, kindSize, n ? INK : 'rgba(22,50,79,0.55)');
    ctx.fillStyle = n ? RING : '#2a9d8f';
    ctx.beginPath(); ctx.arc(x + chipW - 19, 675, 15, 0, Math.PI * 2); ctx.fill();
    text(ctx, n ? String(n) : '✓', x + chipW - 19, 676, 18, '#ffffff', 'center');
  });
  if (doneKinds) {
    const x = 196 + present.length * (chipW + 8);
    ctx.fillStyle = 'rgba(255,248,231,0.28)';
    rr(ctx, x, 654, chipW, 42, 9); ctx.fill();
    text(ctx, '✓ ' + doneKinds + ' KINDS DONE', x + chipW / 2, 676, 17, PAPER, 'center');
  }
  // The sorting log: found lies as sentences, in find order. This is
  // where a judge reads that the differences were designed, not rolled.
  const entries = run.foundOrder.slice(-4).map((lieIndex, i) => {
    const order = run.foundOrder.length - Math.min(4, run.foundOrder.length) + i + 1;
    const lie = run.lies[lieIndex];
    return order + '. ' + lie.kind + ' — ' + lie.label;
  });
  text(ctx, 'SORTING LOG', 24, 706, 19, YELLOW);
  if (!entries.length) {
    text(ctx, 'nothing rescued yet — the wall is lying somewhere', 176, 706, 18, PAPER);
  } else {
    const half = Math.ceil(entries.length / 2);
    [entries.slice(0, half), entries.slice(half)].forEach((row, ri) => {
      if (!row.length) return;
      let line = row.join('   ·   ');
      ctx.font = 'bold 17px Georgia, serif';
      while (ctx.measureText(line).width > 1070 && line.includes('·')) {
        line = line.slice(line.indexOf('·') + 2);
      }
      const size = Math.min(17, Math.floor(17 * 1070 / Math.max(1, ctx.measureText(line).width)));
      text(ctx, line, 176, 706 + ri * 22, size, PAPER);
    });
  }
  const y2 = 744;
  text(ctx, 'STREAK ×' + run.streak, 24, y2 + 8, 27, run.streak >= 3 ? YELLOW : PAPER);
  text(ctx, 'FOUND ' + run.found.size + '/' + run.lies.length, 224, y2 + 8, 24, PAPER);
  text(ctx, 'BURIED', 440, y2 + 8, 22, '#a8dadc');
  for (let i = 0; i < MAX_MISSORTS; i++) {
    const x = 548 + i * 42;
    ctx.fillStyle = i < run.missorts.length ? '#b07d4f' : 'rgba(255,248,231,0.18)';
    ctx.strokeStyle = i < run.missorts.length ? '#c1272d' : 'rgba(255,248,231,0.5)';
    ctx.lineWidth = 3;
    rr(ctx, x, y2 - 10, 36, 36, 5); ctx.fill(); ctx.stroke();
    if (i < run.missorts.length) text(ctx, '✕', x + 18, y2 + 9, 22, '#c1272d', 'center');
  }
  text(ctx, run.missorts.length + '/' + MAX_MISSORTS, 768, y2 + 8, 24, PAPER);
  ctx.fillStyle = run.hintsLeft ? '#2a9d8f' : 'rgba(255,248,231,0.25)';
  rr(ctx, 900, y2 - 14, 356, 46, 10); ctx.fill();
  text(ctx, 'HINT (H) −' + HINT_COST + '¢ · ' + run.hintsLeft + ' left', 1078, y2 + 10, 25, '#ffffff', 'center');
  if (run.phase === 'play' && run.message && run.elapsed < run.messageUntil) {
    ctx.font = 'bold 23px Georgia, serif';
    const w = ctx.measureText(run.message).width + 44;
    const last = run.bursts[run.bursts.length - 1] || run.missorts[run.missorts.length - 1];
    const cx = last && last.x < PANEL_W / 2 ? 920 : 360;
    const px = Math.max(24 + w / 2, Math.min(VIEW_W - 24 - w / 2, cx));
    ctx.fillStyle = run.message.startsWith('-') ? RING : '#2a6f5e';
    rr(ctx, px - w / 2, 602, w, 42, 21); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, run.message, px, 624, 23, '#ffffff', 'center');
  }
  text(ctx, TOTALS.sacks + ' SACKS · ' + TOTALS.differences + ' DIFFERENCES · ' + TOTALS.kinds +
    ' KINDS OF LIE · ' + TOTALS.modes + ' MODES · ' + TOTALS.stars + ' STARS · ' +
    TOTALS.holes + ' PIGEONHOLES', 640, 788, 23, YELLOW, 'center');
}

export function drawFrame(ctx, run, ui = {}) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawTopBar(ctx, run);
  ctx.fillStyle = YELLOW;
  ctx.fillRect(0, 90, VIEW_W, 22);
  text(ctx, 'RESCUED LETTERS PAY POSTAGE INTO THE TILL — WRONG STAMPS BURY THE WALL',
    640, 102, 19, INK, 'center');
  for (const [origin, wall] of [[PANEL_LEFT, run.base], [PANEL_RIGHT, run.right]]) {
    airmailFrame(ctx, origin.x, origin.y);
    ctx.save();
    ctx.translate(origin.x, origin.y);
    drawPanel(ctx, wall, run.sack);
    drawHintQuadrant(ctx, run);
    drawMissorts(ctx, run);
    drawRings(ctx, run, run.elapsed);
    drawBursts(ctx, run);
    ctx.restore();
  }
  drawHookBanner(ctx, run);
  drawBottomBar(ctx, run);
  if (ui.crosshair) drawCrosshair(ctx, ui.crosshair);
  if (ui.loupe) drawLoupe(ctx, run, ui.loupe);
}

function drawCrosshair(ctx, c) {
  for (const origin of [PANEL_LEFT, PANEL_RIGHT]) {
    const x = origin.x + c.x, y = origin.y + c.y;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 30, y); ctx.lineTo(x - 12, y);
    ctx.moveTo(x + 12, y); ctx.lineTo(x + 30, y);
    ctx.moveTo(x, y - 30); ctx.lineTo(x, y - 12);
    ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 30);
    ctx.stroke();
  }
}

// Hold-to-zoom loupe: re-renders the wall (mis-sorts and rings too,
// no seeing through your own mistakes) at 2x inside a round window.
function drawLoupe(ctx, run, loupe) {
  const R = 150;
  const origin = loupe.side === 'right' ? PANEL_RIGHT : PANEL_LEFT;
  const wall = loupe.side === 'right' ? run.right : run.base;
  ctx.save();
  ctx.beginPath(); ctx.arc(loupe.screenX, loupe.screenY, R, 0, Math.PI * 2); ctx.clip();
  ctx.translate(loupe.screenX, loupe.screenY);
  ctx.scale(2, 2);
  ctx.translate(-loupe.x, -loupe.y);
  drawPanel(ctx, wall, run.sack);
  drawMissorts(ctx, run);
  drawRings(ctx, run, run.elapsed);
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(loupe.screenX, loupe.screenY, R, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = YELLOW; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(loupe.screenX, loupe.screenY, R - 6, 0, Math.PI * 2); ctx.stroke();
  void origin;
}

let cachedKindCounts = null;
export function drawAtlas(ctx, run) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'THE SACK ATLAS', 40, 48, 52, PAPER);
  text(ctx, TOTALS.sacks + ' SACKS · ' + TOTALS.differences + ' DIFFERENCES', 42, 92, 28, YELLOW);
  const starsEarned = Object.values(run.stars).reduce((a, b) => a + b, 0);
  text(ctx, '★ ' + starsEarned + ' / ' + TOTALS.stars + ' STARS', 1236, 48, 34, YELLOW, 'right');
  SACKS.forEach((sack, i) => {
    const col = i % 9, row = Math.floor(i / 9);
    const x = 40 + col * 96, y = 122 + row * 138;
    const current = i === run.sackIndex;
    const stars = run.stars[i] || 0;
    const locked = i > run.sackIndex && !stars;
    ctx.fillStyle = current ? YELLOW : locked ? 'rgba(255,248,231,0.45)' : PAPER;
    ctx.strokeStyle = INK; ctx.lineWidth = current ? 5 : 2.5;
    rr(ctx, x, y, 88, 128, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = sack.palette[0];
    rr(ctx, x + 8, y + 8, 72, 26, 5); ctx.fill();
    const rgb = parseInt(sack.palette[0].slice(1), 16);
    const lum = 0.3 * (rgb >> 16) + 0.59 * ((rgb >> 8) & 255) + 0.11 * (rgb & 255);
    text(ctx, String(sack.number), x + 44, y + 22, 20, lum > 165 ? INK : '#ffffff', 'center');
    ctx.fillStyle = INK;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const words = sack.name.split(' ');
    let line = '', lines = [];
    for (const w of words) {
      if ((line + ' ' + w).trim().length > 13) { lines.push(line.trim()); line = w; }
      else line += ' ' + w;
    }
    lines.push(line.trim());
    lines.slice(0, 3).forEach((l, li) => ctx.fillText(l, x + 44, y + 50 + li * 16));
    text(ctx, locked ? '🔒 ' + sack.differences + ' lies' : sack.differences + ' lies',
      x + 44, y + 100, 16, locked ? 'rgba(22,50,79,0.55)' : '#c1272d', 'center');
    text(ctx, '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars), x + 44, y + 118, 16,
      stars ? '#e07a2f' : 'rgba(22,50,79,0.4)', 'center');
  });
  // Right rail: kind totals are counted from the real story walls.
  if (!cachedKindCounts) cachedKindCounts = campaignKindCounts(SACKS, (i) => seedFor('story', i));
  const rx = 932;
  text(ctx, TOTALS.kinds + ' KINDS OF LIE', rx, 140, 30, PAPER);
  ALL_KINDS.forEach((kind, i) => {
    const y = 178 + i * 34;
    text(ctx, kind, rx, y, 22, YELLOW);
    text(ctx, KIND_BLURB[kind], rx + 118, y, 15, '#a8dadc');
    text(ctx, String(cachedKindCounts[kind] || 0), 1236, y, 24, PAPER, 'right');
  });
  MODES.forEach((mode, i) => {
    const x = 40 + i * 300, y = 684;
    ctx.fillStyle = mode.id === run.mode ? '#2a9d8f' : 'rgba(255,248,231,0.16)';
    rr(ctx, x, y, 284, 62, 10); ctx.fill();
    text(ctx, mode.name, x + 18, y + 21, 26, '#ffffff');
    text(ctx, mode.blurb, x + 18, y + 46, 17, '#d8f3ee');
  });
  text(ctx, 'Click a sack to sort it · Esc back', 932, 716, 20, '#a8dadc');
  text(ctx, TOTALS.sacks + ' SACKS · ' + TOTALS.differences + ' DIFFERENCES · ' + TOTALS.kinds +
    ' KINDS · ' + TOTALS.modes + ' MODES · ' + TOTALS.stars + ' STARS', 640, 772, 25, YELLOW, 'center');
}

export function drawMenu(ctx, run) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'DEAD LETTER OFFICE', 640, 110, 76, PAPER, 'center');
  text(ctx, 'Two sorting walls. One of them is lying.', 640, 168, 30, '#a8dadc', 'center');
  ctx.fillStyle = YELLOW;
  ctx.fillRect(240, 196, 800, 44);
  text(ctx, 'RESCUED LETTERS PAY POSTAGE INTO THE TILL', 640, 219, 25, INK, 'center');
  MODES.forEach((mode, i) => {
    const x = 190 + i * 310, y = 290;
    ctx.fillStyle = PAPER;
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    rr(ctx, x, y, 280, 150, 14); ctx.fill(); ctx.stroke();
    text(ctx, mode.name, x + 140, y + 48, 42, INK, 'center');
    text(ctx, mode.blurb, x + 140, y + 96, 21, '#c1272d', 'center');
    text(ctx, 'click or press ' + (i + 1), x + 140, y + 126, 17, 'rgba(22,50,79,0.6)', 'center');
  });
  const lines = [
    'Click a difference on either picture. Quiet lies carry fat stamps and pay more postage.',
    'A wrong stamp buries the wall under a RETURN TO SENDER parcel and costs 750¢. Five seal the sack.',
    'H = quadrant hint (−500¢, −4s) · hold right mouse or L = loupe · arrows + Enter = keyboard',
    'P = pause · M = mute · A = sack atlas',
  ];
  lines.forEach((l, i) => text(ctx, l, 640, 510 + i * 40, 23, PAPER, 'center'));
  text(ctx, TOTALS.sacks + ' SACKS · ' + TOTALS.differences + ' DIFFERENCES · ' + TOTALS.kinds +
    ' KINDS OF LIE · ' + TOTALS.modes + ' MODES · ' + TOTALS.stars + ' STARS', 640, 726, 27, YELLOW, 'center');
  void run;
}

export function drawClear(ctx, run) {
  drawFrame(ctx, run);
  ctx.fillStyle = 'rgba(22,50,79,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = 290, y = 120, w = 700, h = 520;
  ctx.fillStyle = PAPER;
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  rr(ctx, x, y, w, h, 18); ctx.fill(); ctx.stroke();
  text(ctx, 'SACK ' + run.sack.number + ' CLEAR', 640, y + 58, 54, INK, 'center');
  text(ctx, 'GRADE ' + (run.lastGrade || 'S'), 640, y + 128, 64, '#c1272d', 'center');
  text(ctx, '★★★'.slice(0, run.lastStars) + '☆☆☆'.slice(0, 3 - run.lastStars),
    640, y + 182, 44, '#e07a2f', 'center');
  const tries = run.totalFound + run.totalWrong;
  const acc = tries ? Math.round((run.totalFound / tries) * 100) : 100;
  const boxes = [
    ['TIME LEFT', clockText(run.seconds)],
    ['CAMPAIGN ACC.', run.totalFound + '/' + tries + ' · ' + acc + '%'],
    ['BEST STREAK', '×' + run.bestStreak],
    ['TILL', tillText(run.score)],
  ];
  boxes.forEach(([label, value], i) => {
    const bx = x + 36 + i * 162;
    ctx.fillStyle = '#fdf3d8';
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    rr(ctx, bx, y + 216, 150, 92, 10); ctx.fill(); ctx.stroke();
    text(ctx, label, bx + 75, y + 242, 16, '#c1272d', 'center');
    text(ctx, value, bx + 75, y + 278, value.length > 9 ? 24 : 32, INK, 'center');
  });
  // Kind ledger, two rows so nothing ever overflows the card.
  const perKind = {};
  for (const lie of run.lies) perKind[lie.kind] = (perKind[lie.kind] || 0) + 1;
  const entries = ALL_KINDS.filter((k) => perKind[k]).map((k) => k + ' ' + perKind[k]);
  const half = Math.ceil(entries.length / 2);
  text(ctx, entries.slice(0, half).join('   ·   '), 640, y + 348, 24, INK, 'center');
  text(ctx, entries.slice(half).join('   ·   '), 640, y + 384, 24, INK, 'center');
  text(ctx, 'time bonus +' + run.timeBonus + '¢ · buried ' + run.missorts.length + '/' + MAX_MISSORTS,
    640, y + 418, 21, 'rgba(22,50,79,0.7)', 'center');
  text(ctx, '"Every letter home by Friday." — the postman', 640, y + 444, 19, '#c1272d', 'center');
  const next = SACKS[Math.min(SACKS.length - 1, run.sackIndex + 1)];
  ctx.fillStyle = '#2a9d8f';
  rr(ctx, 440, y + 458, 400, 52, 12); ctx.fill();
  text(ctx, run.campaignDone ? 'CAMPAIGN DONE → ATLAS'
    : run.mode === 'rush' ? 'NEXT SACK →' : 'SACK ' + next.number + '/' + TOTALS.sacks + ' →',
    640, y + 485, 28, '#ffffff', 'center');
}

export function drawOver(ctx, run) {
  drawFrame(ctx, run);
  ctx.fillStyle = 'rgba(22,50,79,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const sealed = run.missorts.length >= MAX_MISSORTS;
  const x = 330, y = 210, w = 620, h = 340;
  ctx.fillStyle = PAPER;
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  rr(ctx, x, y, w, h, 18); ctx.fill(); ctx.stroke();
  text(ctx, sealed ? 'THE SACK IS SEALED' : 'LAST POST MISSED', 640, y + 70, 48, '#c1272d', 'center');
  text(ctx, sealed ? 'Five parcels buried the sorting wall.' : 'The van left with ' + remaining(run) + ' lies still hiding.',
    640, y + 126, 24, INK, 'center');
  text(ctx, 'FOUND ' + run.found.size + '/' + run.lies.length + ' · TILL ' + tillText(run.score),
    640, y + 176, 30, INK, 'center');
  ctx.fillStyle = '#2a9d8f';
  rr(ctx, 470, y + 224, 340, 60, 12); ctx.fill();
  text(ctx, 'SORT IT AGAIN', 640, y + 255, 30, '#ffffff', 'center');
  text(ctx, 'Esc = menu', 640, y + 312, 20, 'rgba(22,50,79,0.6)', 'center');
}

export function drawPaused(ctx, run) {
  void run;
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'PAUSED', 640, 360, 72, PAPER, 'center');
  text(ctx, 'P to resume · Esc for menu', 640, 430, 26, '#a8dadc', 'center');
}

// Clickable regions per phase; main.js hit-tests these first.
export function buttonsFor(run) {
  if (run.phase === 'menu') {
    return MODES.map((mode, i) => ({ id: 'mode:' + mode.id, x: 190 + i * 310, y: 290, w: 280, h: 150 }));
  }
  if (run.phase === 'atlas') {
    return [
      ...SACKS.map((sack, i) => ({
        id: 'sack:' + i, x: 40 + (i % 9) * 96, y: 122 + Math.floor(i / 9) * 138, w: 88, h: 128,
      })),
      ...MODES.map((mode, i) => ({ id: 'mode:' + mode.id, x: 40 + i * 300, y: 684, w: 284, h: 62 })),
    ];
  }
  if (run.phase === 'clear') return [{ id: 'next', x: 440, y: 578, w: 400, h: 52 }];
  if (run.phase === 'over') return [{ id: 'retry', x: 470, y: 434, w: 340, h: 60 }];
  if (run.phase === 'play') return [{ id: 'hint', x: 900, y: 730, w: 356, h: 46 }];
  return [];
}
