// Double Exposure — A Spot-the-Difference Atelier.
//
// Four hand-illustrated scenes, each printed twice: the left picture is
// the original, the right carries eight quiet alterations. Find them by
// clicking either picture (or by steering the keyboard crosshair and
// pressing Enter) before the clock runs out. Hints are scarce, mistakes
// cost five seconds, and quick successive finds build a combo.
//
// URL parameters: ?seed=N makes a run reproducible (decorative scatter
// and hint order); ?shot=cover|harbor|glasshouse|complete|title freezes
// a staged moment for screenshots, using the game's own find/hint code.

import { PIC_W, PIC_H, rr, fillRR, circ, ring, ell, line, poly, glow, sparkle, text } from "./draw.js";
import { sceneRng, makeRng, pick } from "./rng.js";
import { studio } from "./scene-studio.js";
import { harbor } from "./scene-harbor.js";
import { glasshouse } from "./scene-glasshouse.js";
import { market } from "./scene-market.js";
import { sound } from "./audio.js";

document.body.classList.add("booted");

const SCENES = [studio, harbor, glasshouse, market];
const W = 1280;
const H = 720;
const PIC_Y = 92;
const LEFT_X = 24;
const RIGHT_X = 664; // 24 + 592 + 48 gap between the twin pictures

const params = new URLSearchParams(location.search);
const seed = Number.parseInt(params.get("seed") ?? "7", 10) || 7;
const shot = params.get("shot");

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// ---- persistent bests (stars + score per scene), guarded for sandboxes --
const store = {
  load() {
    try {
      return JSON.parse(localStorage.getItem("double-exposure-best-v1")) || { stars: [], scores: [] };
    } catch {
      return { stars: [], scores: [] };
    }
  },
  save(best) {
    try {
      localStorage.setItem("double-exposure-best-v1", JSON.stringify(best));
    } catch {
      /* private mode: the game simply forgets between visits */
    }
  },
};
const best = store.load();

// ---- game state ------------------------------------------------------------
const game = {
  mode: "title", // title | playing | paused | complete | failed | finale
  level: 0,
  found: new Map(), // diff id -> { order, at } (at = performance.now of find)
  timeLeft: 0,
  score: 0,
  scoreAtLevelStart: 0,
  levelScore: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  hintCooldownUntil: 0,
  hintTarget: null, // diff id currently ringed by a hint
  hintUntil: 0,
  combo: 0,
  lastFindAt: -1e9,
  lastTickSecond: -1,
  message: "",
  messageUntil: 0,
  wrongMarks: [], // { side, x, y, at }
  shakeUntil: 0,
  crosshair: { side: 0, x: PIC_W / 2, y: PIC_H / 2, shown: false },
  mouse: { x: -100, y: -100, side: -1 },
  stars: [0, 0, 0, 0], // stars earned this session, per scene
  done: [false, false, false, false],
  levelResult: null, // { stars, timeBonus, total } for the complete panel
  rng: makeRng(seed),
  frozen: false, // screenshot staging: clock and animations held still
  frozenNow: 0,
};

// Rendered picture pair for the current scene (cached offscreen canvases,
// so a frame is two drawImage calls plus markers and chrome).
let picLeft = null;
let picRight = null;
const thumbCache = new Map();

function renderPicture(sceneIndex, altered) {
  const scene = SCENES[sceneIndex];
  const c = document.createElement("canvas");
  c.width = PIC_W;
  c.height = PIC_H;
  const g = c.getContext("2d");
  const alt = altered ? new Set(scene.diffs.map((d) => d.id)) : new Set();
  // Identical rng stream for both sides: decoration matches exactly,
  // only the eight deliberate alterations differ.
  scene.draw(g, alt, sceneRng(seed, sceneIndex));
  return c;
}

function thumb(sceneIndex) {
  if (!thumbCache.has(sceneIndex)) thumbCache.set(sceneIndex, renderPicture(sceneIndex, false));
  return thumbCache.get(sceneIndex);
}

function now() {
  return game.frozen ? game.frozenNow : performance.now();
}

function scene() {
  return SCENES[game.level];
}

function remaining() {
  return scene().diffs.length - game.found.size;
}

function say(message, seconds = 2.6) {
  game.message = message;
  game.messageUntil = now() + seconds * 1000;
}

// ---- level flow --------------------------------------------------------------
function startLevel(index, keepScore = true) {
  game.level = index;
  game.mode = "playing";
  game.found = new Map();
  game.timeLeft = scene().par;
  game.mistakes = 0;
  game.hintsLeft = 3;
  game.hintsUsed = 0;
  game.hintTarget = null;
  game.hintCooldownUntil = 0;
  game.combo = 0;
  game.lastFindAt = -1e9;
  game.wrongMarks = [];
  game.levelScore = 0;
  game.levelResult = null;
  if (!keepScore) game.score = 0;
  game.scoreAtLevelStart = game.score;
  game.rng = makeRng(seed * 31 + index * 101 + 7);
  game.crosshair = { side: 0, x: PIC_W / 2, y: PIC_H / 2, shown: false };
  picLeft = renderPicture(index, false);
  picRight = renderPicture(index, true);
  say(`${scene().name} — find ${scene().diffs.length} differences.`, 3.2);
}

