// EMBER DRIFT — a tiny seeded random number generator.
// mulberry32: small, fast, deterministic. The same seed always deals the
// same field, which is what makes the screenshot states reproducible and
// lets the node smoke test replay an exact run.
function makeEmberRng(seed) {
  let a = seed >>> 0;
  return function nextEmberRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A number in [min, max) from a rng function.
function emberRange(rng, min, max) {
  return min + rng() * (max - min);
}

// A whole number in [min, max] from a rng function.
function emberInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

// Pick one entry of an array.
function emberPick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { makeEmberRng, emberRange, emberInt, emberPick };
}
