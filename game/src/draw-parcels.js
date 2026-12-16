// Drawing the contents of a pigeonhole: parcels, letter bundles,
// tubes and postcards. Flat poster shapes with ink outlines; every
// difference carrier (stamp, label digit, flip) is big enough to read
// at contact-sheet size.
export const INK = '#16324f';
export const PAPER = '#fff8e7';

// Blend a palette colour toward cream so dark sack palettes still
// read as parcels against the wooden holes, never as mud.
export function lighten(hex, amount = 0.38) {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c) => Math.round(c + (255 - c) * amount);
  return 'rgb(' + mix(n >> 16) + ',' + mix((n >> 8) & 255) + ',' + mix(n & 255) + ')';
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function stamp(ctx, x, y, colour, digit) {
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  rr(ctx, x, y, 20, 24, 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = colour;
  ctx.fillRect(x + 3, y + 3, 14, 13);
  ctx.fillStyle = INK;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(digit), x + 10, y + 20);
  ctx.restore();
}

function postmark(ctx, x, y, digit) {
  ctx.save();
  ctx.strokeStyle = 'rgba(22,50,79,0.65)';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(22,50,79,0.8)';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(digit), x, y + 1);
  ctx.restore();
}

function label(ctx, x, y, digit) {
  ctx.save();
  ctx.fillStyle = PAPER;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  rr(ctx, x, y, 34, 24, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('No.' + digit, x + 17, y + 13);
  ctx.restore();
}

function drawParcel(ctx, hole) {
  const w = 62 + (hole.slot % 3) * 7, h = 52 + (hole.slot % 4) * 4;
  const x = hole.cx - w / 2, y = hole.cy - h / 2;
  ctx.fillStyle = lighten(hole.colour);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 5); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(22,50,79,0.55)'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(hole.cx, y); ctx.lineTo(hole.cx, y + h);
  ctx.moveTo(x, hole.cy); ctx.lineTo(x + w, hole.cy);
  ctx.stroke();
  label(ctx, x + 5, y + h - 29, hole.digit);
  for (let i = 0; i < hole.stamps; i++) {
    stamp(ctx, x + w - 24 - i * 4, y + 4 + i * 7, hole.stampColour, hole.digit);
  }
  postmark(ctx, x + 17, y + 16, hole.digit);
}

function drawLetters(ctx, hole) {
  const dir = hole.flip ? -1 : 1;
  for (let i = 2; i >= 0; i--) {
    const x = hole.cx - 36 + i * 5 * dir, y = hole.cy - 26 + i * 6;
    ctx.save();
    ctx.translate(x + 36, y + 24);
    ctx.rotate(dir * (i - 1) * 0.05);
    ctx.fillStyle = i === 0 ? lighten(hole.colour) : PAPER;
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    rr(ctx, -36, -24, 72, 48, 3); ctx.fill(); ctx.stroke();
    if (i === 0) {
      ctx.strokeStyle = 'rgba(22,50,79,0.6)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-36, -24); ctx.lineTo(0, 4); ctx.lineTo(36, -24);
      ctx.stroke();
      label(ctx, -33, 2, hole.digit);
    }
    ctx.restore();
  }
  // Stamp corner flips with the envelope: the TURNED lie you can see.
  const sx = hole.flip ? hole.cx - 34 : hole.cx + 14;
  for (let i = 0; i < hole.stamps; i++) stamp(ctx, sx + i * 3, hole.cy - 34 + i * 6, hole.stampColour, hole.digit);
  postmark(ctx, hole.flip ? hole.cx + 20 : hole.cx - 20, hole.cy - 18, hole.digit);
}

