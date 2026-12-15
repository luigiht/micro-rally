import {
  BoxGeometry,
  BufferAttribute,
  type BufferGeometry,
  Color,
  CylinderGeometry,
  Matrix4,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * Street furniture for the town sections: traffic cones across the side
 * streets the route must not take, chevron boards at each turn and a plain
 * town lamp. Every kit is one non-indexed, vertex-coloured geometry merged
 * from boxes (the cone from ten-sided frustums; flat shaded, nothing finer
 * than ~6 cm so it reads from 40 m),
 * built for an instanced `KindKit` with `vertexColors: true`. No part is pure
 * white, so an instance tint leaves the palette alone. Parts nest into each
 * other with a 1-2 cm overlap and visible faces never share a plane, so
 * nothing z-fights.
 */
const WHITE = new Color('#f4f1e8');
const DARK = new Color('#2b2a33');
const YELLOW = new Color('#f2c14e');
const POST = new Color('#3a3944');
const LAMP = new Color('#fff1c9');

export type ArrowTurn = 'left' | 'right';

/** A w × h × d box painted one flat colour, turned `rotZ` about its centre, then centred at (x, y, z). */
function box(
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  color: Color,
  rotZ = 0,
): BufferGeometry {
  const g = new BoxGeometry(w, h, d);
  if (rotZ !== 0) g.rotateZ(rotZ);
  g.translate(x, y, z);
  paint(g, color);
  return g;
}

/** Give every vertex of `g` one flat colour. */
function paint(g: BufferGeometry, color: Color): void {
  const n = g.getAttribute('position').count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    col[i * 3] = color.r;
    col[i * 3 + 1] = color.g;
    col[i * 3 + 2] = color.b;
  }
  g.setAttribute('color', new BufferAttribute(col, 3));
}

/** Merge the boxes as one non-indexed geometry (flat shading wants split faces anyway). */
function merge(parts: BufferGeometry[]): BufferGeometry {
  const flat = parts.map((p) => (p.index ? p.toNonIndexed() : p));
  const merged = mergeGeometries(flat);
  if (!merged) throw new Error('street furniture parts have mismatched attributes');
  for (const p of new Set([...parts, ...flat])) p.dispose();
  return merged;
}

const CONE = new Color('#f26b1d');

/** Facets round the cone: few enough to read as low-poly, enough to read as round. */
const CONE_SIDES = 10;

/**
 * A ten-sided frustum painted one flat colour, spanning y [y0, y1] with
 * corner radii `bottomR` and `topR`, capped both ends. Built non-indexed
 * with flat normals, so each facet shades as one flat face.
 */
function facetedFrustum(
  bottomR: number,
  topR: number,
  y0: number,
  y1: number,
  color: Color,
): BufferGeometry {
  const indexed = new CylinderGeometry(topR, bottomR, y1 - y0, CONE_SIDES, 1);
  const g = indexed.toNonIndexed();
  indexed.dispose();
  g.computeVertexNormals();
  g.translate(0, (y0 + y1) / 2, 0);
  paint(g, color);
  return g;
}

const CONE_BOTTOM = 0.07;
const CONE_TOP = 0.66;
const CONE_BASE_R = 0.16;
const CONE_TIP_R = 0.035;
/** Corner radius of the cone's body at height y. */
function coneR(y: number): number {
  const t = (y - CONE_BOTTOM) / (CONE_TOP - CONE_BOTTOM);
  return CONE_BASE_R + (CONE_TIP_R - CONE_BASE_R) * t;
}

/** A slice of the body's taper between y0 and y1, `proud` metres out from it (a reflective sleeve). */
function coneSleeve(y0: number, y1: number, proud: number, color: Color): BufferGeometry {
  return facetedFrustum(coneR(y0) + proud, coneR(y1) + proud, y0, y1, color);
}

/**
 * Traffic cone marking a closed street: a dark square base plate with a
 * round raised collar, a ten-sided orange body tapering evenly to a narrow
 * top, and two white reflective sleeves (a wide one low, a narrow one high)
 * standing 9 mm proud of it with the same facets, so each sleeve face runs
 * parallel to the body face under it. Standing on y = 0.
 * Bounding box: x [-0.24, 0.24], y [0, 0.66], z [-0.24, 0.24]. The 6 cm
 * plate stands 4 cm above the 2 cm road lines, whose depth bias the cone
 * material outdoes (see `RallyKits`), so no line shows through it.
 */
export function coneGeometry(): BufferGeometry {
  return merge([
    box(0.48, 0.06, 0.48, 0, 0.03, 0, DARK),
    facetedFrustum(0.215, 0.185, 0.05, 0.085, DARK),
    facetedFrustum(CONE_BASE_R, CONE_TIP_R, CONE_BOTTOM, CONE_TOP, CONE),
    coneSleeve(0.24, 0.34, 0.009, WHITE),
    coneSleeve(0.42, 0.48, 0.009, WHITE),
  ]);
}

