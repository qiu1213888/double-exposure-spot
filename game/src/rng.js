// Deterministic randomness for Double Exposure.
//
// The ?seed= parameter must reproduce a run exactly (same decorative
// speckles, same hint order), so nothing in the game calls Math.random().
// This is a small mulberry32 generator: fast, seedable, and good enough
// for scattering stars, leaves and paper grain.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A fresh generator per picture per scene: the left and right pictures of a
// pair MUST receive identical decorative scatter, otherwise every grain
// speckle would look like a difference. Deriving the stream from
// (seed, sceneIndex) and replaying it for both sides guarantees that.
export function sceneRng(seed, sceneIndex) {
  return makeRng((seed * 2654435761 + (sceneIndex + 1) * 40503) >>> 0);
}

// Inclusive float in [lo, hi).
export function range(rng, lo, hi) {
  return lo + rng() * (hi - lo);
}

// Inclusive integer in [lo, hi].
export function intRange(rng, lo, hi) {
  return lo + Math.floor(rng() * (hi - lo + 1));
}

// Pick one element; used for hint target choice so hints are seeded too.
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length) % list.length];
}
