import { useCallback, useEffect, useRef } from 'react';
import { createNetwork, createSamples, type Network, type Sample } from '../../lib/network';
import { useInView } from '../../lib/useInView';

const [COLS, ROWS] = [64, 40];
const STEPS = 700;

const BLUE = [74, 104, 255];
const GOLD = [246, 176, 30];
const DARK = [0, 47, 75];

/** A real neural network learning to separate two groups of points. */
const LearningDemo = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const run = useRef({
    kind: 0,
    step: 0,
    frame: 0,
    visible: false,
    network: null as Network | null,
    samples: [] as Sample[],
    field: null as HTMLCanvasElement | null,
  });

  const paint = useCallback(() => {
    const state = run.current;
    const el = canvas.current;
    const context = el?.getContext('2d');
    if (!el || !context || !state.network) return;

    state.field ??= Object.assign(document.createElement('canvas'), { width: COLS, height: ROWS });
    const fieldContext = state.field.getContext('2d');
    if (!fieldContext) return;

    const { width, height } = el;
    const scale = height / 2.1;
    const image = fieldContext.createImageData(COLS, ROWS);
    for (let j = 0; j < ROWS; j++) {
      for (let i = 0; i < COLS; i++) {
        const x = (((i + 0.5) / COLS) * width - width / 2) / scale;
        const y = (height / 2 - ((j + 0.5) / ROWS) * height) / scale;
        const p = state.network.predict(x, y);
        const color = p < 0.5 ? BLUE : GOLD;
        const strength = Math.pow(Math.abs(p - 0.5) * 2, 0.8) * 0.72;
        const o = (j * COLS + i) * 4;
        for (let c = 0; c < 3; c++) image.data[o + c] = DARK[c] + (color[c] - DARK[c]) * strength;
        image.data[o + 3] = 255;
      }
    }
    fieldContext.putImageData(image, 0, 0);
    context.imageSmoothingEnabled = true;
    context.drawImage(state.field, 0, 0, width, height);

    const r = Math.max(3, height / 72);
    context.lineWidth = r * 0.55;
    context.strokeStyle = '#ffffff';
    for (const label of [0, 1]) {
      context.fillStyle = label ? '#F6B01E' : '#2743E3';
      context.beginPath();
      for (const s of state.samples) {
        if (s.label !== label) continue;
        const [x, y] = [width / 2 + s.x * scale, height / 2 - s.y * scale];
        context.moveTo(x + r, y);
        context.arc(x, y, r, 0, Math.PI * 2);
      }
      context.stroke();
      context.fill();
    }

    if (status.current) {
      const { network, samples } = state;
      const right = samples.filter((s) => network.predict(s.x, s.y) > 0.5 === (s.label === 1)).length;
      status.current.textContent = `Round ${state.step}: ${Math.round((right / samples.length) * 100)}% sorted correctly`;
    }
  }, []);

  const loop = useCallback(() => {
    const state = run.current;
    state.frame = 0;
    if (!state.network || !state.visible || state.step >= STEPS) return;
    for (let i = 0; i < 2; i++) state.network.train(state.samples);
    state.step += 2;
    // Repainting every third frame is enough to look continuous.
    if (state.step % 6 === 0 || state.step >= STEPS) paint();
    state.frame = requestAnimationFrame(loop);
  }, [paint]);

  const play = useCallback(() => {
    if (!run.current.frame) run.current.frame = requestAnimationFrame(loop);
  }, [loop]);

  const restart = useCallback(
    (kind: number) => {
      const state = run.current;
      state.kind = kind;
      state.step = 0;
      state.samples = createSamples(kind);
      state.network = createNetwork();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        while (state.step < 300) {
          state.network.train(state.samples);
          state.step++;
        }
      }
      paint();
      play();
    },
    [paint, play],
  );

  const box = useInView<HTMLDivElement>((visible) => {
    const state = run.current;
    state.visible = visible;
    if (!visible) return;
    if (!state.network) restart(0);
    else play();
  });

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const state = run.current;
    const observer = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.max(1, Math.round(el.clientWidth * ratio));
      el.height = Math.max(1, Math.round(el.clientHeight * ratio));
      paint();
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(state.frame);
      state.frame = 0;
    };
  }, [paint]);

  return (
    <div ref={box} className="mt-6 flex flex-1 flex-col">
      <canvas
        ref={canvas}
        className="block min-h-[15rem] w-full flex-1 rounded-lg"
        role="img"
        aria-label="Blue and yellow points on a map. The network colours the area around each group as it learns."
      />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p ref={status} className="text-[0.95rem] tabular-nums text-white/80">
          Getting ready
        </p>
        <button
          type="button"
          onClick={() => restart(run.current.kind + 1)}
          className="btn btn-glass !min-h-[2.65rem] !px-4 text-[0.95rem]"
        >
          Train on new data
        </button>
      </div>
    </div>
  );
};

export default LearningDemo;