function restartLevel() {
  game.score = game.scoreAtLevelStart;
  startLevel(game.level);
  sound.click();
}

function starsFor() {
  let stars = 1;
  if (game.mistakes <= 4 && game.hintsUsed <= 2) stars = 2;
  if (game.mistakes <= 1 && game.hintsUsed <= 1 && game.timeLeft > scene().par * 0.22) stars = 3;
  return stars;
}

function completeLevel() {
  const timeBonus = Math.round(game.timeLeft) * 2;
  game.levelScore += timeBonus;
  game.score += timeBonus;
  const stars = starsFor();
  game.stars[game.level] = Math.max(game.stars[game.level], stars);
  game.done[game.level] = true;
  game.levelResult = { stars, timeBonus, total: game.levelScore };
  game.mode = "complete";
  best.stars[game.level] = Math.max(best.stars[game.level] || 0, stars);
  best.scores[game.level] = Math.max(best.scores[game.level] || 0, game.levelScore);
  store.save(best);
  sound.complete();
}

function failLevel() {
  game.timeLeft = 0;
  game.mode = "failed";
  sound.fail();
}

// ---- the core guess ----------------------------------------------------------
function guess(side, x, y) {
  if (game.mode !== "playing") return;
  const t = now();
  // Nearest unfound difference within its click radius wins.
  let hit = null;
  let hitDist = Infinity;
  for (const d of scene().diffs) {
    if (game.found.has(d.id)) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= Math.max(d.r, 34) && dist < hitDist) {
      hit = d;
      hitDist = dist;
    }
  }
  if (hit) {
    game.combo = t - game.lastFindAt < 6000 ? game.combo + 1 : 0;
    game.lastFindAt = t;
    const points = 100 + game.combo * 20;
    game.levelScore += points;
    game.score += points;
    game.found.set(hit.id, { order: game.found.size + 1, at: t });
    if (game.hintTarget === hit.id) game.hintTarget = null;
    sound.found(game.combo);
    if (remaining() === 0) {
      say("Every difference found.", 3);
      completeLevel();
    } else {
      say(`Found: ${hit.label}. ${remaining()} to go.${game.combo > 0 ? ` Combo x${game.combo + 1}!` : ""}`);
    }
    return;
  }
  // Clicking an already-found difference is forgiven, not punished.
  for (const d of scene().diffs) {
    if (game.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= Math.max(d.r, 34)) {
      say("That one is already ringed.");
      return;
    }
  }
  // A genuine miss: five seconds and 25 points, with a shake and a buzz.
  game.mistakes += 1;
  game.combo = 0;
  game.timeLeft = Math.max(0, game.timeLeft - 5);
  const penalty = Math.min(25, game.levelScore);
  game.levelScore -= penalty;
  game.score -= penalty;
  game.wrongMarks.push({ side, x, y, at: t });
  game.shakeUntil = t + 320;
  sound.wrong();
  say("No difference there — minus five seconds.");
  if (game.timeLeft <= 0) failLevel();
}

function useHint() {
  if (game.mode !== "playing") return;
  const t = now();
  if (game.hintsLeft <= 0) {
    say("No hints left in this scene.");
    return;
  }
  if (t < game.hintCooldownUntil) {
    say("The magnifier is still refocusing…");
    return;
  }
  const unfound = scene().diffs.filter((d) => !game.found.has(d.id));
  if (unfound.length === 0) return;
  const target = pick(game.rng, unfound);
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.hintTarget = target.id;
  game.hintUntil = t + 1900;
  game.hintCooldownUntil = t + 8000;
  const penalty = Math.min(50, game.levelScore);
  game.levelScore -= penalty;
  game.score -= penalty;
  sound.hint();
  say("Look where the rings are pulsing…");
}

// ---- layout helpers ----------------------------------------------------------
const BUTTONS = [
  { id: "hint", label: "Hint (H)", x: 742, w: 118 },
  { id: "restart", label: "Restart (R)", x: 868, w: 132 },
  { id: "pause", label: "Pause (P)", x: 1008, w: 118 },
  { id: "scenes", label: "Scenes", x: 1134, w: 122 },
];
const BUTTON_Y = 648;
const BUTTON_H = 42;

function picOrigin(side) {
  return { x: side === 0 ? LEFT_X : RIGHT_X, y: PIC_Y };
}

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

// ---- drawing: chrome ---------------------------------------------------------
function drawBackdrop() {
  const g = ctx.createRadialGradient(W / 2, H * 0.42, 120, W / 2, H * 0.5, 860);
  g.addColorStop(0, "#2b2438");
  g.addColorStop(0.6, "#1d1829");
  g.addColorStop(1, "#14101e");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // faint gilt pinstripes, like gallery wallpaper
  ctx.fillStyle = "rgba(232,179,75,0.045)";
  for (let x = 20; x < W; x += 44) ctx.fillRect(x, 0, 2, H);
}

