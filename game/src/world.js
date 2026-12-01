// EMBER DRIFT — the simulation: entities, waves, collisions, scoring.
// Pure logic: it reads a steering vector and a clock step, never the DOM,
// so the same file runs in the browser and in the node smoke test.
// A "world" is one run: the skiff, the rocks, the embers, the score.
function createEmberWorld(seed) {
  const rng = makeEmberRng(seed || 1);
  const world = {
    seed: seed || 1,
    rng,
    time: 0,
    status: 'title',
    score: 0,
    lives: EMBER_CONFIG.startLives,
    wave: 1,
    combo: 0,
    comboTimer: 0,
    shardsCollected: 0,
    shardsNeeded: EMBER_CONFIG.firstWaveShards,
    player: {
      x: EMBER_CONFIG.width / 2,
      y: EMBER_CONFIG.height / 2,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      invulnerable: 0,
      thrusting: false,
    },
    asteroids: [],
    shards: [],
    particles: [],
    texts: [],
    deathReason: '',
    lastHitReason: '',
    lastHitAt: -99,
    shake: 0,
    stats: { collected: 0, nearMisses: 0, hits: 0 },
  };
  scatterEmberField(world, 6, 5);
  return world;
}

// Fresh run: score, lives and wave reset, the field rebuilt.
function startEmberRun(world) {
  world.score = 0;
  world.lives = EMBER_CONFIG.startLives;
  world.wave = 1;
  world.combo = 0;
  world.comboTimer = 0;
  world.shardsCollected = 0;
  world.shardsNeeded = EMBER_CONFIG.firstWaveShards;
  world.player.x = EMBER_CONFIG.width / 2;
  world.player.y = EMBER_CONFIG.height / 2;
  world.player.vx = 0;
  world.player.vy = 0;
  world.player.angle = -Math.PI / 2;
  world.player.invulnerable = 0;
  world.asteroids = [];
  world.shards = [];
  world.particles = [];
  world.texts = [];
  world.deathReason = '';
  world.lastHitReason = '';
  world.status = 'playing';
  scatterEmberField(world, 5, 4);
}

// What one ember is worth right now: base value, richer in later waves,
// multiplied by the combo the pilot has built.
function emberShardValue(world) {
  const base = EMBER_CONFIG.shardBaseValue + (world.wave - 1) * EMBER_CONFIG.shardValuePerWave;
  return base * (1 + world.combo);
}

function emberWaveAsteroidTarget(world) {
  return Math.min(
    EMBER_CONFIG.maxAsteroids,
    EMBER_CONFIG.baseAsteroidCount + (world.wave - 1) * EMBER_CONFIG.extraAsteroidsPerWave,
  );
}

// A tumbling rock with a jagged, seeded outline.
function spawnEmberAsteroid(world, x, y, vx, vy, r) {
  const verts = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    verts.push(0.72 + world.rng() * 0.42);
  }
  world.asteroids.push({
    x, y, vx, vy,
    r: r || emberRange(world.rng, EMBER_CONFIG.asteroidRadiusMin, EMBER_CONFIG.asteroidRadiusMax),
    rot: world.rng() * Math.PI * 2,
    vr: emberRange(world.rng, -1.2, 1.2),
    verts,
    nearMissed: false,
    seed: world.rng(),
  });
}

// A rock drifting in from a random edge, aimed roughly across the field.
function spawnEmberEdgeAsteroid(world) {
  const cfg = EMBER_CONFIG;
  const speed = cfg.baseAsteroidSpeed + (world.wave - 1) * cfg.asteroidSpeedPerWave;
  const edge = emberInt(world.rng, 0, 3);
  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;
  if (edge === 0) { x = emberRange(world.rng, 0, cfg.width); y = -60; vy = emberRange(world.rng, speed * 0.5, speed); vx = emberRange(world.rng, -speed * 0.6, speed * 0.6); }
  if (edge === 1) { x = cfg.width + 60; y = emberRange(world.rng, 0, cfg.height); vx = -emberRange(world.rng, speed * 0.5, speed); vy = emberRange(world.rng, -speed * 0.6, speed * 0.6); }
  if (edge === 2) { x = emberRange(world.rng, 0, cfg.width); y = cfg.height + 60; vy = -emberRange(world.rng, speed * 0.5, speed); vx = emberRange(world.rng, -speed * 0.6, speed * 0.6); }
  if (edge === 3) { x = -60; y = emberRange(world.rng, 0, cfg.height); vx = emberRange(world.rng, speed * 0.5, speed); vy = emberRange(world.rng, -speed * 0.6, speed * 0.6); }
  spawnEmberAsteroid(world, x, y, vx, vy);
}

