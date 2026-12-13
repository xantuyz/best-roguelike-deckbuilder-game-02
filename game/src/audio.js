// Synthesised sound: no audio files, one lazily-created AudioContext
// after the first user gesture, a mute toggle on M.
let ctx = null;
let muted = false;
function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensure();
  if (!ac || muted) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export const sfx = {
  card() { tone(520, 0.12, 'triangle', 0.08, 880); },
  hit() { tone(140, 0.18, 'sawtooth', 0.14, 60); tone(720, 0.06, 'square', 0.05); },
  block() { tone(340, 0.1, 'square', 0.07, 240); },
  hurt() { tone(190, 0.22, 'sawtooth', 0.13, 90); },
  coin() { tone(880, 0.09, 'sine', 0.09); tone(1320, 0.14, 'sine', 0.09, null, 0.07); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'sine', 0.08, null, i * 0.08)); },
  win() { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.24, 'triangle', 0.1, null, i * 0.11)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, null, i * 0.16)); },
  click() { tone(660, 0.05, 'triangle', 0.05); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
let musicTimer = null;
export function startMusic() {
  if (musicTimer) return;
  const notes = [220, 261.6, 329.6, 392, 440, 523.3];
  let step = 0;
  musicTimer = setInterval(() => {
    if (muted || !ctx) return;
    tone(notes[step % notes.length] / 2, 1.6, 'sine', 0.025);
    if (step % 2 === 0) tone(notes[(step * 2 + 1) % notes.length], 0.7, 'triangle', 0.018);
    step += 1;
  }, 1400);
}
