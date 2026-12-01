// EMBER DRIFT — canvas drawing: field, skiff, HUD, screens.
// Everything on one 1280x800 canvas. The HUD is drawn every frame so a
// screenshot always shows score, lives and wave at a glance.
function emberDrawBackground(ctx, world) {
  const cfg = EMBER_CONFIG;
  const grad = ctx.createLinearGradient(0, 0, 0, cfg.height);
  grad.addColorStop(0, '#0b1030');
  grad.addColorStop(0.55, '#141038');
  grad.addColorStop(1, '#2a0f2e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, cfg.width, cfg.height);
  // A fixed starfield, seeded once per world so shots are stable.
  const starRng = makeEmberRng(world.seed * 7919 + 13);
  for (let i = 0; i < 130; i++) {
    const x = starRng() * cfg.width;
    const y = starRng() * cfg.height;
    const s = starRng();
    ctx.globalAlpha = 0.25 + s * 0.65;
    ctx.fillStyle = s > 0.85 ? '#ffd27a' : '#cfe4ff';
    ctx.fillRect(x, y, s > 0.9 ? 3 : 2, s > 0.9 ? 3 : 2);
  }
  ctx.globalAlpha = 1;
  // A dim ember nebula low on the field, to keep the eye on the action.
  const neb = ctx.createRadialGradient(960, 640, 40, 960, 640, 420);
  neb.addColorStop(0, 'rgba(255,120,40,0.16)');
  neb.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = neb;
  ctx.fillRect(540, 220, 840, 580);
}

function emberDrawShard(ctx, shard) {
  const glow = 0.75 + Math.sin(shard.pulse) * 0.25;
  ctx.save();
  ctx.translate(shard.x, shard.y);
  ctx.rotate(Math.PI / 4);
  ctx.globalAlpha = glow;
  ctx.shadowColor = '#ffb347';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#ffb347';
  const r = EMBER_CONFIG.shardRadius;
  ctx.fillRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4);
  ctx.fillStyle = '#ffe9b0';
  ctx.fillRect(-r * 0.35, -r * 0.35, r * 0.7, r * 0.7);
  ctx.restore();
  ctx.globalAlpha = 1;
}

