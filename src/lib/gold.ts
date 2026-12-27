/**
 * The opening surface: dark liquid metal that answers the pointer and turns to
 * gold as the page is scrolled. Drawn from scratch every frame, with no picture.
 */

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uView, uPointer, uPush;
uniform float uTime, uGold, uFlat;
out vec4 color;

// Slow folds, each bending the next.
float surface(vec2 p) {
  float t = uTime;
  p += 0.55 * sin(p.yx * vec2(1.1, 1.4) + vec2(t * 0.31, -t * 0.23) + vec2(0.4, 2.1));
  p += 0.36 * sin(p.yx * vec2(2.1, 1.7) + vec2(-t * 0.27, t * 0.19) + vec2(3.7, 1.2));
  p += 0.17 * sin(p.yx * vec2(3.6, 3.1) + vec2(t * 0.22, t * 0.29) + vec2(1.9, 5.3));
  return 0.5 * sin(p.x * 1.5 + p.y * 2.3) + 0.24 * sin(p.x * 2.9 - p.y * 1.6 + 1.0);
}

float band(float x, float at, float width) {
  float d = (x - at) / width;
  return exp(-d * d);
}

void main() {
  vec2 at = (gl_FragCoord.xy - 0.5 * uView) / min(uView.y, uView.x * 1.1);
  vec2 p = at * 1.55 + vec2(1.3, 0.2);
  vec2 away = at - uPointer;
  p -= uPush * 0.9 * exp(-dot(away, away) * 7.0);

  const vec2 e = vec2(0.012, 0.0);
  float h = surface(p);
  vec2 slope = vec2(surface(p + e.xy) - h, surface(p + e.yx) - h) / e.x;
  vec3 n = normalize(vec3(-slope * 0.62 * (1.0 - uFlat), 1.0));

  // What the metal reflects: a dark studio with a row of tall, soft lamps.
  float across = dot(n.xy, normalize(vec2(0.55, 0.84)));
  float along = dot(n.xy, normalize(vec2(0.84, -0.55)));
  float lamps = 0.5 + 0.5 * sin(across * 6.2 + along * 1.4 + h * 2.4 + 0.5);
  float line = pow(lamps, 14.0);
  float glow = pow(lamps, 3.5);
  float facing = n.z * n.z;

  vec3 dark = vec3(0.004) + vec3(0.17, 0.138, 0.098) * glow * (1.0 - facing * 0.75);
  dark += mix(vec3(0.95, 0.60, 0.17), vec3(1.0, 0.88, 0.66), line) * line * (0.12 + 0.78 * smoothstep(0.1, 0.8, along + 0.35));

  vec3 gold = mix(vec3(0.44, 0.25, 0.035), vec3(0.88, 0.60, 0.13), smoothstep(0.0, 0.5, lamps));
  gold = mix(gold, vec3(0.985, 0.80, 0.40), smoothstep(0.45, 0.9, lamps));
  gold += vec3(0.25, 0.23, 0.2) * line;
  gold *= 0.86 + 0.14 * facing;

  // The change starts at one side and spreads along the folds.
  float reach = uGold * 3.2 - 1.1 - (at.x * 0.55 - at.y * 0.35 + h * 0.5);
  float turned = smoothstep(-0.25, 0.35, reach);
  vec3 c = mix(dark, gold, turned);
  c += vec3(1.0, 0.66, 0.2) * band(reach, 0.0, 0.16) * 0.3 * step(0.001, uGold) * (1.0 - uFlat);
  c = mix(c, vec3(0.9647, 0.6902, 0.1176), smoothstep(0.35, 1.0, uFlat));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 200.0 * (1.0 - uFlat);
  color = vec4(c, 1.0);
}`;

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smooth = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

type Parts = {
  section: HTMLElement;
  canvas: HTMLCanvasElement;
  onReady: () => void;
  /** The surface has become gold, or has gone back to dark metal. */
  onGold: (gold: boolean) => void;
};

/** Returns a function that stops it. Without WebGL the page keeps its plain black background. */
export const startGold = ({ section, canvas, onReady, onGold }: Parts) => {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
  const program = gl?.createProgram();
  if (!gl || !program) return () => {};
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return () => {};
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  // Many browsers can prepare the drawing on the side; asking too early would hold the page up.
  const aside = gl.getExtension('KHR_parallel_shader_compile');

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointer = { x: 0, y: 0 };
  const follow = { x: 0, y: 0 };
  const push = { x: 0, y: 0 };
  let [width, height, travel] = [1, 1, 0];
  let [frame, previous, clock, quality] = [0, 0, 14, 1];
  let [slow, counted] = [0, 0];
  let isGold = false;
  let stopped = false;
  let waiting = 0;
  let places: Record<string, WebGLUniformLocation | null> = {};
  let visible = false;

  const measure = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    travel = section.offsetHeight - height;
    // The folds are soft, so fewer pixels than the screen has look the same.
    const ratio = Math.min(window.devicePixelRatio || 1, 1.25) * 0.8 * quality;
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const draw = () => {
    const progress = travel > height * 0.5 ? clamp(window.scrollY / travel) : 0;
    const flat = smooth(0.42, 0.74, progress);
    gl.uniform2f(places.uView, canvas.width, canvas.height);
    gl.uniform2f(places.uPointer, follow.x, follow.y);
    gl.uniform2f(places.uPush, push.x, push.y);
    gl.uniform1f(places.uTime, clock);
    gl.uniform1f(places.uGold, smooth(0, 0.5, progress));
    gl.uniform1f(places.uFlat, flat);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (progress > 0.22 !== isGold) {
      isGold = !isGold;
      onGold(isGold);
    }
  };

  const tick = (now: number) => {
    frame = 0;
    if (!visible) return;
    const delta = previous ? now - previous : 16;
    previous = now;
    const dt = Math.min(delta, 50) / 1000;
    clock += dt;
    const ease = 1 - Math.exp(-dt * 4);
    const [dx, dy] = [(pointer.x - follow.x) * ease, (pointer.y - follow.y) * ease];
    follow.x += dx;
    follow.y += dy;
    // The metal is dragged along with the pointer, then settles.
    const settle = Math.exp(-dt * 1.6);
    push.x = clamp((push.x + dx * 0.9) * settle, -0.5, 0.5);
    push.y = clamp((push.y + dy * 0.9) * settle, -0.5, 0.5);
    draw();
    // A slower device gets a slightly softer picture instead of a slower one.
    if (delta < 120) {
      slow += delta;
      if (++counted === 60) {
        if (slow / counted > 21 && quality > 0.45) {
          quality *= 0.8;
          measure();
        }
        slow = counted = 0;
      }
    }
    frame = requestAnimationFrame(tick);
  };

  const onPointer = (event: PointerEvent) => {
    const unit = Math.min(height, width * 1.1);
    pointer.x = (event.clientX - width / 2) / unit;
    pointer.y = (height / 2 - event.clientY) / unit;
  };
  const onScroll = () => {
    if (still && visible) draw();
  };
  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    previous = 0;
    if (visible && !still && !frame) frame = requestAnimationFrame(tick);
  });
  const resizer = new ResizeObserver(() => {
    measure();
    draw();
  });

  const begin = () => {
    if (stopped) return;
    if (aside && !gl.getProgramParameter(program, aside.COMPLETION_STATUS_KHR)) {
      waiting = window.setTimeout(begin, 40);
      return;
    }
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    places = Object.fromEntries(
      ['uView', 'uPointer', 'uPush', 'uTime', 'uGold', 'uFlat'].map((name) => [name, gl.getUniformLocation(program, name)]),
    );
    measure();
    draw();
    onReady();
    watcher.observe(section);
    resizer.observe(canvas);
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
  };
  begin();

  return () => {
    stopped = true;
    window.clearTimeout(waiting);
    cancelAnimationFrame(frame);
    visible = false;
    watcher.disconnect();
    resizer.disconnect();
    window.removeEventListener('pointermove', onPointer);
    window.removeEventListener('scroll', onScroll);
  };
};
