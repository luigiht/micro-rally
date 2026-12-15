# Changelog

All notable changes to Micro Rally, newest first. The project has no version
tags yet: `main` is deployed continuously, so entries are grouped by the day
they landed. The numbered entries in [docs/DECISIONS.md](docs/DECISIONS.md)
hold the reasoning behind each change; the numbers in brackets point there.

## 2026-12-15

### Changed

- **Chevron signs at town turns**: the direction boards at village and city
  junctions are now black boards with two white chevrons in a yellow frame,
  on grey steel posts, like real sharp-bend signs [326].
- **Signs are solid**: driving into a junction's chevron sign now stops the
  car, as walls and crowd barriers do [327].
- **Rounder, bigger cones**: traffic cones are a little larger, ten-sided
  and taper evenly to a point, sit on
  a raised base and carry a wide and a narrow white reflective band. Road
  lines no longer show through their base [327].

### Removed

- **Manhole covers**: the dark squares down the city streets are gone [328].

## 2026-12-14

### Changed

- **No circuits in the Career**: each region's tenth stage, still the
  finale with bonus points, is now the region's own stage type at stage 9's
  length. Circuits stay in free play and multiplayer. Saves move to v18,
  which clears Career times set on the old circuit finales [325].

### Fixed

- **Dialogs sit above everything**: the Game ID help on the start screen,
  the Career hub's Garage and Settings, and the stage result panels now
  cover the start-screen footer and the HUD controls (`z-index: 9999`).
- **The start-screen footer no longer runs over the card**: it sits below
  the card and scrolls with it, so the Career hub's buttons stay clear.

## 2026-12-13

### Added

- **Terms and conditions** at `/terms`, in English, Spanish and Italian,
  linked from the landing and start-screen footers beside Privacy [322].
- **A changelog page** at `/changelog`, beside Terms in both footers: the
  game's major changes since the first release, newest first, in English,
  Spanish and Italian [323].

### Changed

- **The privacy page is a page of the site**, in the landing page's style
  with its nav and footer, instead of a card over the game's dark backdrop
  [322].

## 2026-12-12

### Added

- **Career mode.** A new mode on the start screen, beside Free play
  (formerly Single player) and Multiplayer. Ten regional championships,
  one per stage type, from Pinewood to the Desert, ten stages each: villages
  on stages 3, 6 and 9 where the region builds them, a long stage at 6 and a
  circuit finale with bonus points at 10. Every player drives the same
  stages against a field of nine invented rivals per region, regulars and
  local specialists. Stages score WRC points, the results show the stage
  table and the championship with movement arrows, and a top-three finish
  opens the next region (a win earns its trophy). The Career has its own
  money, cars and upgrades; retrying a stage costs a small entry fee, and
  only your best time counts [321].
- **Game Modes on the landing page.** A new section (and nav link) presents
  Free play, Career and Multiplayer, each with what sets it apart.

## 2026-12-01

### Added

- **Controller support.** Plug in or pair a gamepad and press any button:
  the triggers are analogue throttle and brake and the left stick steers
  as far as you push it, finer near the centre (the D-pad steers too). A
  is the handbrake, X the turbo, Y changes camera, Back / Select puts the
  car back at the last checkpoint, D-pad up hides the HUD and Start pauses.
  The menus work from the pad as well: D-pad or stick to move, A to
  select, B to go back, left and right on a slider or a dropdown to change
  it [320].
- **Vibration.** The controller thumps on landings, jolts on hits, kicks
  through a watersplash, ticks as the road changes surface and buzzes
  lightly while the tyres slide or run on gravel, snow, mud and sand.
  Settings › Controller has a Vibration switch and shows which controller
  is connected; vibration stays off under reduced motion, in replays and
  while the game is paused [320].

## 2026-11-29

### Added

- **Sound.** Every car has its own engine: a buzzy hatchback, turbo rally
  cars that whistle and blow off, a five-cylinder Group B warble, a V8 pickup's burble, the flat-twelve Le Mans car, the Formula
  car's shriek. Tyres crunch on gravel, squeak on snow, slosh through fords
  and squeal on tarmac; wind rises with speed; landings thump and hits
  crunch [305, 306, 311].
- **Ambience and crowds.** Each stage type has its own soundscape, from
  real field recordings (free, public-domain CC0 recordings from Freesound):
  birdsong in the woods, cowbells and a creek in the Alps, surf and gulls on
  the coast, sheep on the moor, lapping water at the lakes, a tram street in
  the city, wind in the Arctic and the desert, and crickets and owls (or a
  Masai Mara night) after dark, with rain and thunder on wet stages.
  Spectators murmur as you near them and cheer at checkpoints, jumps and the
  finish, all kept well under the engine, tyres and brakes [308, 310, 315].
- **Real sound effects.** Recorded gear shifts, turbo blow-off, handbrake,
  crashes, landings and watersplashes, and a tyre screech modelled on a
  real recording when the tyres slide or lock under braking on tarmac,
  its pitch falling as the car slows, and off tarmac each surface slides
  with its own sound: gravel sprays, snow creaks, sand pours, mud
  squelches; an air horn at the
  finish, a till in the garage, real clicks in the menus, and the start
  lights and splits beep like a stage's timing clock. Nothing 8-bit left,
  and no synthesised birds or animals: those come from the field
  recordings [313, 314, 318, 319].
- **Music.** The game's own two tracks play in shuffled rotation, one after
  the other, in the menus and on the stages (or only in the menus, if you
  disable music while driving), dipping under the start lights and the
  finish [317].
- **Sound settings.** General volume, ambient volume (wind, wildlife,
  weather and crowds), driving volume (engine, tyres, brakes and impacts)
  and music volume, each with an on/off toggle and a pixel-art slider,
  and a "While driving" switch for the music; M mutes everything. Settings are remembered on the
  device and saved with your Game ID, so they follow your game to another
  device [309, 316, 317, 318].

## 2026-11-23

### Added

- **Desktop apps.** Micro Rally for macOS (a universal app, Apple silicon
  and Intel) and Windows (an installer and a portable .exe), each a native
  window around the live game with its own icon [304].

### Changed

- **Coast stages at sunset.** Every other Coast stage now runs as the sun
  goes down: a peach and violet sky, warm low light and the car's lamps on,
  still light enough to see the road [301].
- **Distance fog matches the sky.** On dusk, sunset and morning skies, far
  hills and roads fade into the sky behind them instead of showing as pale
  shapes against it [302].
- **One brake light on single-seaters.** The Formula One car's single centre
  lamp throws one red glow when braking, not two [303].
- **A sharper Mulsanne LM Prototype.** Rebuilt on the real short-tail Le Mans
  coupé's proportions: peaked front fenders over a low bonnet, a narrow
  cab-forward canopy, wide rear fenders with twin fins and a concave deck,
  twin headlamps, nose intakes, and much wider rear tyres [300].
- **Exhausts only out the back** on the Woking V6 Turbo.

## 2026-11-22

### Added

- **Two new cars.** The Schwaben SC Rallye, an early-1980s rear-engined
  rally coupé in white and blue with gold and red stripes, a lamp pod and a
  whale-tail spoiler ($16,000, after the Tempesta), and the Woking V6 Turbo,
  a late-1980s turbo Formula One car in white and fluorescent red, the
  fastest car in the shop, whose slicks slide on loose ground ($40,000)
  [296].

- **Savanna, a new stage type.** A Kenyan safari rally, after Moorland in the
  rally mix: long fast tracks of red murram across golden grassland, past
  flat-topped acacias, sisal plantations, mud huts, and herds of giraffes and
  zebras, with volcanic cones on the horizon. Fast cars throw thick red dust;
  stretches of powdery fech-fech, a lighter orange, slow the car and throw up
  more; muddy rivers cross the road and crests throw the car into the air.
  Best times on stages whose type or village changed are cleared [293].

### Changed

- **Zebra stripes** run round the body, neck and legs instead of along them
  [295].
- **Smoother murram to fech-fech** on the Savanna: the change fades in over
  a few dozen metres, the wheel tracks with it, instead of a straight line
  [295].
- **Mirrors** sit on the body on every car and in city traffic; several are
  wider and slimmer, with the glass facing back [295].
- **Front mud flaps** on the Toro Dakar Buggy [295].
- **Tyre marks match the tyres:** each car's marks are as wide as its own tyres, front and
  rear [299].
- **Wheels meet their shadows:** every car's tyres sit on the road with the sun's shadow
  running right up to them, and shadow edges are smoother [298].
