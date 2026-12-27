import { createNetwork, type Network, type Sample } from './network';

/** Resolution of the coloured map. The page scales it up smoothly. */
export const FIELD = { cols: 112, rows: 64 };

export type LabRequest =
  | { type: 'start'; samples: Sample[] }
  | { type: 'add'; sample: Sample }
  /** The part of the plane that is on screen. */
  | { type: 'view'; left: number; right: number; top: number; bottom: number }
  | { type: 'run'; on: boolean };

export type LabFrame = {
  /** How sure the network is of gold at each cell, 0 to 255. */
  field: Uint8Array;
  weights: Float32Array[];
  round: number;
  /** Share of points on the right side, 0 to 1. */
  right: number;
};

const ROUNDS = 1100;

/**
 * Trains a small network in short bursts and reports how it is doing. Runs in
 * a worker, or on the page itself where workers are not available.
 */
export const createLab = (emit: (frame: LabFrame) => void, budget: number) => {
  let network: Network = createNetwork();
  let samples: Sample[] = [];
  let view = { left: -1, right: 1, top: 1, bottom: -1 };
  let round = 0;
  let stopAt = ROUNDS;
  let on = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const report = () => {
    const { cols, rows } = FIELD;
    const field = new Uint8Array(cols * rows);
    for (let j = 0; j < rows; j++) {
      const y = view.top + ((view.bottom - view.top) * (j + 0.5)) / rows;
      for (let i = 0; i < cols; i++) {
        const x = view.left + ((view.right - view.left) * (i + 0.5)) / cols;
        field[j * cols + i] = Math.round(network.predict(x, y) * 255);
      }
    }
    const right = samples.filter((s) => network.predict(s.x, s.y) > 0.5 === (s.label === 1)).length;
    emit({ field, weights: network.weights(), round, right: samples.length ? right / samples.length : 1 });
  };

  const tick = () => {
    timer = undefined;
    if (!on || !samples.length || round >= stopAt) return;
    const start = performance.now();
    // Slow enough to watch, whatever the speed of the device.
    for (let i = 0; i < 5 && performance.now() - start < budget; i++) {
      network.train(samples);
      round++;
    }
    report();
    timer = setTimeout(tick, 40);
  };
  const resume = () => {
    if (timer === undefined) timer = setTimeout(tick, 0);
  };

  return {
    handle(request: LabRequest) {
      if (request.type === 'start') {
        samples = [...request.samples];
        network = createNetwork();
        round = 0;
        stopAt = ROUNDS;
      } else if (request.type === 'add') {
        samples.push(request.sample);
        stopAt = round + ROUNDS;
      } else if (request.type === 'view') {
        view = request;
        if (samples.length) report();
      } else {
        on = request.on;
      }
      if (on) resume();
    },
    stop() {
      on = false;
      clearTimeout(timer);
    },
  };
};
