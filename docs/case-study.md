---
title: 'Micro Rally — designing a cozy rally game for the browser'
summary: 'From a one-page brief to a 14-car, 12-stage-type rally game with career, multiplayer, sound and controller support, in six weeks.'
role: 'Product designer, art director and creative lead'
timeline: '29 October – 13 December 2026 (6.5 weeks)'
platforms: 'Web (desktop, phone, tablet), installable app, macOS and Windows'
tools: 'Figma Make, Claude Code, Next.js, React Three Fiber, Playwright'
cover: images/hero.webp
---

# Micro Rally

**A cozy, low-poly rally game that runs in the browser.** Drive procedurally
generated stages, earn prize money, upgrade your car, then take on a career
or race a friend. Free, with no accounts, no ads and no tracking.

![Micro Rally: a rally hatchback on a gravel stage through a pine wood](images/hero.webp)

| Role                                         | Timeline                | Platforms                               | Team                                        |
| -------------------------------------------- | ----------------------- | --------------------------------------- | ------------------------------------------- |
| Product design, art direction, creative lead | 6.5 weeks, Oct–Dec 2026 | Web, phones and tablets, macOS, Windows | Me, with Claude Code as engineering partner |

---

## At a glance

- **12 stage types**, each with its own surface, landscape and story: from a
  Finnish winter rally to a Kenyan safari.
- **14 cars**, from a free rally hatchback to a turbo Formula One car, all
  original designs modelled in code.
- **3 ways to play:** Free play, a 100-stage Career and asynchronous
  Multiplayer.
- **Keyboard, touch and controller**, in English, Spanish and Italian.
- **323 logged design and technical decisions**, 687 automated tests and
  135 commits in six and a half weeks.

---

## The process

I ran the project through the five stages of design thinking:
**Empathise, Define, Ideate, Prototype and Test**.

```
Empathise → Define → Ideate → Prototype → Test
                       ↑                    │
                       └── play, note, fix ─┘
```

The stages weren't a waterfall. The first pass through Empathise and Define
took a day and produced the brief. After that, every feature (a stage type,
a car, a game mode) went through its own small Ideate → Prototype → Test
loop, often several times a day. Testing kept sending me back to the
definition, too: some guardrails, like "public-domain sound only", were
written mid-project when a new feature needed them.

---

## 1. Empathise

### The landscape

Most racing games pull towards one of two poles: hardcore simulation, or
loud arcade games full of loot boxes and timers. Neither suits someone with
five minutes and a phone. I saw room for something in between and much
smaller: a game that respects the player's time and attention.

### The people and their moments

This was a self-initiated project, so research was lightweight and
honest about it. I sketched three players from the situations I wanted the
game to fit, then tested every build against them by playing it in those
situations myself.

| Player                     | Context                                     | Needs                                        | Frustrated by                                           |
| -------------------------- | ------------------------------------------- | -------------------------------------------- | ------------------------------------------------------- |
| **The five-minute player** | A phone held sideways, on a sofa or a train | One stage, one upgrade, done                 | Sign-ups, tutorials, timers, controls covering the road |
| **The tinkerer**           | A laptop or a controller, at a desk         | Shave a second off a record, learn every car | Unfair or random results, numbers that lie              |
| **Two friends**            | Different devices, different evenings       | Race the same stages without meeting online  | Having to be online at the same time                    |

### Learning from real rallying

Rally has its own language, and the game needed to speak it to feel
authentic:

- **Co-drivers' pace notes.** Real co-drivers grade corners from 1
  (tightest) to 6 (barely a bend), add "square", "acute" and "hairpin", and
  link corners that follow each other ("4 into 2"). That became the model
  for the in-game co-driver.
- **Places with a character.** I collected references from real rallies (a
  Finnish winter rally, Monte Carlo's mountain tarmac, Wales in the rain,
  the Kenyan safari) and noted what makes each one recognisable: the road
  surface, the scenery, the weather, the sounds.
- **Eras of cars.** 1970s wedges, 1980s Group B hatchbacks, 1990s World
  Rally saloons: each era has a silhouette people recognise without a
  badge.

---

## 2. Define

### The brief

The brief I wrote on day one fit on one page. It set the tone in three
sentences:

