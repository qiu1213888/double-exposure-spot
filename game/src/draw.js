// Shared drawing primitives for the four hand-illustrated scenes.
//
// Every scene is painted with plain canvas paths in a 592x500 picture
// space. These helpers keep the scene files readable: they name the
// shapes an illustrator would name (rounded rect, blob, leaf, glow)
// instead of repeating beginPath/moveTo boilerplate hundreds of times.

export const PIC_W = 592;
export const PIC_H = 500;

// Rounded rectangle path (does not fill or stroke by itself).
export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, color) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

export function circ(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function ring(ctx, x, y, r, color, width = 2) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function ell(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.stroke();
}

export function poly(ctx, points, color) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

// Vertical gradient fill over a rectangle; stops = [[offset, color], ...].
export function gradRect(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

// Soft radial glow (lamp light, sun halo, lantern bloom).
export function glow(ctx, x, y, r, inner, outer = "rgba(0,0,0,0)") {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// A soft contact shadow under an object.
export function shadow(ctx, x, y, rx, ry = rx * 0.22, alpha = 0.22) {
  ell(ctx, x, y, rx, ry, `rgba(20,12,8,${alpha})`);
}

// A simple leaf: two quadratic curves meeting at a point, rotated.
export function leaf(ctx, x, y, len, wid, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.5, wid, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(len - 3, 0);
  ctx.strokeStyle = "rgba(0,0,0,0.18)";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

// A five-petal flower with a contrasting centre.
export function flower(ctx, x, y, r, petal, centre) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ell(ctx, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.62, r * 0.42, petal, a);
  }
  circ(ctx, x, y, r * 0.38, centre);
}

// A puffy cloud from overlapping ellipses.
export function cloud(ctx, x, y, s, color) {
  ell(ctx, x, y, 46 * s, 17 * s, color);
  ell(ctx, x - 30 * s, y + 5 * s, 30 * s, 13 * s, color);
  ell(ctx, x + 32 * s, y + 5 * s, 32 * s, 14 * s, color);
  ell(ctx, x + 2 * s, y - 12 * s, 30 * s, 16 * s, color);
}

// A tiny four-point sparkle star.
export function sparkle(ctx, x, y, r, color) {
  poly(ctx, [
    [x, y - r], [x + r * 0.22, y - r * 0.22], [x + r, y], [x + r * 0.22, y + r * 0.22],
    [x, y + r], [x - r * 0.22, y + r * 0.22], [x - r, y], [x - r * 0.22, y - r * 0.22],
  ], color);
}

// Deterministic paper grain over a whole picture. The rng stream is
// replayed identically for both pictures, so grain never reads as a
// difference; it only keeps flat colour from looking digital.
export function grain(ctx, rng, count = 420, alpha = 0.05) {
  for (let i = 0; i < count; i++) {
    const x = rng() * PIC_W;
    const y = rng() * PIC_H;
    const light = rng() > 0.5;
    ctx.fillStyle = light ? `rgba(255,250,235,${alpha})` : `rgba(25,16,10,${alpha})`;
    ctx.fillRect(x, y, 1.6, 1.6);
  }
}

// Gentle darkening toward the picture edges, like a vignetted print.
export function vignette(ctx) {
  const g = ctx.createRadialGradient(PIC_W / 2, PIC_H / 2, PIC_H * 0.42, PIC_W / 2, PIC_H / 2, PIC_H * 0.86);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(24,14,8,0.20)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PIC_W, PIC_H);
}

// Centred text with an explicit font string; returns nothing.
export function text(ctx, str, x, y, font, color, align = "center") {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}