// A glowing ember shard, drifting slowly so it can be chased.
function spawnEmberShard(world, x, y) {
  const cfg = EMBER_CONFIG;
  world.shards.push({
    x: x !== undefined ? x : emberRange(world.rng, 60, cfg.width - 60),
    y: y !== undefined ? y : emberRange(world.rng, 90, cfg.height - 60),
    vx: emberRange(world.rng, -24, 24),
    vy: emberRange(world.rng, -24, 24),
    value: 0,
    pulse: world.rng() * Math.PI * 2,
  });
}

// Fill the field with a deterministic scatter (title screen, shots).
function scatterEmberField(world, rockCount, shardCount) {
  const cfg = EMBER_CONFIG;
  for (let i = 0; i < rockCount; i++) {
    spawnEmberAsteroid(
      world,
      emberRange(world.rng, 60, cfg.width - 60),
      emberRange(world.rng, 90, cfg.height - 60),
      emberRange(world.rng, -50, 50),
      emberRange(world.rng, -50, 50),
    );
  }
  for (let i = 0; i < shardCount; i++) spawnEmberShard(world);
}

function emberBurst(world, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = world.rng() * Math.PI * 2;
    const s = emberRange(world.rng, speed * 0.2, speed);
    world.particles.push({
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: emberRange(world.rng, 0.3, 0.8),
      maxLife: 0.8,
      color,
      size: emberRange(world.rng, 2, 5),
    });
  }
}

function emberFloatText(world, x, y, text, color) {
  world.texts.push({ x, y, vy: -46, life: 1.1, maxLife: 1.1, text, color, size: 18 });
}

function emberCollectShard(world, shard) {
  const value = emberShardValue(world);
  world.score += value;
  world.combo = Math.min(world.combo + 1, EMBER_CONFIG.comboMax);
  world.comboTimer = EMBER_CONFIG.comboWindowSeconds;
  world.shardsCollected += 1;
  world.stats.collected += 1;
  emberBurst(world, shard.x, shard.y, '#ffb347', 12, 160);
  emberFloatText(world, shard.x, shard.y - 14, '+' + value, '#ffd27a');
  const events = ['collect'];
  if (world.shardsCollected >= world.shardsNeeded) {
    world.wave += 1;
    world.shardsCollected = 0;
    world.shardsNeeded = EMBER_CONFIG.firstWaveShards + (world.wave - 1) * EMBER_CONFIG.extraShardsPerWave;
    world.score += 100 * world.wave;
    emberFloatText(world, EMBER_CONFIG.width / 2, 200, 'WAVE ' + world.wave + ' — FIELD DENSER', '#7ae0ff');
    events.push('wave');
  }
  return events;
}

function emberHitAsteroid(world, rock) {
  const big = rock.r >= 34;
  world.stats.hits += 1;
  world.lives -= 1;
  world.combo = 0;
  world.comboTimer = 0;
  world.shake = EMBER_CONFIG.shakeOnHit;
  world.player.invulnerable = EMBER_CONFIG.invulnerableSeconds;
  world.player.vx = 0;
  world.player.vy = 0;
  emberBurst(world, world.player.x, world.player.y, '#ff5a4e', EMBER_CONFIG.particleBurst, 320);
  const reason = big
    ? 'HULL BREACH — crushed by a rogue boulder'
    : 'HULL BREACH — clipped by a fast shard-rock';
  world.lastHitReason = reason;
  world.lastHitAt = world.time;
  if (world.lives <= 0) {
    world.lives = 0;
    world.status = 'over';
    world.deathReason = reason;
    return ['hit', 'over'];
  }
  return ['hit'];
}

