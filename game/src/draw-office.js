// One picture of the sorting office. Both panels are drawn by this
// same function from the same model; the only differences on screen
// are the lies the sorting wall applied.
import { PANEL_W, PANEL_H, HOLE_X0, HOLE_Y0, HOLE_W, HOLE_H, PROP_SLOTS } from './sorting.js';
import { drawHoleContents, drawMissortParcel, rr, INK, PAPER } from './draw-parcels.js';

export const RING = '#b0007a'; // magenta: red and blue belong to the airmail border

function drawSign(ctx, wall, sack) {
  ctx.fillStyle = '#16324f';
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  rr(ctx, 18, 14, 306, 56, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f2b705';
  ctx.font = 'bold 30px Georgia, serif';
  const signSize = Math.min(30, Math.floor(30 * 288 / Math.max(1, ctx.measureText(wall.sign).width)));
  ctx.font = 'bold ' + signSize + 'px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(wall.sign, 171, 36);
  ctx.fillStyle = PAPER;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('SACK ' + sack.number + ' · ' + sack.name.toUpperCase().slice(0, 34), 171, 59);
}

function drawPoster(ctx, wall) {
  ctx.fillStyle = PAPER;
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  rr(ctx, 338, 14, 112, 56, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c1272d';
  ctx.font = 'bold 19px Georgia, serif';
  const posterSize = Math.min(19, Math.floor(19 * 102 / Math.max(1, ctx.measureText(wall.posterWord).width)));
  ctx.font = 'bold ' + posterSize + 'px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(wall.posterWord, 394, 33);
  const dir = wall.posterArrow ? 1 : -1;
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(394 - dir * 30, 54); ctx.lineTo(394 + dir * 30, 54);
  ctx.moveTo(394 + dir * 30, 54); ctx.lineTo(394 + dir * 16, 45);
  ctx.moveTo(394 + dir * 30, 54); ctx.lineTo(394 + dir * 16, 63);
  ctx.stroke();
}

function drawClock(ctx, wall) {
  const x = 545, y = 42;
  ctx.fillStyle = PAPER;
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y, 31, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.arc(x + Math.sin(a) * 24, y - Math.cos(a) * 24, i % 3 === 0 ? 3 : 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  const ha = ((wall.clock.hour % 12) + wall.clock.minute / 60) * Math.PI / 6;
  const ma = wall.clock.minute * Math.PI / 30;
  ctx.strokeStyle = INK; ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ha) * 15, y - Math.cos(ha) * 15); ctx.stroke();
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ma) * 22, y - Math.cos(ma) * 22); ctx.stroke();
  ctx.lineCap = 'butt';
}

function drawHoles(ctx, wall) {
  // The wooden sorting frame.
  ctx.fillStyle = '#a9743f';
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  rr(ctx, HOLE_X0 - 8, HOLE_Y0 - 8, 6 * (HOLE_W + 4) + 12, 3 * (HOLE_H + 6) + 10, 8);
  ctx.fill(); ctx.stroke();
  for (const hole of wall.holes) {
    const x = HOLE_X0 + hole.col * (HOLE_W + 4);
    const y = HOLE_Y0 + hole.row * (HOLE_H + 6);
    ctx.fillStyle = hole.type === 'empty' ? '#7d5c3a' : '#966f45';
    ctx.strokeStyle = 'rgba(22,50,79,0.7)'; ctx.lineWidth = 2;
    rr(ctx, x, y, HOLE_W, HOLE_H, 4); ctx.fill(); ctx.stroke();
    if (hole.type === 'empty') {
      ctx.strokeStyle = 'rgba(255,248,231,0.35)'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 14, y + HOLE_H - 18); ctx.lineTo(x + HOLE_W - 14, y + HOLE_H - 18);
      ctx.stroke();
    }
    drawHoleContents(ctx, hole);
    // Brass number plate: a TEXT lie can renumber a hole.
    ctx.fillStyle = '#f2b705';
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    rr(ctx, x + 4, y + HOLE_H - 24, 30, 20, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(hole.holeNo), x + 19, y + HOLE_H - 13);
  }
}

