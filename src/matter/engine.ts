import { effects, grains, kinds, palettes, reaches } from './palettes';
import { fragmentShader, vertexShader } from './shaders';
import { STACK_PITCH, STACK_YAW, STRIDE, buildRandom, buildShape, signals, type ShapeId } from './shapes';
import { stage, type Stop } from './stage';

/**
 * Draws the pigment grains: one WebGL2 context, one draw call, no libraries.
 *
 * Every shape lives in its own GPU buffer that is uploaded once. A morph only
 * changes which two buffers are bound and a single number between 0 and 1.
 */

const EPSILON = 0.0015;
const MENU_HEIGHT = 72;
/** Room for text beside the shape. The same condition is used in index.css. */
const SIDE_BY_SIDE = '(min-width: 900px), (min-width: 560px) and (max-height: 540px)';

/** The free space next to the words, from the top of the section. */
type Room = { from: number; to: number; frame: number; open: boolean };
type Measured = {
  stop: Stop;
  centre: number;
  middle: number;
  width: number;
  height: number;
  hold: number;
  room: Room | null;
};
type Target = {
  a: ShapeId;
  b: ShapeId;
  mix: number;
  x: number;
  y: number;
  offset: number;
  radius: number;
  focus: number;
};

type Spring = { value: number; velocity: number };

