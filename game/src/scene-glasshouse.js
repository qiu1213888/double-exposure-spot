// Scene 3 — The Glasshouse.
//
// Morning inside a Victorian glasshouse: arched panes, hanging baskets,
// benches of potted plants, a birdbath, a butterfly and one very slow
// snail. `alt` holds the differences present in the right picture only.

import { PIC_W, PIC_H, fillRR, circ, ring, ell, line, poly, gradRect, glow, shadow, leaf, flower, grain, vignette } from "./draw.js";

export const glasshouse = {
  id: "glasshouse",
  name: "The Glasshouse",
  sub: "Morning glass, green shade, slow snails",
  par: 165,
  diffs: [
    { id: "vent", x: 296, y: 78, r: 44, label: "the roof vent stands open" },
    { id: "basket", x: 118, y: 108, r: 42, label: "the hanging basket lost its flowers" },
    { id: "butterfly", x: 364, y: 140, r: 42, label: "the butterfly changed colour and place" },
    { id: "bee", x: 498, y: 298, r: 36, label: "a bee arrived at the lavender" },
    { id: "snail", x: 236, y: 368, r: 36, label: "the snail has wandered off" },
    { id: "potpattern", x: 296, y: 362, r: 40, label: "the middle pot swapped stripes for dots" },
    { id: "bigflower", x: 96, y: 398, r: 42, label: "the big bloom turned yellow" },
    { id: "can", x: 470, y: 438, r: 44, label: "the watering can is copper now" },
  ],
  draw(ctx, alt, rng) {
    // ---- glass and sky -----------------------------------------------------
    gradRect(ctx, 0, 0, PIC_W, 420, [[0, "#bfe0e2"], [0.55, "#d8ecd2"], [1, "#a8c898"]]);
    glow(ctx, 492, 74, 110, "rgba(255,240,180,0.65)");
    circ(ctx, 492, 74, 26, "#fff3c4");
    // soft hills seen through the glass
    poly(ctx, [[0, 330], [0, 250], [150, 210], [320, 258], [470, 222], [592, 262], [592, 330]], "rgba(110,160,110,0.45)");
    poly(ctx, [[0, 360], [0, 300], [200, 268], [420, 306], [592, 286], [592, 360]], "rgba(84,138,88,0.5)");
    // arched pane frames
    ctx.strokeStyle = "rgba(70,96,88,0.75)";
    ctx.lineWidth = 5;
    for (const ax of [8, 116, 224, 332, 440, 548]) {
      ctx.beginPath();
      ctx.moveTo(ax, 420);
      ctx.lineTo(ax, 130);
      ctx.quadraticCurveTo(ax, 40, ax + 54, 26);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 150);
    ctx.quadraticCurveTo(PIC_W / 2, 96, PIC_W, 150);
    ctx.stroke();
    line(ctx, 0, 262, PIC_W, 262, "rgba(70,96,88,0.55)", 4);
    line(ctx, 0, 368, PIC_W, 368, "rgba(70,96,88,0.55)", 4);
    // glass sheen diagonals
    ctx.fillStyle = "rgba(255,255,255,0.13)";
    poly(ctx, [[70, 420], [190, 60], [232, 60], [112, 420]], ctx.fillStyle);
    poly(ctx, [[380, 420], [500, 60], [526, 60], [406, 420]], ctx.fillStyle);

    // ---- roof vent (open vs shut is a difference) --------------------------
    if (alt.has("vent")) {
      poly(ctx, [[252, 96], [340, 96], [356, 44], [268, 44]], "#8fc4c8");
      poly(ctx, [[252, 96], [340, 96], [356, 44], [268, 44]], "rgba(255,255,255,0.25)");
      ctx.strokeStyle = "#466058";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(252, 96); ctx.lineTo(340, 96); ctx.lineTo(356, 44); ctx.lineTo(268, 44);
      ctx.closePath(); ctx.stroke();
      line(ctx, 296, 96, 312, 44, "#466058", 3);
      line(ctx, 330, 96, 344, 62, "#466058", 3); // prop strut
    } else {
      fillRR(ctx, 252, 52, 88, 46, 4, "#a8d4d8");
      ctx.strokeStyle = "#466058";
      ctx.lineWidth = 4;
      ctx.strokeRect(252, 52, 88, 46);
      line(ctx, 296, 52, 296, 98, "#466058", 3);
      circ(ctx, 296, 104, 4, "#466058"); // latch
    }

    // ---- floor: stone slabs ------------------------------------------------
    gradRect(ctx, 0, 420, PIC_W, PIC_H - 420, [[0, "#b8a888"], [1, "#97835f"]]);
    ctx.strokeStyle = "rgba(90,74,50,0.5)";
    ctx.lineWidth = 2.4;
    for (let x = 0; x <= PIC_W; x += 74) line(ctx, x, 420, x - 26, PIC_H, "rgba(90,74,50,0.5)", 2.4);
    line(ctx, 0, 452, PIC_W, 452, "rgba(90,74,50,0.5)", 2.4);
    line(ctx, 0, 478, PIC_W, 478, "rgba(90,74,50,0.4)", 2.4);
    // moss between slabs
    for (let i = 0; i < 30; i++) {
      ell(ctx, rng() * PIC_W, 428 + rng() * 66, 8 + rng() * 14, 3.4, "rgba(90,140,80,0.35)");
    }

    // ---- hanging baskets (flowers are a difference) ------------------------
    drawBasket(ctx, 118, 108, !alt.has("basket"));
    drawBasket(ctx, 474, 128, true);

    // ---- background plant silhouettes --------------------------------------
    for (const [bx, bs] of [[36, 1], [556, 1.1], [210, 0.8], [392, 0.85]]) {
      for (let i = 0; i < 7; i++) {
        const ang = -Math.PI / 2 + (i - 3) * 0.34;
        leaf(ctx, bx, 424, (86 + (i % 3) * 22) * bs, 13 * bs, ang, i % 2 ? "rgba(64,116,72,0.85)" : "rgba(84,140,88,0.85)");
      }
    }

    // ---- bench with potted plants (middle pot pattern is a difference) -----
    shadow(ctx, 296, 448, 196, 12, 0.2);
    fillRR(ctx, 128, 388, 336, 12, 4, "#7c5a3c");
    fillRR(ctx, 128, 388, 336, 4, 2, "#9a7450");
    for (const lx of [146, 282, 430]) fillRR(ctx, lx, 400, 12, 46, 3, "#6a4c30");
    fillRR(ctx, 140, 428, 312, 8, 3, "#7c5a3c");
    // small pots under the bench
    drawPotPlant(ctx, 196, 428, 0.62, "#b85a3f", rng);
    drawPotPlant(ctx, 392, 428, 0.62, "#6a8ab8", rng);
    // bench-top row
    drawPotPlant(ctx, 176, 388, 0.95, "#c96a4a", rng);
    // the middle pot: stripes on the left, dots on the right
    drawPatternPot(ctx, 296, 388, alt.has("potpattern"), rng);
    drawPotPlant(ctx, 414, 388, 0.95, "#7a9a5a", rng);

    // ---- snail on the bench (present vs gone is a difference) --------------
    if (!alt.has("snail")) {
      ell(ctx, 236, 380, 26, 8, "#d8c9a0"); // body, on the bench top
      ell(ctx, 258, 374, 9, 8, "#e2d2ac"); // head
      line(ctx, 262, 368, 268, 356, "#c9b48a", 2.6);
      line(ctx, 256, 367, 258, 355, "#c9b48a", 2.6);
      circ(ctx, 269, 354, 3.4, "#6a5638");
      circ(ctx, 259, 353, 3.4, "#6a5638");
      circ(ctx, 226, 366, 17, "#c97a4a"); // shell
      ring(ctx, 226, 366, 11, "#a85f36", 3.4);
      ring(ctx, 226, 366, 5.5, "#8a4a2a", 3);
      ell(ctx, 232, 388, 30, 3.4, "rgba(255,255,255,0.35)"); // slime trail
    } else {
      ell(ctx, 232, 388, 30, 3.4, "rgba(255,255,255,0.35)"); // only the trail remains
    }

    // ---- birdbath with a visiting bird --------------------------------------
    shadow(ctx, 296, 486, 52, 8, 0.22);
    poly(ctx, [[286, 486], [306, 486], [300, 448], [292, 448]], "#9aa4a0");
    ell(ctx, 296, 446, 46, 11, "#aeb8b2");
    ell(ctx, 296, 443, 40, 8, "#8fc4d8");
    ell(ctx, 282, 443, 14, 3, "rgba(255,255,255,0.5)");
    // little robin on the rim
    ell(ctx, 330, 428, 13, 10, "#7a6a5e", -0.3);
    circ(ctx, 340, 420, 7.5, "#8a7a6a");
    ell(ctx, 338, 426, 6, 6, "#c96a4a");
    poly(ctx, [[347, 420], [355, 422], [347, 425]], "#e8a03c");
    circ(ctx, 342, 418, 1.8, "#2c241c");
    poly(ctx, [[319, 424], [306, 414], [320, 434]], "#6a5a4e");
    line(ctx, 330, 438, 330, 445, "#6a5638", 2);

    // ---- lavender + bee (bee is a difference) ------------------------------
    for (let i = 0; i < 9; i++) {
      const lx = 468 + i * 8;
      const sway = (i % 3 - 1) * 7;
      line(ctx, lx, 430, lx + sway, 330 + (i % 4) * 9, "#5d8a5a", 2.6);
      ell(ctx, lx + sway, 322 + (i % 4) * 9, 5.5, 13, i % 2 ? "#8a6ab8" : "#7a5aa8", sway * 0.02);
    }
    poly(ctx, [[458, 430], [546, 430], [536, 470], [468, 470]], "#8a6a4a");
    fillRR(ctx, 454, 420, 96, 13, 4, "#9a7a55");
    if (alt.has("bee")) {
      ell(ctx, 498, 298, 11, 8, "#f2c94c", -0.4);
      ctx.save();
      ctx.translate(498, 298);
      ctx.rotate(-0.4);
      ctx.fillStyle = "#3a3230";
      ctx.fillRect(-4, -8, 4.4, 16);
      ctx.fillRect(3, -8, 4.4, 16);
      ctx.restore();
      ell(ctx, 492, 286, 9, 4.6, "rgba(255,255,255,0.75)", -0.7);
      ell(ctx, 504, 287, 8, 4.2, "rgba(255,255,255,0.6)", 0.6);
      // dotted flight path
      for (let i = 0; i < 5; i++) circ(ctx, 470 + i * 6, 312 - Math.sin(i * 1.2) * 7, 1.8, "rgba(90,74,50,0.55)");
    }

    // ---- big foreground bloom (colour is a difference) --------------------
    line(ctx, 96, 486, 96, 420, "#4a7a42", 5);
    leaf(ctx, 96, 462, 44, 12, -0.5, "#5d9a4e");
    leaf(ctx, 96, 448, 40, 11, -2.6, "#4a8a42");
    flower(ctx, 96, 398, 30, alt.has("bigflower") ? "#f2c94c" : "#e87a9a", alt.has("bigflower") ? "#c97a2e" : "#f7e08a");
    flower(ctx, 56, 438, 15, "#f2a8bc", "#f7e08a");
    flower(ctx, 140, 442, 13, "#c9a8e8", "#f7e08a");

    // ---- watering can (finish is a difference) -----------------------------
    shadow(ctx, 472, 472, 52, 8, 0.22);
    const canBody = alt.has("can") ? "#b87347" : "#3f8a84";
    const canDark = alt.has("can") ? "#96592f" : "#2e6e68";
    fillRR(ctx, 438, 414, 62, 52, 10, canBody);
    ell(ctx, 469, 414, 31, 8, canDark);
    circ(ctx, 469, 408, 9, canDark); // filler cap
    poly(ctx, [[440, 448], [402, 420], [396, 432], [438, 466]], canBody); // spout
    ell(ctx, 398, 426, 10, 13, canDark, 0.7); // rose head
    ctx.beginPath();
    ctx.arc(506, 440, 20, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.strokeStyle = canDark;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillRect(448, 420, 7, 40);

    // ---- butterfly (colour + place is a difference) ------------------------
    const bx = alt.has("butterfly") ? 384 : 344;
    const by = alt.has("butterfly") ? 122 : 156;
    const wing = alt.has("butterfly") ? "#5a8ad8" : "#e88a3c";
    const wingEdge = alt.has("butterfly") ? "#3a5a9a" : "#b85f22";
    ell(ctx, bx - 15, by - 8, 16, 10, wing, -0.6);
    ell(ctx, bx + 15, by - 8, 16, 10, wing, 0.6);
    ell(ctx, bx - 12, by + 8, 12, 8, wingEdge, 0.5);
    ell(ctx, bx + 12, by + 8, 12, 8, wingEdge, -0.5);
    circ(ctx, bx - 17, by - 10, 3.6, "#fff3d0");
    circ(ctx, bx + 17, by - 10, 3.6, "#fff3d0");
    ell(ctx, bx, by, 4, 13, "#3a3230");
    line(ctx, bx - 2, by - 12, bx - 10, by - 22, "#3a3230", 1.8);
    line(ctx, bx + 2, by - 12, bx + 10, by - 22, "#3a3230", 1.8);
    circ(ctx, bx - 11, by - 23, 2.6, "#3a3230");
    circ(ctx, bx + 11, by - 23, 2.6, "#3a3230");

    grain(ctx, rng, 360, 0.04);
    vignette(ctx);
  },
};

function drawBasket(ctx, x, y, withFlowers) {
  line(ctx, x - 26, y - 6, x, y - 66, "rgba(70,96,88,0.8)", 2.4);
  line(ctx, x + 26, y - 6, x, y - 66, "rgba(70,96,88,0.8)", 2.4);
  line(ctx, x, y - 4, x, y - 66, "rgba(70,96,88,0.6)", 2);
  // trailing greenery first, so the basket bowl overlaps the stems
  for (let i = 0; i < 7; i++) {
    const ang = Math.PI * (0.15 + i * 0.12);
    leaf(ctx, x, y + 2, 40 + (i % 3) * 10, 9, ang, i % 2 ? "#5d9a4e" : "#4a8a42");
  }
  ctx.beginPath();
  ctx.arc(x, y, 34, 0.08 * Math.PI, 0.92 * Math.PI);
  ctx.closePath();
  ctx.fillStyle = "#8a6a4a";
  ctx.fill();
  ctx.strokeStyle = "rgba(90,64,38,0.6)";
  ctx.lineWidth = 2.4;
  for (const off of [8, 16, 24]) {
    ctx.beginPath();
    ctx.arc(x, y, 34 - off * 0.4, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();
  }
  ell(ctx, x, y, 34, 7, "#6a4c30");
  if (withFlowers) {
    flower(ctx, x - 18, y - 8, 10, "#e87a9a", "#f7e08a");
    flower(ctx, x + 4, y - 13, 11, "#f2f0e4", "#f2c94c");
    flower(ctx, x + 22, y - 6, 9, "#c9a8e8", "#f7e08a");
  }
}

function drawPotPlant(ctx, x, baseY, s, potColor, rng) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(s, s);
  poly(ctx, [[-26, -44], [26, -44], [20, 0], [-20, 0]], potColor);
  fillRR(ctx, -30, -54, 60, 13, 4, potColor);
  ell(ctx, 0, -52, 26, 5, "#4a3826");
  for (let i = 0; i < 8; i++) {
    const ang = -Math.PI / 2 + (i - 3.5) * 0.36;
    leaf(ctx, 0, -52, 52 + (i % 3) * 14, 11, ang, i % 2 ? "#5d9a4e" : "#47853e");
  }
  flower(ctx, -14, -96, 8, "#f2a8bc", "#f7e08a");
  flower(ctx, 16, -88, 7, "#f2f0e4", "#f2c94c");
  ctx.restore();
  void rng;
}

function drawPatternPot(ctx, x, baseY, dots, rng) {
  shadow(ctx, x, baseY + 4, 40, 6, 0.18);
  poly(ctx, [[x - 34, baseY - 58], [x + 34, baseY - 58], [x + 26, baseY], [x - 26, baseY]], "#e8dcc4");
  fillRR(ctx, x - 38, baseY - 70, 76, 15, 5, "#d8c8a8");
  ell(ctx, x, baseY - 68, 33, 6, "#4a3826");
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 34, baseY - 58);
  ctx.lineTo(x + 34, baseY - 58);
  ctx.lineTo(x + 26, baseY);
  ctx.lineTo(x - 26, baseY);
  ctx.closePath();
  ctx.clip();
  if (dots) {
    ctx.fillStyle = "#2e8a84";
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        circ(ctx, x - 24 + col * 16 + (row % 2) * 8, baseY - 44 + row * 16, 4.6, "#2e8a84");
      }
    }
  } else {
    ctx.fillStyle = "#c94f4f";
    for (let i = 0; i < 3; i++) ctx.fillRect(x - 36, baseY - 48 + i * 17, 72, 8);
  }
  ctx.restore();
  for (let i = 0; i < 9; i++) {
    const ang = -Math.PI / 2 + (i - 4) * 0.33;
    leaf(ctx, x, baseY - 68, 58 + (i % 3) * 16, 12, ang, i % 2 ? "#6aaa58" : "#4a8a42");
  }
  flower(ctx, x - 20, baseY - 122, 9, "#e87a9a", "#f7e08a");
  flower(ctx, x + 22, baseY - 112, 8, "#f2c94c", "#c97a2e");
  void rng;
}