function drawScale(ctx, wall) {
  const { x, y } = PROP_SLOTS.scale;
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y + 34); ctx.lineTo(x, y - 26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 38, y - 26); ctx.lineTo(x + 38, y - 26); ctx.stroke();
  ctx.fillStyle = '#c8a97e';
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(x - 38, y - 12, 24, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + 38, y - 12, 24, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#457b9d';
  rr(ctx, x - 52, y - 34, 28, 20, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3d405b';
  for (let i = 0; i < wall.scaleWeights; i++) {
    ctx.beginPath(); ctx.arc(x + 26 + (i % 2) * 22, y - 22 - Math.floor(i / 2) * 15, 9, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = INK;
  rr(ctx, x - 26, y + 34, 52, 10, 3); ctx.fill();
}

function drawPostman(ctx, wall) {
  const { x, y } = PROP_SLOTS.postman;
  ctx.save();
  ctx.translate(x, y + 96);
  ctx.scale(1.22, 1.22);
  ctx.translate(-x, -(y + 96));
  // Shoulders and uniform behind the counter.
  ctx.fillStyle = '#2456a6';
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  rr(ctx, x - 38, y + 26, 76, 74, 14); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 30, y + 34); ctx.lineTo(x + 28, y + 92); ctx.stroke();
  // Scarf: a COLOUR lie with a face attached.
  ctx.fillStyle = wall.postmanScarf;
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  rr(ctx, x - 24, y + 18, 48, 16, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 32); ctx.lineTo(x + 26, y + 32); ctx.lineTo(x + 20, y + 58); ctx.lineTo(x + 8, y + 52);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Head, cap, moustache.
  ctx.fillStyle = '#f2c49b';
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y - 6, 27, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = wall.postmanCap;
  ctx.beginPath(); ctx.arc(x, y - 14, 28, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.fillRect(x - 34, y - 16, 68, 8); ctx.strokeRect(x - 34, y - 16, 68, 8);
  ctx.fillStyle = '#f2b705';
  ctx.beginPath(); ctx.arc(x, y - 30, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(x - 10, y - 6, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 10, y - 6, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6f4e37'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 8); ctx.quadraticCurveTo(x, y + 15, x + 14, y + 8);
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.restore();
}

function drawCounterProps(ctx, wall) {
  const s = PROP_SLOTS;
  drawPostman(ctx, wall);
  // Envelope stack: STACK lie.
  for (let i = 0; i < wall.stackCount; i++) {
    ctx.fillStyle = i % 2 ? PAPER : '#f2e3c6';
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    rr(ctx, s.stack.x - 40 + (i % 2) * 4, s.stack.y + 26 - i * 11, 80, 20, 3);
    ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#c1272d';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('IN', s.stack.x, s.stack.y + 36 - wall.stackCount * 11);
  // Stamp pad: ink colour lie.
  ctx.fillStyle = wall.inkColour;
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  rr(ctx, s.stamppad.x - 34, s.stamppad.y - 6, 68, 30, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#a9743f';
  rr(ctx, s.stamppad.x - 10, s.stamppad.y - 34, 20, 26, 4); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(s.stamppad.x, s.stamppad.y - 40, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Counter bell: GONE lie.
  if (!wall.bellGone) {
    ctx.fillStyle = '#f2b705';
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(s.bell.x, s.bell.y + 16, 26, Math.PI, 0); ctx.fill(); ctx.stroke();
    ctx.fillRect(s.bell.x - 30, s.bell.y + 16, 60, 8); ctx.strokeRect(s.bell.x - 30, s.bell.y + 16, 60, 8);
    ctx.beginPath(); ctx.arc(s.bell.x, s.bell.y - 14, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  // Calendar: date lie.
  ctx.fillStyle = PAPER;
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  rr(ctx, s.calendar.x - 30, s.calendar.y - 38, 60, 74, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c1272d';
  ctx.fillRect(s.calendar.x - 30, s.calendar.y - 38, 60, 20);
  ctx.fillStyle = PAPER;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('DEC', s.calendar.x, s.calendar.y - 27);
  ctx.fillStyle = INK;
  ctx.font = 'bold 36px Georgia, serif';
  ctx.fillText(String(wall.calendarDate), s.calendar.x, s.calendar.y + 12);
  drawCat(ctx, wall);
}

function drawCat(ctx, wall) {
  const { x, y } = PROP_SLOTS.cat;
  ctx.save();
  ctx.translate(x, y + 40);
  ctx.scale(1.18, 1.18);
  ctx.translate(-x, -(y + 40));
  ctx.fillStyle = '#e07a2f';
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  // Sleeping body on a pile of parcels.
  ctx.fillStyle = '#b07d4f';
  rr(ctx, x - 52, y + 22, 104, 26, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e07a2f';
  ctx.beginPath(); ctx.ellipse(x, y + 12, 46, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(x - 38, y - 2, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 52, y - 14); ctx.lineTo(x - 48, y - 30); ctx.lineTo(x - 38, y - 18);
  ctx.moveTo(x - 32, y - 18); ctx.lineTo(x - 24, y - 30); ctx.lineTo(x - 20, y - 13);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Closed eyes, whiskers.
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x - 45, y - 4, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.arc(x - 30, y - 4, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Tail: flicks left or right, the TURNED lie with a face.
  const dir = wall.catTail ? 1 : -1;
  ctx.strokeStyle = '#e07a2f'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 40, y + 18);
  ctx.quadraticCurveTo(x + 40 + dir * 34, y + 6, x + 34 + dir * 40, y - 24);
  ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 40, y + 18);
  ctx.quadraticCurveTo(x + 40 + dir * 34, y + 6, x + 34 + dir * 40, y - 24);
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.restore();
}

export function drawPanel(ctx, wall, sack) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, PANEL_W, PANEL_H); ctx.clip();
  // Daylight wall: cream tiles over a green wainscot.
  ctx.fillStyle = '#fdf3d8';
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.strokeStyle = 'rgba(138,90,51,0.16)'; ctx.lineWidth = 2;
  for (let x = 0; x <= PANEL_W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 408); ctx.stroke(); }
  for (let y = 0; y <= 408; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y); ctx.stroke(); }
  ctx.fillStyle = '#2a6f5e';
  ctx.fillRect(0, 408, PANEL_W, PANEL_H - 408);
  ctx.fillStyle = '#a9743f';
  ctx.fillRect(0, 400, PANEL_W, 14);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 400); ctx.lineTo(PANEL_W, 400); ctx.stroke();
  drawSign(ctx, wall, sack);
  drawPoster(ctx, wall);
  drawClock(ctx, wall);
  drawHoles(ctx, wall);
  drawScale(ctx, wall);
  drawCounterProps(ctx, wall);
  ctx.restore();
}

// Found rings on both pictures, numbered in find order. A SWAPPED lie
// gets two linked rings labelled 6a and 6b, never two bare 6s.
export function drawRings(ctx, run, elapsed) {
  run.foundOrder.forEach((lieIndex, order) => {
    const lie = run.lies[lieIndex];
    const fresh = order === run.foundOrder.length - 1;
    const pulse = fresh ? 1 + 0.08 * Math.sin(elapsed * 7) : 1;
    if (lie.points.length === 2) {
      ctx.save();
      ctx.strokeStyle = RING; ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(lie.points[0].x, lie.points[0].y);
      ctx.lineTo(lie.points[1].x, lie.points[1].y);
      ctx.stroke();
      ctx.restore();
    }
    lie.points.forEach((p, pi) => {
      const r = 34 * pulse;
      ctx.save();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = RING; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
      const label = lie.points.length === 2 ? (order + 1) + 'ab'[pi] : String(order + 1);
      const bx = Math.max(20, Math.min(PANEL_W - 20, p.x + r * 0.72));
      const by = Math.max(20, p.y - r * 0.72);
      ctx.fillStyle = RING;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(bx, by, label.length > 1 ? 17 : 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold ' + (label.length > 1 ? 15 : 17) + 'px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, bx, by + 1);
      ctx.restore();
    });
  });
}

export function drawHintQuadrant(ctx, run) {
  if (run.hintQuadrant < 0) return;
  const qx = (run.hintQuadrant % 2) * PANEL_W / 2;
  const qy = Math.floor(run.hintQuadrant / 2) * PANEL_H / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(242,183,5,0.20)';
  ctx.fillRect(qx, qy, PANEL_W / 2, PANEL_H / 2);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10;
  ctx.setLineDash([16, 10]);
  ctx.strokeRect(qx + 5, qy + 5, PANEL_W / 2 - 10, PANEL_H / 2 - 10);
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.setLineDash([16, 10]);
  ctx.strokeRect(qx + 5, qy + 5, PANEL_W / 2 - 10, PANEL_H / 2 - 10);
  ctx.setLineDash([]);
  ctx.fillStyle = INK;
  rr(ctx, qx + 12, qy + 12, 118, 30, 6); ctx.fill();
  ctx.fillStyle = '#f2b705';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('HINT ZONE', qx + 71, qy + 28);
  ctx.restore();
}

export function drawMissorts(ctx, run) {
  run.missorts.forEach((m, i) => drawMissortParcel(ctx, m, i));
}

export function drawBursts(ctx, run) {
  for (const b of run.bursts) {
    const age = run.elapsed - b.at;
    if (age < 0 || age > 1.6) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - age / 1.6);
    ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(b.x, b.y, 44 + age * 46, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}
