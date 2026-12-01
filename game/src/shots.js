// EMBER DRIFT — deterministic screenshot states.
// ?shot=start|play|wave|end&seed=1 jumps straight to a fixed frame with
// no input needed, so each screenshot shows the game at its best and
// most complete. The same seed always deals the same frame.
function buildEmberShot(kind, seed) {
  const world = createEmberWorld(seed || 1);
  const cfg = EMBER_CONFIG;

  if (kind === 'start') {
    // Title screen with the field alive behind it.
    world.status = 'title';
    world.score = 0;
    world.lives = cfg.startLives;
    world.wave = 1;
    world.time = 1.2;
    scatterEmberField(world, 4, 4);
    return world;
  }

  if (kind === 'play') {
    // Mid-action in wave 2: score, lives and wave all on the HUD,
    // a combo running, rocks closing in, embers to chase.
    startEmberRun(world);
    world.wave = 2;
    world.score = 1250;
    world.lives = 3;
    world.combo = 3;
    world.comboTimer = 3.0;
    world.shardsCollected = 4;
    world.shardsNeeded = 8;
    world.stats.collected = 9;
    world.stats.nearMisses = 5;
    world.player.x = 560;
    world.player.y = 430;
    world.player.angle = -0.4;
    world.asteroids = [];
    world.shards = [];
    scatterEmberField(world, 9, 6);
    spawnEmberAsteroid(world, 700, 380, -40, 20, 30);
    spawnEmberAsteroid(world, 480, 520, 30, -25, 24);
    spawnEmberShard(world, 640, 330);
    spawnEmberShard(world, 760, 520);
    emberFloatText(world, 640, 300, '+150', '#ffd27a');
    return world;
  }

  if (kind === 'wave') {
    // A later wave at full tilt: dense rocks, a hot combo, embers
    // scattered through the danger.
    startEmberRun(world);
    world.wave = 5;
    world.score = 8420;
    world.lives = 2;
    world.combo = 7;
    world.comboTimer = 3.5;
    world.shardsCollected = 9;
    world.shardsNeeded = 14;
    world.stats.collected = 41;
    world.stats.nearMisses = 23;
    world.player.x = 620;
    world.player.y = 460;
    world.player.angle = 0.5;
    world.player.thrusting = true;
    world.asteroids = [];
    world.shards = [];
    scatterEmberField(world, 15, 6);
    spawnEmberAsteroid(world, 700, 400, -60, 10, 38);
    spawnEmberAsteroid(world, 540, 560, 40, -30, 26);
    spawnEmberShard(world, 700, 300);
    spawnEmberShard(world, 820, 560);
    emberFloatText(world, 620, 400, 'NEAR MISS +200', '#7ae0ff');
    return world;
  }

  // end: the game-over screen, final score front and center.
  startEmberRun(world);
  world.wave = 6;
  world.score = 9130;
  world.lives = 0;
  world.stats.collected = 52;
  world.stats.nearMisses = 31;
  world.deathReason = 'HULL BREACH — crushed by a rogue boulder';
  world.status = 'over';
  world.asteroids = [];
  world.shards = [];
  scatterEmberField(world, 8, 3);
  spawnEmberAsteroid(world, 640, 400, -20, 10, 44);
  return world;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { buildEmberShot };
}
