/**
 * The opening: two sheets of gold in the dark, swaying slowly. Scrolling draws
 * them up until they fill the screen. Drawn every frame, with no picture.
 */

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uView, uPointer;
uniform float uTime, uGold, uFlat;
out vec4 color;

const vec3 BRAND = vec3(0.9647, 0.6902, 0.1176);

// Where the edge of each sheet runs: one long S that sways a little.
float edge(float x, float i, float wide) {
  float sway = 0.30 * sin(uTime * 0.17 + i * 1.4);
  return -0.60 + i * 0.105 + uGold * (1.98 - i * 0.12)
    + (0.105 - i * 0.03) * sin((x - 0.25 * wide) * (3.3 - i * 0.9) + i * 0.75 + sway);
}

void main() {
  float unit = min(uView.y, uView.x * 1.1);
  vec2 at = (gl_FragCoord.xy - 0.5 * uView) / unit;
  vec2 p = vec2(at.x * 0.9 + at.y * 0.435, at.y * 0.9 - at.x * 0.435);
  // The light comes from the right and leans a little towards the pointer.
  float light = smoothstep(-0.7, 0.75, at.x * unit / uView.x * 1.6 - uPointer.x * 0.22);
  // Red warms first and blue last, the way metal heats up.
  vec3 lit = pow(vec3(smoothstep(0.0, 0.24, uGold)), vec3(0.9, 1.15, 1.6));

  vec3 c = vec3(0.0);
  float open = 1.0;
  float shade = 1.0;
  for (int k = 0; k < 2; k++) {
    float i = float(k);
    float here = edge(p.x, i, uView.x / unit);
    float lean = (edge(p.x + 0.01, i, uView.x / unit) - here) / 0.01;
    float d = (here - p.y) / sqrt(1.0 + lean * lean);
    float deep = max(d, 0.0);

    // The sheet rolls over at its edge: bright at once, then a long, even fall.
    float roll = smoothstep(0.0, 0.012, deep) * exp(-max(deep - 0.012, 0.0) * 24.0) + 0.20 * exp(-pow((deep - 0.17) / 0.07, 2.0));
    float fall = exp(-deep * 3.6);
    float back = 1.0 - i * 0.62;
    vec3 dark = vec3(0.34, 0.205, 0.07) * fall * light * 0.40 * back
      + vec3(1.0, 0.745, 0.37) * roll * light * light * 0.80 * back;
    vec3 gold = mix(vec3(0.90, 0.615, 0.10), vec3(0.972, 0.715, 0.18), fall)
      + vec3(0.03, 0.14, 0.24) * roll * (0.4 + 0.6 * light);

    float cover = smoothstep(-0.75, 0.75, d * unit);
    c += open * cover * mix(dark, gold, lit) * shade;
    open *= 1.0 - cover;
    // The front sheet throws a soft shadow on the one behind.
    shade = 1.0 - (0.95 - 0.45 * lit.r) * exp(-max(-d, 0.0) * 11.0);
  }
  c = mix(c, BRAND, smoothstep(0.1, 1.0, uFlat));
  // A trace of grain, so the long shadows have no steps in them.
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 190.0 * (1.0 - uFlat);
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
  /** The gold has reached the menu, or has sunk below it again. */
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
  let [width, height, travel, menu] = [1, 1, 0, 1];
  let [frame, previous, clock, quality] = [0, 0, 0, 1];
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
    // How far the gold must rise to touch the menu; follows edge() in the drawing.
    const unit = Math.min(height, width * 1.1);
    menu = (0.56 + (0.45 * height - 0.2175 * width) / unit) / 1.98;
    const ratio = Math.min(window.devicePixelRatio || 1, 2) * quality;
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const draw = () => {
    const progress = travel > height * 0.5 ? clamp(window.scrollY / travel) : 0;
    const flat = smooth(0.42, 0.74, progress);
    const risen = smooth(0, 0.5, progress);
    gl.uniform2f(places.uView, canvas.width, canvas.height);
    gl.uniform2f(places.uPointer, follow.x, follow.y);
    gl.uniform1f(places.uTime, clock);
    gl.uniform1f(places.uGold, risen);
    gl.uniform1f(places.uFlat, flat);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (risen > menu !== isGold) {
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
    follow.x += (pointer.x - follow.x) * ease;
    follow.y += (pointer.y - follow.y) * ease;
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
      ['uView', 'uPointer', 'uTime', 'uGold', 'uFlat'].map((name) => [name, gl.getUniformLocation(program, name)]),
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
