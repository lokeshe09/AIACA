import { words, type Word } from './words';

/**
 * Geometry for the pigment grains.
 *
 * Every shape is a list of grains lying on a surface. All shapes hold the same
 * number of grains, so the GPU can move grain N of one shape to grain N of the
 * next. Grains are written in random order, which lets the renderer draw only
 * the first part of the list on slower devices without leaving holes.
 *
 * Layout per grain (16 bytes): position xyz as float32, normal xyz as int8,
 * tone (index into the shape's palette) as uint8.
 */

export type ShapeId =
  | 'iris'
  | 'swirl'
  | 'gold'
  | 'terrain'
  | 'helloTe'
  | 'helloHi'
  | 'helloEn'
  | 'helloAr'
  | 'face'
  | 'network'
  | 'chip'
  | 'fingerprint'
  | 'ore'
  | 'lattice'
  | 'layers'
  | 'gem'
  | 'stack'
  | 'charminar'
  | 'flower'
  | 'arm';

export const STRIDE = 16;

export type Vec3 = [number, number, number];

const TAU = Math.PI * 2;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Small seeded random generator, so shapes look the same on every visit. */
const createRandom = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

type Random = () => number;

const onSphere = (rnd: Random): Vec3 => {
  const z = rnd() * 2 - 1;
  const a = rnd() * TAU;
  const r = Math.sqrt(1 - z * z);
  return [r * Math.cos(a), r * Math.sin(a), z];
};

const normalize = ([x, y, z]: Vec3): Vec3 => {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
};

/** Rotation by yaw (around y), then pitch (around x), then roll (around z). */
const createPose = (yaw: number, pitch: number, roll = 0) => {
  const [cy, sy] = [Math.cos(yaw), Math.sin(yaw)];
  const [cp, sp] = [Math.cos(pitch), Math.sin(pitch)];
  const [cr, sr] = [Math.cos(roll), Math.sin(roll)];
  return ([x, y, z]: Vec3): Vec3 => {
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    return [x1 * cr - y2 * sr, x1 * sr + y2 * cr, z2];
  };
};

type Grain = { p: Vec3; n: Vec3; tone: number };
type Sampler = (rnd: Random, index: number) => Grain;

/* ----------------------------------- Iris ---------------------------------- */
/** The coloured part of an eye, seen close up. The renderer turns it to look around. */
export const PUPIL = 0.34;
const iris = (): Sampler => {
  const rnd0 = createRandom(31);
  const fibres = 150;
  const phase = Array.from({ length: fibres }, () => rnd0() * TAU);
  const height = Array.from({ length: fibres }, () => rnd0());
  const dome = (r: number) => 0.62 * Math.sqrt(1 - Math.min(0.96, r * r * 0.55)) - 0.42;

  return (rnd) => {
    const pick = rnd();
    if (pick < 0.13) {
      const r = Math.sqrt(rnd()) * PUPIL;
      const a = rnd() * TAU;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      return {
        p: [c * r, s * r, dome(PUPIL) - 0.03 - 0.12 * (1 - r / PUPIL)],
        n: normalize([-c * r * 1.6, -s * r * 1.6, 1]),
        tone: 4,
      };
    }
    if (pick < 0.155) {
      // A curved glint of light on the cornea, and a faint one opposite.
      const main = rnd() < 0.86;
      const bend = rnd() * 2 - 1;
      const a = main ? 2.3 + bend * 0.42 : -0.75 + bend * 0.2;
      const half = (main ? 0.075 : 0.022) * Math.sqrt(1 - bend * bend);
      const r = 0.47 + (rnd() * 2 - 1) * half;
      return { p: [Math.cos(a) * r, Math.sin(a) * r, 0.3], n: [-0.42, 0.71, 0.56], tone: 5 };
    }
    if (pick < 0.19) {
      const r = 1 + Math.pow(rnd(), 2.6) * 0.5;
      const a = rnd() * TAU;
      return { p: [Math.cos(a) * r, Math.sin(a) * r, (rnd() - 0.5) * 0.3], n: onSphere(rnd), tone: Math.floor(rnd() * 3) };
    }
    const f = Math.floor(rnd() * fibres);
    const r = Math.sqrt(PUPIL * PUPIL + rnd() * (1 - PUPIL * PUPIL));
    if (pick < 0.44) {
      // The darker layer that shows between the fibres.
      const a = rnd() * TAU;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const tone = r < 0.47 ? 1 : 3;
      return { p: [c * r, s * r, dome(r) - 0.045], n: normalize([c * r * 0.5, s * r * 0.5, 0.9]), tone };
    }
    const across = (rnd() + rnd() + rnd() - 1.5) / 1.5;
    const wave = 0.03 * Math.sin(r * 9 + phase[f]) + 0.012 * Math.sin(r * 24 + phase[f] * 2);
    const a = ((f + 0.5 + across * 0.72) / fibres) * TAU + wave;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const frill = Math.exp(-Math.pow((r - 0.53) / 0.05, 2));
    const z = dome(r) + (1 - across * across) * (0.02 + 0.045 * height[f]) + frill * 0.05;
    const edge = r + (height[f] - 0.5) * 0.17 + 0.03 * Math.sin(f * 2.4);
    const tone = edge < 0.52 ? 2 : edge < 0.64 ? 1 : r < 0.93 + 0.03 * height[f] ? 0 : 3;
    return {
      p: [c * r, s * r, z],
      n: normalize([-s * across * 0.95 + c * r * 0.5, c * across * 0.95 + s * r * 0.5, 0.85]),
      tone,
    };
  };
};

/* ---------------------------------- Swirl ---------------------------------- */
/** Five pigments being stirred together: one spiral arm per colour. */
const swirl = (): Sampler => {
  const pose = createPose(0.25, 0.92, -0.28);
  return (rnd) => {
    const arm = Math.floor(rnd() * 5);
    const u = Math.pow(rnd(), 0.72);
    const angle = u * TAU * 0.92 + (arm * TAU) / 5;
    const reach = 0.1 + 1.12 * u;
    const thickness = 0.05 + 0.2 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.1));
    const dir = onSphere(rnd);
    // Most grains sit on the skin of the arm; a few drift away as dust.
    const loose = rnd() < 0.08 ? 1.2 + rnd() * 1.6 : 0.82 + rnd() * 0.2;
    const lift = 0.2 * Math.sin(u * 5.2 + arm * 1.9);
    return {
      p: pose([
        Math.cos(angle) * reach + dir[0] * thickness * loose,
        lift + dir[1] * thickness * loose * 0.8,
        Math.sin(angle) * reach + dir[2] * thickness * loose,
      ]),
      n: pose(dir),
      tone: arm,
    };
  };
};