- **Clearer city windows:** windows stand further out from the walls, so they no longer
  flicker or vanish in the distance, and plain buildings have windows on every side [297].
- **Savanna polish.** Red tyre marks off the road, a slower dirt feel on the
  murram, an early-morning mist under a sky fading from blue to pale yellow,
  fuller acacia crowns, and more detailed giraffes and zebras [294].
- **Smoother verges.** On the Savanna and Moorland the road's edges and their
  low banks merge into the ground without gaps or steps [294].
- **No more flying off the road.** Banks and knolls hit at speed give a hop,
  not a launch; designed jumps are unchanged [294].
- **Trees stand in the ground** on slopes, with no gap under the trunk [294].
- **New stage icons** for Pinewood (tall pines), Autumnal (a tree shedding its
  leaves) and Greenvale (a hairpin road up a mountain) in the Game panel, to
  match the other stage types.
- **Simpler start and finish gantries:** plain posts straight into the
  ground, no footings [294].
- **A gentle stop at the finish.** The car rolls out along the road and brakes
  smoothly while the result shows [294].

## 2026-11-19

### Added

- **Snow on the Alpine.** It always snows on the mountain passes now: flakes
  drift and sway down round the car, and a pale winter mist hides the far
  slopes [292].
- **Moorland, a new stage type.** A Welsh forest rally in the rain, after
  Lakeland in the rally mix: wet slate-grey gravel with no painted lines
  over open moor of bracken and heather, through dark spruce plantations,
  past sheep, fences and dry-stone walls. It always rains: rain falls round
  the camera, the mist closes in and every tyre grips a little less. Six to ten
  watersplashes lie right across the road in its dips; driving through
  one throws up a fan of spray and slows the car noticeably. The track's
  edges fray into peaty verges between low, ragged earth banks. No houses and
  no bridges [291].
- **Pinch to zoom on phones and tablets.** Two fingers on the game view zoom
  the chase, isometric and cinematic cameras, as the mouse wheel does [290].
- **Every circuit is a figure of eight with a tunnel.** The lap crosses
  itself once: one straight climbs onto a concrete bridge while the other
  dips into a walled cutting and runs under it through a short tunnel. Cars
  stay on their own level, over the top or through underneath, and the
  barriers there only stop a car on their own level. Its concrete is cast in
  panels of varied shade, some weathered darker toward the ground, and the
  ground no longer climbs the walls [281, 283].
- **Fuller parkland round the circuits.** About twice as many trees and
  bushes stand beyond the fences, with a wood further off, none touching a
  fence, a grandstand or each other. The grass comes in patches of lusher
  and drier green, the verges by the track in faceted shades of green, and
  the gravel traps in blocks of lighter and darker stone [281].
- **Lakeland, a new stage type.** Swedish summer after the Desert in the
  rally mix: low wooded hills and lakes everywhere, a narrow road that sweeps
  round the lakes' edges for much of its length, over open shores, rolls over
  the hills between them and crosses one lake on a long concrete bridge. It is
  mostly tarmac, with short stretches of firm mud lane that grip almost as
  well. Pale shallows run into pebbly shores, the road's dirt shoulders fray
  into the grass, and the trees are ordinary-sized. Where tarmac meets mud the
  edge lines fade into the mud and the wheel tracks run on across the join. Mixed woods of pines and
  broadleaves, Swedish farmhouses all over (Falu-red walls, white trim and
  window frames, grey metal roofs, a porch at the door) and a high summer sun. Best times on stages whose type changed with the longer
  rotation are reset (save v14). It has its own stage-list icon, a landing
  card and a Multiplayer checkbox [279].

### Changed

- **A livelier landing page.** The hero now reads "Tiny cars, huge rush" and
  drives in line by line as the page loads;
  section headings rise into place as you scroll to them. Still under
  reduced motion.
- **New session and Join session are tabs** on the Multiplayer screen: folder
  tabs on a rule, the open one raised and joined to the form below, arrow keys move
  between them.
- **Villages move round the stage mix.** With nine stage types, the villages
  step on by one stage each time round, so Pinewood, Alpine, Greenvale and
  Autumnal stages all keep getting them. Best times on stages whose type or
  village changed are cleared [291].
- **Spectator banks match the ground** round them on Greenvale, Lakeland
  and Moorland stages, instead of a bright green [291].
- **Grip rises through the dealership.** The free Rally Hatch keeps its grip
  and every dearer car grips a little more, up to the Dieppe Berlinette, with
  some variation between neighbours; the Grip bars show it, from half to
  full [289].
- **The Sochaux T16 has red mud flaps at all four wheels**, and no longer a
  second, black pair behind its rear wheels.
- **Front mud flaps** on the Tricolore Coupé, Riviera WRC, Tempesta Group B,
  Edelweiss S1, Albion RS Hatch and Sirocco Dakar Truck. They hang from the
  body behind the front wheels and move with it; the truck's hang from the
  cab, its steps moved back to make room, and its rear flaps now hang from
  the cargo box instead of floating under it [288].
- **The Sirocco Dakar Truck's mirrors face backward.** Each stands square
  across the truck with its glass on the rear face, and the wide-angle
  mirror below is joined to the main one [287].
- **A boxier Albion RS Hatch.** Same length, stance and details, with
  more upright cabin sides, a flatter roof, squarer shoulders and a slightly
  more upright windscreen; the B-pillar and the rear side window are one
  black shape that stops at the roof's edge, with no white line between
  them, and the tail lamps show whole beside the rear window. Its rear wing
  stands taller over the hatch, rising toward the back, on end plates that
  run down the rear window's sides to the tail lamps [286].
- **Gentler circuits.** Circuit stages and the parkland round them are
  flatter, with no climb steeper than about 10 %, and the tunnel's walls have
  level tops and run on to meet the fences [285].
- **The Albion RS Hatch is rebuilt as a mid-2000s works rally hatch.** A
  three-door with a wider, longer and rounder body, flared arches front and
  rear, a high roof and a fast windscreen, swept white headlamps wrapping the
  nose, tall amber-and-red tail lamps high in the pillars beside the rear window, a black quarter window
  ending in a point, front side windows running forward to the mirrors, a big black rear wing on swept end plates, a four-lamp pod,
  roof scoop, splitter and diffuser. Its new livery has a lime
  nose sweeping back into blue and sky blue, white-over-green doors,
  a white roof with a wide blue centre stripe, a blue bonnet band edged in white, a white sun strip and a blue tail. Its panel gaps are grooves in the body [284].
- **Start and finish gantries stand on the ground.** Each post now sits on a
  concrete footing and reaches down to the lowest ground round it, so no
  sliver of light shows between a post and its shadow.
- **Curvier circuits.** Every circuit is laid out anew with more corners and
  flowing esses on its straights, so about half of each lap is in a bend.
  The grandstands sit level on flat ground, the fences run parallel to the
  track instead of jutting in and out at chicanes, and the grid and start
  line stand on level road. The track's asphalt is textured, with dark
  rubber laid along the racing line in the braking zones and through the
  corners. Best times on circuits are reset [280].
- **No focus outline on the menus until you use the keyboard.** The game no
  longer draws an orange outline on the first button or field when a menu
  opens; it appears as soon as you press Tab or the arrow keys [278].
- **The Game and Settings panels scroll all the way.** Exit game and Close
  now scroll with the rest of the panel, so on short screens they no longer
  sit on top of Feedback and About.
- **New stage pictures and link preview.** The front page shows fresh stills
  for every stage type and now includes Autumnal, so all nine are there. Links
  shared to the site show a new preview image.

## 2026-11-18

### Added

- **A front page.** The site now opens on a page that shows what Micro Rally
  is: a gameplay video, the stage types, every car turning in 3D (drag to
  spin it), the controls, the cameras and FAQs. Play takes you to the game,
  which now lives at `/game` [274, 275, 276].

### Changed

- **The installed app opens straight into the game.** Home-screen installs,
  old and new, skip the front page. Saved-game and multiplayer links from
  before the move still open the game [276].

## 2026-11-17

### Changed

- **A new body font.** Text across the game now uses DM Sans, the same on
  every device, while titles and buttons keep the pixel font [273].

### Removed

- **The Satory WRC is gone.** It no longer appears anywhere in the game.
  A save that owned it gets its $23,500 back, and a multiplayer driver who
  picked it now drives the Riviera WRC [271].

### Added