function emberDrawAsteroid(ctx, rock) {
  ctx.save();
  ctx.translate(rock.x, rock.y);
  ctx.rotate(rock.rot);
  ctx.beginPath();
  for (let i = 0; i < rock.verts.length; i++) {
    const a = (i / rock.verts.length) * Math.PI * 2;
    const r = rock.r * rock.verts[i];
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = '#4a3b52';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#8a6f9e';
  ctx.stroke();
  // Craters, placed by the rock's own seed so each rock keeps its face.
  const craterRng = makeEmberRng(Math.floor(rock.seed * 100000) + 7);
  ctx.fillStyle = 'rgba(20,12,28,0.55)';
  for (let i = 0; i < 3; i++) {
    const a = craterRng() * Math.PI * 2;
    const d = craterRng() * rock.r * 0.45;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * d, Math.sin(a) * d, rock.r * 0.18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function emberDrawPlayer(ctx, world) {
  const p = world.player;
  const blink = p.invulnerable > 0 && Math.floor(world.time * 12) % 2 === 0;
  if (blink) return;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  if (p.thrusting) {
    ctx.fillStyle = '#ff9a3d';
    ctx.shadowColor = '#ff7a1a';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(-16, 7);
    ctx.lineTo(-30 - Math.random() * 10, 0);
    ctx.lineTo(-16, -7);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  // The salvage skiff: a dart hull, amber canopy, twin scoops.
  ctx.fillStyle = '#2ec4e6';
  ctx.strokeStyle = '#d9f6ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.lineTo(-14, -13);
  ctx.lineTo(-8, 0);
  ctx.lineTo(-14, 13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(6, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function emberDrawParticles(ctx, world) {
  for (const pt of world.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;
}

function emberDrawTexts(ctx, world) {
  ctx.textAlign = 'center';
  for (const t of world.texts) {
    ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
    ctx.font = 'bold ' + t.size + 'px monospace';
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.globalAlpha = 1;
}

// The HUD: score dead top-center, lives top-left, wave top-right, and
// the combo meter under the score while it lives.
function emberDrawHud(ctx, world) {
  const cfg = EMBER_CONFIG;
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px monospace';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('SCORE ' + world.score, cfg.width / 2, 44);
  if (world.combo > 0) {
    ctx.font = 'bold 20px monospace';
    ctx.fillStyle = '#7ae0ff';
    ctx.fillText('COMBO x' + (1 + world.combo) + ' — graze rocks to keep it', cfg.width / 2, 72);
  }
  ctx.textAlign = 'left';
  ctx.font = 'bold 24px monospace';
  ctx.fillStyle = '#ff8a7a';
  let hearts = '';
  for (let i = 0; i < world.lives; i++) hearts += '♥ ';
  ctx.fillText(hearts + 'LIVES ' + world.lives, 24, 44);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd27a';
  ctx.fillText('WAVE ' + world.wave + '  ·  EMBERS ' + world.shardsCollected + '/' + world.shardsNeeded, cfg.width - 24, 44);
  ctx.textAlign = 'left';
  ctx.font = '16px monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillText('WASD / arrows or mouse · P pause · R restart · M mute', 24, cfg.height - 18);
}

function emberDrawTitle(ctx, world) {
  const cfg = EMBER_CONFIG;
  ctx.fillStyle = 'rgba(5,6,20,0.62)';
  ctx.fillRect(0, 0, cfg.width, cfg.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 84px monospace';
  ctx.fillText('EMBER DRIFT', cfg.width / 2, 250);
  ctx.fillStyle = '#7ae0ff';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('Salvage the embers. Graze the rocks. Do not kiss them.', cfg.width / 2, 300);
  ctx.fillStyle = '#ffffff';
  ctx.font = '22px monospace';
  ctx.fillText('Collect embers to raise the wave. Near misses build your combo.', cfg.width / 2, 350);
  ctx.fillText('A rock costs one of your 3 lives — and resets the combo.', cfg.width / 2, 382);
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 26px monospace';
  const blink = Math.floor(world.time * 2) % 2 === 0;
  if (blink) ctx.fillText('PRESS SPACE OR CLICK TO LAUNCH', cfg.width / 2, 460);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '20px monospace';
  ctx.fillText('Steer: WASD / arrow keys, or hold the mouse · P pause · R restart', cfg.width / 2, 510);
}

function emberDrawPaused(ctx, world) {
  const cfg = EMBER_CONFIG;
  ctx.fillStyle = 'rgba(5,6,20,0.6)';
  ctx.fillRect(0, 0, cfg.width, cfg.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 56px monospace';
  ctx.fillText('PAUSED', cfg.width / 2, cfg.height / 2 - 10);
  ctx.font = '22px monospace';
  ctx.fillText('Press P to keep drifting', cfg.width / 2, cfg.height / 2 + 36);
}

function emberDrawGameOver(ctx, world) {
  const cfg = EMBER_CONFIG;
  ctx.fillStyle = 'rgba(10,4,10,0.72)';
  ctx.fillRect(0, 0, cfg.width, cfg.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff5a4e';
  ctx.font = 'bold 64px monospace';
  ctx.fillText('GAME OVER', cfg.width / 2, 250);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px monospace';
  ctx.fillText('FINAL SCORE ' + world.score, cfg.width / 2, 330);
  ctx.fillStyle = '#ffd27a';
  ctx.font = '24px monospace';
  ctx.fillText('WAVE ' + world.wave + '  ·  EMBERS SALVAGED ' + world.stats.collected + '  ·  NEAR MISSES ' + world.stats.nearMisses, cfg.width / 2, 380);
  ctx.fillStyle = '#ff9a8a';
  ctx.font = '22px monospace';
  ctx.fillText(world.deathReason || 'The field claimed another skiff.', cfg.width / 2, 430);
  ctx.fillStyle = '#7ae0ff';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('PRESS R OR CLICK TO FLY AGAIN', cfg.width / 2, 500);
}

// One full frame: field, entities, HUD, then the state overlay.
function drawEmberWorld(ctx, world) {
  const cfg = EMBER_CONFIG;
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }
  emberDrawBackground(ctx, world);
  for (const shard of world.shards) emberDrawShard(ctx, shard);
  for (const rock of world.asteroids) emberDrawAsteroid(ctx, rock);
  emberDrawParticles(ctx, world);
  if (world.status !== 'over') emberDrawPlayer(ctx, world);
  emberDrawTexts(ctx, world);
  ctx.restore();
  emberDrawHud(ctx, world);
  if (world.status === 'title') emberDrawTitle(ctx, world);
  if (world.status === 'paused') emberDrawPaused(ctx, world);
  if (world.status === 'over') emberDrawGameOver(ctx, world);
  // A fresh hit flashes its reason under the HUD for a couple of seconds.
  if (world.status === 'playing' && world.time - world.lastHitAt < 2.5 && world.lastHitReason) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff9a8a';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(world.lastHitReason + ' — 1 LIFE LOST', cfg.width / 2, 110);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { drawEmberWorld, emberDrawHud };
}