function drawHeader() {
  const s = scene();
  // twin-rings logo mark
  ring(ctx, 44, 40, 15, "#e8b34b", 3.4);
  ring(ctx, 64, 40, 15, "#7fd1c0", 3.4);
  text(ctx, "DOUBLE EXPOSURE", 92, 32, "700 25px Georgia, serif", "#f2e6cc", "left");
  text(ctx, `${s.name} · ${s.sub.split(",")[0]}`, 93, 58, "italic 15.5px Georgia, serif", "#b9ab8f", "left");

  // the counter pill: found, total, and how many remain, always visible
  const foundN = game.found.size;
  const total = s.diffs.length;
  fillRR(ctx, 452, 14, 376, 52, 26, "rgba(20,16,30,0.82)");
  ctx.strokeStyle = "rgba(232,179,75,0.55)";
  ctx.lineWidth = 1.6;
  rr(ctx, 452, 14, 376, 52, 26);
  ctx.stroke();
  text(ctx, `Found ${foundN} of ${total}`, 566, 41, "700 24px Georgia, serif", "#f2e6cc");
  circ(ctx, 664, 40, 3.4, "#e8b34b");
  const remainColor = remaining() === 0 ? "#7fd1c0" : "#e8b34b";
  text(ctx, `${remaining()} remain`, 742, 41, "700 24px Georgia, serif", remainColor);

  // clock, score, hints on the right
  const urgent = game.mode === "playing" && game.timeLeft < 20;
  const pulse = urgent && !game.frozen ? 0.65 + 0.35 * Math.sin(now() / 130) : 1;
  text(ctx, fmtTime(game.timeLeft), 906, 41, "700 30px Georgia, serif",
    urgent ? `rgba(255,110,90,${pulse})` : "#f2e6cc");
  text(ctx, `Score ${game.score}`, 1036, 41, "700 21px Georgia, serif", "#f2e6cc");
  // hint pips: three little magnifiers, spent ones dimmed
  for (let i = 0; i < 3; i++) {
    const hx = 1168 + i * 34;
    const alive = i < game.hintsLeft;
    ring(ctx, hx, 36, 9, alive ? "#7fd1c0" : "rgba(160,150,130,0.35)", 3);
    line(ctx, hx + 7, 43, hx + 13, 50, alive ? "#7fd1c0" : "rgba(160,150,130,0.35)", 3.4);
  }
  text(ctx, sound.isMuted() ? "muted (M)" : "", 1236, 66, "12.5px Georgia, serif", "#8d7f66", "right");
}

function drawPicture(side, image) {
  const { x, y } = picOrigin(side);
  let dx = 0;
  let dy = 0;
  const t = now();
  if (t < game.shakeUntil && !game.frozen) {
    const k = (game.shakeUntil - t) / 320;
    dx = Math.sin(t / 22) * 5 * k;
    dy = Math.cos(t / 27) * 3 * k;
  }
  // gilt frame + mat
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  fillRR(ctx, x - 7 + dx, y - 7 + dy, PIC_W + 14, PIC_H + 14, 10, "#8a6a34");
  ctx.restore();
  fillRR(ctx, x - 3 + dx, y - 3 + dy, PIC_W + 6, PIC_H + 6, 7, "#e9dcc0");
  ctx.save();
  rr(ctx, x + dx, y + dy, PIC_W, PIC_H, 4);
  ctx.clip();
  ctx.drawImage(image, x + dx, y + dy);
  drawMarkers(side, x + dx, y + dy);
  ctx.restore();
  // caption tab: ORIGINAL / ALTERED
  const label = side === 0 ? "ORIGINAL" : "ALTERED";
  fillRR(ctx, x + PIC_W / 2 - 62, y + PIC_H - 15, 124, 26, 13, "rgba(20,16,30,0.85)");
  text(ctx, label, x + PIC_W / 2, y + PIC_H - 1.5, "700 13.5px Georgia, serif",
    side === 0 ? "#e8b34b" : "#7fd1c0");
}