- **Air time pays.** Every second in the air over a jump pays an air bonus
  on top of the prize ($50 a second, growing with each loop), and scores
  50 points a second in multiplayer. Bumps don't count, and one jump counts
  at most 3 seconds [269].

### Changed

- **Penalties on the result.** The result panels list the hit penalties
  inside your time, with how many hits and the seconds they added [269].

### Fixed

- **"Show more" in the stage list works on the first press.** While an
  older stage was being driven, the first presses uncovered nothing; each
  press now adds the next stages below the ones shown. The link also has a
  taller click area and a pointer cursor.

## 2026-11-16

### Changed

- **The Satory WRC is off sale for now.** The dealership no longer lists
  it. The car stays in the game's code, and a save that already owns it
  keeps it [268].

- **A boxier Satory WRC.** The screen stands steep and straight between
  straight black A-pillars, the side windows sit under a level window line
  on flat glass with less lean-in, the roof is flat with crisp front and
  back edges, the tail panel stands upright and the nose is squarer. The
  tail lamps are small square boxes at the corners, red over a white
  reversing lamp, set straight on the red tail panel. The headlamps are each
  one connected lens from the nose round onto the wing, with no gaps, and
  the blue rear quarter's diagonal gold line runs down to the sill. The
  orange-and-gold streak beside the rear window is gone, and the A-pillars
  are thin black strips lying flush over the screen's edges, from the roof
  down to the bonnet's edge, instead of triangles.
  [265]
- **No door numbers.** The Rally Hatch's door roundel and the white door
  number plates on the Tricolore Coupé, Sochaux T16, Boreal Saloon,
  Edelweiss S1, Albion RS Hatch and Sirocco Dakar Truck are gone, and so is
  the black scoop on the Dieppe Berlinette's rear quarters. [266]
- **Straight A-pillars on the Dieppe Berlinette.** Slim blue pillars now run
  straight from the bonnet to the roof beside the screen, instead of
  triangles. [267]

## 2026-11-15

### Added

- **Two new cars in the dealership.**
  - **Dieppe Berlinette (35 000, a Special at the end of the list):** a tiny rear-engined 1970s berlinette,
    the lightest car in the shop and rear-drive, so its tail comes round
    easily.
    - Its body is a smooth, finely shaped outline measured off a side
      photo. A bubble of a cabin under a flat, faceted roof leads to a
      fastback with the rear glass lying on it, over flanks that bow out
      and tuck under.
    - The long bonnet carries leather straps and a filler cap, and runs to
      a broad nose with four lamps across it and two yellow rally lamps on
      chrome blades.
    - It is all deep French blue, with its panel gaps (doors, bonnet,
      engine lid) cut into the body.
  - **Satory WRC (23 500):** a mid-2000s three-door World Rally Car with
    50/50 drive, a touch stronger than the Albion.
    - Its body is remodelled from cross-sections of a 3D reference, in
      flat low-poly facets: a rounded nose with swept-back lamps wrapping
      onto the wings, twin bonnet vents, a fast screen, a white roof and a
      deep carbon rear wing. Its door gaps are cut into the body.
    - It is red, with blue from the rear arch back and over the C-pillar
      behind a gold line, a gold-and-orange streak along the roof's edges,
      a blue front bumper and a red-over-blue tail.

  Both have their own cockpit. [261, 262, 263, 264]

### Changed

- **A new Riviera WRC.** The Riviera is rebuilt as a boxy late-80s Group A
  five-door: a blunt nose with twin round headlamps and a four-lamp rally
  pod, a flat bonnet with louvres, a long flat roof, a steep rear screen
  under a roof spoiler and slab sides with square box flares, in a white
  livery: a broad red band up to the windows over level navy and sky-blue
  pinstripes that run round the tail, red bands along the bonnet, a red rear
  quarter and diagonal bands on the rear pillars, drawn as crisp shapes on
  the body. The bonnet meets the sides square, the front side windows run
  to a point beside the windscreen, and in the cockpit both dials now show
  through the wheel. Its handling is unchanged. [254, 257, 259, 260]
- **No more pop-in; longer shadows.** Trees and terrain now stream in
  only beyond the far end of the fog, so nothing appears ahead as you drive.
  Shadows reach about twice as far ahead and are a little sharper. [253]
- **No steps beside the road.** The ground on the inside of tight bends and
  round the crowds' levelled areas no longer jumps in a step that could
  launch the car, on Greenvale, the Alpine and anywhere else. [253]
- **Organic Arctic spruces.** The Arctic's tall spruces are now stacks of
  chunky, lopsided slabs, each turned, shifted and tipped, ending in a
  point. Most are green with snow over the tops of their tiers, about a
  quarter are laden to the rims with a ragged dark-green band beneath, a
  few stand on bare trunks, and very few are plain green. They are now the
  only trees in the Arctic: its stock pines and birches are gone. [252]
- **Frozen rivers and stone bridges.** Every Alpine stage now crosses two
  or three frozen rivers where the road dips lowest, each on a stone arch
  bridge with dry-stone parapets. The rivers run on through the hills on
  either side in rocky little gorges until they fade into the snow. [251]
- **Alpine pines in one family.** The lumpy snow-clump firs and the
  drooping-frond spruces are gone. The wood is now all tiered snow pines in
  eighteen silhouettes, from squat and broad to tall needles, a bent top, a
  wide cone and chunky faceted firs, each tree a little wider or narrower,
  taller or shorter. It is also much thicker, by the road and up the
  hillsides. [249, 250]

## 2026-11-14

### Changed

- **Jumps on Greenvale, a richer Alpine.** Every Greenvale stage now has
  one to four jumps, each on a levelled run-up with a crowd either side.
  The Alpine's woods add drooping-frond spruces, chunky snow-clump firs and
  two heavily laden firs to the tiered pines, plus snowy stumps and
  snow-capped boulders. Its snowfields are shaded blue in the hollows and
  warm on the crests, with wind-crust patches and grey rock on the steep
  faces, over more rugged mountains. Its crowds stand on level benches at
  the start, checkpoints and finish. Greenvale and Alpine best times are
  cleared. [248]
- **Greenvale goes to Monte Carlo.** Greenvale stages are now Riviera
  mountain roads: tarmac that hardly ever runs straight, between big
  ridged mountains. Once or twice a stage the road climbs or drops a
  hillside through a stack of two hairpins.
  - **Woods.** The new woods mix oaks, chestnuts, umbrella stone pines and
    lindens with drooping-tier firs, spruces and cypresses, all faceted and
    much denser, over tall grass. Now and then the road plunges through
    thick broadleaf forest.
  - **Ground.** It is greener and patchier, lush in the hollows and sunlit
    on the crests, with grey rock on the steep faces and cuttings and brown
    earth toward the road.
  - **Road.** The asphalt shows its wear (polished wheel tracks, rubber
    through the bends, patches, shallow ruts and heaves). It stands a little
    proud of its gravel shoulders, its edge crumbling into them.
  - **Spectators.** Everywhere, spectators now stand only on fairly level
    ground with a clear view of the road, never on a steep bank or at the
    edge of a drop. On Greenvale the hillside is levelled into a bench
    beside the road wherever the crowds gather, so the start, every
    checkpoint and the finish draw a proper crowd, and checkpoints stand at
    the foot or top of a hairpin stack rather than on it. [247]
  - **Saves.** Greenvale best times are cleared, since every Greenvale road
    changed. [246]
- **Forest stages are now Greenvale.** The green, wooded tarmac stages take
  a name for their valleys and winding roads: Greenvale in English,
  Valverde in Spanish and Italian. Saves and sessions carry over
  unchanged. [245]

## 2026-11-13

### Changed

- **Winter woods in the Alps.** Alpine stages are now planted thick with
  their own winter pines, each tier a whorl of drooping branches under
  snow, in nine shapes from slim spires to squat snow-laden ones, each tree
  its own size, green and lean, with a few bare trees and snowy bushes
  among them, all at the size of the old pines. [244]
- **Arctic road on a low bed.** The Arctic road now sits a little above the
  ground, with its snow banks on the falling ground either side. [244]

- **Wintry Alpine roads.** The Alpine passes' tarmac now shows soft,
  uneven bands of snow dust: wheel tracks swept darker, a little snow
  between them and along the edges, all wandering as real tracks do.
  Braking marks on snow are now the colour of packed snow instead of a
  blue-grey line. [243]

