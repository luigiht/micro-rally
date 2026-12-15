import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DodecahedronGeometry,
  IcosahedronGeometry,
  type Material,
  MeshStandardMaterial,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { StagePalette } from '@/game/stage/regions';
import type { Prop, PropKind } from '@/game/stage/SceneryScatter';
import type { BuildingStyle } from '@/game/stage/Town';
import { buildingRoofGeometry, buildingWallsGeometry } from '../BuildingGeometry';
import { houseRoofGeometry, houseWallsGeometry } from '../HouseGeometry';
import { swedishHouseRoofGeometry, swedishHouseWallsGeometry } from '../SwedishHouseGeometry';
import { buildingPlantersGeometry } from '../PlanterGeometry';
import { canopyGeometry, foliageGeometry } from '../TreeGeometry';
import { autumnKits } from './AutumnKits';
import { pineKits } from './PineKits';
import { leafLitterGeometry, leafLitterMaterial } from '../LeafLitterGeometry';
import { tallGrassKits } from './GrassKits';
import type { KindKit } from '../SceneryChunkManager';
import { cityGreenKits } from './CityGreenKits';
import { alpineKits } from './AlpineKits';
import { greenvaleKits } from './GreenvaleKits';
import { savannaKits } from './SavannaKits';
import { spruceKits } from './SpruceKits';
import { spectatorKits } from './SpectatorKits';
import {
  benchGeometry,
  binGeometry,
  bollardGeometry,
  hydrantGeometry,
  trafficLightGeometry,
  treePitGeometry,
} from '../CityFurnitureGeometry';
import {
  PARKED_CAR_MODELS,
  parkedCarBodyGeometry,
  parkedCarLightsGeometry,
} from '../CityVehicleGeometry';
import { arrowBoardGeometry, coneGeometry, lampPostGeometry } from '../StreetFurnitureGeometry';

/**
 * A coconut palm, after the low-poly model in `context/palm-tree` (used as a
 * reference only): a trunk that leans and curves 2.3 m off the vertical over
 * 6.75 m, ringed, carrying eight drooping fronds (each three flat segments
 * bending down from the crown) and a cluster of coconuts under them. Three
 * instanced parts: the trunk in the palette's trunk colour, the fronds
 * white for the leaf tint, the coconuts their own brown.
 */
const PALM_HEIGHT = 6.75;
const PALM_LEAN = 2.3;
const PALM_SEGMENTS = 7;
const FROND_COUNT = 8;
/** The crown's centre: where the curved trunk ends. */
function palmTop(): [number, number] {
  return [-PALM_LEAN, PALM_HEIGHT];
}
/** A point on the trunk's curve at height share `t`: a parabola leaning to −x. */
function palmAxis(t: number): [number, number] {
  return [-PALM_LEAN * t * t, PALM_HEIGHT * t];
}
function palmTrunkGeometry(): BufferGeometry {
  const parts: BufferGeometry[] = [];
  for (let i = 0; i < PALM_SEGMENTS; i++) {
    const t0 = i / PALM_SEGMENTS;
    const t1 = (i + 1) / PALM_SEGMENTS;
    const [x0, y0] = palmAxis(t0);
    const [x1, y1] = palmAxis(t1);
    const len = Math.hypot(x1 - x0, y1 - y0) + 0.08;
    const r0 = 0.3 - 0.14 * t0;
    const r1 = 0.3 - 0.14 * t1;
    const seg = new CylinderGeometry(r1, r0, len, 7).toNonIndexed();
    // Lean each segment along its chord (a rotation about z by θ tips the axis to (−sin θ, cos θ)),
    // and ring it with a slightly wider collar at its foot.
    const tilt = Math.atan2(-(x1 - x0), y1 - y0);
    seg.rotateZ(tilt);
    seg.translate((x0 + x1) / 2, (y0 + y1) / 2, 0);
    parts.push(seg);
    const ring = new CylinderGeometry(r0 * 1.12, r0 * 1.12, 0.14, 7).toNonIndexed();
    ring.rotateZ(tilt);
    ring.translate(x0, y0 + 0.07, 0);
    parts.push(ring);
  }
  const merged = mergeGeometries(parts)!;
  for (const g of parts) g.dispose();
  return merged;
}

