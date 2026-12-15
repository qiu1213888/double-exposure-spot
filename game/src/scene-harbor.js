// Scene 2 — Harbor at Dusk.
//
// A fishing harbour in the last orange light: a lighthouse on the rocks,
// two sailboats coming home, gulls, a buoy, and the pier with crates and
// a lamp. As in every scene, `alt` holds the differences present in the
// right-hand picture only.

import { PIC_W, PIC_H, fillRR, circ, ring, ell, line, poly, gradRect, glow, shadow, cloud, grain, vignette } from "./draw.js";

export const harbor = {
  id: "harbor",
  name: "Harbor at Dusk",
  sub: "Last light, homebound sails, one lit lamp",
  par: 165,
  diffs: [
    { id: "beam", x: 472, y: 140, r: 52, label: "the lighthouse beam is dark" },
    { id: "sail", x: 148, y: 206, r: 48, label: "the big sail gained red stripes" },
    { id: "gull", x: 332, y: 88, r: 38, label: "an extra gull joined the flock" },
    { id: "buoy", x: 252, y: 398, r: 38, label: "the buoy changed colour" },
    { id: "flag", x: 372, y: 214, r: 36, label: "the little boat lost its flag" },
    { id: "cloud", x: 118, y: 108, r: 46, label: "a dark cloud gathered overhead" },
    { id: "crates", x: 108, y: 388, r: 42, label: "a crate is missing from the stack" },
    { id: "pierlamp", x: 402, y: 358, r: 38, label: "the pier lamp went out" },
  ],
  draw(ctx, alt, rng) {
    // ---- sky ---------------------------------------------------------------
    gradRect(ctx, 0, 0, PIC_W, 308, [[0, "#3a3a6e"], [0.42, "#8a5a8e"], [0.74, "#e07a5f"], [1, "#f2a65e"]]);
    for (let i = 0; i < 34; i++) {
      const sx = rng() * PIC_W;
      const sy = rng() * 110;
      circ(ctx, sx, sy, rng() * 1.3 + 0.5, "rgba(255,240,214,0.8)");
    }
    // low sun, partly veiled by a cloud in the altered picture
    glow(ctx, 118, 252, 92, "rgba(255,170,90,0.55)");
    circ(ctx, 118, 252, 34, "#ffb35c");
    circ(ctx, 118, 252, 27, "#ffc978");
    cloud(ctx, 300, 66, 0.9, "rgba(90,64,110,0.75)");
    cloud(ctx, 452, 44, 0.7, "rgba(90,64,110,0.65)");
    cloud(ctx, 196, 150, 0.75, "rgba(150,90,110,0.55)");
    if (alt.has("cloud")) {
      cloud(ctx, 118, 108, 1.15, "rgba(96,66,112,0.92)");
      cloud(ctx, 118, 100, 0.8, "rgba(120,84,128,0.9)");
    } else {
      cloud(ctx, 118, 108, 0.55, "rgba(150,90,110,0.45)");
    }
    // distant headland
    poly(ctx, [[0, 308], [0, 272], [90, 252], [190, 282], [280, 268], [360, 292], [430, 308]], "#4a3a63");
    poly(ctx, [[0, 308], [0, 292], [140, 278], [300, 296], [430, 308]], "#3c2f55");

    // ---- gulls (one extra is a difference) ---------------------------------
    const gulls = [[250, 96, 1], [292, 74, 0.8], [386, 104, 0.9]];
    if (alt.has("gull")) gulls.push([332, 88, 1.05]);
    for (const [gx, gy, gs] of gulls) drawGull(ctx, gx, gy, gs);

    // ---- sea ---------------------------------------------------------------
    gradRect(ctx, 0, 308, PIC_W, PIC_H - 308, [[0, "#7a5a7e"], [0.25, "#5a4a78"], [1, "#2e2a52"]]);
    // sun path on the water
    for (let i = 0; i < 26; i++) {
      const wy = 316 + i * 7;
      const spread = 16 + i * 2.4;
      const wx = 118 + (rng() - 0.5) * spread * 2;
      const len = 14 + rng() * 30;
      line(ctx, wx - len / 2, wy, wx + len / 2, wy, `rgba(255,${150 + Math.floor(rng() * 50)},90,${0.5 - i * 0.013})`, 2.6);
    }
    // general wavelets
    for (let i = 0; i < 46; i++) {
      const wx = rng() * PIC_W;
      const wy = 318 + rng() * 150;
      const len = 10 + rng() * 26;
      line(ctx, wx, wy, wx + len, wy, "rgba(200,190,230,0.20)", 2);
    }

    // ---- big sailboat (striped sail is a difference) -----------------------
    drawBoat(ctx, {
      x: 148, y: 330, s: 1, hull: "#7a4a3a", trim: "#f2d492",
      sail: alt.has("sail") ? "striped" : "plain", flag: "#2e8a84",
    });
    // ---- little boat (its flag is a difference) ----------------------------
    drawBoat(ctx, {
      x: 362, y: 322, s: 0.62, hull: "#3f5a72", trim: "#e8e2d0",
      sail: "plain", flag: alt.has("flag") ? null : "#c94f4f",
    });

    // ---- buoy (colour is a difference) -------------------------------------
    ell(ctx, 252, 420, 26, 6, "rgba(20,16,40,0.35)");
    poly(ctx, [[236, 414], [268, 414], [260, 388], [244, 388]], alt.has("buoy") ? "#2e9a6a" : "#c94f4f");
    fillRR(ctx, 240, 398, 24, 7, 2, "#f2ead8");
    line(ctx, 252, 388, 252, 372, "#5a4a3a", 3);
    circ(ctx, 252, 368, 5, alt.has("buoy") ? "#2e9a6a" : "#c94f4f");
    ring(ctx, 252, 422, 30, "rgba(220,210,240,0.25)", 2);

    // ---- lighthouse on the rocks (beam is a difference) --------------------
    poly(ctx, [[452, 500], [470, 380], [520, 356], [566, 392], [592, 430], [592, 500]], "#37304e");
    poly(ctx, [[470, 430], [512, 392], [556, 424], [540, 470], [486, 472]], "#453b5e");
    poly(ctx, [[496, 500], [520, 446], [566, 470], [592, 500]], "#2e2844");
    // foam where water meets rock
    for (const [fx, fy] of [[462, 452], [486, 478], [448, 478]]) {
      ell(ctx, fx, fy, 20, 5, "rgba(235,230,250,0.35)");
    }
    // tower with bands
    poly(ctx, [[492, 372], [500, 196], [536, 196], [544, 372]], "#f0e6d2");
    poly(ctx, [[495, 322], [541, 322], [543, 356], [493, 356]], "#c94f4f");
    poly(ctx, [[498, 248], [538, 248], [540, 282], [496, 282]], "#c94f4f");
    // door and windows
    fillRR(ctx, 508, 332, 20, 40, 8, "#4a3826");
    circ(ctx, 522, 354, 2.4, "#f2d492");
    fillRR(ctx, 510, 292, 16, 20, 6, "#ffd98a");
    fillRR(ctx, 510, 222, 16, 20, 6, "#3a3a5e");
    // gallery + lamp room
    fillRR(ctx, 490, 186, 56, 10, 3, "#37304e");
    for (let i = 0; i < 7; i++) line(ctx, 494 + i * 8, 186, 494 + i * 8, 172, "#37304e", 2.4);
    fillRR(ctx, 502, 146, 32, 28, 3, "#2e2844");
    const lampLit = !alt.has("beam");
    fillRR(ctx, 506, 150, 24, 20, 2, lampLit ? "#ffe6a8" : "#5a5a72");
    if (lampLit) {
      glow(ctx, 518, 160, 44, "rgba(255,225,150,0.8)");
      // the beam sweeping out to sea (left, so it never hides the boats)
      const beam = ctx.createLinearGradient(506, 160, 250, 96);
      beam.addColorStop(0, "rgba(255,232,170,0.50)");
      beam.addColorStop(1, "rgba(255,232,170,0)");
      ctx.fillStyle = beam;
      poly(ctx, [[506, 148], [506, 172], [258, 128], [258, 76]], ctx.fillStyle);
    }
    poly(ctx, [[498, 146], [538, 146], [518, 122]], "#c94f4f");
    circ(ctx, 518, 118, 4, "#37304e");

    // ---- pier, crates, lamp (crate + lamp are differences) -----------------
    poly(ctx, [[0, 500], [0, 452], [330, 438], [430, 452], [452, 500]], "#4a3a30");
    poly(ctx, [[0, 452], [330, 438], [430, 452], [428, 464], [0, 466]], "#5d4838");
    ctx.strokeStyle = "rgba(30,20,14,0.5)";
    ctx.lineWidth = 2;
    for (let x = 18; x < 430; x += 34) {
      ctx.beginPath();
      ctx.moveTo(x, 452 - x * 0.03);
      ctx.lineTo(x - 6, 500);
      ctx.stroke();
    }
    // mooring posts + rope
    for (const px of [196, 300]) {
      fillRR(ctx, px, 428, 12, 34, 4, "#3a2c20");
      ell(ctx, px + 6, 428, 8, 4, "#4a3826");
    }
    ctx.beginPath();
    ctx.moveTo(202, 436);
    ctx.quadraticCurveTo(252, 456, 306, 434);
    ctx.strokeStyle = "#c9b48a";
    ctx.lineWidth = 3;
    ctx.stroke();
    // crate stack: three crates, or two in the altered picture
    drawCrate(ctx, 58, 404, 52);
    drawCrate(ctx, 116, 410, 46);
    if (!alt.has("crates")) drawCrate(ctx, 84, 362, 48);
    drawBarrel(ctx, 172, 428);
    // coiled rope + bucket
    ring(ctx, 244, 456, 17, "#c9b48a", 5);
    ring(ctx, 244, 456, 9, "#b89a6e", 4);
    poly(ctx, [[282, 440], [306, 440], [302, 464], [286, 464]], "#6a8ab8");
    // pier lamp post
    line(ctx, 420, 452, 420, 372, "#2e2844", 6);
    line(ctx, 420, 376, 404, 364, "#2e2844", 5);
    const pierLit = !alt.has("pierlamp");
    if (pierLit) glow(ctx, 402, 360, 52, "rgba(255,210,130,0.55)");
    fillRR(ctx, 390, 344, 24, 30, 5, "#2e2844");
    fillRR(ctx, 394, 348, 16, 22, 3, pierLit ? "#ffe0a0" : "#565670");
    poly(ctx, [[388, 346], [416, 346], [402, 334]], "#2e2844");

    grain(ctx, rng);
    vignette(ctx);
  },
};