// One simulation step. `steer` is {x, y, mouse} from input.js: a unit
// thrust direction, or a mouse point to chase. Returns sound events.
function stepEmberWorld(world, steer, dt) {
  const cfg = EMBER_CONFIG;
  const events = [];
  if (world.status !== 'playing') return events;
  world.time += dt;
  const p = world.player;

  // Steering: keyboard thrust, or chase the mouse point.
  if (steer && steer.mouse) {
    const dx = steer.x - p.x;
    const dy = steer.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d > 6) {
      const pull = Math.min(1, d / 120);
      p.vx += (dx / d) * cfg.playerThrust * pull * dt;
      p.vy += (dy / d) * cfg.playerThrust * pull * dt;
      p.angle = Math.atan2(dy, dx);
      p.thrusting = true;
    } else {
      p.thrusting = false;
    }
  } else if (steer && (steer.x !== 0 || steer.y !== 0)) {
    p.vx += steer.x * cfg.playerThrust * dt;
    p.vy += steer.y * cfg.playerThrust * dt;
    p.angle = Math.atan2(steer.y, steer.x);
    p.thrusting = true;
  } else {
    p.thrusting = false;
  }
  p.vx *= Math.pow(cfg.playerDrag, dt * 60);
  p.vy *= Math.pow(cfg.playerDrag, dt * 60);
  const speed = Math.hypot(p.vx, p.vy);
  if (speed > cfg.playerMaxSpeed) {
    p.vx = (p.vx / speed) * cfg.playerMaxSpeed;
    p.vy = (p.vy / speed) * cfg.playerMaxSpeed;
  }
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  if (p.x < 30) { p.x = 30; p.vx = Math.abs(p.vx) * 0.5; }
  if (p.x > cfg.width - 30) { p.x = cfg.width - 30; p.vx = -Math.abs(p.vx) * 0.5; }
  if (p.y < 70) { p.y = 70; p.vy = Math.abs(p.vy) * 0.5; }
  if (p.y > cfg.height - 30) { p.y = cfg.height - 30; p.vy = -Math.abs(p.vy) * 0.5; }
  if (p.invulnerable > 0) p.invulnerable -= dt;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 30);

  // The combo only lives while you keep risking it.
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.combo = 0;
  }

  // Keep the field stocked: rocks to the wave target, embers to the cap.
  while (world.asteroids.length < emberWaveAsteroidTarget(world)) {
    spawnEmberEdgeAsteroid(world);
  }
  while (world.shards.length < Math.min(EMBER_CONFIG.maxShards, 3 + world.wave)) {
    spawnEmberShard(world);
  }

  // Rocks drift and tumble; far ones wrap back in from the other side.
  for (const rock of world.asteroids) {
    rock.x += rock.vx * dt;
    rock.y += rock.vy * dt;
    rock.rot += rock.vr * dt;
    if (rock.x < -90) rock.x = cfg.width + 80;
    if (rock.x > cfg.width + 90) rock.x = -80;
    if (rock.y < -90) rock.y = cfg.height + 80;
    if (rock.y > cfg.height + 90) rock.y = -80;
  }
  for (const shard of world.shards) {
    shard.x += shard.vx * dt;
    shard.y += shard.vy * dt;
    shard.pulse += dt * 4;
    if (shard.x < 20 || shard.x > cfg.width - 20) shard.vx *= -1;
    if (shard.y < 80 || shard.y > cfg.height - 20) shard.vy *= -1;
  }

  // Collect embers.
  for (let i = world.shards.length - 1; i >= 0; i--) {
    const shard = world.shards[i];
    const d = Math.hypot(shard.x - p.x, shard.y - p.y);
    if (d < cfg.playerRadius + cfg.shardRadius + 6) {
      world.shards.splice(i, 1);
      events.push(...emberCollectShard(world, shard));
    }
  }

  // Rocks: a graze feeds the combo, a hit costs a life.
  if (p.invulnerable <= 0) {
    for (let i = world.asteroids.length - 1; i >= 0; i--) {
      const rock = world.asteroids[i];
      const d = Math.hypot(rock.x - p.x, rock.y - p.y);
      if (d < rock.r + cfg.playerRadius - 4) {
        world.asteroids.splice(i, 1);
        events.push(...emberHitAsteroid(world, rock));
        if (world.status !== 'playing') break;
      } else if (!rock.nearMissed && d < rock.r + cfg.playerRadius + cfg.nearMissMargin) {
        rock.nearMissed = true;
        world.stats.nearMisses += 1;
        world.combo = Math.min(world.combo + 1, cfg.comboMax);
        world.comboTimer = cfg.comboWindowSeconds;
        const bonus = cfg.nearMissBonus * (1 + world.combo);
        world.score += bonus;
        emberFloatText(world, p.x, p.y - 30, 'NEAR MISS +' + bonus, '#7ae0ff');
        events.push('nearMiss');
      }
    }
  }

  // Particles and floating scores fade out.
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const pt = world.particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.life -= dt;
    if (pt.life <= 0) world.particles.splice(i, 1);
  }
  for (let i = world.texts.length - 1; i >= 0; i--) {
    const t = world.texts[i];
    t.y += t.vy * dt;
    t.life -= dt;
    if (t.life <= 0) world.texts.splice(i, 1);
  }
  return events;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    createEmberWorld,
    startEmberRun,
    emberShardValue,
    emberWaveAsteroidTarget,
    spawnEmberAsteroid,
    spawnEmberEdgeAsteroid,
    spawnEmberShard,
    scatterEmberField,
    stepEmberWorld,
  };
}