> Relaxed and charming rather than hardcore sim. No real-money mechanics,
> no ads, no dark patterns, no analytics. Short, readable UI copy.

It also set a technical bar: the game had to load from a link on any
device, with nothing to install and nothing to sign up for.

### Problem statement

> **How might we** make rally driving feel good, readable and fair on any
> device, in five-minute sessions, without accounts or anything that
> exploits the player?

I broke that down into the questions that shaped the rest of the project:

1. How might we make on/off inputs (keys, touch pads) feel like fine
   control?
2. How might we fit a full HUD on a phone that's only 400 px tall?
3. How might we let players carry on from another device without accounts?
4. How might we give a generated road a co-driver?
5. How might we stop procedural worlds from feeling samey?
6. How might we give cars character without licences?
7. How might friends race each other without being online together?
8. How might we make a career with real stakes that money can't buy?
9. How might we add sound that stays cozy?
10. How might we invite people in before they press Play?

### Design principles

These five principles settled most arguments before they started.

1. **Feel before features.** The car had to be fun on a flat test track
   before a single tree was planted.
2. **The world is the reward.** Progress shows up as new places, not
   bigger numbers. Every new stage type should feel like a trip.
3. **Respect the player.** No accounts, no ads, no dark patterns, nothing
   collected beyond a driver name and a save file.
4. **One input never excludes another.** Keyboard, touch and controller
   are all first-class, and the game is playable without a mouse.
5. **Calm by default, motion by choice.** Under reduced motion, nothing
   shakes, sweeps or rumbles.

### Constraints and guardrails

I kept the constraints as written rules in the project, so every new
feature had to pass the same tests.

**Product**

- **No copyrighted IP.** Every car evokes a real era of rallying, but under
  an invented marque and livery. Reference icons I collected, such as
  pace-note cards, were redrawn as original pixel art.
- **No external art at the start.** Terrain, trees, cars and scenery are all
  generated in code. When I later wanted real sound, the rule became
  "public-domain (CC0) only, and credited".
- **Privacy by design.** A save holds a driver name and game state. Nothing
  else, no cookies, no analytics. The privacy page says exactly that, in
  plain words.
- **Fair by construction.** A stage is generated from a seed, so it's
  identical every time you drive it and records compare honestly.

**UX**

- **Phones are held in landscape**: wide but only about 400 px tall. So the
  layout responds to the _pointer_ (touch or mouse), not only to the screen
  width.
- **Touch targets of at least 44 px**, and pads sized for thumbs.
- **No player-facing text in components.** Every string lives in a typed
  dictionary, so a missing translation fails the build rather than shipping.
- **Colour never carries meaning alone.** Pace notes are coloured from red
  to green, but the grade number is always there.

**Performance**

- **Physics at a fixed 120 Hz, separate from rendering**, so the car feels
  the same on a 60 Hz phone and a 144 Hz monitor.
- **The HUD updates at most 10 times a second.** Readable numbers, and no
  wasted frames.
- **It has to run without a graphics card.** Where the browser falls back
  to software rendering, the game builds a lighter version of the stage
  rather than crawling.

---

## 3. Ideate

### The concept: a tabletop diorama rally

The idea that tied everything together was a **tabletop diorama**: a chunky
little car, faceted hills, gravel kicking up as tiny cubes, soft shadows,
and copy with a bit of dry humour. It made "no external art" a style rather
than a limit.

![The start screen: a pixel-box panel, inputs and buttons over the live stage](images/ui-kit.webp)

- **Flat-shaded low poly** for the world: faceted terrain, tiered trees and
  lofted car bodies, under soft shadows.
- **Pixel-box UI**: hard ink outlines, offset drop shadows and 8×8 one-bit
  glyphs drawn as crisp SVG rectangles. They recolour with the theme and
  need no image files.
- **Palette**: warm paper `#F9F4EB`, ink `#2B2A33`, rally orange `#E8623A`
  and moss `#5D8A4A`.
- **Type**: Press Start 2P for numbers and buttons, DM Sans for reading,
  and a chunky pixel display face for the landing page's headlines.

### Options weighed

For each "how might we", I compared directions before building one. The
decision log kept the options I turned down, and why.