- **Livelier city streets.** Street trees now come in six species, from
  round limes and slim columns to the odd pale birch or dark holm oak, all
  in shades of green, each street mostly planted with one and every tree a
  little different.
  The avenues' medians are planted in schemes of round bushes, low
  rounded hedges, small conifers and leafy bushes in different shades of green, with
  tall grass between them. The roads show
  darker worn wheel paths and mottled asphalt, and the pavements are laid
  as slabs, all in the same flat-shaded style. [241]

- **Every pavement has a building behind it.** City buildings are now laid
  out block by block along the back of every pavement, the city's outer
  edge included, so no pavement faces bare grass. Corner buildings have a
  face, windows and a door on each street, every building has its door on
  the street, and no building stands inside another. [240]

### Fixed

- **Floating doors.** Doors on sloping streets now open onto the
  pavement instead of hanging above it. [242]
- **Flickering edge lines.** The white lines round city junction corners
  no longer vanish in the distance and reappear as you drive up. [242]

- **Missing buildings along some city routes.** On some cities the route's
  own street had no buildings along it at all; it now does. [240]

## 2026-11-12

### Changed

- **Square city junctions, flat streets, even lanes.** Every street in a
  city is now level from side to side however steep it climbs, so tram
  tracks lie flush. Corners are square junctions with the same rounded
  kerb at every corner and even pavements all round. Every street has two
  lanes or four, changing only at junctions. Street trees are evenly spaced
  on both pavements, and the avenues' green medians carry bushes. Parked
  cars no longer appear, since they needed three-lane streets. Side streets
  are lined with buildings all the way from junction to junction, with no
  grass behind the pavement. City best times are reset again. [239]
- **Every city has roundabouts and a tram line to cross.** Each city route
  now passes two roundabouts (three on later stages) and crosses the tram
  line's rails at four junctions or more. The tram loop's streets are all
  built, with buildings along them. City best times are reset, since the
  routes are new. [238]

### Fixed

- **No pavement slabs at junctions by roundabouts.** Streets leading
  away from a roundabout no longer run their pavement out over the corners
  of the next junction. [238]

- **Every city street goes somewhere.** A closed street beside the route
  no longer ends at its barrier with grass behind it: the city now builds
  the blocks all round the route, corners included, so every closed street
  runs on to the next junction between buildings. Junction corners on a
  hill no longer show tilted, shaded wedges or a kerb poking into the
  road: the side streets now hold the junction's level where they meet it.
  [237]

### Changed

- **Trams that bend, smooth tracks, wires that hang.** The tram rails now
  curve smoothly round the corners. Each tram is three cars that bend at
  their joints through the curves. The overhead wire hangs from span wires
  fixed to the buildings either side of the street. Where a street with
  rails is closed, cones stand either side of the rails and the turn sign
  is two signs, one each side. [236]
- **Cities are mapped towns with a tram loop.** A city stage is now a real
  street map: a gently warped grid of blocks, every street round the
  route's blocks built from crossroads to crossroads, and the route driving
  through it, turning left and right at the junctions and through its
  roundabouts. The streets it passes are closed by cones and crowd
  barriers, so the car stays on course while the town runs on beyond. A
  tram circuit loops round a few blocks, its rails rounding the corners,
  with trams circling it all the time; the route runs alongside it and
  crosses it. Best times on city stages are reset, since their roads
  changed. [235]
- **Cities built wall to wall.** City buildings now stand side by side with
  no gaps, hedges or garden walls between them. A building stretches or a
  narrower one fits to close a gap, narrower fronts follow tight curves,
  every junction corner has a corner building, and the few plots no
  standard building fits take a building shaped to the plot: a cake slice
  whose front follows a curved or angled corner. Corner buildings meet
  their neighbours without passing through them. [234]
- **Street trees are a city's only greenery.** The hedges, corner gardens,
  roundabout bushes, median bushes, roof gardens and wild trees are gone;
  small trees in kerbed pits now line every pavement about every 7.5 m.
  [234]

## 2026-11-11

### Added

- **A reload prompt when a new version is out.** A page or installed app
  that was already open when a new version went live now says "There's a
  new version available, please reload." at the bottom of the screen, with
  Reload and Later. It checks when the window comes back into view and
  every few minutes, so an app left open for days catches up. [220]
- **Choose the stage types, and your own car, in Multiplayer.** Creating a
  session now asks only how many stages (3, 6 or 9) and which stage types
  they cycle through (all ticked by default). Each driver then picks their
  own car in the lobby before their first stage, and keeps it for the whole
  session. The scoreboard shows each driver's car and each stage's type.
  [212, 214]
- **See the other driver live.** When both drivers are on the same stage,
  each sees the other's car on the road with their name above it, about a
  second behind real time, and their initial beside the progress bar. The
  cars pass through each other, and the other car fades when close so it
  never blocks the view. [212]
- **Exit game.** The Game panel has an Exit game button above Close that
  returns to the start screen. Single-player progress is saved first, so
  Continue picks it up again; in Multiplayer it leaves the session, which
  Continue rejoins. In Multiplayer, "Back to session" now reads **Back to
  lobby**. [211]
- **Clearer Single player description.** The start screen now describes
  Single player as your own career at your own pace: endless stages, car
  upgrades and a garage to expand.
- **Multiplayer.** The start screen now opens on a choice of Single player
  (the career, unchanged) or Multiplayer. In Multiplayer one driver creates
  a session (3, 6 or 9 stages, one car for both) and shares its Session ID
  or link, and a second driver joins. Both drive the same stages whenever
  they like, but the next stage only opens once both have finished or
  retired the current one. The first finished run counts. Points come from
  pace against par, plus bonuses for the stage win and for each faster
  section between checkpoints. The lobby keeps a live scoreboard and names
  the winner after the last stage. [210]

- **Real rally start and finish lines.** Every start and finish now has a
  chequered gantry. On rally stages a red-disc board stands on each side of
  the road, with a stopwatch at the start and a chequered flag at the
  finish. A circuit's start/finish line has no boards, as it is crossed
  every lap. [205, 206, 207, 208]
- **Back-to-checkpoint button on touch devices.** An undo-arrow button next
  to Pause returns the car to the last checkpoint, like `R` on a keyboard.
  The touch toolbar now matches the pedals' size and spacing, and the clock
  and the speed/gear readout match the height of the pad faces beside them.
  [203, 204]
- **Low-poly Autumnal verges.** Irregular flat-coloured patches join the mud
  road to its grassy shoulder, replacing the soft gradient. [201]
- **About page brought up to date.** The Gameplay tab covers the current
  stage types, surfaces and grip, the start and finish gates and the touch
  back-to-checkpoint button. The Changelog tab gains 11 November and a fuller
  10 November, and a new FAQ explains how to get back on the road. It now
  also covers Multiplayer with each driver's own car and the other driver
  seen live, Exit game, the dirt-road verge fix and the removed Contact tab,
  with new FAQs on playing with a friend and getting the latest version.

### Changed

- **Pinewood is a dense pine wood.** The gravel road now runs through a
  close-packed wood of pines only, right up to the verges, with small pines
  along the verges themselves. Each pine is a stack of low-poly umbrella
  tiers with irregular, hanging hems, shaded from dark at the trunk to light
  green at the hem, in four builds: full, tall (as leafy, with its boughs
  starting well above the car), sparse with a long bare trunk, or young
  with its boughs low. Most pines are full or tall. Their reddish trunks
  curve gently and end inside the top tier. Pines more than about 70 m
  away are drawn simpler, keeping their exact shape, so they don't pop as
  you drive. No two pines grow into each other and no bough reaches over
  the road. The pines nearest the road are the tall build, their lower
  trunks in plain sight, and the wood carries on evenly into the distance
  instead of thinning out past the verges. Tall grass grows in loose,
  wind-bent drifts along the verges and across the hills either side, with
  bare ground between, never reaching over the road or into a crowd of
  spectators. The round bushes are gone. The gravel road itself shows
  faint wheel traces that come and go, packed a few shades darker than the
  loose gravel between and beside them, with small stones strewn mostly
  along its edges and down the middle.
  [222, 223, 224, 225, 226, 227, 228, 229, 230, 231, 232]
- **Built-up Autumnal roads.** The mud lane now sits on a low bank: past
  each edge the ground falls about half a metre across the verge, and a
  car that leaves the road drives down it. Villages keep their level
  streets. [219]
- **Narrower Autumnal roads.** The mud lane is now 6 m across instead of
  8 m; the ruts, edge tracks, checkpoints and crowds move in with it. [216]
