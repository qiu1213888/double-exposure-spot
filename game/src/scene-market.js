// Scene 4 — The Night Market.
//
// Lantern strings over two food stalls, crates of fruit, steam over a
// soup pot, rooftops and a cat that may or may not be watching.
// `alt` holds the differences present in the right picture only.

import { PIC_W, PIC_H, fillRR, circ, ring, ell, line, poly, gradRect, glow, shadow, grain, vignette, sparkle } from "./draw.js";

export const market = {
  id: "market",
  name: "The Night Market",
  sub: "Lantern light, soup steam, sweet oranges",
  par: 180,
  diffs: [
    { id: "moon", x: 508, y: 66, r: 42, label: "the moon thinned to a crescent" },
    { id: "lantern", x: 296, y: 156, r: 42, label: "the middle lantern turned teal" },
    { id: "star", x: 248, y: 62, r: 38, label: "a bright new star appeared" },
    { id: "sign", x: 144, y: 214, r: 42, label: "the stall sign changed its emblem" },
    { id: "cat", x: 402, y: 160, r: 42, label: "the rooftop cat slipped away" },
    { id: "awning", x: 462, y: 262, r: 48, label: "the right awning changed its stripes" },
    { id: "steam", x: 118, y: 322, r: 40, label: "the soup stopped steaming" },
    { id: "fruit", x: 186, y: 432, r: 44, label: "the oranges became apples" },
  ],
  draw(ctx, alt, rng) {
    // ---- night sky ---------------------------------------------------------
    gradRect(ctx, 0, 0, PIC_W, 300, [[0, "#191430"], [0.6, "#2c2150"], [1, "#463064"]]);
    for (let i = 0; i < 70; i++) {
      const sx = rng() * PIC_W;
      const sy = rng() * 190;
      circ(ctx, sx, sy, rng() * 1.5 + 0.5, `rgba(255,244,214,${0.35 + rng() * 0.6})`);
    }
    if (alt.has("star")) {
      glow(ctx, 248, 62, 30, "rgba(255,240,190,0.55)");
      sparkle(ctx, 248, 62, 17, "#fff3c4");
      sparkle(ctx, 248, 62, 8, "#ffffff");
    }
    // moon: full on the left, crescent on the right
    glow(ctx, 508, 66, 58, "rgba(246,234,208,0.35)");
    circ(ctx, 508, 66, 27, "#f6ead0");
    circ(ctx, 498, 58, 5, "rgba(200,184,150,0.6)");
    circ(ctx, 518, 76, 4, "rgba(200,184,150,0.55)");
    circ(ctx, 512, 52, 3.2, "rgba(200,184,150,0.5)");
    if (alt.has("moon")) circ(ctx, 524, 56, 24, "#211a42");

    // ---- rooftops silhouette ----------------------------------------------
    poly(ctx, [[0, 236], [0, 196], [70, 168], [150, 196], [150, 236]], "#241c40");
    poly(ctx, [[140, 236], [140, 206], [240, 176], [340, 206], [340, 236]], "#2c2249");
    poly(ctx, [[330, 236], [330, 200], [420, 168], [512, 200], [512, 236]], "#241c40");
    poly(ctx, [[500, 236], [500, 210], [592, 184], [592, 236]], "#2c2249");
    // lit attic windows
    for (const [wx, wy] of [[66, 206], [236, 208], [416, 202], [548, 214]]) {
      fillRR(ctx, wx, wy, 13, 17, 3, "#ffd98a");
      line(ctx, wx + 6.5, wy, wx + 6.5, wy + 17, "#8a6a42", 1.8);
    }
    // chimney with a curl of smoke
    fillRR(ctx, 96, 150, 18, 34, 2, "#241c40");
    ell(ctx, 108, 140, 10, 7, "rgba(200,190,220,0.35)");
    ell(ctx, 118, 126, 13, 8, "rgba(200,190,220,0.25)");
    ell(ctx, 132, 112, 16, 9, "rgba(200,190,220,0.16)");

    // ---- rooftop cat (present vs gone is a difference) ---------------------
    if (!alt.has("cat")) {
      ell(ctx, 402, 166, 20, 13, "#171126"); // sitting body on the ridge
      circ(ctx, 388, 150, 10.5, "#171126");
      poly(ctx, [[380, 144], [381, 132], [388, 142]], "#171126");
      poly(ctx, [[392, 142], [398, 131], [400, 144]], "#171126");
      circ(ctx, 384, 150, 1.7, "#ffd98a"); // eyes catching lantern light
      circ(ctx, 391, 150, 1.7, "#ffd98a");
      ctx.beginPath();
      ctx.arc(420, 170, 16, Math.PI * 0.9, Math.PI * 1.75);
      ctx.strokeStyle = "#171126";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.stroke();
    }

    // ---- ground --------------------------------------------------------------
    gradRect(ctx, 0, 430, PIC_W, PIC_H - 430, [[0, "#3a2c4e"], [1, "#241a38"]]);
    for (let i = 0; i < 26; i++) {
      ell(ctx, rng() * PIC_W, 442 + rng() * 50, 16 + rng() * 22, 4.4, "rgba(255,210,150,0.07)");
    }

    // ---- lantern strings -----------------------------------------------------
    drawLanternString(ctx, -10, 96, 602, 84, 46, alt);
    drawBulbString(ctx, -10, 196, 602, 188, 26);

    // ---- left stall: soup and skewers ---------------------------------------
    drawStall(ctx, {
      x: 36, w: 216, awningA: "#c94f4f", awningB: "#f2e2c4",
      sign: alt.has("sign") ? "fish" : "star",
    });
    // soup pot with steam (steam is a difference)
    shadow(ctx, 118, 400, 46, 8, 0.3);
    ell(ctx, 118, 372, 42, 13, "#565670");
    poly(ctx, [[76, 372], [160, 372], [150, 398], [86, 398]], "#6a6a84");
    ell(ctx, 118, 370, 37, 10, "#e8a05c"); // broth
    ell(ctx, 104, 368, 12, 4, "#f2c078");
    circ(ctx, 132, 371, 4, "#7a9a5a");
    circ(ctx, 112, 373, 3.4, "#c94f4f");
    if (!alt.has("steam")) {
      for (const [sx, sway] of [[100, -8], [118, 6], [136, -5]]) {
        ctx.beginPath();
        ctx.moveTo(sx, 356);
        ctx.bezierCurveTo(sx + sway, 338, sx - sway, 322, sx + sway * 0.6, 302);
        ctx.strokeStyle = "rgba(240,238,250,0.65)";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.stroke();
      }
    }
    // skewer stand beside the pot
    fillRR(ctx, 176, 366, 58, 30, 4, "#4a3826");
    for (let i = 0; i < 5; i++) {
      const kx = 186 + i * 11;
      line(ctx, kx, 368, kx + 3, 330, "#c9b48a", 2.4);
      circ(ctx, kx + 2, 344, 5.4, i % 2 ? "#c96a4a" : "#a84a3a");
      circ(ctx, kx + 3, 334, 4.6, "#e8a05c");
    }
    // stools in front of the left stall
    for (const sx of [70, 150]) {
      ell(ctx, sx, 446, 24, 7, "#8a5f3a");
      line(ctx, sx - 14, 450, sx - 18, 472, "#6a4c30", 6);
      line(ctx, sx + 14, 450, sx + 18, 472, "#6a4c30", 6);
    }

    // ---- fruit crates between the stalls (fruit is a difference) -----------
    drawFruitCrate(ctx, 140, 452, alt.has("fruit") ? "#c94f4f" : "#f29a3c", alt.has("fruit"));
    drawFruitCrate(ctx, 238, 458, "#a8c95e", false);
    // melon stack
    ell(ctx, 330, 466, 30, 19, "#4a7a4e");
    ell(ctx, 330, 466, 30, 19, "rgba(0,0,0,0)");
    ctx.strokeStyle = "rgba(30,60,34,0.65)";
    ctx.lineWidth = 3;
    for (const off of [-16, 0, 16]) {
      ctx.beginPath();
      ctx.ellipse(330 + off * 0.4, 466, 12, 18, off * 0.02, 0, Math.PI * 2);
      ctx.stroke();
    }
    ell(ctx, 322, 438, 24, 15, "#5d8a58");

    // ---- right stall: sweets and tea (awning stripes are a difference) -----
    drawStall(ctx, {
      x: 356, w: 212, sign: "moon",
      awningA: alt.has("awning") ? "#2e8a84" : "#e8a03c",
      awningB: alt.has("awning") ? "#f2e2c4" : "#b8543f",
    });
    // jars of sweets on the counter
    const jarCols = ["#e87a9a", "#f2c94c", "#7fd1c0", "#c9a8e8"];
    jarCols.forEach((c, i) => {
      const jx = 388 + i * 42;
      fillRR(ctx, jx, 348, 32, 46, 7, "rgba(230,238,245,0.28)");
      for (let b = 0; b < 7; b++) {
        circ(ctx, jx + 8 + (b % 3) * 9, 382 - Math.floor(b / 3) * 11, 5, c);
      }
      fillRR(ctx, jx + 2, 340, 28, 10, 4, "#8a5f3a");
    });
    // teapot + cups
    ell(ctx, 540, 382, 22, 15, "#3f7a72");
    poly(ctx, [[558, 376], [574, 368], [560, 388]], "#35655e");
    circ(ctx, 540, 366, 5, "#2e5a54");
    for (const cx of [500, 522]) {
      poly(ctx, [[cx, 388], [cx + 16, 388], [cx + 13, 398], [cx + 3, 398]], "#f2e2c4");
    }
    // hanging paper charms under the right awning
    for (let i = 0; i < 4; i++) {
      const hx = 392 + i * 48;
      line(ctx, hx, 282, hx, 300, "rgba(240,230,210,0.6)", 1.8);
      fillRR(ctx, hx - 7, 300, 14, 30, 3, i % 2 ? "#c94f4f" : "#e8b34b");
      circ(ctx, hx, 312, 3.4, "#3a2c1c");
    }

    // ---- string-light bokeh in the foreground corners -----------------------
    glow(ctx, 24, 486, 54, "rgba(255,190,110,0.20)");
    glow(ctx, 574, 478, 60, "rgba(255,170,130,0.18)");

    grain(ctx, rng, 380, 0.045);
    vignette(ctx);
  },
};