function drawMarkers(side, ox, oy) {
  const t = now();
  for (const d of scene().diffs) {
    const f = game.found.get(d.id);
    if (!f) continue;
    const age = game.frozen ? 1000 : t - f.at;
    const grow = Math.min(1, age / 380);
    const ease = 1 - Math.pow(1 - grow, 3);
    const r = Math.min(d.r, 46) * (0.55 + 0.45 * ease);
    const cx = ox + d.x;
    const cy = oy + d.y;
    // double ring: white halo under a gold ring, readable on any scene
    ring(ctx, cx, cy, r, "rgba(255,252,244,0.92)", 6.5);
    ring(ctx, cx, cy, r, "#e8a51c", 3.6);
    if (age < 700 && !game.frozen) {
      const k = age / 700;
      ring(ctx, cx, cy, r + k * 26, `rgba(232,179,75,${0.65 * (1 - k)})`, 3);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + k * 1.4;
        sparkle(ctx, cx + Math.cos(a) * (r + 8 + k * 14), cy + Math.sin(a) * (r + 8 + k * 14),
          6 * (1 - k) + 2, "#ffe6a8");
      }
    }
    // order badge
    const bx = cx + r * 0.78;
    const by = cy - r * 0.78;
    circ(ctx, bx, by, 11.5, "#e8a51c");
    ring(ctx, bx, by, 11.5, "#fffcf4", 2);
    text(ctx, String(f.order), bx, by + 0.5, "700 13px Georgia, serif", "#2c2110");
  }
  // hint rings pulse on both pictures at once
  if (game.hintTarget && (game.frozen || t < game.hintUntil)) {
    const d = scene().diffs.find((v) => v.id === game.hintTarget);
    if (d && !game.found.has(d.id)) {
      const phase = game.frozen ? 0.45 : ((t / 620) % 1);
      const base = Math.min(d.r, 46);
      ring(ctx, ox + d.x, oy + d.y, base + phase * 22, `rgba(127,209,192,${0.9 * (1 - phase)})`, 4);
      ring(ctx, ox + d.x, oy + d.y, base, "rgba(127,209,192,0.95)", 3.4);
      ring(ctx, ox + d.x, oy + d.y, base + 7, "rgba(255,252,244,0.8)", 1.8);
    }
  }
  // failed level: the ones that got away pulse in red
  if (game.mode === "failed") {
    for (const d of scene().diffs) {
      if (game.found.has(d.id)) continue;
      const phase = game.frozen ? 0.4 : ((t / 800) % 1);
      ring(ctx, ox + d.x, oy + d.y, Math.min(d.r, 46) + phase * 16, `rgba(255,110,90,${0.85 * (1 - phase)})`, 3.6);
    }
  }
  // wrong-click X marks fade out
  game.wrongMarks = game.wrongMarks.filter((m) => game.frozen || t - m.at < 750);
  for (const m of game.wrongMarks) {
    if (m.side !== side) continue;
    const age = game.frozen ? 200 : t - m.at;
    const alpha = Math.max(0, 1 - age / 750);
    const s = 13;
    const cx = ox + m.x;
    const cy = oy + m.y;
    line(ctx, cx - s, cy - s, cx + s, cy + s, `rgba(255,84,64,${alpha})`, 5);
    line(ctx, cx + s, cy - s, cx - s, cy + s, `rgba(255,84,64,${alpha})`, 5);
    ring(ctx, cx, cy, s + 9, `rgba(255,84,64,${alpha * 0.8})`, 3);
  }
}

function drawFooter() {
  const t = now();
  // progress pips
  const total = scene().diffs.length;
  for (let i = 0; i < total; i++) {
    const px = 40 + i * 35;
    const done = i < game.found.size;
    circ(ctx, px, 626, 14, done ? "#e8a51c" : "rgba(233,220,192,0.14)");
    ring(ctx, px, 626, 14, done ? "#fff3d0" : "rgba(233,220,192,0.4)", 1.8);
    if (done) {
      line(ctx, px - 6, 626, px - 2, 631, "#2c2110", 3);
      line(ctx, px - 2, 631, px + 7, 620, "#2c2110", 3);
    } else {
      text(ctx, "?", px, 627, "700 14px Georgia, serif", "rgba(233,220,192,0.55)");
    }
  }
  text(ctx, `${game.found.size} found · ${remaining()} remain`, 44, 660,
    "700 17px Georgia, serif", "#e9dcc0", "left");
  text(ctx, `mistakes ${game.mistakes} · hints ${game.hintsUsed} used`, 44, 684,
    "14.5px Georgia, serif", "#a99a7d", "left");

  // centre message line
  if (game.message && (game.frozen || t < game.messageUntil)) {
    text(ctx, game.message, 532, 632, "italic 18.5px Georgia, serif", "#f2e6cc");
  } else {
    text(ctx, "Click a difference in either picture.", 532, 632,
      "italic 17px Georgia, serif", "rgba(185,171,143,0.85)");
  }
  text(ctx, "Arrows + Enter · H hint · R restart · P pause · M mute", 532, 662,
    "13.5px Georgia, serif", "rgba(160,146,118,0.8)");

  // buttons
  for (const b of BUTTONS) {
    const hover = game.mouse.x >= b.x && game.mouse.x <= b.x + b.w &&
      game.mouse.y >= BUTTON_Y && game.mouse.y <= BUTTON_Y + BUTTON_H;
    const cooling = b.id === "hint" && t < game.hintCooldownUntil && !game.frozen;
    fillRR(ctx, b.x, BUTTON_Y, b.w, BUTTON_H, 12,
      hover ? "rgba(232,179,75,0.30)" : "rgba(233,220,192,0.10)");
    ctx.strokeStyle = hover ? "#e8b34b" : "rgba(233,220,192,0.35)";
    ctx.lineWidth = 1.6;
    rr(ctx, b.x, BUTTON_Y, b.w, BUTTON_H, 12);
    ctx.stroke();
    const label = b.id === "hint" ? `Hint (${game.hintsLeft})` : b.label;
    text(ctx, label, b.x + b.w / 2, BUTTON_Y + BUTTON_H / 2 + 1,
      "700 16.5px Georgia, serif", cooling ? "#8d7f66" : "#f2e6cc");
    if (cooling) {
      const frac = 1 - (game.hintCooldownUntil - t) / 8000;
      fillRR(ctx, b.x + 8, BUTTON_Y + BUTTON_H - 7, (b.w - 16) * frac, 3.4, 2, "#7fd1c0");
    }
  }
}

