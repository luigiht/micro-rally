import type { AudioEngine } from './AudioEngine';
import { playCheer } from './AmbienceCalls';
import { loadRecording } from './RecordingLoader';

/**
 * The spectators: a murmur that swells as the car nears a crowd
 * (`crowdLoudness`), and a cheer when it passes a checkpoint, lands a jump
 * in front of them or finishes. On the ambience bus. The CC0 crowd loop
 * replaces the synthesised murmur once loaded, and cheers play the recorded
 * one at a slightly varied pitch; the synth covers until then, and for good
 * if a file won't load.
 */
export class CrowdVoice {
  private readonly out: GainNode;
  private readonly synth: GainNode;
  private readonly murmur: AudioBufferSourceNode;
  private readonly nodes: AudioNode[] = [];
  private readonly sources: AudioScheduledSourceNode[] = [];
  private readonly lfo: OscillatorNode;
  private cheerBuffer: AudioBuffer | null = null;
  private loudness = 0;
  private disposed = false;

  constructor(private readonly audio: AudioEngine) {
    const ctx = audio.ctx;
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.out.connect(audio.drive.ambience);
    this.synth = ctx.createGain();
    this.synth.connect(this.out);
    this.murmur = audio.loop(audio.noiseBuffer('pink'), 0.8, Math.random() * 2);
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 950;
    band.Q.value = 1.1;
    const swell = ctx.createGain();
    swell.gain.value = 0.7;
    this.lfo = ctx.createOscillator();
    this.lfo.frequency.value = 0.6;
    const depth = ctx.createGain();
    depth.gain.value = 0.3;
    this.lfo.connect(depth).connect(swell.gain);
    this.lfo.start();
    this.murmur.connect(band).connect(swell).connect(this.synth);
    this.sources.push(this.murmur, this.lfo);
    this.nodes.push(band, swell, depth, this.synth);
    void this.loadRecordings();
  }

  private async loadRecordings(): Promise<void> {
    const [crowd, cheer] = await Promise.all([
      loadRecording(this.audio, 'crowd'),
      loadRecording(this.audio, 'cheer'),
    ]);
    if (this.disposed) return;
    this.cheerBuffer = cheer;
    if (!crowd) return;
    const t = this.audio.ctx.currentTime;
    const src = this.audio.loop(crowd, 1, Math.random() * crowd.duration);
    const g = this.audio.ctx.createGain();
    g.gain.value = 0;
    g.gain.setTargetAtTime(1.6, t, 0.7);
    src.connect(g).connect(this.out);
    this.synth.gain.setTargetAtTime(0, t, 0.7);
    this.sources.push(src);
    this.nodes.push(g);
  }

  /** How close the nearest crowd is, 0..1. */
  setLoudness(v: number): void {
    this.loudness = v;
    this.audio.set(this.out.gain, 0.35 * v, 0.3);
  }

  /** A cheer, as loud as the crowd is near (and at least a distant one). */
  cheer(boost = 1): void {
    if (!this.audio.running || this.loudness <= 0.05) return;
    const level = Math.min(1, this.loudness * boost);
    const buffer = this.cheerBuffer;
    if (!buffer) {
      playCheer(this.audio, this.audio.drive.ambience, level);
      return;
    }
    const ctx = this.audio.ctx;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = 0.9 + Math.random() * 0.2;
    const g = ctx.createGain();
    g.gain.value = 0.8 * level;
    src.connect(g).connect(this.audio.drive.ambience);
    src.start();
  }

  dispose(): void {
    this.disposed = true;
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