/** Eight fronds from the crown, each three flat segments that droop further the further out. */
function palmCrownGeometry(): BufferGeometry {
  const parts: BufferGeometry[] = [];
  const [topX, topY] = palmTop();
  for (let i = 0; i < FROND_COUNT; i++) {
    const yaw = (Math.PI * 2 * i) / FROND_COUNT + (i % 2) * 0.2;
    // The frond's own droop: a little upward at the base, then down and further down.
    let x = 0;
    let y = 0.25;
    let pitch = -0.25 + (i % 3) * 0.08;
    const lengths = [1.1, 1.0, 0.9];
    const widths = [0.55, 0.6, 0.42];
    for (let k = 0; k < 3; k++) {
      const seg = new BoxGeometry(widths[k]!, 0.07, lengths[k]!)
        .translate(0, 0, lengths[k]! / 2)
        .toNonIndexed();
      seg.rotateX(pitch);
      seg.translate(0, y, x);
      seg.rotateY(yaw);
      seg.translate(topX, topY, 0);
      parts.push(seg);
      x += Math.cos(pitch) * lengths[k]!;
      y -= Math.sin(pitch) * lengths[k]!;
      pitch += 0.45;
    }
  }
  // A knot where the fronds meet, hiding their roots.
  parts.push(new IcosahedronGeometry(0.42, 0).translate(topX, topY + 0.1, 0));
  const merged = mergeGeometries(parts)!;
  for (const g of parts) g.dispose();
  return merged;
}

/** A cluster of coconuts hanging under the crown. */
function palmCoconutGeometry(): BufferGeometry {
  const [topX, topY] = palmTop();
  const parts: BufferGeometry[] = [];
  for (let i = 0; i < 5; i++) {
    const a = (Math.PI * 2 * i) / 5;
    parts.push(
      new IcosahedronGeometry(0.2, 0).translate(
        topX + Math.cos(a) * 0.32,
        topY - 0.35 - (i % 2) * 0.12,
        Math.sin(a) * 0.32,
      ),
    );
  }
  const merged = mergeGeometries(parts)!;
  for (const g of parts) g.dispose();
  return merged;
}

/**
 * The city's parked cars: one body kit per hull shape, taken by the even or
 * odd variants, tinted from `colours` (each colour twice, so a variant's
 * colour is the same whichever hull it gets), and the cars' own lights.
 */
export function parkedCarKits(
  colours: readonly Color[],
  material: () => Material,
  lights: () => Material,
  shadows: boolean,
  lightsHook: Pick<KindKit, 'colorAt'> = {},
): KindKit[] {
  const tint = colours.flatMap((c) => [c, c]);
  return PARKED_CAR_MODELS.flatMap((model, i): KindKit[] => {
    const accept = (p: Prop) => p.variant % PARKED_CAR_MODELS.length === i;
    return [
      {
        sources: ['parkedCar'],
        geometry: parkedCarBodyGeometry(model),
        material: material(),
        tint,
        castShadow: shadows,
        vertexColors: true,
        accept,
      },
      {
        sources: ['parkedCar'],
        geometry: parkedCarLightsGeometry(model),
        material: lights(),
        tint: null,
        castShadow: false,
        vertexColors: true,
        accept,
        ...lightsHook,
      },
    ];
  });
}

/** The city's pavement furniture, each kind its own painted kit; only the tall pieces cast shadows. */
export const FURNITURE_KINDS = [
  'trafficLight',
  'bench',
  'bin',
  'hydrant',
  'bollard',
  'treePit',
] as const satisfies readonly PropKind[];

export function furnitureGeometry(kind: (typeof FURNITURE_KINDS)[number]): BufferGeometry {
  return {
    trafficLight: trafficLightGeometry,
    bench: benchGeometry,
    bin: binGeometry,
    hydrant: hydrantGeometry,
    bollard: bollardGeometry,
    treePit: treePitGeometry,
  }[kind]();
}

