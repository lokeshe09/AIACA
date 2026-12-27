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
  paper: '#FFFFFF',
} as const;

/** Colours for each tone of a shape, in the order the geometry numbers them. */
export const palettes: Record<ShapeId, string[]> = {
  swirl: [pigment.ultramarine, '#E5412C', '#0E8F62', pigment.orpiment, '#DB3A7A'],
  bubble: [pigment.ultramarine, pigment.paper],
  face: ['#E5412C', pigment.orpiment],
  leaf: ['#0E8F62', '#86CBA3', pigment.orpiment, '#8A3B12'],
  network: [pigment.orpiment, '#E5412C', '#0A4266'],
  docs: ['#F5CBDA', '#C62C68', pigment.ultramarine],
  gold: ['#F9B522'],
  stack: [pigment.ultramarine, '#DB3A7A', pigment.orpiment, '#17A8BB', '#0E8F62', '#E5412C'],
  charminar: ['#F3BF72', '#E5412C'],
};

/** Grain size per shape, so large surfaces look as solid as small ones. */
export const grains: Record<ShapeId, number> = {
  swirl: 1,
  bubble: 1.04,
  face: 0.92,
  leaf: 0.95,
  network: 0.8,
  docs: 0.98,
  gold: 1.12,
  stack: 1.3,
  charminar: 0.96,
};

/**
 * Behaviour per shape: thin (lit from both sides), flow (keeps swirling),
 * scan (a line of light passes over it), bob (tone 1 bounces like typing dots).
 */
export const effects: Record<ShapeId, [number, number, number, number]> = {
  swirl: [0, 1, 0, 0],
  bubble: [0, 0, 0, 1],
  face: [0, 0, 1, 0],
  leaf: [1, 0, 1, 0],
  network: [0, 0, 0, 0],
  docs: [1, 0, 0, 0],
  gold: [0, 0, 0, 0],
  stack: [0, 0, 0, 0],
  charminar: [0, 0, 0, 0],
};