// One catenary-ish string of paper lanterns. When `alt` is passed, the
// middle lantern of the top string is the colour difference.
function drawLanternString(ctx, x1, y1, x2, y2, sag, alt) {
  const n = 7;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = "rgba(20,14,36,0.85)";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  const palette = ["#e86a5a", "#f2b84b", "#7fd1c0", "#e87a9a", "#f2b84b", "#e86a5a", "#c9a8e8"];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    let color = palette[i];
    if (alt && i === 3) color = alt.has("lantern") ? "#2ec4b6" : "#e84a4a";
    drawLantern(ctx, x, y + 20, i === 3 && alt ? 19 : 15, color);
  }
}

// A second, lower string of small festoon bulbs, drawn behind the stalls
// so it glows through the gaps without hiding any sign or difference.
function drawBulbString(ctx, x1, y1, x2, y2, sag) {
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = "rgba(20,14,36,0.8)";
  ctx.lineWidth = 2;
  ctx.stroke();
  const bulbCols = ["#ffd98a", "#e87a9a", "#7fd1c0", "#f2b84b"];
  for (let i = 0; i < 15; i++) {
    const t = (i + 0.5) / 15;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    glow(ctx, x, y + 7, 13, "rgba(255,205,130,0.35)");
    circ(ctx, x, y + 7, 3.6, bulbCols[i % 4]);
  }
}