| Question           | Options weighed                                                    | Chosen                                                         | Why                                                             |
| ------------------ | ------------------------------------------------------------------ | -------------------------------------------------------------- | --------------------------------------------------------------- |
| Carry on elsewhere | Accounts · local saves only · a shareable game code                | **Game ID** in the URL, synced in the background               | Cross-device without a sign-up                                  |
| Race a friend      | Real-time netcode · ghost replays · turn-based sessions            | **Asynchronous sessions**, with a live ghost when both overlap | Friends rarely play at the same time; netcode adds little value |
| Co-driver          | No notes · hand-written notes · notes read from the road           | **Generated from the road's geometry**                         | Every stage is procedural, so notes must be too                 |
| Variety            | Palette swaps · stage types built around one idea                  | **12 stage types**, each based on a real rally                 | A new colour isn't a new place                                  |
| Cars               | Licensed models · generic shapes · original cars that evoke an era | **Original designs** with an invented marque                   | Character without IP                                            |
| Career money       | Shared with Free play · its own wallet                             | **Its own wallet**                                             | Free-play earnings can't buy Career wins                        |
| Touch menus        | Full toolbar · one Pause button                                    | **Pause** opening Game, Garage and Settings                    | Nothing covers the road                                         |

### Twelve places, not twelve skins

![Stage-type cards: Pinewood, Arctic, Alpine, Coastal, Urban, Desert](images/stage-types.webp)

Each stage type is designed around a real rally and one strong idea, with
its own road surface, scenery and sound:

| Stage type | The idea                                                                  |
| ---------- | ------------------------------------------------------------------------- |
| Pinewood   | Gravel through a dense pine wood, close to the verges                     |
| Greenvale  | Monte Carlo mountain tarmac, hairpin stacks and jumps                     |
| Alpine     | Snowy passes, frozen rivers and stone bridges; it always snows            |
| Arctic     | A Finnish winter rally between snow banks; some run at dusk               |
| Autumnal   | A muddy lane on a bank through autumn woods, deep tyre ruts               |
| Coastal    | A corniche above the sea; every other one at sunset                       |
| Desert     | Sand pistes through dunes, with oases                                     |
| Lakeland   | Swedish summer roads round lakes, with a long bridge                      |
| Moorland   | A Welsh forest rally in the rain, with watersplashes                      |
| Savanna    | A Kenyan safari: red murram, giraffes and dust                            |
| Urban      | A mapped city with roundabouts and a tram line                            |
| Circuit    | Three laps of a figure-of-eight track, over a bridge and through a tunnel |

A fixed schedule mixes them: a city every ninth stage, a circuit every
tenth, and a village on every third rally stage. The variety comes in a
rhythm players learn.

---

## 4. Prototype

### The prototype was the product

I directed the design, art and product decisions; Claude Code wrote the
code. Because building was fast, I prototyped in the real game rather than
in mock-ups: a working build was the cheapest way to judge how something
felt. My role shifted from writing specs to:

- **Art direction by reference.** For each car and stage type I described
  the mood, the era and the silhouette, then reviewed the result in the
  running game.
- **Playtesting as specification.** Most entries in the decision log start
  with something I noticed while playing.
- **Guardrails as rules.** Accessibility, performance and privacy weren't
  reminders. They were written project rules and automated checks that every
  change had to pass.

The exception was the landing page, which I designed in Figma Make and then
ported into the site as real code.

### Feel first

The first playable milestone was only driving: one car on a flat test
track, no scenery. Principle 1 in practice. The car needed to be fun before
anything was built around it:

- **Speed-sensitive steering.** Full lock at parking speed, much less at
  100 km/h, so a tap of a key or pad never throws the car off the road.
- **Slides on request.** A gentle steering assist and a rear-biased grip
  balance mean the car slides when you ask it to (handbrake, a big lift),
  not when you merely turn.
- **Analogue where it exists.** On a controller, the triggers and stick are
  analogue, with finer steering near the centre.

### A HUD for a phone held sideways

![The touch HUD on a phone in landscape](images/touch-hud.webp)

- **Layout by pointer type.** On touch screens the timer, checkpoint and
  money stack top-left, the speed sits bottom-centre, and the pads appear.
- **One thumb per job.** Steering only on the left. On the right, brake,
  gas and the handbrake, drawn as a pedal so all three pedals sit under one
  thumb.