function drawCrosshairAndCursor() {
  if (game.mode !== "playing") return;
  const t = now();
  if (game.crosshair.shown) {
    const { x, y } = picOrigin(game.crosshair.side);
    const cx = x + game.crosshair.x;
    const cy = y + game.crosshair.y;
    const r = 26 + (game.frozen ? 0 : Math.sin(t / 240) * 2.4);
    ring(ctx, cx, cy, r, "rgba(255,252,244,0.9)", 5);
    ring(ctx, cx, cy, r, "#7fd1c0", 2.8);
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      line(ctx, cx + dx * (r + 3), cy + dy * (r + 3), cx + dx * (r + 13), cy + dy * (r + 13),
        "#7fd1c0", 3.4);
    }
    circ(ctx, cx, cy, 3, "#7fd1c0");
  } else if (game.mouse.side >= 0) {
    ring(ctx, game.mouse.x, game.mouse.y, 24, "rgba(255,252,244,0.55)", 4.4);
    ring(ctx, game.mouse.x, game.mouse.y, 24, "rgba(232,179,75,0.85)", 2.4);
    circ(ctx, game.mouse.x, game.mouse.y, 2.6, "rgba(232,179,75,0.9)");
  }
}

// ---- drawing: title / scene select -------------------------------------------
const CARD_W = 288;
const CARD_H = 356;
const CARD_Y = 196;
function cardX(i) {
  return 48 + i * (CARD_W + 24);
}

function drawStars(cx, cy, earned, scale = 1) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * 34 * scale;
    drawStarShape(x, cy, 14 * scale, i < earned ? "#e8b34b" : "rgba(233,220,192,0.22)");
  }
}

function drawStarShape(cx, cy, r, color) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
  }
  poly(ctx, pts, color);
}

function drawTitle() {
  ring(ctx, 522, 74, 30, "#e8b34b", 5);
  ring(ctx, 562, 74, 30, "#7fd1c0", 5);
  text(ctx, "DOUBLE EXPOSURE", W / 2, 138, "700 52px Georgia, serif", "#f2e6cc");
  text(ctx, "A spot-the-difference atelier — every scene printed twice, eight quiet alterations hiding in the second print.",
    W / 2, 172, "italic 17.5px Georgia, serif", "#c9b998");

  SCENES.forEach((s, i) => {
    const x = cardX(i);
    const hover = game.mouse.x >= x && game.mouse.x <= x + CARD_W &&
      game.mouse.y >= CARD_Y && game.mouse.y <= CARD_Y + CARD_H;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = hover ? 26 : 14;
    ctx.shadowOffsetY = 7;
    fillRR(ctx, x, CARD_Y, CARD_W, CARD_H, 14, hover ? "#332a47" : "#282038");
    ctx.restore();
    ctx.strokeStyle = hover ? "#e8b34b" : "rgba(232,179,75,0.35)";
    ctx.lineWidth = hover ? 2.4 : 1.6;
    rr(ctx, x, CARD_Y, CARD_W, CARD_H, 14);
    ctx.stroke();
    // scene thumbnail (the original print), gilt-framed
    fillRR(ctx, x + 13, CARD_Y + 13, CARD_W - 26, 222, 8, "#8a6a34");
    ctx.save();
    rr(ctx, x + 17, CARD_Y + 17, CARD_W - 34, 214, 6);
    ctx.clip();
    ctx.drawImage(thumb(i), x + 17, CARD_Y + 17, CARD_W - 34, 214);
    ctx.restore();
    text(ctx, `${i + 1}. ${s.name}`, x + CARD_W / 2, CARD_Y + 258, "700 19.5px Georgia, serif", "#f2e6cc");
    text(ctx, s.sub, x + CARD_W / 2, CARD_Y + 282, "italic 13.5px Georgia, serif", "#b9ab8f");
    text(ctx, `${s.diffs.length} differences · ${fmtTime(s.par)} on the clock`,
      x + CARD_W / 2, CARD_Y + 306, "14.5px Georgia, serif", "#d8c9a8");
    drawStars(x + CARD_W / 2, CARD_Y + 332, Math.max(game.stars[i], best.stars[i] || 0), 0.82);
    if (game.done[i]) {
      fillRR(ctx, x + CARD_W - 92, CARD_Y + 22, 72, 24, 12, "rgba(20,16,30,0.85)");
      text(ctx, "DONE", x + CARD_W - 56, CARD_Y + 35, "700 12.5px Georgia, serif", "#7fd1c0");
    }
  });

  text(ctx, "Click a scene, or press 1–4.  In a scene: click either picture · arrows + Enter · H hint · R restart · P pause · M mute",
    W / 2, 592, "15.5px Georgia, serif", "#c9b998");
  text(ctx, "A miss costs five seconds. Three hints per scene. Quick finds in a row build a combo.",
    W / 2, 620, "italic 15px Georgia, serif", "#a99a7d");
  if (game.score > 0) {
    text(ctx, `Session score ${game.score} · ${game.done.filter(Boolean).length} of 4 scenes complete`,
      W / 2, 656, "700 16.5px Georgia, serif", "#e8b34b");
  }
}

// ---- drawing: overlays ---------------------------------------------------------
function panel(w, h) {
  ctx.fillStyle = "rgba(12,9,20,0.62)";
  ctx.fillRect(0, 0, W, H);
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.65)";
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 10;
  fillRR(ctx, x, y, w, h, 20, "#282038");
  ctx.restore();
  ctx.strokeStyle = "rgba(232,179,75,0.6)";
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 20);
  ctx.stroke();
  return { x, y };
}

