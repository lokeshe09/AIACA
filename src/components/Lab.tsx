import { useCallback, useEffect, useRef, useState, type PointerEvent as Press } from 'react';
import { FIELD, createLab, type LabFrame, type LabRequest } from '../lib/lab';
import { SIZES, createSamples, type Sample } from '../lib/network';
import { useInView } from '../lib/useInView';

const BLUE = [70, 104, 255];
const GOLD = [246, 176, 30];
const DARK = [0, 47, 75];
const MAX_POINTS = 420;

/** For every level of certainty, the colour of the map. */
const shades = Uint8ClampedArray.from(
  Array.from({ length: 256 }, (_, i) => {
    const p = i / 255;
    const color = p < 0.5 ? BLUE : GOLD;
    const strength = Math.pow(Math.abs(p - 0.5) * 2, 0.8) * 0.46;
    return [...DARK.map((d, c) => d + (color[c] - d) * strength), 255];
  }).flat(),
);

type Plane = { scale: number; x: number; y: number };

/** A real neural network that visitors can teach by painting points. */
const Lab = () => {
  const map = useRef<HTMLCanvasElement>(null);
  const dots = useRef<HTMLCanvasElement>(null);
  const graph = useRef<HTMLCanvasElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const [label, setLabel] = useState<0 | 1>(1);
  const state = useRef({
    kind: 0,
    samples: [] as Sample[],
    frame: null as LabFrame | null,
    small: null as HTMLCanvasElement | null,
    plane: { scale: 1, x: 0, y: 0 } as Plane,
    last: null as { x: number; y: number } | null,
    send: null as ((request: LabRequest) => void) | null,
  });

  /** The coloured map: painted small, then stretched over the section by the browser. */
  const paintMap = useCallback(() => {
    const { frame } = state.current;
    const el = map.current;
    const context = el?.getContext('2d');
    if (!el || !context) return;
    if (frame) {
      state.current.small ??= Object.assign(document.createElement('canvas'), { width: FIELD.cols, height: FIELD.rows });
      const smallContext = state.current.small.getContext('2d');
      if (!smallContext) return;
      const image = smallContext.createImageData(FIELD.cols, FIELD.rows);
      for (let i = 0; i < frame.field.length; i++) {
        const from = frame.field[i] * 4;
        for (let c = 0; c < 4; c++) image.data[i * 4 + c] = shades[from + c];
      }
      smallContext.putImageData(image, 0, 0);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      context.drawImage(state.current.small, 0, 0, el.width, el.height);
    }
  }, []);

  /** The points, on a sheet of their own that only changes when they do. */
  const paintDots = useCallback(() => {
    const { samples, plane } = state.current;
    const el = dots.current;
    const context = el?.getContext('2d');
    if (!el || !context) return;
    context.clearRect(0, 0, el.width, el.height);
    const r = Math.max(4.5, plane.scale * 0.021);
    context.lineWidth = r * 0.66;
    context.strokeStyle = '#ffffff';
    for (const kind of [0, 1]) {
      context.fillStyle = kind ? '#F6B01E' : '#5C7BFF';
      context.beginPath();
      for (const s of samples) {
        if (s.label !== kind) continue;
        const [x, y] = [plane.x + s.x * plane.scale, plane.y - s.y * plane.scale];
        context.moveTo(x + r, y);
        context.arc(x, y, r, 0, Math.PI * 2);
      }
      context.stroke();
      context.fill();
    }
  }, []);

  const paintGraph = useCallback(() => {
    const el = graph.current;
    const context = el?.getContext('2d');
    const weights = state.current.frame?.weights;
    if (!el || !el.width || !context || !weights) return;
    const { width, height } = el;
    const unit = height / 200;
    context.clearRect(0, 0, width, height);
    const at = (layer: number, node: number): [number, number] => [
      12 * unit + ((width - 24 * unit) * layer) / (SIZES.length - 1),
      (height * (node + 0.5)) / SIZES[layer] / 1.0,
    ];
    weights.forEach((w, l) => {
      const inputs = SIZES[l];
      for (let o = 0; o < SIZES[l + 1]; o++) {
        for (let i = 0; i < inputs; i++) {
          const value = w[o * (inputs + 1) + i];
          const strength = Math.min(1, Math.abs(value) / 2.4);
          context.strokeStyle = value > 0 ? `rgba(246,176,30,${0.08 + strength * 0.85})` : `rgba(122,148,255,${0.08 + strength * 0.85})`;
          context.lineWidth = (0.5 + strength * 2.4) * unit;
          context.beginPath();
          context.moveTo(...at(l, i));
          context.lineTo(...at(l + 1, o));
          context.stroke();
        }
      }
    });
    context.fillStyle = '#ffffff';
    SIZES.forEach((size, l) => {
      for (let n = 0; n < size; n++) {
        context.beginPath();
        context.arc(...at(l, n), (l === SIZES.length - 1 ? 9 : 4.4) * unit, 0, Math.PI * 2);
        context.fill();
      }
    });
  }, []);

  const start = useCallback(
    (kind: number) => {
      const now = state.current;
      now.kind = kind;
      now.samples = createSamples(kind);
      now.send?.({ type: 'start', samples: now.samples });
      paintDots();
    },
    [paintDots],
  );

  useEffect(() => {
    const now = state.current;
    const receive = (frame: LabFrame) => {
      now.frame = frame;
      paintMap();
      paintGraph();
      if (status.current) {
        status.current.textContent = `Round ${frame.round}. ${Math.round(frame.right * 100)}% of the points are on the right side.`;
      }
    };
    let stop: () => void;
    try {
      const worker = new Worker(new URL('../lib/lab.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = (event: MessageEvent<LabFrame>) => receive(event.data);
      now.send = (request) => worker.postMessage(request);
      stop = () => worker.terminate();
    } catch {
      const lab = createLab(receive, 4);
      now.send = lab.handle;
      stop = lab.stop;
    }

    const resize = () => {
      const [el, side] = [dots.current, graph.current];
      if (!el) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      el.width = Math.max(1, Math.round(el.clientWidth * ratio));
      el.height = Math.max(1, Math.round(el.clientHeight * ratio));
      if (side) {
        side.width = Math.round(side.clientWidth * ratio);
        side.height = Math.round(side.clientHeight * ratio);
      }
      // Beside the text on wide screens, below it on narrow ones.
      const beside = el.clientWidth >= 900;
      const plane = beside
        ? { scale: Math.min(el.height * 0.4, el.width * 0.25), x: el.width * 0.71, y: el.height * 0.53 }
        : { scale: Math.min(el.width * 0.42, el.height * 0.21), x: el.width * 0.5, y: el.height * 0.75 };
      now.plane = plane;
      now.send?.({
        type: 'view',
        left: -plane.x / plane.scale,
        right: (el.width - plane.x) / plane.scale,
        top: plane.y / plane.scale,
        bottom: -(el.height - plane.y) / plane.scale,
      });
      paintDots();
      paintGraph();
    };
    const observer = new ResizeObserver(resize);
    if (dots.current) observer.observe(dots.current);
    return () => {
      observer.disconnect();
      now.send = null;
      stop();
    };
  }, [paintMap, paintDots, paintGraph]);

  const box = useInView<HTMLElement>((visible) => {
    const now = state.current;
    if (visible && !now.samples.length) start(0);
    now.send?.({ type: 'run', on: visible });
  });

  const add = (event: Press<HTMLCanvasElement>) => {
    const now = state.current;
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * el.width;
    const py = ((event.clientY - rect.top) / rect.height) * el.height;
    const [x, y] = [(px - now.plane.x) / now.plane.scale, (now.plane.y - py) / now.plane.scale];
    if (now.last && Math.hypot(x - now.last.x, y - now.last.y) < 0.075) return;
    now.last = { x, y };
    if (now.samples.length >= MAX_POINTS) return;
    const sample: Sample = { x, y, label };
    now.samples = [...now.samples, sample];
    now.send?.({ type: 'add', sample });
    paintDots();
  };

  return (
    <section ref={box} data-tone="dark" className="tone lab above" aria-labelledby="lab-heading">
      <canvas ref={map} width={FIELD.cols * 4} height={FIELD.rows * 4} className="lab-map" aria-hidden="true" />
      <canvas
        ref={dots}
        className="lab-map lab-dots"
        role="img"
        aria-label="A map covered in gold and blue points. The network colours the map to match as it learns."
        onPointerDown={(event) => {
          state.current.last = null;
          event.currentTarget.setPointerCapture(event.pointerId);
          add(event);
        }}
        onPointerMove={(event) => {
          if (event.buttons & 1) add(event);
        }}
      />
      <div className="wrap lab-text">
        <h2 id="lab-heading" className="display-l max-w-[10em]">
          This one is learning right now, on your screen.
        </h2>
        <p className="lead mt-5 max-w-[30rem] text-white/85">
          It’s a real neural network with one job: tell gold from blue. Click the map to add points of your own, and watch
          it change its mind.
        </p>
        <div className="pointer-events-auto mt-6 flex flex-wrap items-center gap-2.5">
          <div role="group" aria-label="Colour to paint with" className="flex gap-1 rounded-lg bg-[#00233A]/70 p-1">
            {([1, 0] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={label === value}
                onClick={() => setLabel(value)}
                className={`flex min-h-[2.6rem] items-center gap-2.5 rounded-md px-4 font-semibold transition-colors ${
                  label === value ? 'bg-white text-ink' : 'text-white hover:bg-white/10'
                }`}
              >
                <span className={`h-3.5 w-3.5 rounded-full ${value ? 'bg-orpiment' : 'bg-[#5C7BFF]'}`} />
                {value ? 'Gold' : 'Blue'}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => start(state.current.kind + 1)} className="btn btn-outline">
            New puzzle
          </button>
        </div>
        <canvas ref={graph} className="lab-graph" role="img" aria-label="The network itself. Lines thicken as connections grow stronger." />
        <p ref={status} className="mt-4 tabular-nums text-white/85">
          Warming up.
        </p>
        <p className="text-[0.95rem] text-white/70">It runs on your device. Nothing is sent to us.</p>
      </div>
    </section>
  );
};

export default Lab;
