# Plan

Status legend: [x] done · [~] in progress · [ ] not started

**Where things stand (3 November 2026).** Milestones 1–4 are done. Of 5–8,
the Garage, car models, economy, saves and Game IDs, i18n, Settings (language
and camera), the touch HUD, the Alpine, Coastal and Desert stage types, towns on every third stage,
the cinematic camera, replays, Vercel deployment and sound are in;
post-processing and quality tiers, weather and night, pace
notes and live splits, and the service-park hub are not. Milestone 9
(Capacitor) has not started. What the game does today is described in
[GAMEPLAY.md](GAMEPLAY.md) and [CONTENT.md](CONTENT.md); day-by-day changes
are in [../CHANGELOG.md](../CHANGELOG.md).

## 1. Scaffold — [x]

- [x] Next.js App Router + React 19 + TypeScript strict
- [x] Tailwind CSS 4, R3F + drei, Zustand
- [x] Vitest (unit) + Playwright (e2e) with a smoke test each
- [x] ESLint (zero warnings) + Prettier
- [x] CLAUDE.md, docs/BRIEF, PLAN, ARCHITECTURE, DECISIONS
- [x] `pnpm check` script + GitHub Actions workflow
- [x] Minimal typed i18n dictionary so components never hold literals

## 2. Vehicle sim + flat test track + chase camera — [x]

- [x] `src/game/vehicle`: bicycle model, friction circle, weight transfer,
      surfaces, torque curve, 5-speed auto (manual via env), turbo, handbrake
- [x] Suspension spring/damper over terrain height, airtime + landings
- [x] Fixed 120 Hz stepper (`FixedStepper`) with render interpolation
- [x] `KeyboardControls` → `ControlInput`; `DrivingSession` runtime outside React
- [x] Flat test track (tarmac ring, gravel/snow/mud pads, jump ramp) + `ChaseCameraRig`
- [x] Speed readout + backtick debug overlay (10 Hz telemetry store)
- [x] Unit tests: top speed per car, 0–100, braking distance, grip ordering,
      off-road drag, reverse, handbrake, ramp airtime, turbo, determinism

## 3. Terrain, road, checkpoints, timing, Forest — [x]

- [x] `StageGenerator`: seeded (game seed, region, index) Catmull-Rom road,
      heading clamped to ±63° of a main axis so it never self-crosses
- [x] `TerrainField`: simplex fBm, road bed smoothed + grade-limited (12%),
      corridor blended flat; surface = stage surface on the road, grass off it
- [x] Terrain chunks (64 m, 32² quads) meshed in a Web Worker, streamed by
      `ChunkStreamer`; sync fallback when workers are unavailable
- [x] Road ribbon pieces, edge lines, marker posts; start/checkpoint/finish arches
- [x] Instanced, chunked scenery (trees, bushes, rocks) + tree/rock colliders
- [x] `StageRun`: countdown, gated checkpoints (order enforced), penalties,
      repair fees, respawn at last checkpoint (R)
- [x] Prize formula (length × surface × pace vs par × loop) + records
- [x] Minimal stage HUD: timer, checkpoints, money, countdown, result panel
- [x] Free-roam test track kept at `/?track=test`

## 4. Cockpit + Isometric cameras, V cycling, reduced motion — [x]

- [x] `CockpitCameraRig` (eye on the chassis, glance into corners, cabin hidden), `IsometricCameraRig` (long lens, 55° pitch, stage axis + 45°, zoom)
- [x] `C` / `V` cycle; Camera dropdown in Settings; rigs swap via `createCameraRig` and snap
- [x] Replay after the finish: the run is recorded every sim step and the result panel offers "Watch replay"; the car follows the recording with no control, C and Settings still switch camera, Esc, "Exit replay" or the end of the recording returns to the results
- [x] Cinematic camera (fourth view): a broadcast-style director with trackside, helicopter, chase-car, camera-car and reverse tracking shots, 180°/30° cut rules, terrain-aware placement, reduced-motion variant
- [x] Interior view behind the wheel with a modelled cabin (`CarInterior`): working speedo/tacho, turning wheel, seats, pillars
- [x] Reduced motion: level head in the cab, no roll / FOV kick in chase
- [ ] Look-around in the interior view (drag / arrows) — later

## 5. HUD, service park, Garage, car models, economy tests — [ ]