const BOARD_W = 1.6;
const BOARD_H = 0.7;
/** Height of the board's bottom edge above the ground. */
const BOARD_BOTTOM = 0.9;
/** Width of the yellow frame left showing round the black panel. */
const BOARD_FRAME = 0.07;
/** Half the black panel's height: each chevron arm runs from the tip to the panel edge. */
const CHEVRON_REACH = BOARD_H / 2 - BOARD_FRAME;
/** How far back each arm slants from tip to end, and its horizontal thickness. */
const CHEVRON_BACK = 0.28;
const CHEVRON_W = 0.19;
/** x of the two chevron tips for a left turn (mirrored for a right turn); the pair is centred. */
const CHEVRON_TIPS = [0.51, -0.04] as const;
/** Galvanised steel for the sign posts. */
const STEEL = new Color('#9a9ea4');

/**
 * One chevron arm: a slanted block whose horizontal edge at the tip (y = cy)
 * runs from `tip - w` to `tip` (toward `dir`), rising or falling `reach` to a
 * horizontal end cut while slanting `back` away from `dir`. A box sheared in
 * x by y (determinant 1, so the winding and normals stay right): the upper
 * and lower arms of a chevron share their tip edge exactly, which gives the
 * sharp outer point and inner notch of a real chevron sign.
 */
function chevronArm(tip: number, dir: number, cy: number, side: 1 | -1, z: number): BufferGeometry {
  const g = box(CHEVRON_W, CHEVRON_REACH, 0.06, 0, (side * CHEVRON_REACH) / 2, 0, WHITE);
  g.applyMatrix4(
    new Matrix4().set(
      1,
      (-dir * side * CHEVRON_BACK) / CHEVRON_REACH,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1,
    ),
  );
  g.translate(dir * (tip - CHEVRON_W / 2), cy, z);
  return g;
}

/**
 * Rally chevron board read while approaching from -z (the face is the -z
 * side), after the roadside sharp-bend sign: a wide yellow board whose thick
 * rim frames a black panel carrying two thick white chevrons that span the
 * panel's full height, pointing to +x for a left turn and -x for a right
 * turn, on two grey steel posts behind the board. Layers step forward from
 * the board face: black panel 1 cm, chevrons 3.5 cm with their backs buried
 * in the panel; both arms of a chevron share one front plane and meet edge
 * to edge, so nothing overlaps or z-fights.
 * The two variants are built with mirrored x positions and shears rather
 * than a negative scale, so both keep counter-clockwise winding.
 * Bounding box: x [-0.8, 0.8], y [0, 1.6], z [-0.065, 0.1]; the board itself
 * spans y [0.9, 1.6].
 */
export function arrowBoardGeometry(turn: ArrowTurn): BufferGeometry {
  const dir = turn === 'left' ? 1 : -1;
  const cy = BOARD_BOTTOM + BOARD_H / 2;
  const chevrons = CHEVRON_TIPS.flatMap((tip) => [
    chevronArm(tip, dir, cy, 1, -0.035),
    chevronArm(tip, dir, cy, -1, -0.035),
  ]);
  return merge([
    box(BOARD_W, BOARD_H, 0.06, 0, cy, 0, YELLOW),
    box(BOARD_W - 2 * BOARD_FRAME, BOARD_H - 2 * BOARD_FRAME, 0.06, 0, cy, -0.01, DARK),
    ...chevrons,
    box(0.07, 1.55, 0.07, -0.55, 0.775, 0.06, STEEL),
    box(0.07, 1.55, 0.07, 0.55, 0.775, 0.06, STEEL),
  ]);
}

const LAMP_H = 4.2;

/**
 * Town lamp: a dark grey post on a slightly wider base, a short arm toward -x
 * and a warm cream lamp head hanging under a dark cap at its end. Standing on
 * y = 0.
 * Bounding box: x [-1.03, 0.16], y [0, 4.2], z [-0.18, 0.18].
 */
export function lampPostGeometry(): BufferGeometry {
  return merge([
    box(0.32, 0.5, 0.32, 0, 0.25, 0, POST),
    box(0.16, LAMP_H - 0.4, 0.16, 0, (LAMP_H + 0.4) / 2, 0, POST),
    box(0.9, 0.1, 0.1, -0.45, LAMP_H - 0.15, 0, POST),
    box(0.4, 0.22, 0.3, -0.8, LAMP_H - 0.24, 0, LAMP),
    box(0.46, 0.06, 0.36, -0.8, LAMP_H - 0.11, 0, POST),
  ]);
}
