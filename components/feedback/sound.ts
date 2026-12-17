// Small UI sounds, synthesised with the Web Audio API so there are no files to load.
// Off until the visitor turns them on; the choice is kept in localStorage.

export type SoundName = "tap" | "toggle-on" | "toggle-off" | "pop";

export const SOUND_STORAGE_KEY = "portfolio-sound";

let audioContext: AudioContext | null = null;
let enabled = false;

export function setSoundEnabled(value: boolean) {
  enabled = value;
}

export function isSoundEnabled() {
  return enabled;
}

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioContext) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  }
  if (audioContext.state === "suspended") {
    void audioContext.resume();
  }
  return audioContext;
}

function tone(
  ctx: AudioContext,
  out: AudioNode,
  at: number,
  from: number,
  to: number,
  length: number,
  volume: number
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

function tick(ctx: AudioContext, out: AudioNode, at: number, centre: number, volume: number) {
  const length = Math.floor(ctx.sampleRate * 0.014);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    const decay = 1 - i / length;
    data[i] = (Math.random() * 2 - 1) * decay * decay * decay;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = centre;
  filter.Q.value = 1.4;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(out);
  source.start(at);
}

export function playSound(name: SoundName) {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + 0.002;
  const out = ctx.createGain();
  out.gain.value = 0.8;
  out.connect(ctx.destination);

  switch (name) {
    case "tap":
      tick(ctx, out, now, 3400, 0.32);
      tone(ctx, out, now, 860, 560, 0.035, 0.022);
      break;
    case "toggle-on":
      tone(ctx, out, now, 660, 700, 0.07, 0.035);
      tone(ctx, out, now + 0.065, 990, 1040, 0.09, 0.035);
      break;
    case "toggle-off":
      tone(ctx, out, now, 990, 940, 0.07, 0.03);
      tone(ctx, out, now + 0.065, 660, 620, 0.09, 0.03);
      break;
    case "pop":
      tone(ctx, out, now, 480, 820, 0.08, 0.04);
      break;
  }
}
