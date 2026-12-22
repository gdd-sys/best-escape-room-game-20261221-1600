// Inventory item definitions and their hand-drawn icons.

export const ITEMS = {
  brassKey: { name: 'Brass key' },
  matches: { name: 'Storm matches' },
  logPage: { name: 'Torn log page' },
  crank: { name: 'Iron crank' },
};

export function drawItemIcon(ctx, item, cx, cy, s) {
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (item === 'brassKey') {
    ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = s * 0.14;
    ctx.beginPath(); ctx.arc(cx - s * 0.42, cy, s * 0.34, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.1, cy); ctx.lineTo(cx + s * 0.85, cy);
    ctx.moveTo(cx + s * 0.55, cy); ctx.lineTo(cx + s * 0.55, cy + s * 0.38);
    ctx.moveTo(cx + s * 0.85, cy); ctx.lineTo(cx + s * 0.85, cy + s * 0.5);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,200,0.8)'; ctx.lineWidth = s * 0.05;
    ctx.beginPath(); ctx.arc(cx - s * 0.42, cy, s * 0.34, Math.PI * 0.9, Math.PI * 1.5); ctx.stroke();
  } else if (item === 'matches') {
    ctx.fillStyle = '#8c3b2e';
    ctx.fillRect(cx - s * 0.85, cy - s * 0.42, s * 1.7, s * 0.84);
    ctx.fillStyle = '#d9c9a3';
    ctx.fillRect(cx - s * 0.85, cy - s * 0.42, s * 1.7, s * 0.22);
    ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = s * 0.09;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * s * 0.42, cy + s * 0.3);
      ctx.lineTo(cx + i * s * 0.42 + s * 0.14, cy - s * 0.28);
      ctx.stroke();
      ctx.fillStyle = '#e2572b';
      ctx.beginPath(); ctx.arc(cx + i * s * 0.42 + s * 0.15, cy - s * 0.33, s * 0.11, 0, Math.PI * 2); ctx.fill();
    }
  } else if (item === 'logPage') {
    ctx.fillStyle = '#e6d9b8';
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.62, cy - s * 0.85);
    ctx.lineTo(cx + s * 0.5, cy - s * 0.85);
    ctx.lineTo(cx + s * 0.62, cy - s * 0.55);
    ctx.lineTo(cx + s * 0.55, cy + s * 0.85);
    ctx.lineTo(cx - s * 0.62, cy + s * 0.85);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,40,0.75)'; ctx.lineWidth = s * 0.07;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.42, cy - s * 0.5 + i * s * 0.34);
      ctx.lineTo(cx + s * (0.38 - (i % 2) * 0.18), cy - s * 0.5 + i * s * 0.34);
      ctx.stroke();
    }
    ctx.fillStyle = '#8c3b2e';
    ctx.beginPath(); ctx.arc(cx + s * 0.3, cy + s * 0.55, s * 0.16, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'crank') {
    ctx.strokeStyle = '#9fb4bd'; ctx.lineWidth = s * 0.2;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.8, cy + s * 0.55);
    ctx.lineTo(cx - s * 0.8, cy - s * 0.1);
    ctx.lineTo(cx + s * 0.25, cy - s * 0.1);
    ctx.stroke();
    ctx.strokeStyle = '#c8d6dc';
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.25, cy - s * 0.1); ctx.lineTo(cx + s * 0.25, cy - s * 0.72);
    ctx.stroke();
    ctx.fillStyle = '#7a4a2b';
    ctx.fillRect(cx + s * 0.08, cy - s * 0.95, s * 0.34, s * 0.62);
    ctx.fillStyle = '#5d6d74';
    ctx.fillRect(cx - s * 0.98, cy + s * 0.4, s * 0.36, s * 0.36);
  }
  ctx.restore();
}
