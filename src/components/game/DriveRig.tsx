'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import type { DirectionalLight, PerspectiveCamera } from 'three';
import { applyUpgrades } from '@/game/economy/upgrades';
import { CAR_SPECS, type CarSpec } from '@/game/vehicle/CarSpec';
import type { VehiclePose } from '@/game/vehicle/interpolatePose';
import {
  createWheelContacts,
  placeWheelContacts,
  wheelContacts,
} from '@/game/vehicle/wheelContacts';
import type { CameraMode } from '@/lib/cameraMode';
import type { ReplayMarks } from '@/game/replay/ReplayTrack';
import {
  DEFAULT_RAIN,
  DEFAULT_SNOW,
  Rain,
  REDUCED_RAIN,
  REDUCED_SNOW,
} from '@/render/effects/Rain';
import { SkidMarks } from '@/render/effects/SkidMarks';
import { tyreWidths } from '@/render/car/TyreWidths';
import type { StageRenderOptions } from '@/render/stage/StageRenderer';
import { themeColor } from '@/render/theme/themeColor';
import type { WorldTheme } from '@/render/theme/WorldTheme';
import { useGameStore } from '@/state/gameStore';
import { CarModel, type CarModelHandle } from './CarModel';
import { DrivingSession, type DriveWorld } from './DrivingSession';
import { followSun, SceneLights } from './SceneLights';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';
import { useCarAudio } from './useCarAudio';
import { useGamepadRumble } from './useGamepadRumble';
import { useTyreParticles } from './useTyreParticles';

/** The active car with its purchased upgrades, as the store has it right now. */
function resolveActiveSpec(): CarSpec {
  const { carId, upgrades } = useGameStore.getState();
  return applyUpgrades(CAR_SPECS[carId], upgrades);
}

interface DriveRigProps {
  world: DriveWorld;
  /** Sky, fog, lights and tyre-mark ink; the stage builders take the same theme through `StageRenderer`. */
  theme: WorldTheme;
  /** Every frame: the car's pose, the clock the world's moving parts follow, and the session behind them. */
  onPose?: (pose: Readonly<VehiclePose>, clock: number, session: DrivingSession) => void;
  /** Weather and water effects: rain streaks and tyre spray (`StageRenderOptions`); none when unset. */
  effects?: Pick<StageRenderOptions, 'rainStreaks' | 'waterSpray' | 'dust'>;
  children?: ReactNode;
}

