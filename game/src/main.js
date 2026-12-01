// EMBER DRIFT — game loop and state machine.
// Owns the canvas, the clock, the input and the sound; the simulation in
// world.js owns the rules. States: title, playing, paused, over.
function emberBoot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const input = attachEmberInput(canvas, makeEmberInput());
  const audio = makeEmberAudio();
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || 1) || 1;

  // Screenshot states jump straight to a fixed frame and render it.
  if (shot) {
    const world = buildEmberShot(shot, seed);
    drawEmberWorld(ctx, world);
    return { world, shot: true };
  }

  const world = createEmberWorld(seed);
  let last = performance.now();

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // The simulation advances its own clock while playing; the loop only
    // advances it on the title, pause and game-over screens, where the
    // blink and fade animations still need a ticking clock.
    if (world.status !== 'playing') world.time += dt;

    if (emberKeyPressed(input, 'm')) audio.muted = !audio.muted;
    if (emberKeyPressed(input, ' ')) emberAudioUnlock(audio);
    if (input.clicked) emberAudioUnlock(audio);

    if (world.status === 'title') {
      if (emberKeyPressed(input, ' ', 'enter') || input.clicked) {
        startEmberRun(world);
        emberSound(audio, 'start', 0);
      }
    } else if (world.status === 'playing') {
      if (emberKeyPressed(input, 'p', 'escape')) {
        world.status = 'paused';
      } else if (emberKeyPressed(input, 'r')) {
        startEmberRun(world);
        emberSound(audio, 'start', 0);
      } else {
        const steer = emberSteer(input, now);
        const events = stepEmberWorld(world, steer, dt);
        for (const e of events) emberSound(audio, e, world.combo);
        emberMusicTick(audio, dt);
      }
    } else if (world.status === 'paused') {
      if (emberKeyPressed(input, 'p', 'escape', ' ')) world.status = 'playing';
      else if (emberKeyPressed(input, 'r')) startEmberRun(world);
    } else if (world.status === 'over') {
      if (emberKeyPressed(input, 'r', ' ', 'enter') || input.clicked) {
        startEmberRun(world);
        emberSound(audio, 'start', 0);
      }
    }

    drawEmberWorld(ctx, world);
    emberEndFrame(input);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { world, shot: false };
}

if (typeof document !== 'undefined') {
  emberBoot();
}
