// EMBER DRIFT — synthesized sound, no audio files.
// Every effect is an oscillator or a burst of filtered noise built in
// WebAudio, and the little bass arpeggio underneath is scheduled the
// same way. Nothing is fetched, nothing is decoded.
function makeEmberAudio() {
  return {
    context: null,
    master: null,
    musicTimer: 0,
    musicStep: 0,
    muted: false,
  };
}

// Browsers only let sound start after a gesture; call this from the
// first key or click and it quietly does nothing before then.
function emberAudioUnlock(audio) {
  if (audio.context) {
    if (audio.context.state === 'suspended') audio.context.resume();
    return;
  }
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    audio.context = new Ctor();
    audio.master = audio.context.createGain();
    audio.master.gain.value = 0.35;
    audio.master.connect(audio.context.destination);
  } catch {
    audio.context = null;
  }
}

function emberTone(audio, freq, dur, type, vol, slideTo) {
  if (!audio.context || !audio.master || audio.muted) return;
  const now = audio.context.currentTime;
  const osc = audio.context.createOscillator();
  const gain = audio.context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  osc.connect(gain);
  gain.connect(audio.master);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

function emberNoise(audio, dur, vol, lowFreq) {
  if (!audio.context || !audio.master || audio.muted) return;
  const now = audio.context.currentTime;
  const len = Math.max(1, Math.floor(audio.context.sampleRate * dur));
  const buffer = audio.context.createBuffer(1, len, audio.context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = audio.context.createBufferSource();
  src.buffer = buffer;
  const filter = audio.context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowFreq;
  const gain = audio.context.createGain();
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(audio.master);
  src.start(now);
}

// One named effect each, so the simulation says what happened and this
// file decides what it sounds like.
function emberSound(audio, name, combo) {
  if (!audio.context) return;
  if (name === 'collect') {
    const base = 520 + Math.min(combo || 0, 8) * 40;
    emberTone(audio, base, 0.12, 'sine', 0.25, base * 1.5);
    emberTone(audio, base * 2, 0.08, 'triangle', 0.12, base * 2);
  } else if (name === 'nearMiss') {
    emberNoise(audio, 0.18, 0.2, 3200);
    emberTone(audio, 880, 0.1, 'sine', 0.14, 1320);
  } else if (name === 'hit') {
    emberNoise(audio, 0.5, 0.5, 900);
    emberTone(audio, 160, 0.4, 'sawtooth', 0.3, 40);
  } else if (name === 'wave') {
    emberTone(audio, 392, 0.14, 'triangle', 0.22);
    setTimeout(() => emberTone(audio, 523, 0.14, 'triangle', 0.22), 110);
    setTimeout(() => emberTone(audio, 659, 0.2, 'triangle', 0.22), 220);
  } else if (name === 'start') {
    emberTone(audio, 262, 0.12, 'triangle', 0.2, 392);
    setTimeout(() => emberTone(audio, 523, 0.18, 'triangle', 0.2), 100);
  } else if (name === 'over') {
    emberTone(audio, 330, 0.5, 'sawtooth', 0.2, 55);
    emberTone(audio, 220, 0.7, 'triangle', 0.18, 55);
  }
}

// A slow bass arpeggio, one note per call, driven by the main loop.
function emberMusicTick(audio, dt) {
  if (!audio.context || audio.muted) return;
  audio.musicTimer -= dt;
  if (audio.musicTimer > 0) return;
  audio.musicTimer = 0.42;
  const line = [55, 0, 65.41, 0, 49, 0, 58.27, 73.42];
  const freq = line[audio.musicStep % line.length];
  audio.musicStep += 1;
  if (freq) emberTone(audio, freq, 0.4, 'triangle', 0.07);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    makeEmberAudio,
    emberAudioUnlock,
    emberSound,
    emberMusicTick,
  };
}