function drawLantern(ctx, x, y, r, color) {
  line(ctx, x, y - r - 8, x, y - r, "rgba(20,14,36,0.9)", 2.2);
  glow(ctx, x, y, r * 2.1, "rgba(255,196,110,0.30)");
  ell(ctx, x, y, r * 0.86, r, color);
  ctx.strokeStyle = "rgba(90,30,20,0.35)";
  ctx.lineWidth = 1.6;
  for (const f of [-0.55, -0.25, 0, 0.25, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x + f * r * 0.8, y, r * 0.3, r * 0.96, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  fillRR(ctx, x - 6, y - r - 4, 12, 6, 2, "#8a5f3a");
  fillRR(ctx, x - 6, y + r - 2, 12, 6, 2, "#8a5f3a");
  line(ctx, x, y + r + 4, x, y + r + 13, "#c94f4f", 2.4); // tassel
}

function drawStall(ctx, { x, w, awningA, awningB, sign }) {
  const top = 252;
  // posts
  fillRR(ctx, x + 6, top, 9, 196, 3, "#4a3826");
  fillRR(ctx, x + w - 15, top, 9, 196, 3, "#4a3826");
  // warm interior backdrop
  gradRect(ctx, x + 14, top + 26, w - 28, 150, [[0, "#5a3a4e"], [1, "#3c2a44"]]);
  glow(ctx, x + w / 2, top + 90, 96, "rgba(255,190,110,0.30)");
  // counter
  fillRR(ctx, x, 396, w, 14, 4, "#7c5636");
  fillRR(ctx, x + 8, 410, w - 16, 40, 3, "#5d4230");
  ctx.strokeStyle = "rgba(30,20,14,0.5)";
  ctx.lineWidth = 2.4;
  for (let px = x + 34; px < x + w - 10; px += 34) line(ctx, px, 412, px, 448, "rgba(30,20,14,0.5)", 2.4);
  // striped awning with scalloped edge
  const stripes = 8;
  for (let i = 0; i < stripes; i++) {
    const sx = x - 8 + ((w + 16) / stripes) * i;
    const sw = (w + 16) / stripes;
    poly(ctx, [[sx, top + 30], [sx + sw, top + 30], [sx + sw - 6, top - 6], [sx + 6, top - 6]],
      i % 2 ? awningB : awningA);
    ell(ctx, sx + sw / 2, top + 30, sw / 2, 8, i % 2 ? awningB : awningA);
  }
  // hanging sign board with an emblem (left stall's emblem is a difference)
  const signX = x + w / 2;
  line(ctx, signX - 26, top + 34, signX - 26, top - 2, "rgba(240,230,210,0.0)", 1);
  shadow(ctx, signX, top - 6, 34, 6, 0.25);
  fillRR(ctx, signX - 32, top - 64, 64, 52, 8, "#f2e2c4");
  ctx.strokeStyle = "#8a5f3a";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(signX - 32, top - 64, 64, 52, 8);
  ctx.stroke();
  const cy = top - 38;
  if (sign === "star") {
    sparkle(ctx, signX, cy, 17, "#c94f4f");
    circ(ctx, signX, cy, 4.4, "#f2b84b");
  } else if (sign === "fish") {
    ell(ctx, signX - 2, cy, 19, 10, "#2e8a84");
    poly(ctx, [[signX + 14, cy], [signX + 26, cy - 10], [signX + 26, cy + 10]], "#2e8a84");
    circ(ctx, signX - 12, cy - 2, 2.8, "#f2e2c4");
    ctx.beginPath();
    ctx.arc(signX + 2, cy, 8, -Math.PI / 2, Math.PI / 2);
    ctx.strokeStyle = "#1f5a54";
    ctx.lineWidth = 2.4;
    ctx.stroke();
  } else {
    circ(ctx, signX, cy, 15, "#e8b34b");
    circ(ctx, signX + 8, cy - 5, 13, "#f2e2c4");
    sparkle(ctx, signX + 16, cy + 10, 6, "#c94f4f");
  }
}

function drawFruitCrate(ctx, x, y, fruitColor, apples) {
  shadow(ctx, x + 46, y + 40, 52, 8, 0.3);
  // fruit pyramid first, crate front overlaps the bottom row
  const rows = [[0, 5], [1, 4], [2, 3]];
  for (const [row, count] of rows) {
    for (let i = 0; i < count; i++) {
      const fx = x + 16 + i * 17 + row * 8.5;
      const fy = y - row * 15;
      circ(ctx, fx, fy, 9.5, fruitColor);
      ell(ctx, fx - 3, fy - 3.4, 3.4, 2.2, "rgba(255,255,255,0.45)", -0.6);
      if (apples) {
        line(ctx, fx, fy - 9, fx + 2, fy - 14, "#5d4028", 2.2);
        ell(ctx, fx + 6, fy - 12, 4.6, 2.4, "#5d9a4e", 0.5);
      } else {
        circ(ctx, fx, fy - 8.6, 1.9, "#7a9a3a");
      }
    }
  }
  fillRR(ctx, x, y + 4, 92, 34, 4, "#8a5f3a");
  ctx.strokeStyle = "#64452a";
  ctx.lineWidth = 2.6;
  line(ctx, x + 3, y + 15, x + 89, y + 15, "#64452a", 2.6);
  line(ctx, x + 3, y + 27, x + 89, y + 27, "#64452a", 2.6);
}
