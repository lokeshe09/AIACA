export const vertexShader = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosA;
layout(location = 1) in vec3 aNormalA;
layout(location = 2) in float aToneA;
layout(location = 3) in vec3 aPosB;
layout(location = 4) in vec3 aNormalB;
layout(location = 5) in float aToneB;
layout(location = 6) in vec4 aRandom;

uniform vec2 uView;      // canvas size in device pixels
uniform vec2 uCentre;    // shape centre in device pixels from the canvas centre, y up
uniform float uRadius;   // pixels per shape unit
uniform float uGrain;    // grain diameter in shape units
uniform float uMix;      // 0 = shape A, 1 = shape B
uniform float uIntro;    // 0 = scattered, 1 = gathered
uniform float uPresence; // 0 = gone, 1 = fully there
uniform float uTime;
uniform mat3 uTurn;
uniform vec3 uSpinAxis;
uniform vec2 uPointer;
uniform float uPush;
uniform vec3 uPaletteA[9];
uniform vec3 uPaletteB[9];
uniform vec4 uFxA;
uniform vec4 uFxB;
uniform vec2 uKind;      // special behaviour of A and B: 1 = service stack, 2 = iris, 3 = robot arm
uniform float uFocus;    // active slab, below zero for none
uniform vec3 uSlide;     // direction a slab slides in
uniform mat3 uLook;      // where the iris is looking
uniform float uPupil;    // how far the pupil has opened
uniform vec4 uSignalA;   // where signals start (xyz) and the tone they run along (w)
uniform vec4 uSignalB;
uniform vec3 uRipple;    // centre of the last press and its age in seconds
uniform float uTop;      // height of the menu bar in device pixels

out vec3 vColor;
out float vSoft;

const vec3 LIGHT = vec3(-0.424, 0.707, 0.566);

vec3 spin(vec3 p, vec3 axis, float angle) {
  float c = cos(angle);
  return p * c + cross(axis, p) * sin(angle) + axis * dot(axis, p) * (1.0 - c);
}

vec3 drift(vec3 p, float t) {
  return vec3(
    sin(p.y * 2.1 + t) + cos(p.z * 1.7 - t * 0.8),
    sin(p.z * 2.3 + t * 0.9) + cos(p.x * 1.9 + t),
    sin(p.x * 2.0 - t) + cos(p.y * 2.2 + t * 1.1)
  ) * 0.5;
}

float focused() {
  return clamp(uFocus + 1.0, 0.0, 1.0);
}

float slab(float tone) {
  return focused() * (1.0 - smoothstep(0.0, 1.0, abs(tone - uFocus)));
}

const float PUPIL = 0.34;

// The joints of the robot arm, in the same place as in shapes.ts.
const vec3 SHOULDER = vec3(-0.42, -0.36, 0.0);
const vec3 ELBOW = vec3(-0.62, 0.6, 0.0);
const vec3 WRIST = vec3(0.42, 0.74, 0.0);

void bend(inout vec3 p, inout vec3 n, vec3 joint, vec3 axis, float angle) {
  p = joint + spin(p - joint, axis, angle);
  n = spin(n, axis, angle);
}

void place(inout vec3 p, inout vec3 n, float tone, float part, vec4 fx, float kind) {
  if (kind > 2.5) {
    // Each joint carries everything further along the arm.
    const vec3 Z = vec3(0.0, 0.0, 1.0);
    if (part > 3.5) bend(p, n, WRIST, Z, 0.26 * sin(uTime * 1.1 + 0.6) + 0.1);
    if (part > 2.5) bend(p, n, ELBOW, Z, 0.17 * sin(uTime * 0.8 + 1.9) - 0.05);
    if (part > 1.5) bend(p, n, SHOULDER, Z, 0.12 * sin(uTime * 0.6));
    if (part > 0.5) bend(p, n, SHOULDER, vec3(0.0, 1.0, 0.0), 0.34 * sin(uTime * 0.45 + 0.8));
    bend(p, n, vec3(0.0), vec3(0.0, 1.0, 0.0), -0.52);
    bend(p, n, vec3(0.0), vec3(1.0, 0.0, 0.0), 0.2);
    p.y += 0.06;
  } else if (kind > 1.5) {
    // The pupil opens and closes, and the fibres stretch to follow it.
    float r = length(p.xy);
    float open = PUPIL + uPupil;
    float to = r < PUPIL ? r * open / PUPIL : 1.0 - (1.0 - r) * (1.0 - open) / (1.0 - PUPIL);
    p.xy *= to / max(r, 0.001);
    if (tone < 4.5) {
      p = uLook * p;
      n = uLook * n;
    }
  }
  if (fx.y > 0.0) {
    p = spin(p, uSpinAxis, uTime * 0.11);
    n = spin(n, uSpinAxis, uTime * 0.11);
    p += drift(p * 1.5, uTime * 0.5) * 0.05;
  }
  if (kind > 0.5 && kind < 1.5) p += uSlide * slab(tone);
}

// A pulse that leaves the source and runs outwards, over and over.
float signal(vec3 p, float tone, vec4 source) {
  if (abs(tone - source.w) > 0.5) return 0.0;
  float beat = fract(length(p - source.xyz) * 0.72 - uTime * 0.42);
  return exp(-pow((beat - 0.5) * 9.0, 2.0));
}

