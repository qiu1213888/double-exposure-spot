// Double Exposure — hand-in program (Node 22, standard library only).
//
// The game itself is the static site under game/ (index.html plus ES
// modules, no build step, no network). This program's only job is to
// deliver it: copy game/ and screenshots/ beside this file into the
// output directory (/output in the grader, MAKEFUN_OUTPUT_DIR locally)
// and write dossier.json there with the vendored make.fun library, so
// the judge receives the screenshots and an outline of the source.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The copy is verbatim and the dossier builder is deterministic, so two
// runs over the same repository produce byte-identical output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

if (!existsSync(join(here, "game", "index.html"))) {
  console.error("main.ts: game/index.html is missing beside main.ts; nothing to hand in.");
  process.exit(1);
}
if (!existsSync(join(here, "screenshots"))) {
  console.error("main.ts: screenshots/ is missing beside main.ts; the entry needs 3 or 4 screenshots.");
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });

// Caps mirror the scorer's limits: at most 4 screenshots of 256 KiB, a
// bounded game/ tree, and a dossier text budget the source fits inside.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, "dossier.json"), dossier);
  console.log(`Double Exposure handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) in ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    console.error("Fix the named file, then run again locally before submitting.");
    process.exit(1);
  }
  throw err;
}