- **Thicker autumn woods and fallen leaves.** Autumnal stages have more
  trees, broadleaves and bushes, the trees stand about a third taller and
  come in more shapes (cone pines, layered firs, tall spires, round, oval
  and layered crowns) and colours (evergreen and olive through gold and
  orange to rust and crimson), and
  fallen leaves in orange, rust, ochre and gold lie on the verges, over the
  grass and under the broadleaves. [217, 218]

### Fixed

- **Playable without a graphics card.** Where the browser draws 3D in
  software, stages now leave out the tall grass, leaves, road stones, tree
  shadows and close-up pine detail, and draw scenery a little less far, so
  the countdown and the car keep pace instead of crawling. [233]

- **Start and finish gantries on solid ground, with a full shadow.** On the
  built-up Autumnal lane the gantry posts stood on air above the bank; each
  post now reaches down to the ground at its foot. The chequered banner now
  casts its shadow across the road along with the posts. [221]
- **No more flickering triangles at the road's edge.** On dirt stages,
  pale terrain triangles showed through the verge beside the road and
  shifted as the camera moved, most of all on the Autumnal mud and near
  the crowds. The ground now sits just under the verge instead of in the
  same plane, and the crowds' earth berms start a little further from the
  road. [213]

- **Faster climbs on Alpine and Autumnal stages.** Winter tyres on the
  Alpine and mud tyres on the Autumnal give the cars more grip, so they spin
  their wheels far less and climb hills faster. [209]
- **Faster mud driving.** Reduced rolling resistance on mud while keeping
  its loose grip and sliding character. [202]
- **Autumnal edge tracks.** Removed overlapping road faces that hid the
  grooves, making their dark brown floors and recessed walls visible. [199]

### Removed

- **Verge posts on Autumnal stages.** The white roadside posts with orange
  caps no longer line the Autumnal mud lanes; their fading verges mark the
  edge instead. Other stage types keep them. [215]
- **The About page's Contact tab.** The About page now has three tabs:
  Gameplay, Changelog and FAQs. Feedback still goes through the Feedback
  button in the Game panel.

## 2026-11-10

### Added

- **Crowds and corner stands.** Small protective mounds now line spectator
  groups across stages; deserts gather fans only at the start,
  checkpoints and finish. Coastal and circuit stages remain spectator-free.
  Circuits gain empty grandstands at their tight corners. [194]
- **Nine fixed stage types.** Pinewood, Mirewood, Forest, Alpine, Arctic,
  Coastal, Desert, Urban and Circuit each have one fixed road surface instead
  of sharing region definitions with weighted surface variants. [195]
- **Autumnal replaces Mirewood.** The muddy stage type now has a name that
  reflects its autumn palette.
- **Mud tyre ruts.** Autumnal roads now carry two wandering tracks like the
  Arctic's snow ruts, pressed deeper into the mud and shaded in dark umber.
  [196]
- **Faded Autumnal edge lines.** Edge stripes are lighter brown and shaded to
  blend with the muddy tyre tracks.
- **About page.** Gameplay notes, recent changes, common questions and contact
  details now live together behind four tabs.

### Removed

- **Autumnal puddles.** Removed the temporary puddle meshes and water maps;
  Autumnal's jumps and mud ruts remain.
- **Nightcity mode.** Removed the hidden `N` toggle, alternate stage and car
  styling, scenery kits, neon effects and HUD indicator. Day and dusk stages
  remain unchanged.

## 2026-11-09

### Added

- **Spectators on Alpine stages.** The winter crowd from the Arctic now
  lines the Alpine stages too, at the start, the checkpoints and along the
  road. [191]
- **Alpine crowds behind snow berms.** Like the mud stages, the Alpine
  spectators stand behind low mounds heaped along the road. [192]
- **No villages in the Arctic.** Arctic stages are open country only;
  villages stay in the Forest and the Alpine. [190]
- **Arctic stages at dusk.** Every third Arctic stage now runs just after
  sunset (the rest stay in daylight): an
  indigo sky with a pink and orange afterglow on the horizon, little light
  left on the snow, and your car's headlamps lighting the road ahead in two
  beams, with each car's own tail lamps glowing brighter red when you
  brake. [185]
- **Pace notes are always on.** The Settings toggle is gone. [186]
- **Arctic roads are snowed over.** Every Arctic stage now runs on snow, and
  the road is snow from bank to bank instead of asphalt with patches, with
  two faint wheel ruts pressed into it. [187, 189]
- **Checkpoint boards stand in the snow.** The boards are a little shorter
  and stand on the ground at their middle, running down into the lowest
  ground, so no edge hangs in the air and a snow bank may cover their foot. At dusk the tyre marks are a faint shadow
  rather than pale streaks. [185]
- **The Focus's tail.** The white reverse lamps on the tail are gone, so the
  tail panel runs on in the body's colours; its only rear lamps are the red
  ones up each side of the rear window.
- **Share your feedback.** A button at the bottom of the Game panel opens a
  feedback page in a new tab: write a message, optionally with your name
  and an email for a reply, and it is emailed to the author. A one-word
  question keeps the robots out. The privacy
  page says how feedback is handled. [184]

### Fixed

- **No more cliff walls on the coast's hairpins.** A hairpin climbs faster
  than the road may, so it runs cut into the hillside, and that cut stood
  as a sheer wall at the verge with the road above on top of it. The
  ground now slopes back from the road at no more than about 50°, and
  between a hairpin and the leg above it forms one even bank. [183]
- **Circuit gravel traps no longer show grass through them.** On the
  corners' gravel, patches of grass broke through the band where the
  ground's mesh bowed a centimetre or two over it; the ground now sinks a
  little under the gravel, as it does under the road. [182]
- **Coast hairpin stacks no longer sit on the road below.** Where the shore
  bent, a stacked leg or the long way down could pass 25 m or less from the
  road beneath it, so its cutting rose as a sheer wall at the lower road's
  edge (and on late loops stepped onto the verge). Stacked legs now move
  apart where needed and the top leg runs on until the descent is clear of
  the first hairpin. Some Coast stages are a little longer. [181]

## 2026-11-08

### Changed

- **A fixed stage schedule.** Every ninth stage is a city (9, 18, 27…) and
  every tenth a circuit (10, 20, 30…); where they would meet the city keeps
  the stage and the circuit follows. The stages between run in turn through
  Forest on gravel, Alpine, Forest on tarmac, Coast, Arctic, Forest on mud
  and Desert, so Forest mud's crowds come round every seven rally stages.
  Villages fall on every third of those. Best times on stages that changed
  are cleared (saves move to version 7). [179]

### Fixed

- **Tempesta Group B's tail.** The rear deck no longer dips behind the
  rear wheel: it runs level at the belt line to the tail, so the side
  stripes stay straight, and the tail's corners and top edge are rounded
  off. [175]
- **Shadows no longer pop in.** The sun's shadows now cover the road ahead
  of the car, where the camera looks, reach further (80 m across), and fade
  out toward their edge instead of stopping on a hard line, so tree and
  building shadows grow in as you approach. Tall trees and hillsides at the
  edge keep their shadows. [174]
- **Ground on the splash and at the start.** The terrain no longer goes
  missing for the first seconds (or for good) while its background worker
  starts up: the nearest ground is laid straight away, and the worker takes
  over once ready, or not at all if it fails. [173]

### Added

- **Berms at the mud rally, and bumpier ground.** On Forest mud stages the
  roadside groups and the start, checkpoint and finish crowds stand behind
  low grassy berms heaped between them and the road, which the car can
  drive over. Away from the road, the ground everywhere now has small
  bumps and hollows instead of perfectly smooth hills; the road and its
  verges stay level. [177, 178]
- **Spectators sit and take pictures.** Some spectators now sit on the
  ground with their knees up, and some hold a camera to the eye, sitting
  or standing. [176]
- **A crowd at the Forest mud rally.** Forest stages on mud get the
  roadside crowds too, in everyday clothes: T-shirts, long sleeves, jeans
  and shorts, trainers, caps and ponytails. [176]
- **Pace notes.** A co-driver's call for the next corner, centred under the
  stage clock: a pixel-art card graded like a real rally book, 1 (tightest)
  to 6 (barely a bend) with square, acute and hairpin for sharper ones,
  coloured red to green, with the distance to the corner and "long" where
  it holds its turn. Corners with no road between are called together
  ("4 into 2"). The call shows from the start line, holds through the
  corner and moves to the next once the car is out of it; on circuits it
  repeats every lap. Settings can turn it off. [170]