const overlayButtons = [];
function overlayButton(id, label, cx, cy, w = 196, primary = false) {
  const x = cx - w / 2;
  const y = cy - 24;
  const hover = game.mouse.x >= x && game.mouse.x <= x + w && game.mouse.y >= y && game.mouse.y <= y + 48;
  fillRR(ctx, x, y, w, 48, 14, primary ? (hover ? "#f0bc55" : "#e8a51c") : (hover ? "rgba(232,179,75,0.28)" : "rgba(233,220,192,0.10)"));
  if (!primary) {
    ctx.strokeStyle = hover ? "#e8b34b" : "rgba(233,220,192,0.4)";
    ctx.lineWidth = 1.6;
    rr(ctx, x, y, w, 48, 14);
    ctx.stroke();
  }
  text(ctx, label, cx, cy + 1, "700 18px Georgia, serif", primary ? "#2c2110" : "#f2e6cc");
  overlayButtons.push({ id, x, y, w, h: 48 });
}

function drawComplete() {
  const r = game.levelResult || { stars: 0, timeBonus: 0, total: game.levelScore };
  const allDone = game.done.every(Boolean);
  const { x, y } = panel(560, 424);
  const cx = W / 2;
  text(ctx, "SCENE COMPLETE", cx, y + 52, "700 34px Georgia, serif", "#f2e6cc");
  text(ctx, scene().name, cx, y + 88, "italic 18px Georgia, serif", "#c9b998");
  drawStars(cx, y + 140, r.stars, 1.7);
  const rows = [
    ["Differences found", `${scene().diffs.length} of ${scene().diffs.length}`],
    ["Time to spare", fmtTime(game.timeLeft)],
    ["Mistakes · hints used", `${game.mistakes} · ${game.hintsUsed}`],
    ["Time bonus", `+${r.timeBonus}`],
    ["Scene score", `${r.total}`],
    ["Session score", `${game.score}`],
  ];
  rows.forEach(([k, v], i) => {
    const ry = y + 186 + i * 28;
    text(ctx, k, x + 92, ry, "16.5px Georgia, serif", "#b9ab8f", "left");
    text(ctx, v, x + 468, ry, "700 17px Georgia, serif", "#f2e6cc", "right");
  });
  const by = y + 424 - 42;
  if (allDone) {
    overlayButton("finale", "Final rating", cx - 162, by, 176, true);
  } else {
    overlayButton("next", "Next scene", cx - 162, by, 176, true);
  }
  overlayButton("replay", "Replay", cx + 13, by, 150);
  overlayButton("scenes", "Scenes", cx + 175, by, 150);
}

function drawFailed() {
  const { y } = panel(540, 330);
  const cx = W / 2;
  text(ctx, "OUT OF TIME", cx, y + 58, "700 36px Georgia, serif", "#ff9a86");
  text(ctx, `${scene().name} still hides ${remaining()} difference${remaining() === 1 ? "" : "s"} — ringed in red behind this panel.`,
    cx, y + 104, "italic 16.5px Georgia, serif", "#c9b998");
  text(ctx, `You found ${game.found.size} of ${scene().diffs.length} with ${game.mistakes} mistake${game.mistakes === 1 ? "" : "s"}.`,
    cx, y + 140, "17px Georgia, serif", "#e9dcc0");
  text(ctx, "The prints are patient. Look again, slower.", cx, y + 176,
    "italic 16px Georgia, serif", "#a99a7d");
  const by = y + 330 - 52;
  overlayButton("retry", "Try again", cx - 116, by, 196, true);
  overlayButton("scenes", "Scenes", cx + 116, by, 196);
}

function drawPaused() {
  const { y } = panel(440, 300);
  const cx = W / 2;
  text(ctx, "PAUSED", cx, y + 62, "700 36px Georgia, serif", "#f2e6cc");
  text(ctx, `${scene().name} · ${remaining()} differences remain · ${fmtTime(game.timeLeft)} left`,
    cx, y + 108, "16.5px Georgia, serif", "#c9b998");
  overlayButton("resume", "Resume", cx, y + 168, 220, true);
  overlayButton("scenes", "Scenes", cx, y + 232, 220);
}

function drawFinale() {
  const { y } = panel(600, 440);
  const cx = W / 2;
  const totalStars = game.stars.reduce((a, b) => a + b, 0);
  const rating = totalStars >= 11 ? "Master of the Second Print"
    : totalStars >= 9 ? "Sharp-Eyed Printmaker"
    : totalStars >= 6 ? "Keen Apprentice"
    : "Patient Observer";
  text(ctx, "THE ATELIER SALUTES YOU", cx, y + 54, "700 32px Georgia, serif", "#f2e6cc");
  text(ctx, "All four scenes, every alteration found.", cx, y + 90,
    "italic 17px Georgia, serif", "#c9b998");
  drawStars(cx, y + 140, Math.round(totalStars / 4), 1.7);
  text(ctx, `${totalStars} of 12 stars`, cx, y + 184, "700 20px Georgia, serif", "#e8b34b");
  text(ctx, rating, cx, y + 220, "italic 700 24px Georgia, serif", "#7fd1c0");
  SCENES.forEach((s, i) => {
    const ry = y + 262 + i * 28;
    text(ctx, s.name, cx - 190, ry, "16px Georgia, serif", "#b9ab8f", "left");
    drawStars(cx + 150, ry, game.stars[i], 0.72);
  });
  text(ctx, `Session score ${game.score}`, cx, y + 384, "700 19px Georgia, serif", "#f2e6cc");
  const by = y + 440 - 40;
  overlayButton("again", "Play again", cx - 116, by, 196, true);
  overlayButton("scenes", "Scenes", cx + 116, by, 196);
}