/** Car, lights and the driving session for any world. */
export function DriveRig({ world, theme, onPose, effects, children }: DriveRigProps) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const carId = useGameStore((s) => s.carId);
  const upgrades = useGameStore((s) => s.upgrades);
  const spec = useMemo(() => applyUpgrades(CAR_SPECS[carId], upgrades), [carId, upgrades]);
  const reducedMotion = usePrefersReducedMotion();
  const reduced = useRef(reducedMotion);
  const poseCallback = useRef(onPose);
  const session = useRef<DrivingSession | null>(null);
  const car = useRef<CarModelHandle>(null);
  const sun = useRef<DirectionalLight>(null);
  const view = useRef<CameraMode | null>(null);
  const marks = useRef<SkidMarks | null>(null);
  const wasReplaying = useRef(false);
  const replayMarks = useRef<ReplayMarks>({ front: 0, rear: 0, surface: 'tarmac' });
  const contacts = useMemo(() => createWheelContacts(), []);
  const rain = useRef<Rain | null>(null);
  const rainStreaks = effects?.rainStreaks ?? 0;

  useEffect(() => {
    reduced.current = reducedMotion;
    poseCallback.current = onPose;
  }, [reducedMotion, onPose]);

  useEffect(() => {
    const s = new DrivingSession(resolveActiveSpec(), world, camera);
    s.attach(window, gl.domElement);
    session.current = s;
    return () => {
      s.dispose(window);
      session.current = null;
    };
  }, [world, camera, gl]);

  // Tyre marks; the mesh lives in the scene, not the React tree.
  useEffect(() => {
    const m = new SkidMarks();
    scene.add(m.mesh);
    marks.current = m;
    return () => {
      m.dispose();
      marks.current = null;
    };
  }, [scene, world]);

  // Rain or snow round the camera: thinner and slower under reduced motion.
  useEffect(() => {
    const kind = theme.precipitation;
    if (!kind || rainStreaks <= 0) return;
    const base = kind === 'snow' ? DEFAULT_SNOW : DEFAULT_RAIN;
    const reduced = kind === 'snow' ? REDUCED_SNOW : REDUCED_RAIN;
    const r = new Rain(
      reducedMotion
        ? { ...base, ...reduced, count: Math.min(rainStreaks, reduced.count ?? rainStreaks) }
        : { ...base, count: rainStreaks },
    );
    scene.add(r.mesh);
    rain.current = r;
    return () => {
      r.dispose();
      rain.current = null;
    };
  }, [scene, world, theme, rainStreaks, reducedMotion]);

  // Spray in the watersplashes and dust off dry earth, from the tyres.
  const tyreParticles = useTyreParticles(scene, world, effects, reduced, contacts);

  // Engine, tyres, ambience, crowds and the stage cues.
  const carAudio = useCarAudio(world, spec);
  const padRumble = useGamepadRumble();

  // Dusk ink keeps unlit tyre marks from glowing against the snow.
  useEffect(() => {
    const ink = theme.skidInk;
    marks.current?.setInk(ink ? { color: themeColor(ink.color), opacity: ink.opacity } : null);
  }, [theme, scene, world]);

  // Garage changes land immediately: retune the live sim and, if the cabin height
  // differs, rebuild the first-person rig around the new eye.
  useEffect(() => {
    session.current?.setSpec(spec);
  }, [spec]);

  // Tyre marks as wide as this car's tyres.
  useEffect(() => {
    const w = tyreWidths(spec);
    marks.current?.setWidths(w.front, w.rear);
  }, [spec, world]);

  useFrame((state, dt) => {
    const s = session.current;
    if (!s) return;
    s.tick(dt, reduced.current, state.gl.info.render);
    if (s.cameraMode !== view.current) {
      view.current = s.cameraMode;
      car.current?.setView(s.cameraMode);
    }
    const pose = s.pose;
    car.current?.apply(pose, world.terrain);
    car.current?.setBraking(s.replaying ? 0 : s.braking);
    const m = marks.current;
    if (m) {
      // Entering or leaving the replay wipes the marks: the replay lays the run's own again from its
      // recording, stamped with the replay clock, and the sim's frozen slip must not draw meanwhile.
      if (s.replaying !== wasReplaying.current) {
        wasReplaying.current = s.replaying;
        m.clear();
      }
      if (!s.replaying) {
        wheelContacts(contacts, pose, s.sim.state, s.sim.spec, world.terrain);
        m.update(contacts, s.sim.state.surface, s.time, dt);
      } else {
        const rm = s.replayMarks(replayMarks.current);
        if (rm) {
          placeWheelContacts(contacts, pose, s.sim.spec, world.terrain, rm.front, rm.rear);
          m.update(contacts, rm.surface, s.replayClock ?? 0, dt);
        }
      }
    }
    const clock = state.clock.elapsedTime;
    rain.current?.update(clock, state.camera.position);
    tyreParticles(s, pose, clock, dt);
    padRumble(s, carAudio(s, state.camera, dt), dt, reduced.current);
    poseCallback.current?.(pose, s.clock, s);
    if (sun.current) followSun(sun.current, pose, state.camera);
  });

  return (
    <>
      <SceneLights lighting={theme.lighting} sunRef={sun} />
      {children}
      <CarModel ref={car} spec={spec} lamps={theme.carLamps === true} />
    </>
  );
}