- **Turbo on touch.** Phones and tablets get a turbo pad, a pixel-art
  turbocharger over steer-left, once the car has a turbo. [171]

### Changed

- **Compact HUD on touch.** The checkpoint and money labels become a flag
  and a dollar bill beside their values, side by side in one row, with the pace
  note below them. [171]

## 2026-11-07

### Added

- **Arctic.** A new region: a Finnish winter rally stage on snow-dusted
  asphalt through flat frozen country, the road running between thick snow
  banks the car rides up if it leaves the tarmac, walled in by tall
  snow-capped spruces with bare birches between, under a pale sky. Snow
  tongues spill from the banks onto the road and patches cross it, crests
  on the straights launch the car, and studded-tyre grip with quicker,
  deeper steering makes the snow far less slidy than the Alpine's. Villages
  where the cycle puts them, under snow. The region cycle grows to eighteen
  stages (stage 4 is the first Arctic); saves move to version 6 and keep
  money, cars and upgrades, dropping best times only at the stages whose
  region moved. [161]

### Changed

- **Coconut palms.** The desert's palms are coconut palms now: a leaning,
  curving, ringed trunk, eight drooping fronds and a cluster of coconuts,
  in place of the straight date palm.
- **Stage icons.** The stage list marks Coast stages with a sun over a palm
  tree and waves instead of the winding-road glyph, circuits with a
  chequered flag instead of a track outline, Alpine stages with two
  snow-capped mountains instead of the surface glyph, and the new Arctic
  with two spruces.

### Fixed

- **Snow on the road no longer flickers.** The banks' snow tongues are
  now painted into the road surface itself instead of floating a few
  millimetres above it, so the tarmac no longer shows through in grey
  flickering patches or jagged seams; and the sun's shadow follows the car
  in whole shadow-map steps, so shadow edges hold still while driving.
  [168]
- **Snowy spruce tops are clean.** The snow on each whorl of a snowy
  spruce now sits on top of its green rather than over it, and the
  highest whorls no longer touch, so their tops no longer show striped,
  flickering patches from above. [169]
- **Spectators.** Faceted low-poly spectators in coloured jackets line the
  Arctic stages behind the snow banks: a big crowd down the run-in to the
  finish, lighter ones round the start, at every checkpoint and along the
  run-up to each jump, and groups of five or six between, each member in a
  different pose and jacket. Six poses (fist pump, clapping, arms
  up, hands on the head, arms crossed, waving) with beanies, caps, hoods
  and earmuffs and bright boots. [166, 167]
- **Snow poles.** Arctic roads are marked by tall thin orange snow poles
  with a white band near the top, in place of the short white posts.
- **Lane lines end at the stop line.** A city's lane dashes and centre line
  now stop before each junction's crossing instead of running under the
  zebra and into the mouth. [164]
- **Side streets stay off the corners.** A city side street no longer opens
  onto another street right beside the main road's junction, nor forms a T
  on the main road at an oblique angle; such streets stop short with their
  end building, so pavements and kerbs run continuously round every corner.
  [163]
- **Trams clear the cones.** The cone row across a side street that carries a
  tram line leaves the tram bed clear, so a tram no longer drives through two
  cones. [160]
- **Clean city junctions.** Where a wider street meets a narrower one at a
  corner, the junction is the narrower width from kerb to kerb and the
  wider street drops its lanes over 30 m before it, so kerbs no longer
  wobble or step inside the junction; lane dashes and medians stop at the
  lane drop, and the zebra and stop line sit on the approach ahead of the
  junction. [160]
- **City stages load faster.** Selecting or advancing to a city no longer
  freezes the page for seconds: the city layout and the terrain under it
  look up nearby buildings, walls and terraces through a spatial grid
  instead of scanning them all, the street meshes build over the first
  frames of the countdown instead of all at once, and retrying a stage
  reuses the generated world. [159]

## 2026-11-06

### Added

- **Trams.** A low-poly modern tram runs each city tram line now and then,
  crossing the route at 29 km/h on a timetable from the stage seed, its
  single-arm pantograph on an overhead contact wire that follows every
  line; it is solid, so mind the crossings. [151, 152, 153]
- **City detail.** Urban stages get a detail pass in the game's low-poly
  style: four city building kits in four façade renders (brick tenements
  with fire escapes and arched ground floors, arcaded mansion blocks with
  roof gardens, apartment blocks with cornices, balconies and water towers,
  offices with stone piers and a set-back crown), zebra crossings and stop
  lines at every junction arm, parking bays along the three-lane streets
  with parked cars in them (the Riviera and Tempesta hulls in plain paint,
  solid, and pitched to the slope), street trees in kerbed pits every 15 m
  on both sides of every street with lamps, benches, bins, hydrants and
  bollards between them, traffic lights and manhole covers, and hedges in place of the garden
  walls. [141–145]

- **Boreal Saloon reshaped.** The rally saloon's body follows its
  reference more closely: a longer, lower bonnet, a taller rounded
  greenhouse set further back, a proper boot deck under a taller wing,
  squared flares over both axles, wrap-round lamps, side skirts, a boot
  lip and red mud flaps, with the proportions measured off the reference
  and a fuller livery; the flaps hang from the sills, the nose and tail
  stand taller under a level bonnet, and four pod lamps ride the bonnet's
  front edge. The fog lamps stay put. [154–158]

### Fixed

- No grass shows along a city's buildings on a slope or through a seam in a
  junction's tarmac, and the roundabout island's grass is a true circle.
  [146]
- A city's side streets run 150 m and join the roads they meet instead of
  ending in a wall a few metres in: one that reaches the route ends in a
  T junction with a proper mouth, one that reaches another side street
  runs through a mouth in its pavement; the garden walls round the junction
  greens are closed and the greens hold more trees and bushes. [147, 149]
- No asphalt-coloured ground over a city's sidewalks at junction corners,
  the roundabout island's kerb is a true circle, and parked cars sit on
  their wheels on slopes. [149]

## 2026-11-05

### Added

- **Urban stages.** A new region: a big city from the start line to the
  finish. Streets of one to four lanes with dashed lane markings turn
  mostly right-angle corners, with skewed blocks, gentle kinks and sweeping
  avenues between; every corner is a junction with coned-off side streets
  and there is a crossroads every block; the route circles a roundabout (two
  or three on later loops) with a kerbed, planted island and blocked exits;
  tram tracks cross the route at crossroads and run down boulevards, and the
  car feels the rails; apartment blocks and glass offices line streets that
  climb and dip twice as much as a village's. Cities sit at stages 7, 11
  and 13 of every fifteen. [124, 125] Every street keeps its lane count from
  end to end (widths change across the junction arcs), boulevards carry a
  kerbed green median with narrow sidewalks, side streets run 80 m into the
  city, and roundabouts are joined to their roads in one piece of asphalt
  with the kerbs broken where the roads cross them. [126] Pavements are a
  metre wider everywhere (3 m), count as concrete under the tyres (tarmac
  grip, black marks instead of green), and the ground between a city's
  streets is lawn rather than pale concrete. [127] A street's lane count
  changes only after a junction corner, never across a kink or a sweeping
  avenue, and the change sits in the middle of the junction so the new
  street starts at its full width; bushes line the boulevard medians, whose
  ends are rounded; roundabouts join every road with continuous tarmac, sidewalks and edge
  lines; lamp posts keep out of junction mouths, tram beds sit clear of the
  tarmac they cross, city junctions sit on level plateaus and the ground
  stays level past every town pavement; tram beds ride clear of the tarmac
  and the catenary poles are gone. [128, 129, 130, 131, 135, 139]
- **Circuit races.** Every tenth stage (10, 20, 30, …) is now a closed race
  circuit in parkland: three laps from a standing start on total time, with
  a lap counter, the best lap on the HUD and every lap in the result panel.
  Layouts are generated from the stage seed in the manner of the
  Nürburgring (twisty and hilly), Le Mans (a huge straight with chicanes)
  or Monza (fast straights, tight chicanes, a long sweeper). Red-and-white
  kerbs on the corners, gravel traps, Armco and catch fencing, a chequered
  start line with a grid and gantry, and a grandstand. [117]
- **Race asphalt** on every circuit: a quarter more grip than road tarmac
  and a planted rear, so cars corner harder and no longer swing the tail
  out when braking into a bend. [118]

### Changed