/* --------------------------------- Terrain --------------------------------- */
/** The error of a model as a landscape, and the path training takes down it. */
const TERRAIN_POSE = createPose(-0.42, 0.62);
const terrainHeight = (x: number, z: number) =>
  0.2 * (x - 0.3) * (x - 0.3) +
  0.26 * z * z +
  0.13 * Math.sin(3 * x + 0.7) * Math.cos(2.8 * z + 0.3) +
  0.065 * Math.sin(6.1 * x - 1.1) * Math.sin(5.3 * z + 0.9) -
  0.42 * Math.exp(-(Math.pow(x - 0.52, 2) + Math.pow(z - 0.18, 2)) / 0.13) -
  0.12;
const terrainPath = (): Vec3[] => {
  const path: Vec3[] = [];
  let [x, z, vx, vz] = [-1.42, -0.62, 0, 0];
  const e = 0.004;
  for (let i = 0; i < 1500; i++) {
    path.push([x, terrainHeight(x, z), z]);
    const gx = (terrainHeight(x + e, z) - terrainHeight(x - e, z)) / (2 * e);
    const gz = (terrainHeight(x, z + e) - terrainHeight(x, z - e)) / (2 * e);
    vx = vx * 0.955 - gx * 0.0011;
    vz = vz * 0.955 - gz * 0.0011;
    x += vx;
    z += vz;
    if (i > 40 && Math.hypot(vx, vz) < 0.00012) break;
  }
  return path;
};
const terrain = (): Sampler => {
  const path = terrainPath();
  const end = path[path.length - 1];
  const [halfX, halfZ] = [1.7, 1.05];
  return (rnd) => {
    const pick = rnd();
    const dir = onSphere(rnd);
    if (pick < 0.02) {
      const r = 0.085;
      return {
        p: TERRAIN_POSE([end[0] + dir[0] * r, end[1] + r + dir[1] * r, end[2] + dir[2] * r]),
        n: TERRAIN_POSE(dir),
        tone: 5,
      };
    }
    if (pick < 0.065) {
      const at = path[Math.floor(rnd() * path.length)];
      const r = 0.017;
      return {
        p: TERRAIN_POSE([at[0] + dir[0] * r, at[1] + 0.02 + dir[1] * r, at[2] + dir[2] * r]),
        n: TERRAIN_POSE(dir),
        tone: 5,
      };
    }
    // The edge of the map is torn, not cut.
    let x = 0;
    let z = 0;
    for (let i = 0; i < 8; i++) {
      x = (rnd() * 2 - 1) * halfX;
      z = (rnd() * 2 - 1) * halfZ;
      const rim = Math.max(Math.abs(x) / halfX, Math.abs(z) / halfZ);
      if (rim < 0.88 + 0.07 * Math.sin(x * 7 + z * 4) + 0.05 * rnd()) break;
    }
    const y = terrainHeight(x, z);
    const e = 0.01;
    const n = normalize([
      -(terrainHeight(x + e, z) - terrainHeight(x - e, z)) / (2 * e),
      1,
      -(terrainHeight(x, z + e) - terrainHeight(x, z - e)) / (2 * e),
    ]);
    const level = clamp((y + 0.52) / 1.05, 0, 0.999);
    const tone = level < 0.1 ? 0 : level < 0.22 ? 1 : level < 0.39 ? 2 : level < 0.66 ? 3 : 4;
    return { p: TERRAIN_POSE([x, y, z]), n: TERRAIN_POSE(n), tone };
  };
};

/* ---------------------------------- Hello ---------------------------------- */
/** A word as thick, rounded letters, made from a one-bit picture. */
const hello = ({ width, height, bits }: Word): Sampler => {
  const packed = Uint8Array.from(atob(bits), (c) => c.charCodeAt(0));
  const inside = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < width && y < height && ((packed[(y * width + x) >> 3] >> ((y * width + x) & 7)) & 1) === 1;

  // How far each pixel is from the edge of its letter, in two sweeps.
  const depth = new Float32Array(width * height);
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= width || y >= height ? 0 : depth[y * width + x]);
  const pixels: number[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!inside(x, y)) continue;
      pixels.push(y * width + x);
      depth[y * width + x] = Math.min(at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.41, at(x + 1, y - 1) + 1.41);
    }
  }
  for (let i = pixels.length - 1; i >= 0; i--) {
    const [x, y] = [pixels[i] % width, Math.floor(pixels[i] / width)];
    depth[pixels[i]] = Math.min(
      depth[pixels[i]],
      at(x + 1, y) + 1,
      at(x, y + 1) + 1,
      at(x + 1, y + 1) + 1.41,
      at(x - 1, y + 1) + 1.41,
    );
  }

  const scale = Math.min(2.7 / width, 1.35 / height);
  const bevel = 9;
  const thick = 0.17;
  const bulge = (x: number, y: number) => {
    const t = clamp(at(x, y) / bevel, 0, 1);
    return thick * Math.sqrt(1 - (1 - t) * (1 - t));
  };
  const pose = createPose(-0.3, 0.12);
  return (rnd) => {
    const pixel = pixels[Math.floor(rnd() * pixels.length)];
    const [x, y] = [pixel % width, Math.floor(pixel / width)];
    const side = rnd() < 0.74 ? 1 : -1;
    const nx = -(bulge(x + 1, y) - bulge(x - 1, y)) / (2 * scale);
    const ny = (bulge(x, y + 1) - bulge(x, y - 1)) / (2 * scale);
    const n = normalize([nx, ny, 1]);
    return {
      p: pose([(x + rnd() - width / 2) * scale, (height / 2 - y - rnd()) * scale, bulge(x, y) * side]),
      n: pose([n[0], n[1], n[2] * side]),
      tone: 0,
    };
  };
};