- **Words become glyphs.** "Checkpoint" and "Money" give way to 8×8 pixel
  icons (a chequered flag, a dollar bill). The words stay for screen
  readers.
- **Parity with the keyboard.** Next to Pause sits a back-to-checkpoint
  button, so touch players have everything the R key gives keyboard
  players.

### Game IDs instead of accounts

Every game gets a **Game ID**: eight characters shown as `XXXX-XXXX`. It
leaves out look-alike letters (no I, L, O or U), and typed look-alikes are
corrected. The ID lives in the URL, so a bookmark resumes the game. Saves
are local first and synced to the server in the background.

- **Leave the field empty to start a new game.** Only paste an ID to
  continue.
- **Honest about the trade-off.** A small "?" explains that anyone with the
  ID can load the game, so share it only with people you want playing it.

### A co-driver who reads the road

![Pace-note cards calling a right 3 and a left 3, under the timer and the checkpoint and money glyphs](images/pace-notes.webp)

The game reads the road's geometry and grades each corner the way a real
co-driver would: 1 to 6, plus square, acute and hairpin, with "long" for
corners that keep turning. Corners close together are linked ("4 into 2").

### Cars with character

![Four of the fourteen cars: the rally hatchback, a Group B hatch, a Dakar truck and a turbo Formula One car](images/dealership.webp)

Every car evokes a moment in rally history: a rear-engined 1970s berlinette,
a Group B hatchback, a Dakar truck, a 1970 Le Mans coupé, a 1980s turbo
Formula One car. Each body is lofted from cross-sections into a flat-shaded
shell, and each has its own cockpit with working dials and a turning wheel.

### Multiplayer, career and sound

- **Multiplayer.** One driver creates a session (3, 6 or 9 stages, chosen
  stage types) and shares its ID or link. Each driver drives each stage
  whenever they like; the next stage opens once both have finished or
  retired. If both are on the same stage at once, each sees the other's car
  live, as a ghost that fades when close so it never blocks the view.
  Scoring rewards pace against par, plus bonuses for the stage win, faster
  sections and air time, so even a losing driver scores on every stage.
- **Career.** Ten regional championships, one per rally stage type, ten
  stages each, against nine invented rivals per region. Everyone drives the
  same roads from one shared seed. A top-three finish opens the next region
  and a win earns its trophy.
- **Sound.** Every car has its own engine note, from a buzzy hatchback to
  the Formula car's shriek. Each stage type has its own ambience from
  public-domain field recordings: cowbells in the Alps, gulls on the coast,
  sheep on the moor. Crowds cheer at checkpoints and jumps, mixed well under
  the engine and tyres.

### A front door for the game

![The landing page hero](images/landing.webp)

The landing page introduces the game modes, the stage types and the garage.
Its styles are scoped so none of them can leak into the game, and the
garage section turns the game's own 3D cars, not renders.

---

## 5. Test

### The loop

Testing ran every day, in four steps:

