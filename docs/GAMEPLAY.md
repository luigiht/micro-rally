# How Micro Rally plays

What the player meets today, with the numbers behind it. The original intent
is in [BRIEF.md](BRIEF.md); where the game has grown past the brief, this
document is the one to trust. Constants live in `src/game` and are quoted
here as of 2 November 2026.

## Starting and continuing

- The start screen first asks for a mode: **Free play** (everything
  below), **Career** (see [Career](#career)) or **Multiplayer** (see
  [Multiplayer](#multiplayer)). A `?game=` link opens Free play directly
  and a `?session=` link opens Multiplayer's join form.
- Free play and Career ask for a driver name and, optionally, a Game ID. An
  empty ID starts a new game with a fresh random seed; a pasted ID loads
  that game. Returning players on the same device get a Continue button.
- A Game ID is eight characters of Crockford base32 (no I, L, O or U). It is
  the only key to a game: anyone who has it can play it, and the UI says so.
  It also sits in the URL as `?game=…`, so a bookmark resumes the game.
- Progress is saved on the device first and then online under the ID.
  Autosave runs on start, 2.5 s after progress changes, every minute, when
  the tab is hidden or closed, and on leaving. If the server is unreachable
  the save stays local and the Game panel says so; the next save retries.
- **Exit game** in the Game panel returns to the start screen, saving
  first; the start screen offers Continue for the same game.

## Career

- **Ten regions, ten stages each**, one region per rally stage type, opened
  in order: Pinewood, Autumnal, Lakeland, Moorland, Greenvale, Coastal,
  Savanna, Alpine, Arctic, Desert (`CAREER_REGIONS`). Every player drives
  the same hundred stages (one fixed seed), so times compare.
- **A region's rhythm.** All ten stages are the region's type; the Career
  has no circuits (those are free play's and multiplayer's). Stages 1–9 get
  a little longer each time (85 % to 115 % of the type's usual length) and
  the finale, 10, matches 9; 3, 6 and 9 carry a village where the type
  builds them (Pinewood, Autumnal, Greenvale, Alpine); 6 is the long stage
  (×1.4). The
  difficulty loop (longer roads, tighter bends, more relief) steps up every
  two regions.
- **The field.** Nine rivals per region: six regulars who enter every
  region, three specialists who race only at home (the Arctic's ice
  expert among them). Each has a name, a nationality, one of the nine
  rally-ladder cars, a skill, a consistency and a personality (aggressive,
  steady, veteran, rookie). Their times are simulated from the stage, the
  same on every retry, with the odd puncture or spin (+5–20 s; rarer for
  veterans, commoner for aggressive drivers and rookies).
- **Pace.** The starter hatchback, unupgraded and driven well, places
  mid-field in Pinewood; about 5 % quicker contends for the win there. Each
  region's field is faster than the last, so the Desert needs roughly 15 %
  more pace: upgrades and a better car. All constants: `PACE_TUNING`.
- **Points.** 25-18-15-12-10-8-6-4-2-1 per stage, plus 5-4-3-2-1 for the top
  five of the finale. The result panel shows the stage table (position,
  driver, car, time, gap, points) and the championship with arrows for
  places gained or lost.
- **Progress.** A stage opens once the one before it is finished. Any
  finished stage can be driven again, and only the best time counts; a
  retry (Drive again, Retry or Restart stage) costs an entry fee of a tenth
  of the stage's prize at par (about $120 at first), never more than you
  have. Finishing a region in the top three opens the next one; winning it
  earns its trophy. Neither is ever taken away.
- **Money.** The Career keeps its own wallet, cars and upgrades, starting at
  $0 and the Rally Hatch; every finish pays the usual prize into it. Free
  play's money and garage are untouched. Both live in the same Game ID.
- **The hub** lists the regions (locked, finished with a place, or
  champion), the picked region's stages with your best time and place,
  and its championship; it opens the Garage and Settings. The Game panel
  in a Career stage has Career hub in place of the stage list.

## Multiplayer

- Two drivers share a **session**: one seed, so identical stages, and a
  fixed run of 3, 6 or 9 stages. The host ticks the **stage types** the
  session uses (all by default); its stages take them in turn, in the
  picker's order (Pinewood, Alpine, Greenvale, Coastal, Arctic, Autumnal,
  Desert, Lakeland, Urban, Circuit), with towns on every third rally stage and late runs (every
  third Arctic stage at dusk, every other Coast stage at sunset) as in the
  career. **Each driver picks their own car** in the lobby, any in the
  catalogue; driving their first stage locks it in for the session. The
  scoreboard shows each driver's car under their name ("Choosing a car…"
  until then) and each stage's type. There is no money, garage or saved
  career; the session is the save.
- The host creates the session and shares its Session ID (same format as
  a Game ID) or link; the second driver joins with a name. A
  third is turned away. Each device keeps a private seat key, so Continue on the
  join form, or the link, gets back into the session.
- The lobby shows the scoreboard and the next step. A driver can run the
  current stage whenever they like, but **nobody moves on until both have
  finished or retired it**. The lobby checks for the other driver every
  4 seconds.
- **Driving together.** While both drivers are on the same stage, each sees
  the other's car on the road with their name above it, about a second
  behind real time, and the other driver's initial beside the progress bar.
  The cars pass through each other, and the other car fades when it gets
  close so it never blocks the view. It disappears a few seconds after the
  other driver leaves the stage, and during a replay.
- The **first finished run counts**: the result panel has no Drive it again.
  Before the finish, Restart stage and Back to lobby start the run
  over, and Retire from stage (after a confirmation) scores nothing for it.
- **Points per stage.** Pace: 1000 × the prize curve against par (300 at
  double par, 1000 at par, 1250 at 20 % under). Once both have run the
  stage: +300 for the faster driver and +50 for each section between
  checkpoints a driver was faster on. Air time: +50 per second in the air
  over jumps, counted with pace as soon as the run is in (the run sends it;
  the server refuses more than a quarter of the time). A retirement scores 0, and a tie
  gives neither driver the win. Points shown before both have run a stage
  are marked provisional. After the last stage, the higher total wins the
  session, or it is a draw.

## A stage

1. **Countdown.** Three seconds, then GO. The car cannot move before GO.
   It waits just short of the start line, under a chequered gantry. On a
   rally stage a pair of red-disc boards with a stopwatch stands just
   before the line.
2. **Checkpoints.** Two to six gates, evenly spaced, plus the finish; they
   must be crossed in order and inside their width. Each is marked by a pair
   of rally time-control boards and a tick on the progress bar. The finish
   is another chequered gantry, with red-disc boards carrying a chequered
   flag (the "flying finish") on a rally stage.
3. **Penalties.** Hitting a tree, rock, house or wall at 3 m/s or more costs
   2 s and a $25 repair fee, at most once a second. Off the road the car
   drags through grass (or snow in the Alps).
4. **Air time.** Each spell off the ground of at least 0.3 s counts as a
   jump when the car lands (or crosses the finish in the air); bumps and
   crests below that earn nothing, and one jump counts at most 3 s, so a
   cliff can't be farmed. A reset mid-air drops the spell.
5. **Reset.** `R`, or the back-to-checkpoint button beside Pause on touch
   devices, respawns 6 m past the last checkpoint passed (or at the start),
   facing down the road. The stage clock keeps running.
6. **Finish.** The result panel shows the time, the hit penalties inside
   it (how many hits and the seconds they added), par, previous best, prize
   money, air time and its bonus, and repairs, with Drive it again, Watch replay and Next stage.
7. **Replay.** The run is recorded every physics step from GO until three
   seconds past the finish, tyre scrub included. During the replay the car
   follows the recording, the clock, checkpoints and progress bar replay
   with it, the tyre marks are laid again as the car passes (braking
   lock-ups and slides alike), driving keys do
   nothing, `C` and Settings still switch camera, and `H` still hides the
   HUD. Esc, "Exit replay" or the end of the recording returns to the
   result panel.

## A circuit race

Every tenth stage (10, 20, 30, …) is a closed race circuit, never two in a row,
instead of a rally road. The car starts on pole, on the grid behind a
chequered start/finish line under a gantry, and races three laps on total
time. Each lap has three sector boards; the HUD shows "Lap n/3" in place of
the checkpoint count, and the fastest completed lap once there is one. The
result panel lists every lap time and the best lap under the total. Red and
white kerbs line the corners (tarmac, with a low bump), gravel traps sit on
the outside of the fast ones, grass elsewhere, and Armco runs both sides
with catch fencing where the runoff is widest and along the main straight;
hitting a barrier is a hit like any other (2 s and $25). `R` respawns past
the last sector board or lap line passed.

## Par and prize money

- **Par time** is the stage length divided by the stage type's par speed (15 m/s
  Pinewood, 13.5 m/s Greenvale, 14 m/s Alpine) times a surface factor (tarmac 1.12, gravel 1,
  mud 0.85, snow 0.82, sand 0.9), plus 12 s when the stage has a town.
- **Prize** = $800 per kilometre × surface difficulty (tarmac 1, grass 1.1,
  gravel 1.15, sand 1.2, mud 1.3, snow 1.35) × pace factor × (1 + 0.25 per
  loop).
  The pace factor rises to +25 % for beating par by 20 % and falls to a 0.3
  floor at double par. Penalty seconds are part of the time the pace factor
  reads. Repair fees are deducted at the finish.
- **Air bonus** = $50 per second in the air over jumps × (1 + 0.25 per
  loop), paid on top of the prize. A stage with three Greenvale jumps adds
  a little over $100. A stage of
  the usual 1.5–2 km pays about $1500 at par.
- **Records.** The best time and splits per stage are kept in the save; a new
  record is called out on the result panel.

## Progression

- Every ninth stage (9, 18, 27…) is a city, and every tenth (10, 20,
  30…) a circuit race; where the two would meet (stage 90, 180…) the city
  keeps the stage and the circuit is the next one. The stages between run
  through a ten-type rally mix in turn: Pinewood, Alpine, Greenvale, Coastal,
  Arctic, Autumnal, Desert, Lakeland, Moorland and Savanna, so a type never runs twice in a row.
  Each type has one fixed road surface, except Lakeland, whose road changes
  between tarmac and mud along its length.
  Lakeland joined last (save v14), so the first seven rally stages kept their
  types, Moorland after it (save v15) for the first eight, and Savanna after
  that (save v16) for the first nine; best times on later stages whose type or
  village changed were cleared.
  Every six stages the roads lengthen by 25 % and the bends tighten a
  little, so there is always a next stage.
- Greenvale stages are Riviera mountain roads in the Monte Carlo manner:
  tarmac that hardly ever runs straight, between big ridged mountains, and
  once or twice a stage a stack of two hairpins climbing or dropping a
  hillside. The asphalt stands 15 cm above its gravel shoulders, so a wheel
  off the edge drops onto them.
- Lakeland stages are Swedish summer: low wooded hills among many lakes.
  The narrow lane (as narrow as the Autumnal's) sweeps round the lakes'
  edges, often filling the inside of a bend with water, for a third to two
  thirds of its length within 20 m of a lake, rolls over the low hills
  between them without hairpin climbs, and once a stage (twice from the third loop) crosses a
  lake on a long concrete bridge with guard rails. It runs on worn tarmac, 400–700 m at a time,
  broken by short mud stretches of 100–200 m, with mud tracked onto the tarmac where
  they meet; bridges are always tarmac. Driving into a lake, the car
  wallows as in soft sand.
- Savanna stages are a Kenyan safari: long fast red murram tracks across
  golden grassland past flat-topped acacias, sisal and giraffes and zebras,
  with volcanic cones on the horizon. Fast cars throw red dust behind them;
  stretches of powdery fech-fech grip and run a little less; a river or
  three crosses the road, and crests throw the car into the air.
- Alpine stages always snow: flakes drift down round the car and a pale
  winter mist hides the far slopes (looks only; the grip is the snow road's).
- Moorland stages are a Welsh forest rally in the rain: wet slate-grey
  gravel with no painted lines over open moor of bracken and heather, through
  dark spruce plantations, past sheep, wooden fences and dry-stone
  walls, with no houses and no bridges. It always rains there: streaks fall
  round the camera, the mist closes in, and every tyre grips a tenth less.
  Six to ten watersplashes lie right across the road in its dips; wading
  one throws up a fan of spray and costs roughly 5–15 km/h (the par time
  allows for them), without spinning the car.
- Every third rally stage carries a town: the route leaves the open road,
  threads a village of right-angle corners, narrow streets and blocked side
  streets, and rejoins the stage. Counted along the mix, villages come round
  Pinewood, Autumnal, Greenvale and Alpine; Coastal, Arctic and Desert build
  none, so a town slot that falls there stays open road, and cities and
  circuits are never counted. Should the mix ever hold a multiple of three
  types, the villages step on by one stage each time round it, so every
  village type keeps getting them.
- Any stage up to the first unfinished one can be driven again from the
  Game panel's stage list.

## Stage types

| Stage type | Surface        | Off road            | Terrain                                   | Base length | Par speed |
| ---------- | -------------- | ------------------- | ----------------------------------------- | ----------- | --------- |
| Arctic     | snow           | snow                | snow banks and spruce walls               | 1900 m      | 16 m/s    |
| Circuit    | track          | grass, gravel traps | parkland racing, kerbs                    | 3 laps      | 20 m/s    |
| Autumnal   | mud            | grass               | autumn trees, crowds, mud ruts and jumps  | 1800 m      | 15 m/s    |
| Pinewood   | gravel         | grass               | soft, wooded hills                        | 1800 m      | 15 m/s    |
| Alpine     | snow           | snow                | sharper bends and frosted pines           | 1500 m      | 14 m/s    |
| Greenvale  | tarmac         | grass               | mountains, hairpin stacks, mixed woods    | 1800 m      | 13.5 m/s  |
| Urban      | tarmac         | grass               | city streets and roundabouts              | 1700 m      | 13 m/s    |
| Coastal    | tarmac         | grass               | limestone cliffs and sea                  | 1600 m      | 15 m/s    |
| Desert     | sand           | dune                | dunes and oases                           | 1900 m      | 16 m/s    |
| Lakeland   | tarmac and mud | grass               | low hills, lakes, long bridges, pines     | 1900 m      | 14 m/s    |
| Moorland   | wet gravel     | grass               | moor, spruce plantations, watersplashes   | 1900 m      | 14 m/s    |
| Savanna    | murram         | grass               | plains, acacias, fech-fech, rivers, cones | 2000 m      | 16 m/s    |

Three stage types grip harder than their surface alone: the Arctic's
studded tyres ×1.45 (with quicker, deeper steering), the Alpine's winter
tyres ×1.35 and the Autumnal's mud tyres ×1.3. Lakeland's mud tyres (×1.6,
so its firm mud grips nearly as well as tarmac) work on its mud stretches only; its tarmac grips as tarmac always does, and
its par time is priced stretch by stretch. The cars climb the snow and
mud hills instead of spinning their wheels, though mud's drag still holds
the slowest cars back.

On a Coastal stage the road follows the shore a few metres back from a
terraced cliff, the sea below to seaward, a scrub hillside above, and once or
twice climbs that hillside in a stack of two hairpins before coming back
down. Each coast is its own: the sea lies on the left of travel on about half
of them, the bays run from short coves to long lazy sweeps, and later loops
add sharper headlands. A rough dry-stone wall runs along whichever edge the ground falls away
(the car bounces off it); where the cliff is low the bank is sand the car can
drive down and back up. An Urban stage is a city from start to finish: blocks
of two to four lanes turning mostly right angles (with the odd skewed corner,
gentle kink and sweeping avenue), a roundabout or more to circle, tram tracks
to cross (the car feels the rails), apartment blocks and offices on streets
that climb and dip. Night exists as a name only (a Greenvale clone) and is not yet in the loop. Each stage
also rolls a weather (clear or overcast) into its brief; rendering does not
react to it yet.

## Cameras

`C` cycles Chase → Interior → Isometric → Cinematic; Settings has the same
choice. The mouse wheel zooms the chase, isometric and cinematic views; on a touch
screen a two-finger pinch on the view does the same (`PinchZoom`).

- **Chase.** Behind and above the car, trailing its motion, pulling back
  with speed, leaning a little toward where the car is sliding; level
  horizon over jumps.
- **Interior.** Behind the wheel inside each car's own modelled cabin:
  working speedo and tacho, a wheel that turns, gear lever and turbo lamp,
  a small glance into the steering.
- **Isometric.** A long lens from high above and behind the stage's axis;
  only the car turns on screen.
- **Cinematic.** Broadcast-style coverage that cuts between trackside TV
  cameras on the verge ahead (panning and zooming with the car until it
  passes), a helicopter, a low chase car, a camera car alongside and a
  reverse tracking shot, keeping to the 180° and 30° editing rules.

Under `prefers-reduced-motion` the chase camera drops its roll and speed
zoom, the interior keeps a level head, and the cinematic camera fixes its
lens, grounds the helicopter and holds shots longer.

## HUD and controls

The HUD shows the stage clock, checkpoints passed, the pace note, penalties,
money, a progress bar down the left edge with checkpoint ticks and a finish
flag, and speed and gear bottom right. The toolbar carries Settings and Game (on touch
devices a Pause button opens a menu of Game, Garage and Settings, and a
back-to-checkpoint button beside it does what `R` does).
`H` hides all of that for a clean view; dialogs, the countdown and the touch
controls stay. The backtick opens a debug overlay (fps, draw calls, physics
state).

| Key                   | Action                                                  |
| --------------------- | ------------------------------------------------------- |
| `W` / `S` · `↑` / `↓` | Throttle / brake; hold brake to reverse                 |
| `A` / `D` · `←` / `→` | Steer (speed-sensitive lock)                            |
| `Space`               | Handbrake                                               |
| `Shift`               | Turbo, once fitted in the Garage                        |
| `R`                   | Back to the last checkpoint                             |
| `C`                   | Switch camera                                           |
| `H`                   | Hide or show the HUD                                    |
| Mouse wheel           | Zoom the camera                                         |
| Two-finger pinch      | Zoom the camera on a touch screen                       |
| `` ` ``               | Debug overlay                                           |
| `Esc`                 | Close any panel, leave a replay, or open the Game panel |

Touch devices get steer pads bottom left, with a turbo pad (a pixel-art
turbocharger) over steer-left once the car has a turbo, brake and gas pads
bottom right (hold brake to reverse), a pedal-shaped handbrake button, the
Pause button and, left of it, an undo-arrow button that puts the car back at
the last checkpoint (greyed out until the countdown ends, like `R`).
Keyboard and touch input merge, so a laptop with a touchscreen
can use both. On touch devices the HUD stack hugs the top-left: the clock,
then a row of a flag and the checkpoints passed beside a dollar bill and the money
(the words stay for screen readers), then any penalties, then the pace note,
left-aligned so it clears the countdown.

A **controller** (any gamepad the browser reports with the standard layout;
Xbox names below) works alongside the keyboard and the touch pads, merged
the same way. Its triggers and stick are analogue: half a trigger is half
throttle, and the stick steers in proportion, on a curve (power 1.6 past a
12 % dead zone) that is finer near the centre.

| Control                | Action                                               |
| ---------------------- | ---------------------------------------------------- |
| `RT` / `LT`            | Throttle / brake; hold brake to reverse              |
| Left stick · D-pad ◀ ▶ | Steer (the D-pad at full lock)                       |
| `A`                    | Handbrake                                            |
| `X`                    | Turbo, once fitted                                   |
| `Back` / `Select`      | Back to the last checkpoint                          |
| `Y`                    | Switch camera                                        |
| D-pad ▲                | Hide or show the HUD                                 |
| `Start`                | What `Esc` does: close a panel, or open the Game one |
| `LB` / `RB`            | Shift down / up (manual gearbox, a development flag) |

With a panel or the result panel open, and on the start screen and in the
lobby, the pad works the menus instead: D-pad or left stick moves the focus
through the controls in order (held, it repeats), `A` presses the focused
one, `B` goes back, and left/right on a slider or dropdown changes its
value.

**Vibration** comes from the same mix the car's sound is made of: a thump
on a landing and a jolt on a hit, both scaled by how hard; a kick entering a
watersplash; a short tick when the surface under the car changes at speed;
and a light buzz while the tyres slide, lock or run on a loose surface. It
is silent on smooth tarmac, while the game is paused, in a replay, after the
finish, under reduced motion and while the player is on the keyboard or the
touch pads.

## Garage

Open from the HUD (or the pause menu). Changes apply at once, even
mid-stage.

### Upgrades

Each level costs the previous price times the growth factor, rounded to $10.

| Upgrade    | Levels | Level 1 | Growth | Effect per level                                                 |
| ---------- | ------ | ------- | ------ | ---------------------------------------------------------------- |
| Engine     | 3      | $600    | 1.6×   | +10 % peak torque                                                |
| Turbo      | 2      | $900    | 1.8×   | Fits a turbo (`Shift`): +25 % drive force, +15 % more at level 2 |
| Tyres      | 3      | $400    | 1.6×   | +6 % grip, +5 % cornering stiffness                              |
| Suspension | 3      | $450    | 1.6×   | +8 % spring, +10 % damping, more stability over bumps            |
| Brakes     | 2      | $350    | 1.7×   | +12 % braking                                                    |
| Gearbox    | 2      | $500    | 1.7×   | 30 % quicker shifts, +2 % drivetrain efficiency                  |
| Weight     | 2      | $700    | 1.9×   | −5 % mass                                                        |

### Dealership

Fourteen cars in showroom order, each a distinct procedural body (see
[CONTENT.md](CONTENT.md)). Buying is one-off; switching between owned cars
is free. Showroom bars for power, grip and agility are derived from the
physics so they cannot drift from the truth.

| Car                   | Price   | Note                             |
| --------------------- | ------- | -------------------------------- |
| Rally Hatch           | free    | The starter                      |
| Tricolore Coupé       | $4,500  | Group 4 wedge, light and twitchy |
| Sochaux T16           | $6,500  | Group B hatch                    |
| Boreal Saloon         | $8,000  | Four-door WRC saloon             |
| Riviera WRC           | $11,000 | WRC hatch                        |
| Tempesta Group B      | $14,000 | Group B monster                  |
| Schwaben SC Rallye    | $16,000 | Rear-engined Group B coupé       |
| Edelweiss S1          | $18,000 | Short-wheelbase Group B coupé    |
| Albion RS Hatch       | $21,000 | Three-door WRC hatch             |
| Sirocco Dakar Truck   | $26,000 | "Special": a rally-raid truck    |
| Mulsanne LM Prototype | $29,000 | "Special": a 1970 Le Mans coupé  |
| Toro Dakar Buggy      | $32,000 | "Special": a rally-raid buggy    |
| Dieppe Berlinette     | $35,000 | "Special": a 1970s berlinette    |
| Woking V6 Turbo       | $40,000 | "Special": a turbo F1 car        |

### Pace notes

Under the clock a co-driver's card calls the next corner, read off the road's
geometry as a rally book grades it: a side and a grade from the corner's
tightest sustained radius (averaged over 10 m) and its total turn.

| Call     | When                                                  |
| -------- | ----------------------------------------------------- |
| 6 … 1    | Radius up to 120, 75, 48, 30, 20 and 13 m             |
| Square   | 70–110° on a radius of 12 m or less (junctions)       |
| Acute    | 115° or more on 16 m or less                          |
| Hairpin  | 150° or more on 26 m or less (open ones too)          |
| Long     | A numbered corner turning 100° or more                |
| Into/and | The next corner starts within 20 m: into when tighter |

Cards run red (acute, hairpin) through orange and yellow to green (6), but
the arrow's shape and the number carry the call on their own. The card shows
the distance to the corner in 10 m steps, holds through it and moves on to
the next once the car is out; screen readers hear the call when it changes,
not the distance. On circuits the notes repeat every lap. Settings turns
them off.

## Settings

Language (English, Spanish, Italian), camera, sound, the controller (which
one is connected, and a Vibration switch) and the full controls table for
keyboard and touch, with the controller's table above it while one is
connected. Graphics quality tiers and steering options
from the brief are not built yet. Settings are remembered on the device.

## Sound

Sound starts with the first click, tap or key (a modifier key alone doesn't
count in browsers). The car is synthesised in the browser: each has its own
engine note (cylinder count and firing character, turbo whistle and
blow-off), with a gear-change clunk; there are no overrun pops. The tyres sound like the surface
under them and squeal when they slide on tarmac; wind rises with speed;
landings, hits and fords have their own sounds. The interior view muffles
the exhaust and wind, far cameras hear the car quieter, and the car pans
with where it sits on screen. Each stage type has its ambience: a CC0 field
recording where one fits (fetched for that stage only, about 200 KB each)
over synthesised wind, water and calls, which also cover if a file can't
load. Rain brings rain and thunder, and dusk brings crickets and owls.
Crowds murmur as the car nears them and cheer at checkpoints, jumps and the
finish. Gear shifts, the blow-off, the handbrake, crashes, landings and fords
are recordings; a slide or a locked wheel on tarmac screeches like a real
tyre (grainy bands near 1.2–1.7 kHz that fall as the car slows), and on
loose ground the slide has the surface's own sound: gravel sprays, snow
creaks, sand pours, mud squelches; the start lights beep like a timing clock
(a long tone on go), a split double-beeps, a hit makes only its crash (no
penalty sound), and the finish
sounds an air horn (twice for a new best). The music is the game's two
tracks in shuffled rotation, one after the other (never the same twice in a
row), in the menus and on the stages; it pauses while its level is zero.
The ambience and crowds sit well under the car, so the engine, tyres and
brakes lead. Opening a panel pauses the car's sound and lowers the ambience.

Settings › Sound: general volume (everything, menus included), ambient
volume (wind, wildlife, weather and crowds, kept under the car even at full)
driving volume (engine, tyres, brakes and impacts) and music volume, each a
slider with an on/off toggle beside it, and a "While driving" switch on the music row (off
keeps the music to the menus); M toggles all sound. There is one level of
sound detail on every device. The sound settings are kept on the device and
in the game's save, so continuing a Game ID elsewhere brings them along.

## Accessibility

Keyboard-only play (and controller-only play, menus included), visible focus rings, labelled controls and dialogs,
`prefers-reduced-motion` handling as above, and a colour-blind-safe HUD
palette (ink on paper, with the rally orange for emphasis only).

## Development aids

- `/?track=test` opens the flat proving ground (tarmac ring, gravel, snow and
  mud pads, a jump ramp) with no stage or timing.
- `/?spawn=<metres>` starts a stage that far along its road, with the
  checkpoints behind the spawn counted as passed, so a finish can be reached
  quickly; `/?spawn=town` starts 120 m before the stage's town.
- `/?autopilot[=<km/h>]` lets the car drive the stage itself (pure-pursuit
  steering, speed read from the bends ahead and the surface's grip). It also
  puts a small Autopilot window over the start screen: pick a car (any in
  the catalogue), a stage type (the rally types, City or
  Circuit) and a top speed, and Start drives an unsaved demo on fresh roads,
  moving on to the next stage of that type 4 s after each finish (it waits
  while a panel or the replay is open). While it runs, the window folds to
  a summary with Change (Restart draws new roads), Stop and Hide; Hide or P
  tucks the window away while the rest of the HUD stays (for recordings),
  P brings it back, and H hides it with the HUD. Continue on the
  start screen still drives the saved career on autopilot. And
  `/?shot=<kind>` holds the cinematic camera on one shot kind; the video
  recorder in `my-video/scripts/record.mjs` uses both. All of these are
  ignored in production builds.