/* ----------------------------------- Face ---------------------------------- */
/** A head modelled from blended ellipsoids, half of it breaking apart. */
const face = (): Sampler => {
  const smin = (a: number, b: number, k: number) => {
    const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);
  const ellipsoid = (x: number, y: number, z: number, rx: number, ry: number, rz: number) => {
    const k0 = Math.hypot(x / rx, y / ry, z / rz);
    const k1 = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
    return k1 < 1e-6 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
  };
  const capsule = (x: number, y: number, z: number, a: Vec3, b: Vec3, ra: number, rb: number) => {
    const d: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const t = clamp(
      ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]),
      0,
      1,
    );
    return Math.hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t) - (ra + (rb - ra) * t);
  };

  // y is up, z points out of the face, ax mirrors left and right.
  const head = (x: number, y: number, z: number) => {
    const ax = Math.abs(x);
    let d = ellipsoid(x, y - 0.3, z + 0.12, 0.6, 0.66, 0.74); // skull
    d = smin(d, ellipsoid(x, y + 0.14, z - 0.16, 0.47, 0.62, 0.48), 0.18); // face
    d = smin(d, ellipsoid(x, y + 0.62, z - 0.34, 0.2, 0.15, 0.2), 0.16); // chin
    d = smin(d, capsule(ax, y, z, [0.44, -0.18, -0.02], [0.16, -0.62, 0.32], 0.1, 0.09), 0.16); // jaw
    d = smin(d, ellipsoid(ax - 0.3, y + 0.08, z - 0.42, 0.16, 0.12, 0.13), 0.14); // cheekbones
    d = smin(d, capsule(ax, y, z, [0.05, 0.2, 0.62], [0.32, 0.2, 0.47], 0.055, 0.04), 0.09); // brow
    d = smax(d, -ellipsoid(ax - 0.21, y - 0.07, z - 0.7, 0.13, 0.085, 0.13), 0.09); // eye sockets
    d = smin(d, ellipsoid(ax - 0.205, y - 0.065, z - 0.5, 0.095, 0.06, 0.09), 0.025); // eyes
    d = smin(d, capsule(x, y, z, [0, 0.14, 0.62], [0, -0.14, 0.79], 0.045, 0.07), 0.07); // nose
    d = smin(d, ellipsoid(ax - 0.075, y + 0.17, z - 0.7, 0.05, 0.042, 0.06), 0.04); // nostrils
    d = smin(d, ellipsoid(x, y + 0.355, z - 0.625, 0.15, 0.036, 0.07), 0.03); // upper lip
    d = smin(d, ellipsoid(x, y + 0.435, z - 0.615, 0.125, 0.042, 0.075), 0.03); // lower lip
    d = smin(d, ellipsoid(ax - 0.6, y - 0.04, z + 0.06, 0.05, 0.17, 0.1), 0.04); // ears
    d = smin(d, capsule(x, y, z, [0, -0.4, -0.16], [0, -1.12, -0.24], 0.32, 0.36), 0.1); // neck
    return d;
  };

  // The head is a height map around its centre: one radius per direction.
  const [cols, rows] = [120, 96];
  const centre: Vec3 = [0, -0.05, 0.02];
  const radii = new Float32Array((cols + 1) * (rows + 1));
  for (let j = 0; j <= rows; j++) {
    const phi = (j / rows) * Math.PI;
    for (let i = 0; i <= cols; i++) {
      const theta = (i / cols) * TAU;
      const d: Vec3 = [Math.sin(phi) * Math.sin(theta), Math.cos(phi), Math.sin(phi) * Math.cos(theta)];
      let r = 1.35;
      for (let k = 0; k < 18; k++) {
        const s = head(centre[0] + d[0] * r, centre[1] + d[1] * r, centre[2] + d[2] * r);
        r -= s * 0.9;
        if (Math.abs(s) < 0.002 || r < 0.1) break;
      }
      radii[j * (cols + 1) + i] = clamp(r, 0.1, 1.35);
    }
  }

  const point = (theta: number, phi: number): Vec3 => {
    const fx = (((theta / TAU) % 1) + 1) % 1 * cols;
    const fy = clamp(phi / Math.PI, 0, 0.99999) * rows;
    const [ix, iy] = [Math.min(cols - 1, Math.floor(fx)), Math.floor(fy)];
    const [tx, ty] = [fx - ix, fy - iy];
    const o = iy * (cols + 1) + ix;
    const r =
      (radii[o] * (1 - tx) + radii[o + 1] * tx) * (1 - ty) +
      (radii[o + cols + 1] * (1 - tx) + radii[o + cols + 2] * tx) * ty;
    return [
      centre[0] + Math.sin(phi) * Math.sin(theta) * r,
      centre[1] + Math.cos(phi) * r,
      centre[2] + Math.sin(phi) * Math.cos(theta) * r,
    ];
  };

  const pose = createPose(-0.62, 0.06);
  return (rnd) => {
    // Spend more grains on the front, where the detail is.
    let theta = rnd() * TAU;
    if (rnd() < 0.5) theta = (rnd() + rnd() - 1) * 1.25;
    const phi = Math.acos(clamp(1 - 1.86 * rnd(), -1, 1));
    const p = point(theta, phi);
    const e = 0.03;
    const a = point(theta + e, phi);
    const b = point(theta - e, phi);
    const c = point(theta, Math.min(Math.PI - 0.01, phi + e));
    const d = point(theta, Math.max(0.01, phi - e));
    const u: Vec3 = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const v: Vec3 = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
    let n = normalize([v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]]);
    const outward = n[0] * (p[0] - centre[0]) + n[1] * (p[1] - centre[1]) + n[2] * (p[2] - centre[2]);
    if (outward < 0) n = [-n[0], -n[1], -n[2]];

    // The back of the head comes apart into loose grains: the synthetic part.
    const loosen = smoothstep(0.12, -0.62, p[2]) * smoothstep(-1.1, -0.4, p[1]);
    let tone = 0;
    if (loosen > 0 && rnd() < loosen * 0.85) {
      const push = Math.pow(rnd(), 2.4) * 0.62 * loosen;
      const jitter = onSphere(rnd);
      p[0] += n[0] * push * 0.5 + jitter[0] * push * 0.3;
      p[1] += n[1] * push * 0.35 + jitter[1] * push * 0.35;
      p[2] += n[2] * push * 0.9 - push * 0.35;
      tone = push > 0.09 ? 1 : 0;
    }
    return { p: pose([p[0] * 0.98, p[1] * 0.98 + 0.12, p[2] * 0.98]), n: pose(n), tone };
  };
};

