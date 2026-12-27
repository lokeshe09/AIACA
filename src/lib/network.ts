/**
 * A small neural network that trains in the browser: two inputs, two hidden
 * layers and one output, with the Adam optimiser. No libraries.
 */

export type Sample = { x: number; y: number; label: 0 | 1 };

export const SIZES = [2, 12, 8, 1];

export type Network = {
  train: (samples: Sample[]) => void;
  predict: (x: number, y: number) => number;
  /** One list per layer: for every output, its input weights and then its bias. */
  weights: () => Float32Array[];
};

export const createNetwork = (random: () => number = Math.random): Network => {
  type Layer = {
    inputs: number;
    outputs: number;
    w: Float32Array;
    grad: Float32Array;
    m: Float32Array;
    v: Float32Array;
    out: Float32Array;
    delta: Float32Array;
  };

  const layers: Layer[] = [];
  for (let i = 0; i + 1 < SIZES.length; i++) {
    const [inputs, outputs] = [SIZES[i], SIZES[i + 1]];
    const size = (inputs + 1) * outputs; // the extra weight is the bias
    const w = new Float32Array(size);
    const spread = Math.sqrt(3 / inputs);
    for (let k = 0; k < size; k++) w[k] = (random() * 2 - 1) * spread;
    layers.push({
      inputs,
      outputs,
      w,
      grad: new Float32Array(size),
      m: new Float32Array(size),
      v: new Float32Array(size),
      out: new Float32Array(outputs),
      delta: new Float32Array(outputs),
    });
  }

  const input = new Float32Array(2);
  let step = 0;

  const forward = (x: number, y: number) => {
    input[0] = x;
    input[1] = y;
    let previous = input;
    const last = layers.length - 1;
    for (let l = 0; l <= last; l++) {
      const layer = layers[l];
      const { inputs, outputs, w, out } = layer;
      for (let o = 0; o < outputs; o++) {
        const row = o * (inputs + 1);
        let sum = w[row + inputs];
        for (let i = 0; i < inputs; i++) sum += w[row + i] * previous[i];
        out[o] = l === last ? 1 / (1 + Math.exp(-sum)) : Math.tanh(sum);
      }
      previous = out;
    }
    return previous[0];
  };

  const train = (samples: Sample[]) => {
    layers.forEach((layer) => layer.grad.fill(0));
    for (const sample of samples) {
      const guess = forward(sample.x, sample.y);
      for (let l = layers.length - 1; l >= 0; l--) {
        const layer = layers[l];
        const previous = l === 0 ? input : layers[l - 1].out;
        for (let o = 0; o < layer.outputs; o++) {
          let delta = 0;
          if (l === layers.length - 1) {
            delta = guess - sample.label;
          } else {
            const next = layers[l + 1];
            for (let n = 0; n < next.outputs; n++) delta += next.w[n * (next.inputs + 1) + o] * next.delta[n];
            delta *= 1 - layer.out[o] * layer.out[o];
          }
          layer.delta[o] = delta;
          const row = o * (layer.inputs + 1);
          for (let i = 0; i < layer.inputs; i++) layer.grad[row + i] += delta * previous[i];
          layer.grad[row + layer.inputs] += delta;
        }
      }
    }
    step++;
    const [b1, b2, rate] = [0.9, 0.99, 0.022];
    const c1 = 1 - Math.pow(b1, step);
    const c2 = 1 - Math.pow(b2, step);
    for (const { w, grad, m, v } of layers) {
      for (let k = 0; k < w.length; k++) {
        const g = grad[k] / samples.length;
        m[k] = b1 * m[k] + (1 - b1) * g;
        v[k] = b2 * v[k] + (1 - b2) * g * g;
        w[k] -= (rate * (m[k] / c1)) / (Math.sqrt(v[k] / c2) + 1e-7);
      }
    }
  };

  return { train, predict: forward, weights: () => layers.map((layer) => layer.w.slice()) };
};

/** Three classic test problems, from easy to hard. Coordinates are about -1 to 1. */
export const createSamples = (kind: number, random: () => number = Math.random): Sample[] => {
  const samples: Sample[] = [];
  const noise = (amount: number) => (random() + random() - 1) * amount;
  for (let i = 0; i < 130; i++) {
    const label = (i % 2) as 0 | 1;
    const t = random();
    if (kind % 3 === 0) {
      const angle = t * Math.PI * 2.1 + label * Math.PI;
      const r = 0.12 + t * 0.78;
      samples.push({ x: Math.cos(angle) * r + noise(0.07), y: Math.sin(angle) * r + noise(0.07), label });
    } else if (kind % 3 === 1) {
      const a = t * Math.PI * 2;
      const r = label ? 0.32 * Math.sqrt(random()) : 0.62 + random() * 0.26;
      samples.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, label });
    } else {
      const a = t * Math.PI;
      const x = label ? Math.cos(a) * 0.62 - 0.28 : 0.28 - Math.cos(a) * 0.62;
      const y = label ? Math.sin(a) * 0.72 - 0.22 : 0.22 - Math.sin(a) * 0.72;
      samples.push({ x: x + noise(0.1), y: y + noise(0.1), label });
    }
  }
  return samples;
};
