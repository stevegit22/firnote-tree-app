// Gentle Web Audio music-box synthesizer — zero external audio assets required.

let audioCtx: AudioContext | null = null;
let musicTimer: number | null = null;
let musicPlaying = false;
let stepIndex = 0;

// Soft winter celesta melody inspired by a classic holiday music box (MIDI frequencies in Hz)
const MUSIC_BOX_NOTES: Array<{ freq: number; dur: number }> = [
  { freq: 392.0, dur: 0.75 }, // G4
  { freq: 440.0, dur: 0.35 }, // A4
  { freq: 392.0, dur: 0.5 }, // G4
  { freq: 329.63, dur: 1.0 }, // E4
  { freq: 392.0, dur: 0.75 }, // G4
  { freq: 440.0, dur: 0.35 }, // A4
  { freq: 392.0, dur: 0.5 }, // G4
  { freq: 329.63, dur: 1.0 }, // E4
  { freq: 587.33, dur: 0.8 }, // D5
  { freq: 587.33, dur: 0.5 }, // D5
  { freq: 493.88, dur: 1.0 }, // B4
  { freq: 523.25, dur: 0.8 }, // C5
  { freq: 523.25, dur: 0.5 }, // C5
  { freq: 392.0, dur: 1.0 }, // G4
  { freq: 440.0, dur: 0.75 }, // A4
  { freq: 440.0, dur: 0.4 }, // A4
  { freq: 523.25, dur: 0.7 }, // C5
  { freq: 493.88, dur: 0.4 }, // B4
  { freq: 440.0, dur: 0.5 }, // A4
  { freq: 392.0, dur: 0.85 }, // G4
  { freq: 440.0, dur: 0.35 }, // A4
  { freq: 392.0, dur: 0.5 }, // G4
  { freq: 329.63, dur: 1.2 }, // E4
];

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playBellTone(freq: number, duration: number, volume = 0.045, delay = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime + delay;

  const osc = ctx.createOscillator();
  const overtone = ctx.createOscillator();
  const gain = ctx.createGain();
  const overGain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  overtone.type = 'triangle';
  overtone.frequency.setValueAtTime(freq * 2, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.25, duration * 1.4));

  overGain.gain.setValueAtTime(0.0001, now);
  overGain.gain.exponentialRampToValueAtTime(volume * 0.22, now + 0.015);
  overGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.18, duration * 0.7));

  osc.connect(gain);
  overtone.connect(overGain);
  overGain.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  overtone.start(now);
  osc.stop(now + Math.max(0.3, duration * 1.5));
  overtone.stop(now + Math.max(0.25, duration * 0.9));
}

function scheduleNextNote() {
  if (!musicPlaying) return;
  const note = MUSIC_BOX_NOTES[stepIndex % MUSIC_BOX_NOTES.length];
  stepIndex += 1;
  playBellTone(note.freq, note.dur, 0.032);
  musicTimer = window.setTimeout(scheduleNextNote, Math.round(note.dur * 920));
}

export function startMusicBox(): boolean {
  if (musicPlaying) return true;
  const ctx = getAudioContext();
  if (!ctx) return false;
  musicPlaying = true;
  scheduleNextNote();
  return true;
}

export function stopMusicBox(): void {
  musicPlaying = false;
  if (musicTimer !== null) {
    window.clearTimeout(musicTimer);
    musicTimer = null;
  }
}

export function playGiftDropChime(): void {
  playBellTone(523.25, 0.45, 0.04, 0); // C5
  playBellTone(659.25, 0.55, 0.04, 0.09); // E5
  playBellTone(783.99, 0.85, 0.045, 0.18); // G5
}

export function playUnwrapChime(): void {
  playBellTone(587.33, 0.45, 0.042, 0); // D5
  playBellTone(739.99, 0.5, 0.042, 0.08); // F#5
  playBellTone(880.0, 0.65, 0.042, 0.16); // A5
  playBellTone(1174.66, 1.0, 0.035, 0.25); // D6
}