- **Fifteen-stage cycle.** The region rotation is now Forest ×2, Alpine ×2,
  Coast, Forest, Urban, Desert, Alpine, Desert, Urban, Coast, Urban, Coast,
  Desert. Stages 1–6 are what they were; from stage 7 on many stages are
  another region's road, so best times at every index whose region changed
  are dropped when a save is loaded (saves move to version 5). [125]
- On phones the game no longer goes fullscreen: the installed app and the
  browser tab keep the native status and navigation bars, as before
  2026-11-04. [123]
- **Richer coast terrain.** The cliffs are now pale grey layered limestone
  with cool blue-grey shadows (the coast's sky light is cooler), with
  buttresses, gullies, crags, grassy ledges, and fallen boulders
  at their foot. The hillside above the road rolls and is cut by gullies:
  mostly green and sun-dried grass dotted with scrub, with rock scarps,
  scree fans below them, gravel in the gully beds, and gravel-and-rock road
  cuttings. [121, 122]
- **Coast stages vary.** Each one now draws its own shoreline: the sea on
  the left about half the time (with the hairpin stacks mirrored), bays from
  short coves to long lazy sweeps, and anything from a smooth corniche to a
  jagged run of headlands. Later difficulty loops sharpen the headlands and
  tighten the hairpins. Best times set on Coast stages are dropped, since
  the roads changed (saves move to version 4). [120]
- Saves move to version 3. Best times set on stages that are circuits now
  are dropped, since they were for a different road. [117]

## 2026-11-04

### Added

- **Mulsanne LM Prototype**, a third "Special" between the truck and the
  buggy at $29,000: a 917K-shaped 1970 Le Mans coupé measured from a
  reference model. 800 kg on a 2.3 m wheelbase, a big flat engine on the
  rear axle, stiff springs and almost no drag. Powder blue over an orange
  sill band and centre stripe, a low cockpit bubble on a wide flat body,
  tail fins and flaps over an open engine bay, white roundels, dark
  tinted glass and wheel arches that follow the tyres; the body is lofted
  from cross-sections of the reference with a rounded shoulder. The nose
  follows the reference's crowned fenders with lamp covers lying on them.
  Its cabin is a tight bubble with a blue cage and orange harnesses.
  [112–115]
- **Install the app** on phones and tablets: a strip under the start card
  offers to add Micro Rally to the home screen. Android opens the install
  sheet with one tap; iOS gets the Share → Add to Home Screen steps. "Not
  now" hides it for two weeks; it never shows once the game runs installed.
  [108]

### Changed

- **Albion RS Hatch** rebuilt from a low-poly reference of its road car:
  tall triangular tail lamps filling the C-pillars beside the hatch glass,
  a long roof with real tumblehome over two door windows, a fast
  windscreen and a rounded nose with swept triangular headlamps. The works
  livery, lamp pod, wing and fog lamps carry over. [110, 111]
- The installed app now rotates freely between portrait and landscape
  instead of being locked to landscape. [108]
- On Android the game fills the whole screen: the installed app launches
  with the status and navigation bars hidden, and in a browser tab Drive
  asks for fullscreen. Swipe in from an edge to bring the bars back. [109]
- Home-screen icons are rendered full-bleed, so Android launchers no longer
  show the mark as a small square on a white disc and iOS no longer paints
  the corners black. [108]

## 2026-11-03

### Added

- **Toro Dakar Buggy**, a second "Special" after the truck at $32,000: a
  two-wheel-drive rally-raid buggy with a navy tub under a narrow mid-car
  cabin, free-standing mudguards over 0.47 m tyres, a yellow sun with a red
  charging bull on each door, white lettering and twin lamp pods on the
  nose, a roof intake box, exposed front suspension, a tall stance over its wheels and two upright spare wheels across the tail under a rear wing. A naturally aspirated V8 drives the rear axle through six gears on soft long-travel springs; its cabin shares the truck's raid console. [104]
- **Desert**, a fourth region: a piste of packed sand (a new `sand` surface,
  a little looser than gravel, with soft `dune` sand off it that the car
  wallows in) graded through a dune sea of long sharp-crested ridges, and
  oases along the way: level hollows with a pool, a ring of date palms and
  scrub. The piste is only a touch darker than the dunes and has neither painted
  edge lines nor verge posts, so it reads from the car by that small
  difference alone. The region cycle grows to twelve stages (Forest
  ×2, Alpine ×2, Coast, Forest, Desert, Coast, Alpine, Coast, Desert ×2);
  stage 7 is the first desert, and stage numbers from 7 on are new roads.
  [101]
- **Coast**, a third region in the rotation: a tarmac corniche along a
  terraced low-poly rock cliff, a sandy beach and a flat teal sea to seaward,
  a scrub-and-pine hillside with ochre outcrops above, and once or twice a
  stage a stack of two hairpins climbing that hillside before a long run
  back down. The road is a lane wider than the other tarmac roads, bends no
  tighter than about 50 m on the shore and turns its hairpins without a
  kink. Along whichever edge the ground falls away, the outer side of every
  hairpin leg, runs a dry-stone wall of big rounded stones; the car bounces
  off it. Where the cliff is low the bank is sand the car can drive down and
  back up. Regions now run through a nine-stage cycle (Forest ×2, Alpine ×2,
  Coast, Forest, Coast ×2, Alpine) that keeps the no-three-in-a-row rule and
  puts every third stage's town on Forest and Alpine; stage numbers from 5
  on were new roads. [95–100]
- A dev tool exports any car as a binary STL in metres
  (`CAR_STL=<carId> pnpm exec vitest run tests/unit/exportCarStl.test.ts`),
  rendering its model headlessly; see [docs/TESTING.md](docs/TESTING.md).
- Autumn on the mud: Forest stages on mud dress their trees in autumn
  colours, with evergreen pines beside golden larches, orange and rust
  broadleaf canopies and gold among the bushes. Sky, ground, road and trunks
  stay as they were. [94]

### Fixed

- The start page no longer runs its live drive where WebGL is missing or
  software-rendered (a headless browser, graphics acceleration switched off),
  where it cost seconds of main thread per frame; it keeps a painted backdrop
  there, which elsewhere also shows from the first paint while the scene loads.
  The pixel font is preloaded from the HTML and the logo is fetched at high
  priority. [107]
- The car driving behind the splash turns smoothly through bends: its heading,
  steering and lean used to step at every 2 m road sample. [105]
- The replay now lays the run's tyre marks as it plays, braking lock-ups
  included: each sample records the scrub per axle and the surface, and the
  marks are wiped and laid again from the recording while the car follows it.
  Before, the replay showed whatever marks were left over from the live run.
  [102]

### Changed

- The drive behind the splash picks a random dealership car with each lap's
  stage, the truck and the buggy included, instead of always the starter
  hatch. [106]
- Desert stages build no villages: a town index that falls on one (stage 12,
  for one) stays open road, as on the Coast. [103]
- The Tricolore Coupé loses the white pinstripes on its bonnet and the cream
  headlamp slots behind its lamp pod; the roof and engine cover keep theirs.
- Coast stages show a road glyph of their own in the Game panel's stage
  list, a road running away and bending, instead of the tarmac glyph every
  one of them would share.
- The same region never shows for three stages running (it used to run in
  threes); the cycle is described under Coast above. Towns stay on every
  third stage (3, 6, 9, …) and the 25 % length step still comes every six
  stages. Stages whose region moved are new roads at that number, so an
  existing record there was set on a different road. [93, 95]

## 2026-11-02

### Added

- **Nightcity**, a hidden mode on `N` (not in the controls table): the stage
  is re-dressed in place as a cyberpunk night city, with the run, the clock
  and the records untouched. Pitch-black sky, a cold moon, dark ground and
  asphalt, neon edge lines, kerbs and marker caps, stilt towers and masts
  where the trees stood, neon signs and bollards for the bushes, cargo pods
  for the rocks, mid-rise blocks on the farmhouse pads, dark town buildings
  under a neon roofline, lit lamp heads, neon gantries and cyan tyre trails.
  The car becomes one cyberpunk street machine cut to its own axles and
  track: box flares over both axles with a pinched waist, a blunt wide nose
  under a long bonnet, a Kamm tail with a ducktail, a segmented light bar
  with angled fangs over a slatted grille and side intakes, a splitter with
  canards, bonnet and engine-cover vents with lit slits, fender vents, rear
  intakes, louvres over the rear glass, a sensor pod and antennas, a spoiler
  on swept uprights with end plates and a shark fin, a strake diffuser, quad
  hexagonal thrusters, lit wheel rings and underglow. The cabin follows in the interior view: near-black trim, a lit
  violet cage, neon harnesses and seat stripes, dark dials in lit cyan rings
  with magenta needles, light lines along the dash lip, door cards and roof,
  and a translucent heads-up display over the binnacle. A bloom pass runs
  only while the mode is on. `N` again restores the day. Session-only, never
  saved. [92]
- `LICENSE`: all rights reserved. The repository is public for viewing; no
  licence to use, copy, modify or redistribute is granted.
- `H` hides and shows the HUD chrome (clock, tags, money, toolbar, progress
  bar, speed readout, debug overlay, replay bar). Dialogs, the countdown and
  the touch controls stay; Esc still works. Listed in the controls table,
  with an end-to-end test. [90]
- `CHANGELOG.md` and the context documents `docs/GAMEPLAY.md`,
  `docs/CONTENT.md` and `docs/TESTING.md`; README rewritten for the current
  game. [91]
- **Cinematic camera**, a fourth view after Chase, Interior and Isometric.
  A pure-TS director draws trackside TV cameras on the verge ahead (pan,
  14°–50° zoom with distance, cut once passed), a helicopter, a low chase
  car, a camera car alongside and a reverse tracking shot, under the 180° and
  30° editing rules; the rig pans, follows and zooms each shot with
  frame-rate-independent damping and hard-cuts between them. Reduced motion
  fixes the lens, grounds the helicopter and holds shots longer. [87]
- **Replay after the finish.** The run is recorded one sample per fixed step
  until three seconds past the finish line; the result panel offers "Watch
  replay", during which the sim stands still, the car follows the recording,
  input is ignored and C or Settings still switch camera. Esc or "Exit
  replay" returns to the results. The `?spawn=` dev aid now counts the
  checkpoints behind the spawn as passed. [89]
- Hull lamp lenses: side decals across the twisted C-pillar band and cap
  decals on the nose and tail panels, drawn unlit as a second material group.
  [88]
- Village kerbs traced exactly against the ribbon; cone rows across blocked
  side streets, corner greenery and flower boxes under the windows. [83]

### Changed

- The replay no longer loops: when the recording runs out it leaves the
  replay by itself and the "Stage complete" panel comes straight back. [89]
- A town on every third stage, the last of each region's run, whatever the
  seed (previously a random slot in each trio). [86]
- Prize per kilometre raised from 120 to 200 and then to 800: an upgrade
  every three or four stages, a new car every four to seven. [85]
- Side streets are fitted among each other before they are laid (cut down,
  never below 20 m); edge lines sit 2 cm over the deck; the town fade is 40 m.
  [84]
- Raised kerbs with vertical faces; corner aprons start where the ribbon
  leaves its line; straights pinned to their line at corners; one width
  through each junction, held out to every kerb hand-off.
- Junction tarmac sealed: seams between fill polygons, depth offset, welded
  normals.

### Fixed

- The Albion RS Hatch's tail lamps stood proud of the pillars as red bars;
  they are now painted into the shell. [88]

## 2026-11-01

### Added

- **Town sections**: a level plateau carrying a street grid the route threads
  with right-angle turns, blocked side streets closed by cones, direction
  boards, low-poly buildings, pavements and lamp posts. Built up over the day
  from foundations (box colliders, plateau terrain, paved interval), through
  the generator and plates, hill towns with tamed relief and terraces,
  irregular corners and tight narrow curves, building and street-furniture
  kits, 12 m corner arcs with steer-in and verified self-approach, to
  villages with unbroken facades, garden walls behind every pavement,
  kerb-return junctions and trees in the gaps. [81, 82]
- Per-car rally interiors: cabin envelope, kit and palette per car, working
  speedo and tacho, turning wheel, gear lever and turbo lamp. [79]
- Sochaux T16 (205 T16-style Group B hatch). [76]
- Stage list in the Game panel: four stages by default, "Show more", full
  width rows on touch. [71]
- Touch pause menu opening Game, Garage and Settings; touch controls listed
  in Settings. [73, 75]

### Changed

- Tricolore Coupé rebuilt as a Stratos-shaped Group 4 wedge; Boreal Saloon
  rebuilt on the Impreza S6 WRC; Dakar truck exterior detail pass. [77, 78,
  80]
- Handbrake on the right, drawn as a pedal pad. [72]
- `C` alone cycles cameras (`V` dropped); Esc closes any panel from the moment
  the HUD shows. [75]
- No "paused" subtitle anywhere. [74]

### Fixed

- Canopy overlap test made cheap enough for CI; Garage e2e updated for the
  catalogue order.

## 2026-10-31

### Added

- **Alpine region** in the loop (forest ×3 → alpine ×3): asphalt under snow
  or cleared tarmac, snowfields, frosted pines, bigger hills, sharper bends.
  [58]
- Houses in the landscape, level pads under them, snow-covered on snow
  stages; checkpoints marked by rally time-control boards. [59, 66, 67, 68]
- Boreal Saloon (Impreza-shaped) and Sirocco Dakar Truck (a "Special" in the
  dealership); Albion RS Hatch (Castrol-Focus-style WRC); Edelweiss S1
  rebuilt on the Sport Quattro S1 E2. [61, 63, 64]
- Stage history in the Game panel; any stage up to the frontier can be
  driven again. [56]

### Changed

- Three cameras: the Cab (bonnet) view is gone; tyre marks are always on;
  Settings quieter. [57]
- Terrain sunk under the carriageway so the ribbon never floats. [60]
- Launch revs scale with the rev range; truck retuned. [62]
- Dealership card shows names only, with a "Special" tag. [65]
- Denser, non-overlapping trees; trunks cast shadows. [69, 70]

## 2026-10-30

### Added

- **Garage**: seven upgrades with per-level pricing applied to the live sim,
  and a dealership carousel with a spinning 3D preview. [41, 43]
- Four procedural cars on **lofted hulls** (cross-section stations joined
  into a flat-shaded shell) instead of box stacks. [44]
- Riviera WRC hatch and Edelweiss S1 coupé, with hull deck decals. [52]
- Fading **tyre marks** in a one-mesh ring buffer, per-surface ink. [49]
- New Open Graph art, web manifest and richer SEO metadata. [55]
- Vercel Web Analytics.

### Changed

- Online saves on Supabase Postgres instead of Upstash Redis. [45]
- Garage changes apply immediately, even mid-stage. [46]
- Grip rework: steering assist, friction ellipse, rear grip bias; one grip
  setup for every car. [47, 48]
- Wheels rest on the road ribbon; the body rides the springs. [53]
- Dealership preview centred; garage modal responsive; Garage button joins
  the toolbar on touch devices. [50, 51, 54]
- Asset tidy-up.

## 2026-10-29

### Added

- **Scaffold**: Next.js App Router, React 19, TypeScript strict, Tailwind
  CSS 4, React Three Fiber and drei, Zustand, Vitest, Playwright, ESLint
  (zero warnings), Prettier, CI workflow, docs. [1–11]
- **Vehicle simulation** in pure TypeScript: bicycle model, friction circle,
  weight transfer, surfaces, torque curve, 5-speed automatic, turbo,
  handbrake, suspension over terrain, airtime; fixed 120 Hz stepper with
  render interpolation; flat test track; chase camera; keyboard driving.
  [12–17]
- **Procedural stages**: seeded road through simplex terrain, terrain chunks
  meshed in Web Workers, road ribbon, checkpoint gates in order, countdown,
  timing, penalties and repair fees, prize money against par, Forest region.
  [18–24]
- Pines and broadleaf trees, a detailed rally hatchback, the Press Start 2P
  pixel font for HUD numbers. [25, 26]
- Curvier roads from a bend sequencer; Game panel with controls and stage
  facts; retro pixel-art HUD containers and buttons. [27–30]
- **Splash screen with Game IDs and online saves**: driver name, Continue,
  `?game=` deep links, autosave, a versioned save file, the
  `/api/games/[id]` route. [31, 37–40, 42]
- Four cameras at the time (chase, cab, interior with a modelled cabin,
  isometric), the stage progress bar, an attract-mode drive behind the
  splash, brand assets and metadata, a privacy page. [32–36, 38]

### Fixed

- CI: static image imports typed without the generated `next-env.d.ts`; the
  e2e progress test polls while throttling so slow renderers pass.