/* --------------------------------- Network --------------------------------- */
/** One agent at the centre of its own cluster, linked to everything around it. */
const NETWORK_POSE = createPose(-0.2, 0.12);
const NETWORK_HUB: Vec3 = [0.56, 0.42, 0.42];
const network = (): Sampler => {
  const rnd0 = createRandom(77);
  type Node = { p: Vec3; r: number; tone: number };
  const nodes: Node[] = [];
  const links: [number, number, number][] = [];
  let guard = 0;
  while (nodes.length < 30 && guard++ < 4000) {
    const d = onSphere(rnd0);
    const k = 0.5 + 0.56 * Math.cbrt(rnd0());
    const p: Vec3 = [d[0] * k * 1.12, d[1] * k * 0.98, d[2] * k * 0.9];
    if (p[0] > 0.12 && p[1] > -0.1 && p[2] > -0.1) continue; // room for the cluster
    if (nodes.every((o) => Math.hypot(o.p[0] - p[0], o.p[1] - p[1], o.p[2] - p[2]) > 0.34)) {
      nodes.push({ p, r: 0.05 + rnd0() * 0.055, tone: 0 });
    }
  }
  const people = nodes.length;
  for (let i = 0; i < people; i++) {
    const near = nodes
      .map((o, j) => ({ j, d: Math.hypot(o.p[0] - nodes[i].p[0], o.p[1] - nodes[i].p[1], o.p[2] - nodes[i].p[2]) }))
      .filter((o) => o.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);
    for (const { j } of near) if (!links.some(([a, b]) => (a === j && b === i) || (a === i && b === j))) links.push([i, j, 2]);
  }
  const hub = nodes.length;
  const centre = NETWORK_HUB;
  nodes.push({ p: centre, r: 0.12, tone: 1 });
  for (let i = 0; i < 16; i++) {
    // Evenly spaced around the centre.
    const y = 1 - (2 * (i + 0.5)) / 16;
    const a = i * 2.39996;
    const r = Math.sqrt(1 - y * y);
    nodes.push({
      p: [centre[0] + Math.cos(a) * r * 0.4, centre[1] + y * 0.4, centre[2] + Math.sin(a) * r * 0.4],
      r: 0.042,
      tone: 1,
    });
    links.push([hub, nodes.length - 1, 1]);
  }
  links.push([hub, 3, 2], [hub, 9, 2]);

  // Share grains by surface area so everything has the same density.
  const areas = nodes.map((n) => n.r * n.r * 4);
  const linkAreas = links.map(([a, b]) => {
    const [p, q] = [nodes[a].p, nodes[b].p];
    return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) * 0.03;
  });
  const cumulative: number[] = [];
  let total = 0;
  for (const a of [...areas, ...linkAreas]) cumulative.push((total += a));

  const pose = NETWORK_POSE;
  return (rnd) => {
    const pick = rnd() * total;
    let k = cumulative.findIndex((c) => pick <= c);
    if (k < 0) k = 0;
    const n = onSphere(rnd);
    if (k < nodes.length) {
      const o = nodes[k];
      return { p: pose([o.p[0] + n[0] * o.r, o.p[1] + n[1] * o.r, o.p[2] + n[2] * o.r]), n: pose(n), tone: o.tone };
    }
    const [a, b, tone] = links[k - nodes.length];
    const [p, q] = [nodes[a].p, nodes[b].p];
    const t = rnd();
    const r = 0.007;
    return {
      p: pose([
        p[0] + (q[0] - p[0]) * t + n[0] * r,
        p[1] + (q[1] - p[1]) * t + n[1] * r,
        p[2] + (q[2] - p[2]) * t + n[2] * r,
      ]),
      n: pose(n),
      tone,
    };
  };
};

/* ----------------------------------- Gold ---------------------------------- */
/** The alchemists' sign for gold: a circle with a point at its centre. */
const gold = (): Sampler => {
  const pose = createPose(-0.42, 0.26);
  return (rnd) => {
    if (rnd() < 0.24) {
      const n = onSphere(rnd);
      return { p: pose([n[0] * 0.33, n[1] * 0.33, n[2] * 0.33]), n: pose(n), tone: 0 };
    }
    const tube = 0.17;
    let b = 0;
    for (let i = 0; i < 12; i++) {
      b = rnd() * TAU;
      if (rnd() * 1.2 < 1 + tube * Math.cos(b)) break;
    }
    const a = rnd() * TAU;
    const n: Vec3 = [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)];
    return {
      p: pose([Math.cos(a) * 0.88 + n[0] * tube, Math.sin(a) * 0.88 + n[1] * tube, n[2] * tube]),
      n: pose(n),
      tone: 0,
    };
  };
};

/* ----------------------------------- Chip ---------------------------------- */
/** A processor on its board, with copper running out to the edge. */
const CHIP_POSE = createPose(0.62, 0.72);
const chip = (): Sampler => {
  const [board, die, top] = [1.02, 0.4, 0.17];
  const lanes = 11;
  // Each lane runs straight, spreads at an angle, then runs straight to its pad.
  const lane = (k: number, t: number): [number, number] => {
    const start = (k - (lanes - 1) / 2) * 0.066;
    const end = (k - (lanes - 1) / 2) * 0.165;
    const bend = 0.1 + 0.055 * Math.abs(k - (lanes - 1) / 2);
    const out = t * (board - die - 0.03);
    const slope = clamp((out - bend * 0.5) / Math.max(0.001, Math.abs(end - start)), 0, 1);
    return [start + (end - start) * slope, die + out];
  };
  const spin = (x: number, z: number, q: number): [number, number] => {
    let [a, b] = [x, z];
    for (let i = 0; i < q; i++) [a, b] = [-b, a];
    return [a, b];
  };
  const box = (rnd: Random, half: number, y0: number, y1: number, cx = 0, cz = 0, hz = half): { p: Vec3; n: Vec3 } => {
    const [ta, sa] = [4 * half * hz, 4 * (half + hz) * (y1 - y0)];
    if (rnd() * (ta + sa) < ta) {
      return { p: [cx + (rnd() * 2 - 1) * half, y1, cz + (rnd() * 2 - 1) * hz], n: [0, 1, 0] };
    }
    const y = y0 + rnd() * (y1 - y0);
    const side = rnd() < 0.5 ? -1 : 1;
    return rnd() * (half + hz) < hz
      ? { p: [cx + side * half, y, cz + (rnd() * 2 - 1) * hz], n: [side, 0, 0] }
      : { p: [cx + (rnd() * 2 - 1) * half, y, cz + side * hz], n: [0, 0, side] };
  };
  const place = (g: { p: Vec3; n: Vec3 }, tone: number): Grain => ({ p: CHIP_POSE(g.p), n: CHIP_POSE(g.n), tone });

  return (rnd) => {
    const pick = rnd();
    const q = Math.floor(rnd() * 4);
    if (pick < 0.47) return place(box(rnd, board, -0.05, 0.02), 0);
    if (pick < 0.68) {
      const [x, z] = lane(Math.floor(rnd() * lanes), rnd());
      const w = 0.011;
      const [px, pz] = spin(x + (rnd() * 2 - 1) * w, z, q);
      return place({ p: [px, 0.034, pz], n: [0, 1, 0] }, 1);
    }
    if (pick < 0.75) {
      // Pads along the edge of the board.
      const [x, z] = lane(Math.floor(rnd() * lanes), 1);
      const [px, pz] = spin(x + (rnd() * 2 - 1) * 0.032, z - rnd() * 0.09, q);
      return place({ p: [px, 0.042, pz], n: [0, 1, 0] }, 1);
    }
    if (pick < 0.79) {
      // Four memory blocks in the corners.
      const [x, z] = spin(0.66, 0.66, q);
      return place(box(rnd, 0.13, 0.02, 0.1, x, z), 2);
    }
    if (pick < 0.93) return place(box(rnd, die, 0.02, top), 2);
    // Sixteen cores on top of the die.
    const core = () => (Math.floor(rnd() * 4) - 1.5) * 0.165 + (rnd() * 2 - 1) * 0.052;
    return place({ p: [core(), top + 0.014, core()], n: [0, 1, 0] }, 3);
  };
};

