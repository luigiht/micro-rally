import {
  cycleHz,
  ENGINE_PROFILES,
  engineHarmonics,
  firingHz,
  type EngineProfile,
} from '@/game/audio/EngineProfiles';
import type { CarSoundMix } from '@/game/audio/CarSoundMix';
import type { CarId } from '@/game/vehicle/CarSpec';
import type { AudioEngine } from '../AudioEngine';

/** Harmonics of the cycle in the wave: enough for a twelve's firing order and its overtones. */
const HARMONICS = 96;
/** Frequency and level glide time constants, seconds. */
const PITCH_TAU = 0.025;
const LEVEL_TAU = 0.05;

function shaperCurve(rasp: number): Float32Array<ArrayBuffer> {
  const n = 1024;
  const curve = new Float32Array(n);
  const k = 1 + rasp * 12;
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    curve[i] = Math.tanh(k * x) / Math.tanh(k);
  }
  return curve;
}

/**
 * One car's engine: a periodic wave holding the engine's firing harmonics
 * (`engineHarmonics`) pitched to the revs, driven into a waveshaper for the
 * exhaust's rasp and opened up by a low-pass as the load and revs climb. A
 * pink-noise combustion layer pulses at the firing rate, an intake roar
 * rises under load, and a turbo whistles with the spool.
 */
export class EngineVoice {
  readonly out: GainNode;
  private readonly osc: OscillatorNode;
  private readonly shaper: WaveShaperNode;
  private readonly exhaust: BiquadFilterNode;
  private readonly level: GainNode;
  private readonly sources: AudioScheduledSourceNode[] = [];
  private readonly nodes: AudioNode[] = [];
  private combustion: { gain: GainNode; band: BiquadFilterNode; pulse: OscillatorNode } | null =
    null;
  private intake: { gain: GainNode; band: BiquadFilterNode } | null = null;
  private turbo: { gain: GainNode; osc: OscillatorNode } | null = null;
  private profile: EngineProfile;

  constructor(
    private readonly audio: AudioEngine,
    carId: CarId,
  ) {
    const ctx = audio.ctx;
    this.profile = ENGINE_PROFILES[carId];
    this.out = ctx.createGain();
    this.osc = ctx.createOscillator();
    this.shaper = ctx.createWaveShaper();
    this.shaper.oversample = '2x';
    this.exhaust = ctx.createBiquadFilter();
    this.exhaust.type = 'lowpass';
    this.exhaust.Q.value = 0.9;
    this.level = ctx.createGain();
    this.level.gain.value = 0;
    this.osc.connect(this.shaper).connect(this.exhaust).connect(this.level).connect(this.out);
    this.osc.start();
    this.sources.push(this.osc);
    this.nodes.push(this.shaper, this.exhaust, this.level);
    this.buildLayers();
    this.setCar(carId);
  }

  private buildLayers(): void {
    const ctx = this.audio.ctx;
    // Combustion: pink noise amplitude-modulated at the firing rate.
    const noise = this.audio.loop(this.audio.noiseBuffer('pink'), 1, Math.random());
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = 0.8;
    const am = ctx.createGain();
    am.gain.value = 0.5;
    const pulse = ctx.createOscillator();
    pulse.type = 'square';
    const depth = ctx.createGain();
    depth.gain.value = 0.5;
    pulse.connect(depth).connect(am.gain);
    const gain = ctx.createGain();
    gain.gain.value = 0;
    noise.connect(band).connect(am).connect(gain).connect(this.out);
    pulse.start();
    this.combustion = { gain, band, pulse };
    // Intake: band-passed noise that rises with revs.
    const inNoise = this.audio.loop(this.audio.noiseBuffer('white'), 1, Math.random());
    const inBand = ctx.createBiquadFilter();
    inBand.type = 'bandpass';
    inBand.Q.value = 1.4;
    const inGain = ctx.createGain();
    inGain.gain.value = 0;
    inNoise.connect(inBand).connect(inGain).connect(this.out);
    this.intake = { gain: inGain, band: inBand };
    // Turbo: a sine whistle.
    const tOsc = ctx.createOscillator();
    const tGain = ctx.createGain();
    tGain.gain.value = 0;
    tOsc.connect(tGain).connect(this.out);
    tOsc.start();
    this.turbo = { gain: tGain, osc: tOsc };
    this.sources.push(noise, pulse, inNoise, tOsc);
    this.nodes.push(band, am, depth, gain, inBand, inGain, tGain);
  }

  /** A different car: its harmonics, rasp and turbo. */
  setCar(carId: CarId): void {
    this.profile = ENGINE_PROFILES[carId];
    const { real, imag } = engineHarmonics(carId, this.profile, HARMONICS);
    this.osc.setPeriodicWave(this.audio.ctx.createPeriodicWave(real, imag));
    this.shaper.curve = shaperCurve(this.profile.rasp);
  }

  update(mix: Readonly<CarSoundMix>): void {
    const t = this.audio.ctx.currentTime;
    const p = this.profile;
    const rpm = Math.max(300, mix.rpm);
    const load = mix.load;
    const rev = mix.rev;
    this.osc.frequency.setTargetAtTime(cycleHz(rpm), t, PITCH_TAU);
    const cutoff = 260 + (700 + 4200 * load) * Math.pow(rev, 0.8) + 300 * (1 - p.rolloff / 1.3);
    this.exhaust.frequency.setTargetAtTime(cutoff, t, LEVEL_TAU);
    this.level.gain.setTargetAtTime(0.22 + 0.5 * load + 0.25 * rev, t, LEVEL_TAU);
    const fire = firingHz(p, rpm);
    if (this.combustion) {
      this.combustion.pulse.frequency.setTargetAtTime(fire, t, PITCH_TAU);
      this.combustion.band.frequency.setTargetAtTime(Math.min(6000, fire * 6), t, LEVEL_TAU);
      this.combustion.gain.gain.setTargetAtTime(p.roughness * (0.08 + 0.25 * load), t, LEVEL_TAU);
    }
    if (this.intake) {
      this.intake.band.frequency.setTargetAtTime(350 + 1400 * rev, t, LEVEL_TAU);
      this.intake.gain.gain.setTargetAtTime(p.intake * 0.22 * load * (0.3 + rev), t, LEVEL_TAU);
    }
    if (this.turbo) {
      const s = p.whistle > 0 ? mix.spool : 0;
      this.turbo.osc.frequency.setTargetAtTime(p.whistle * (0.35 + 0.65 * s), t, 0.08);
      this.turbo.gain.gain.setTargetAtTime(0.045 * s * s, t, 0.06);
    }
  }

  dispose(): void {
    for (const s of this.sources) {
      try {
        s.stop();
      } catch {
        // Already stopped.
      }
      s.disconnect();
    }
    for (const n of this.nodes) n.disconnect();
    this.out.disconnect();
  }
}
