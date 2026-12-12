// Tiny WebAudio synth: soft paper-and-brass blips, no audio files needed.
let ctx = null;
let enabled = true;

export function setSound(on) { enabled = on; }
export function soundOn() { return enabled; }

function tone(freq, dur, type, gain, slideTo) {
  if (!enabled) return;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  play: () => tone(520, 0.12, 'triangle', 0.08, 760),
  hit: () => tone(190, 0.16, 'sawtooth', 0.07, 90),
  block: () => tone(320, 0.14, 'sine', 0.09, 240),
  hurt: () => tone(140, 0.22, 'sawtooth', 0.09, 70),
  draw: () => tone(880, 0.07, 'sine', 0.04, 1180),
  coin: () => { tone(990, 0.09, 'square', 0.035); setTimeout(() => tone(1320, 0.14, 'square', 0.035), 70); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.08), i * 110)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.08), i * 150)),
  click: () => tone(660, 0.06, 'sine', 0.045),
};