/* ------------------------------- Fingerprint ------------------------------- */
/** A whorl, with the two triangular junctions real prints have. */
const fingerprint = (): Sampler => {
  const smin = (a: number, b: number, k: number) => {
    const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const ridge = (x: number, y: number) => {
    const wx = x + 0.035 * Math.sin(y * 4.2 + 0.6) + 0.012 * Math.sin(y * 11);
    const wy = y - 0.12 + 0.03 * Math.sin(x * 4.8);
    const whorl = Math.hypot(wx * 1.22, wy * 0.92) + (Math.atan2(wy, wx) / TAU) * 0.0769;
    const base = (wy + 1.32) * 0.86 + 0.42 * wx * wx;
    return smin(whorl, base, 0.05) * 13;
  };
  const dome = (x: number, y: number) => 0.4 * (1 - Math.pow(x / 0.86, 2) - Math.pow(y / 1.2, 2));
  const pose = createPose(-0.34, 0.06, -0.12);
  return (rnd) => {
    let [x, y, wave] = [0, 0, 0];
    for (let i = 0; i < 30; i++) {
      x = (rnd() * 2 - 1) * 0.76;
      y = (rnd() * 2 - 1) * 1.05;
      const rim = Math.pow(Math.abs(x) / 0.76, 2.3) + Math.pow(Math.abs(y) / 1.05, 2.3);
      if (rim > 0.94 + 0.06 * Math.sin(y * 23 + x * 9)) continue;
      wave = Math.cos(ridge(x, y) * TAU);
      // Skin is never evenly pressed: some ridges break up.
      const worn = Math.sin(x * 13 + 2) * Math.sin(y * 9 + x * 5) > 0.82 ? 0.75 : 0.02;
      if (wave > worn) break;
    }
    const e = 0.01;
    const n = normalize([(dome(x - e, y) - dome(x + e, y)) / (2 * e), (dome(x, y - e) - dome(x, y + e)) / (2 * e), 1]);
    return { p: pose([x, y, dome(x, y) - 0.2 + Math.max(0, wave) * 0.035]), n: pose(n), tone: 0 };
  };
};

/* ------------------------------ Ore and gem -------------------------------- */
type Plane = { n: Vec3; h: number; tone?: number };
/** Points on a stone with flat faces, given the plane of every face. */
const cutStone = (planes: Plane[]) => (rnd: Random) => {
  let hit: Grain = { p: [0, 0, 0], n: [0, 1, 0], tone: 0 };
  for (let i = 0; i < 14; i++) {
    const d = onSphere(rnd);
    let t = 9;
    let face = planes[0];
    for (const plane of planes) {
      const along = d[0] * plane.n[0] + d[1] * plane.n[1] + d[2] * plane.n[2];
      if (along > 0.001 && plane.h / along < t) {
        t = plane.h / along;
        face = plane;
      }
    }
    hit = { p: [d[0] * t, d[1] * t, d[2] * t], n: [...face.n], tone: face.tone ?? 0 };
    // Even out the grains: far and slanted faces catch fewer directions.
    if (rnd() * 1.9 < (t * t * t) / face.h) break;
  }
  return hit;
};

const ore = (): Sampler => {
  const rnd0 = createRandom(12);
  const planes = Array.from({ length: 30 }, () => ({ n: onSphere(rnd0), h: 0.74 + rnd0() * 0.24 }));
  const cut = cutStone(planes);
  const pose = createPose(0.4, 0.3, 0.2);
  // Other minerals, trapped in clusters of different sizes.
  const inclusions = Array.from({ length: 34 }, () => ({
    p: cut(rnd0).p,
    r: 0.025 + 0.13 * Math.pow(rnd0(), 3),
    tone: rnd0() < 0.55 ? 2 : 3,
  }));
  return (rnd) => {
    const { p, n } = cut(rnd);
    const [x, y, z] = p;
    const rough = 0.02 * Math.sin(x * 17 + y * 9) * Math.sin(y * 15 - z * 11);
    const vein = Math.abs(Math.sin(2.1 * x + 1.7 * z + 1.5 * Math.sin(2.3 * y + 0.7) + 0.4));
    let tone = vein < 0.06 + 0.035 * Math.sin(x * 9 + z * 7) ? 1 : 0;
    if (tone === 0) {
      for (const inclusion of inclusions) {
        const near = Math.hypot(x - inclusion.p[0], y - inclusion.p[1], z - inclusion.p[2]);
        if (near < inclusion.r * (0.75 + 0.4 * rnd())) tone = inclusion.tone;
      }
    }
    const crumb = rnd() < 0.05 ? Math.pow(rnd(), 2) * 0.5 : 0;
    const out = 1 + rough + crumb + (tone === 1 ? 0.018 : 0);
    const bump = onSphere(rnd);
    return {
      p: pose([x * out, y * out, z * out]),
      n: pose(normalize([n[0] + bump[0] * 0.28, n[1] + bump[1] * 0.28, n[2] + bump[2] * 0.28])),
      tone,
    };
  };
};

/** A brilliant cut, facet by facet. */
const gem = (): Sampler => {
  const planes: Plane[] = [{ n: [0, 1, 0], h: 0.337, tone: 1 }];
  // Neighbouring facets catch different light, which is what makes a stone sparkle.
  const ring = (count: number, offset: number, tilt: number, h: number, tones: number[]) => {
    for (let i = 0; i < count; i++) {
      const a = ((i + offset) / count) * TAU;
      planes.push({ n: [Math.sin(tilt) * Math.cos(a), Math.cos(tilt), Math.sin(tilt) * Math.sin(a)], h, tone: tones[i % tones.length] });
    }
  };
  ring(8, 0, 0.593, 0.592, [0, 2, 1, 4, 0, 3, 2, 1]); // main crown facets
  ring(8, 0.5, 0.367, 0.505, [3, 4, 0, 3, 2, 1, 3, 2]); // stars around the table
  ring(16, 0.5, 0.75, 0.695, [2, 3, 0, 4, 1, 2, 0]); // upper girdle
  ring(32, 0, Math.PI / 2, 0.985, [3, 1]); // girdle
  ring(8, 0, Math.PI - 0.716, 0.686, [2, 0, 4, 1, 2, 3, 0, 4]); // main pavilion facets
  ring(16, 0.5, Math.PI - 0.77, 0.712, [4, 1, 2, 0, 3]); // lower girdle
  const cut = cutStone(planes);
  const pose = createPose(0.2, 0.42, -0.2);
  return (rnd) => {
    const { p, n, tone } = cut(rnd);
    return { p: pose([p[0] * 1.06, (p[1] + 0.27) * 1.06, p[2] * 1.06]), n: pose(n), tone };
  };
};

/* --------------------------------- Lattice --------------------------------- */
/** Everything in its place: a perfectly regular grid. */
const lattice = (): Sampler => {
  const pose = createPose(0.56, 0.42);
  const size = 5;
  return (rnd) => {
    const [i, j, k] = [Math.floor(rnd() * size), Math.floor(rnd() * size), Math.floor(rnd() * size)];
    const n = onSphere(rnd);
    const at = (v: number) => (v - (size - 1) / 2) * 0.37;
    const r = 0.088;
    const marked = (i * 7 + j * 3 + k * 5) % 11 === 0;
    return { p: pose([at(i) + n[0] * r, at(j) + n[1] * r, at(k) + n[2] * r]), n: pose(n), tone: marked ? 1 : 0 };
  };
};

/* ---------------------------------- Layers --------------------------------- */
/** A neural network in depth: many inputs on the left, one answer on the right. */
const LAYERS_POSE = createPose(-0.5, 0.2);
const LAYERS_START = -1.2;
const layers = (): Sampler => {
  const plan = [
    { x: LAYERS_START, side: 5, gap: 0.36, r: 0.07 },
    { x: -0.42, side: 4, gap: 0.38, r: 0.078 },
    { x: 0.32, side: 3, gap: 0.42, r: 0.088 },
    { x: 1.06, side: 1, gap: 0, r: 0.21 },
  ];
  const nodes = plan.map(({ x, side, gap, r }) =>
    Array.from({ length: side * side }, (_, i): { p: Vec3; r: number } => ({
      p: [x, ((i % side) - (side - 1) / 2) * gap, (Math.floor(i / side) - (side - 1) / 2) * gap],
      r,
    })),
  );
  const links: [Vec3, Vec3][] = [];
  for (let l = 0; l + 1 < nodes.length; l++) {
    for (const to of nodes[l + 1]) {
      [...nodes[l]]
        .sort((a, b) => Math.hypot(a.p[1] - to.p[1], a.p[2] - to.p[2]) - Math.hypot(b.p[1] - to.p[1], b.p[2] - to.p[2]))
        .slice(0, l === nodes.length - 2 ? 9 : 5)
        .forEach((from) => links.push([from.p, to.p]));
    }
  }
  const balls = nodes.flat();
  const weights = balls.map((b) => b.r * b.r);
  const sum = weights.reduce((a, b) => a + b, 0);
  return (rnd) => {
    const n = onSphere(rnd);
    if (rnd() < 0.62) {
      let pick = rnd() * sum;
      let i = 0;
      while (i < balls.length - 1 && (pick -= weights[i]) > 0) i++;
      const { p, r } = balls[i];
      return {
        p: LAYERS_POSE([p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r]),
        n: LAYERS_POSE(n),
        tone: i === balls.length - 1 ? 2 : 0,
      };
    }
    const [a, b] = links[Math.floor(rnd() * links.length)];
    const t = rnd();
    const r = 0.007;
    return {
      p: LAYERS_POSE([
        a[0] + (b[0] - a[0]) * t + n[0] * r,
        a[1] + (b[1] - a[1]) * t + n[1] * r,
        a[2] + (b[2] - a[2]) * t + n[2] * r,
      ]),
      n: LAYERS_POSE(n),
      tone: 1,
    };
  };
};

/* ---------------------------------- Stack ---------------------------------- */
/** Six slabs, one per service. The renderer slides the active one forward. */
export const STACK_YAW = 0.7;
export const STACK_PITCH = 0.5;
/** One slab per service. */
const STACK_LAYERS = 9;
const stack = (): Sampler => {
  const pose = createPose(STACK_YAW, STACK_PITCH);
  const [half, thick, radius] = [0.72, 0.05, 0.2];
  const inside = (x: number, z: number) => {
    const qx = Math.max(Math.abs(x) - half + radius, 0);
    const qz = Math.max(Math.abs(z) - half + radius, 0);
    return qx * qx + qz * qz <= radius * radius;
  };
  return (rnd) => {
    const layer = Math.floor(rnd() * STACK_LAYERS);
    const y0 = 0.86 - (layer * 1.72) / (STACK_LAYERS - 1);
    if (rnd() < 0.7) {
      let x = 0;
      let z = 0;
      for (let i = 0; i < 12; i++) {
        x = (rnd() * 2 - 1) * half;
        z = (rnd() * 2 - 1) * half;
        if (inside(x, z)) break;
      }
      const side = rnd() < 0.8 ? 1 : -1;
      return { p: pose([x, y0 + side * thick, z]), n: pose([0, side, 0]), tone: layer };
    }
    // Rounded edge: walk around the outline.
    const straight = 2 * (half - radius);
    const arc = (Math.PI / 2) * radius;
    let s = rnd() * 4 * (straight + arc);
    const quarter = Math.floor(s / (straight + arc)) % 4;
    s -= quarter * (straight + arc);
    let [ex, ez, nx, nz] = [half, -half + radius + s, 1, 0];
    if (s > straight) {
      const a = (s - straight) / radius;
      [nx, nz] = [Math.cos(a), Math.sin(a)];
      ex = half - radius + nx * radius;
      ez = half - radius + nz * radius;
    }
    for (let i = 0; i < quarter; i++) {
      [ex, ez] = [-ez, ex];
      [nx, nz] = [-nz, nx];
    }
    return { p: pose([ex, y0 + (rnd() * 2 - 1) * thick, ez]), n: pose([nx, 0, nz]), tone: layer };
  };
};

/* -------------------------------- Charminar -------------------------------- */
/** Hyderabad's landmark: four arches between four minarets. */
const charminar = (): Sampler => {
  const pose = createPose(0.52, 0.12);
  const half = 0.42;
  const base = -1;
  const deck = 0.06;
  const isArch = (x: number, y: number) => {
    const springing = -0.46;
    if (y < springing) return Math.abs(x) < 0.225;
    const t = (y - springing) / 0.3;
    return t < 1 && Math.abs(x) < 0.225 * Math.sqrt(1 - Math.pow(t, 1.5));
  };
  const isWindow = (x: number, y: number) => {
    // Row of small arches on the upper storey.
    const cell = ((x + half * 0.84) / (half * 1.68)) * 6;
    const local = Math.abs(cell - Math.floor(cell) - 0.5);
    return cell > 0 && cell < 6 && y > deck + 0.06 && y < deck + 0.2 - local * 0.12 && local < 0.3;
  };
  const turn = (x: number, z: number, q: number): [number, number] => {
    let [a, b] = [x, z];
    for (let i = 0; i < q; i++) [a, b] = [-b, a];
    return [a, b];
  };
  const minaretRadius = (y: number) => {
    let r = 0.088 - 0.022 * ((y - base) / 1.9);
    for (const ring of [-0.42, 0.06, 0.34, 0.6]) if (Math.abs(y - ring) < 0.026) r += 0.036;
    return r;
  };
  return (rnd) => {
    const pick = rnd();
    const q = Math.floor(rnd() * 4);
    if (pick < 0.42) {
      // Minaret shafts and their balconies.
      const y = base + rnd() * 1.76;
      const a = rnd() * TAU;
      const r = minaretRadius(y);
      const [mx, mz] = turn(half, half, q);
      const ring = r > 0.095 && y > -0.95;
      return {
        p: pose([mx + Math.cos(a) * r, y, mz + Math.sin(a) * r]),
        n: pose([Math.cos(a), 0, Math.sin(a)]),
        tone: ring ? 1 : 0,
      };
    }
    if (pick < 0.52) {
      // Domes: a bulb that tapers into a spire.
      const t = rnd();
      const a = rnd() * TAU;
      const r = t < 0.72 ? 0.092 * Math.sin(Math.PI * (0.2 + 0.8 * (t / 0.72))) + 0.008 : 0.01;
      const [mx, mz] = turn(half, half, q);
      return {
        p: pose([mx + Math.cos(a) * r, 0.76 + t * 0.3, mz + Math.sin(a) * r]),
        n: pose(normalize([Math.cos(a), (t - 0.3) * 1.4, Math.sin(a)])),
        tone: 1,
      };
    }
    if (pick < 0.86) {
      // Four walls with their arches cut out.
      let x = 0;
      let y = 0;
      for (let i = 0; i < 24; i++) {
        x = (rnd() * 2 - 1) * half;
        y = base + rnd() * (deck + 0.26 - base);
        if (!isArch(x, y) && !isWindow(x, y)) break;
      }
      const cornice = Math.abs(y - deck) < 0.022 || y > deck + 0.225;
      const nearArch = !isArch(x, y) && isArch(x * 0.86, y - 0.035);
      const [px, pz] = turn(x, half - 0.02 + (cornice ? 0.05 : nearArch ? 0.02 : 0), q);
      const [nx, nz] = turn(0, 1, q);
      return { p: pose([px, y, pz]), n: pose([nx, 0, nz]), tone: cornice || nearArch ? 1 : 0 };
    }
    if (pick < 0.95) {
      // Inner sides of the arches give the walls their thickness.
      const y = base + rnd() * 0.54;
      const depth = rnd() * 0.16;
      const side = rnd() < 0.5 ? -1 : 1;
      const [px, pz] = turn(side * 0.225, half - 0.02 - depth, q);
      const [nx, nz] = turn(-side, 0, q);
      return { p: pose([px, y, pz]), n: pose([nx, 0, nz]), tone: 0 };
    }
    // Roof terrace.
    return {
      p: pose([(rnd() * 2 - 1) * half, deck + 0.02, (rnd() * 2 - 1) * half]),
      n: pose([0, 1, 0]),
      tone: 0,
    };
  };
};

/* ---------------------------------- Flower --------------------------------- */
/** A dahlia: petals placed at the golden angle, upright inside and open outside. */
const flower = (): Sampler => {
  const pose = createPose(-0.32, 0.5, 0.1);
  const petals = 96;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const total = Array.from({ length: petals }, (_, i) => 0.25 + i / petals).reduce((a, b) => a + b);

  return (rnd) => {
    // Outer petals are larger, so they receive more grains.
    let pick = rnd() * total;
    let i = 0;
    while (i < petals - 1 && pick > 0.25 + i / petals) pick -= 0.25 + i++ / petals;
    const age = i / (petals - 1);
    const turn = i * golden;
    const out: Vec3 = [Math.cos(turn), Math.sin(turn), 0];
    const side: Vec3 = [-Math.sin(turn), Math.cos(turn), 0];

    const u = Math.pow(rnd(), 0.72);
    const v = rnd() * 2 - 1;
    const length = 0.26 + 0.62 * Math.pow(age, 0.72);
    const width = (0.075 + 0.105 * age) * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72) * 0.985), 0.62);
    const start = 0.12 + 1.42 * Math.pow(age, 0.85);
    const bend = 0.34 - 0.62 * age;
    const lean = start + bend * u;
    const middle = start + bend * u * 0.5;

    const up: Vec3 = [-Math.cos(lean) * out[0], -Math.cos(lean) * out[1], Math.sin(lean)];
    const cup = v * v * width * 0.95;
    const along = length * u;
    const root = 0.03 + 0.1 * age;
    const p = [0, 1, 2].map(
      (k) =>
        out[k] * (root + along * Math.sin(middle)) + (k === 2 ? along * Math.cos(middle) : 0) + side[k] * v * width + up[k] * cup,
    ) as Vec3;
    p[2] += -0.12 - 0.16 * age;
    const n = normalize([0, 1, 2].map((k) => up[k] - side[k] * v * 1.5) as Vec3);
    const tone = age < 0.14 ? 2 : u > 0.86 ? 3 : age < 0.5 ? 1 : 0;
    return { p: pose(p), n: pose(n), tone };
  };
};

