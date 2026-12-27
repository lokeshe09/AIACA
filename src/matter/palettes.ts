import type { ShapeId } from './shapes';

/** Pigments used across the site. Keep in step with tailwind.config.js. */
export const pigment = {
  ultramarine: '#2743E3',
  cinnabar: '#D93A26',
  malachite: '#0B7D55',
  orpiment: '#F6B01E',
  madder: '#CF2F6E',
  turquoise: '#1199AB',
  prussian: '#002F4B',
  realgar: '#EE7A30',
  tyrian: '#7A3E9D',
  paper: '#FFFFFF',
} as const;

const vermilion = '#E5412C';
const gilt = '#F9B522';

/** Colours for each tone of a shape, in the order the geometry numbers them. */
export const palettes: Record<ShapeId, string[]> = {
  iris: [pigment.ultramarine, '#12A5B4', pigment.orpiment, '#0B2C63', '#031827', pigment.paper],
  swirl: [pigment.ultramarine, vermilion, '#0E8F62', pigment.orpiment, '#DB3A7A'],
  gold: [gilt],
  terrain: [pigment.orpiment, '#EE6A2C', '#D32F6C', pigment.ultramarine, '#0B2C63', pigment.paper],
  helloTe: ['#DB3A7A'],
  helloHi: [vermilion],
  helloEn: [pigment.ultramarine],
  helloAr: ['#0E8F62'],
  face: [vermilion, pigment.orpiment],
  network: [pigment.orpiment, '#F0533D', '#7FB4D6'],
  chip: ['#06492F', pigment.orpiment, '#0A2F47', pigment.orpiment],
  fingerprint: [pigment.orpiment],
  ore: ['#8B8177', gilt, vermilion, '#3E8FA0'],
  lattice: ['#0A2F47', '#12A5B4'],
  layers: ['#0A2F47', '#0A4266', vermilion],
  gem: [gilt, '#FFD25E', '#D98E12', '#FFEDB5', '#A8640A'],
  // In the order of the services in content.ts, top to bottom.
  stack: [
    pigment.orpiment,
    '#DB3A7A',
    vermilion,
    '#17A8BB',
    pigment.ultramarine,
    pigment.realgar,
    pigment.tyrian,
    '#0E8F62',
    '#0A2F47',
  ],
  charminar: ['#F3BF72', vermilion],
  flower: ['#FFF1F4', '#FFC9D8', pigment.orpiment, '#FF9DBB'],
  arm: ['#F3F6F8', '#0A2F47', pigment.orpiment],
};

/** Grain size per shape, so large surfaces look as solid as small ones. */
export const grains: Record<ShapeId, number> = {
  iris: 1,
  swirl: 1,
  gold: 1.12,
  terrain: 1.3,
  helloTe: 0.95,
  helloHi: 0.95,
  helloEn: 0.95,
  helloAr: 0.95,
  face: 0.92,
  network: 0.8,
  chip: 1.28,
  fingerprint: 0.86,
  ore: 1.05,
  lattice: 1.05,
  layers: 0.95,
  gem: 1.1,
  stack: 1.3,
  charminar: 0.96,
  flower: 1.36,
  arm: 1.2,
};

type Effect = [thin: number, flow: number, scan: number, metal: number];
const plain: Effect = [0, 0, 0, 0];

/**
 * Behaviour per shape: thin (lit from both sides), flow (keeps swirling),
 * scan (a line of light passes over it), metal (polished instead of powdery).
 */
export const effects: Record<ShapeId, Effect> = {
  iris: plain,
  swirl: [0, 1, 0, 0],
  gold: [0, 0, 0, 1],
  terrain: plain,
  helloTe: plain,
  helloHi: plain,
  helloEn: plain,
  helloAr: plain,
  face: [0, 0, 1, 0],
  network: plain,
  chip: plain,
  fingerprint: [1, 0, 1, 0],
  ore: plain,
  lattice: plain,
  layers: plain,
  gem: [0, 0, 0, 0.55],
  stack: plain,
  charminar: plain,
  flower: [1, 0, 0, 0],
  arm: plain,
};

/** Shapes that move in their own way: 1 slides its slabs, 2 looks around, 3 bends its joints. */
export const kinds: Partial<Record<ShapeId, 1 | 2 | 3>> = { stack: 1, iris: 2, arm: 3 };

/** How far each shape reaches above and below its centre, in shape units. */
export const reaches: Record<ShapeId, [up: number, down: number]> = {
  iris: [1.12, 1.05],
  swirl: [0.98, 1.1],
  gold: [1.07, 1.02],
  terrain: [1.05, 0.75],
  helloTe: [0.66, 0.76],
  helloHi: [0.56, 0.66],
  helloEn: [0.5, 0.56],
  helloAr: [0.62, 0.62],
  face: [1.08, 0.78],
  network: [0.88, 0.95],
  chip: [0.78, 1.05],
  fingerprint: [1, 1],
  ore: [1, 1.05],
  lattice: [1.03, 1.25],
  layers: [0.86, 0.8],
  gem: [0.83, 0.6],
  stack: [1.12, 1.2],
  charminar: [1.14, 1.14],
  flower: [1, 1],
  arm: [1.02, 1.12],
};