/** Critically damped spring: eases in and out, never overshoots. */
const follow = (s: Spring, goal: number, time: number, dt: number) => {
  const omega = 2 / time;
  const x = omega * dt;
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const change = s.value - goal;
  const temp = (s.velocity + omega * change) * dt;
  s.velocity = (s.velocity - omega * temp) * decay;
  s.value = goal + (change + temp) * decay;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (from: number, to: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const paletteData = (id: ShapeId) => {
  const colors = palettes[id];
  return new Float32Array(Array.from({ length: 9 }, (_, i) => rgb(colors[Math.min(i, colors.length - 1)])).flat());
};

const UNIFORMS = [
  'uView', 'uCentre', 'uRadius', 'uGrain', 'uMix', 'uIntro', 'uPresence', 'uTime', 'uTurn', 'uSpinAxis',
  'uPointer', 'uPush', 'uPaletteA', 'uPaletteB', 'uFxA', 'uFxB', 'uKind', 'uFocus', 'uSlide', 'uLook', 'uPupil',
  'uSignalA', 'uSignalB', 'uRipple', 'uTop',
] as const;
type UniformName = (typeof UNIFORMS)[number];

type Gpu = {
  uniforms: Record<UniformName, WebGLUniformLocation | null>;
  random: WebGLBuffer | null;
  buffers: Map<ShapeId, WebGLBuffer>;
};

/** Distance from the top of the page, without the effect of transforms. */
const pageTop = (el: HTMLElement) => {
  let top = 0;
  for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop;
  return top;
};

/**
 * Where the shape sits above or below the words, this finds which, and how much
 * space is left, so shapes never end up behind the text.
 */
const findRoom = (el: HTMLElement, narrow: boolean): Room | null => {
  const words = (el.querySelector('[data-words]') ?? el.closest('section')?.querySelector('[data-words]')) as HTMLElement | null;
  // On wide screens this only applies where the words sit underneath.
  if (!narrow && (words?.dataset.words !== 'below' || window.innerHeight <= 540)) return null;
  const frame = words?.parentElement;
  const [first, last] = [words?.firstElementChild, words?.lastElementChild];
  if (!frame || !(first instanceof HTMLElement) || !(last instanceof HTMLElement)) return null;
  const start = pageTop(frame);
  const top = Math.min(pageTop(first), pageTop(last)) - start;
  const bottom = pageTop(last) - start + last.offsetHeight;
  const height = frame.offsetHeight;
  const pinned = frame === el ? 0 : height;
  return height - bottom > top - MENU_HEIGHT
    ? { from: bottom + 14, to: height, frame: pinned, open: true }
    : { from: MENU_HEIGHT + 18, to: top - 14, frame: pinned, open: false };
};

/** Starts drawing. Returns a function that stops it, or null without WebGL2. */
export const startEngine = (canvas: HTMLCanvasElement, onFail: () => void): (() => void) | null => {
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false, // grains soften their own edges, which is far cheaper
    depth: true,
    stencil: false,
    premultipliedAlpha: true,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: true,
  });
  if (!context) return null;
  const gl = context;

  const phone = Math.min(window.screen.width, window.screen.height) < 700;
  const count = phone ? 46000 : 150000;
  const baseGrain = phone ? 0.0305 : 0.0176;

  /* ------------------------------- GPU setup ------------------------------ */

  const shapeData = new Map<ShapeId, ArrayBuffer>();
  const randomData = buildRandom(count);

  // Compiling takes a while. Asking for the result straight away would freeze
  // the page, so the browser works on it in the background while we wait.
  let parallel: KHR_parallel_shader_compile | null = null;
  const compile = (): WebGLProgram | null => {
    parallel = gl.getExtension('KHR_parallel_shader_compile');
    const program = gl.createProgram();
    if (!program) return null;
    const sources = [
      [gl.VERTEX_SHADER, vertexShader],
      [gl.FRAGMENT_SHADER, fragmentShader],
    ] as const;
    for (const [type, source] of sources) {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    return program;
  };
  const compiled = (program: WebGLProgram) =>
    !parallel || Boolean(gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR));

  const createGpu = (program: WebGLProgram): Gpu | null => {
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      if (!gl.isContextLost()) {
        const logs = (gl.getAttachedShaders(program) ?? []).map((shader) => gl.getShaderInfoLog(shader));
        console.error(gl.getProgramInfoLog(program), ...logs);
      }
      return null;
    }
    gl.useProgram(program);
    const uniforms = Object.fromEntries(
      UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]),
    ) as Gpu['uniforms'];

    const random = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, random);
    gl.bufferData(gl.ARRAY_BUFFER, randomData, gl.STATIC_DRAW);
    for (let i = 0; i < 7; i++) gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(6, 4, gl.UNSIGNED_BYTE, true, 0, 0);

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    // The swirl spins around its own axis, which its pose has tilted.
    const [cp, sp, cr, sr] = [Math.cos(0.92), Math.sin(0.92), Math.cos(-0.28), Math.sin(-0.28)];
    gl.uniform3f(uniforms.uSpinAxis, -cp * sr, cp * cr, sp);
    // Slabs slide along their own x axis, towards the reader.
    const slide = -0.5;
    gl.uniform3f(
      uniforms.uSlide,
      Math.cos(STACK_YAW) * slide,
      Math.sin(STACK_YAW) * Math.sin(STACK_PITCH) * slide,
      -Math.sin(STACK_YAW) * Math.cos(STACK_PITCH) * slide,
    );
    return { uniforms, random, buffers: new Map() };
  };

  let gpu: Gpu | null = null;
  let pending = compile();
  if (!pending) return null;

  const upload = (id: ShapeId, data: ArrayBuffer) => {
    if (!gpu) return;
    const buffer = gl.createBuffer();
    if (!buffer) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gpu.buffers.set(id, buffer);
  };

  /* --------------------------------- Shapes -------------------------------- */

  const requested = new Set<ShapeId>();
  const receive = (id: ShapeId, data: ArrayBuffer) => {
    if (shapeData.has(id)) return;
    shapeData.set(id, data);
    upload(id, data);
    wake();
  };
  const buildHere = (id: ShapeId) => window.setTimeout(() => receive(id, buildShape(id, count)), 0);

  let worker: Worker | null = null;
  try {
    worker = new Worker(new URL('./shapes.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<{ id: ShapeId; data: ArrayBuffer }>) =>
      receive(event.data.id, event.data.data);
    worker.onerror = () => {
      worker?.terminate();
      worker = null;
      requested.forEach((id) => {
        if (!shapeData.has(id)) buildHere(id);
      });
    };
  } catch {
    worker = null;
  }

  const request = (id: ShapeId) => {
    if (requested.has(id)) return;
    requested.add(id);
    if (worker) worker.postMessage({ id, count });
    else buildHere(id);
  };
  const ready = (id: ShapeId) => gpu !== null && gpu.buffers.has(id);

  /* --------------------------------- Layout -------------------------------- */

  let measured: Measured[] = [];
  let covers: [top: number, bottom: number][] = []; // stretches where nothing of the canvas shows
  let dirty = true;
  let viewWidth = window.innerWidth;
  let viewHeight = window.innerHeight;
  let canvasWidth = canvas.clientWidth;
  let canvasHeight = canvas.clientHeight;
  const sideBySide = window.matchMedia(SIDE_BY_SIDE);
  let narrow = !sideBySide.matches;

  // Layout is read here only, never while scrolling.
  const measure = () => {
    dirty = false;
    viewWidth = document.documentElement.clientWidth;
    viewHeight = window.innerHeight;
    canvasWidth = canvas.clientWidth;
    canvasHeight = canvas.clientHeight;
    narrow = !sideBySide.matches;
    const scroll = window.scrollY;
    measured = [...stage.stops.values()]
      .map((stop) => {
        const rect = stop.el.getBoundingClientRect();
        const room = stop.config.fit === 'view' ? findRoom(stop.el, narrow) : null;
        return {
          stop,
          centre: rect.top + scroll + rect.height / 2,
          middle: rect.left + rect.width / 2,
          width: rect.width,
          height: rect.height,
          hold: stop.config.fit === 'view' && room?.frame !== 0 ? Math.max(0, (rect.height - viewHeight) / 2) : 0,
          room,
        };
      })
      .sort((a, b) => a.centre - b.centre);
    covers = [];
    [...document.querySelectorAll('.tone.above')]
      .map((el) => el.getBoundingClientRect())
      .sort((a, b) => a.top - b.top)
      .forEach((rect) => {
        const last = covers[covers.length - 1];
        const [top, bottom] = [rect.top + scroll, rect.bottom + scroll];
        if (last && top <= last[1] + 1) last[1] = Math.max(last[1], bottom);
        else covers.push([top, bottom]);
      });
    // Shapes nearest to the visitor are built first.
    const eye = scroll + viewHeight / 2;
    [...measured]
      .sort((a, b) => Math.abs(a.centre - eye) - Math.abs(b.centre - eye))
      .forEach((m) => [m.stop.config.shape, ...(m.stop.config.also ?? [])].forEach(request));
  };

  const place = (m: Measured) => {
    const { config } = m.stop;
    const spot = narrow ? config.narrow : config.wide;
    if (config.fit === 'box') {
      return { x: m.middle - viewWidth / 2, y: 0, radius: spot.size * Math.min(m.width, m.height) };
    }
    const span = narrow ? Math.min(viewWidth, viewHeight * 0.62) : Math.min(viewHeight, viewWidth * 0.62);
    if (m.room) {
      const { from, to, frame, open } = m.room;
      const [up, down] = reaches[config.shape];
      const free = Math.max(120, to - from);
      // With nothing underneath, a shape may run off the bottom a little.
      const size = Math.min(spot.size * span, (free * (open ? 1.16 : 1)) / (up + down));
      const slack = Math.max(0, free - size * (up + down));
      const centre = from + slack / 2 + size * up;
      return { x: spot.x * viewWidth, y: (frame ? viewHeight : m.height) / 2 - centre, radius: size };
    }
    if (!narrow && viewHeight <= 540) {
      // Hardly any height: shapes that sit above their text move beside it.
      const centred = Math.abs(spot.x) < 0.1;
      const size = centred ? spot.size * 0.66 : spot.size * 0.9;
      return { x: (centred ? 0.25 : spot.x) * viewWidth, y: (centred ? 0 : spot.y) * viewHeight - 24, radius: size * span };
    }
    return { x: spot.x * viewWidth, y: spot.y * viewHeight, radius: spot.size * span };
  };

  const single = (m: Measured, eye: number): Target => {
    const { shape, focus } = m.stop.config;
    const distance = m.centre - eye;
    const offset = Math.sign(distance) * Math.max(0, Math.abs(distance) - m.hold);
    return { a: shape, b: shape, mix: 0, offset, focus, ...place(m) };
  };

  const resolve = (): Target | null => {
    if (!measured.length) return null;
    const eye = window.scrollY + viewHeight / 2;
    let i = -1;
    while (i + 1 < measured.length && measured[i + 1].centre <= eye) i++;
    if (i < 0) return single(measured[0], eye);
    const here = measured[i];
    const next = measured[i + 1];
    if (!next) return single(here, eye);
    const along = (eye - here.centre) / Math.max(1, next.centre - here.centre);
    if (here.stop.config.group !== next.stop.config.group) return single(along < 0.5 ? here : next, eye);

    const mix = ease(0.26, 0.74, along);
    const [p, q] = [place(here), place(next)];
    return {
      a: here.stop.config.shape,
      b: next.stop.config.shape,
      mix,
      offset: 0,
      x: lerp(p.x, q.x, mix),
      y: lerp(p.y, q.y, mix),
      radius: lerp(p.radius, q.radius, mix),
      focus: lerp(here.stop.config.focus, next.stop.config.focus, mix),
    };
  };

  /* ---------------------------------- State --------------------------------- */

  let shapeA: ShapeId | null = null;
  let shapeB: ShapeId | null = null;
  let boundA: ShapeId | null = null;
  let boundB: ShapeId | null = null;
  const morph: Spring = { value: 0, velocity: 0 };
  let travel: { to: 0 | 1; time: number } | null = null;

  const x: Spring = { value: 0, velocity: 0 };
  const y: Spring = { value: 0, velocity: 0 };
  const radius: Spring = { value: 0, velocity: 0 };
  const focus: Spring = { value: -1, velocity: 0 };
  const presence: Spring = { value: 0, velocity: 0 };
  const carry: Spring = { value: 0, velocity: 0 }; // keeps the shape in place when the page changes
  const turnX: Spring = { value: 0, velocity: 0 };
  const turnY: Spring = { value: 0, velocity: 0 };
  const push: Spring = { value: 0, velocity: 0 };
  const lean: Spring = { value: 0, velocity: 0 }; // tips with the speed of scrolling
  const lookX: Spring = { value: 0, velocity: 0 };
  const lookY: Spring = { value: 0, velocity: 0 };
  const pupil: Spring = { value: 0.14, velocity: 0 };
  const glance = { x: 0, y: 0, until: 0 };
  const ripple = { x: 0, y: 0, at: -9 };
  let lastScroll = window.scrollY;
  let intro = 0;
  let lastY = 0;
  let version = stage.getVersion();
  let settleUntil = 0;

  const pointer = { x: 0, y: 0, active: false, movedAt: 0 };

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let still = motion.matches;

  const startTravel = (from: ShapeId, to: ShapeId, time: number) => {
    shapeA = from;
    shapeB = to;
    morph.value = 0;
    morph.velocity = 0;
    travel = { to: 1, time };
  };

  /** Moves the visible pair of shapes towards the wanted pair, without jumps. */
  const advanceMorph = (target: Target, dt: number) => {
    let { a, b, mix } = target;
    if (!ready(a) && !ready(b)) return;
    // Better to hold the current shape for a moment than to show the wrong one.
    if (shown && shapeA !== null && !ready(mix < 0.5 ? a : b)) return;
    if (!ready(a)) [a, mix] = [b, 0];
    if (!ready(b)) [b, mix] = [a, 0];
    if (a === b) mix = 0;

    if (still) {
      shapeA = shapeB = mix < 0.5 ? a : b;
      morph.value = morph.velocity = 0;
      travel = null;
      return;
    }
    if (!shown || shapeA === null || shapeB === null) {
      // Nothing is on screen, so there is nothing to animate from.
      shapeA = a;
      shapeB = b;
      morph.value = mix;
      morph.velocity = 0;
      travel = null;
      return;
    }

    if (travel) {
      const heading = travel.to === 1 ? shapeB : shapeA;
      const wanted = heading === a || heading === b;
      follow(morph, travel.to, wanted ? travel.time : Math.min(travel.time, 0.14), dt);
      if (Math.abs(morph.value - travel.to) > EPSILON) return;
      morph.value = travel.to;
      morph.velocity = 0;
      travel = null;
    }

    if (shapeA === b && shapeB === a && a !== b) {
      [shapeA, shapeB] = [a, b];
      morph.value = 1 - morph.value;
      morph.velocity = -morph.velocity;
    }

    if (shapeA !== a || shapeB !== b) {
      const settled = morph.value < EPSILON ? shapeA : morph.value > 1 - EPSILON ? shapeB : null;
      if (settled === null) {
        const aFits = shapeA === a || shapeA === b;
        const bFits = shapeB === a || shapeB === b;
        const to = aFits === bFits ? (morph.value < 0.5 ? 0 : 1) : aFits ? 0 : 1;
        travel = { to, time: 0.16 };
        follow(morph, to, 0.16, dt);
        return;
      }
      if (settled === a || settled === b) {
        shapeA = a;
        shapeB = b;
        morph.value = settled === a ? 0 : 1;
        morph.velocity = 0;
      } else {
        startTravel(settled, mix < 0.5 ? a : b, 0.4);
        follow(morph, 1, 0.4, dt);
        return;
      }
    }

    follow(morph, mix, 0.11, dt);
    morph.value = Math.min(1, Math.max(0, morph.value));
    if (Math.abs(morph.value - mix) < EPSILON * 0.5) morph.value = mix;
  };

  /* -------------------------------- Quality -------------------------------- */

  // If a device cannot keep up, lower the resolution first, then the grain count.
  const levels = [
    { scale: 1, share: 1 },
    { scale: 0.8, share: 0.85 },
    { scale: 0.66, share: 0.65 },
    { scale: 0.5, share: 0.45 },
  ];
  let level = 0;
  let frames = 0;
  let elapsed = 0;

  let slowBefore = 0; // average frame time before the last cut in detail, until it is judged
  let patience = 0; // how many more readings to wait before cutting detail again
  const watchSpeed = (delta: number) => {
    // Ignore page load, and pauses while the tab was in the background.
    if (intro < 1 || delta > 120) return;
    frames++;
    elapsed += delta;
    if (frames < 50) return;
    const average = elapsed / frames;
    frames = 0;
    elapsed = 0;
    if (slowBefore && average > 21 && average > slowBefore * 0.9) {
      // Drawing less didn't help, so the drawing isn't what is slow. Give the detail back.
      level--;
      slowBefore = 0;
      patience = 20;
      resize();
      return;
    }
    slowBefore = 0;
    if (patience > 0) {
      patience--;
      return;
    }
    if (average > 21 && level < levels.length - 1) {
      slowBefore = average;
      level++;
      resize();
    }
  };

  let ratio = 1;
  const resize = () => {
    const cap = phone ? 2 : 1.5;
    ratio = Math.min(window.devicePixelRatio || 1, cap) * levels[level].scale;
    canvasWidth = canvas.clientWidth;
    canvasHeight = canvas.clientHeight;
    const width = Math.max(1, Math.round(canvasWidth * ratio));
    const height = Math.max(1, Math.round(canvasHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
  };

  /* ---------------------------------- Draw ---------------------------------- */

  const bindShape = (id: ShapeId, first: number) => {
    const buffer = gpu?.buffers.get(id);
    if (!buffer) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.vertexAttribPointer(first, 3, gl.FLOAT, false, STRIDE, 0);
    gl.vertexAttribPointer(first + 1, 3, gl.BYTE, true, STRIDE, 12);
    gl.vertexAttribPointer(first + 2, 1, gl.UNSIGNED_BYTE, false, STRIDE, 15);
  };

  /** Yaw first, then pitch, written column by column. */
  const rotate = (out: Float32Array, yaw: number, pitch: number) => {
    const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    out.set([cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy]);
    return out;
  };
  const setSignal = (location: WebGLUniformLocation | null, id: ShapeId) => {
    const source = signals[id];
    if (source) gl.uniform4f(location, ...source.from, source.tone);
    else gl.uniform4f(location, 0, 0, 0, -9);
  };

  const turn = new Float32Array(9);
  const look = new Float32Array(9);
  const draw = (time: number, centreY: number) => {
    if (!gpu || !shapeA || !shapeB) return;
    const u = gpu.uniforms;
    if (boundA !== shapeA) {
      bindShape(shapeA, 0);
      gl.uniform3fv(u.uPaletteA, paletteData(shapeA));
      gl.uniform4fv(u.uFxA, effects[shapeA]);
      setSignal(u.uSignalA, shapeA);
      boundA = shapeA;
    }
    if (boundB !== shapeB) {
      bindShape(shapeB, 3);
      gl.uniform3fv(u.uPaletteB, paletteData(shapeB));
      gl.uniform4fv(u.uFxB, effects[shapeB]);
      setSignal(u.uSignalB, shapeB);
      boundB = shapeB;
    }

    const yaw = (still ? 0 : Math.sin(time * 0.36) * 0.2) + turnX.value * 0.32;
    const pitch = (still ? 0 : Math.sin(time * 0.27) * 0.05) + turnY.value * 0.18 + lean.value;

    const share = levels[level].share;
    gl.uniform2f(u.uView, canvas.width, canvas.height);
    gl.uniform2f(u.uCentre, x.value * ratio, centreY * ratio);
    gl.uniform1f(u.uRadius, radius.value * ratio);
    const grain = lerp(grains[shapeA], grains[shapeB], morph.value);
    gl.uniform1f(u.uGrain, (baseGrain * grain) / Math.sqrt(share));
    gl.uniform1f(u.uMix, morph.value);
    gl.uniform1f(u.uIntro, intro);
    gl.uniform1f(u.uPresence, presence.value);
    gl.uniform1f(u.uTime, still ? 4 : time);
    gl.uniformMatrix3fv(u.uTurn, false, rotate(turn, yaw, pitch));
    gl.uniformMatrix3fv(u.uLook, false, rotate(look, lookX.value, lookY.value));
    gl.uniform1f(u.uPupil, pupil.value);
    gl.uniform1f(u.uTop, MENU_HEIGHT * ratio);
    gl.uniform2f(
      u.uPointer,
      (pointer.x - canvasWidth / 2) * ratio,
      (canvasHeight / 2 - pointer.y) * ratio,
    );
    gl.uniform3f(
      u.uRipple,
      (ripple.x - canvasWidth / 2) * ratio,
      (canvasHeight / 2 - ripple.y) * ratio,
      still ? 9 : Math.min(9, time - ripple.at),
    );
    gl.uniform1f(u.uPush, push.value);
    gl.uniform2f(u.uKind, kinds[shapeA] ?? 0, kinds[shapeB] ?? 0);
    gl.uniform1f(u.uFocus, focus.value);

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, Math.floor(count * share));
  };

  let frame = 0;
  let previous = 0;
  let clock = 0;
  let shown = false;

  const show = (value: boolean) => {
    if (shown === value) return;
    shown = value;
    canvas.style.visibility = value ? 'visible' : 'hidden';
  };

  /** The eye follows the pointer. Left alone, it glances around by itself. */
  const lookAround = (now: number, dt: number) => {
    const watching = pointer.active && now - pointer.movedAt < 2600;
    if (watching) {
      const dx = (pointer.x - viewWidth / 2 - x.value) / (viewWidth * 0.5);
      const dy = (pointer.y - viewHeight / 2 + lastY) / (viewHeight * 0.5);
      glance.x = Math.max(-1, Math.min(1, dx)) * 0.52;
      glance.y = Math.max(-1, Math.min(1, dy)) * 0.4;
      glance.until = now + 700;
    } else if (now > glance.until) {
      const atVisitor = Math.random() < 0.4;
      glance.x = atVisitor ? 0 : (Math.random() * 2 - 1) * 0.42;
      glance.y = atVisitor ? 0 : (Math.random() * 2 - 1) * 0.28;
      glance.until = now + 700 + Math.random() * 1900;
    }
    const speed = watching ? 0.13 : 0.075;
    follow(lookX, glance.x, speed, dt);
    follow(lookY, glance.y, speed, dt);
    const near = pointer.active
      ? Math.max(0, 1 - Math.hypot(pointer.x - viewWidth / 2 - x.value, pointer.y - viewHeight / 2 + lastY) / (radius.value * 1.4 + 1))
      : 0;
    const startled = Math.exp(-(clock - ripple.at) * 1.6);
    follow(pupil, 0.018 * Math.sin(clock * 0.9) + near * 0.08 - startled * 0.15, 0.16, dt);
  };

  const tick = (now: number) => {
    frame = 0;
    if (!gpu) {
      if (dirty) measure(); // shapes are being built in the meantime
      if (!pending) return;
      if (!compiled(pending)) {
        wake();
        return;
      }
      gpu = createGpu(pending);
      pending = null;
      if (!gpu) {
        if (!gl.isContextLost()) onFail();
        return;
      }
      shapeData.forEach((data, id) => upload(id, data));
    }
    const delta = previous ? now - previous : 16;
    previous = now;
    const dt = Math.min(delta, 50) / 1000;
    clock += dt;

    const pageChanged = version !== stage.getVersion();
    if (dirty || pageChanged) measure();
    const scroll = window.scrollY;
    if (covers.some(([top, bottom]) => top <= scroll + 1 && bottom >= scroll + viewHeight - 1)) {
      // Fully hidden behind a section: rest until the page moves again.
      version = stage.getVersion();
      lastScroll = scroll;
      show(false);
      previous = frames = elapsed = 0;
      return;
    }
    const speed = pageChanged ? 0 : (scroll - lastScroll) / Math.max(dt, 0.008);
    lastScroll = scroll;
    follow(lean, Math.max(-1, Math.min(1, speed / 4500)) * 0.24, 0.16, dt);
    const target = resolve();

    if (target) {
      if (pageChanged) {
        version = stage.getVersion();
        if (shown) carry.value = lastY - (target.y - target.offset);
        carry.velocity = 0;
        y.value = target.y;
        y.velocity = 0;
        settleUntil = now + 900;
      }
      const first = shapeA === null || !shown;
      advanceMorph(target, dt);
      if (first || still) {
        x.value = target.x;
        y.value = target.y;
        radius.value = target.radius;
        focus.value = target.focus;
        x.velocity = y.velocity = radius.velocity = focus.velocity = 0;
        carry.value = carry.velocity = 0;
      } else {
        const time = now < settleUntil ? 0.3 : 0.1;
        follow(x, target.x, time, dt);
        follow(y, target.y, time, dt);
        follow(radius, target.radius, time, dt);
        follow(focus, target.focus, 0.1, dt);
        follow(carry, 0, 0.3, dt);
      }
      lastY = y.value - target.offset + carry.value;
    }

    // Canvas and window heights differ while a phone's address bar is showing.
    const centreY = lastY + (canvasHeight - viewHeight) / 2;
    const reach = radius.value * 1.6;
    const inView = target !== null && shapeA !== null && Math.abs(lastY) - reach < viewHeight / 2;

    if (still) presence.value = inView ? 1 : 0;
    else follow(presence, inView ? 1 : 0, inView ? 0.16 : 0.08, dt);
    const visible = shapeA !== null && (inView || (target === null && presence.value > 0.02));
    show(visible);
    if (!visible) {
      previous = 0;
      frames = elapsed = 0;
      return; // sleep until something calls wake()
    }

    if (intro < 1) intro = still ? 1 : Math.min(1, intro + dt / 1.9);
    follow(turnX, pointer.active ? (pointer.x / viewWidth) * 2 - 1 : 0, 0.35, dt);
    follow(turnY, pointer.active ? (pointer.y / viewHeight) * 2 - 1 : 0, 0.35, dt);
    follow(push, pointer.active && !still ? 1 : 0, 0.25, dt);
    if (still) lookX.value = lookY.value = pupil.value = lean.value = 0;
    else lookAround(now, dt);

    draw(clock, centreY);
    if (still) {
      previous = 0;
      return;
    }
    watchSpeed(delta);
    frame = requestAnimationFrame(tick);
  };

  function wake() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  /* --------------------------------- Events --------------------------------- */

  const onResize = () => {
    dirty = true;
    resize();
    wake();
  };
  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
    pointer.movedAt = performance.now();
  };
  const onPointerDown = (event: PointerEvent) => {
    ripple.x = event.clientX;
    ripple.y = event.clientY;
    ripple.at = clock;
  };
  const onPointerLeave = () => {
    pointer.active = false;
  };
  const onMotionChange = () => {
    still = motion.matches;
    wake();
  };
  const onLost = (event: Event) => {
    event.preventDefault();
    gpu = pending = null;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    show(false);
  };
  const onRestored = () => {
    pending = compile();
    boundA = boundB = null;
    canvas.width = canvas.height = 1;
    resize();
    wake();
  };
  const onStage = () => {
    dirty = true;
    wake();
  };

  const layout = new ResizeObserver(() => {
    dirty = true;
    wake();
  });
  layout.observe(document.body);

  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  document.documentElement.addEventListener('pointerleave', onPointerLeave);
  motion.addEventListener('change', onMotionChange);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  const unsubscribe = stage.subscribe(onStage);

  resize();
  wake();

  return () => {
    if (frame) cancelAnimationFrame(frame);
    layout.disconnect();
    unsubscribe();
    window.removeEventListener('scroll', wake);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerdown', onPointerDown);
    document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    motion.removeEventListener('change', onMotionChange);
    canvas.removeEventListener('webglcontextlost', onLost);
    canvas.removeEventListener('webglcontextrestored', onRestored);
    worker?.terminate();
    gpu?.buffers.forEach((buffer) => gl.deleteBuffer(buffer));
    gl.deleteBuffer(gpu?.random ?? null);
    gpu = pending = null;
  };
};
