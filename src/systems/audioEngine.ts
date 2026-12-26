import type { RadioStationId, VehicleKind } from '../types/world';

export interface AudioEngine {
  muted: boolean;
  station: RadioStationId;
  unlock: () => void;
  toggleMute: () => boolean;
  setStation: (station: RadioStationId) => void;
  playHorn: (kind: VehicleKind | 'foot') => void;
  playChime: (pitch?: number) => void;
  updateAmbience: (dt: number, speedMps: number, inVehicle: boolean, raining: boolean) => void;
}

const STATION_SCALES: Record<Exclude<RadioStationId, 0>, number[]> = {
  1: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25], // Akashvani Heritage FM (Mohanam / Pentatonic)
  2: [146.83, 174.61, 196.0, 220.0, 261.63, 293.66], // Sayyaji Street Beats
  3: [220.0, 246.94, 293.66, 329.63, 392.0, 440.0], // Brindavan Chill
};

export function createAudioEngine(): AudioEngine {
  let ctx: AudioContext | null = null;
  let masterGain: GainNode | null = null;
  let rainGain: GainNode | null = null;
  let engineOsc: OscillatorNode | null = null;
  let engineGain: GainNode | null = null;
  let muted = false;
  let station: RadioStationId = 0;
  let beatTimer = 0;
  let stepIdx = 0;

  function ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.45;
      masterGain.connect(ctx.destination);

      // Continuous subtle vehicle engine synth
      engineOsc = ctx.createOscillator();
      engineOsc.type = 'sawtooth';
      engineOsc.frequency.value = 55;
      const engineFilter = ctx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 180;
      engineGain = ctx.createGain();
      engineGain.gain.value = 0;
      engineOsc.connect(engineFilter).connect(engineGain).connect(masterGain);
      engineOsc.start();

      // Continuous rain noise loop (filtered white noise)
      const bufSize = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) ch[i] = Math.random() * 2 - 1;
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuf;
      noiseSrc.loop = true;
      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.value = 1350;
      rainGain = ctx.createGain();
      rainGain.gain.value = 0;
      noiseSrc.connect(rainFilter).connect(rainGain).connect(masterGain);
      noiseSrc.start();
    }
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    return ctx;
  }

  function playTone(freq: number, dur: number, type: OscillatorType, gainAmt: number): void {
    const c = ensureContext();
    if (!c || !masterGain || muted) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(gainAmt, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g).connect(masterGain);
    osc.start(now);
    osc.stop(now + dur);
  }

  const engine: AudioEngine = {
    muted,
    station,
    unlock() {
      ensureContext();
    },
    toggleMute() {
      muted = !muted;
      engine.muted = muted;
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(muted ? 0 : 0.45, ctx.currentTime, 0.05);
      }
      return muted;
    },
    setStation(st: RadioStationId) {
      station = st;
      engine.station = st;
      stepIdx = 0;
      beatTimer = 0;
      if (st !== 0) ensureContext();
    },
    playHorn(kind: VehicleKind | 'foot') {
      if (kind === 'bus' || kind === 'tanker') {
        playTone(175, 0.35, 'sawtooth', 0.22);
        playTone(220, 0.35, 'sawtooth', 0.18);
      } else if (kind === 'auto') {
        playTone(460, 0.14, 'square', 0.15);
        setTimeout(() => playTone(560, 0.16, 'square', 0.15), 110);
      } else {
        playTone(580, 0.16, 'triangle', 0.16);
      }
    },
    playChime(pitch = 660) {
      playTone(pitch, 0.45, 'sine', 0.18);
      setTimeout(() => playTone(pitch * 1.25, 0.55, 'sine', 0.14), 110);
    },
    updateAmbience(dt: number, speedMps: number, inVehicle: boolean, raining: boolean) {
      if (!ctx || muted) return;
      if (engineGain && engineOsc) {
        const targetGain = inVehicle ? Math.min(0.11, 0.03 + speedMps * 0.003) : 0;
        engineGain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.08);
        engineOsc.frequency.setTargetAtTime(48 + speedMps * 3.8, ctx.currentTime, 0.08);
      }
      if (rainGain) {
        rainGain.gain.setTargetAtTime(raining ? 0.14 : 0, ctx.currentTime, 0.25);
      }
      if (station !== 0) {
        const interval = station === 2 ? 0.24 : station === 1 ? 0.38 : 0.55;
        beatTimer += dt;
        if (beatTimer >= interval) {
          beatTimer = 0;
          const notes = STATION_SCALES[station];
          const n = notes[(stepIdx * 3 + (stepIdx % 2)) % notes.length];
          stepIdx++;
          const wave: OscillatorType = station === 2 ? 'triangle' : 'sine';
          playTone(n, interval * 1.35, wave, station === 3 ? 0.07 : 0.09);
        }
      }
    },
  };

  return engine;
}