function drawGull(ctx, x, y, s) {
  ctx.beginPath();
  ctx.arc(x - 11 * s, y, 11 * s, Math.PI * 1.08, Math.PI * 1.92);
  ctx.strokeStyle = "rgba(246,238,230,0.92)";
  ctx.lineWidth = 2.6 * s;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 11 * s, y, 11 * s, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
}

function drawBoat(ctx, { x, y, s, hull, trim, sail, flag }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // reflection smudge
  ell(ctx, 0, 34, 66, 7, "rgba(20,16,40,0.30)");
  // hull
  poly(ctx, [[-64, 0], [64, 0], [46, 28], [-42, 28]], hull);
  poly(ctx, [[-64, 0], [64, 0], [58, 10], [-58, 10]], trim);
  fillRR(ctx, -30, -16, 44, 16, 3, "#f0e6d2"); // cabin
  fillRR(ctx, -22, -12, 12, 9, 2, "#ffd98a");
  fillRR(ctx, -4, -12, 12, 9, 2, "#3a3a5e");
  // mast + rigging
  line(ctx, 6, -168, 6, -2, "#4a3826", 4.5);
  line(ctx, 6, -164, -60, -2, "rgba(240,230,210,0.55)", 1.6);
  line(ctx, 6, -164, 60, -2, "rgba(240,230,210,0.55)", 1.6);
  // mainsail (right of mast) — plain canvas or red stripes
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(12, -162);
  ctx.quadraticCurveTo(66, -96, 54, -14);
  ctx.lineTo(12, -14);
  ctx.closePath();
  ctx.fillStyle = "#f6efdd";
  ctx.fill();
  ctx.clip();
  if (sail === "striped") {
    ctx.fillStyle = "#c94f4f";
    for (let i = 0; i < 4; i++) ctx.fillRect(10, -150 + i * 36, 62, 16);
  } else {
    ctx.fillStyle = "rgba(190,170,140,0.35)";
    ctx.fillRect(10, -90, 62, 5);
    ctx.fillRect(10, -52, 62, 5);
  }
  ctx.restore();
  // jib (left of mast)
  ctx.beginPath();
  ctx.moveTo(0, -156);
  ctx.quadraticCurveTo(-44, -90, -52, -14);
  ctx.lineTo(0, -14);
  ctx.closePath();
  ctx.fillStyle = "#eadfc6";
  ctx.fill();
  // pennant flag at the masthead (may be missing — a difference)
  if (flag) poly(ctx, [[6, -170], [34, -163], [6, -155]], flag);
  ctx.restore();
}

function drawCrate(ctx, x, y, s) {
  shadow(ctx, x + s / 2, y + s + 4, s * 0.55, 6, 0.25);
  fillRR(ctx, x, y, s, s, 3, "#a97c50");
  ctx.strokeStyle = "#7c5636";
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 3, y + 3, s - 6, s - 6);
  line(ctx, x + 3, y + 3, x + s - 3, y + s - 3, "#7c5636", 3);
  line(ctx, x + s - 3, y + 3, x + 3, y + s - 3, "#7c5636", 3);
}

function drawBarrel(ctx, x, y) {
  shadow(ctx, x + 18, y + 40, 24, 6, 0.25);
  ell(ctx, x + 18, y + 20, 19, 21, "#8a5f3a");
  ell(ctx, x + 18, y + 20, 15, 21, "#9a6f45");
  ctx.strokeStyle = "#5d4028";
  ctx.lineWidth = 3;
  for (const by of [y + 8, y + 20, y + 32]) {
    ctx.beginPath();
    ctx.ellipse(x + 18, by, 18, 5, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ell(ctx, x + 18, y + 1, 14, 4.5, "#b8895a");
}