function cityFurnitureKits(shadows: boolean): KindKit[] {
  return FURNITURE_KINDS.map((kind) => ({
    sources: [kind],
    geometry: furnitureGeometry(kind),
    material: mat('#ffffff', true),
    tint: null,
    castShadow: shadows && kind === 'trafficLight',
    vertexColors: true,
  }));
}

/** Every building style, and the ones that take the city renders. */
export const BUILDING_STYLES = [
  'townhouse',
  'shop',
  'tower',
  'hall',
  'block',
  'office',
  'tenement',
  'arcade',
] as const satisfies readonly BuildingStyle[];
const CITY_STYLES: readonly BuildingStyle[] = ['block', 'tenement', 'arcade'];

/** Per-cluster tints over the leaves' own colours, one per `LEAF_VARIANTS`. */
const LEAF_TINTS = ['#ffffff', '#f3e1c6', '#ffe6cf', '#e2d2bf'].map((c) => new Color(c));

/**
 * The cones' material: pulled toward the camera a step further than the
 * road markings (factor -3), so a line passing under a cone's 2 cm-higher
 * base plate never shows through it at grazing angles.
 */
function coneMaterial(): MeshStandardMaterial {
  const m = mat('#ffffff', true);
  m.polygonOffset = true;
  m.polygonOffsetFactor = -4;
  m.polygonOffsetUnits = -4;
  return m;
}

function mat(color: string, vertexColors = false): MeshStandardMaterial {
  return new MeshStandardMaterial({ color, flatShading: true, roughness: 0.9, vertexColors });
}

/**
 * The daytime scenery: cone pines, round broadleaf trees, blob bushes, faceted
 * rocks, farmhouses, the four town building styles with their flower boxes,
 * and the town's street furniture. `snow` (alpine) puts the houses under snow;
 * `woods` names a region that plants its own woods, trunks and all, for the
 * stock pines, broadleaves and bushes: the Alpine's winter woods
 * (`AlpineKits`, no broadleaves) or the Greenvale's Riviera woods (`GreenvaleKits`),
 * or the Lakeland's mixed woods: its detailed pines (`PineKits`) among the
 * Greenvale's broadleaf shapes and bushes in its own summer greens.
 */
