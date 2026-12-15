import { type BufferAttribute, type BufferGeometry, Color, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import {
  arrowBoardGeometry,
  coneGeometry,
  lampPostGeometry,
} from '@/render/scenery/StreetFurnitureGeometry';

/** Every kit is merged from BoxGeometry parts: 8 corners, 12 triangles, 36 non-indexed vertices each. */
const BOX_VERTICES = 36;
/** Bounding-box dimensions may drift this far from the brief. */
const TOLERANCE = 0.05;

type Attribute = BufferAttribute;

function extents(geo: BufferGeometry) {
  geo.computeBoundingBox();
  const b = geo.boundingBox!;
  return {
    w: b.max.x - b.min.x,
    h: b.max.y - b.min.y,
    d: b.max.z - b.min.z,
    min: b.min,
    max: b.max,
  };
}

function colorMatches(col: Attribute, i: number, c: Color): boolean {
  return (
    Math.abs(col.getX(i) - c.r) < 1e-3 &&
    Math.abs(col.getY(i) - c.g) < 1e-3 &&
    Math.abs(col.getZ(i) - c.b) < 1e-3
  );
}

function hasColor(geo: BufferGeometry, hex: string): boolean {
  const col = geo.getAttribute('color') as Attribute;
  const c = new Color(hex);
  for (let i = 0; i < col.count; i++) if (colorMatches(col, i, c)) return true;
  return false;
}

/**
 * Fraction of triangles whose winding normal (counter-clockwise = front face)
 * points away from the centroid of the box they belong to. Also checks that
 * every part really is a box and that the winding agrees with the stored
 * normals, which a negative scale would silently break.
 */
function outwardFraction(geo: BufferGeometry): number {
  const pos = geo.getAttribute('position') as Attribute;
  const nor = geo.getAttribute('normal') as Attribute;
  expect(pos.count % BOX_VERTICES).toBe(0);
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  const ab = new Vector3();
  const ac = new Vector3();
  const centre = new Vector3();
  const mid = new Vector3();
  const stored = new Vector3();
  let outward = 0;
  for (let start = 0; start < pos.count; start += BOX_VERTICES) {
    const corners = new Set<string>();
    centre.set(0, 0, 0);
    for (let i = start; i < start + BOX_VERTICES; i++) {
      a.fromBufferAttribute(pos, i);
      corners.add(`${a.x},${a.y},${a.z}`);
      centre.add(a);
    }
    expect(corners.size, `part ${start / BOX_VERTICES} is a box`).toBe(8);
    centre.divideScalar(BOX_VERTICES);
    for (let t = start; t < start + BOX_VERTICES; t += 3) {
      a.fromBufferAttribute(pos, t);
      b.fromBufferAttribute(pos, t + 1);
      c.fromBufferAttribute(pos, t + 2);
      ab.subVectors(b, a);
      ac.subVectors(c, a);
      const winding = ab.cross(ac);
      stored.fromBufferAttribute(nor, t);
      expect(winding.dot(stored), `face ${t / 3} winding matches its normal`).toBeGreaterThan(0);
      mid.copy(a).add(b).add(c).divideScalar(3).sub(centre);
      if (winding.dot(mid) > 0) outward++;
    }
  }
  return outward / (pos.count / 3);
}

/**
 * Which way the chevrons point: mean x of the white vertices at the board's
 * vertical centre y = 1.25 (the chevron tips) minus the mean x of all white vertices.
 */
function chevronLead(geo: BufferGeometry): number {
  const pos = geo.getAttribute('position') as Attribute;
  const col = geo.getAttribute('color') as Attribute;
  const white = new Color('#f4f1e8');
  let all = 0;
  let n = 0;
  let tips = 0;
  let m = 0;
  for (let i = 0; i < pos.count; i++) {
    if (!colorMatches(col, i, white)) continue;
    all += pos.getX(i);
    n++;
    if (Math.abs(pos.getY(i) - 1.25) < 1e-3) {
      tips += pos.getX(i);
      m++;
    }
  }
  expect(n).toBeGreaterThan(0);
  expect(m).toBeGreaterThan(0);
  return tips / m - all / n;
}

function sortedX(geo: BufferGeometry, sign: 1 | -1): number[] {
  const pos = geo.getAttribute('position') as Attribute;
  const out: number[] = [];
  for (let i = 0; i < pos.count; i++) out.push(sign * pos.getX(i));
  return out.sort((p, q) => p - q);
}

describe('StreetFurnitureGeometry', () => {
  const kits = {
    cone: coneGeometry(),
    left: arrowBoardGeometry('left'),
    right: arrowBoardGeometry('right'),
    lamp: lampPostGeometry(),
  };

  it('builds non-indexed, vertex-coloured geometry with matching attribute counts', () => {
    for (const [name, geo] of Object.entries(kits)) {
      expect(geo.index, name).toBeNull();
      const pos = geo.getAttribute('position');
      expect(pos.count, name).toBeGreaterThan(BOX_VERTICES);
      expect(geo.getAttribute('normal').count, name).toBe(pos.count);
      expect(geo.getAttribute('color').count, name).toBe(pos.count);
      expect(geo.getAttribute('uv').count, name).toBe(pos.count);
    }
  });

  it('winds every face counter-clockwise from outside its own part', () => {
    for (const [name, geo] of Object.entries(kits)) {
      if (name === 'cone') continue;
      expect(outwardFraction(geo), name).toBeGreaterThanOrEqual(0.95);
    }
  });

  it('builds the cone from one base box and convex faceted frustums, every face wound outward', () => {
    const geo = kits.cone;
    const pos = geo.getAttribute('position') as Attribute;
    const nor = geo.getAttribute('normal') as Attribute;
    const a = new Vector3();
    const b = new Vector3();
    const c = new Vector3();
    const n = new Vector3();
    const stored = new Vector3();
    let outward = 0;
    // The base plate is a box (36 vertices); everything after it turns about the cone's axis.
    const tris = (pos.count - BOX_VERTICES) / 3;
    const sideNormals = new Set<string>();
    for (let t = BOX_VERTICES; t < pos.count; t += 3) {
      a.fromBufferAttribute(pos, t);
      b.fromBufferAttribute(pos, t + 1);
      c.fromBufferAttribute(pos, t + 2);
      n.subVectors(b, a).cross(c.clone().sub(a)).normalize();
      stored.fromBufferAttribute(nor, t);
      expect(n.dot(stored)).toBeGreaterThan(0.99);
      const mx = (a.x + b.x + c.x) / 3;
      const mz = (a.z + b.z + c.z) / 3;
      // Caps face straight up or down; sides face away from the axis.
      if (Math.abs(n.y) > 0.99 || n.x * mx + n.z * mz > 0) outward++;
      if (Math.abs(n.y) < 0.99) {
        const h = Math.hypot(n.x, n.z);
        sideNormals.add(`${(n.x / h).toFixed(2)},${(n.z / h).toFixed(2)}`);
      }
    }
    expect(outward).toBe(tris);
    // Ten flat facets round the axis, shared by the body, sleeves and collar: no star points.
    expect(sideNormals.size).toBe(10);
  });

  it('keeps the palette fixed: no pure-white vertex for an instance tint to recolour', () => {
    for (const [name, geo] of Object.entries(kits)) {
      expect(hasColor(geo, '#ffffff'), name).toBe(false);
    }
  });

  it('stands the cone 0.66 m tall on a 0.48 m base plate, orange with a white band', () => {
    const e = extents(kits.cone);
    expect(Math.abs(e.w - 0.48)).toBeLessThan(TOLERANCE);
    expect(Math.abs(e.h - 0.66)).toBeLessThan(TOLERANCE);
    expect(Math.abs(e.d - 0.48)).toBeLessThan(TOLERANCE);
    expect(Math.abs(e.min.y)).toBeLessThan(1e-6);
    expect(Math.abs(e.min.x + e.max.x)).toBeLessThan(1e-6);
    expect(Math.abs(e.min.z + e.max.z)).toBeLessThan(1e-6);
    expect(hasColor(kits.cone, '#f26b1d')).toBe(true);
    expect(hasColor(kits.cone, '#f4f1e8')).toBe(true);
    expect(hasColor(kits.cone, '#2b2a33')).toBe(true);
  });

  it('stands the chevron board 1.6 m wide and 1.6 m tall with a 0.7 m board 0.9 m up', () => {
    for (const geo of [kits.left, kits.right]) {
      const e = extents(geo);
      expect(Math.abs(e.w - 1.6)).toBeLessThan(TOLERANCE);
      expect(Math.abs(e.h - 1.6)).toBeLessThan(TOLERANCE);
      expect(Math.abs(e.min.y)).toBeLessThan(1e-6);
      // The posts start at z = 0.02, so the face is everything in front of z = 0.01.
      const pos = geo.getAttribute('position') as Attribute;
      let lo = Infinity;
      let hi = -Infinity;
      for (let i = 0; i < pos.count; i++) {
        if (pos.getZ(i) >= 0.01) continue;
        lo = Math.min(lo, pos.getY(i));
        hi = Math.max(hi, pos.getY(i));
      }
      expect(Math.abs(lo - 0.9)).toBeLessThan(TOLERANCE);
      expect(Math.abs(hi - lo - 0.7)).toBeLessThan(TOLERANCE);
      expect(hasColor(geo, '#f2c14e')).toBe(true);
      expect(hasColor(geo, '#9a9ea4')).toBe(true);
    }
  });

  it('points the chevrons to +x for a left turn and mirrors it exactly for a right turn', () => {
    const lp = kits.left.getAttribute('position') as Attribute;
    const rp = kits.right.getAttribute('position') as Attribute;
    expect(rp.count).toBe(lp.count);
    expect(Array.from(rp.array)).not.toEqual(Array.from(lp.array));
    expect(chevronLead(kits.left)).toBeGreaterThan(0.05);
    expect(chevronLead(kits.right)).toBeLessThan(-0.05);
    const lx = sortedX(kits.left, 1);
    const rx = sortedX(kits.right, -1);
    for (let i = 0; i < lx.length; i++) {
      expect(Math.abs(lx[i]! - rx[i]!), `vertex ${i}`).toBeLessThan(1e-6);
    }
  });

  it('raises the lamp post 4.2 m with its head out on the -x arm', () => {
    const e = extents(kits.lamp);
    expect(Math.abs(e.h - 4.2)).toBeLessThan(TOLERANCE);
    expect(Math.abs(e.min.y)).toBeLessThan(1e-6);
    expect(e.min.x).toBeLessThan(-0.6);
    expect(e.max.x).toBeLessThan(0.3);
    const pos = kits.lamp.getAttribute('position') as Attribute;
    const col = kits.lamp.getAttribute('color') as Attribute;
    const cream = new Color('#fff1c9');
    let heads = 0;
    for (let i = 0; i < pos.count; i++) {
      if (!colorMatches(col, i, cream)) continue;
      heads++;
      expect(pos.getX(i)).toBeLessThan(-0.5);
      expect(pos.getY(i)).toBeGreaterThan(3.5);
    }
    expect(heads).toBe(BOX_VERTICES);
  });
});
