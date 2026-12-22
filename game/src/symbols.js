// The six harbour marks on the door dials and the tide chart, drawn as
// simple carved glyphs so they read at thumbnail size.

export function drawSymbolGlyph(ctx, symbol, cx, cy, r, colour) {
  ctx.save();
  ctx.strokeStyle = colour; ctx.fillStyle = colour;
  ctx.lineWidth = Math.max(2, r * 0.16); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  switch (symbol) {
    case 'gull': // two wing arcs meeting at the body
      ctx.moveTo(cx - r, cy + r * 0.25);
      ctx.quadraticCurveTo(cx - r * 0.45, cy - r * 0.75, cx, cy + r * 0.1);
      ctx.quadraticCurveTo(cx + r * 0.45, cy - r * 0.75, cx + r, cy + r * 0.25);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy + r * 0.32, r * 0.13, 0, Math.PI * 2); ctx.fill();
      break;
    case 'wave': // two stacked swells
      for (const dy of [-0.35, 0.35]) {
        ctx.beginPath();
        ctx.moveTo(cx - r, cy + dy * r);
        ctx.bezierCurveTo(cx - r * 0.5, cy + dy * r - r * 0.55, cx - r * 0.1, cy + dy * r + r * 0.55, cx + r * 0.35, cy + dy * r);
        ctx.bezierCurveTo(cx + r * 0.6, cy + dy * r - r * 0.4, cx + r * 0.8, cy + dy * r - r * 0.2, cx + r, cy + dy * r);
        ctx.stroke();
      }
      break;
    case 'anchor':
      ctx.beginPath(); ctx.arc(cx, cy - r * 0.72, r * 0.24, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.48); ctx.lineTo(cx, cy + r * 0.85);
      ctx.moveTo(cx - r * 0.55, cy - r * 0.15); ctx.lineTo(cx + r * 0.55, cy - r * 0.15);
      ctx.moveTo(cx - r * 0.85, cy + r * 0.15);
      ctx.quadraticCurveTo(cx - r * 0.8, cy + r * 0.9, cx, cy + r * 0.85);
      ctx.quadraticCurveTo(cx + r * 0.8, cy + r * 0.9, cx + r * 0.85, cy + r * 0.15);
      ctx.stroke();
      for (const s of [-1, 1]) { // flukes
        ctx.beginPath();
        ctx.moveTo(cx + s * r * 0.85, cy + r * 0.15);
        ctx.lineTo(cx + s * r * 0.55, cy + r * 0.28);
        ctx.lineTo(cx + s * r * 0.88, cy + r * 0.5);
        ctx.closePath(); ctx.fill();
      }
      break;
    case 'star': {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rad = i % 2 === 0 ? r : r * 0.45;
        const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fill();
      break;
    }
    case 'shell': { // scallop fan: hinge at the bottom, ribs radiating up
      const hingeY = cy + r * 0.75;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.95, hingeY - r * 0.25);
      ctx.quadraticCurveTo(cx - r, cy - r * 0.95, cx, cy - r * 0.95);
      ctx.quadraticCurveTo(cx + r, cy - r * 0.95, cx + r * 0.95, hingeY - r * 0.25);
      ctx.quadraticCurveTo(cx + r * 0.4, hingeY + r * 0.18, cx, hingeY);
      ctx.quadraticCurveTo(cx - r * 0.4, hingeY + r * 0.18, cx - r * 0.95, hingeY - r * 0.25);
      ctx.stroke();
      for (const dx of [-0.62, -0.3, 0, 0.3, 0.62]) {
        ctx.beginPath();
        ctx.moveTo(cx, hingeY);
        ctx.lineTo(cx + dx * r * 1.25, cy - r * 0.82 + Math.abs(dx) * r * 0.35);
        ctx.stroke();
      }
      break;
    }
    case 'moon': // crescent: outer arc, inner arc bowing back
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.88, Math.PI * 0.42, Math.PI * 1.58);
      ctx.quadraticCurveTo(cx + r * 0.28, cy, cx + Math.cos(Math.PI * 0.42) * r * 0.88, cy + Math.sin(Math.PI * 0.42) * r * 0.88);
      ctx.closePath(); ctx.fill();
      break;
  }
  ctx.restore();
}
