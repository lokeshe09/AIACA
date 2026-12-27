import type { ShapeId } from './shapes';

/** Where a shape sits, as fractions of the viewport (or of its box). */
export type Place = { x: number; y: number; size: number };

export type StopConfig = {
  shape: ShapeId;
  /** Neighbouring stops in the same group morph into each other on scroll. */
  group: string;
  /** 'view' pins the shape to the viewport, 'box' keeps it on its element. */
  fit: 'view' | 'box';
  wide: Place;
  narrow: Place;
  /** Active slab when the shape is the service stack. */
  focus: number;
  /** Shapes this stop will change into later, so they can be prepared. */
  also?: ShapeId[];
};

export type Stop = { el: HTMLElement; config: StopConfig };

type Listener = () => void;

/**
 * Page sections register here; the renderer reads from here. Keeping this
 * outside React means scrolling never causes a component to re-render.
 */
const stops = new Map<HTMLElement, Stop>();
const listeners = new Set<Listener>();
let version = 0;

const notify = () => listeners.forEach((listener) => listener());

export const stage = {
  stops,
  getVersion: () => version,
  register(el: HTMLElement, config: StopConfig) {
    stops.set(el, { el, config });
    version++;
    notify();
    return () => {
      stops.delete(el);
      version++;
      notify();
    };
  },
  update(el: HTMLElement, config: StopConfig) {
    const stop = stops.get(el);
    if (!stop) return;
    stop.config = config;
    notify();
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