// ---- frame ---------------------------------------------------------------------
function render() {
  overlayButtons.length = 0;
  drawBackdrop();
  if (game.mode === "title") {
    drawTitle();
    return;
  }
  drawHeader();
  drawPicture(0, picLeft);
  drawPicture(1, picRight);
  // centre divider ornament
  line(ctx, W / 2, PIC_Y + 30, W / 2, PIC_Y + PIC_H - 30, "rgba(232,179,75,0.35)", 2);
  circ(ctx, W / 2, PIC_Y + PIC_H / 2, 17, "#282038");
  ring(ctx, W / 2, PIC_Y + PIC_H / 2, 17, "rgba(232,179,75,0.7)", 2);
  text(ctx, "vs", W / 2, PIC_Y + PIC_H / 2 + 1, "italic 700 16px Georgia, serif", "#e8b34b");
  drawFooter();
  drawCrosshairAndCursor();
  if (game.mode === "complete") drawComplete();
  else if (game.mode === "failed") drawFailed();
  else if (game.mode === "paused") drawPaused();
  else if (game.mode === "finale") drawFinale();
}

let lastFrame = performance.now();
function frame(t) {
  const dt = Math.min(0.1, (t - lastFrame) / 1000);
  lastFrame = t;
  if (game.mode === "playing" && !game.frozen) {
    game.timeLeft -= dt;
    const whole = Math.ceil(game.timeLeft);
    if (whole !== game.lastTickSecond) {
      game.lastTickSecond = whole;
      if (whole <= 10 && whole > 0) sound.tick();
    }
    if (game.timeLeft <= 0) failLevel();
  }
  render();
  requestAnimationFrame(frame);
}

// ---- input -----------------------------------------------------------------------
function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

function sideAt(x, y) {
  if (y < PIC_Y || y > PIC_Y + PIC_H) return -1;
  if (x >= LEFT_X && x <= LEFT_X + PIC_W) return 0;
  if (x >= RIGHT_X && x <= RIGHT_X + PIC_W) return 1;
  return -1;
}

function pressButton(id) {
  sound.unlock();
  if (id === "hint") useHint();
  else if (id === "restart" || id === "retry" || id === "replay") restartLevel();
  else if (id === "pause") {
    if (game.mode === "playing") { game.mode = "paused"; sound.click(); }
  } else if (id === "resume") {
    if (game.mode === "paused") { game.mode = "playing"; sound.click(); }
  } else if (id === "scenes") {
    game.mode = "title";
    sound.click();
  } else if (id === "next") {
    const nextIndex = SCENES.findIndex((_, i) => !game.done[i]);
    startLevel(nextIndex >= 0 ? nextIndex : (game.level + 1) % SCENES.length);
    sound.click();
  } else if (id === "finale") {
    game.mode = "finale";
    sound.complete();
  } else if (id === "again") {
    game.done = [false, false, false, false];
    game.stars = [0, 0, 0, 0];
    game.score = 0;
    startLevel(0, false);
    sound.click();
  }
}

canvas.addEventListener("pointermove", (event) => {
  const p = toCanvas(event);
  game.mouse.x = p.x;
  game.mouse.y = p.y;
  game.mouse.side = sideAt(p.x, p.y);
  if (game.mouse.side >= 0) game.crosshair.shown = false;
});

canvas.addEventListener("pointerdown", (event) => {
  canvas.focus();
  sound.unlock();
  const p = toCanvas(event);
  game.mouse.x = p.x;
  game.mouse.y = p.y;

  if (game.mode === "title") {
    for (let i = 0; i < SCENES.length; i++) {
      const x = cardX(i);
      if (p.x >= x && p.x <= x + CARD_W && p.y >= CARD_Y && p.y <= CARD_Y + CARD_H) {
        startLevel(i);
        sound.click();
        return;
      }
    }
    return;
  }

  // overlay buttons first, then the footer row, then the pictures
  for (const b of overlayButtons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      pressButton(b.id);
      return;
    }
  }
  if (game.mode === "complete" || game.mode === "failed" ||
      game.mode === "paused" || game.mode === "finale") return;

  for (const b of BUTTONS) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= BUTTON_Y && p.y <= BUTTON_Y + BUTTON_H) {
      pressButton(b.id);
      return;
    }
  }
  const side = sideAt(p.x, p.y);
  if (side >= 0 && game.mode === "playing") {
    const origin = picOrigin(side);
    guess(side, p.x - origin.x, p.y - origin.y);
  }
});

