// Scene 1 — The Painter's Studio.
//
// A warm interior at dusk: a window onto blue hills, an easel holding a
// half-finished landscape, shelves of jars and books, a hanging lamp and
// a cat asleep on the rug. The `alt` set names the differences present in
// the right-hand picture; the left picture is always drawn with alt empty,
// so every toggle below is exactly one findable difference.

import { PIC_W, PIC_H, rr, fillRR, circ, ring, ell, line, poly, gradRect, glow, shadow, leaf, flower, grain, vignette } from "./draw.js";

export const studio = {
  id: "studio",
  name: "The Painter's Studio",
  sub: "Dusk light, wet paint, one sleeping cat",
  par: 150,
  diffs: [
    { id: "clock", x: 296, y: 84, r: 42, label: "the clock tells a different time" },
    { id: "curtain", x: 72, y: 152, r: 46, label: "the curtain is drawn" },
    { id: "painting", x: 332, y: 202, r: 40, label: "the painted sun became a moon" },
    { id: "book", x: 544, y: 112, r: 34, label: "a red book is missing from the shelf" },
    { id: "lamp", x: 468, y: 138, r: 44, label: "the hanging lamp is unlit" },
    { id: "pot", x: 414, y: 370, r: 36, label: "the paint pot changed colour" },
    { id: "cat", x: 202, y: 448, r: 44, label: "the cat grew a striped patch" },
    { id: "bloom", x: 526, y: 326, r: 40, label: "the plant has bloomed" },
  ],
  draw(ctx, alt, rng) {
    // ---- walls and floor -------------------------------------------------
    gradRect(ctx, 0, 0, PIC_W, 404, [[0, "#e9d9b8"], [0.7, "#dec49c"], [1, "#d3b586"]]);
    // wallpaper pinstripes
    ctx.fillStyle = "rgba(160,120,70,0.10)";
    for (let x = 14; x < PIC_W; x += 28) ctx.fillRect(x, 0, 7, 404);
    // wainscot rail
    ctx.fillStyle = "#a97c50";
    ctx.fillRect(0, 392, PIC_W, 12);
    ctx.fillStyle = "rgba(255,240,210,0.35)";
    ctx.fillRect(0, 392, PIC_W, 3);
    // floorboards with perspective seams
    gradRect(ctx, 0, 404, PIC_W, PIC_H - 404, [[0, "#9a6b42"], [1, "#7c5230"]]);
    ctx.strokeStyle = "rgba(60,36,18,0.45)";
    ctx.lineWidth = 2;
    for (let i = 0; i <= 10; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 66 - 30, 404);
      ctx.lineTo(i * 84 - 120, PIC_H);
      ctx.stroke();
    }
    line(ctx, 0, 440, PIC_W, 440, "rgba(60,36,18,0.30)", 2);
    line(ctx, 0, 472, PIC_W, 472, "rgba(60,36,18,0.30)", 2);

    // ---- window onto dusk hills (curtain is a difference) ----------------
    shadow(ctx, 116, 262, 92, 10, 0.18);
    fillRR(ctx, 34, 44, 164, 214, 8, "#6e4a2c");
    gradRect(ctx, 44, 54, 144, 194, [[0, "#33477e"], [0.55, "#7a6aa8"], [0.82, "#e8956d"], [1, "#f2b880"]]);
    // stars in the upper pane, identical both sides via the shared rng
    for (let i = 0; i < 26; i++) {
      const sx = 50 + rng() * 132;
      const sy = 60 + rng() * 70;
      circ(ctx, sx, sy, rng() * 1.4 + 0.6, "rgba(255,246,220,0.85)");
    }
    circ(ctx, 158, 86, 13, "#f6ead0"); // small moon outside
    circ(ctx, 152, 82, 11, "#3d4c84");
    poly(ctx, [[44, 248], [44, 196], [96, 168], [140, 196], [188, 178], [188, 248]], "#4a4470");
    poly(ctx, [[44, 248], [44, 220], [110, 198], [188, 224], [188, 248]], "#37315c");
    // tiny lit windows in the far village
    for (const [vx, vy] of [[78, 224], [122, 216], [156, 230]]) fillRR(ctx, vx, vy, 6, 8, 1, "#ffd98a");
    // window cross frame
    ctx.fillStyle = "#6e4a2c";
    ctx.fillRect(112, 54, 8, 194);
    ctx.fillRect(44, 146, 144, 8);
    // curtains: tied back on the left picture, drawn across on the right
    if (alt.has("curtain")) {
      gradRect(ctx, 44, 54, 62, 194, [[0, "#b8543f"], [1, "#96402e"]]);
      ctx.fillStyle = "rgba(0,0,0,0.16)";
      for (let x = 54; x < 104; x += 12) ctx.fillRect(x, 54, 5, 194);
      ell(ctx, 106, 152, 5, 96, "#a34a36");
    } else {
      poly(ctx, [[44, 54], [74, 54], [58, 150], [70, 248], [44, 248]], "#b8543f");
      ctx.fillStyle = "rgba(0,0,0,0.16)";
      ctx.fillRect(52, 54, 5, 194);
      circ(ctx, 60, 152, 6, "#e8b34b"); // tie-back
    }
    poly(ctx, [[188, 54], [162, 54], [176, 150], [166, 248], [188, 248]], "#b8543f");
    ctx.fillStyle = "rgba(0,0,0,0.16)";
    ctx.fillRect(176, 54, 5, 194);
    circ(ctx, 174, 152, 6, "#e8b34b");
    fillRR(ctx, 28, 256, 176, 10, 4, "#7d5636"); // sill

    // ---- framed miniatures on the wall -----------------------------------
    fillRR(ctx, 214, 58, 44, 56, 3, "#5d4028");
    gradRect(ctx, 219, 63, 34, 46, [[0, "#a8c8b8"], [1, "#5d8a72"]]);
    circ(ctx, 236, 80, 8, "#f2d492");
    poly(ctx, [[219, 109], [232, 92], [244, 102], [253, 94], [253, 109]], "#3f6650");
    fillRR(ctx, 214, 128, 44, 36, 3, "#5d4028");
    gradRect(ctx, 219, 133, 34, 26, [[0, "#e8c9a0"], [1, "#c98d5a"]]);
    ell(ctx, 236, 146, 10, 7, "#8a4a3a");

    // ---- wall clock (hands are a difference) -----------------------------
    shadow(ctx, 296, 122, 36, 7, 0.15);
    circ(ctx, 296, 84, 37, "#5d4028");
    circ(ctx, 296, 84, 32, "#f6eeda");
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const big = i % 3 === 0;
      line(ctx, 296 + Math.cos(a) * 26, 84 + Math.sin(a) * 26,
        296 + Math.cos(a) * (big ? 21 : 24), 84 + Math.sin(a) * (big ? 21 : 24), "#6e5638", big ? 3 : 1.6);
    }
    // left: four o'clock; right: twenty-five past seven
    const hourA = alt.has("clock") ? ((7.42 / 12) * Math.PI * 2 - Math.PI / 2) : ((4 / 12) * Math.PI * 2 - Math.PI / 2);
    const minA = alt.has("clock") ? ((25 / 60) * Math.PI * 2 - Math.PI / 2) : -Math.PI / 2;
    line(ctx, 296, 84, 296 + Math.cos(hourA) * 17, 84 + Math.sin(hourA) * 17, "#3a2c1c", 4.5);
    line(ctx, 296, 84, 296 + Math.cos(minA) * 25, 84 + Math.sin(minA) * 25, "#3a2c1c", 3);
    circ(ctx, 296, 84, 3.5, "#b8543f");

    // ---- shelves with jars and books (one book is a difference) ----------
    for (const shelfY of [132, 196]) {
      shadow(ctx, 478, shelfY + 14, 84, 6, 0.14);
      fillRR(ctx, 398, shelfY, 160, 9, 3, "#7d5636");
      fillRR(ctx, 398, shelfY, 160, 3, 2, "#9a6f45");
    }
    // top shelf: jars
    const jarCols = ["#7fb3a3", "#d9a05b", "#a86a8a", "#6a8ab8"];
    jarCols.forEach((c, i) => {
      const jx = 412 + i * 34;
      fillRR(ctx, jx, 104, 22, 28, 5, c);
      fillRR(ctx, jx + 3, 98, 16, 8, 3, "#5d4028");
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fillRect(jx + 4, 108, 4, 18);
    });
    // books standing at the right end of the top shelf
    const bookCols = ["#4a6a8a", "#7a9a5a", "#c9a24b", "#b8543f"];
    bookCols.forEach((c, i) => {
      if (alt.has("book") && i === 3) return; // the red book is gone
      const bx = 486 + i * 17;
      fillRR(ctx, bx, 92, 14, 40, 2, c);
      ctx.fillStyle = "rgba(255,240,210,0.55)";
      ctx.fillRect(bx + 2, 98, 10, 3);
      ctx.fillRect(bx + 2, 120, 10, 3);
    });
    // lower shelf: bowls, a teapot, stacked canvases
    ell(ctx, 430, 188, 24, 10, "#a86a8a");
    ell(ctx, 430, 184, 24, 8, "#c48aa8");
    ell(ctx, 486, 186, 20, 13, "#7fb3a3");
    poly(ctx, [[502, 182], [518, 176], [504, 192]], "#6a9a8a"); // spout
    circ(ctx, 486, 172, 5, "#5d8a7a");
    fillRR(ctx, 522, 164, 30, 32, 2, "#e9dcc0");
    fillRR(ctx, 526, 168, 22, 24, 2, "#8ab8c9");
    circ(ctx, 537, 178, 5, "#f2d492");

    // ---- hanging lamp (lit vs unlit is a difference) ---------------------
    line(ctx, 468, 0, 468, 108, "#4a3826", 3);
    if (!alt.has("lamp")) glow(ctx, 468, 146, 96, "rgba(255,205,110,0.42)");
    poly(ctx, [[440, 140], [496, 140], [482, 106], [454, 106]], alt.has("lamp") ? "#5a6a72" : "#3f7a72");
    ell(ctx, 468, 140, 28, 6, alt.has("lamp") ? "#46545c" : "#35655e");
    circ(ctx, 468, 146, 9, alt.has("lamp") ? "#cbbfa8" : "#ffe6a8");
    if (!alt.has("lamp")) glow(ctx, 468, 146, 30, "rgba(255,230,160,0.75)");

    // ---- easel with the painting (sun vs moon is a difference) -----------
    shadow(ctx, 306, 442, 96, 12, 0.24);
    line(ctx, 252, 430, 292, 158, "#6e4a2c", 9);
    line(ctx, 362, 430, 322, 158, "#6e4a2c", 9);
    line(ctx, 306, 438, 306, 300, "#5d4028", 7);
    fillRR(ctx, 240, 330, 134, 12, 4, "#7d5636"); // canvas ledge
    // the canvas itself
    fillRR(ctx, 242, 162, 130, 172, 4, "#f4ecd8");
    gradRect(ctx, 250, 170, 114, 156, [[0, "#8ec9d8"], [0.55, "#cfe3c0"], [1, "#7a9a5a"]]);
    if (alt.has("painting")) {
      circ(ctx, 332, 202, 17, "#f6ead0");
      circ(ctx, 324, 196, 15, "#9fcbd2"); // bite out of the moon
      sparkleSmall(ctx, 282, 190);
      sparkleSmall(ctx, 302, 216);
    } else {
      glow(ctx, 332, 202, 34, "rgba(255,214,110,0.65)");
      circ(ctx, 332, 202, 17, "#f7c948");
      ring(ctx, 332, 202, 22, "rgba(247,201,72,0.55)", 3);
    }
    poly(ctx, [[250, 326], [250, 272], [300, 240], [340, 272], [364, 256], [364, 326]], "#5d8a4a");
    poly(ctx, [[250, 326], [250, 300], [316, 278], [364, 300], [364, 326]], "#48703a");
    // painted cottage + path
    fillRR(ctx, 276, 282, 30, 24, 2, "#f0e2c4");
    poly(ctx, [[272, 284], [291, 268], [310, 284]], "#b8543f");
    fillRR(ctx, 287, 292, 9, 14, 2, "#6e4a2c");
    // brush dabs along the meadow
    for (let i = 0; i < 22; i++) {
      const dx = 256 + rng() * 102;
      const dy = 300 + rng() * 22;
      circ(ctx, dx, dy, 2.2, ["#e88ca0", "#f2d492", "#ffffff"][i % 3]);
    }
    // palette resting on the ledge
    ell(ctx, 356, 336, 24, 13, "#a97c50");
    for (const [px, py, pc] of [[344, 332, "#b8543f"], [356, 329, "#f7c948"], [368, 333, "#3f7a72"], [352, 340, "#4a6a8a"]]) {
      circ(ctx, px, py, 4.5, pc);
    }

    // ---- side table with paint pots (one colour is a difference) --------
    shadow(ctx, 424, 446, 58, 9, 0.22);
    fillRR(ctx, 376, 388, 96, 10, 4, "#7d5636");
    line(ctx, 386, 398, 382, 444, "#6e4a2c", 7);
    line(ctx, 462, 398, 466, 444, "#6e4a2c", 7);
    const pots = [
      { x: 392, c: "#f7c948" },
      { x: 414, c: alt.has("pot") ? "#c94f8a" : "#2e8a84" },
      { x: 436, c: "#b8543f" },
    ];
    for (const p of pots) {
      fillRR(ctx, p.x - 11, 362, 22, 26, 4, "#e9dcc0");
      ell(ctx, p.x, 363, 11, 4, p.c);
      fillRR(ctx, p.x - 11, 372, 22, 7, 2, p.c);
    }
    // brush jar
    fillRR(ctx, 452, 360, 16, 28, 4, "#6a8ab8");
    line(ctx, 456, 362, 450, 334, "#8a6a42", 3);
    line(ctx, 462, 362, 464, 332, "#8a6a42", 3);
    poly(ctx, [[447, 334], [453, 334], [450, 324]], "#b8543f");
    poly(ctx, [[461, 332], [467, 332], [464, 322]], "#2e8a84");

    // ---- stool ------------------------------------------------------------
    shadow(ctx, 168, 420, 44, 8, 0.2);
    ell(ctx, 168, 386, 40, 11, "#8a5f3a");
    ell(ctx, 168, 382, 40, 11, "#a97c50");
    line(ctx, 140, 392, 132, 418, "#6e4a2c", 7);
    line(ctx, 196, 392, 204, 418, "#6e4a2c", 7);
    line(ctx, 168, 394, 168, 420, "#6e4a2c", 7);
    // folded cloth on the stool
    fillRR(ctx, 146, 364, 44, 14, 6, "#7fb3a3");
    fillRR(ctx, 150, 358, 36, 10, 5, "#93c4b5");

    // ---- rug and the sleeping cat (patch is a difference) ----------------
    ell(ctx, 270, 458, 190, 34, "#a34a4a");
    ell(ctx, 270, 458, 168, 28, "#b85a52");
    ell(ctx, 270, 458, 140, 21, "#c97a5e");
    ell(ctx, 270, 458, 104, 14, "#d99a72");
    shadow(ctx, 202, 464, 62, 9, 0.25);
    // curled body
    ell(ctx, 202, 448, 52, 24, "#e0a458");
    ell(ctx, 202, 442, 46, 20, "#edae62");
    if (alt.has("cat")) {
      // striped patch across the back
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(202, 442, 46, 20, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = "#8a5a34";
      for (let i = 0; i < 4; i++) ctx.fillRect(196 + i * 13, 420, 7, 44);
      ctx.restore();
    }
    // head resting on paws
    circ(ctx, 158, 444, 19, "#edae62");
    poly(ctx, [[144, 432], [148, 418], [158, 430]], "#e0a458");
    poly(ctx, [[164, 428], [174, 416], [178, 432]], "#e0a458");
    poly(ctx, [[147, 430], [149, 422], [155, 429]], "#e8a0a8");
    // closed eye + nose + whiskers
    ctx.beginPath();
    ctx.arc(152, 444, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = "#6e4a2c";
    ctx.lineWidth = 2;
    ctx.stroke();
    circ(ctx, 143, 450, 2.6, "#c96a72");
    line(ctx, 140, 452, 126, 450, "rgba(110,74,44,0.6)", 1.4);
    line(ctx, 140, 455, 127, 458, "rgba(110,74,44,0.6)", 1.4);
    // tail wrapped around, striped tip
    ctx.beginPath();
    ctx.arc(216, 452, 40, 0.1 * Math.PI, 0.75 * Math.PI);
    ctx.strokeStyle = "#e0a458";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.stroke();
    ell(ctx, 252, 462, 12, 7, "#8a5a34", 0.5);
    // floating "z" of sleep
    ctx.font = "italic 700 17px Georgia, serif";
    ctx.fillStyle = "rgba(90,70,110,0.75)";
    ctx.textAlign = "center";
    ctx.fillText("z", 138, 414);
    ctx.font = "italic 700 12px Georgia, serif";
    ctx.fillText("z", 126, 428);

    // ---- potted plant (the bloom is a difference) ------------------------
    shadow(ctx, 528, 452, 44, 8, 0.22);
    poly(ctx, [[500, 402], [556, 402], [548, 448], [508, 448]], "#b85a3f");
    fillRR(ctx, 496, 390, 64, 16, 5, "#c96a4a");
    line(ctx, 528, 392, 528, 330, "#4a7a3f", 5);
    const leaves = [
      [528, 352, 52, 13, -0.7], [528, 344, 56, 14, -2.4], [528, 366, 46, 12, -0.25],
      [528, 360, 48, 12, -2.9], [528, 330, 40, 11, -1.5], [528, 380, 42, 11, -0.5],
      [528, 376, 44, 11, -2.65],
    ];
    leaves.forEach(([lx, ly, len, wid, ang], i) => {
      leaf(ctx, lx, ly, len, wid, ang, i % 2 ? "#5d9a4e" : "#4a8a42");
    });
    if (alt.has("bloom")) {
      flower(ctx, 526, 322, 15, "#e88ca0", "#f7c948");
      flower(ctx, 552, 344, 10, "#f2a8bc", "#f7c948");
    } else {
      circ(ctx, 526, 322, 6, "#7ab86a"); // still a bud
      circ(ctx, 552, 344, 4.5, "#7ab86a");
    }

    grain(ctx, rng);
    vignette(ctx);
  },
};

function sparkleSmall(ctx, x, y) {
  poly(ctx, [[x, y - 6], [x + 1.6, y - 1.6], [x + 6, y], [x + 1.6, y + 1.6],
    [x, y + 6], [x - 1.6, y + 1.6], [x - 6, y], [x - 1.6, y - 1.6]], "#fff3d0");
}
