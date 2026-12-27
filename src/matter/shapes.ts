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
  | 'swirl'
  | 'bubble'
  | 'face'
  | 'leaf'
  | 'network'
  | 'docs'
  | 'gold'
  | 'stack'
  | 'charminar';

export const STRIDE = 16;

type Vec3 = [number, number, number];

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

/* ---------------------------------- Bubble --------------------------------- */
/** A soft chat bubble with three typing dots. */
const bubble = (): Sampler => {
  const pose = createPose(-0.42, 0.1, 0.04);
  const [hx, hy, radius, bevel, depth] = [1, 0.68, 0.34, 0.34, 0.3];
  const cy = 0.16;

  // Distance to the outline (negative inside): rounded box joined with a tail.
  const outline = (x: number, y: number) => {
    const qx = Math.abs(x) - hx + radius;
    const qy = Math.abs(y - cy) - hy + radius;
    const box = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius;
    // Tail: a cone that narrows from the body to the bottom-left tip.
    const [ax, ay, bx, by] = [-0.42, -0.25, -0.78, -0.92];
    const [dx, dy] = [bx - ax, by - ay];
    const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    const tail = Math.hypot(x - ax - dx * t, y - ay - dy * t) - (0.28 * (1 - t) + 0.035);
    const k = 0.12;
    const h = clamp(0.5 + (0.5 * (tail - box)) / k, 0, 1);
    return tail * (1 - h) + box * h - k * h * (1 - h);
  };

  const height = (x: number, y: number) => {
    const inside = clamp(-outline(x, y) / bevel, 0, 1);
    return depth * Math.sqrt(1 - (1 - inside) * (1 - inside));
  };

  return (rnd) => {
    if (rnd() < 0.13) {
      const dot = Math.floor(rnd() * 3) - 1;
      const n = onSphere(rnd);
      n[2] = Math.abs(n[2]);
      const r = 0.145;
      return { p: pose([dot * 0.46 + n[0] * r, cy + n[1] * r, depth - 0.02 + n[2] * r]), n: pose(n), tone: 1 };
    }
    let x = 0;
    let y = 0;
    for (let i = 0; i < 40; i++) {
      x = (rnd() * 2 - 1) * 1.02;
      y = -0.98 + rnd() * 1.84;
      if (outline(x, y) < 0) break;
    }
    const e = 0.012;
    const front = rnd() < 0.68;
    const z = height(x, y);
    const nx = -(height(x + e, y) - height(x - e, y)) / (2 * e);
    const ny = -(height(x, y + e) - height(x, y - e)) / (2 * e);
    const n = normalize([nx, ny, 1]);
    const side = front ? 1 : -1;
    return { p: pose([x, y, z * side]), n: pose([n[0], n[1], n[2] * side]), tone: 0 };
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
      const push = Math.pow(rnd(), 2.2) * 0.95 * loosen;
      const jitter = onSphere(rnd);
      p[0] += n[0] * push * 0.5 + jitter[0] * push * 0.3;
      p[1] += n[1] * push * 0.35 + jitter[1] * push * 0.35;
      p[2] += n[2] * push * 0.9 - push * 0.35;
      tone = push > 0.12 ? 1 : 0;
    }
    return { p: pose([p[0] * 0.98, p[1] * 0.98 + 0.12, p[2] * 0.98]), n: pose(n), tone };
  };
};

/* ----------------------------------- Leaf ---------------------------------- */
/** A leaf with raised veins and a few diseased patches. */
const leaf = (): Sampler => {
  const tilt = createPose(0.5, -0.5, -0.62);
  const pose = (v: Vec3, scale = 1): Vec3 => {
    const [x, y, z] = tilt(v);
    return [x * scale, y * scale, z * scale];
  };
  // Larger than the raw outline, and shifted so the leaf turns around its middle.
  const centred = ([x, y, z]: Vec3): Vec3 => pose([x, y + 0.1, z + 0.04], 1.2);
  const spots: [number, number, number][] = [
    [0.42, 0.3, 0.15],
    [0.6, -0.36, 0.12],
    [0.28, -0.2, 0.09],
    [0.74, 0.16, 0.08],
    [0.5, -0.06, 0.06],
  ];
  const halfWidth = (u: number) => 0.66 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.85) * (1 - 0.18 * u);
  const surface = (u: number, v: number): Vec3 => {
    const w = halfWidth(u);
    const serration = 1 + 0.035 * Math.sin(u * 62) * Math.abs(v);
    const x = v * w * serration;
    const y = -0.98 + u * 1.98;
    const fold = 0.26 * Math.abs(x);
    const bend = -0.34 * Math.pow(u - 0.35, 2) * 1.6;
    const wave = 0.035 * Math.sin(u * 13 + Math.sign(v)) * v * v;
    return [x, y, fold + bend + wave];
  };
  const vein = (u: number, v: number) => {
    // Side veins leave the midrib and curve towards the tip.
    const t = (u - Math.abs(v) * 0.15) * 10;
    const side = Math.abs(t - Math.round(t)) / 10;
    return Math.min(Math.abs(v) * halfWidth(u) * 1.2, side * 1.5 + (1 - Math.abs(v)) * 0.002);
  };
  return (rnd) => {
    if (rnd() < 0.022) {
      const t = rnd();
      const n = onSphere(rnd);
      const r = 0.024;
      return {
        p: centred([n[0] * r + 0.06 * t * t, -0.94 - t * 0.38 + n[1] * r, -0.066 - 0.1 * t + n[2] * r]),
        n: pose(n),
        tone: 1,
      };
    }
    let u = 0;
    for (let i = 0; i < 20; i++) {
      u = rnd();
      if (rnd() * 0.68 < halfWidth(u)) break;
    }
    const v = (rnd() * 2 - 1) * 0.999;
    const p = surface(u, v);
    const e = 0.01;
    const a = surface(Math.min(1, u + e), v);
    const b = surface(u, Math.min(1, v + e));
    const du: Vec3 = [a[0] - p[0], a[1] - p[1], a[2] - p[2]];
    const dv: Vec3 = [b[0] - p[0], b[1] - p[1], b[2] - p[2]];
    let n = normalize([dv[1] * du[2] - dv[2] * du[1], dv[2] * du[0] - dv[0] * du[2], dv[0] * du[1] - dv[1] * du[0]]);
    if (!Number.isFinite(n[0])) n = [0, 0, 1];

    let tone = 0;
    const d = vein(u, v);
    if (d < 0.0135) {
      tone = 1;
      p[2] += 0.016;
    }
    for (const [su, sv, r] of spots) {
      const dist = Math.hypot((u - su) * 1.98, (v - sv) * halfWidth(u));
      const angle = Math.atan2((v - sv) * halfWidth(u), (u - su) * 1.98);
      const edge = r * (0.9 + 0.1 * Math.sin(angle * 4 + su * 20) + 0.07 * Math.sin(angle * 7));
      if (dist < edge * 0.5) tone = 3;
      else if (dist < edge) tone = 2;
    }
    return { p: centred(p), n: pose(n), tone };
  };
};

