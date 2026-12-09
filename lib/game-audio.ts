// Procedural WebAudio music + SFX for the bilingual quiz games.
// No external assets: gentle looping melodies per game and retro chiptune-style
// feedback tones, all synthesized so the games stay self-contained.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicGain: GainNode | null = null;
let musicTimer: ReturnType<typeof setInterval> | null = null;
let loop: { bpm: number; melody: number[]; bass: number[]; stepDur: number } | null = null;
let musicStep = 0;
let nextNoteTime = 0;

const LOOPS: Record<string, { bpm: number; melody: number[]; bass: number[] }> = {
  "eco-quiz": { bpm: 102, melody: [64, 67, 71, 67, 64, 70, 67, 65, 69, 72, 76, 72, 69, 74, 72, 69], bass: [45, 45, 43, 43, 41, 43, 45, 43] },
  "waste-sorter": { bpm: 90, melody: [60, 62, 64, 65, 64, 62, 60, 57, 62, 64, 67, 69, 67, 64, 62, 60], bass: [43, 43, 41, 41, 45, 45, 43, 43] },
  "recycle-match": { bpm: 116, melody: [60, 64, 67, 72, 76, 79, 84, 88, 84, 79, 76, 72, 67, 64, 60, 55], bass: [36, 36, 33, 36, 38, 38, 36, 36] },
};

function midiToFreq(midi: number) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function ensureCtx() {
  if (typeof window === "undefined") return false;
  if (!ctx) {
    const AudioContextCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return false;
    ctx = new AudioContextCtor();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    musicGain = ctx.createGain();
    musicGain.gain.value = 0.5;
    musicGain.connect(master);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return true;
}

function playTone(freq: number, time: number, duration: number, type: OscillatorType, volume: number) {
  if (!ctx || !master) return;
  // AudioParam rejects NaN/Infinity; a bad note must never crash gameplay.
  if (!Number.isFinite(freq) || freq <= 0 || !Number.isFinite(time) || !Number.isFinite(duration) || duration <= 0) return;
  const startAt = Math.max(time, ctx.currentTime);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(Math.max(Number.isFinite(volume) ? volume : 0.1, 0.0002), startAt + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + Math.max(duration, 0.05));
  osc.connect(gain);
  gain.connect(master);
  osc.start(startAt);
  osc.stop(startAt + Math.max(duration, 0.06) + 0.05);
}

type ToneNote = { freq: number; delay: number; duration: number; type?: OscillatorType; volume?: number };

function toneSequence(notes: ToneNote[], startAt = 0) {
  notes.forEach((note) => {
    playTone(note.freq, ctx ? ctx.currentTime + startAt + note.delay : 0, note.duration, note.type ?? "triangle", note.volume ?? 0.16);
  });
}

export function initGameAudio() {
  return ensureCtx();
}

export function playGameSfx(kind: "click" | "correct" | "wrong" | "celebrate" | "transition") {
  if (!ensureCtx()) return;
  switch (kind) {
    case "click":
      toneSequence([
        { freq: 660, delay: 0, duration: 0.08, type: "triangle", volume: 0.12 },
        { freq: 880, delay: 0.05, duration: 0.1, type: "triangle", volume: 0.1 },
      ]);
      break;
    case "correct":
      toneSequence([
        { freq: 523, delay: 0, duration: 0.14, type: "triangle", volume: 0.16 },
        { freq: 659, delay: 0.09, duration: 0.14, type: "triangle", volume: 0.16 },
        { freq: 784, delay: 0.18, duration: 0.24, type: "triangle", volume: 0.16 },
      ]);
      break;
    case "wrong":
      toneSequence([
        { freq: 220, delay: 0, duration: 0.16, type: "sawtooth", volume: 0.07 },
        { freq: 185, delay: 0.12, duration: 0.22, type: "sawtooth", volume: 0.07 },
      ]);
      break;
    case "celebrate":
      toneSequence(
        [
          { freq: 523, delay: 0, duration: 0.16, type: "triangle", volume: 0.14 },
          { freq: 659, delay: 0.11, duration: 0.16, type: "triangle", volume: 0.14 },
          { freq: 784, delay: 0.22, duration: 0.16, type: "triangle", volume: 0.14 },
          { freq: 1046, delay: 0.33, duration: 0.34, type: "triangle", volume: 0.14 },
        ],
        ctx ? Math.max(0, ctx.currentTime - 0.05) : 0,
      );
      break;
    case "transition":
      toneSequence([{ freq: 440, delay: 0, duration: 0.1, type: "sine", volume: 0.08 }, { freq: 554, delay: 0.07, duration: 0.12, type: "sine", volume: 0.08 }]);
      break;
  }
}

export function startGameMusic(gameId: string) {
  if (typeof window === "undefined") return;
  stopGameMusic();
  const key = Object.keys(LOOPS).includes(gameId) ? gameId : "eco-quiz";
  const music = LOOPS[key];
  if (!music) return;
  if (!ensureCtx()) return;
  loop = { bpm: music.bpm, melody: music.melody, bass: music.bass, stepDur: 60 / music.bpm / 2 };
  musicStep = 0;
  nextNoteTime = ctx!.currentTime + 0.08;
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = setInterval(() => {
    if (!ctx || !loop) return;
    while (nextNoteTime < ctx.currentTime + 0.3) {
      const s = musicStep % 16;
      const melodyNote = loop.melody[s] ?? loop.melody[0];
      const bassNote = loop.bass[s % loop.bass.length] ?? loop.bass[0];
      playTone(midiToFreq(melodyNote), nextNoteTime, loop.stepDur * 1.8, "triangle", 0.11);
      playTone(midiToFreq(bassNote), nextNoteTime, loop.stepDur * 1.8, "sine", 0.09);
      nextNoteTime += loop.stepDur;
      musicStep += 1;
      if (musicStep >= 16) musicStep = 0;
    }
  }, 140);
}

export function stopGameMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  loop = null;
  musicStep = 0;
  nextNoteTime = 0;
}

export function isGameMusicPlaying() {
  return musicTimer !== null;
}