vec3 shade(vec3 base, vec3 n, vec4 fx, float kind, float tone) {
  if (fx.x > 0.5 && n.z < 0.0) n = -n;
  float lit = 0.5 + 0.5 * dot(n, LIGHT);
  vec3 c = mix(base * vec3(0.36, 0.4, 0.54), base, smoothstep(0.1, 0.7, lit));
  c += (1.0 - c) * 0.32 * pow(lit, 7.0);
  if (fx.w > 0.0) {
    // Polished metal: a bright sky, a dark horizon and one sharp highlight.
    vec3 m = base * mix(0.42, 1.18, smoothstep(-0.25, 0.8, n.y));
    m = mix(m, base * vec3(0.42, 0.3, 0.2), exp(-pow((n.y + 0.12) * 4.2, 2.0)) * 0.72);
    m += vec3(1.0, 0.86, 0.55) * 0.3 * smoothstep(-0.35, -0.95, n.y);
    m += vec3(1.0, 0.95, 0.82) * pow(max(dot(n, normalize(LIGHT + vec3(0.0, 0.0, 1.0))), 0.0), 26.0) * 0.85;
    c = mix(c, m, fx.w);
  }
  if (kind > 1.5 && kind < 2.5 && tone > 4.5) return vec3(1.0);
  float rest = (kind > 0.5 && kind < 1.5 ? 1.0 : 0.0) * focused() * (1.0 - slab(tone));
  return mix(c, vec3(0.93, 0.95, 0.96), rest * 0.62);
}

void main() {
  // The byte holds the colour, and for the robot arm also the part.
  float toneA = mod(aToneA, 16.0);
  float toneB = mod(aToneB, 16.0);
  vec3 pa = aPosA;
  vec3 pb = aPosB;
  vec3 na = aNormalA;
  vec3 nb = aNormalB;
  float beat = mix(signal(pa, toneA, uSignalA), signal(pb, toneB, uSignalB), step(0.5, uMix));
  place(pa, na, toneA, floor(aToneA / 16.0), uFxA, uKind.x);
  place(pb, nb, toneB, floor(aToneB / 16.0), uFxB, uKind.y);

  // Each grain leaves at its own moment, so shapes pour into each other.
  float delay = aRandom.x * 0.42;
  float e = smoothstep(delay, delay + 0.58, uMix);
  float flight = 4.0 * e * (1.0 - e);
  vec3 scatter = aRandom.yzw * 2.0 - 1.0;

  vec3 p = mix(pa, pb, e);
  p += (scatter * 0.42 + drift(p * 1.4, uTime * 0.6) * 0.34) * flight;
  p = spin(p, vec3(0.0, 1.0, 0.0), flight * (aRandom.x - 0.35) * 1.5);

  float gather = smoothstep(delay, delay + 0.58, uIntro);
  p = spin(p, vec3(0.0, 0.0, 1.0), (1.0 - gather) * 1.4) + scatter * (1.0 - gather) * 0.95;

  vec3 n = normalize(mix(na, nb, e) + vec3(0.0001));
  p += n * sin(uTime * 1.1 + aRandom.y * 6.283) * 0.006;

  // A line of light passes over shapes that analyse an image.
  float scanY = 1.25 - 2.5 * fract(uTime * 0.14);
  float scan = mix(uFxA.z, uFxB.z, e) * exp(-abs(p.y - scanY) * 26.0) * (1.0 - flight);
  p += n * scan * 0.035;
  beat *= 1.0 - flight;

  p = uTurn * p;
  n = uTurn * n;

  vec3 ca = shade(uPaletteA[int(toneA + 0.5)], n, uFxA, uKind.x, toneA);
  vec3 cb = shade(uPaletteB[int(toneB + 0.5)], n, uFxB, uKind.y, toneB);
  vColor = mix(ca, cb, smoothstep(0.25, 0.75, e));
  vColor = mix(vColor, vec3(1.0), max(scan * 0.8, beat * 0.9));

  float persp = 5.0 / max(5.0 - p.z, 1.0);
  vec2 s = uCentre + p.xy * uRadius * persp;

  vec2 away = s - uPointer;
  float d = length(away);
  float reach = uRadius * 0.34;
  float push = exp(-(d * d) / (reach * reach)) * uPush;
  s += away / max(d, 1.0) * push * uRadius * 0.2;

  // A press sends one ring through the grains.
  vec2 out2 = s - uRipple.xy;
  float d2 = length(out2);
  float ring = (d2 / uRadius - uRipple.z * 2.1) * 4.5;
  s += out2 / max(d2, 1.0) * exp(-ring * ring) * exp(-uRipple.z * 2.4) * uRadius * 0.22;

  float size = uGrain * uRadius * persp * (0.72 + 0.56 * aRandom.z) * (1.0 + scan * 0.5 + beat * 0.7) * uPresence;
  // Shapes dissolve before they reach the menu, so its links stay readable.
  float clear = smoothstep(uTop, uTop * 1.65, uView.y * 0.5 - s.y);
  // Grains arrive as fine dust and grow as they find their place.
  size *= clear * mix(0.35, 1.0, gather);
  gl_PointSize = clamp(size, 1.0, 64.0);
  vSoft = clamp(2.2 / max(size, 1.0), 0.06, 0.9);
  gl_Position = vec4(s / (uView * 0.5), clamp(-p.z * 0.2, -0.99, 0.99), 1.0);
  if (clear < 0.05) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
`;

export const fragmentShader = `#version 300 es
precision mediump float;

in vec3 vColor;
in float vSoft;
out vec4 outColor;

void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float r = dot(q, q);
  if (r > 1.0) discard;
  float alpha = 1.0 - smoothstep(1.0 - vSoft, 1.0, sqrt(r));
  if (alpha < 0.4) discard; // keeps the gaps between beads free of pale outlines
  // Shade each grain like a tiny bead.
  float bead = dot(vec3(q.x, -q.y, sqrt(1.0 - r)), vec3(-0.424, 0.707, 0.566));
  vec3 color = clamp(vColor * (0.84 + 0.24 * bead), 0.0, 1.0);
  outColor = vec4(color * alpha, alpha);
}
`;
