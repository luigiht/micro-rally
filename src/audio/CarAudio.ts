import type { CarSoundMix } from '@/game/audio/CarSoundMix';
import type { CarId } from '@/game/vehicle/CarSpec';
import type { CameraMode } from '@/lib/cameraMode';
import type { AudioEngine } from './AudioEngine';
import type { CueSounds } from './CueSounds';
import { EngineVoice } from './voices/EngineVoice';
import { playImpact, playLanding, playSplash } from './voices/OneShots';
import { TyreVoice } from './voices/TyreVoice';

/** How each view hears the car: the cockpit muffles the exhaust and the wind; far views are quieter and duller. */
const VIEW: Readonly<
  Record<CameraMode, { cutoff: number; engine: number; wind: number; tyres: number }>
> = {
  chase: { cutoff: 16000, engine: 1, wind: 1, tyres: 1 },
  interior: { cutoff: 2200, engine: 0.85, wind: 0.45, tyres: 0.8 },
  iso: { cutoff: 5000, engine: 0.7, wind: 0.3, tyres: 0.8 },
  cinematic: { cutoff: 9000, engine: 1, wind: 0.5, tyres: 1 },
};

/**
 * Everything the player's car sounds like: its engine (with turbo), tyres,
 * wind, and the one-shots the mix calls for (gear clunks, blow-off, landings, hits, splashes, the handbrake). The engine goes to the
 * engine bus, the rest to effects, each through a stereo panner set from the
 * camera, so the car is heard where it is on screen.
 */
export class CarAudio {
  private readonly engine: EngineVoice;
  private readonly tyres: TyreVoice;
  private readonly engineLp: BiquadFilterNode;
  private readonly engineGain: GainNode;
  private readonly fxGain: GainNode;
  private readonly enginePan: StereoPannerNode;
  private readonly fxPan: StereoPannerNode;
  private readonly wind: AudioBufferSourceNode;
  private readonly windBand: BiquadFilterNode;
  private readonly windGain: GainNode;
  private view: CameraMode = 'chase';

  constructor(
    private readonly audio: AudioEngine,
    private readonly cues: CueSounds,
    carId: CarId,
  ) {
    const ctx = audio.ctx;
    this.engine = new EngineVoice(audio, carId);
    this.engineLp = ctx.createBiquadFilter();
    this.engineLp.type = 'lowpass';
    this.engineGain = ctx.createGain();
    this.enginePan = ctx.createStereoPanner();
    this.engine.out
      .connect(this.engineLp)
      .connect(this.engineGain)
      .connect(this.enginePan)
      .connect(audio.drive.engine);

    this.fxGain = ctx.createGain();
    this.fxPan = ctx.createStereoPanner();
    this.fxGain.connect(this.fxPan).connect(audio.drive.effects);
    this.tyres = new TyreVoice(audio);
    this.tyres.out.connect(this.fxGain);

    this.wind = audio.loop(audio.noiseBuffer('pink'), 1, Math.random());
    this.windBand = ctx.createBiquadFilter();
    this.windBand.type = 'bandpass';
    this.windBand.Q.value = 0.5;
    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0;
    // Wind is round the listener, not the car: straight to the effects bus.
    this.wind.connect(this.windBand).connect(this.windGain).connect(audio.drive.effects);
    this.setView('chase', 1, 0);
  }

  setCar(carId: CarId): void {
    this.engine.setCar(carId);
  }

  /** The camera: which view, how loud the car is from it (0..1) and where it sits left to right (-1..1). */
  setView(mode: CameraMode, distanceGain: number, pan: number): void {
    const v = VIEW[mode];
    const t = this.audio.ctx.currentTime;
    if (mode !== this.view) {
      this.view = mode;
      this.engineLp.frequency.setTargetAtTime(v.cutoff, t, 0.05);
    }
    this.engineGain.gain.setTargetAtTime(v.engine * distanceGain, t, 0.05);
    this.fxGain.gain.setTargetAtTime(v.tyres * distanceGain, t, 0.05);
    const p = mode === 'interior' ? 0 : pan;
    this.enginePan.pan.setTargetAtTime(p, t, 0.05);
    this.fxPan.pan.setTargetAtTime(p, t, 0.05);
  }

  update(mix: Readonly<CarSoundMix>): void {
    this.engine.update(mix);
    this.tyres.update(mix);
    const t = this.audio.ctx.currentTime;
    const w = mix.wind * VIEW[this.view].wind;
    this.windGain.gain.setTargetAtTime(0.4 * w, t, 0.2);
    this.windBand.frequency.setTargetAtTime(500 + 1400 * mix.wind, t, 0.2);
    this.wind.playbackRate.setTargetAtTime(0.7 + 0.6 * mix.wind, t, 0.2);

    const engine = this.engineGain;
    const fx = this.fxGain;
    if (mix.shift) this.cues.play('shift', { dest: fx, volume: 0.6 });
    if (mix.blowOff)
      this.cues.play('blowOff', { dest: engine, volume: 0.5, rate: 0.9 + 0.2 * Math.random() });
    if (mix.handbrakePull) this.cues.play('handbrake', { dest: fx, volume: 0.5 });
    if (mix.landing > 0) playLanding(this.audio, this.cues, fx, mix.landing);
    if (mix.impact > 0) playImpact(this.audio, this.cues, fx, mix.impact);
    if (mix.splash > 0) playSplash(this.audio, this.cues, fx, mix.splash);
  }

  dispose(): void {
    this.engine.dispose();
    this.tyres.dispose();
    try {
      this.wind.stop();
    } catch {
      // Already stopped.
    }
    for (const n of [
      this.wind,
      this.windBand,
      this.windGain,
      this.engineLp,
      this.engineGain,
      this.enginePan,
      this.fxGain,
      this.fxPan,
    ])
      n.disconnect();
  }
}
