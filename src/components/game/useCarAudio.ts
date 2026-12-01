import { useEffect, useRef } from 'react';
import type { Camera } from 'three';
import { ambienceFor } from '@/game/audio/AmbienceProfiles';
import {
  createCarSoundInput,
  createCarSoundMix,
  CarSoundTracker,
  type CarSoundInput,
  type CarSoundMix,
} from '@/game/audio/CarSoundMix';
import { amidCrowd, crowdLoudness } from '@/game/audio/CrowdCues';
import { ENGINE_PROFILES } from '@/game/audio/EngineProfiles';
import type { ReplayMarks } from '@/game/replay/ReplayTrack';
import type { CarSpec } from '@/game/vehicle/CarSpec';
import { AmbienceBed } from '@/audio/AmbienceBed';
import { getHub, setAudioScene } from '@/audio/AudioHub';
import { CarAudio } from '@/audio/CarAudio';
import { CrowdVoice } from '@/audio/CrowdVoice';
import type { DriveWorld, DrivingSession } from './DrivingSession';

/** The car is at full loudness within this many metres of the camera. */
const NEAR = 9;

interface Voices {
  car: CarAudio;
  ambience: AmbienceBed | null;
  crowd: CrowdVoice | null;
}

/** Edges of the run the stage cues fire on. */
interface RunEdges {
  count: number;
  gates: number;
  finished: boolean;
  jumps: number;
}

/**
 * The drive's sound: the car (`CarAudio`) from the live sim or the replay,
 * the stage's ambience and crowds, and the stage cues (start lights,
 * checkpoints, penalties, the finish). Voices are built on the first frame
 * after audio has started and disposed with the world. Returns the per-frame
 * update, run from DriveRig's `useFrame` after the car is posed; it hands
 * back the frame's mix (made with or without sound, for the controller's
 * vibration), or null on a frame with no time in it.
 */
