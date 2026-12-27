/**
 * Brings one photograph to life. A map of the robot's shape lets its head turn
 * and lets a light move over it; scrolling flies through the visor to India.
 */

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uRobot, uShape, uEarth;
uniform vec2 uView, uLook, uLight;
uniform vec4 uPlate, uGlobe;
uniform float uDive, uZoom, uAfter, uDim, uTime, uWake, uEarthOn;
out vec4 color;

const vec2 VISOR = vec2(0.628, 0.338);

vec3 shape(vec2 p) { return texture(uShape, vec2(p.x, p.y * 0.5)).rgb; }
vec3 parts(vec2 p) { return texture(uShape, vec2(p.x, clamp(p.y, 0.002, 0.998) * 0.5 + 0.5)).rgb; }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

// Dust drifting through the light.
float dust(vec2 p, float size, float seed) {
  vec2 cell = floor(p), at = fract(p) - 0.5;
  float a = hash(cell + seed), b = hash(cell + seed + 7.3);
  vec2 off = 0.3 * vec2(sin(uTime * (0.2 + a * 0.3) + a * 40.0), cos(uTime * (0.16 + b * 0.3) + b * 40.0));
  return smoothstep(size, 0.0, length(at - off)) * step(0.62, a) * (0.5 + 0.5 * sin(uTime * 0.7 + b * 30.0));
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uView.y - gl_FragCoord.y);
  vec2 rest = uPlate.xy + VISOR * uPlate.zw;
  vec2 centre = mix(rest, uView * 0.5, uDive);
  vec2 uv = VISOR + (px - centre) / (uPlate.zw * uZoom);

  // Points closer to us move further, so the head turns instead of sliding.
  vec2 look = uLook * (1.0 - uDive);
  vec2 q = uv;
  for (int i = 0; i < 4; i++) q = uv - look * vec2(0.034, 0.03) * shape(q).b;

  float inside = step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 0.995);
  vec3 s = shape(q);
  vec3 part = parts(q) * inside;
  float visor = smoothstep(0.35, 0.65, part.r), head = part.b;
  // The shoulders melt into the dark instead of ending at the photograph's edge.
  float body = part.g * smoothstep(0.995, 0.88, q.y);
  vec3 photo = texture(uRobot, q).rgb * inside;

  vec2 slope = (s.rg * 2.0 - 1.0) + look * vec2(0.12, 0.1) * head;
  vec3 n = normalize(vec3(slope, sqrt(max(0.05, 1.0 - dot(slope, slope)))));
  vec3 light = normalize(vec3(uLight * vec2(1.25, 1.0) - vec2(0.0, 0.25), 0.72));
  float lit = max(dot(n, light), 0.0);
  float shine = pow(max(reflect(-light, n).z, 0.0), 22.0);
  float rim = pow(1.0 - n.z, 2.2) * smoothstep(0.1, -0.9, n.x);

  // Waking up: the visor first, then light travels across the helmet.
  float seen = smoothstep(0.0, 1.1, uWake);
  float front = (uWake - 0.7) * 0.75 - (q.x - 0.4) * 1.3;
  float bright = smoothstep(0.0, 0.55, front);
  float flare = smoothstep(0.0, 0.12, front) * smoothstep(0.42, 0.12, front);

  vec3 metal = photo * (0.3 + 1.15 * lit) + vec3(1.0, 0.66, 0.28) * shine * 0.3 * head;
  metal += photo * flare * 2.4 + vec3(1.0, 0.72, 0.4) * flare * 0.12 * head;
  metal = metal * bright + vec3(0.42, 0.56, 0.9) * rim * 0.32 * body * seen;

  // India by night: a curved reflection that opens into the real view.
  float open = smoothstep(0.02, 0.5, uDive);
  vec2 mirror = vec2(0.56, 0.44) + n.xy * vec2(0.3, 0.24) - look * 0.05 + vec2(sin(uTime * 0.09) * 0.05, 0.0);
  vec2 focus = uView * vec2(0.56, 0.72);
  vec2 window = ((px - focus) / (1.0 + uAfter * 0.45) + focus - uGlobe.xy) / uGlobe.zw;
  window.x += sin(uTime * 0.05) * 0.008;
  vec2 g = mix(mirror, window, open);
  vec3 earth = texture(uEarth, g).rgb * step(0.0, g.y) * uEarthOn;
  vec3 glass = photo * (0.1 + 0.26 * lit) * bright * (1.0 - open);
  glass += earth * mix(1.1, 1.0, open) * seen;
  glass += vec3(1.0, 0.9, 0.7) * shine * 0.28 * bright * (1.0 - open);

  // A little haze behind the robot, so the dark has depth.
  vec2 d = (uv - vec2(0.62, 0.42)) * vec2(1.55, 1.0);
  vec3 air = vec3(0.2, 0.125, 0.055) * exp(-dot(d, d) * 3.6) * smoothstep(0.6, 2.6, uWake) * (1.0 - uDive);
  float motes = dust(px / uView.y * 7.0 + vec2(uTime * 0.03, uTime * -0.05), 0.022, 1.0)
    + 0.45 * dust(px / uView.y * 3.2 + vec2(uTime * -0.02, uTime * -0.04) + look * 0.12, 0.05, 5.0);
  air += vec3(1.0, 0.78, 0.45) * motes * (0.12 + 2.2 * air.r) * smoothstep(1.2, 3.0, uWake) * (1.0 - open);

  vec3 c = mix(air, metal, body);
  c = mix(c, glass, visor);
  c *= uDim;
  c += (hash(px + fract(uTime)) - 0.5) / 160.0;
  color = vec4(c, 1.0);
}`;

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smooth = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

type Parts = {
  section: HTMLElement;
  canvas: HTMLCanvasElement;
  /** The plain photograph. Its place on the page decides where the robot stands. */
  photo: HTMLImageElement;
  onReady: () => void;
  onFail: () => void;
};

const load = async (src: string) => {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
};

export const startRobot = ({ section, canvas, photo, onReady, onFail }: Parts) => {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) {
    onFail();
    return () => {};
  }

  let stopped = false;
  let frame = 0;
  let visible = true;
  let uniforms: Record<string, WebGLUniformLocation | null> = {};
  let earthOn = 0;
  let earthReady = false;
  let clock = 0;
  let wake = 0;
  let previous = 0;
  let quality = 1;
  let [slow, counted] = [0, 0];
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointer = { x: 0, y: 0, at: -1e9 };
  const look = { x: 0, y: 0 };
  const light = { x: -0.6, y: -0.3 };
  const size = { width: 1, height: 1, ratio: 1, travel: 0, plate: [0, 0, 1, 1], globe: [0, 0, 1, 1], zoom: 5 };

  const fail = () => {
    stop();
    onFail();
  };

  const measure = () => {
    const stage = canvas.parentElement;
    if (!stage) return;
    size.width = stage.clientWidth;
    size.height = stage.clientHeight;
    size.ratio = Math.min(window.devicePixelRatio || 1, size.width < 900 ? 2 : 1.5) * quality;
    canvas.width = Math.round(size.width * size.ratio);
    canvas.height = Math.round(size.height * size.ratio);
    size.travel = section.offsetHeight - size.height;
    const [w, h] = [photo.offsetWidth, photo.offsetHeight];
    size.plate = [photo.offsetLeft, photo.offsetTop, w, h];
    // Far enough in for the visor to fill the whole screen.
    size.zoom = 1.12 * Math.max(size.width / (w * 0.236), size.height / (h * 0.205));
    const globe = Math.max(size.width * 1.1, size.height * 1.5);
    size.globe = [(size.width - globe) / 2, size.height * 0.59 - globe * 0.162, globe, (globe * 2) / 3];
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  /** Follows the pointer; left alone, it looks around the room by itself. */
  const attend = (dt: number) => {
    const alone = performance.now() - pointer.at > 3500;
    let [x, y] = [pointer.x, pointer.y];
    if (alone) {
      const turn = Math.floor(clock / 2.8);
      x = Math.sin(turn * 2.4) * 0.85;
      y = Math.sin(turn * 1.7 + 1) * 0.4;
    }
    const ease = 1 - Math.exp(-dt * (alone ? 2.6 : 5.5));
    look.x += (x - look.x) * ease;
    look.y += (y - look.y) * ease;
    const glide = 1 - Math.exp(-dt * 3);
    light.x += ((alone ? Math.sin(clock * 0.5) * 0.9 : x * 1.1) - light.x) * glide;
    light.y += ((alone ? -0.35 : y) - light.y) * glide;
  };

  const draw = () => {
    const progress = size.travel > size.height * 0.5 ? clamp(window.scrollY / size.travel) : 0;
    const dive = smooth(0.03, 0.6, progress);
    const { ratio } = size;
    gl.uniform2f(uniforms.uView, canvas.width, canvas.height);
    gl.uniform4f(uniforms.uPlate, ...(size.plate.map((v) => v * ratio) as [number, number, number, number]));
    gl.uniform4f(uniforms.uGlobe, ...(size.globe.map((v) => v * ratio) as [number, number, number, number]));
    gl.uniform2f(uniforms.uLook, look.x, look.y);
    gl.uniform2f(uniforms.uLight, light.x, light.y);
    gl.uniform1f(uniforms.uDive, dive);
    gl.uniform1f(uniforms.uZoom, Math.exp(Math.log(size.zoom) * dive));
    gl.uniform1f(uniforms.uAfter, clamp((progress - 0.35) / 0.65));
    gl.uniform1f(uniforms.uDim, 1 - 0.55 * smooth(0.56, 0.78, progress));
    gl.uniform1f(uniforms.uTime, clock);
    gl.uniform1f(uniforms.uWake, still ? 9 : wake);
    gl.uniform1f(uniforms.uEarthOn, earthOn);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const tick = (now: number) => {
    frame = 0;
    if (stopped || !visible) {
      previous = 0;
      return;
    }
    const delta = previous ? now - previous : 16;
    previous = now;
    const dt = Math.min(delta, 50) / 1000;
    clock += dt;
    wake += dt;
    if (earthReady) earthOn = Math.min(1, earthOn + dt * 1.6);
    attend(dt);
    draw();
    // A slower device gets a slightly softer picture instead of a slower one.
    if (wake > 2 && delta < 120) {
      slow += delta;
      if (++counted === 60) {
        if (slow / counted > 21 && quality > 0.5) {
          quality *= 0.8;
          measure();
        }
        slow = counted = 0;
      }
    }
    frame = requestAnimationFrame(tick);
  };
  const run = () => {
    if (!frame && !stopped && !still) frame = requestAnimationFrame(tick);
  };

  const texture = (unit: number, image: HTMLImageElement, mipmaps: boolean) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mipmaps) gl.generateMipmap(gl.TEXTURE_2D);
  };

  const begin = async () => {
    const shape = load('/photos/robot-shape.webp');
    await Promise.all([photo.decode(), shape]);
    if (stopped) return;
    const program = gl.createProgram();
    if (!program) throw new Error('No program');
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error('No shader');
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'Link failed');
    gl.useProgram(program);
    const names = 'uRobot uShape uEarth uView uLook uLight uPlate uGlobe uDive uZoom uAfter uDim uTime uWake uEarthOn'.split(' ');
    uniforms = Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)]));
    gl.uniform1i(uniforms.uRobot, 0);
    gl.uniform1i(uniforms.uShape, 1);
    gl.uniform1i(uniforms.uEarth, 2);
    texture(0, photo, true);
    texture(1, await shape, false);
    measure();
    draw();
    onReady();
    run();
    const earth = await load(`/photos/earth-${window.innerWidth * (window.devicePixelRatio || 1) > 1300 ? 1920 : 1280}.webp`);
    if (stopped) return;
    texture(2, earth, true);
    earthReady = true;
    if (still) {
      earthOn = 1;
      draw();
    }
  };

  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    const [x, y, w, h] = size.plate;
    pointer.x = clamp((event.clientX - (x + w * 0.628)) / (size.width * 0.5), -1, 1);
    pointer.y = clamp((event.clientY - (y + h * 0.338)) / (size.height * 0.6), -1, 1);
    pointer.at = performance.now();
  };
  const onLost = (event: Event) => {
    event.preventDefault();
    fail();
  };
  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) run();
  });
  const resizer = new ResizeObserver(() => {
    measure();
    if (still && uniforms.uView) draw();
  });

  function stop() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    watcher.disconnect();
    resizer.disconnect();
    window.removeEventListener('pointermove', onPointer);
    canvas.removeEventListener('webglcontextlost', onLost);
  }

  window.addEventListener('pointermove', onPointer, { passive: true });
  canvas.addEventListener('webglcontextlost', onLost);
  begin()
    .then(() => {
      if (stopped) return;
      watcher.observe(section);
      if (canvas.parentElement) resizer.observe(canvas.parentElement);
    })
    .catch(fail);

  return stop;
};