/* --------------------------------- Network --------------------------------- */
/** Accounts and their links. One tight cluster all follows the same centre. */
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
    if (p[0] > 0.12 && p[1] > -0.1 && p[2] > -0.1) continue; // room for the bot cluster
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
  const centre: Vec3 = [0.56, 0.42, 0.42];
  nodes.push({ p: centre, r: 0.12, tone: 1 });
  for (let i = 0; i < 16; i++) {
    // Evenly spaced around the centre: too regular to be human.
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

  const pose = createPose(-0.2, 0.12);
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

/* ----------------------------------- Docs ---------------------------------- */
/** Three pages of text with the relevant passage lifted out. */
const docs = (): Sampler => {
  const [w, h] = [0.6, 0.78];
  const sheets = [
    { offset: [-0.46, 0.2, -0.5] as Vec3, passage: -1 },
    { offset: [0, 0, 0] as Vec3, passage: -1 },
    { offset: [0.46, -0.2, 0.5] as Vec3, passage: 4 },
  ];
  // Line lengths, repeated down the page, like paragraphs.
  const lengths = [0.55, 1, 0.94, 0.98, 1, 0.9, 0.62, 1, 0.95, 0.99, 0.7];
  const pose = createPose(0.5, 0.16, -0.05);
  return (rnd) => {
    const s = sheets[Math.floor(rnd() * 3)];
    const x = (rnd() * 2 - 1) * w;
    const y = (rnd() * 2 - 1) * h;
    let z = 0.04 * Math.sin((x / w) * 1.6 + 0.6);
    let tone = 0;
    const row = ((h * 0.84 - y) / (h * 1.68)) * lengths.length;
    const line = Math.floor(row);
    const along = (x + w * 0.78) / (w * 1.56);
    if (line >= 0 && line < lengths.length && along > 0 && along < lengths[line]) {
      const inPassage = s.passage >= 0 && line >= s.passage && line < s.passage + 3;
      const within = Math.abs(row - line - 0.5) < (inPassage ? 0.44 : 0.2);
      if (within) {
        tone = inPassage ? 2 : 1;
        z += inPassage ? 0.12 : 0.012;
      }
    }
    return {
      p: pose([x + s.offset[0], y + s.offset[1], z + s.offset[2]]),
      n: pose(normalize([-0.09 * Math.cos((x / w) * 1.6 + 0.6), 0, 1])),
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

/* ---------------------------------- Stack ---------------------------------- */
/** Six slabs, one per service. The renderer slides the active one forward. */
export const STACK_YAW = 0.7;
export const STACK_PITCH = 0.5;
const stack = (): Sampler => {
  const pose = createPose(STACK_YAW, STACK_PITCH);
  const [half, thick, radius] = [0.72, 0.075, 0.2];
  const inside = (x: number, z: number) => {
    const qx = Math.max(Math.abs(x) - half + radius, 0);
    const qz = Math.max(Math.abs(z) - half + radius, 0);
    return qx * qx + qz * qz <= radius * radius;
  };
  return (rnd) => {
    const layer = Math.floor(rnd() * 6);
    const y0 = 0.8 - layer * 0.32;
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

/* ---------------------------------- Output --------------------------------- */

const samplers: Record<ShapeId, () => Sampler> = {
  swirl,
  bubble,
  face,
  leaf,
  network,
  docs,
  gold,
  stack,
  charminar,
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