/* ------------------------------------ Arm ---------------------------------- */
/**
 * A robot arm holding a ball of gold. The renderer bends its joints, so grains
 * also carry the number of the part they belong to: tone + 16 * part.
 */
export const ARM = {
  shoulder: [-0.42, -0.36, 0] as Vec3,
  elbow: [-0.62, 0.6, 0] as Vec3,
  wrist: [0.42, 0.74, 0] as Vec3,
  yaw: -0.52,
  pitch: 0.2,
};
const arm = (): Sampler => {
  type Part = { area: number; at: (rnd: Random) => Grain };
  const parts: Part[] = [];
  const mix3 = (a: Vec3, b: Vec3, t: number) => a.map((v, k) => v + (b[k] - v) * t) as Vec3;
  const frame = (axis: Vec3): [Vec3, Vec3] => {
    const helper: Vec3 = Math.abs(axis[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    const s = normalize([
      axis[1] * helper[2] - axis[2] * helper[1],
      axis[2] * helper[0] - axis[0] * helper[2],
      axis[0] * helper[1] - axis[1] * helper[0],
    ]);
    return [s, [axis[1] * s[2] - axis[2] * s[1], axis[2] * s[0] - axis[0] * s[2], axis[0] * s[1] - axis[1] * s[0]]];
  };
  /** A tapered tube with closed ends. */
  const tube = (a: Vec3, b: Vec3, ra: number, rb: number, part: number, tone: number, cap = tone) => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const axis = normalize(b.map((v, k) => v - a[k]) as Vec3);
    const [s, t] = frame(axis);
    const wall = Math.PI * (ra + rb) * length;
    const [endA, endB] = [Math.PI * ra * ra, Math.PI * rb * rb];
    parts.push({
      area: wall + endA + endB,
      at: (rnd) => {
        const angle = rnd() * TAU;
        const dir = s.map((v, k) => v * Math.cos(angle) + t[k] * Math.sin(angle)) as Vec3;
        const pick = rnd() * (wall + endA + endB);
        if (pick < wall) {
          const h = rnd();
          const c = mix3(a, b, h);
          const r = ra + (rb - ra) * h;
          return { p: c.map((v, k) => v + dir[k] * r) as Vec3, n: dir, tone: tone + 16 * part };
        }
        const atB = pick > wall + endA;
        const r = Math.sqrt(rnd()) * (atB ? rb : ra);
        return {
          p: (atB ? b : a).map((v, k) => v + dir[k] * r) as Vec3,
          n: axis.map((v) => (atB ? v : -v)) as Vec3,
          tone: (r > (atB ? rb : ra) * 0.62 ? tone : cap) + 16 * part,
        };
      },
    });
  };
  const ball = (c: Vec3, r: number, part: number, tone: number) =>
    parts.push({
      area: 4 * Math.PI * r * r,
      at: (rnd) => {
        const n = onSphere(rnd);
        return { p: c.map((v, k) => v + n[k] * r) as Vec3, n, tone: tone + 16 * part };
      },
    });
  const joint = (c: Vec3, r: number, half: number, part: number) =>
    tube([c[0], c[1], c[2] - half], [c[0], c[1], c[2] + half], r, r, part, 1, 2);

  const { shoulder: S, elbow: E, wrist: W } = ARM;
  const x0 = S[0];
  tube([x0, -1, 0], [x0, -0.9, 0], 0.46, 0.44, 0, 1);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const [bx, bz] = [x0 + Math.cos(a) * 0.38, Math.sin(a) * 0.38];
    tube([bx, -0.9, bz], [bx, -0.865, bz], 0.03, 0.03, 0, 2);
  }
  tube([x0, -0.9, 0], [x0, -0.56, 0], 0.33, 0.25, 1, 0);
  tube([x0, -0.74, 0], [x0, -0.68, 0], 0.305, 0.295, 1, 2);
  joint(S, 0.23, 0.24, 1);
  tube(mix3(S, E, 0.08), mix3(S, E, 0.95), 0.165, 0.12, 2, 0);
  tube(mix3(S, E, 0.46), mix3(S, E, 0.52), 0.148, 0.145, 2, 2);
  joint(E, 0.18, 0.19, 2);
  tube(mix3(E, W, 0.06), mix3(E, W, 0.96), 0.13, 0.082, 3, 0);
  tube(mix3(E, W, 0.6), mix3(E, W, 0.65), 0.108, 0.105, 3, 2);
  joint(W, 0.115, 0.13, 3);
  const d = normalize([0.3, -0.95, 0]);
  const q: Vec3 = [-d[1], d[0], 0];
  const hand = (down: number, across: number): Vec3 => [W[0] + d[0] * down + q[0] * across, W[1] + d[1] * down + q[1] * across, 0];
  tube(hand(0.06, 0), hand(0.24, 0), 0.075, 0.075, 4, 0);
  tube(hand(0.24, 0), hand(0.3, 0), 0.15, 0.15, 4, 1);
  for (const s of [-1, 1]) {
    tube(hand(0.29, s * 0.1), hand(0.44, s * 0.2), 0.04, 0.038, 4, 1);
    ball(hand(0.44, s * 0.2), 0.044, 4, 2);
    tube(hand(0.44, s * 0.2), hand(0.68, s * 0.135), 0.038, 0.03, 4, 1);
  }
  ball(hand(0.56, 0), 0.128, 4, 2);

  const total = parts.reduce((sum, part) => sum + part.area, 0);
  return (rnd) => {
    let pick = rnd() * total;
    let i = 0;
    while (i < parts.length - 1 && pick > parts[i].area) pick -= parts[i++].area;
    return parts[i].at(rnd);
  };
};

