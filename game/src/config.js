// EMBER DRIFT — tuning constants.
// One place for every number the game balances on, so a wave can be
// retuned here without touching the simulation or the drawing.
const EMBER_CONFIG = {
  width: 1280,
  height: 800,
  // The skiff.
  playerRadius: 18,
  playerThrust: 900,
  playerDrag: 0.86,
  playerMaxSpeed: 420,
  startLives: 3,
  invulnerableSeconds: 2.0,
  // Waves: each wave asks for more shards and throws faster rock.
  firstWaveShards: 6,
  extraShardsPerWave: 2,
  baseAsteroidSpeed: 70,
  asteroidSpeedPerWave: 16,
  baseAsteroidCount: 5,
  extraAsteroidsPerWave: 2,
  maxAsteroids: 26,
  asteroidRadiusMin: 16,
  asteroidRadiusMax: 46,
  // Shards: the ember you are here to salvage.
  shardRadius: 11,
  shardBaseValue: 10,
  shardValuePerWave: 5,
  maxShards: 7,
  // Risk pays: a rock that almost touches you feeds the combo.
  nearMissMargin: 52,
  nearMissBonus: 25,
  comboWindowSeconds: 4.0,
  comboMax: 8,
  // Feel.
  particleBurst: 26,
  shakeOnHit: 14,
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { EMBER_CONFIG };
}