function drawTube(ctx, hole) {
  ctx.save();
  ctx.translate(hole.cx, hole.cy);
  ctx.rotate(-0.42);
  ctx.fillStyle = lighten(hole.colour);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  rr(ctx, -42, -15, 84, 30, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = PAPER;
  ctx.beginPath(); ctx.ellipse(-42, 0, 8, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = hole.stampColour;
  ctx.fillRect(22, -15, 12, 30);
  ctx.strokeRect(22, -15, 12, 30);
  ctx.restore();
  label(ctx, hole.cx - 17, hole.cy + 16, hole.digit);
  postmark(ctx, hole.cx + 26, hole.cy - 26, hole.digit);
}

function drawPostcard(ctx, hole) {
  const x = hole.cx - 38, y = hole.cy - 28, w = 76, h = 56;
  ctx.fillStyle = '#bfe3f0';
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 4); ctx.fill(); ctx.stroke();
  ctx.save();
  rr(ctx, x, y, w, h, 4); ctx.clip();
  const gx = hole.flip ? hole.cx + 18 : hole.cx - 18;
  ctx.fillStyle = hole.colour;
  if (hole.glyph === 'sun') { ctx.beginPath(); ctx.arc(gx, y + 18, 12, 0, Math.PI * 2); ctx.fill(); }
  if (hole.glyph === 'boat') {
    ctx.beginPath(); ctx.moveTo(gx - 16, y + 40); ctx.lineTo(gx + 16, y + 40);
    ctx.lineTo(gx + 8, y + 50); ctx.lineTo(gx - 8, y + 50); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(gx, y + 12); ctx.lineTo(gx, y + 40); ctx.lineTo(gx + 14, y + 40); ctx.closePath(); ctx.fill();
  }
  if (hole.glyph === 'house') {
    ctx.fillRect(gx - 13, y + 26, 26, 24);
    ctx.beginPath(); ctx.moveTo(gx - 17, y + 26); ctx.lineTo(gx, y + 10); ctx.lineTo(gx + 17, y + 26); ctx.closePath(); ctx.fill();
  }
  if (hole.glyph === 'tree') {
    ctx.fillRect(gx - 3, y + 32, 6, 18);
    ctx.beginPath(); ctx.arc(gx, y + 22, 15, 0, Math.PI * 2); ctx.fill();
  }
  if (hole.glyph === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 7 : 16, a = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx[i ? 'lineTo' : 'moveTo'](gx + Math.cos(a) * r, y + 26 + Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
  }
  if (hole.glyph === 'fish') {
    ctx.beginPath(); ctx.ellipse(gx, y + 30, 18, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(gx + 16, y + 30); ctx.lineTo(gx + 28, y + 20); ctx.lineTo(gx + 28, y + 40); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#7fb069';
  ctx.fillRect(x, y + h - 10, w, 10);
  ctx.restore();
  stamp(ctx, hole.flip ? x + 4 : x + w - 24, y + 4, hole.stampColour, hole.digit);
  label(ctx, hole.cx - 17, y + h - 26, hole.digit);
}

function drawBundle(ctx, hole) {
  const dir = hole.flip ? -1 : 1;
  ctx.fillStyle = PAPER;
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  rr(ctx, hole.cx - 34, hole.cy - 32, 68, 62, 4); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(22,50,79,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(hole.cx - 34, hole.cy - 16 + i * 14);
    ctx.lineTo(hole.cx + 34, hole.cy - 16 + i * 14);
    ctx.stroke();
  }
  ctx.fillStyle = lighten(hole.colour, 0.15);
  ctx.fillRect(hole.cx - 7, hole.cy - 32, 14, 62);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  ctx.strokeRect(hole.cx - 7, hole.cy - 32, 14, 62);
  // The knot sits on one side: flipping the bundle moves it.
  ctx.fillStyle = hole.colour;
  ctx.beginPath(); ctx.arc(hole.cx + dir * 22, hole.cy - 32, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  label(ctx, hole.cx - 17, hole.cy + 2, hole.digit);
  for (let i = 0; i < hole.stamps; i++) {
    stamp(ctx, hole.cx + dir * 12 + i * 3, hole.cy - 30 + i * 6, hole.stampColour, hole.digit);
  }
  postmark(ctx, hole.cx - dir * 20, hole.cy - 18, hole.digit);
}

export function drawHoleContents(ctx, hole) {
  if (hole.type === 'parcel') drawParcel(ctx, hole);
  else if (hole.type === 'letters') drawLetters(ctx, hole);
  else if (hole.type === 'tube') drawTube(ctx, hole);
  else if (hole.type === 'postcard') drawPostcard(ctx, hole);
  else if (hole.type === 'bundle') drawBundle(ctx, hole);
}

// A mis-sorted parcel: brown, string-tied, stamped RETURN TO SENDER.
// It covers the wall where the wrong click landed, on both pictures.
export function drawMissortParcel(ctx, missort, index) {
  ctx.save();
  ctx.translate(missort.x, missort.y);
  ctx.rotate(missort.tilt);
  ctx.shadowColor = 'rgba(22,50,79,0.35)';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = '#b07d4f';
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  rr(ctx, -52, -38, 104, 76, 6); ctx.fill(); ctx.stroke();
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(22,50,79,0.6)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -38); ctx.lineTo(0, 38);
  ctx.moveTo(-52, 0); ctx.lineTo(52, 0);
  ctx.stroke();
  ctx.save();
  ctx.rotate(-0.16);
  ctx.strokeStyle = '#c1272d'; ctx.lineWidth = 3.5;
  rr(ctx, -46, -17, 92, 34, 4); ctx.stroke();
  ctx.fillStyle = '#c1272d';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('RETURN TO', 0, -8);
  ctx.fillText('SENDER', 0, 9);
  ctx.restore();
  ctx.strokeStyle = '#c1272d'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(32, -34); ctx.lineTo(48, -18);
  ctx.moveTo(48, -34); ctx.lineTo(32, -18);
  ctx.stroke();
  void index;
  ctx.restore();
}