window.addEventListener("keydown", (event) => {
  const key = event.key;
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(key)) event.preventDefault();
  sound.unlock();

  if (key === "m" || key === "M") {
    const muted = sound.toggleMute();
    say(muted ? "Sound off." : "Sound on.");
    return;
  }
  if (game.mode === "title") {
    const n = Number.parseInt(key, 10);
    if (n >= 1 && n <= SCENES.length) { startLevel(n - 1); sound.click(); }
    else if (key === "Enter" || key === " ") { startLevel(0); sound.click(); }
    return;
  }
  if (key === "Escape") { game.mode = "title"; return; }
  if (key === "p" || key === "P") {
    if (game.mode === "playing") game.mode = "paused";
    else if (game.mode === "paused") game.mode = "playing";
    return;
  }
  if (game.mode === "complete" && (key === "Enter" || key === " ")) {
    pressButton(game.done.every(Boolean) ? "finale" : "next");
    return;
  }
  if (game.mode === "failed" && (key === "Enter" || key === "r" || key === "R")) {
    restartLevel();
    return;
  }
  if (game.mode !== "playing") return;

  if (key === "h" || key === "H") { useHint(); return; }
  if (key === "r" || key === "R") { restartLevel(); return; }

  const step = event.shiftKey ? 40 : 15;
  const c = game.crosshair;
  const move = (dx, dy) => {
    c.shown = true;
    c.x += dx;
    c.y += dy;
    // crossing the gutter carries the crosshair into the other picture
    if (c.x > PIC_W + 24 && c.side === 0) { c.side = 1; c.x = 12; }
    if (c.x < -24 && c.side === 1) { c.side = 0; c.x = PIC_W - 12; }
    c.x = Math.max(8, Math.min(PIC_W - 8, c.x));
    c.y = Math.max(8, Math.min(PIC_H - 8, c.y));
  };
  if (key === "ArrowLeft" || key === "a" || key === "A") move(-step, 0);
  else if (key === "ArrowRight" || key === "d" || key === "D") move(step, 0);
  else if (key === "ArrowUp" || key === "w" || key === "W") move(0, -step);
  else if (key === "ArrowDown" || key === "s" || key === "S") move(0, step);
  else if (key === "Enter" || key === " ") {
    c.shown = true;
    guess(c.side, c.x, c.y);
  }
});

// ---- screenshot staging ----------------------------------------------------------
// Each shot drives the game's own start/find/hint machinery, then freezes
// the clock so the render is a true, reproducible frame of play.
function stageShot(name) {
  game.frozen = true;
  game.frozenNow = 100000;
  const findIds = (ids) => {
    for (const id of ids) {
      const d = scene().diffs.find((v) => v.id === id);
      if (d) guess(1, d.x, d.y);
    }
  };
  if (name === "title") {
    game.mode = "title";
    game.mouse.x = cardX(1) + CARD_W / 2;
    game.mouse.y = CARD_Y + 120;
  } else if (name === "harbor" || name === "play") {
    startLevel(1);
    game.timeLeft = 98;
    findIds(["sail", "buoy", "crates", "pierlamp"]);
    game.hintTarget = "gull";
    game.hintUntil = game.frozenNow + 1900;
    game.hintsLeft = 2;
    game.hintsUsed = 1;
    say("Four found — a hint rings the fifth. Three still hide.");
  } else if (name === "glasshouse") {
    startLevel(2);
    game.timeLeft = 121;
    findIds(["vent", "bigflower", "can"]);
    say("Three found — five still hiding in the green.");
  } else if (name === "complete" || name === "end") {
    startLevel(3);
    game.timeLeft = 74;
    game.mistakes = 1;
    game.hintsUsed = 1;
    game.hintsLeft = 2;
    findIds(scene().diffs.map((d) => d.id));
  } else {
    // cover (and the default): the studio, mid-hunt
    startLevel(0);
    game.timeLeft = 134;
    findIds(["painting", "lamp", "cat"]);
    say("Three found — five still hiding in the studio.");
  }
  game.mouse.x = -100;
  game.mouse.y = -100;
  game.mouse.side = -1;
  render();
}

if (shot) stageShot(shot);
else {
  game.mode = "title";
  // pre-render the first scene so header data is never empty
  picLeft = renderPicture(0, false);
  picRight = renderPicture(0, true);
  game.timeLeft = SCENES[0].par;
}
requestAnimationFrame(frame);

// A small read-only handle for automated play-testing: state snapshots and
// the on-canvas centres of every difference, so tests click real pixels.
window.DoubleExposure = {
  state() {
    return {
      mode: game.mode,
      level: game.level,
      scene: scene().id,
      found: [...game.found.keys()],
      remaining: remaining(),
      timeLeft: Math.round(game.timeLeft),
      score: game.score,
      mistakes: game.mistakes,
      hintsLeft: game.hintsLeft,
      hintTarget: game.hintTarget,
      stars: [...game.stars],
      done: [...game.done],
    };
  },
  startLevel(index) {
    startLevel(index);
  },
  diffPoints() {
    return scene().diffs.map((d) => ({
      id: d.id,
      label: d.label,
      found: game.found.has(d.id),
      left: { x: LEFT_X + d.x, y: PIC_Y + d.y },
      right: { x: RIGHT_X + d.x, y: PIC_Y + d.y },
    }));
  },
};
