let ctx: AudioContext | null = null;

function audio() {
  if (typeof window === 'undefined') return null;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function note(freq: number, at: number, dur: number, type: OscillatorType, vol: number) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime + at;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** a quick blip; tone 0..1 maps to pitch */
export function blip(tone: number, silly = false) {
  note(180 + tone * 820, 0, 0.07, silly ? 'square' : 'triangle', silly ? 0.025 : 0.05);
}

export function fanfare() {
  [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.09, 0.25, 'triangle', 0.07));
  note(1319, 0.38, 0.5, 'triangle', 0.06);
}