export function rallyKits(
  palette: StagePalette,
  shadows: boolean,
  snow: boolean,
  woods?: 'alpine' | 'greenvale' | 'lakeland' | 'savanna',
): KindKit[] {
  const pine = [new Color(palette.foliage), new Color(palette.foliageAlt)] as const;
  const leaf = [new Color(palette.canopy), new Color(palette.canopyAlt)] as const;
  // Farmhouses: the region's own where it has them (the Lakeland's Falu red), else render and terracotta.
  const own = palette.houses;
  const walls = own
    ? ([new Color(own.walls[0]), new Color(own.walls[1])] as const)
    : snow
      ? ([new Color('#e9e6dd'), new Color('#cfc3a8')] as const)
      : ([new Color('#efe6cf'), new Color('#d9b26b')] as const);
  const roofs = own
    ? ([new Color(own.roofs[0]), new Color(own.roofs[1])] as const)
    : snow
      ? ([new Color('#eef2f5'), new Color('#e4e9ee')] as const)
      : ([new Color('#b5523c'), new Color('#4a5160')] as const);
  // Town buildings: warmer render than the farmhouses, slate or terracotta roofs, all under snow in alpine towns.
  const townWalls = snow
    ? ([new Color('#e6e2d8'), new Color('#d3c6ad')] as const)
    : ([new Color('#f1e4c8'), new Color('#dcc8a3')] as const);
  const townRoofs = snow
    ? ([new Color('#eef2f5'), new Color('#e4e9ee')] as const)
    : ([new Color('#a8503a'), new Color('#4e5668')] as const);
  // City façades in four renders (brick, sandstone, white render, ochre) over four muted roofs; the
  // office's tint only reaches its spandrels and crown, so it runs pale to slate.
  const cityWalls = ['#9c5b47', '#d8b88a', '#ece6d6', '#c9923f'].map((c) => new Color(c));
  const cityRoofs = ['#6d6a66', '#8a7f72', '#5e6673', '#7a6358'].map((c) => new Color(c));
  const officeWalls = ['#dfe3e8', '#5f6b7a', '#c9bfae', '#8a95a3'].map((c) => new Color(c));
  const cars = ['#d9343a', '#2f5fa8', '#e9e4d8', '#3b3d44', '#e0a52a'].map((c) => new Color(c));
  const wallsFor = (style: BuildingStyle) =>
    style === 'office' ? officeWalls : CITY_STYLES.includes(style) ? cityWalls : townWalls;
  const roofsFor = (style: BuildingStyle) =>
    style === 'office' || CITY_STYLES.includes(style) ? cityRoofs : townRoofs;
  // The Autumnal, the Alpine and the Greenvale dress their woods themselves, trunks and all for the last two.
  const ownWoods = palette.autumn
    ? autumnKits(palette.autumn, shadows)
    : woods === 'alpine'
      ? alpineKits(palette, shadows)
      : woods === 'greenvale'
        ? greenvaleKits(palette, shadows)
        : woods === 'savanna'
          ? savannaKits(palette, shadows)
          : woods === 'lakeland'
            ? [
                ...pineKits(palette.pines ?? [palette.foliage], shadows),
                ...greenvaleKits(palette, shadows).filter((k) => !k.sources.includes('tree')),
              ]
            : null;
  return [
    ...(ownWoods ?? [
      ...(palette.pines
        ? pineKits(palette.pines, shadows)
        : [
            {
              sources: ['tree'],
              geometry: foliageGeometry(),
              material: mat('#ffffff'),
              tint: pine,
              castShadow: shadows,
            } satisfies KindKit,
          ]),
      {
        sources: ['broadleaf'],
        geometry: canopyGeometry(),
        material: mat('#ffffff'),
        tint: leaf,
        castShadow: shadows,
      } satisfies KindKit,
      {
        sources: ['bush'],
        geometry: new IcosahedronGeometry(0.9, 0).translate(0, 0.45, 0),
        material: mat('#ffffff'),
        tint: pine,
        castShadow: false,
      } satisfies KindKit,
    ]),
    ...spruceKits(pine, palette.trunk, shadows),
    {
      sources: ['palm'],
      geometry: palmTrunkGeometry(),
      material: mat(palette.trunk),
      tint: null,
      castShadow: shadows,
    },
    {
      sources: ['palm'],
      geometry: palmCrownGeometry(),
      material: mat('#ffffff'),
      tint: leaf,
      castShadow: shadows,
    },
    {
      sources: ['palm'],
      geometry: palmCoconutGeometry(),
      material: mat('#6e4a2a'),
      tint: null,
      castShadow: false,
    },
    ...(woods
      ? []
      : [
          {
            sources: ['tree', 'broadleaf'],
            geometry: new CylinderGeometry(0.16, 0.24, 1.6, 5).translate(0, 0.8, 0),
            material: mat(palette.trunk),
            tint: null,
            castShadow: shadows,
            // Pine woods give their pines their own long trunks.
            ...(palette.pines ? { accept: (p: Prop) => p.kind !== 'tree' } : {}),
            // Broadleaf canopies sit higher, so stretch their trunks.
            place: (p, dummy) => {
              if (p.kind === 'broadleaf') dummy.scale.y *= 1.6;
            },
          } satisfies KindKit,
        ]),
    {
      // Fallen leaves (stage types with `leaves`): flat on the ground, warmer or paler cluster by cluster.
      sources: ['leaves'],
      geometry: leafLitterGeometry(),
      material: leafLitterMaterial(),
      tint: LEAF_TINTS,
      vertexColors: true,
      castShadow: false,
      receiveShadow: shadows,
    },
    ...tallGrassKits(palette, shadows),
    ...cityGreenKits(shadows),
    // The Alpine lays its own boulders under snow (`AlpineKits`).
    ...(woods === 'alpine'
      ? []
      : [
          {
            sources: ['rock'],
            geometry: new DodecahedronGeometry(0.9, 0).translate(0, 0.25, 0),
            material: mat(palette.boulder),
            tint: null,
            castShadow: shadows,
            // Rocks sit into the ground and tumble about their heading.
            place: (p, dummy) => {
              dummy.position.y -= 0.2 * p.scale;
              dummy.rotation.x = p.rotation;
            },
          } satisfies KindKit,
        ]),
    // The Lakeland's Swedish farmhouses keep their white trim: one baked geometry per colour pair.
    ...(woods === 'lakeland' && own
      ? ([0, 1] as const).flatMap((v): KindKit[] => [
          {
            sources: ['house'],
            geometry: swedishHouseWallsGeometry(new Color(own.walls[v])),
            material: mat('#ffffff', true),
            tint: null,
            castShadow: shadows,
            vertexColors: true,
            accept: (p) => p.variant % 2 === v,
          },
          {
            sources: ['house'],
            geometry: swedishHouseRoofGeometry(new Color(own.roofs[v])),
            material: mat('#ffffff', true),
            tint: null,
            castShadow: shadows,
            vertexColors: true,
            accept: (p) => p.variant % 2 === v,
          },
        ])
      : ([
          {
            sources: ['house'],
            geometry: houseWallsGeometry(),
            material: mat('#ffffff', true),
            tint: walls,
            castShadow: shadows,
            vertexColors: true,
          },
          {
            sources: ['house'],
            geometry: houseRoofGeometry(),
            material: mat('#ffffff', true),
            tint: roofs,
            castShadow: shadows,
            vertexColors: true,
          },
        ] satisfies KindKit[])),
    // Town buildings: walls and roofs tinted per variant like the houses, in four footprints,
    // and untinted flower boxes under the windows of the houses and shops.
    ...BUILDING_STYLES.flatMap((style): KindKit[] => {
      const planters = buildingPlantersGeometry(style);
      return [
        {
          sources: [style],
          geometry: buildingWallsGeometry(style),
          material: mat('#ffffff', true),
          tint: wallsFor(style),
          castShadow: shadows,
          vertexColors: true,
        },
        {
          sources: [style],
          geometry: buildingRoofGeometry(style),
          material: mat('#ffffff', true),
          tint: roofsFor(style),
          castShadow: shadows,
          vertexColors: true,
        },
        ...(planters
          ? [
              {
                sources: [style] as const,
                geometry: planters,
                material: mat('#ffffff', true),
                tint: null,
                castShadow: false,
                vertexColors: true,
                accept: (p) => p.variant % 2 === 1,
              } satisfies KindKit,
            ]
          : []),
      ];
    }),
    // Parked cars: the drivable hulls in plain paint, and their own lights.
    ...parkedCarKits(
      cars,
      () => mat('#ffffff', true),
      () => mat('#ffffff', true),
      shadows,
    ),
    // Town street furniture keeps its own painted colours.
    ...(
      [
        ['cone', coneGeometry()],
        ['arrowLeft', arrowBoardGeometry('left')],
        ['arrowRight', arrowBoardGeometry('right')],
        ['lamp', lampPostGeometry()],
      ] as const
    ).map(([kind, geometry]): KindKit => ({
      sources: [kind],
      geometry,
      material: kind === 'cone' ? coneMaterial() : mat('#ffffff', true),
      tint: null,
      castShadow: shadows,
      vertexColors: true,
    })),
    ...cityFurnitureKits(shadows),
    // Snow stage types dress the crowd in padded jackets; elsewhere in T-shirts and long sleeves.
    ...(snow
      ? spectatorKits(() => mat('#ffffff', true), JACKETS, shadows)
      : spectatorKits(() => mat('#ffffff', true), SHIRTS, shadows, null, 'casual')),
  ];
}

/** Spectators' jackets, by variant: red, blue, yellow, green, orange, black. */
const JACKETS = ['#d8343a', '#2f6fb0', '#e9b53a', '#3f8a4a', '#e0702a', '#2a2d33'].map(
  (c) => new Color(c),
);
/** Their tops on a mild day, by variant: white, blue, red, yellow, green, purple. */
const SHIRTS = ['#f2efe8', '#2f6fb0', '#d8343a', '#e9b53a', '#3f8a4a', '#7a4e9c'].map(
  (c) => new Color(c),
);
