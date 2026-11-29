import { createCarSoundMix } from '@/game/audio/CarSoundMix';
import type { CarSpec } from '@/game/vehicle/CarSpec';
import { autoShift, wheelLockedRpm } from '@/game/vehicle/Drivetrain';
import type { AudioEngine } from './AudioEngine';
import { EngineVoice } from './voices/EngineVoice';

/** The other car is heard at full loudness within this many metres, fading beyond. */
const NEAR = 12;

/**
 * The other driver's engine in multiplayer: an `EngineVoice` whose revs are
 * worked out from the ghost's speed through the car's own gearbox, placed by
 * distance and side from the camera.
 */
export class OpponentAudio {
  private readonly voice: EngineVoice;
  private readonly gain: GainNode;
  private readonly pan: StereoPannerNode;
  private readonly mix = createCarSoundMix();
  private gear = 1;
  private lastSpeed = 0;

  constructor(
    private readonly audio: AudioEngine,
    private readonly spec: CarSpec,
  ) {
    const ctx = audio.ctx;
    this.voice = new EngineVoice(audio, spec.id);
    this.gain = ctx.createGain();
    this.gain.gain.value = 0;
    this.pan = ctx.createStereoPanner();
    this.voice.out.connect(this.gain).connect(this.pan).connect(audio.drive.engine);
  }

  /** `shown` false silences it; `speed` m/s; `distance` metres and `pan` -1..1 from the camera. */
  update(shown: boolean, speed: number, distance: number, pan: number, dt: number): void {
    const t = this.audio.ctx.currentTime;
    if (!shown) {
      this.gain.gain.setTargetAtTime(0, t, 0.1);
      return;
    }
    const v = Math.abs(speed);
    this.gear = autoShift(this.spec, v, this.gear);
    const rpm = Math.max(this.spec.idleRpm, wheelLockedRpm(this.spec, v, this.gear));
    const accel = dt > 0 ? (v - this.lastSpeed) / dt : 0;
    this.lastSpeed = v;
    this.mix.rpm = rpm;
    this.mix.rev = Math.min(1, rpm / this.spec.redlineRpm);
    this.mix.load = Math.min(1, Math.max(0.1, accel / 4 + 0.3));
    this.voice.update(this.mix);
    this.gain.gain.setTargetAtTime(0.8 * Math.min(1, NEAR / Math.max(NEAR, distance)), t, 0.1);
    this.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), t, 0.1);
  }

  dispose(): void {
    this.voice.dispose();
    this.gain.disconnect();
    this.pan.disconnect();
  }
}