- [x] Stage progress bar down the left edge with checkpoint ticks and a finish flag
- [x] Garage panel: Upgrades (7 cards, per-level pricing, applied via `applyUpgrades`) and Dealership carousel with a spinning 3D preview
- [x] Car models: coupé, saloon and Group B built from primitives in the hatchback style, proportions measured from the reference GLBs
- [x] Economy tests for upgrade pricing/effects, catalogue and store purchases; save v2 migration
- [x] Grip rework: steering assist, friction ellipse, rear grip bias — every car composed under power and off-throttle (unit-tested)
- [x] Tyre marks: one-mesh ring buffer fading from the oldest end, per-surface ink, Settings toggle
- [x] H hides and shows the HUD chrome for a clean view; dialogs, the countdown and touch controls stay
- [x] Dealership preview centred on the car; garage modal responsive (phone portrait/landscape, tablet, desktop)

## 6. Save system, API route, Game ID URL, start/continue — [ ]

- [x] Versioned `SaveFile` + Crockford Game IDs in `src/game/save`, unit-tested
- [x] Device-first saves (Web Storage) pushed to `/api/games/[id]` (file-backed), newest-wins merge
- [x] Autosave on start, after progress, every minute, on hide/unload and on leave
- [x] Splash: driver name + Game ID, Continue for returning players, `?game=` deep link
- [x] Game panel: driver, Game ID + Copy, sync status
- [x] Splash backdrop: live attract-mode drive (`RoadFollower` + chase camera) under a dark overlay; parked under reduced motion
- [ ] Delete this game, privacy policy link

## 7. i18n ES/IT, Settings, quality tiers, post-processing, audio — [ ]

- [x] Settings panel scaffold with Language (EN/ES/IT); HUD toolbar with Restart / Settings / Game
- [x] Audio: synthesised engines per car, tyres per surface, wind, impacts; stage ambience per type and weather; crowds; UI and stage cues (CC0 recordings, clean beeps); menu and stage music; Settings › Sound, M to mute, settings saved on the device
- [x] CC0 ambience recordings per stage type, weather and dusk over the synthesised beds; the game's music tracks in shuffled rotation; general / ambient / driving / music volume with toggles
- [x] Controller support: analogue steering and pedals, menus from the pad, vibration with a Settings switch
- [x] Touch-first responsive HUD: safe-area frame, icon-only toolbar on narrow widths, on-screen steer/pedal pads merged with keyboard input

## 8. Regions, weather, night, polish, smoke tests, screenshot script — [ ]

- [x] Alpine region in the loop: snow-dusted asphalt (or cleared tarmac), snowfields, frosted pines, bigger hills, sharper bends

- [x] Coast region in the cycle: the land first (a meandering water line, a beach, a terraced low-poly rock band, a scrub hillside with outcrops), then a wide tarmac corniche drawn on it that follows the shore and climbs the hillside in fitted hairpin stacks; dry-stone walls of rounded stones (colliders) on whichever edge the ground falls away, a flat sea that follows the car, sand, wet-sand and rock-mask ground colours, scenery placed by terrain

- [x] Desert region in the cycle: a packed-sand piste (new `sand` surface, soft `dune` off it) graded through a dune sea of ridged noise, oases planned along the road as flattened hollows with a pool, a ring of date palms and scrub

- [x] Arctic region in the cycle: a flat Finnish winter stage on snow-dusted asphalt between heaped snow banks the wheels climb, walled by tall snow-capped spruces; the cycle grew to eighteen stages (save v6)

- [x] Deploy-ready for Vercel: Supabase Postgres save store (migration in `supabase/`), URL resolution from Vercel env, security headers, `docs/DEPLOY.md`

- [x] Town sections on every third stage: the route threads a level street grid with right-angle turns, blocked side streets closed by cones, direction boards, low-poly buildings, pavements and lamp posts; reworked as villages with unbroken facades and garden walls behind every pavement, kerb-return junctions traced exactly against the ribbon, flower boxes under the windows, and trees and bushes in the yards and walled corners

## 9. Capacitor iOS/Android, docs/ANDROID.md — [ ]

## 10. Career mode — [x]

- [x] Ten regions × ten shared stages (`CAREER_SEED`), villages, long stage, region finale (no circuits)
- [x] 36 invented rivals with a seeded pace model, calibrated on the headless autopilot
- [x] WRC points, finale bonus, stage table and standings with movement
- [x] Own wallet, retry entry fee, top-three unlocks, trophies, save v17
- [ ] Play-test the pace calibration with human runs