export function useCarAudio(
  world: DriveWorld,
  spec: CarSpec,
): (s: DrivingSession, camera: Camera, dt: number) => Readonly<CarSoundMix> | null {
  const voices = useRef<Voices | null>(null);
  // The mixer and its scratch objects, reused every frame.
  const scratch = useRef<{
    tracker: CarSoundTracker;
    input: CarSoundInput;
    mix: CarSoundMix;
    marks: ReplayMarks;
  } | null>(null);
  const edges = useRef<RunEdges>({ count: -1, gates: 0, finished: false, jumps: 0 });
  const replay = useRef({ on: false, rpm: 0, air: 0, landings: 0 });

  useEffect(() => {
    if (world.stage) setAudioScene('stage');
    return () => {
      voices.current?.car.dispose();
      voices.current?.ambience?.dispose();
      voices.current?.crowd?.dispose();
      voices.current = null;
      setAudioScene('menu');
    };
  }, [world]);

  useEffect(() => {
    scratch.current?.tracker.setCar(ENGINE_PROFILES[spec.id], spec.redlineRpm);
    voices.current?.car.setCar(spec.id);
  }, [spec]);

  const build = (): Voices | null => {
    const hub = getHub();
    if (!hub) return null;
    const stage = world.stage;
    return {
      car: new CarAudio(hub.engine, hub.cues, spec.id),
      ambience: stage
        ? new AmbienceBed(
            hub.engine,
            ambienceFor(stage.stageType, stage.weather, stage.dusk === true),
            hub.cues,
          )
        : null,
      crowd: world.crowds?.length ? new CrowdVoice(hub.engine) : null,
    };
  };

  return (s, camera, dt) => {
    if (dt <= 0) return null;
    scratch.current ??= {
      tracker: new CarSoundTracker(ENGINE_PROFILES[spec.id], spec.redlineRpm),
      input: createCarSoundInput(),
      mix: createCarSoundMix(),
      marks: { front: 0, rear: 0, surface: 'tarmac' },
    };
    const { tracker, input, mix, marks } = scratch.current;

    // The car's state: the sim's, or the recording's while a replay plays.
    if (s.replaying !== replay.current.on) {
      replay.current.on = s.replaying;
      tracker.reset();
    }
    const pose = s.pose;
    if (s.replaying) {
      const r = replay.current;
      const m = s.replayMarks(marks);
      input.rpm = Math.max(spec.idleRpm, pose.rpm);
      input.gear = pose.gear;
      input.speed = pose.speed;
      // No pedal in the recording: rising revs read as throttle.
      input.throttle = Math.min(1, Math.max(0, (pose.rpm - r.rpm) / dt / 2500 + 0.35));
      r.rpm = pose.rpm;
      input.shifting = false;
      input.slipFront = (m?.front ?? 0) * 0.3;
      input.slipRear = (m?.rear ?? 0) * 0.3;
      input.wheelSpin = 0;
      input.handbrake = false;
      if (!pose.grounded) r.air += dt;
      else if (r.air > 0) {
        if (r.air > 0.25) r.landings++;
        input.landingImpact = 2 + r.air * 4;
        r.air = 0;
      }
      input.grounded = pose.grounded;
      input.landings = r.landings;
      input.surface = m?.surface ?? input.surface;
      input.impact = 0;
    } else {
      const st = s.sim.state;
      // Before the start the sim hasn't stepped: the engine idles, it isn't off.
      input.rpm = Math.max(spec.idleRpm, st.rpm);
      input.gear = st.gear;
      input.speed = st.speed;
      input.throttle = s.throttle;
      input.shifting = st.shiftTimer > 0;
      input.slipFront = st.slipFront;
      input.slipRear = st.slipRear;
      input.wheelSpin = st.wheelSpin;
      input.handbrake = st.handbrake;
      input.grounded = st.grounded;
      input.landings = st.landings;
      input.landingImpact = st.landingImpact;
      input.surface = st.surface;
      input.impact = s.takeImpact();
    }
    tracker.update(input, dt, mix);

    voices.current ??= build();
    const v = voices.current;
    const hub = getHub();
    if (!v || !hub) return mix;

    // Where the camera hears it from.
    const cp = camera.position;
    const dx = pose.x - cp.x;
    const dy = pose.y - cp.y;
    const dz = pose.z - cp.z;
    const dist = Math.hypot(dx, dy, dz);
    const e = camera.matrixWorld.elements;
    const pan = dist > 0.5 ? ((dx * e[0]! + dy * e[1]! + dz * e[2]!) / dist) * 0.7 : 0;
    v.car.setView(s.cameraMode, Math.min(1, NEAR / Math.max(NEAR, dist)), pan);
    v.car.update(mix);
    v.ambience?.update(dt);

    // The stage cues: start lights, checkpoints, the finish, cheers (a hit makes only its crash).
    const run = s.run;
    if (!run || s.replaying) return mix;
    const ed = edges.current;
    const crowds = world.crowds;
    if (v.crowd && crowds) v.crowd.setLoudness(crowdLoudness(crowds, run.along));
    if (run.phase === 'countdown') {
      const count = Math.ceil(run.countdown);
      if (count !== ed.count && count > 0) hub.cues.play('countdown');
      if (ed.count === -1) hub.music.duckFor(run.countdown + 1);
      ed.count = count;
      return mix;
    }
    if (ed.count > 0) {
      ed.count = 0;
      hub.cues.play('go');
    }
    if (run.gatesPassed > ed.gates && run.stage.gates[run.gatesPassed - 1]?.kind !== 'finish') {
      hub.cues.play('checkpoint');
      v.crowd?.cheer(0.8);
    }
    ed.gates = run.gatesPassed;
    if (run.jumps > ed.jumps && crowds && amidCrowd(crowds, run.along)) v.crowd?.cheer(1.2);
    ed.jumps = run.jumps;
    if (run.phase === 'finished' && !ed.finished) {
      ed.finished = true;
      hub.cues.play('finish');
      hub.music.duckFor(2);
      v.crowd?.cheer(1.5);
    }
    return mix;
  };
}