1. **Play** the current build on desktop and on my phone.
2. **Note** what felt wrong, in plain language ("the coupé slides through
   ordinary corners", "I can't find the garage on my phone").
3. **Decide** the change, and log the reasoning.
4. **Ship**, with tests and screenshots, then play it again.

Every significant decision went into a numbered log: what changed, why,
and what was tried first. By launch it held 323 entries.

### What testing changed

| What I saw                                                                 | What changed                                                                                                                                                        |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The car felt twitchy at speed and slid through ordinary corners            | Speed-sensitive steering, then a grip rework with a gentle steering assist                                                                                          |
| Every car's Grip bar in the dealership read the same                       | Grip now rises through the showroom; no car drops below the grip the handling was tuned at, so none is harder to drive                                              |
| The handbrake sat above the steering pad, on the left                      | Moved to the right thumb and redrawn as a pedal, next to brake and gas                                                                                              |
| Touch players reached menus through a toolbar and a separate Garage button | On touch they collapsed into one Pause button                                                                                                                       |
| The Garage icon was unreadable at phone size                               | Nine candidates drawn at 16, 24 and 64 px; a car seen head-on read best at the smallest size                                                                        |
| The first turbo icon read as noise                                         | Redrawn by hand, pixel by pixel                                                                                                                                     |
| A mistyped Game ID quietly started a new game                              | An unknown ID is refused with an inline message                                                                                                                     |
| Pace notes didn't match the rhythm of real stages                          | Grading calibrated across 72 stages, to about 13 calls per kilometre, mostly 3s and 4s                                                                              |
| Pace notes could be turned off in Settings                                 | The option was removed: the co-driver's voice is part of the game, not an extra                                                                                     |
| Dealership cards were full of copy                                         | Simplified to name, stat bars (taken straight from the physics) and price; unusual cars get a "Special" tag                                                         |
| The landing page hadn't been checked on small or sideways phones           | An audit at 320, 375, 430, 768 and 1024 px and in landscape led to 44 px taps, a menu that closes on Escape or a tap outside, and a layout that fits a short screen |

Some fixes came from asking "could a player feel cheated here?" before
anyone did. In the Career, a retry costs a small entry fee but never more
than you have, so a broke player is never stuck. Unlocks and trophies are
kept once earned, even if the balance is retuned later.

### Automated guardrails

Manual play found problems; automated checks made sure they stayed fixed:

- **687 unit tests** cover the physics, stage timing, economy and saves.
- **End-to-end tests** drive the real game in a browser.
- **Screenshot checks** verify every visual change on desktop and phone.
- **The build fails** on a missing translation, a type error or a lint
  warning.

### Testing for inclusion

Accessibility was a written requirement from the first commit, and every
feature was checked against it:

- **Keyboard-only play**, including every menu, dialog and the garage.
- **Focus you can see, when you need it.** Focus rings appear from the
  first Tab and stay out of the way for mouse and touch players.
- **Reduced motion** turns off camera shake, holds the cinematic camera's
  shots longer with a fixed lens, parks the car behind the start screen,
  stops controller vibration and the landing page's animations.
- **Screen readers.** Icon-only buttons keep their labels. Native selects
  and disclosures are styled rather than rebuilt.
- **Controller menus.** D-pad or stick to move, A to select, B to go back.
- **Three languages** from typed dictionaries: English, Spanish and Italian.

---

## Outcome

In six and a half weeks, a one-page brief became a complete game:

| Metric                  | Result                                           |
| ----------------------- | ------------------------------------------------ |
| Stage types             | 12, each with its own surface, scenery and sound |
| Cars                    | 14 original designs, each with its own cockpit   |
| Modes                   | Free play, Career (100 stages), Multiplayer      |
| Inputs                  | Keyboard, touch, gamepad with vibration          |
| Languages               | English, Spanish, Italian                        |
| Platforms               | Web, installable app, macOS, Windows             |
| Decisions logged        | 323                                              |
| Automated tests         | 687 unit tests plus end-to-end tests             |
| Accounts, ads, trackers | 0                                                |

---

## What I learned

- **Design thinking works best as a loop, not a line.** The stages gave
  each feature a shape, but most of the value came from going round them
  many times a day.
- **A decision log beats a design spec.** Specs describe the intended
  product. The log explains the real one, including the dead ends, and it
  shows my reasoning better than any final screen.
- **Design at the real size.** The pixel icons only worked once I judged
  them at 16 px on a phone, not at 64 px in a design file.
- **Constraints create style.** "No external assets" pushed the game toward
  flat-shaded, code-built art, which became its identity.
- **Fairness is a design material.** Shared seeds, a separate Career wallet
  and trophies that are never revoked all came from asking "could a player
  feel cheated here?"

## What's next

The next loop starts back at Empathise, with what players ask for:

- **Graphics quality tiers** (Low to Ultra) in Settings. Today only the
  automatic fallback for devices without a graphics card exists.
- **Weather and night** as their own options, beyond the dusk, sunset, snow
  and rain built into some stage types.
- **Native iOS and Android apps**, building on the installable web app.

---

## Credits

Design, art direction and product: **Luis Hermosilla**. Built with Claude
Code. Ambient sounds are public-domain (CC0) field recordings from
Freesound. Fonts: Press Start 2P, DM Sans, Fugaz One and CS Matbold Pixel.

[Play Micro Rally](https://your-domain/) · [See every change](https://your-domain/changelog)

<!--
Images live in docs/images/. hero, stage-types and dealership come from
public/landing; the rest are screenshots of the dev server (landing at
1440 × 900, the game on a 844 × 390 touch phone and at 1440 × 900).
-->