/* ---------------------------------- Output --------------------------------- */

const samplers: Record<ShapeId, () => Sampler> = {
  iris,
  swirl,
  gold,
  terrain,
  helloTe: () => hello(words.helloTe),
  helloHi: () => hello(words.helloHi),
  helloEn: () => hello(words.helloEn),
  helloAr: () => hello(words.helloAr),
  face,
  network,
  chip,
  fingerprint,
  ore,
  lattice,
  layers,
  gem,
  stack,
  charminar,
  flower,
  arm,
};

/** Signals run along the grains of one tone, starting from a point. */
export const signals: Partial<Record<ShapeId, { from: Vec3; tone: number }>> = {
  terrain: { from: TERRAIN_POSE([-1.42, terrainHeight(-1.42, -0.62), -0.62]), tone: 5 },
  network: { from: NETWORK_POSE(NETWORK_HUB), tone: 2 },
  chip: { from: [0, 0, 0], tone: 1 },
  layers: { from: LAYERS_POSE([LAYERS_START - 0.4, 0, 0]), tone: 1 },
};

export const buildShape = (id: ShapeId, count: number): ArrayBuffer => {
  const buffer = new ArrayBuffer(count * STRIDE);
  const floats = new Float32Array(buffer);
  const signed = new Int8Array(buffer);
  const bytes = new Uint8Array(buffer);
  const rnd = createRandom(id.length * 7919 + id.charCodeAt(0));
  const sample = samplers[id]();
  for (let i = 0; i < count; i++) {
    const { p, n, tone } = sample(rnd, i);
    const f = i * 4;
    floats[f] = p[0];
    floats[f + 1] = p[1];
    floats[f + 2] = p[2];
    const b = i * STRIDE + 12;
    signed[b] = Math.round(clamp(n[0], -1, 1) * 127);
    signed[b + 1] = Math.round(clamp(n[1], -1, 1) * 127);
    signed[b + 2] = Math.round(clamp(n[2], -1, 1) * 127);
    bytes[b + 3] = tone;
  }
  return buffer;
};

/** Four random bytes per grain: timing, and a direction to scatter in. */
export const buildRandom = (count: number): Uint8Array => {
  const rnd = createRandom(4242);
  const out = new Uint8Array(count * 4);
  for (let i = 0; i < out.length; i++) out[i] = Math.floor(rnd() * 256);
  return out;
};
