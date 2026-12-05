let audioCtx = null;
let enabled = true;

export function setSoundEnabled(value) {
  enabled = Boolean(value);
  return enabled;
}

export function isSoundEnabled() {
  return enabled;
}

export function beep(freq = 440, duration = 0.08, type = 'sine', vol = 0.04, delay = 0) {
  if (!enabled) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const startAt = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, startAt);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(startAt);
    osc.stop(startAt + duration);
  } catch {}
}

export function playFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    beep(n, 0.18, 'triangle', 0.05, idx * 0.08);
  });
}

export function playTargetChime(combo = 1) {
  const base = 720 + Math.min(4, combo - 1) * 110;
  beep(base, 0.14, 'triangle', 0.07);
}
